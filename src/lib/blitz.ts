import type { BlitzSong, Song } from '../types/index.ts';
import { BLITZ_CLIP_SECONDS } from './surprises.ts';
import { parseClip } from './youtube.ts';

export function buildBlitzPool(songs: Omit<Song, 'id'>[]): BlitzSong[] {
  return songs.flatMap(({ title, artist, youtubeUrl }) => {
    const clip = parseClip(youtubeUrl);
    return clip ? [{ title, artist, clip: { ...clip, duration: BLITZ_CLIP_SECONDS } }] : [];
  });
}
