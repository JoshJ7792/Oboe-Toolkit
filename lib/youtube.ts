// YouTube's own script is what lets the page read the time, jump around and notice a video that won't play:
// https://developers.google.com/youtube/iframe_api_reference
export type YouTubePlayer = {
  getCurrentTime(): number;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  playVideo(): void;
  pauseVideo(): void;
};

type YouTubeApi = {
  Player: new (iframe: HTMLIFrameElement, options: {
    events: {
      onReady?: () => void;
      onStateChange?: (event: { data: number }) => void;
      onError?: (event: { data: number }) => void;
    };
  }) => YouTubePlayer;
};

declare global {
  interface Window {
    YT?: Partial<YouTubeApi>;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/** The player's states that count as sound: playing, or loading more in the middle of it. */
export const PLAYING = 1, BUFFERING = 3;

/** What went wrong, in words for the visitor. */
export function problem(code: number) {
  if (code === 100) return "This video is no longer on YouTube.";
  if (code === 101 || code === 150) return "The owner of this video only lets it play on YouTube’s own site.";
  return "YouTube could not play this video here.";
}

let loading: Promise<YouTubeApi> | undefined;

/** Loads the script the first time a recording plays. */
export function loadYouTube() {
  loading ??= new Promise<YouTubeApi>((resolve, reject) => {
    const script = document.createElement("script");
    window.onYouTubeIframeAPIReady = () => resolve(window.YT as YouTubeApi);
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      loading = undefined;
      script.remove();
      reject(new Error("YouTube's player script did not load"));
    };
    document.head.append(script);
  });
  return loading;
}
