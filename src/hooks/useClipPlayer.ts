import { useCallback, useEffect, useRef, useState } from 'react';
import { loadYouTubeApi } from '../lib/youtubeApi';
import type { Clip } from '../types';

export type ApiState = 'loading' | 'ready' | 'failed';
export type ClipStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';

const API_TIMEOUT_MS = 15_000;
const CLIP_TIMEOUT_MS = 15_000;
const POLL_MS = 100;

function describeError(code: number): string {
  if (code === 100) return 'This video was removed from YouTube or made private.';
  if (code === 101 || code === 150) return 'The owner of this video does not allow playing it here.';
  if (code === 2) return 'The YouTube link for this song is not valid.';
  return `YouTube could not play this video (error ${code}).`;
}

/** One YouTube player, reused for every song. Render an empty element with `containerRef`. */
export function useClipPlayer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);
  const clipRef = useRef<Clip | null>(null);
  // After a seek YouTube briefly reports the old position. The clip may only
  // end once a position inside it has been seen.
  const insideClipRef = useRef(false);

  const [attempt, setAttempt] = useState(0);
  const [api, setApi] = useState<ApiState>('loading');
  const [status, setStatus] = useState<ClipStatus>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');

  const fail = useCallback((message: string) => {
    setError(message);
    setStatus('error');
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    let player: YT.Player | null = null;
    const failApi = () => !cancelled && setApi('failed');
    const timeout = setTimeout(failApi, API_TIMEOUT_MS);

    setApi('loading');
    loadYouTubeApi().then((api) => {
      if (cancelled) return;
      // YouTube replaces this element with an iframe, so React must not own it.
      const target = document.createElement('div');
      container.appendChild(target);
      player = new api.Player(target, {
        width: '100%',
        height: '100%',
        playerVars: { controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0 },
        events: {
          onReady: () => {
            if (cancelled) return;
            clearTimeout(timeout);
            playerRef.current = player;
            setApi('ready');
          },
          onStateChange: ({ data }) => {
            if (!clipRef.current) {
              // The song was closed while it was still loading.
              if (data === api.PlayerState.PLAYING) player?.stopVideo();
              return;
            }
            if (data === api.PlayerState.PLAYING) setStatus('playing');
            else if (data === api.PlayerState.ENDED) setStatus('ended');
            else if (data === api.PlayerState.PAUSED) {
              setStatus((current) => (current === 'playing' ? 'paused' : current));
            }
          },
          onError: ({ data }) => {
            if (clipRef.current) fail(describeError(data));
          },
        },
      });
    }, failApi);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      playerRef.current = null;
      player?.destroy();
      container.replaceChildren();
    };
  }, [attempt, fail]);

  useEffect(() => {
    if (status !== 'loading') return;
    const timeout = setTimeout(
      () => fail('The song is taking too long to start. Check the connection and try again.'),
      CLIP_TIMEOUT_MS,
    );
    return () => clearTimeout(timeout);
  }, [status, fail]);

  // Progress follows the real playback position, so buffering never eats into the clip.
  useEffect(() => {
    if (status !== 'playing') return;
    const timer = setInterval(() => {
      const player = playerRef.current;
      const clip = clipRef.current;
      if (!player || !clip) return;
      const position = player.getCurrentTime() - clip.start;
      if (position < clip.duration) insideClipRef.current = true;
      if (!insideClipRef.current) return;
      setElapsed(Math.min(Math.max(position, 0), clip.duration));
      if (position >= clip.duration) {
        setStatus('ended');
        player.pauseVideo();
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [status]);

  const load = useCallback(
    (clip: Clip | null) => {
      clipRef.current = clip;
      insideClipRef.current = false;
      setElapsed(0);
      if (!clip) {
        playerRef.current?.stopVideo();
        fail('The YouTube link for this song is not valid.');
        return;
      }
      setStatus('loading');
      playerRef.current?.loadVideoById({ videoId: clip.videoId, startSeconds: clip.start });
    },
    [fail],
  );

  const pause = useCallback(() => playerRef.current?.pauseVideo(), []);
  const resume = useCallback(() => playerRef.current?.playVideo(), []);

  const replay = useCallback(() => {
    const clip = clipRef.current;
    if (!clip) return;
    insideClipRef.current = false;
    setElapsed(0);
    playerRef.current?.seekTo(clip.start, true);
    playerRef.current?.playVideo();
  }, []);

  const stop = useCallback(() => {
    clipRef.current = null;
    playerRef.current?.stopVideo();
    setStatus('idle');
    setElapsed(0);
  }, []);

  const retryApi = useCallback(() => setAttempt((n) => n + 1), []);

  return { containerRef, api, status, elapsed, error, load, pause, resume, replay, stop, retryApi };
}
