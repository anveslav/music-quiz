import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildCatalog, catalogFingerprint } from '../src/lib/catalog.ts';
import { gameReducer, getHints, getScores, getUsableHints, newGame, type GameAction, type GameState } from '../src/lib/game.ts';
import { createDeck, QUESTIONS } from '../src/lib/questions.ts';
import { parseSavedGame } from '../src/lib/storage.ts';
import { dealSurprises, maskAnswer } from '../src/lib/surprises.ts';
import { parseClip, parseTime } from '../src/lib/youtube.ts';

const ID = '4NRXx6U8ABQ';
const catalog = buildCatalog([
  {
    id: 'a',
    name: 'A',
    icon: '🎵',
    songs: Array.from({ length: 11 }, (_, i) => ({
      id: 1, // repeated on purpose
      title: `T${i}`,
      artist: 'X',
      youtubeUrl: `https://youtu.be/${ID}`,
    })),
  },
]);
const songs = new Map(catalog[0].songs.map((s) => [s.key, s]));
const run = (...actions: GameAction[]) => actions.reduce(gameReducer, newGame());

test('parses the supported YouTube links', () => {
  const clip = { videoId: ID, start: 90, duration: 40 };
  assert.deepEqual(parseClip(`https://www.youtube.com/embed/${ID}?start=90&end=120&autoplay=1`), clip);
  assert.deepEqual(parseClip(`https://www.youtube.com/watch?v=${ID}&t=1m30s`), clip);
  assert.deepEqual(parseClip(`https://youtu.be/${ID}?t=90`), clip);
  assert.deepEqual(parseClip(`https://www.youtube.com/watch?v=${ID}#t=90s`), clip);
});

test('rejects links that are not YouTube videos', () => {
  for (const link of ['', 'nope', 'https://example.com/embed/' + ID, 'https://youtu.be/short', 'https://notyoutube.com/watch?v=' + ID]) {
    assert.equal(parseClip(link), null, link);
  }
});

test('parses times', () => {
  assert.equal(parseTime('1h2m3s'), 3723);
  assert.equal(parseTime('45s'), 45);
  assert.equal(parseTime('abc'), 0);
});

test('catalog keeps nine songs with unique keys and 100/200/300 points', () => {
  assert.equal(songs.size, 9);
  assert.deepEqual(catalog[0].songs.map((s) => s.points), [100, 100, 100, 200, 200, 200, 300, 300, 300]);
});

test('scores the team whose turn it is and passes the turn', () => {
  const state = run(
    { type: 'judge', songKey: '0-0', outcome: 'correct' },
    { type: 'judge', songKey: '0-8', outcome: 'correct' },
    { type: 'judge', songKey: '0-4', outcome: 'incorrect' },
  );
  assert.deepEqual(getScores(state.turns, songs, {}), [100, 300]);
  assert.equal(state.currentTeam, 1);
});

test('a song can only be judged once, and a skip keeps the turn', () => {
  const state = run(
    { type: 'judge', songKey: '0-0', outcome: 'skipped' },
    { type: 'judge', songKey: '0-0', outcome: 'correct' },
  );
  assert.equal(state.turns.length, 1);
  assert.equal(state.currentTeam, 0);
});

test('undo restores the score and the turn, even after a manual switch', () => {
  const state = run(
    { type: 'judge', songKey: '0-0', outcome: 'correct' },
    { type: 'switchTeam' },
    { type: 'switchTeam' },
    { type: 'undo' },
  );
  assert.deepEqual(state.turns, []);
  assert.equal(state.currentTeam, 0);
  assert.deepEqual(run({ type: 'undo' }), newGame());
});

test('reset keeps team names, blank names fall back to defaults', () => {
  const state = run(
    { type: 'rename', names: ['Foxes', '  '] },
    { type: 'judge', songKey: '0-0', outcome: 'correct' },
    { type: 'reset', surprises: {} },
  );
  assert.deepEqual(state, newGame(['Foxes', 'Team 2']));
});

test('saved game is restored only for the same songs', () => {
  const keys = [...songs.keys()];
  const game = { ...run({ type: 'rename', names: ['A', 'B'] }, { type: 'judge', songKey: '0-0', outcome: 'correct' }), surprises: { '0-1': 'hint' as const } };
  const print = catalogFingerprint(catalog);
  const raw = JSON.stringify({ fingerprint: print, game });
  assert.deepEqual(parseSavedGame(raw, print, keys), game);
  const isFresh = (result: GameState, names: [string, string]) =>
    assert.deepEqual({ ...result, surprises: {} }, newGame(names));
  isFresh(parseSavedGame(raw, 'other', keys), ['A', 'B']);
  for (const bad of [null, '{', 'null', '{"game":null}', JSON.stringify({ fingerprint: print, game: { turns: [null] } })]) {
    isFresh(parseSavedGame(bad, print, keys), ['Team 1', 'Team 2']);
  }
});

test('a game saved before surprises existed keeps its score and gets surprises under unopened songs', () => {
  const old = { teamNames: ['A', 'B'], currentTeam: 1, turns: [{ songKey: '0-0', team: 0, outcome: 'correct' }], played: ['0-0'], revealed: [] };
  const game = parseSavedGame(JSON.stringify({ fingerprint: 'x', game: old }), 'x', [...songs.keys()]);
  assert.deepEqual(game.turns, old.turns);
  assert.equal(Object.keys(game.surprises).length, 6);
  assert.ok(!('0-0' in game.surprises));
});

test('six surprises are dealt: 1 blitz in its fixed place, 2 hints, 2 doubles, 1 Grinch', () => {
  const keys = Array.from({ length: 45 }, (_, i) => `k${i}`);
  const kinds = Object.values(dealSurprises(keys)).sort();
  assert.deepEqual(kinds, ['blitz', 'double', 'double', 'grinch', 'hint', 'hint']);
  assert.equal(Object.keys(dealSurprises(['a', 'b'])).length, 2);
  for (let i = 0; i < 50; i++) {
    const dealt = dealSurprises(keys, 'k36');
    assert.equal(dealt.k36, 'blitz');
    assert.equal(Object.keys(dealt).length, 6);
  }
});

test('double, Grinch and blitz change the score, and undo reverts them', () => {
  const surprises = { '0-0': 'double', '0-1': 'grinch', '0-2': 'blitz' } as const;
  const play = (...actions: GameAction[]) => actions.reduce(gameReducer, newGame(undefined, surprises));
  const score = (state: GameState) => getScores(state.turns, songs, surprises);
  const doubled: GameAction = { type: 'judge', songKey: '0-0', outcome: 'correct' };
  const robbed: GameAction = { type: 'judge', songKey: '0-1', outcome: 'correct' };
  assert.deepEqual(score(play(doubled)), [200, 0]);
  assert.deepEqual(score(play(doubled, robbed)), [0, 300]); // only 200 to steal
  assert.deepEqual(score(play(doubled, robbed, { type: 'undo' })), [200, 0]);
  assert.deepEqual(score(play(robbed)), [100, 0]); // nothing to steal
  const blitz = play({ type: 'blitz', songKey: '0-2', guessed: 6 });
  assert.deepEqual(score(blitz), [300, 0]);
  assert.deepEqual(score(gameReducer(blitz, robbed)), [0, 400]); // the full 300 stolen
  assert.equal(blitz.currentTeam, 1);
});

test('a hint is earned once, only works on later songs and can be spent once', () => {
  const start = newGame(undefined, { '0-0': 'hint' });
  const found = [{ type: 'play', songKey: '0-0' }, { type: 'play', songKey: '0-0' }, { type: 'useHint', songKey: '0-0' }] as GameAction[];
  const state = found.reduce(gameReducer, start);
  assert.deepEqual(getHints(state), [1, 0]);
  assert.deepEqual(getUsableHints(state, '0-0'), [0, 0]);
  const spent = [{ type: 'useHint', songKey: '0-1' }, { type: 'useHint', songKey: '0-2' }] as GameAction[];
  const after = spent.reduce(gameReducer, state);
  assert.deepEqual(after.hinted, [{ songKey: '0-1', team: 0 }]);
  assert.deepEqual(getHints(after), [0, 0]);
});

test('a hint shows only the first letters', () => {
  assert.equal(maskAnswer('The Cardigans'), 'T•• C••••••••');
  assert.equal(maskAnswer('Маша и Медведи'), 'М••• и М••••••');
});

test('questions are unique and none repeats until all have been shown', () => {
  assert.equal(new Set(QUESTIONS).size, QUESTIONS.length);
  const draw = createDeck(QUESTIONS);
  const drawn = Array.from({ length: QUESTIONS.length * 3 }, draw);
  for (let i = 0; i < 3; i++) {
    const round = drawn.slice(i * QUESTIONS.length, (i + 1) * QUESTIONS.length);
    assert.equal(new Set(round).size, QUESTIONS.length);
  }
  assert.ok(drawn.every((question, i) => question !== drawn[i - 1]));
});
