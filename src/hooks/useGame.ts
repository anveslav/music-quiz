import { useCallback, useEffect, useMemo, useReducer } from 'react';
import songsData from '../data/songs.json';
import { buildCatalog, catalogFingerprint } from '../lib/catalog';
import { gameReducer, getHints, getScores } from '../lib/game';
import { loadGame, saveGame } from '../lib/storage';
import { BLITZ_PLACE, dealSurprises } from '../lib/surprises';

const catalog = buildCatalog(songsData.categories);
const fingerprint = catalogFingerprint(catalog);
const songsByKey = new Map(catalog.flatMap((c) => c.songs).map((song) => [song.key, song]));
const songKeys = [...songsByKey.keys()];
const blitzKey = catalog
  .find((category) => category.id === BLITZ_PLACE.categoryId)
  ?.songs.find((song) => song.number === BLITZ_PLACE.song)?.key;

export function useGame() {
  const [game, dispatch] = useReducer(gameReducer, null, () => loadGame(fingerprint, songKeys, blitzKey));

  useEffect(() => saveGame(game, fingerprint), [game]);

  const resetGame = useCallback(
    () => dispatch({ type: 'reset', surprises: dealSurprises(songKeys, blitzKey) }),
    [],
  );

  const scores = useMemo(
    () => getScores(game.turns, songsByKey, game.surprises),
    [game.turns, game.surprises],
  );
  const hints = useMemo(() => getHints(game), [game]);
  const turnsByKey = useMemo(
    () => new Map(game.turns.map((turn) => [turn.songKey, turn])),
    [game.turns],
  );

  return { catalog, songsByKey, game, dispatch, resetGame, scores, hints, turnsByKey };
}
