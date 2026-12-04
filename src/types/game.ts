export type Choice = 'rock' | 'paper' | 'scissors';

export type RoundOutcome = 'win' | 'loss' | 'tie';

export type MatchMode = 'free' | 'bo3' | 'bo5';

export type RoundPhase = 'idle' | 'revealing' | 'resolved' | 'match_over';

export interface RoundRecord {
  id: number;
  roundNumber: number;
  playerChoice: Choice;
  cpuChoice: Choice;
  outcome: RoundOutcome;
}

export interface ChoiceMeta {
  id: Choice;
  label: string;
  beatsLabel: string;
  shortcut: string;
}

export const CHOICES: ChoiceMeta[] = [
  {
    id: 'rock',
    label: 'Rock',
    beatsLabel: 'Crushes Scissors',
    shortcut: '1',
  },
  {
    id: 'paper',
    label: 'Paper',
    beatsLabel: 'Covers Rock',
    shortcut: '2',
  },
  {
    id: 'scissors',
    label: 'Scissors',
    beatsLabel: 'Cuts Paper',
    shortcut: '3',
  },
];

export const MATCH_MODE_OPTIONS: { id: MatchMode; label: string; targetWins: number | null }[] = [
  { id: 'free', label: 'Free Play', targetWins: null },
  { id: 'bo3', label: 'Best of 3', targetWins: 2 },
  { id: 'bo5', label: 'Best of 5', targetWins: 3 },
];

export function getTargetWins(mode: MatchMode): number | null {
  switch (mode) {
    case 'bo3':
      return 2;
    case 'bo5':
      return 3;
    case 'free':
      return null;
  }
}

export function getCpuChoice(): Choice {
  const options: Choice[] = ['rock', 'paper', 'scissors'];
  const index = Math.floor(Math.random() * options.length);
  return options[index];
}

export function evaluateRound(player: Choice, cpu: Choice): RoundOutcome {
  if (player === cpu) {
    return 'tie';
  }
  if (
    (player === 'rock' && cpu === 'scissors') ||
    (player === 'paper' && cpu === 'rock') ||
    (player === 'scissors' && cpu === 'paper')
  ) {
    return 'win';
  }
  return 'loss';
}

export function getOutcomeDescription(
  outcome: RoundOutcome,
  player: Choice,
  cpu: Choice
): string {
  if (outcome === 'tie') {
    const label = capitalize(player);
    return `Both chose ${label}`;
  }

  const winningChoice = outcome === 'win' ? player : cpu;
  if (winningChoice === 'rock') {
    return 'Rock crushes Scissors';
  }
  if (winningChoice === 'paper') {
    return 'Paper covers Rock';
  }
  return 'Scissors cuts Paper';
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
