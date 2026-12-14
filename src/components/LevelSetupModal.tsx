import React, { useEffect, useState } from 'react';
import {
  Play,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Check,
  Clock,
  ListChecks,
  Keyboard,
  Gauge,
  Rocket,
  Layers,
  TrendingUp
} from 'lucide-react';
import {
  LevelData,
  LevelDifficultySetting,
  MathAnswerFormat,
  MathDifficultySetting,
  MathOperation,
  MathProgressionMode,
  MathSettings,
  MathTimerMode
} from '../types/game';
import {
  ALL_MATH_OPERATIONS,
  LEVEL_DIFFICULTY_META,
  MATH_OPERATION_META
} from '../game/mathChallenge';

interface LevelSetupModalProps {
  level: LevelData;
  settings: MathSettings;
  onChangeSettings: (next: MathSettings) => void;
  onStartLevel: () => void;
}

const TIME_PRESETS = [5, 8, 10, 15];
const LEVEL_DIFFICULTIES: LevelDifficultySetting[] = ['easy', 'normal', 'hard'];

export const LevelSetupModal: React.FC<LevelSetupModalProps> = ({
  level,
  settings,
  onChangeSettings,
  onStartLevel
}) => {
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Support Space/Enter to launch when user is ready
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || (e.code === 'Space' && !isEditing)) {
        e.preventDefault();
        onStartLevel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEditing, onStartLevel]);

  const toggleOperation = (op: MathOperation) => {
    const exists = settings.operations.includes(op);
    if (exists) {
      if (settings.operations.length <= 1) return;
      onChangeSettings({
        ...settings,
        operations: settings.operations.filter((o) => o !== op)
      });
    } else {
      onChangeSettings({
        ...settings,
        operations: [...settings.operations, op]
      });
    }
  };

  const selectAllOperations = () => {
    onChangeSettings({
      ...settings,
      operations: [...ALL_MATH_OPERATIONS]
    });
  };

  const setTimerMode = (timerMode: MathTimerMode) => {
    onChangeSettings({ ...settings, timerMode });
  };

  const setTimeLimit = (timeLimitSeconds: number) => {
    onChangeSettings({ ...settings, timerMode: 'timed', timeLimitSeconds });
  };

  const setAnswerFormat = (answerFormat: MathAnswerFormat) => {
    onChangeSettings({ ...settings, answerFormat });
  };

  const setLevelDifficulty = (levelDifficulty: LevelDifficultySetting) => {
    onChangeSettings({ ...settings, levelDifficulty });
  };

  const setMathDifficulty = (difficulty: MathDifficultySetting) => {
    onChangeSettings({ ...settings, difficulty });
  };

  const setProgressionMode = (progressionMode: MathProgressionMode) => {
    onChangeSettings({ ...settings, progressionMode });
  };

  const opSummary =
    settings.operations.length === ALL_MATH_OPERATIONS.length
      ? 'All 4 (+ − × ÷)'
      : settings.operations.map((op) => `${MATH_OPERATION_META[op].label} (${MATH_OPERATION_META[op].symbol})`).join(', ');

  const timingSummary =
    settings.timerMode === 'timed' ? `Timed (${settings.timeLimitSeconds}s)` : 'Untimed';

  const formatSummary =
    settings.answerFormat === 'multiple_choice' ? 'Multiple Choice' : 'Type Only';

  const progressionMode: MathProgressionMode = settings.progressionMode || 'flashcard';
  const mathModeSummary =
    progressionMode === 'progressive'
      ? 'Progressive (1+1 → Harder)'
      : `Flashcard (${settings.difficulty === 'auto' ? 'Auto' : settings.difficulty.charAt(0).toUpperCase() + settings.difficulty.slice(1)})`;

  const levelDiffLabel = (LEVEL_DIFFICULTY_META[settings.levelDifficulty] || LEVEL_DIFFICULTY_META.normal).label;

  return (
    <div
      id="level-setup-overlay"
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm select-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-setup-heading"
    >
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl text-white flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 shrink-0">
            <Rocket size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              Ready for Takeoff
            </p>
            <h2
              id="level-setup-heading"
              className="text-base sm:text-xl font-bold tracking-tight text-white leading-snug break-words"
            >
              {level.title}
            </h2>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto pr-0.5 space-y-4 flex-1 min-h-0">
          {/* Active Settings Summary */}
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Math Type</span>
              <span className="font-semibold text-cyan-300 text-right">{opSummary}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Math Mode</span>
              <span className={`font-semibold text-right ${progressionMode === 'progressive' ? 'text-amber-300' : 'text-emerald-300'}`}>
                {mathModeSummary}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Answer Style</span>
              <span className="font-semibold text-slate-100">{formatSummary}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Timing</span>
              <span className={`font-semibold ${settings.timerMode === 'timed' ? 'text-rose-300' : 'text-emerald-300'}`}>
                {timingSummary}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Flight Difficulty</span>
              <span className="font-semibold text-slate-100">{levelDiffLabel}</span>
            </div>
            <p className="pt-1.5 border-t border-slate-800/90 text-[11px] text-slate-400">
              Faster answers and harder arithmetic earn higher score multipliers.
            </p>
          </div>

          {/* Toggle to Customize Settings Before Starting */}
          <button
            id="btn-toggle-level-setup-options"
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-amber-200 hover:text-white font-semibold text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-amber-300 shrink-0" />
              <span>{isEditing ? 'Hide Math & Timing Options' : 'Change Math Type, Timing & Difficulty'}</span>
            </div>
            {isEditing ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {/* Inline Settings Panel */}
          {isEditing && (
            <div className="space-y-4 pt-1 pb-1">
              {/* 1. Math Operations */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Math Type
                  </h3>
                  <button
                    type="button"
                    onClick={selectAllOperations}
                    disabled={settings.operations.length === ALL_MATH_OPERATIONS.length}
                    className="text-xs font-medium text-cyan-400 hover:text-cyan-300 disabled:text-slate-600 cursor-pointer disabled:cursor-default"
                  >
                    Select All 4
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_MATH_OPERATIONS.map((op) => {
                    const meta = MATH_OPERATION_META[op];
                    const selected = settings.operations.includes(op);
                    return (
                      <button
                        key={op}
                        id={`btn-intro-op-${op}`}
                        type="button"
                        onClick={() => toggleOperation(op)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                          selected
                            ? 'bg-cyan-500/15 border-cyan-400 text-white'
                            : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-6 h-6 rounded-md font-mono text-base font-bold flex items-center justify-center ${
                              selected ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {meta.symbol}
                          </span>
                          <span className="text-xs sm:text-sm font-semibold">{meta.label}</span>
                        </div>
                        {selected && <Check size={14} className="text-cyan-300 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 2. Timing */}
              <section className="pt-3 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Clock size={13} className="text-cyan-400" />
                    <span>Answer Timing</span>
                  </h3>
                  <span className="text-xs font-mono text-slate-400">{timingSummary}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="btn-intro-timer-unlimited"
                    type="button"
                    onClick={() => setTimerMode('unlimited')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      settings.timerMode === 'unlimited'
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-semibold">Untimed</div>
                    <div className="text-[10px] text-slate-400">No countdown</div>
                  </button>
                  <button
                    id="btn-intro-timer-timed"
                    type="button"
                    onClick={() => setTimerMode('timed')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      settings.timerMode === 'timed'
                        ? 'bg-rose-500/15 border-rose-400 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-semibold">Timed</div>
                    <div className="text-[10px] text-slate-400">Beat the clock</div>
                  </button>
                </div>

                {settings.timerMode === 'timed' && (
                  <div className="grid grid-cols-4 gap-2 pt-0.5">
                    {TIME_PRESETS.map((secs) => {
                      const active = settings.timeLimitSeconds === secs;
                      return (
                        <button
                          key={secs}
                          id={`btn-intro-secs-${secs}`}
                          type="button"
                          onClick={() => setTimeLimit(secs)}
                          className={`min-h-[38px] rounded-xl border font-mono tabular-nums text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                            active
                              ? 'bg-rose-500 text-white border-rose-300'
                              : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          {secs}s
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* 3. Answer Format */}
              <section className="pt-3 border-t border-slate-800 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Answer Format
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="btn-intro-format-mc"
                    type="button"
                    onClick={() => setAnswerFormat('multiple_choice')}
                    className={`min-h-[46px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                      settings.answerFormat === 'multiple_choice'
                        ? 'bg-cyan-500/15 border-cyan-400 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <ListChecks size={15} className="text-cyan-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold">Multiple Choice</span>
                  </button>
                  <button
                    id="btn-intro-format-typed"
                    type="button"
                    onClick={() => setAnswerFormat('typed_only')}
                    className={`min-h-[46px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                      settings.answerFormat === 'typed_only'
                        ? 'bg-amber-500/15 border-amber-400 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <Keyboard size={15} className="text-amber-300 shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold">Type Only</span>
                  </button>
                </div>
              </section>

              {/* 4. Level Difficulty */}
              <section className="pt-3 border-t border-slate-800 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Gauge size={13} className="text-emerald-400" />
                  <span>Level Difficulty</span>
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {LEVEL_DIFFICULTIES.map((lvlDiff) => {
                    const meta = LEVEL_DIFFICULTY_META[lvlDiff];
                    const active = settings.levelDifficulty === lvlDiff;
                    const tone =
                      lvlDiff === 'easy'
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : lvlDiff === 'hard'
                          ? 'bg-rose-500/15 border-rose-400 text-white'
                          : 'bg-cyan-500/15 border-cyan-400 text-white';
                    return (
                      <button
                        key={lvlDiff}
                        id={`btn-intro-lvl-diff-${lvlDiff}`}
                        type="button"
                        onClick={() => setLevelDifficulty(lvlDiff)}
                        className={`min-h-[46px] px-2 py-1.5 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                          active
                            ? tone
                            : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        <span className="text-xs font-bold">{meta.label}</span>
                        <span className="text-[10px] text-slate-400 leading-tight">{meta.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 5. Math Mode (Flashcard Steady vs. Progressive Mental Math) */}
              <section className="pt-3 border-t border-slate-800 space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Math Mode
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="btn-intro-mode-flashcard"
                    type="button"
                    onClick={() => setProgressionMode('flashcard')}
                    className={`min-h-[52px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      progressionMode === 'flashcard'
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold">
                      <Layers size={14} className="text-emerald-400 shrink-0" />
                      <span>Flashcard</span>
                    </div>
                    <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                      Steady difficulty for drilling
                    </div>
                  </button>
                  <button
                    id="btn-intro-mode-progressive"
                    type="button"
                    onClick={() => setProgressionMode('progressive')}
                    className={`min-h-[52px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      progressionMode === 'progressive'
                        ? 'bg-amber-500/15 border-amber-400 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold">
                      <TrendingUp size={14} className="text-amber-300 shrink-0" />
                      <span>Progressive</span>
                    </div>
                    <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                      Starts easy (1+1) &amp; climbs
                    </div>
                  </button>
                </div>

                {progressionMode === 'flashcard' ? (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Flashcard Difficulty</span>
                      <span>Stays constant each refuel</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {(['auto', 'easy', 'medium', 'hard'] as const).map((diff) => {
                        const active = settings.difficulty === diff;
                        return (
                          <button
                            key={diff}
                            id={`btn-intro-math-diff-${diff}`}
                            type="button"
                            onClick={() => setMathDifficulty(diff)}
                            className={`min-h-[38px] px-2 py-1.5 rounded-xl border text-xs font-bold capitalize transition-all cursor-pointer ${
                              active
                                ? 'bg-amber-500/15 border-amber-400 text-white'
                                : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600'
                            }`}
                          >
                            {diff}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 px-3 py-2 text-[11px] text-amber-200/95 leading-snug">
                    Starts with quick warm-ups (like 1 + 1 → 1 + 7) and steps up with each correct refuel — always doable in your head, with higher points every step.
                  </div>
                )}
              </section>
            </div>
          )}
        </div>

        {/* Primary Launch CTA */}
        <button
          id="btn-start-level-flight"
          type="button"
          onClick={onStartLevel}
          className="mt-4 w-full min-h-[48px] py-3 px-5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 active:scale-[0.98] text-slate-950 font-extrabold text-base shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Play size={18} fill="currentColor" />
          <span>Start Level</span>
        </button>
      </div>
    </div>
  );
};
