import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  MinusCircle,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { HandArtwork } from './components/HandArtwork';
import {
  CHOICES,
  Choice,
  MATCH_MODE_OPTIONS,
  MatchMode,
  RoundOutcome,
  RoundPhase,
  RoundRecord,
  capitalize,
  evaluateRound,
  getCpuChoice,
  getOutcomeDescription,
  getTargetWins,
} from './types/game';
import {
  playMatchVictorySound,
  playOutcomeSound,
  playSelectSound,
} from './utils/sound';

const REVEAL_DELAY_MS = 420;

export default function App() {
  const [mode, setMode] = useState<MatchMode>('free');
  const [phase, setPhase] = useState<RoundPhase>('idle');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const [playerScore, setPlayerScore] = useState<number>(0);
  const [cpuScore, setCpuScore] = useState<number>(0);
  const [ties, setTies] = useState<number>(0);
  const [winStreak, setWinStreak] = useState<number>(0);

  const [playerChoice, setPlayerChoice] = useState<Choice | null>(null);
  const [cpuChoice, setCpuChoice] = useState<Choice | null>(null);
  const [lastOutcome, setLastOutcome] = useState<RoundOutcome | null>(null);
  const [history, setHistory] = useState<RoundRecord[]>([]);

  const revealTimerRef = useRef<number | null>(null);
  const roundCounterRef = useRef<number>(0);

  const clearPendingTimer = useCallback(() => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPendingTimer();
    };
  }, [clearPendingTimer]);

  const resetGame = useCallback(
    (nextMode?: MatchMode) => {
      clearPendingTimer();
      if (nextMode) {
        setMode(nextMode);
      }
      setPhase('idle');
      setPlayerScore(0);
      setCpuScore(0);
      setTies(0);
      setWinStreak(0);
      setPlayerChoice(null);
      setCpuChoice(null);
      setLastOutcome(null);
      setHistory([]);
      roundCounterRef.current = 0;
    },
    [clearPendingTimer]
  );

  const handlePlayMove = useCallback(
    (selectedChoice: Choice) => {
      if (phase === 'revealing' || phase === 'match_over') {
        return;
      }

      clearPendingTimer();
      playSelectSound(soundEnabled);

      const nextCpuChoice = getCpuChoice();
      const outcome = evaluateRound(selectedChoice, nextCpuChoice);
      const targetWins = getTargetWins(mode);

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      setPlayerChoice(selectedChoice);
      setCpuChoice(null);
      setLastOutcome(null);
      setPhase('revealing');

      const delay = prefersReducedMotion ? 50 : REVEAL_DELAY_MS;

      revealTimerRef.current = window.setTimeout(() => {
        revealTimerRef.current = null;
        roundCounterRef.current += 1;
        const currentRound = roundCounterRef.current;

        const nextPlayerScore = outcome === 'win' ? playerScore + 1 : playerScore;
        const nextCpuScore = outcome === 'loss' ? cpuScore + 1 : cpuScore;

        setCpuChoice(nextCpuChoice);
        setLastOutcome(outcome);

        if (outcome === 'win') {
          setPlayerScore(nextPlayerScore);
          setWinStreak((prev) => prev + 1);
        } else if (outcome === 'loss') {
          setCpuScore(nextCpuScore);
          setWinStreak(0);
        } else {
          setTies((prev) => prev + 1);
        }

        setHistory((prev) => [
          {
            id: currentRound,
            roundNumber: currentRound,
            playerChoice: selectedChoice,
            cpuChoice: nextCpuChoice,
            outcome,
          },
          ...prev.slice(0, 7),
        ]);

        const matchCompleted =
          targetWins !== null &&
          (nextPlayerScore >= targetWins || nextCpuScore >= targetWins);

        if (matchCompleted) {
          setPhase('match_over');
          playMatchVictorySound(nextPlayerScore >= targetWins, soundEnabled);
        } else {
          setPhase('resolved');
          playOutcomeSound(outcome, soundEnabled);
        }
      }, delay);
    },
    [clearPendingTimer, cpuScore, mode, phase, playerScore, soundEnabled]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      const key = event.key.toLowerCase();
      if (phase === 'match_over' && (key === 'enter' || key === ' ')) {
        event.preventDefault();
        resetGame();
        return;
      }

      if (key === '1' || key === 'r') {
        event.preventDefault();
        handlePlayMove('rock');
      } else if (key === '2' || key === 'p') {
        event.preventDefault();
        handlePlayMove('paper');
      } else if (key === '3' || key === 's') {
        event.preventDefault();
        handlePlayMove('scissors');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePlayMove, phase, resetGame]);

  const targetWins = getTargetWins(mode);
  const playerWonMatch =
    phase === 'match_over' && targetWins !== null && playerScore >= targetWins;
  const cpuWonMatch =
    phase === 'match_over' && targetWins !== null && cpuScore >= targetWins;

  const playerAccent: 'neutral' | 'win' | 'loss' | 'tie' =
    phase === 'resolved' || phase === 'match_over'
      ? lastOutcome === 'win'
        ? 'win'
        : lastOutcome === 'loss'
          ? 'loss'
          : 'tie'
      : 'neutral';

  const cpuAccent: 'neutral' | 'win' | 'loss' | 'tie' =
    phase === 'resolved' || phase === 'match_over'
      ? lastOutcome === 'loss'
        ? 'win'
        : lastOutcome === 'win'
          ? 'loss'
          : 'tie'
      : 'neutral';

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] flex flex-col">
      {/* Top Bar */}
      <header className="w-full border-b border-[#E4E7EC] bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0">
            Rock Paper Scissors
          </h1>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            {/* Match Mode Segmented Control */}
            <div
              role="group"
              aria-label="Match mode"
              className="flex items-center gap-1 p-1 bg-[#F1F3F5] rounded-lg"
            >
              {MATCH_MODE_OPTIONS.map((option) => {
                const isActive = mode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => resetGame(option.id)}
                    aria-pressed={isActive}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] ${
                      isActive
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-[#64748B] hover:text-[#111827]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={soundEnabled ? 'Sound on' : 'Sound muted'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E4E7EC] bg-white text-[#475569] hover:text-[#111827] hover:border-[#CBD5E1] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827]"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Reset Match */}
            <button
              type="button"
              onClick={() => resetGame()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 h-10 rounded-lg border border-[#E4E7EC] bg-white text-xs font-semibold text-[#334155] hover:text-[#111827] hover:border-[#CBD5E1] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col gap-6 sm:gap-8">
        {/* Scoreboard Strip */}
        <section aria-label="Scoreboard" className="grid grid-cols-3 items-end gap-4 px-2">
          <div>
            <p className="text-xs font-semibold text-[#64748B]">You</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-3xl sm:text-4xl font-semibold text-[#111827]">
                {playerScore}
              </span>
              {targetWins !== null && (
                <span className="font-mono tabular-nums text-xs text-[#64748B]">
                  / {targetWins}
                </span>
              )}
            </div>
          </div>

          <div className="text-center pb-1">
            <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs font-medium text-[#64748B] font-mono tabular-nums">
              <span>Round {history.length}</span>
              <span aria-hidden="true">·</span>
              <span>Ties {ties}</span>
              {winStreak > 1 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#047857] font-semibold">
                    {winStreak} Win Streak
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs font-semibold text-[#64748B]">CPU</p>
            <div className="mt-1 flex items-baseline justify-end gap-2">
              {targetWins !== null && (
                <span className="font-mono tabular-nums text-xs text-[#64748B]">
                  / {targetWins}
                </span>
              )}
              <span className="font-mono tabular-nums text-3xl sm:text-4xl font-semibold text-[#111827]">
                {cpuScore}
              </span>
            </div>
          </div>
        </section>

        {/* Battle Stage Arena */}
        <section
          aria-label="Match Arena"
          aria-live="polite"
          className="bg-white border border-[#E4E7EC] rounded-2xl p-6 sm:p-10"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-8 sm:gap-4">
            {/* Player Hand */}
            <div className="flex flex-col items-center text-center gap-3">
              <span className="text-xs font-semibold text-[#64748B]">Your Throw</span>
              <div
                className={`w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center transition-transform duration-200 ${
                  phase === 'revealing' ? 'animate-hand-player' : ''
                }`}
              >
                <HandArtwork
                  choice={
                    phase === 'idle' || phase === 'revealing'
                      ? 'ready'
                      : (playerChoice ?? 'ready')
                  }
                  accent={playerAccent}
                  className="w-24 h-24 sm:w-28 sm:h-28"
                />
              </div>
              <span className="text-sm font-semibold text-[#111827] min-h-5">
                {phase === 'idle'
                  ? 'Ready'
                  : phase === 'revealing'
                    ? playerChoice
                      ? capitalize(playerChoice)
                      : 'Throwing...'
                    : playerChoice
                      ? capitalize(playerChoice)
                      : 'Ready'}
              </span>
            </div>

            {/* Center Verdict */}
            <div className="flex flex-col items-center justify-center text-center gap-3 py-2">
              {phase === 'idle' && (
                <>
                  <h2 className="font-display text-2xl font-bold text-[#111827] text-balance">
                    Make your move
                  </h2>
                  <p className="text-sm text-[#64748B] max-w-[22ch]">
                    Pick Rock, Paper, or Scissors below to start.
                  </p>
                </>
              )}

              {phase === 'revealing' && (
                <>
                  <h2 className="font-display text-2xl font-bold text-[#111827]">
                    Shoot...
                  </h2>
                  <p className="text-sm text-[#64748B]">CPU is throwing</p>
                </>
              )}

              {phase === 'resolved' && lastOutcome && playerChoice && cpuChoice && (
                <>
                  <div className="flex items-center justify-center gap-2">
                    {lastOutcome === 'win' && (
                      <CheckCircle2
                        className="w-6 h-6 text-[#059669] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    {lastOutcome === 'loss' && (
                      <XCircle
                        className="w-6 h-6 text-[#E11D48] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    {lastOutcome === 'tie' && (
                      <MinusCircle
                        className="w-6 h-6 text-[#D97706] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <h2
                      className={`font-display text-2xl sm:text-3xl font-bold ${
                        lastOutcome === 'win'
                          ? 'text-[#047857]'
                          : lastOutcome === 'loss'
                            ? 'text-[#BE123C]'
                            : 'text-[#B45309]'
                      }`}
                    >
                      {lastOutcome === 'win'
                        ? 'You Win'
                        : lastOutcome === 'loss'
                          ? 'CPU Wins'
                          : 'Draw'}
                    </h2>
                  </div>
                  <p className="text-sm font-medium text-[#475569]">
                    {getOutcomeDescription(lastOutcome, playerChoice, cpuChoice)}
                  </p>
                </>
              )}

              {phase === 'match_over' && playerChoice && cpuChoice && (
                <>
                  <div className="flex items-center justify-center gap-2">
                    {playerWonMatch ? (
                      <Trophy
                        className="w-6 h-6 text-[#059669] shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="w-6 h-6 text-[#E11D48] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <h2
                      className={`font-display text-2xl sm:text-3xl font-bold text-balance ${
                        playerWonMatch ? 'text-[#047857]' : 'text-[#BE123C]'
                      }`}
                    >
                      {playerWonMatch ? 'You Won the Match' : 'CPU Won the Match'}
                    </h2>
                  </div>
                  <p className="text-sm font-medium text-[#475569]">
                    Final score {playerScore} – {cpuScore}
                    {lastOutcome ? ` · ${getOutcomeDescription(lastOutcome, playerChoice, cpuChoice)}` : ''}
                  </p>
                  <button
                    type="button"
                    onClick={() => resetGame()}
                    className="mt-2 px-5 py-2.5 bg-[#111827] hover:bg-[#1F2937] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827]"
                  >
                    Play Again
                  </button>
                </>
              )}
            </div>

            {/* CPU Hand */}
            <div className="flex flex-col items-center text-center gap-3">
              <span className="text-xs font-semibold text-[#64748B]">CPU Throw</span>
              <div
                className={`w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center transition-transform duration-200 ${
                  phase === 'revealing' ? 'animate-hand-cpu' : ''
                }`}
              >
                <HandArtwork
                  choice={
                    phase === 'idle' || phase === 'revealing'
                      ? 'ready'
                      : (cpuChoice ?? 'ready')
                  }
                  mirrored={true}
                  accent={cpuAccent}
                  className="w-24 h-24 sm:w-28 sm:h-28"
                />
              </div>
              <span className="text-sm font-semibold text-[#111827] min-h-5">
                {phase === 'idle'
                  ? 'Waiting'
                  : phase === 'revealing'
                    ? 'Thinking...'
                    : cpuChoice
                      ? capitalize(cpuChoice)
                      : 'Waiting'}
              </span>
            </div>
          </div>
        </section>

        {/* Move Selection Controls */}
        <section aria-label="Choose your move">
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {CHOICES.map((item) => {
              const isSelected =
                (phase === 'revealing' || phase === 'resolved' || phase === 'match_over') &&
                playerChoice === item.id;
              const isDisabled = phase === 'revealing' || phase === 'match_over';

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handlePlayMove(item.id)}
                  className={`group relative flex flex-col items-center justify-center gap-2.5 px-3 py-5 sm:py-6 rounded-xl border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827] ${
                    isDisabled
                      ? 'bg-[#F8FAFC] border-[#E4E7EC] opacity-60 cursor-not-allowed'
                      : isSelected
                        ? 'bg-white border-[#111827] ring-1 ring-[#111827] cursor-pointer hover:-translate-y-0.5'
                        : 'bg-white border-[#E4E7EC] cursor-pointer hover:border-[#111827] hover:-translate-y-0.5 active:translate-y-0'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="hidden sm:inline-block absolute top-2.5 right-3 font-mono text-[11px] font-medium text-[#94A3B8]"
                  >
                    {item.shortcut}
                  </span>

                  <HandArtwork
                    choice={item.id}
                    className="w-12 h-12 sm:w-14 sm:h-14 transition-transform duration-150 group-hover:scale-105"
                  />

                  <div className="text-center">
                    <span className="block text-sm sm:text-base font-bold text-[#111827] whitespace-nowrap">
                      {item.label}
                    </span>
                    <span className="hidden sm:block mt-0.5 text-xs text-[#64748B] whitespace-nowrap">
                      {item.beatsLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          {cpuWonMatch && (
            <p className="mt-3 text-center text-xs text-[#64748B]">
              Press Enter or click Play Again to start a fresh series.
            </p>
          )}
        </section>

        {/* Recent Rounds History */}
        <section aria-label="Recent rounds" className="pt-2">
          <div className="flex items-center justify-between mb-3 px-1">
            <h3 className="text-sm font-semibold text-[#334155]">Recent Rounds</h3>
            <span className="text-xs text-[#64748B] font-mono tabular-nums">
              {history.length === 0 ? 'No throws yet' : `Showing last ${Math.min(history.length, 5)}`}
            </span>
          </div>

          {history.length === 0 ? (
            <div className="border-t border-[#E4E7EC] py-4 px-1 text-sm text-[#64748B]">
              Your round history will appear here after your first throw. Keyboard shortcuts: 1 (Rock), 2 (Paper), 3 (Scissors).
            </div>
          ) : (
            <ul className="border-t border-[#E4E7EC] divide-y divide-[#E4E7EC]">
              {history.slice(0, 5).map((round) => (
                <li
                  key={round.id}
                  className="py-3 px-1 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono tabular-nums text-xs font-medium text-[#64748B] w-14 shrink-0">
                      Round {String(round.roundNumber).padStart(2, '0')}
                    </span>
                    <span className="text-[#111827] font-medium truncate">
                      {capitalize(round.playerChoice)}{' '}
                      <span className="text-[#64748B] font-normal">vs</span>{' '}
                      {capitalize(round.cpuChoice)}
                    </span>
                  </div>

                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                      round.outcome === 'win'
                        ? 'text-[#047857]'
                        : round.outcome === 'loss'
                          ? 'text-[#BE123C]'
                          : 'text-[#B45309]'
                    }`}
                  >
                    {round.outcome === 'win'
                      ? 'You Won'
                      : round.outcome === 'loss'
                        ? 'CPU Won'
                        : 'Draw'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
