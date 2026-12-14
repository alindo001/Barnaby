import React, { useState } from 'react';
import { X, Star, Play, CheckCircle2, Lock, AlertCircle } from 'lucide-react';
import { LevelData, GameStats } from '../types/game';
import { checkLevelUnlockStatus, MAX_POSSIBLE_ACORNS } from '../game/acorns';

interface LevelSelectModalProps {
  levels: LevelData[];
  currentLevelIndex: number;
  stats: GameStats;
  unlockAllLevels?: boolean;
  onSelectLevel: (index: number) => void;
  onToggleUnlockAll?: () => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  levels,
  currentLevelIndex,
  stats,
  unlockAllLevels = false,
  onSelectLevel,
  onClose
}) => {
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  const totalAcorns =
    stats.totalLevelAcorns ||
    (Object.values(stats.levelAcorns || {}) as number[]).reduce(
      (a: number, b: number) => a + (b || 0),
      0
    );
  const highestClearedId = stats.highestClearedLevelId || 0;

  const unlockedCount = levels.filter((l) =>
    checkLevelUnlockStatus(l.id, totalAcorns, highestClearedId, unlockAllLevels).unlocked
  ).length;

  return (
    <div
      id="modal-level-select"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-3xl w-full p-4 sm:p-6 shadow-2xl text-white relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          id="btn-close-level-select"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Close Level Select"
        >
          <X size={20} />
        </button>

        {/* Title & Acorn Progress Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pr-8">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold tracking-tight">All Levels</h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-semibold">
                {unlockedCount} / {levels.length} Unlocked
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Collect 1 🌰 to unlock Levels 1–10, then unlock higher tiers with more acorns
            </p>
          </div>

          {/* Golden Acorn Bank */}
          <div className="flex items-center gap-2.5 bg-gradient-to-r from-amber-950/60 to-slate-800/80 border border-amber-500/40 px-3 py-1.5 rounded-xl shadow-inner shrink-0 self-start sm:self-auto">
            <span className="text-lg">🌰</span>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 font-mono">
                <span>
                  {totalAcorns} / {MAX_POSSIBLE_ACORNS}
                </span>
              </div>
              <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-0.5 border border-amber-500/30">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (totalAcorns / MAX_POSSIBLE_ACORNS) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Locked stage notification banner */}
        {lockedNotice && (
          <div className="mb-3 p-2.5 bg-amber-950/80 border border-amber-500/60 rounded-xl text-amber-200 text-xs flex items-center justify-between animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} className="text-amber-400 shrink-0" />
              <span>{lockedNotice}</span>
            </div>
            <button
              onClick={() => setLockedNotice(null)}
              className="text-amber-400 hover:text-white text-xs px-2 py-0.5 rounded hover:bg-amber-900/60 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* All Levels Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[64vh] overflow-y-auto pr-1.5 custom-scrollbar">
          {levels.map((level, index) => {
            const stars = stats.levelStars[level.id] || 0;
            const highScore = stats.highScores[level.id] || 0;
            const acornsFound = stats.levelAcorns[level.id] || 0;
            const isCurrent = index === currentLevelIndex;

            const unlockStatus = checkLevelUnlockStatus(
              level.id,
              totalAcorns,
              highestClearedId,
              unlockAllLevels
            );
            const isUnlocked = unlockStatus.unlocked;

            return (
              <div
                key={level.id}
                id={`level-card-${level.id}`}
                onClick={() => {
                  if (isUnlocked) {
                    onSelectLevel(index);
                    onClose();
                  } else {
                    setLockedNotice(
                      `Level ${level.id} is locked! ${
                        unlockStatus.reason || 'Collect more Golden Acorns to unlock.'
                      }`
                    );
                  }
                }}
                className={`group relative p-3.5 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                  !isUnlocked
                    ? 'bg-slate-950/70 border-slate-800/90 text-slate-500 hover:border-amber-500/40 hover:bg-slate-900/60'
                    : isCurrent
                    ? 'bg-blue-950/40 border-blue-500/60 ring-1 ring-blue-500/50 shadow-lg shadow-blue-500/10'
                    : 'bg-slate-800/75 hover:bg-slate-800 border-slate-700/70 hover:border-cyan-500/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <span
                    className={`font-bold text-sm sm:text-base leading-snug transition-colors ${
                      !isUnlocked
                        ? 'text-slate-400 group-hover:text-amber-300'
                        : isCurrent
                        ? 'text-cyan-300'
                        : 'text-slate-100 group-hover:text-amber-300'
                    }`}
                  >
                    {level.title}
                  </span>

                  {isUnlocked ? (
                    <div className="flex items-center gap-0.5 shrink-0 pt-0.5">
                      {[1, 2, 3].map((starIndex) => (
                        <Star
                          key={starIndex}
                          size={14}
                          className={
                            starIndex <= stars
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-600 fill-slate-700'
                          }
                        />
                      ))}
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-950/60 border border-rose-500/40 text-rose-300 rounded text-[10px] font-bold shrink-0">
                      <Lock size={11} /> LOCKED
                    </span>
                  )}
                </div>

                {/* Bottom Row: Acorns + Best Score + Action */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-700/50 text-xs">
                  {isUnlocked ? (
                    <div className="flex items-center gap-2.5 text-slate-300">
                      <div
                        className="flex items-center gap-1 px-1.5 py-0.5 bg-amber-500/15 border border-amber-500/30 rounded text-amber-300 font-bold text-[11px]"
                        title="Golden Acorns found in this level"
                      >
                        <span>🌰</span>
                        <span>{acornsFound}/3</span>
                      </div>

                      <div className="flex items-center gap-1 text-[11px]">
                        <span className="text-slate-500">Best:</span>
                        <span className="font-mono font-bold text-amber-300">
                          {highScore > 0 ? highScore.toLocaleString() : '---'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-amber-400/90 text-[11px] font-semibold">
                      <Lock size={12} className="text-amber-400" />
                      <span>
                        Need {unlockStatus.requiredAcorns} 🌰 (Have {totalAcorns})
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-1 font-semibold group-hover:translate-x-0.5 transition-transform">
                    {!isUnlocked ? (
                      <span className="text-amber-400/80 text-[11px] flex items-center gap-1">
                        Locked <Lock size={11} />
                      </span>
                    ) : isCurrent ? (
                      <span className="flex items-center gap-1 text-emerald-400 text-[11px]">
                        <CheckCircle2 size={13} /> Current
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-blue-400 text-[11px]">
                        <Play size={12} fill="currentColor" /> Play
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
