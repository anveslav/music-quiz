export const SPARKS = ['❄️', '🎁', '⭐', '🎄', '🔔', '🍬', '⛄', '🍊', '🦌', '🎅'];

/** A random figure that always differs from the previous one. */
export function nextSpark(previous: string | null): string {
  const options = SPARKS.filter((spark) => spark !== previous);
  return options[Math.floor(Math.random() * options.length)];
}
