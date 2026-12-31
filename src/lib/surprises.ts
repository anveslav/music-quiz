import type { SurpriseKind } from '../types/index.ts';

/** How many of each surprise are hidden on the board in every new game. */
const SURPRISE_COUNTS: Record<SurpriseKind, number> = { blitz: 1, hint: 2, double: 2, grinch: 1 };

/** The blitz always hides here. If the song list has no such category, its place is random. */
export const BLITZ_PLACE = { categoryId: 'new-year-cinema', song: 1 };

export const GRINCH_STEAL = 100;
export const BLITZ_POINTS = 50;
export const BLITZ_SECONDS = 60;
export const BLITZ_CLIP_SECONDS = 10;

export type Surprises = Record<string, SurpriseKind>;

export const SURPRISE_INFO: Record<SurpriseKind, { icon: string; name: string; text: string }> = {
  blitz: {
    icon: '⚡',
    name: 'Blitz',
    text: `${BLITZ_SECONDS} seconds, short clips, ${BLITZ_POINTS} points for every artist you name.`,
  },
  hint: {
    icon: '💡',
    name: 'Hint',
    text: 'You get a hint. Use it on any later song to see the first letters of the answer.',
  },
  double: {
    icon: '💰',
    name: 'Double points',
    text: 'A correct answer here is worth twice as much.',
  },
  grinch: {
    icon: '😈',
    name: 'The Grinch',
    text: `Answer correctly and you also steal ${GRINCH_STEAL} points from the other team.`,
  },
};

/** Hides the surprises under random songs, except the blitz when `blitzKey` is given. */
export function dealSurprises(songKeys: string[], blitzKey?: string): Surprises {
  const free = [...songKeys];
  const surprises: Surprises = {};
  for (const [kind, count] of Object.entries(SURPRISE_COUNTS) as [SurpriseKind, number][]) {
    for (let i = 0; i < count && free.length > 0; i++) {
      const fixed = kind === 'blitz' && blitzKey ? free.indexOf(blitzKey) : -1;
      const index = fixed >= 0 ? fixed : Math.floor(Math.random() * free.length);
      const [key] = free.splice(index, 1);
      surprises[key] = kind;
    }
  }
  return surprises;
}

/** "The Cardigans" becomes "T•• C••••••••". */
export const maskAnswer = (answer: string): string =>
  answer.replace(/([\p{L}\p{N}])([\p{L}\p{N}]*)/gu, (_, first: string, rest: string) =>
    first + '•'.repeat([...rest].length),
  );
