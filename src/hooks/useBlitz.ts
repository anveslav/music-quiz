import { useCallback, useEffect, useRef, useState } from 'react';
import blitzData from '../data/blitz.json';
import { buildBlitzPool } from '../lib/blitz';
import { createDeck } from '../lib/questions';
import { BLITZ_SECONDS } from '../lib/surprises';
import type { BlitzSong } from '../types';
import type { useClipPlayer } from './useClipPlayer';

const pool = buildBlitzPool(blitzData.songs);
const drawSong = createDeck(pool);
const TICK_MS = 100;
/** After this many broken videos in a row the round ends instead of looping forever. */
const MAX_FAILURES = 3;

export interface BlitzAnswer {
  song: BlitzSong;
  guessed: boolean;
}

export interface BlitzRound {
  /** null only when blitz.json has no usable songs. */
  current: BlitzSong | null;
  answers: BlitzAnswer[];
  done: boolean;
}

/** Runs a blitz round. The clock ticks only while music is playing, so loading costs no time. */
export function useBlitz({ status, load, stop }: ReturnType<typeof useClipPlayer>) {
  const [round, setRound] = useState<BlitzRound | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const failures = useRef(0);
  const running = round !== null && !round.done;

  const playNext = useCallback(
    (answers: BlitzAnswer[]) => {
      if (pool.length === 0) {
        setRound({ current: null, answers, done: true });
        return;
      }
      const current = drawSong();
      setRound({ current, answers, done: false });
      load(current.clip);
    },
    [load],
  );

  const start = useCallback(() => {
    failures.current = 0;
    setElapsed(0);
    playNext([]);
  }, [playNext]);

  const answer = useCallback(
    (guessed: boolean) => {
      if (round?.current && !round.done) playNext([...round.answers, { song: round.current, guessed }]);
    },
    [round, playNext],
  );

  /** The song that was playing is listed too, so the host can still count it. */
  const finish = useCallback(
    (includeCurrent = true) => {
      stop();
      setRound((r) => {
        if (!r || r.done) return r;
        const answers = includeCurrent && r.current
          ? [...r.answers, { song: r.current, guessed: false }]
          : r.answers;
        return { ...r, answers, done: true };
      });
    },
    [stop],
  );

  /** Lets the host correct a mark once the answers are on screen. */
  const toggleAnswer = useCallback((index: number) => {
    setRound(
      (r) =>
        r && {
          ...r,
          answers: r.answers.map((a, i) => (i === index ? { ...a, guessed: !a.guessed } : a)),
        },
    );
  }, []);

  const clear = useCallback(() => setRound(null), []);

  useEffect(() => {
    if (!running || status !== 'playing') return;
    failures.current = 0;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const delta = (now - last) / 1000;
      last = now;
      setElapsed((seconds) => Math.min(seconds + delta, BLITZ_SECONDS));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [running, status]);

  useEffect(() => {
    if (running && elapsed >= BLITZ_SECONDS) finish();
  }, [running, elapsed, finish]);

  // Move on by itself when a clip runs out or a video is broken.
  const handledStatus = useRef(status);
  useEffect(() => {
    if (handledStatus.current === status) return;
    handledStatus.current = status;
    if (!running) return;
    if (status === 'ended') answer(false);
    if (status === 'error') {
      failures.current += 1;
      if (failures.current >= MAX_FAILURES) finish(false);
      else playNext(round.answers);
    }
  }, [status, running, round, answer, finish, playNext]);

  return { round, elapsed, start, answer, finish, toggleAnswer, clear };
}
