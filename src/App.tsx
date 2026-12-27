import { useState } from 'react';
import { ResetDialog } from './components/ResetDialog';
import { ResultsDialog } from './components/ResultsDialog';
import { RulesDialog } from './components/RulesDialog';
import { ScoreBoard } from './components/ScoreBoard';
import { SongBoard } from './components/SongBoard';
import { Stage } from './components/Stage';
import { TeamsDialog } from './components/TeamsDialog';
import { FestiveDecor } from './festive/FestiveDecor';
import { nextSpark } from './festive/sparks';
import { useFestive } from './festive/useFestive';
import { useClipPlayer } from './hooks/useClipPlayer';
import { useGame } from './hooks/useGame';
import { createDeck, QUESTIONS } from './lib/questions';
import type { BoardSong, Outcome } from './types';

const drawQuestion = createDeck(QUESTIONS);

type OpenDialog = 'rules' | 'teams' | 'reset' | 'results' | null;

export default function App() {
  const { catalog, songsByKey, game, dispatch, scores, turnsByKey } = useGame();
  const player = useClipPlayer();
  const { festive, toggleFestive } = useFestive();
  const [song, setSong] = useState<BoardSong | null>(null);
  const [question, setQuestion] = useState('');
  const [spark, setSpark] = useState<string | null>(null);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const closeDialog = () => setDialog(null);

  const { teamNames, currentTeam, turns } = game;
  const lastSong = songsByKey.get(turns.at(-1)?.songKey ?? '');

  const openSong = (picked: BoardSong) => {
    setSong(picked);
    setQuestion(drawQuestion());
    setSpark(nextSpark(spark));
    dispatch({ type: 'play', songKey: picked.key });
    player.load(picked.clip);
  };

  const replaySong = () => {
    setSpark(nextSpark(spark));
    player.replay();
  };

  const closeSong = () => {
    player.stop();
    setSong(null);
  };

  const judge = (outcome: Outcome) => {
    if (!song) return;
    dispatch({ type: 'judge', songKey: song.key, outcome });
    closeSong();
  };

  const startNewGame = () => {
    closeSong();
    dispatch({ type: 'reset' });
    closeDialog();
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
          question={question}
          spark={festive ? spark : null}
          playerContainerRef={player.containerRef}
          status={player.status}
          elapsed={player.elapsed}
          error={player.error}
          revealed={song !== null && game.revealed.includes(song.key)}
          teamName={teamNames[currentTeam]}
          team={currentTeam}
          onPause={player.pause}
          onResume={player.resume}
          onReplay={replaySong}
          onRetry={() => song && player.load(song.clip)}
          onReveal={() => song && dispatch({ type: 'reveal', songKey: song.key })}
          onJudge={judge}
          onClose={closeSong}
        />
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
