"use client";

import { useEffect, useRef } from "react";
import { loadYouTubeApi } from "@/lib/youtubeApi";

interface YouTubePlayerProps {
  videoId: string;
  autoplay?: boolean;
  className?: string;
  onReady?: (player: YT.Player) => void;
  onStateChange?: (state: YT.PlayerState, player: YT.Player) => void;
}

/**
 * Thin wrapper around the YouTube IFrame Player API.
 * Creates the player once, forwards ready/state-change events through refs
 * (so callbacks never go stale), and swaps the video via loadVideoById when
 * `videoId` changes. All loop logic lives in the parent.
 */
export default function YouTubePlayer({
  videoId,
  autoplay = true,
  className,
  onReady,
  onStateChange,
}: YouTubePlayerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);

  const videoIdRef = useRef(videoId);
  const onReadyRef = useRef(onReady);
  const onStateChangeRef = useRef(onStateChange);

  // Keep the latest values in refs without touching them during render.
  useEffect(() => {
    videoIdRef.current = videoId;
    onReadyRef.current = onReady;
    onStateChangeRef.current = onStateChange;
  });

  useEffect(() => {
    const host = hostRef.current;
    let cancelled = false;
    let player: YT.Player | null = null;

    loadYouTubeApi().then((YTApi) => {
      if (cancelled || !host) return;
      // The API replaces the element it's given with an iframe, so hand it a
      // throwaway child rather than the React-managed host node.
      const target = document.createElement("div");
      target.style.width = "100%";
      target.style.height = "100%";
      host.appendChild(target);

      player = new YTApi.Player(target, {
        videoId: videoIdRef.current,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: autoplay ? 1 : 0,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          playsinline: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            onReadyRef.current?.(e.target);
            // `autoplay=1` is only a request. Calling playVideo here also
            // covers players that finish initialization in the CUED state.
            if (autoplay) e.target.playVideo();
          },
          onStateChange: (e) => onStateChangeRef.current?.(e.data, e.target),
          // Browsers commonly reject unmuted autoplay. YouTube exposes this
          // event specifically for that case, so retry muted instead of
          // leaving an apparently unloaded poster frame on screen. Native
          // player controls still let the viewer turn sound back on.
          onAutoplayBlocked: (e) => {
            if (!autoplay || e.target.isMuted()) return;
            e.target.mute();
            e.target.playVideo();
          },
        },
      });
      playerRef.current = player;
    });

    return () => {
      cancelled = true;
      try {
        player?.destroy();
      } catch {
        /* player may not be initialized yet */
      }
      playerRef.current = null;
      if (host) host.innerHTML = "";
    };
  }, [autoplay]);

  // Swap the video when the id changes (e.g. queue advance).
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    const data = player.getVideoData?.();
    if (data?.video_id === videoId) return;
    player.loadVideoById(videoId);
  }, [videoId]);

  return <div ref={hostRef} className={className} />;
}
