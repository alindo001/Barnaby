import React, { useEffect, useState } from 'react';
import {
  Lock,
  Unlock,
  ShieldCheck,
  Hammer,
  X,
  Delete,
  ChevronRight,
  KeyRound
} from 'lucide-react';

interface AdminControlsModalProps {
  isUnlocked: boolean;
  unlockAllLevels?: boolean;
  onUnlock: () => void;
  onLock: () => void;
  onOpenLevelBuilder: () => void;
  onToggleUnlockAll?: () => void;
  onClose: () => void;
}

const ADMIN_PASSCODE = '1234';

export const AdminControlsModal: React.FC<AdminControlsModalProps> = ({
  isUnlocked,
  unlockAllLevels = false,
  onUnlock,
  onLock,
  onOpenLevelBuilder,
  onToggleUnlockAll,
  onClose
}) => {
  const [digits, setDigits] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const attemptCode = (nextDigits: string) => {
    if (nextDigits === ADMIN_PASSCODE) {
      setError(null);
      setDigits('');
      onUnlock();
    } else if (nextDigits.length >= ADMIN_PASSCODE.length) {
      setError('Incorrect passcode. Please try again.');
      setDigits('');
    }
  };

  const handleDigit = (d: string) => {
    if (isUnlocked) return;
    setError(null);
    const next = (digits + d).slice(0, ADMIN_PASSCODE.length);
    setDigits(next);
    if (next.length === ADMIN_PASSCODE.length) {
      setTimeout(() => attemptCode(next), 80);
    }
  };

  const handleBackspace = () => {
    setError(null);
    setDigits((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setError(null);
    setDigits('');
  };

  // Keyboard support for digits, Backspace, Enter, and Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (isUnlocked) return;

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter' && digits.length > 0) {
        e.preventDefault();
        attemptCode(digits);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isUnlocked, digits, onClose]);

  return (
    <div
      id="admin-controls-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/95">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl border ${
                isUnlocked
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
              }`}
            >
              {isUnlocked ? <ShieldCheck size={18} /> : <Lock size={18} />}
            </div>
            <div>
              <h2 className="text-base font-black tracking-wide">Admin Controls</h2>
              <p className="text-[11px] text-slate-400">
                {isUnlocked ? 'Access granted' : 'Enter 4-digit passcode'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            aria-label="Close Admin Controls"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        {!isUnlocked ? (
          <div className="p-5 flex flex-col items-center gap-4">
            {/* PIN Dots */}
            <div className="flex items-center justify-center gap-3 my-1">
              {[0, 1, 2, 3].map((idx) => {
                const filled = idx < digits.length;
                return (
                  <div
                    key={idx}
                    className={`w-11 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${
                      error
                        ? 'border-rose-500/80 bg-rose-950/30'
                        : filled
                        ? 'border-cyan-400 bg-cyan-950/40 shadow-md shadow-cyan-500/20'
                        : 'border-slate-700 bg-slate-800/70'
                    }`}
                  >
                    <div
                      className={`w-3 h-3 rounded-full transition-all ${
                        filled ? 'bg-cyan-300 scale-100' : 'bg-slate-600/50 scale-75'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {error ? (
              <p className="text-xs font-semibold text-rose-400 text-center -mt-1">
                {error}
              </p>
            ) : (
              <p className="text-xs text-slate-400 text-center -mt-1">
                Type or tap your passcode to unlock
              </p>
            )}

            {/* Keypad */}
            <div className="grid grid-cols-3 gap-2.5 w-full max-w-[240px]">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleDigit(num)}
                  className="h-12 rounded-xl bg-slate-800/90 hover:bg-slate-700 active:scale-95 border border-slate-700/80 text-lg font-bold text-white transition-all cursor-pointer"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={handleClear}
                className="h-12 rounded-xl bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 border border-slate-700/70 text-xs font-bold uppercase tracking-wider text-slate-300 transition-all cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="h-12 rounded-xl bg-slate-800/90 hover:bg-slate-700 active:scale-95 border border-slate-700/80 text-lg font-bold text-white transition-all cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                className="h-12 rounded-xl bg-slate-800/60 hover:bg-slate-700/80 active:scale-95 border border-slate-700/70 flex items-center justify-center text-slate-300 hover:text-white transition-all cursor-pointer"
                aria-label="Backspace"
              >
                <Delete size={18} />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-5 flex flex-col gap-3">
            <button
              id="btn-admin-open-level-builder"
              onClick={onOpenLevelBuilder}
              className="w-full py-3.5 px-4 bg-purple-950/45 hover:bg-purple-900/60 active:scale-[0.98] text-purple-100 hover:text-white font-bold text-sm rounded-xl border border-purple-600/50 flex items-center justify-between gap-3 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/20 text-purple-300 rounded-lg">
                  <Hammer size={17} />
                </div>
                <div className="text-left">
                  <div>Level Builder &amp; Sandbox</div>
                  <div className="text-[11px] text-purple-300/80 font-normal">
                    Inspect, edit, and test custom stages
                  </div>
                </div>
              </div>
              <ChevronRight size={16} className="text-purple-300 shrink-0" />
            </button>

            {onToggleUnlockAll && (
              <button
                id="btn-admin-unlock-all"
                onClick={onToggleUnlockAll}
                className="w-full py-3 px-4 bg-slate-800/80 hover:bg-slate-700/80 text-slate-100 font-semibold text-sm rounded-xl border border-slate-700/80 flex items-center justify-between transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <KeyRound size={16} className={unlockAllLevels ? 'text-emerald-400' : 'text-amber-400'} />
                  <span>Unlock All Levels</span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    unlockAllLevels
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-700 text-slate-300 border border-slate-600'
                  }`}
                >
                  {unlockAllLevels ? 'ON' : 'OFF'}
                </span>
              </button>
            )}

            <div className="pt-2 mt-1 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                <Unlock size={13} />
                <span>Admin session unlocked</span>
              </div>
              <button
                onClick={onLock}
                className="px-3 py-1.5 bg-slate-800 hover:bg-rose-950/60 text-slate-300 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Lock size={12} />
                <span>Lock</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
