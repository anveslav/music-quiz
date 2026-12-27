import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildCatalog, catalogFingerprint } from '../src/lib/catalog.ts';
import { gameReducer, getScores, newGame, type GameAction } from '../src/lib/game.ts';
import { createDeck, QUESTIONS } from '../src/lib/questions.ts';
import { parseSavedGame } from '../src/lib/storage.ts';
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
  assert.deepEqual(getScores(state.turns, songs), [100, 300]);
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
    { type: 'reset' },
  );
  assert.deepEqual(state, newGame(['Foxes', 'Team 2']));
});

test('saved game is restored only for the same songs', () => {
  const game = run({ type: 'rename', names: ['A', 'B'] }, { type: 'judge', songKey: '0-0', outcome: 'correct' });
  const print = catalogFingerprint(catalog);
  const raw = JSON.stringify({ fingerprint: print, game });
  assert.deepEqual(parseSavedGame(raw, print), game);
  assert.deepEqual(parseSavedGame(raw, 'other'), newGame(['A', 'B']));
  for (const bad of [null, '{', 'null', '{"game":null}', JSON.stringify({ fingerprint: print, game: { turns: [null] } })]) {
    assert.deepEqual(parseSavedGame(bad, print), newGame(), String(bad));
  }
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
