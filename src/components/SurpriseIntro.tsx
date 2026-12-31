import { ArrowRight } from 'lucide-react';
import { SURPRISE_INFO } from '../lib/surprises';
import type { SurpriseKind, TeamIndex } from '../types';
import { TEAM_TEXT } from './theme';

interface SurpriseIntroProps {
  kind: SurpriseKind;
  teamName: string;
  team: TeamIndex;
  onContinue: () => void;
}

/** Announces a surprise before any music starts. */
export function SurpriseIntro({ kind, teamName, team, onContinue }: SurpriseIntroProps) {
  const { icon, name, text } = SURPRISE_INFO[kind];
  return (
    <div className="flex min-w-0 flex-col items-start">
      <div aria-hidden className="surprise-pop mb-5 text-8xl leading-none">{icon}</div>
      <p className="mb-2 text-lg">
        <strong className={`break-words ${TEAM_TEXT[team]}`}>{teamName}</strong>, you found a surprise!
      </p>
      <h2 className="mb-4 font-display text-5xl font-extrabold leading-tight">{name}</h2>
      <p className="mb-9 text-xl text-mist">{text}</p>
      <button className="btn btn-main px-9 py-5 text-lg" onClick={onContinue}>
        {kind === 'blitz' ? 'Start the blitz' : 'Play the song'}
        <ArrowRight className="h-6 w-6" />
      </button>
    </div>
  );
}
