import type { Level, TeamIndex } from '../types';

export const LEVEL_BG: Record<Level, string> = {
  bronze: 'bg-bronze',
  silver: 'bg-silver',
  gold: 'bg-gold',
};

export const TEAM_BG: Record<TeamIndex, string> = { 0: 'bg-team1', 1: 'bg-team2' };
export const TEAM_TEXT: Record<TeamIndex, string> = { 0: 'text-team1', 1: 'text-team2' };
