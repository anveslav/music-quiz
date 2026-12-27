import { useEffect, useMemo, useReducer } from 'react';
import songsData from '../data/songs.json';
import { buildCatalog, catalogFingerprint } from '../lib/catalog';
import { gameReducer, getScores } from '../lib/game';
import { loadGame, saveGame } from '../lib/storage';

const catalog = buildCatalog(songsData.categories);
const fingerprint = catalogFingerprint(catalog);
const songsByKey = new Map(catalog.flatMap((c) => c.songs).map((song) => [song.key, song]));

export function useGame() {
  const [game, dispatch] = useReducer(gameReducer, fingerprint, loadGame);

  useEffect(() => saveGame(game, fingerprint), [game]);

  const scores = useMemo(() => getScores(game.turns, songsByKey), [game.turns]);
  const turnsByKey = useMemo(
    () => new Map(game.turns.map((turn) => [turn.songKey, turn])),
    [game.turns],
  );

  return { catalog, songsByKey, game, dispatch, scores, turnsByKey };
}
