import type { Clip } from '../types/index.ts';

/** Every clip plays this long from its start time; `end` in the link is ignored. */
export const CLIP_SECONDS = 40;

const VIDEO_ID = /^[\w-]{11}$/;
const HOSTS = /(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/;

/** Accepts "90", "90s", "1m30s" and "1h2m3s". */
export function parseTime(value: string | null): number {
  if (!value) return 0;
  if (/^\d+(\.\d+)?$/.test(value)) return Number(value);
  const match = value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  if (!match) return 0;
  const [, h = '0', m = '0', s = '0'] = match;
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
}

/** Turns any common YouTube link into a clip, or null if it isn't one. */
export function parseClip(link: string): Clip | null {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  if (!HOSTS.test(url.hostname)) return null;

  const [first, second] = url.pathname.split('/').filter(Boolean);
  const videoId = url.hostname.endsWith('youtu.be')
    ? first
    : ['embed', 'shorts', 'live', 'v'].includes(first)
      ? second
      : url.searchParams.get('v');
  if (!videoId || !VIDEO_ID.test(videoId)) return null;

  const hashTime = url.hash.match(/t=([\dhms]+)/)?.[1] ?? null;
  const start = parseTime(url.searchParams.get('start') ?? url.searchParams.get('t') ?? hashTime);
  return { videoId, start, duration: CLIP_SECONDS };
}
