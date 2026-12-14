import React, { useEffect, useRef, useState } from 'react';
import { Fuel, Check, X, Clock, Delete, Zap } from 'lucide-react';
import { MathChallengeData, MathScoreBreakdown } from '../types/game';
import { calculateMathScore, MAX_PROGRESSION_STEP } from '../game/mathChallenge';

interface MathChallengeModalProps {
  challenge: MathChallengeData;
  streak: number;
  solvedCount: number;
  onResolve: (isCorrect: boolean, timedOut?: boolean, elapsedMs?: number) => void;
}

export const MathChallengeModal: React.FC<MathChallengeModalProps> = ({
  challenge,
  streak,
  solvedCount,
  onResolve
}) => {
  const [typedValue, setTypedValue] = useState<string>('');
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong' | 'timeout'>('idle');
  const [earnedScore, setEarnedScore] = useState<MathScoreBreakdown | null>(null);
  const [timeLeftMs, setTimeLeftMs] = useState<number | null>(
    challenge.timeLimitSeconds !== null ? challenge.timeLimitSeconds * 1000 : null
  );

  const inputRef = useRef<HTMLInputElement | null>(null);
  const resolveTimerRef = useRef<number | null>(null);
  const resolvedRef = useRef<boolean>(false);
  const openedAtRef = useRef<number>(performance.now());

  const isTimed = challenge.timeLimitSeconds !== null;
  const totalTimeMs = (challenge.timeLimitSeconds || 10) * 1000;
  const isMultipleChoice = challenge.answerFormat === 'multiple_choice';

  // Reset local state whenever a new challenge appears
  useEffect(() => {
    resolvedRef.current = false;
    openedAtRef.current = performance.now();
    setTypedValue('');
    setSelectedChoice(null);
    setResult('idle');
    setEarnedScore(null);
    setTimeLeftMs(challenge.timeLimitSeconds !== null ? challenge.timeLimitSeconds * 1000 : null);

    // Auto-focus numeric input on desktop (avoid popping virtual keyboard unexpectedly on touch devices)
    const isCoarsePointer = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
    if (!isCoarsePointer && inputRef.current) {
      inputRef.current.focus();
    }

    return () => {
      if (resolveTimerRef.current !== null) {
        window.clearTimeout(resolveTimerRef.current);
      }
    };
  }, [challenge.id, challenge.timeLimitSeconds]);

  // Smooth high-precision countdown when Timed Mode is enabled
  useEffect(() => {
    if (!isTimed || result !== 'idle') return;

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (resolvedRef.current) return;
      const elapsed = now - startTime;
      const remaining = Math.max(0, totalTimeMs - elapsed);
      setTimeLeftMs(remaining);

      if (remaining <= 0) {
        resolvedRef.current = true;
        setResult('timeout');
        resolveTimerRef.current = window.setTimeout(() => {
          onResolve(false, true, totalTimeMs);
        }, 850);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [challenge.id, isTimed, totalTimeMs, result, onResolve]);

  const submitAnswer = (numericAnswer: number, fromChoice?: number) => {
    if (resolvedRef.current || result !== 'idle') return;
    resolvedRef.current = true;

    const elapsedMs = Math.max(250, performance.now() - openedAtRef.current);

    if (fromChoice !== undefined) {
      setSelectedChoice(fromChoice);
    }

    const isCorrect = numericAnswer === challenge.answer;
    if (isCorrect) {
      setEarnedScore(calculateMathScore(challenge, elapsedMs, streak + 1));
    }
    setResult(isCorrect ? 'correct' : 'wrong');

    const delayMs = isCorrect ? 680 : 820;
    resolveTimerRef.current = window.setTimeout(() => {
      onResolve(isCorrect, false, elapsedMs);
    }, delayMs);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (resolvedRef.current || result !== 'idle') return;
    const trimmed = typedValue.trim();
    if (!trimmed) return;
    const parsed = parseInt(trimmed, 10);
    if (isNaN(parsed)) return;
    submitAnswer(parsed);
  };

  const appendDigit = (digit: string) => {
    if (resolvedRef.current || result !== 'idle') return;
    setTypedValue(prev => (prev.length < 4 ? prev + digit : prev));
  };

  const backspaceDigit = () => {
    if (resolvedRef.current || result !== 'idle') return;
    setTypedValue(prev => prev.slice(0, -1));
  };

  const timePct = isTimed && timeLeftMs !== null ? Math.max(0, Math.min(100, (timeLeftMs / totalTimeMs) * 100)) : 100;
  const secondsDisplay = timeLeftMs !== null ? (timeLeftMs / 1000).toFixed(1) : '0.0';
  const isUrgent = isTimed && timeLeftMs !== null && timeLeftMs <= 3000;
  const isWarning = isTimed && timeLeftMs !== null && timeLeftMs <= totalTimeMs * 0.45 && !isUrgent;

  const difficultyLabel =
    challenge.difficulty === 'easy'
      ? 'Easy'
      : challenge.difficulty === 'medium'
        ? 'Medium'
        : 'Hard';

  const modeSummary =
    challenge.progressionMode === 'progressive'
      ? `Progressive · Step ${challenge.progressionStep || 1}/${MAX_PROGRESSION_STEP}`
      : `Flashcard · ${difficultyLabel}`;

  return (
    <div
      id="math-challenge-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm select-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="math-challenge-heading"
    >
      <div
        className={`w-full max-w-md rounded-2xl border p-5 sm:p-7 shadow-2xl transition-colors duration-200 bg-slate-900 text-white ${
          result === 'correct'
            ? 'border-emerald-400'
            : result === 'wrong' || result === 'timeout'
              ? 'border-rose-500'
              : isUrgent
                ? 'border-rose-500/80'
                : 'border-amber-400/60'
        }`}
      >
        {/* Top Metadata Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-3">
          <div className="flex items-center gap-1.5 font-medium text-amber-300">
            <Fuel size={15} />
            <span id="math-challenge-heading">Fuel Empty — Solve to Refuel</span>
          </div>
          <div className="font-mono tabular-nums text-slate-400">
            <span className="text-cyan-300">{modeSummary}</span>
            <span aria-hidden="true"> · </span>
            <span>Solved {solvedCount}</span>
            {streak > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="text-emerald-400">Streak {streak}</span>
              </>
            )}
          </div>
        </div>

        {/* Countdown Timer Bar (Timed Mode) OR Fuel Status Bar (Unlimited Mode) */}
        {isTimed ? (
          <div className="mb-5">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className={`flex items-center gap-1 font-medium ${isUrgent ? 'text-rose-400' : isWarning ? 'text-amber-300' : 'text-cyan-300'}`}>
                <Clock size={13} />
                <span>Time Remaining</span>
              </span>
              <span className={`font-mono font-bold tabular-nums text-sm ${isUrgent ? 'text-rose-400' : isWarning ? 'text-amber-300' : 'text-white'}`}>
                {secondsDisplay}s
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${result === 'correct' ? 100 : timePct}%` }}
                className={`h-full transition-colors duration-150 ${
                  result === 'correct'
                    ? 'bg-emerald-400'
                    : result === 'wrong' || result === 'timeout' || isUrgent
                      ? 'bg-rose-500'
                      : isWarning
                        ? 'bg-amber-400'
                        : 'bg-cyan-400'
                }`}
              />
            </div>
          </div>
        ) : (
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-5">
            <div
              className={`h-full transition-all duration-300 ${
                result === 'correct'
                  ? 'w-full bg-emerald-400'
                  : result === 'wrong'
                    ? 'w-0 bg-rose-500'
                    : 'w-[4%] bg-rose-500 animate-pulse'
              }`}
            />
          </div>
        )}

        {/* Primary Focal Anchor: Math Equation */}
        <div className="text-center mb-5">
          <p className="text-sm text-slate-400 mb-2">
            {isTimed
              ? 'Beat the clock to refill your jetpack. Faster solves earn bonus points!'
              : 'Solve quickly for speed bonus points and refill your jetpack!'}
          </p>
          <div
            id="math-equation-display"
            className="text-5xl sm:text-6xl font-bold font-mono tabular-nums tracking-tight text-white py-2"
          >
            {challenge.operandA}{' '}
            <span className="text-amber-400">{challenge.operatorSymbol}</span>{' '}
            {challenge.operandB}{' '}
            <span className="text-slate-500">=</span>{' '}
            <span
              className={
                result === 'correct'
                  ? 'text-emerald-400'
                  : result === 'wrong' || result === 'timeout'
                    ? 'text-rose-400'
                    : 'text-cyan-300'
              }
            >
              {result === 'idle' ? (typedValue || '?') : challenge.answer}
            </span>
          </div>
        </div>

        {/* Instant Feedback Banner */}
        {result !== 'idle' && (
          <div
            className={`mb-5 px-4 py-2.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-sm font-semibold ${
              result === 'correct'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                : 'bg-rose-500/15 text-rose-300 border border-rose-500/40'
            }`}
          >
            {result === 'correct' ? (
              <>
                <div className="flex items-center gap-1.5">
                  <Check size={18} />
                  <span>
                    Refueled!{' '}
                    {earnedScore ? `+${earnedScore.totalPoints.toLocaleString()} pts` : '100% fuel'}
                  </span>
                </div>
                {earnedScore && (
                  <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-200/90">
                    <Zap size={12} className="text-amber-300" />
                    <span>
                      {earnedScore.speedLabel} ({earnedScore.elapsedSeconds}s)
                      {earnedScore.speedBonus > 0 ? ` · +${earnedScore.speedBonus} speed` : ''}
                      {earnedScore.streakBonus > 0 ? ` · +${earnedScore.streakBonus} streak` : ''}
                    </span>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2">
                <X size={18} />
                <span>
                  {result === 'timeout' ? "Time's up" : 'Incorrect'} — {challenge.operandA}{' '}
                  {challenge.operatorSymbol} {challenge.operandB} = {challenge.answer}. Engine lost!
                </span>
              </div>
            )}
          </div>
        )}

        {/* Multiple Choice Mode: 4 Quick-Tap Choices + Optional Type-In */}
        {isMultipleChoice ? (
          <>
            <div className="grid grid-cols-2 gap-3 mb-5">
              {challenge.choices.map((choice) => {
                const isChosen = selectedChoice === choice;
                const isAnswer = choice === challenge.answer;

                let btnStyle =
                  'bg-slate-800 hover:bg-slate-700/90 active:scale-[0.98] border-slate-700 text-white hover:border-cyan-400/70';

                if (result !== 'idle') {
                  if (isAnswer) {
                    btnStyle = 'bg-emerald-600/30 border-emerald-400 text-emerald-200';
                  } else if (isChosen && !isAnswer) {
                    btnStyle = 'bg-rose-600/30 border-rose-500 text-rose-200';
                  } else {
                    btnStyle = 'bg-slate-800/50 border-slate-800 text-slate-500';
                  }
                }

                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={result !== 'idle'}
                    onClick={() => submitAnswer(choice, choice)}
                    className={`min-h-[56px] py-3 px-4 rounded-xl border text-2xl font-bold font-mono tabular-nums transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${btnStyle}`}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="pt-4 border-t border-slate-800 flex items-center gap-2.5 w-full min-w-0"
            >
              <input
                ref={inputRef}
                id="math-answer-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                disabled={result !== 'idle'}
                value={typedValue}
                onChange={(e) => setTypedValue(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                placeholder="Or type answer..."
                aria-label="Type your math answer"
                className="flex-1 min-w-0 w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 font-mono tabular-nums text-base focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={result !== 'idle' || typedValue.trim().length === 0}
                className="shrink-0 min-h-[44px] px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 active:bg-cyan-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                Refuel
              </button>
            </form>
          </>
        ) : (
          /* No Multiple Choice Mode: Direct Type-In + Ergonomic On-Screen Number Pad */
          <div className="space-y-3 w-full min-w-0">
            <form onSubmit={handleFormSubmit} className="flex items-center gap-2.5 w-full min-w-0">
              <input
                ref={inputRef}
                id="math-answer-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                disabled={result !== 'idle'}
                value={typedValue}
                onChange={(e) => setTypedValue(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                placeholder="Type answer..."
                aria-label="Type your math answer"
                className="flex-1 min-w-0 w-full min-h-[52px] px-3 sm:px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 font-mono tabular-nums text-2xl font-bold text-center focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={result !== 'idle' || typedValue.trim().length === 0}
                className="shrink-0 min-h-[52px] px-5 sm:px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 active:bg-cyan-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-base transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                Refuel
              </button>
            </form>

            {/* Compact Touch-Friendly Numeric Keypad */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  disabled={result !== 'idle'}
                  onClick={() => appendDigit(digit)}
                  className="min-h-[46px] rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-[0.97] border border-slate-700/80 text-white font-mono text-xl font-bold transition-all cursor-pointer disabled:opacity-50"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                disabled={result !== 'idle' || typedValue.length === 0}
                onClick={() => setTypedValue('')}
                className="min-h-[46px] rounded-xl bg-slate-800/80 hover:bg-slate-700 active:scale-[0.97] border border-slate-700/80 text-slate-300 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-40"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={result !== 'idle'}
                onClick={() => appendDigit('0')}
                className="min-h-[46px] rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-[0.97] border border-slate-700/80 text-white font-mono text-xl font-bold transition-all cursor-pointer disabled:opacity-50"
              >
                0
              </button>
              <button
                type="button"
                disabled={result !== 'idle' || typedValue.length === 0}
                onClick={backspaceDigit}
                aria-label="Backspace"
                className="min-h-[46px] rounded-xl bg-slate-800/80 hover:bg-slate-700 active:scale-[0.97] border border-slate-700/80 text-slate-200 flex items-center justify-center transition-all cursor-pointer disabled:opacity-40"
              >
                <Delete size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
