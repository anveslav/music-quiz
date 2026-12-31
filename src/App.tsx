import { useState } from 'react';
import { BlitzPanel } from './components/BlitzPanel';
import { ResetDialog } from './components/ResetDialog';
import { ResultsDialog } from './components/ResultsDialog';
import { RulesDialog } from './components/RulesDialog';
import { ScoreBoard } from './components/ScoreBoard';
import { SongBoard } from './components/SongBoard';
import { SongPanel } from './components/SongPanel';
import { Stage } from './components/Stage';
import { SurpriseIntro } from './components/SurpriseIntro';
import { TeamsDialog } from './components/TeamsDialog';
import { FestiveDecor } from './festive/FestiveDecor';
import { nextSpark } from './festive/sparks';
import { useFestive } from './festive/useFestive';
import { useBlitz } from './hooks/useBlitz';
import { useClipPlayer } from './hooks/useClipPlayer';
import { useGame } from './hooks/useGame';
import { getUsableHints, hasMark, songValue } from './lib/game';
import { createDeck, QUESTIONS } from './lib/questions';
import { BLITZ_POINTS, BLITZ_SECONDS } from './lib/surprises';
import type { BoardSong, Outcome } from './types';

const drawQuestion = createDeck(QUESTIONS);

type OpenDialog = 'rules' | 'teams' | 'reset' | 'results' | null;

export default function App() {
  const { catalog, songsByKey, game, dispatch, resetGame, scores, hints, turnsByKey } = useGame();
  const player = useClipPlayer();
  const blitz = useBlitz(player);
  const { festive, toggleFestive } = useFestive();
  const [song, setSong] = useState<BoardSong | null>(null);
  const [showIntro, setShowIntro] = useState(false);
  const [question, setQuestion] = useState('');
  const [spark, setSpark] = useState<string | null>(null);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const closeDialog = () => setDialog(null);

  const { teamNames, currentTeam, turns } = game;
  const surprise = song ? game.surprises[song.key] : undefined;
  const lastSong = songsByKey.get(turns.at(-1)?.songKey ?? '');

  const openSong = (picked: BoardSong) => {
    setSong(picked);
    setQuestion(drawQuestion());
    setSpark(nextSpark(spark));
    dispatch({ type: 'play', songKey: picked.key });
    const kind = game.surprises[picked.key];
    const announce = kind === 'blitz' || (kind !== undefined && !hasMark(game.found, picked.key));
    setShowIntro(announce);
    if (!announce) player.load(picked.clip);
  };

  const leaveIntro = () => {
    setShowIntro(false);
    if (surprise === 'blitz') blitz.start();
    else if (song) player.load(song.clip);
  };

  const replaySong = () => {
    setSpark(nextSpark(spark));
    player.replay();
  };

  const closeSong = () => {
    player.stop();
    blitz.clear();
    setSong(null);
  };

  const judge = (outcome: Outcome) => {
    if (!song) return;
    dispatch({ type: 'judge', songKey: song.key, outcome });
    closeSong();
  };

  const saveBlitz = (guessed: number) => {
    if (!song) return;
    dispatch({ type: 'blitz', songKey: song.key, guessed });
    closeSong();
  };

  const startNewGame = () => {
    closeSong();
    resetGame();
    closeDialog();
  };

  const renderPanel = () => {
    if (!song) return null;
    const team = { teamName: teamNames[currentTeam], team: currentTeam };
    if (showIntro && surprise) {
      return <SurpriseIntro kind={surprise} {...team} onContinue={leaveIntro} />;
    }
    if (blitz.round) {
      return (
        <BlitzPanel
          round={blitz.round}
          elapsed={blitz.elapsed}
          loading={player.status === 'loading'}
          {...team}
          onAnswer={blitz.answer}
          onFinish={() => blitz.finish()}
          onToggle={blitz.toggleAnswer}
          onSave={saveBlitz}
        />
      );
    }
    return (
      <SongPanel
        song={song}
        surprise={surprise}
        value={songValue(song, game.surprises)}
        status={player.status}
        error={player.error}
        revealed={game.revealed.includes(song.key)}
        question={question}
        {...team}
        hinted={hasMark(game.hinted, song.key)}
        hints={getUsableHints(game, song.key)[currentTeam]}
        onUseHint={() => dispatch({ type: 'useHint', songKey: song.key })}
        onPause={player.pause}
        onResume={player.resume}
        onReplay={replaySong}
        onRetry={() => player.load(song.clip)}
        onReveal={() => dispatch({ type: 'reveal', songKey: song.key })}
        onJudge={judge}
      />
    );
  };

  const controls = [
    { label: 'Rules', onClick: () => setDialog('rules') },
    { label: 'Teams', onClick: () => setDialog('teams') },
    {
      label: 'Undo',
      onClick: () => dispatch({ type: 'undo' }),
      disabled: !lastSong || song !== null,
      title: lastSong && `Undo the mark for ${lastSong.categoryName}, song ${lastSong.number}`,
    },
    { label: 'Reset', onClick: () => setDialog('reset') },
    {
      label: 'Finish',
      onClick: () => {
        closeSong();
        setDialog('results');
      },
    },
  ];

  return (
    <div className="app-shell relative flex h-screen min-h-[700px] min-w-[1120px] flex-col gap-4 p-5">
      {festive && <FestiveDecor />}
      <ScoreBoard
        names={teamNames}
        scores={scores}
        hints={hints}
        currentTeam={currentTeam}
        festive={festive}
        onToggleFestive={toggleFestive}
        onSwitchTeam={() => dispatch({ type: 'switchTeam' })}
      >
        {controls.map(({ label, ...button }) => (
          <button
            key={label}
            {...button}
            className="rounded-full px-3 py-1.5 font-medium text-mist transition-colors enabled:hover:bg-raised enabled:hover:text-cream disabled:opacity-40"
          >
            {label}
          </button>
        ))}
      </ScoreBoard>

      {player.api === 'loading' && (
        <p role="status" className="text-center text-mist">Connecting to YouTube…</p>
      )}
      {player.api === 'failed' && (
        <div role="alert" className="flex items-center justify-center gap-5 rounded-2xl bg-raised p-3">
          <span>Can't reach YouTube, so songs won't play. Check the connection or ad blocker.</span>
          <button className="btn btn-main py-2" onClick={player.retryApi}>Try again</button>
        </div>
      )}

      <main className="relative min-h-0 flex-1">
        <div className={`h-full ${song ? 'invisible' : ''}`}>
          <SongBoard
            catalog={catalog}
            turnsByKey={turnsByKey}
            played={game.played}
            teamNames={teamNames}
            disabled={player.api !== 'ready'}
            onPick={openSong}
          />
        </div>
        <Stage
          song={song}
          label={surprise === 'blitz' ? BLITZ_POINTS : song ? songValue(song, game.surprises) : 0}
          spark={festive ? spark : null}
          playerContainerRef={player.containerRef}
          playing={player.status === 'playing'}
          elapsed={blitz.round ? blitz.elapsed : player.elapsed}
          duration={showIntro ? null : blitz.round ? BLITZ_SECONDS : (song?.clip?.duration ?? null)}
          onClose={closeSong}
        >
          {renderPanel()}
        </Stage>
      </main>

      {dialog === 'rules' && <RulesDialog onClose={closeDialog} />}
      {dialog === 'teams' && (
        <TeamsDialog
          names={teamNames}
          onSave={(names) => dispatch({ type: 'rename', names })}
          onClose={closeDialog}
        />
      )}
      {dialog === 'reset' && <ResetDialog onReset={startNewGame} onClose={closeDialog} />}
      {dialog === 'results' && (
        <ResultsDialog
          names={teamNames}
          scores={scores}
          turns={turns}
          onNewGame={startNewGame}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}
