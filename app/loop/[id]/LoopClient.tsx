"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ABLoopBar from "@/components/ABLoopBar";
import JumpToTime from "@/components/JumpToTime";
import PlayerControls from "@/components/PlayerControls";
import Queue from "@/components/Queue";
import YouTubePlayer from "@/components/YouTubePlayer";
import {
  buildLoopHref,
  currentVideoId,
  type LoopMode,
  type LoopState,
} from "@/lib/loopState";
import { parsePlaylistId, parseVideoId } from "@/lib/youtube";
import { addRecent } from "@/lib/recents";

interface LoopClientProps {
  initialState: LoopState;
  initialTitle: string | null;
  initialPlaylistId?: string | null;
}

export default function LoopClient({ initialState, initialTitle, initialPlaylistId }: LoopClientProps) {
  const [loopState, setLoopState] = useState<LoopState>(initialState);
  const [count, setCount] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTitle, setCurrentTitle] = useState<string | null>(initialTitle);
  const [availableRates, setAvailableRates] = useState<number[]>([]);
  const [ready, setReady] = useState(false);

  const playerRef = useRef<YT.Player | null>(null);
  const stateRef = useRef(loopState);

  useEffect(() => {
    if (!initialPlaylistId) return;
    import("@/lib/youtubeApi").then(({ fetchPlaylistIds }) =>
      fetchPlaylistIds(initialPlaylistId).then((ids) => {
        if (ids.length <= 1) return;
        setLoopState((s) => {
          const newIds = ids.filter((id) => !s.list.includes(id));
          return newIds.length > 0 ? { ...s, list: [...s.list, ...newIds] } : s;
        });
      }),
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const currentId = currentVideoId(loopState);
  const bumpCount = useCallback(() => setCount((c) => c + 1), []);

  // Mirror the latest state into a ref for use inside player callbacks/intervals.
  useEffect(() => {
    stateRef.current = loopState;
  });

  // Keep the address bar in sync — shareable links, no navigation/RSC churn.
  useEffect(() => {
    window.history.replaceState(window.history.state, "", buildLoopHref(loopState));
  }, [loopState]);

  // Advance to the next queued video (loop = all), wrapping around.
  const advanceQueue = useCallback(() => {
    setLoopState((s) => {
      if (s.list.length <= 1) return s;
      const next = (s.index + 1) % s.list.length;
      if (next === 0) setCount((c) => c + 1); // counted a full pass through the queue
      return { ...s, index: next, a: null, b: null };
    });
  }, []);

  const handleEnded = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    const s = stateRef.current;
    if (s.loop === "all" && s.list.length > 1) {
      advanceQueue();
    } else if (s.a != null) {
      // A-B loop with no B marker: restart from A.
      player.seekTo(s.a, true);
      player.playVideo();
      bumpCount();
    } else {
      // Reload (rather than seek 0) to skip YouTube's related-videos end screen.
      player.loadVideoById(currentVideoId(s));
      bumpCount();
    }
  }, [advanceQueue, bumpCount]);

  const handleEndedRef = useRef(handleEnded);
  useEffect(() => {
    handleEndedRef.current = handleEnded;
  });

  const handleStateChange = useCallback((state: YT.PlayerState, player: YT.Player) => {
    if (state === YT.PlayerState.PLAYING) {
      const { a } = stateRef.current;
      if (a != null && player.getCurrentTime() < a - 0.4) player.seekTo(a, true);
    } else if (state === YT.PlayerState.ENDED) {
      handleEndedRef.current();
    }
  }, []);

  const handleReady = useCallback((player: YT.Player) => {
    playerRef.current = player;
    setReady(true);
    const s = stateRef.current;
    try {
      player.setPlaybackRate(s.rate);
      const rates = player.getAvailablePlaybackRates?.();
      if (rates?.length) setAvailableRates(rates);
      const data = player.getVideoData?.();
      if (data?.title) setCurrentTitle(data.title);
    } catch {
      /* player API not fully ready; values will be picked up by the poll */
    }
  }, []);

  // Progress + A-B polling.
  useEffect(() => {
    if (!ready) return;
    const id = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      const t = player.getCurrentTime();
      setCurrentTime(t);
      setDuration(player.getDuration());
      const data = player.getVideoData?.();
      if (data?.title) setCurrentTitle((prev) => (prev === data.title ? prev : data.title));
      const s = stateRef.current;
      if (s.b != null && t >= s.b) {
        player.seekTo(s.a ?? 0, true);
        bumpCount();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [ready, bumpCount]);

  // Apply playback rate when it changes.
  useEffect(() => {
    if (ready) playerRef.current?.setPlaybackRate(loopState.rate);
  }, [ready, loopState.rate]);

  // Reflect the loop counter + title in the browser tab.
  useEffect(() => {
    const base = currentTitle || initialTitle || "NamLoop";
    document.title = `${count > 1 ? `[${count}] ` : ""}${base} — NamLoop`;
  }, [count, currentTitle, initialTitle]);

  // Cache each looped video in this browser's "recently looped" list (shown on
  // the landing page). Record once per id, preferring a real title.
  const recordedRef = useRef<Map<string, string>>(new Map());
  useEffect(() => {
    if (!currentId) return;
    const title = (currentTitle || initialTitle || "").trim();
    if (!title) return;
    if (recordedRef.current.get(currentId) === title) return;
    recordedRef.current.set(currentId, title);
    addRecent({ id: currentId, title, playlistId: initialPlaylistId ?? undefined });
  }, [currentId, currentTitle, initialTitle, initialPlaylistId]);

  // --- control handlers ---
  const setA = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    const t = Math.max(0, player.getCurrentTime());
    setLoopState((s) => {
      let a = t;
      if (s.b != null && a >= s.b) a = Math.max(0, s.b - 1);
      return { ...s, a };
    });
  }, []);
  const clearA = useCallback(() => setLoopState((s) => ({ ...s, a: null })), []);
  const setB = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    const t = player.getCurrentTime();
    setLoopState((s) => {
      let b = t;
      if (s.a != null && b <= s.a) b = s.a + 1;
      return { ...s, b };
    });
  }, []);
  const clearB = useCallback(() => setLoopState((s) => ({ ...s, b: null })), []);
  const setRate = useCallback((rate: number) => setLoopState((s) => ({ ...s, rate })), []);
  const setLoopMode = useCallback((loop: LoopMode) => setLoopState((s) => ({ ...s, loop })), []);

  // Add a video (or playlist) to the queue, select the requested video, and
  // start it immediately while the form submission still counts as a user
  // gesture. The player component supplies a muted fallback when a browser
  // still blocks the unmuted attempt.
  const selectAndPlay = useCallback((id: string, additions: string[] = [id]) => {
    setLoopState((s) => {
      const list = [...s.list];
      for (const videoId of additions) {
        if (!list.includes(videoId)) list.push(videoId);
      }
      if (!list.includes(id)) list.push(id);
      return { ...s, list, index: list.indexOf(id), a: null, b: null };
    });

    setCurrentTime(0);
    setDuration(0);
    const player = playerRef.current;
    if (player) {
      player.loadVideoById(id);
      player.playVideo();
    }
  }, []);

  const seek = useCallback((seconds: number) => {
    playerRef.current?.seekTo(seconds, true);
    setCurrentTime(seconds);
  }, []);
  const moveA = useCallback(
    (seconds: number) =>
      setLoopState((s) => ({ ...s, a: clamp(seconds, 0, s.b != null ? s.b : Infinity) })),
    [],
  );
  const moveB = useCallback(
    (seconds: number) =>
      setLoopState((s) => ({ ...s, b: clamp(seconds, s.a != null ? s.a : 0, Infinity) })),
    [],
  );

  const addToQueue = useCallback(async (url: string): Promise<boolean> => {
    const id = parseVideoId(url);
    const playlistId = parsePlaylistId(url);
    if (!id && !playlistId) return false;

    if (playlistId) {
      const { fetchPlaylistIds } = await import("@/lib/youtubeApi");
      const ids = await fetchPlaylistIds(playlistId);
      if (ids.length > 0) {
        // For a watch URL that also contains a playlist, keep the linked
        // video selected; for a playlist-only URL, select its first video.
        selectAndPlay(id ?? ids[0], ids);
        return true;
      }
    }

    if (!id) return false;
    selectAndPlay(id);
    return true;
  }, [selectAndPlay]);
  const removeAt = useCallback((i: number) => {
    setLoopState((s) => {
      if (s.list.length <= 1) return s;
      const list = s.list.filter((_, idx) => idx !== i);
      let index = s.index;
      let a = s.a;
      let b = s.b;
      if (i === s.index) {
        index = Math.min(s.index, list.length - 1);
        a = null;
        b = null;
      } else if (i < s.index) {
        index = s.index - 1;
      }
      return { ...s, list, index, a, b };
    });
  }, []);
  const playAt = useCallback(
    (i: number) => setLoopState((s) => (i === s.index ? s : { ...s, index: i, a: null, b: null })),
    [],
  );

  const hasQueue = loopState.list.length > 1;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <div className="overflow-hidden rounded-xl border border-border bg-black">
            <div className="relative aspect-video">
              <YouTubePlayer
                videoId={currentId}
                onReady={handleReady}
                onStateChange={handleStateChange}
                className="absolute inset-0 size-full"
              />
            </div>
          </div>

          <ABLoopBar
            duration={duration}
            currentTime={currentTime}
            a={loopState.a}
            b={loopState.b}
            onSeek={seek}
            onMoveA={moveA}
            onMoveB={moveB}
          />

          <h1 className="mt-3 text-lg font-semibold leading-snug">
            {currentTitle || initialTitle || "Loading…"}
          </h1>

          <PlayerControls
            videoId={currentId}
            a={loopState.a}
            b={loopState.b}
            rate={loopState.rate}
            availableRates={availableRates}
            loop={loopState.loop}
            count={count}
            hasQueue={hasQueue}
            onSetA={setA}
            onClearA={clearA}
            onSetB={setB}
            onClearB={clearB}
            onRate={setRate}
            onLoopMode={setLoopMode}
          />

          <JumpToTime onJump={seek} duration={duration} />
        </div>

        <Queue
          list={loopState.list}
          index={loopState.index}
          onPlayAt={playAt}
          onRemove={removeAt}
          onAdd={addToQueue}
        />
      </div>
    </div>
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
