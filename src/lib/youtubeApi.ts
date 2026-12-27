const API_URL = 'https://www.youtube.com/iframe_api';

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
  }
}

let pending: Promise<typeof YT> | null = null;

/** Loads the YouTube IFrame API once. After a failure, the next call tries again. */
export function loadYouTubeApi(): Promise<typeof YT> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  pending ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    script.src = API_URL;
    script.onerror = () => {
      script.remove();
      pending = null;
      reject(new Error('YouTube API failed to load'));
    };
    document.head.appendChild(script);
  });
  return pending;
}
