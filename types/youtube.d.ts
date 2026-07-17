// Minimal typings for the YouTube IFrame Player API.
// Loaded at runtime from https://www.youtube.com/iframe_api
export {};

declare global {
  namespace YT {
    enum PlayerState {
      UNSTARTED = -1,
      ENDED = 0,
      PLAYING = 1,
      PAUSED = 2,
      BUFFERING = 3,
      CUED = 5,
    }

    interface PlayerVars {
      autoplay?: 0 | 1;
      controls?: 0 | 1;
      rel?: 0 | 1;
      modestbranding?: 0 | 1;
      iv_load_policy?: 1 | 3;
      playsinline?: 0 | 1;
      mute?: 0 | 1;
      cc_load_policy?: 0 | 1;
      fs?: 0 | 1;
      enablejsapi?: 0 | 1;
      start?: number;
      origin?: string;
      list?: string;
      listType?: "playlist" | "search" | "user_uploads";
    }

    interface VideoData {
      video_id: string;
      title: string;
      author: string;
    }

    interface PlayerEvent {
      target: Player;
    }

    interface OnStateChangeEvent {
      target: Player;
      data: PlayerState;
    }

    interface OnErrorEvent {
      target: Player;
      data: number;
    }

    interface Events {
      onReady?: (event: PlayerEvent) => void;
      onStateChange?: (event: OnStateChangeEvent) => void;
      onError?: (event: OnErrorEvent) => void;
      onAutoplayBlocked?: (event: PlayerEvent) => void;
      onPlaybackRateChange?: (event: { target: Player; data: number }) => void;
    }

    interface PlayerOptions {
      width?: number | string;
      height?: number | string;
      videoId?: string;
      playerVars?: PlayerVars;
      events?: Events;
    }

    class Player {
      constructor(element: HTMLElement | string, options: PlayerOptions);
      playVideo(): void;
      pauseVideo(): void;
      stopVideo(): void;
      seekTo(seconds: number, allowSeekAhead: boolean): void;
      loadVideoById(videoId: string, startSeconds?: number): void;
      cueVideoById(videoId: string, startSeconds?: number): void;
      mute(): void;
      unMute(): void;
      isMuted(): boolean;
      getCurrentTime(): number;
      getDuration(): number;
      getPlayerState(): PlayerState;
      getVideoData(): VideoData;
      setPlaybackRate(suggestedRate: number): void;
      getPlaybackRate(): number;
      getAvailablePlaybackRates(): number[];
      getPlaylist(): string[];
      getPlaylistIndex(): number;
      cuePlaylist(playlist: string | string[], index?: number, startSeconds?: number): void;
      loadPlaylist(playlist: string | string[], index?: number, startSeconds?: number): void;
      destroy(): void;
    }
  }

  interface Window {
    YT?: typeof YT;
    onYouTubeIframeAPIReady?: () => void;
  }
}
