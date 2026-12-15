import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from './game/engine';
import { GameHUD } from './components/GameHUD';
import { GameOverlay } from './components/GameOverlay';
import { TouchControls } from './components/TouchControls';
import { LevelSelectModal } from './components/LevelSelectModal';
import { ControlsHelpModal } from './components/ControlsHelpModal';
import { LevelEditorModal } from './components/LevelEditorModal';
import { AdminControlsModal } from './components/AdminControlsModal';
import { CharacterSelectModal } from './components/CharacterSelectModal';
import { EnemyGalleryModal } from './components/EnemyGalleryModal';
import { MathChallengeModal } from './components/MathChallengeModal';
import { LevelSetupModal } from './components/LevelSetupModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GameState, GameStats, LevelData, InputState, TouchButtonSize, CharacterConfig, MathSettings } from './types/game';
import { sound } from './game/audio';
import { loadCharacterConfig } from './game/characters';
import { loadMathSettings } from './game/mathChallenge';
import { ALL_100_LEVELS } from './game/levels/index';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [gameState, setGameState] = useState<GameState>('MENU');
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    coins: 0,
    gems: 0,
    acorns: 0,
    totalLevelAcorns: 0,
    levelAcorns: {},
    highestClearedLevelId: 0,
    lives: 3,
    time: 0,
    levelIndex: 0,
    levelStars: {},
    highScores: {},
    deaths: 0,
    enemiesDefeated: {},
    totalEnemiesDefeated: 0
  });

  const [currentLevel, setCurrentLevel] = useState<LevelData | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('platformer_sound_enabled');
      if (saved !== null) return saved === 'true';
    } catch {}
    return true;
  });
  const [musicEnabled, setMusicEnabled] = useState<boolean>(false);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(false);
  const [dpadSize, setDpadSize] = useState<TouchButtonSize>(() => {
    try {
      const saved = localStorage.getItem('platformer_button_size');
      if (saved === 'normal' || saved === 'large' || saved === 'xl') return saved;
    } catch {}
    return 'normal';
  });
  const [touchOpacity, setTouchOpacity] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('platformer_button_opacity');
      if (saved) {
        const val = parseFloat(saved);
        if (!isNaN(val) && val >= 0.15 && val <= 1.0) return val;
      }
    } catch {}
    return 0.75;
  });

  // Modals state
  const [showLevelSelect, setShowLevelSelect] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [showEditor, setShowEditor] = useState<boolean>(false);
  const [showAdminControls, setShowAdminControls] = useState<boolean>(false);
  const [adminUnlocked, setAdminUnlocked] = useState<boolean>(false);
  const [showCharacterSelect, setShowCharacterSelect] = useState<boolean>(false);
  const [showEnemyGallery, setShowEnemyGallery] = useState<boolean>(false);
  const [characterConfig, setCharacterConfig] = useState<CharacterConfig>(() => loadCharacterConfig());
  const [mathSettings, setMathSettings] = useState<MathSettings>(() => loadMathSettings());
  const [unlockAllLevels, setUnlockAllLevels] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('platformer_game_progress');
      if (saved) {
        const parsed = JSON.parse(saved);
        return !!parsed.unlockAllLevels;
      }
    } catch {}
    return false;
  });
  const [collectibleStyle, setCollectibleStyle] = useState<'acorn' | 'feather'>(() => {
    try {
      const saved = localStorage.getItem('platformer_game_progress');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.collectibleStyle === 'feather' || parsed.collectibleStyle === 'acorn') {
          return parsed.collectibleStyle;
        }
      }
    } catch {}
    return 'acorn';
  });

  // Initialize Game Engine
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    // Detect touch capability
    const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    setIsTouchDevice(hasTouch);

    const engine = new GameEngine(canvasRef.current);
    engineRef.current = engine;
    engine.settings.soundEnabled = soundEnabled;
    sound.setSoundEnabled(soundEnabled);

    // Global user gesture listener to unlock Web Audio on preview click/tap
    const unlockUserAudio = () => {
      sound.unlockAudio();
    };
    window.addEventListener('click', unlockUserAudio, { capture: true, passive: true });
    window.addEventListener('keydown', unlockUserAudio, { capture: true, passive: true });
    window.addEventListener('touchstart', unlockUserAudio, { capture: true, passive: true });

    setCurrentLevel(engine.currentLevel);

    engine.setOnStateChange((newState, newStats) => {
      setGameState((prev) => (prev === newState ? prev : newState));
      setStats(newStats);
      setCurrentLevel((prev) => (prev === engine.currentLevel ? prev : engine.currentLevel));
    });

    // Resize Handler
    const updateSize = () => {
      if (!containerRef.current || !canvasRef.current) return;
      const width = containerRef.current.clientWidth || 800;
      const height = containerRef.current.clientHeight || 500;
      engine.resize(width, height);
    };

    updateSize();
    const resizeObserver = new ResizeObserver(() => updateSize());
    resizeObserver.observe(containerRef.current);

    // Start engine loop
    engine.start();

    return () => {
      engine.stop();
      resizeObserver.disconnect();
    };
  }, []);

  // Action Handlers
  const handleStartGame = useCallback(() => {
    sound.unlockAudio();
    if (engineRef.current) {
      engineRef.current.transitionToLevel(0, true);
    }
  }, []);

  const handleResume = useCallback(() => {
    sound.unlockAudio();
    if (engineRef.current) {
      engineRef.current.resumeGame();
    }
  }, []);

  const handleBeginLevelPlay = useCallback(() => {
    sound.unlockAudio();
    if (engineRef.current) {
      engineRef.current.beginLevelPlay();
    }
  }, []);

  const handleResolveMathChallenge = useCallback((isCorrect: boolean, timedOut?: boolean, elapsedMs?: number) => {
    sound.unlockAudio();
    if (engineRef.current) {
      engineRef.current.resolveMathChallenge(isCorrect, !!timedOut, elapsedMs);
    }
  }, []);

  const handleUpdateMathSettings = useCallback((next: MathSettings) => {
    setMathSettings(next);
    if (engineRef.current) {
      engineRef.current.setMathSettings(next);
    }
  }, []);

  const handleRestart = useCallback(() => {
    sound.unlockAudio();
    if (engineRef.current) {
      engineRef.current.restartCurrentLevel();
    }
  }, []);

  const handleRestartFromBeginning = useCallback(() => {
    sound.unlockAudio();
    if (engineRef.current) {
      engineRef.current.restartFromBeginning();
    }
  }, []);

  const handleNextLevel = useCallback(() => {
    sound.unlockAudio();
    if (engineRef.current) {
      engineRef.current.nextLevel();
    }
  }, []);

  const handleSelectLevel = useCallback((index: number) => {
    sound.unlockAudio();
    if (engineRef.current) {
      engineRef.current.transitionToLevel(index, true);
    }
    setShowLevelSelect(false);
  }, []);

  const handleToggleSound = useCallback(() => {
    sound.unlockAudio();
    setSoundEnabled(prev => {
      const next = !prev;
      try {
        localStorage.setItem('platformer_sound_enabled', String(next));
      } catch {}
      sound.setSoundEnabled(next);
      if (next) {
        sound.playTestChime();
      }
      if (engineRef.current) {
        engineRef.current.settings.soundEnabled = next;
      }
      return next;
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled(prev => {
      const next = !prev;
      sound.setMusicEnabled(next);
      if (engineRef.current) {
        engineRef.current.settings.musicEnabled = next;
      }
      return next;
    });
  }, []);

  const handleTogglePause = useCallback(() => {
    if (!engineRef.current) return;
    if (gameState === 'PLAYING') {
      engineRef.current.pauseGame();
    } else if (gameState === 'PAUSED') {
      engineRef.current.resumeGame();
    }
  }, [gameState]);

  const handleReturnToMenu = useCallback(() => {
    sound.unlockAudio();
    if (engineRef.current) {
      engineRef.current.returnToMenu();
    }
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const handleTouchInput = useCallback((action: keyof InputState, value: boolean) => {
    sound.unlockAudio();
    if (engineRef.current) {
      engineRef.current.setTouchInput(action, value);
    }
  }, []);

  const handlePlayCustomLevel = useCallback((customLevel: LevelData) => {
    sound.unlockAudio();
    if (engineRef.current) {
      const idx = engineRef.current.levels.findIndex(l => l.id === customLevel.id);
      const targetIdx = idx >= 0 ? idx : 0;
      engineRef.current.levels[targetIdx] = customLevel;
      engineRef.current.currentLevel = customLevel;
      engineRef.current.startLevel(targetIdx);
    }
    setShowEditor(false);
  }, []);

  const handleSelectCharacter = useCallback((newConfig: CharacterConfig) => {
    setCharacterConfig(newConfig);
    if (engineRef.current) {
      engineRef.current.setCharacterConfig(newConfig);
    }
  }, []);

  const handleToggleDpadSize = useCallback(() => {
    setDpadSize(prev => {
      const next: TouchButtonSize = prev === 'normal' ? 'large' : prev === 'large' ? 'xl' : 'normal';
      try {
        localStorage.setItem('platformer_button_size', next);
      } catch {}
      return next;
    });
  }, []);

  const handleSetDpadSize = useCallback((size: TouchButtonSize) => {
    setDpadSize(size);
    try {
      localStorage.setItem('platformer_button_size', size);
    } catch {}
  }, []);

  const handleSetTouchOpacity = useCallback((opacity: number) => {
    const clamped = Math.max(0.2, Math.min(1.0, Math.round(opacity * 100) / 100));
    setTouchOpacity(clamped);
    try {
      localStorage.setItem('platformer_button_opacity', clamped.toString());
    } catch {}
  }, []);

  const handleToggleUnlockAll = useCallback(() => {
    setUnlockAllLevels(prev => {
      const next = !prev;
      if (engineRef.current) {
        engineRef.current.setUnlockAllLevels(next);
      }
      return next;
    });
  }, []);

  const handleSetCollectibleStyle = useCallback((style: 'acorn' | 'feather') => {
    setCollectibleStyle(style);
    if (engineRef.current) {
      engineRef.current.setCollectibleStyle(style);
    }
  }, []);

  return (
    <div 
      id="platformer-app-root"
      ref={containerRef}
      className="fixed inset-0 w-full h-[100dvh] overflow-hidden bg-slate-950 flex items-center justify-center select-none font-sans touch-none overscroll-none"
    >
      {/* 2D Canvas Viewport */}
      <canvas
        id="game-canvas"
        ref={canvasRef}
        className="w-full h-full block cursor-crosshair touch-none"
      />

      {/* In-Game Active HUD */}
      {(gameState === 'PLAYING' || gameState === 'MATH_CHALLENGE') && currentLevel && !stats.isTransitioning && (
        <GameHUD
          stats={stats}
          isPaused={gameState === 'MATH_CHALLENGE'}
          onTogglePause={handleTogglePause}
        />
      )}

      {/* On-Screen Touch Controls (shown only during active play) */}
      {gameState === 'PLAYING' && !stats.isTransitioning && (
        <TouchControls 
          hasJetpack={stats.hasJetpack} 
          dpadSize={dpadSize}
          touchOpacity={touchOpacity}
          onInput={handleTouchInput} 
        />
      )}

      {/* Pre-Level Math & Timing Setup Screen */}
      {gameState === 'LEVEL_INTRO' && currentLevel && !stats.isTransitioning && (
        <LevelSetupModal
          level={currentLevel}
          settings={mathSettings}
          onChangeSettings={handleUpdateMathSettings}
          onStartLevel={handleBeginLevelPlay}
        />
      )}

      {/* Educational Math Refuel Prompt */}
      {gameState === 'MATH_CHALLENGE' && stats.activeMathChallenge && (
        <MathChallengeModal
          challenge={stats.activeMathChallenge}
          streak={stats.mathStreak || 0}
          solvedCount={stats.mathSolvedCount || 0}
          onResolve={handleResolveMathChallenge}
        />
      )}

      {/* Menus / Overlays (Start, Pause, Level Cleared, Game Over, Victory) */}
      {currentLevel && !stats.isTransitioning && gameState !== 'PLAYING' && gameState !== 'LEVEL_INTRO' && gameState !== 'MATH_CHALLENGE' && (
        <GameOverlay
          gameState={gameState}
          stats={stats}
          currentLevel={currentLevel}
          isLastLevel={engineRef.current ? engineRef.current.currentLevelIndex === engineRef.current.levels.length - 1 : false}
          soundEnabled={soundEnabled}
          dpadSize={dpadSize}
          touchOpacity={touchOpacity}
          characterConfig={characterConfig}
          totalLevelsCount={engineRef.current ? engineRef.current.levels.length : 60}
          onStartGame={handleStartGame}
          onResume={handleResume}
          onRestart={handleRestart}
          onRestartFromBeginning={handleRestartFromBeginning}
          onNextLevel={handleNextLevel}
          onOpenLevelSelect={() => setShowLevelSelect(true)}
          onOpenHelp={() => setShowHelp(true)}
          onOpenEditor={() => setShowAdminControls(true)}
          onOpenCharacterSelect={() => setShowCharacterSelect(true)}
          onOpenEnemyGallery={() => setShowEnemyGallery(true)}
          onToggleSound={handleToggleSound}
          onToggleFullscreen={handleToggleFullscreen}
          onReturnToMenu={handleReturnToMenu}
          onSetDpadSize={handleSetDpadSize}
          onSetTouchOpacity={handleSetTouchOpacity}
        />
      )}

      {/* Level Select Modal */}
      {showLevelSelect && engineRef.current && (
        <LevelSelectModal
          levels={engineRef.current.levels}
          currentLevelIndex={stats.levelIndex}
          stats={stats}
          unlockAllLevels={unlockAllLevels}
          onSelectLevel={handleSelectLevel}
          onToggleUnlockAll={handleToggleUnlockAll}
          onClose={() => setShowLevelSelect(false)}
        />
      )}

      {/* Character Customizer & Locker Modal */}
      {showCharacterSelect && (
        <CharacterSelectModal
          currentConfig={characterConfig}
          onSelectCharacter={handleSelectCharacter}
          onClose={() => setShowCharacterSelect(false)}
        />
      )}

      {/* Controls & Mechanics Help / Settings Modal */}
      {showHelp && (
        <ControlsHelpModal 
          onClose={() => setShowHelp(false)}
          dpadSize={dpadSize}
          touchOpacity={touchOpacity}
          collectibleStyle={collectibleStyle}
          unlockAllLevels={unlockAllLevels}
          onSetDpadSize={handleSetDpadSize}
          onSetTouchOpacity={handleSetTouchOpacity}
          onSetCollectibleStyle={handleSetCollectibleStyle}
          onToggleUnlockAll={handleToggleUnlockAll}
        />
      )}

      {/* Admin Controls Modal (Passcode Protected) */}
      {showAdminControls && (
        <AdminControlsModal
          isUnlocked={adminUnlocked}
          unlockAllLevels={unlockAllLevels}
          onUnlock={() => setAdminUnlocked(true)}
          onLock={() => {
            setAdminUnlocked(false);
            setShowEditor(false);
          }}
          onOpenLevelBuilder={() => {
            setShowAdminControls(false);
            setShowEditor(true);
          }}
          onToggleUnlockAll={handleToggleUnlockAll}
          onClose={() => setShowAdminControls(false)}
        />
      )}

      {/* Level Sandbox / Builder Modal (Admin Controls Only) */}
      {showEditor && adminUnlocked && (
        <ErrorBoundary fallbackName="Level Editor Error" onReset={() => setShowEditor(false)}>
          <LevelEditorModal
            initialLevelIndex={stats.levelIndex}
            levels={engineRef.current?.levels || ALL_100_LEVELS}
            onPlayCustomLevel={handlePlayCustomLevel}
            onClose={() => setShowEditor(false)}
          />
        </ErrorBoundary>
      )}

      {/* Critter Codex & Enemy Gallery Modal */}
      {showEnemyGallery && (
        <EnemyGalleryModal
          enemiesDefeated={stats.enemiesDefeated}
          totalEnemiesDefeated={stats.totalEnemiesDefeated}
          onClose={() => setShowEnemyGallery(false)}
        />
      )}
    </div>
  );
}
