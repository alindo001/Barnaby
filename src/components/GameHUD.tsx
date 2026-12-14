import React from 'react';
import { Pause, Play, Rocket, Clock, Trophy, Shield } from 'lucide-react';
import { GameStats } from '../types/game';

interface GameHUDProps {
  stats: GameStats;
  isPaused: boolean;
  onTogglePause: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  stats,
  isPaused,
  onTogglePause
}) => {
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 10);
    return `${m}:${s.toString().padStart(2, '0')}.${ms}`;
  };

  const fuelPct = Math.max(0, Math.min(100, stats.jetpackFuel ?? 100));
  const fuelBarClass =
    fuelPct > 50
      ? 'from-emerald-500 via-teal-400 to-cyan-400'
      : fuelPct > 20
      ? 'from-amber-500 via-yellow-400 to-amber-300'
      : 'from-rose-600 via-red-500 to-orange-500 animate-pulse';

  const fuelTextClass =
    fuelPct > 50
      ? 'text-cyan-200'
      : fuelPct > 20
      ? 'text-amber-200'
      : 'text-rose-200';

  return (
    <>
      {/* Top Bar: Compact Stats (Top-Left) + Pause Only (Top-Right) */}
      <div
        id="game-hud"
        style={{
          paddingTop: 'max(0.5rem, env(safe-area-inset-top, 0.5rem))',
          paddingLeft: 'max(0.5rem, env(safe-area-inset-left, 0.5rem))',
          paddingRight: 'max(0.5rem, env(safe-area-inset-right, 0.5rem))'
        }}
        className="absolute top-0 left-0 right-0 pointer-events-none flex justify-between items-start gap-2 select-none z-20 w-full max-w-full box-border"
      >
        {/* Top-Left: Small Timer, Score & Acorns */}
        <div className="flex flex-col gap-1 pointer-events-auto">
          <div className="bg-slate-900/80 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-slate-700/60 shadow-lg text-white flex items-center gap-2.5 text-xs">
            {/* Timer */}
            <div className="flex items-center gap-1 font-mono font-bold text-emerald-300 shrink-0" title="Stage Timer">
              <Clock size={12} className="text-emerald-400" />
              <span>{formatTime(stats.time)}</span>
            </div>

            <span className="w-px h-3.5 bg-slate-700/80" />

            {/* Score */}
            <div className="flex items-center gap-1 font-mono font-bold text-amber-300 shrink-0" title="Score">
              <Trophy size={12} className="text-amber-400" />
              <span>{stats.score.toLocaleString()}</span>
            </div>

            <span className="w-px h-3.5 bg-slate-700/80" />

            {/* Golden Acorns */}
            <div
              id="hud-acorn-counter"
              className="flex items-center gap-1 font-mono font-bold text-amber-200 shrink-0"
              title="Golden Acorns collected in this stage"
            >
              <span className="text-xs leading-none">🌰</span>
              <span>{stats.acorns || 0}/3</span>
            </div>
          </div>

          {/* Subtle Active Powerup Indicators (only visible while active) */}
          {(stats.hasShield || (stats.magnetTimer !== undefined && stats.magnetTimer > 0)) && (
            <div className="flex items-center gap-1.5">
              {stats.hasShield && (
                <div
                  id="hud-shield-badge"
                  className="flex items-center gap-1 bg-slate-900/80 backdrop-blur-md px-2 py-0.5 rounded-lg border border-cyan-400/50 text-[10px] font-bold text-cyan-300"
                >
                  <Shield size={11} className="text-cyan-400" />
                  <span>SHIELD</span>
                </div>
              )}
              {stats.magnetTimer !== undefined && stats.magnetTimer > 0 && (
                <div
                  id="hud-magnet-badge"
                  className="flex items-center gap-1 bg-slate-900/80 backdrop-blur-md px-2 py-0.5 rounded-lg border border-purple-400/60 text-[10px] font-bold text-purple-200 font-mono"
                >
                  <span>🧲</span>
                  <span>{Math.ceil(stats.magnetTimer)}s</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top-Right: Pause Button Only */}
        <div className="pointer-events-auto shrink-0">
          <button
            id="btn-pause"
            onClick={onTogglePause}
            className="w-10 h-10 flex items-center justify-center bg-slate-900/85 hover:bg-slate-800 active:scale-95 text-white rounded-xl border border-slate-700/70 shadow-lg backdrop-blur-md transition-all cursor-pointer"
            title="Pause Game (P / Esc)"
            aria-label={isPaused ? 'Resume Game' : 'Pause Game'}
          >
            {isPaused ? <Play size={18} fill="currentColor" /> : <Pause size={18} />}
          </button>
        </div>
      </div>

      {/* Bottom Frame: Full-Width Jetpack Fuel Meter */}
      {stats.hasJetpack && (
        <div
          id="hud-jetpack-gauge"
          style={{
            paddingBottom: 'env(safe-area-inset-bottom, 0px)'
          }}
          className="absolute bottom-0 left-0 right-0 z-30 pointer-events-none select-none bg-slate-950/90 border-t border-slate-700/80 shadow-[0_-4px_20px_rgba(2,6,23,0.75)]"
        >
          <div className="relative w-full h-5 sm:h-6 bg-slate-900 overflow-hidden">
            {/* Full-Width Fuel Fill */}
            <div
              className={`h-full bg-gradient-to-r ${fuelBarClass} transition-all duration-75`}
              style={{ width: `${fuelPct}%` }}
            />

            {/* Subtle gloss highlight */}
            <div className="absolute inset-x-0 top-0 h-1/2 bg-white/10 pointer-events-none" />

            {/* Centered Overlay Label */}
            <div className="absolute inset-0 flex items-center justify-between px-3 text-[10px] sm:text-xs font-mono font-black tracking-wider drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              <div className={`flex items-center gap-1.5 ${fuelTextClass}`}>
                <Rocket size={12} className={fuelPct > 0 ? 'text-white' : 'text-slate-400'} />
                <span>FUEL</span>
              </div>
              <span className={fuelTextClass}>{Math.round(fuelPct)}%</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
