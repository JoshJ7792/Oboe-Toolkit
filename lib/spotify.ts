// Spotify's own script is what lets a track start partway through:
// https://developer.spotify.com/documentation/embeds/references/iframe-api
type Update = { data: { isPaused: boolean; position: number; duration: number } };

export type SpotifyController = {
  addListener(event: "ready", listener: () => void): void;
  addListener(event: "playback_update", listener: (update: Update) => void): void;
  play(): void;
  seek(seconds: number): void;
  destroy(): void;
};

type SpotifyApi = {
  createController(
    element: HTMLElement,
    options: { uri: string; width: string; height: string; startAt?: number },
    ready: (controller: SpotifyController) => void,
  ): void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyApi) => void;
  }
}

let loading: Promise<SpotifyApi> | undefined;

/** Loads the script the first time a Spotify recording plays. */
export function loadSpotify() {
  loading ??= new Promise<SpotifyApi>((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.onerror = () => {
      loading = undefined;
      script.remove();
      reject(new Error("Spotify's player script did not load"));
    };
    document.head.append(script);
  });
  return loading;
}
