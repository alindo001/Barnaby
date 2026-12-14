import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Layers,
  Sparkles,
  HelpCircle,
  Lock,
  Volume2,
  VolumeX,
  Trophy,
  Star,
  ChevronRight,
  Settings,
  BarChart3,
  X,
  Flag
} from 'lucide-react';
import { GameStats, CharacterConfig } from '../types/game';
import { BarnabyLogo } from './BarnabyLogo';
import { renderCharacter } from '../game/characterRenderer';
import { DEFAULT_CHARACTER_CONFIGS, CHARACTERS_META } from '../game/characters';
import { MAX_POSSIBLE_ACORNS } from '../game/acorns';
import { CHARACTER_THUMBNAILS } from './characterThumbnails';

interface TitleScreenProps {
  stats: GameStats;
  characterConfig?: CharacterConfig;
  totalLevelsCount?: number;
  soundEnabled: boolean;
  onStartGame: () => void;
  onOpenLevelSelect: () => void;
  onOpenHelp: () => void;
  onOpenCharacterSelect?: () => void;
  onOpenEditor?: () => void;
  onOpenEnemyGallery?: () => void;
  onToggleSound: () => void;
}

type TitleMenuModal = 'none' | 'settings' | 'stats';

export const TitleScreen: React.FC<TitleScreenProps> = ({
  stats,
  characterConfig = DEFAULT_CHARACTER_CONFIGS.bird,
  totalLevelsCount = 100,
  soundEnabled,
  onStartGame,
  onOpenLevelSelect,
  onOpenHelp,
  onOpenCharacterSelect,
  onOpenEditor,
  onOpenEnemyGallery,
  onToggleSound
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);
  const [activeMenu, setActiveMenu] = useState<TitleMenuModal>('none');

  // Compute total stars collected across levels
  const totalStars = (Object.values(stats.levelStars || {}) as number[]).reduce(
    (acc, s) => acc + (s || 0),
    0
  );
  const maxPossibleStars = totalLevelsCount * 3;
  const maxPossibleAcorns = Math.max(MAX_POSSIBLE_ACORNS, totalLevelsCount * 3);

  // Mascot canvas interactive animation loop
  useEffect(() => {
    let lastTime = performance.now();
    let time = 0;

    const loop = (currentTime: number) => {
      const dt = (currentTime - lastTime) / 1000;
      lastTime = currentTime;
      time += dt;

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          const cx = canvas.width / 2;
          const hoverY = canvas.height / 2 + Math.sin(time * 3) * 8;

          const glowGrad = ctx.createRadialGradient(cx, hoverY + 12, 5, cx, hoverY + 12, 45);
          glowGrad.addColorStop(0, 'rgba(56, 189, 248, 0.4)');
          glowGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
          ctx.fillStyle = glowGrad;
          ctx.beginPath();
          ctx.arc(cx, hoverY + 12, 45, 0, Math.PI * 2);
          ctx.fill();

          renderCharacter({
            ctx,
            char: characterConfig,
            x: cx,
            y: hoverY,
            scale: 2.2,
            facing: 1,
            time,
            isGrounded: false,
            hasJetpack: true,
            isJetpacking: true,
            jetpackFuel: 100,
            maxJetpackFuel: 100,
            showShadow: true
          });
        }
      }

      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);
    return () => {
      if (animRef.current !== null) {
        cancelAnimationFrame(animRef.current);
      }
    };
  }, [characterConfig]);

  // Keyboard shortcuts: Escape closes submenus; Space/Enter launches when no submenu is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && activeMenu !== 'none') {
        e.preventDefault();
        setActiveMenu('none');
        return;
      }
      if (activeMenu === 'none' && (e.code === 'Space' || e.code === 'Enter')) {
        if (document.getElementById('admin-controls-modal')) return;
        e.preventDefault();
        onStartGame();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStartGame, activeMenu]);

  const charMeta = CHARACTERS_META[characterConfig.type] || CHARACTERS_META.bird;
  const displayCharName = characterConfig.type === 'bird' ? 'Barnaby' : charMeta.name;

  const openFromSettings = (action?: () => void) => {
    setActiveMenu('none');
    if (action) action();
  };

  return (
    <div
      id="barnaby-title-screen"
      className="relative w-full max-w-lg mx-auto flex flex-col items-center justify-between p-5 sm:p-7 text-white overflow-hidden rounded-3xl border border-sky-500/25 bg-slate-900/90 backdrop-blur-xl shadow-2xl shadow-sky-950/60 max-h-[95vh] overflow-y-auto custom-scrollbar"
      style={{
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(14, 116, 144, 0.3) 0%, rgba(15, 23, 42, 0.95) 75%)'
      }}
    >
      {/* Decorative background grid & glow lights */}
      <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px]" />
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Row: Clean Stats, Settings & Sound Controls */}
      <div className="relative w-full flex items-center justify-end gap-2 z-10 mb-2">
        <button
          id="btn-title-stats-menu"
          onClick={() => setActiveMenu('stats')}
          className="px-3 py-2 bg-slate-800/80 hover:bg-slate-700/80 active:scale-95 text-slate-200 hover:text-white rounded-xl border border-slate-700/80 transition-all shadow-sm flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
          title="View Progress & Stats"
        >
          <BarChart3 size={15} className="text-amber-400" />
          <span>Stats</span>
        </button>

        <button
          id="btn-title-settings-menu"
          onClick={() => setActiveMenu('settings')}
          className="px-3 py-2 bg-slate-800/80 hover:bg-slate-700/80 active:scale-95 text-slate-200 hover:text-white rounded-xl border border-slate-700/80 transition-all shadow-sm flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
          title="Open Settings, Character Locker, Guide, Codex & Admin Controls"
        >
          <Settings size={15} className="text-cyan-400" />
          <span>Settings</span>
        </button>

        <button
          id="btn-title-sound-toggle"
          onClick={onToggleSound}
          className="p-2 bg-slate-800/80 hover:bg-slate-700/80 active:scale-95 text-slate-300 hover:text-white rounded-xl border border-slate-700/80 transition-all shadow-sm cursor-pointer"
          title={soundEnabled ? 'Mute Sound (M)' : 'Enable Sound (M)'}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} className="text-rose-400" />}
        </button>
      </div>

      {/* Hero Barnaby Logo & Tagline */}
      <div className="relative z-10 flex flex-col items-center mt-1 mb-2">
        <div className="transform transition-transform hover:scale-[1.02]">
          <BarnabyLogo size="hero" showSubtitle={true} animated={true} />
        </div>
        <p className="text-xs sm:text-sm text-cyan-200/80 font-medium text-center mt-2 max-w-sm tracking-wide">
          Jetpack through themed obstacles, solve math to refuel mid-air, and collect Golden Acorns!
        </p>
      </div>

      {/* Center Interactive Mascot Stage */}
      <div className="relative z-10 flex items-center justify-center my-2">
        <div className="relative flex flex-col items-center">
          <canvas
            ref={canvasRef}
            width={180}
            height={140}
            className="block cursor-pointer transition-transform hover:scale-110 active:scale-95"
            onClick={onOpenCharacterSelect}
            title="Click to customize your flyer"
          />

          <div className="mt-[-8px] px-3 py-1 bg-slate-800/85 border border-slate-700/80 rounded-full flex items-center gap-1.5 text-xs text-slate-200 shadow-lg">
            <img
              src={CHARACTER_THUMBNAILS[characterConfig.type]}
              alt={displayCharName}
              referrerPolicy="no-referrer"
              className="w-5 h-5 rounded-full object-cover border border-cyan-400/60 shrink-0"
            />
            <span className="font-semibold text-cyan-300">{displayCharName}</span>
          </div>
        </div>
      </div>

      {/* Primary Action Buttons */}
      <div className="relative z-10 w-full flex flex-col gap-3 mt-4">
        <button
          id="btn-play-game"
          onClick={onStartGame}
          className="group relative w-full py-4 px-6 bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 hover:from-blue-500 hover:via-cyan-400 hover:to-emerald-400 active:scale-[0.98] text-white font-black text-lg sm:text-xl rounded-2xl shadow-xl shadow-cyan-500/25 flex items-center justify-center gap-3 transition-all duration-200 border border-white/20 overflow-hidden cursor-pointer"
        >
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12" />

          <div className="p-2 bg-white/20 rounded-xl">
            <Play size={22} fill="currentColor" className="text-white ml-0.5" />
          </div>
          <span className="tracking-wider uppercase drop-shadow-md">
            {stats.score > 0 ? 'Continue Adventure' : 'Start Adventure'}
          </span>
          <ChevronRight size={20} className="text-white/80 group-hover:translate-x-1 transition-transform" />
        </button>

        <button
          id="btn-menu-level-select"
          onClick={onOpenLevelSelect}
          className="w-full py-3.5 px-5 bg-slate-800/90 hover:bg-slate-700 active:scale-[0.98] text-slate-100 hover:text-white font-bold text-sm sm:text-base rounded-2xl border border-slate-700/80 flex items-center justify-between gap-2 transition-all shadow-md group cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg group-hover:bg-blue-500/30">
              <Layers size={18} />
            </div>
            <span>Level Select</span>
          </div>
          <ChevronRight size={18} className="text-slate-400 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-all" />
        </button>
      </div>

      {/* Settings Menu Modal */}
      {activeMenu === 'settings' && (
        <div
          id="title-settings-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4 animate-in fade-in duration-150"
          onClick={() => setActiveMenu('none')}
        >
          <div
            className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-cyan-500/15 text-cyan-400 rounded-xl border border-cyan-500/30">
                  <Settings size={18} />
                </div>
                <div>
                  <h2 className="text-base font-black tracking-wide">Settings &amp; Menu</h2>
                  <p className="text-[11px] text-slate-400">Customize, learn controls, and explore extras</p>
                </div>
              </div>
              <button
                onClick={() => setActiveMenu('none')}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                aria-label="Close Settings"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 flex flex-col gap-2.5">
              {onOpenCharacterSelect && (
                <button
                  id="btn-menu-characters"
                  onClick={() => openFromSettings(onOpenCharacterSelect)}
                  className="w-full py-3 px-4 bg-emerald-950/40 hover:bg-emerald-900/50 active:scale-[0.98] text-emerald-100 hover:text-white font-bold text-sm rounded-xl border border-emerald-600/40 flex items-center justify-between gap-3 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={CHARACTER_THUMBNAILS[characterConfig.type]}
                      alt={displayCharName}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-emerald-400/70 shrink-0"
                    />
                    <div className="text-left">
                      <div className="flex items-center gap-1.5">
                        <Sparkles size={14} className="text-emerald-300" />
                        <span>Character Locker</span>
                      </div>
                      <div className="text-[11px] text-emerald-300/80 font-normal">
                        Active: {displayCharName} · Hats &amp; Skins
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-emerald-300 shrink-0" />
                </button>
              )}

              <button
                id="btn-menu-help"
                onClick={() => openFromSettings(onOpenHelp)}
                className="w-full py-3 px-4 bg-slate-800/80 hover:bg-slate-700/80 active:scale-[0.98] text-slate-100 hover:text-white font-bold text-sm rounded-xl border border-slate-700/80 flex items-center justify-between gap-3 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-cyan-500/15 text-cyan-400 rounded-lg">
                    <HelpCircle size={16} />
                  </div>
                  <div className="text-left">
                    <div>How to Play &amp; Controls</div>
                    <div className="text-[11px] text-slate-400 font-normal">
                      Jetpack flight, math refuel &amp; scoring guide
                    </div>
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-400 shrink-0" />
              </button>

              {onOpenEnemyGallery && (
                <button
                  id="btn-menu-enemy-gallery"
                  onClick={() => openFromSettings(onOpenEnemyGallery)}
                  className="w-full py-3 px-4 bg-amber-950/35 hover:bg-amber-900/45 active:scale-[0.98] text-amber-100 hover:text-white font-bold text-sm rounded-xl border border-amber-600/40 flex items-center justify-between gap-3 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 flex items-center justify-center bg-amber-500/15 rounded-lg text-base">
                      🐾
                    </div>
                    <div className="text-left">
                      <div>Critter Codex</div>
                      <div className="text-[11px] text-amber-300/80 font-normal">
                        {stats.totalEnemiesDefeated || 0} critters defeated
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-amber-300 shrink-0" />
                </button>
              )}

              {onOpenEditor && (
                <button
                  id="btn-menu-admin-controls"
                  onClick={() => openFromSettings(onOpenEditor)}
                  className="w-full py-3 px-4 bg-slate-800/75 hover:bg-slate-700/80 active:scale-[0.98] text-slate-200 hover:text-white font-bold text-sm rounded-xl border border-slate-700/80 flex items-center justify-between gap-3 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-500/15 text-amber-400 rounded-lg">
                      <Lock size={16} />
                    </div>
                    <div className="text-left">
                      <div>Admin Controls</div>
                      <div className="text-[11px] text-slate-400 font-normal">
                        Passcode protected
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-slate-400 shrink-0" />
                </button>
              )}

              <div className="pt-2 mt-1 border-t border-slate-800">
                <button
                  onClick={onToggleSound}
                  className="w-full py-2.5 px-4 bg-slate-800/60 hover:bg-slate-800 text-slate-200 font-semibold text-sm rounded-xl border border-slate-700/70 flex items-center justify-between transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    {soundEnabled ? (
                      <Volume2 size={16} className="text-emerald-400" />
                    ) : (
                      <VolumeX size={16} className="text-rose-400" />
                    )}
                    <span>Sound Effects</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      soundEnabled
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {soundEnabled ? 'ON' : 'MUTED'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Menu Modal */}
      {activeMenu === 'stats' && (
        <div
          id="title-stats-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4 animate-in fade-in duration-150"
          onClick={() => setActiveMenu('none')}
        >
          <div
            className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/15 text-amber-400 rounded-xl border border-amber-500/30">
                  <BarChart3 size={18} />
                </div>
                <div>
                  <h2 className="text-base font-black tracking-wide">Adventure Stats</h2>
                  <p className="text-[11px] text-slate-400">Your flight progress and collectibles</p>
                </div>
              </div>
              <button
                onClick={() => setActiveMenu('none')}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                aria-label="Close Stats"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-800/75 border border-slate-700/70 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                    <Star size={14} className="fill-amber-400 text-amber-400" />
                    <span>Stars Earned</span>
                  </div>
                  <div className="text-xl font-black text-amber-300 font-mono">
                    {totalStars}
                    <span className="text-xs text-slate-400 font-semibold"> / {maxPossibleStars}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-800/75 border border-slate-700/70 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                    <span>🌰</span>
                    <span>Golden Acorns</span>
                  </div>
                  <div className="text-xl font-black text-amber-300 font-mono">
                    {stats.totalLevelAcorns || 0}
                    <span className="text-xs text-slate-400 font-semibold"> / {maxPossibleAcorns}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-800/75 border border-slate-700/70 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                    <span>🐾</span>
                    <span>Critters Defeated</span>
                  </div>
                  <div className="text-xl font-black text-rose-300 font-mono">
                    {stats.totalEnemiesDefeated || 0}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-800/75 border border-slate-700/70 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                    <Trophy size={14} className="text-cyan-400" />
                    <span>Best Score</span>
                  </div>
                  <div className="text-xl font-black text-cyan-300 font-mono">
                    {stats.score.toLocaleString()}
                    <span className="text-xs text-slate-400 font-semibold"> pts</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/70 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <Flag size={14} className="text-emerald-400" />
                  <span>Stages Cleared</span>
                </div>
                <span className="font-mono font-bold text-sm text-emerald-300">
                  {stats.highestClearedLevelId || 0} / {totalLevelsCount}
                </span>
              </div>

              {onOpenEnemyGallery && (
                <button
                  onClick={() => openFromSettings(onOpenEnemyGallery)}
                  className="w-full py-2.5 px-4 bg-amber-950/40 hover:bg-amber-900/50 text-amber-200 hover:text-white font-semibold text-xs rounded-xl border border-amber-600/40 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>🐾</span>
                  <span>Open Critter Codex</span>
                  <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
