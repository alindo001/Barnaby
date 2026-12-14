import React from 'react';
import { X, Calculator, Clock, Check, ListChecks, Keyboard, Gauge } from 'lucide-react';
import {
  LevelDifficultySetting,
  MathAnswerFormat,
  MathDifficultySetting,
  MathOperation,
  MathSettings,
  MathTimerMode
} from '../types/game';
import {
  ALL_MATH_OPERATIONS,
  LEVEL_DIFFICULTY_META,
  MATH_OPERATION_META
} from '../game/mathChallenge';

interface MathSettingsModalProps {
  settings: MathSettings;
  onChange: (next: MathSettings) => void;
  onClose: () => void;
}

const TIME_PRESETS = [5, 8, 10, 15];
const LEVEL_DIFFICULTIES: LevelDifficultySetting[] = ['easy', 'normal', 'hard'];

export const MathSettingsModal: React.FC<MathSettingsModalProps> = ({
  settings,
  onChange,
  onClose
}) => {
  const toggleOperation = (op: MathOperation) => {
    const exists = settings.operations.includes(op);
    if (exists) {
      // Keep at least one operation active at all times
      if (settings.operations.length <= 1) return;
      onChange({
        ...settings,
        operations: settings.operations.filter((o) => o !== op)
      });
    } else {
      onChange({
        ...settings,
        operations: [...settings.operations, op]
      });
    }
  };

  const selectAllOperations = () => {
    onChange({
      ...settings,
      operations: [...ALL_MATH_OPERATIONS]
    });
  };

  const setLevelDifficulty = (levelDifficulty: LevelDifficultySetting) => {
    onChange({ ...settings, levelDifficulty });
  };

  const setDifficulty = (difficulty: MathDifficultySetting) => {
    onChange({ ...settings, difficulty });
  };

  const setTimerMode = (timerMode: MathTimerMode) => {
    onChange({ ...settings, timerMode });
  };

  const setTimeLimit = (timeLimitSeconds: number) => {
    onChange({ ...settings, timerMode: 'timed', timeLimitSeconds });
  };

  const setAnswerFormat = (answerFormat: MathAnswerFormat) => {
    onChange({ ...settings, answerFormat });
  };

  const activeSymbols = settings.operations
    .map((op) => MATH_OPERATION_META[op].symbol)
    .join(' ');

  const levelDiffMeta = LEVEL_DIFFICULTY_META[settings.levelDifficulty] || LEVEL_DIFFICULTY_META.normal;

  const difficultyText =
    settings.difficulty === 'auto'
      ? 'Auto (By Level)'
      : settings.difficulty.charAt(0).toUpperCase() + settings.difficulty.slice(1);

  return (
    <div
      id="modal-math-settings"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md select-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="math-settings-title"
    >
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl text-white relative max-h-[90vh] flex flex-col">
        {/* Close Button */}
        <button
          id="btn-close-math-settings"
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          title="Close"
          aria-label="Close difficulty and math options"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-amber-500/15 rounded-xl border border-amber-400/40 text-amber-300">
            <Calculator size={22} />
          </div>
          <div>
            <h2 id="math-settings-title" className="text-xl font-bold tracking-tight text-white">
              Difficulty & Math Options
            </h2>
            <p className="text-xs text-slate-400">
              Choose level difficulty, math operations, answer timer, and input format
            </p>
          </div>
        </div>

        {/* Scrollable Sections */}
        <div className="overflow-y-auto pr-1 space-y-5 flex-1">
          {/* 1. Level Difficulty (Gameplay Flight Speed & Fuel Pace) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                <Gauge size={15} className="text-emerald-400" />
                <span>Level Difficulty</span>
              </h3>
              <span className="text-xs text-slate-400">{levelDiffMeta.label}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {LEVEL_DIFFICULTIES.map((lvlDiff) => {
                const meta = LEVEL_DIFFICULTY_META[lvlDiff];
                const active = settings.levelDifficulty === lvlDiff;
                const activeTone =
                  lvlDiff === 'easy'
                    ? 'bg-emerald-500/15 border-emerald-400 text-white'
                    : lvlDiff === 'hard'
                      ? 'bg-rose-500/15 border-rose-400 text-white'
                      : 'bg-cyan-500/15 border-cyan-400 text-white';
                return (
                  <button
                    key={lvlDiff}
                    id={`btn-level-diff-${lvlDiff}`}
                    type="button"
                    onClick={() => setLevelDifficulty(lvlDiff)}
                    className={`min-h-[54px] px-2.5 py-2 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                      active
                        ? activeTone
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-bold">{meta.label}</span>
                    <span className="text-[10px] text-slate-400 text-center leading-tight mt-0.5">{meta.sub}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Math Operations */}
          <section className="pt-4 border-t border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-100">Math Choice (Operations)</h3>
              <button
                type="button"
                onClick={selectAllOperations}
                disabled={settings.operations.length === ALL_MATH_OPERATIONS.length}
                className="text-xs font-medium text-cyan-400 hover:text-cyan-300 disabled:text-slate-600 transition-colors cursor-pointer disabled:cursor-default"
              >
                Select All 4
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ALL_MATH_OPERATIONS.map((op) => {
                const meta = MATH_OPERATION_META[op];
                const isSelected = settings.operations.includes(op);
                const isOnlySelected = isSelected && settings.operations.length === 1;
                return (
                  <button
                    key={op}
                    id={`btn-math-op-${op}`}
                    type="button"
                    onClick={() => toggleOperation(op)}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500/15 border-cyan-400 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                    title={isOnlySelected ? 'At least one operation must stay enabled' : `Toggle ${meta.label}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-7 h-7 rounded-lg font-mono text-lg font-bold flex items-center justify-center ${
                          isSelected ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {meta.symbol}
                      </span>
                      <span className="text-sm font-semibold">{meta.label}</span>
                    </div>
                    {isSelected && <Check size={16} className="text-cyan-300 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Math Problem Difficulty */}
          <section className="pt-4 border-t border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-100">Math Problem Difficulty</h3>
              <span className="text-xs text-slate-400">{difficultyText}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { id: 'auto', label: 'Auto', sub: 'Per level' },
                  { id: 'easy', label: 'Easy', sub: 'Basic' },
                  { id: 'medium', label: 'Medium', sub: 'Standard' },
                  { id: 'hard', label: 'Hard', sub: 'Challenge' }
                ] as const
              ).map((opt) => {
                const active = settings.difficulty === opt.id;
                return (
                  <button
                    key={opt.id}
                    id={`btn-math-diff-${opt.id}`}
                    type="button"
                    onClick={() => setDifficulty(opt.id)}
                    className={`min-h-[52px] px-2 py-2 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-500/15 border-amber-400 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-bold">{opt.label}</span>
                    <span className="text-[10px] text-slate-400">{opt.sub}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Answer Timer */}
          <section className="pt-4 border-t border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                <Clock size={15} className="text-cyan-400" />
                <span>Answer Time Limit</span>
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {settings.timerMode === 'timed' ? `${settings.timeLimitSeconds}s per question` : 'No limit'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-math-timer-unlimited"
                type="button"
                onClick={() => setTimerMode('unlimited')}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  settings.timerMode === 'unlimited'
                    ? 'bg-emerald-500/15 border-emerald-400 text-white'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <div className="text-sm font-semibold">Unlimited Time</div>
                <div className="text-[11px] text-slate-400">Solve at your own pace</div>
              </button>

              <button
                id="btn-math-timer-timed"
                type="button"
                onClick={() => setTimerMode('timed')}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  settings.timerMode === 'timed'
                    ? 'bg-rose-500/15 border-rose-400 text-white'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <div className="text-sm font-semibold">Timed Answers</div>
                <div className="text-[11px] text-slate-400">Run out of time and fall</div>
              </button>
            </div>

            {settings.timerMode === 'timed' && (
              <div className="grid grid-cols-4 gap-2 pt-1">
                {TIME_PRESETS.map((secs) => {
                  const active = settings.timeLimitSeconds === secs;
                  return (
                    <button
                      key={secs}
                      id={`btn-math-seconds-${secs}`}
                      type="button"
                      onClick={() => setTimeLimit(secs)}
                      className={`min-h-[40px] rounded-xl border font-mono tabular-nums text-sm font-bold transition-all cursor-pointer ${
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

          {/* 4. Answer Style: Multiple Choice vs No Multiple Choice */}
          <section className="pt-4 border-t border-slate-800 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-100">Answer Format</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-math-format-mc"
                type="button"
                onClick={() => setAnswerFormat('multiple_choice')}
                className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  settings.answerFormat === 'multiple_choice'
                    ? 'bg-cyan-500/15 border-cyan-400 text-white'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <ListChecks size={17} className="mt-0.5 shrink-0 text-cyan-400" />
                <div>
                  <div className="text-sm font-semibold">Multiple Choice</div>
                  <div className="text-[11px] text-slate-400">4 tap buttons + typing</div>
                </div>
              </button>

              <button
                id="btn-math-format-typed"
                type="button"
                onClick={() => setAnswerFormat('typed_only')}
                className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  settings.answerFormat === 'typed_only'
                    ? 'bg-amber-500/15 border-amber-400 text-white'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <Keyboard size={17} className="mt-0.5 shrink-0 text-amber-300" />
                <div>
                  <div className="text-sm font-semibold">No Multiple Choice</div>
                  <div className="text-[11px] text-slate-400">Type or keypad only</div>
                </div>
              </button>
            </div>
          </section>

          {/* Compact Active Summary Line */}
          <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 font-mono tabular-nums flex flex-wrap items-center justify-between gap-1">
            <span>Level: {levelDiffMeta.label} · {activeSymbols} · {difficultyText}</span>
            <span>
              {settings.timerMode === 'timed' ? `${settings.timeLimitSeconds}s` : 'Unlimited'} ·{' '}
              {settings.answerFormat === 'multiple_choice' ? 'Multiple Choice' : 'Type Only'}
            </span>
          </div>
        </div>

        {/* Footer */}
        <button
          id="btn-save-math-settings"
          type="button"
          onClick={onClose}
          className="mt-5 w-full min-h-[44px] py-2.5 bg-cyan-500 hover:bg-cyan-400 active:bg-cyan-300 text-slate-950 font-bold rounded-xl shadow-md transition-colors text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Check size={16} />
          <span>Done</span>
        </button>
      </div>
    </div>
  );
};
