// Singleton loader for the YouTube IFrame Player API.
// Ensures the external script is injected once and resolves when `YT` is ready,
// even across multiple component mounts (e.g. React StrictMode double-invoke).

let apiPromise: Promise<typeof YT> | null = null;

export function loadYouTubeApi(): Promise<typeof YT> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("YouTube IFrame API is only available in the browser"));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<typeof YT>((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT as typeof YT);
    };

    if (!document.getElementById("youtube-iframe-api")) {
      const tag = document.createElement("script");
      tag.id = "youtube-iframe-api";
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  });

  return apiPromise;
}

export async function fetchPlaylistIds(playlistId: string): Promise<string[]> {
  const YTApi = await loadYouTubeApi();
  return new Promise<string[]>((resolve) => {
    const container = document.createElement("div");
    container.style.cssText =
      "position:fixed;top:-9999px;left:-9999px;width:200px;height:150px;pointer-events:none;visibility:hidden;";
    document.body.appendChild(container);

    let settled = false;
    const settle = (ids: string[]) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        player?.destroy();
      } catch {
        // ignore
      }
      container.remove();
      resolve(ids);
    };

    const timer = setTimeout(() => settle([]), 12000);

    let player: YT.Player | undefined;
    try {
      player = new YTApi.Player(container, {
        width: "200",
        height: "150",
        playerVars: {
          list: playlistId,
          listType: "playlist",
          autoplay: 0,
        },
        events: {
          onReady: (e) => {
            const ids = e.target.getPlaylist?.() ?? [];
            if (ids.length > 0) settle(ids);
          },
          onStateChange: (e) => {
            const ids = e.target.getPlaylist?.() ?? [];
            if (ids.length > 0) settle(ids);
          },
          onError: () => settle([]),
        },
      });
    } catch {
      settle([]);
    }
  });
}
