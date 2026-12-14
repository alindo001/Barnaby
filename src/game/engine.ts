import { 
  GameState, 
  Player, 
  Camera, 
  LevelData, 
  InputState, 
  GameStats, 
  GameSettings,
  CharacterConfig,
  Enemy,
  LevelTransitionState,
  MathChallengeData,
  MathSettings
} from '../types/game';
import { INITIAL_LEVELS } from './levels';
import { PhysicsEngine } from './physics';
import { ParticleSystem } from './particles';
import { GameRenderer } from './renderer';
import { sound } from './audio';
import { loadCharacterConfig, saveCharacterConfig } from './characters';
import { enrichLevelWithAcorns, checkLevelUnlockStatus } from './acorns';
import {
  calculateMathScore,
  generateMathChallenge,
  getMathQuestionKey,
  loadMathSettings,
  MAX_PROGRESSION_STEP,
  saveMathSettings
} from './mathChallenge';

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private renderer: GameRenderer;
  private physics: PhysicsEngine;
  private particles: ParticleSystem;

  public levels: LevelData[] = INITIAL_LEVELS;
  public currentLevelIndex: number = 0;
  public currentLevel: LevelData;
  public player: Player;
  public camera: Camera;
  private cameraLookAheadX: number = 0;
  private cameraLookAheadY: number = 0;
  public gameState: GameState = 'MENU';
  public transitionState: LevelTransitionState | null = null;

  public input: InputState = {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpPressed: false,
    jumpReleased: false,
    restartPressed: false
  };

  public stats: GameStats = {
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
  };

  public settings: GameSettings = {
    soundEnabled: true,
    musicEnabled: false,
    volume: 0.7,
    showFps: false,
    screenShake: true,
    touchControls: false,
    pixelArtMode: false,
    collectibleStyle: 'acorn',
    unlockAllLevels: false
  };

  public characterConfig: CharacterConfig = loadCharacterConfig();
  public mathSettings: MathSettings = loadMathSettings();

  private animationFrameId: number | null = null;
  private lastTime: number = 0;
  private hudUpdateTimer: number = 0;
  private lastCheckpoint: {
    x: number;
    y: number;
    hasJetpack: boolean;
    hasShield?: boolean;
    magnetTimer?: number;
    score?: number;
    coins?: number;
    gems?: number;
    acorns?: number;
    collectedIds?: Set<string>;
    defeatedEnemyIds?: Set<string>;
  } | null = null;
  private onStateChangeCallback?: (state: GameState, stats: GameStats) => void;
  private activeMathChallenge: MathChallengeData | null = null;
  private mathChallengeAttempt: number = 0;
  private lastMathKey: string = '';
  private mathSolvedCount: number = 0;
  private mathStreak: number = 0;
  private mathProgressionStep: number = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new GameRenderer(canvas);
    this.physics = new PhysicsEngine();
    this.particles = new ParticleSystem();

    // Tap or click to skip transition hold phase & unlock audio
    this.canvas.addEventListener('pointerdown', () => {
      sound.unlockAudio();
      if (this.transitionState && this.transitionState.phase === 'hold') {
        this.transitionState.holdTime = this.transitionState.holdDuration || 1.8;
      }
    });

    // Enrich all levels with 3 Golden Acorns and calculated unlock requirements
    this.levels = INITIAL_LEVELS.map(lvl => enrichLevelWithAcorns(this.cloneLevel(lvl)));

    // Load dev level overrides if any exist (DEV ONLY - easily removable)
    try {
      const devOverrides = localStorage.getItem('barnaby_dev_level_overrides');
      if (devOverrides) {
        const parsed = JSON.parse(devOverrides);
        let mutated = false;
        for (const key of Object.keys(parsed)) {
          const ov = parsed[key];
          const numId = Number(key);
          const isStaleMathStyle =
            !ov ||
            !ov.educationalMathRefuel ||
            !ov.startWithJetpack ||
            ov.worldHeight !== 700 ||
            (numId === 1 && !ov.hazards?.some((h: any) => h.type === 'tree' || h.type === 'pipe')) ||
            (numId === 2 && !ov.hazards?.some((h: any) => h.id === 'l2_v2_crys_top_1'));
          if (numId >= 1 && numId <= 100 && isStaleMathStyle) {
            delete parsed[key];
            mutated = true;
          }
        }
        if (mutated) {
          localStorage.setItem('barnaby_dev_level_overrides', JSON.stringify(parsed));
        }
        this.levels = this.levels.map(lvl => parsed[lvl.id] ? parsed[lvl.id] : lvl);
      }
    } catch {}

    this.loadProgress();

    if (this.settings.collectibleStyle) {
      this.renderer.collectibleStyle = this.settings.collectibleStyle;
    }

    this.currentLevel = this.cloneLevel(this.levels[0]);
    this.physics.initPlatforms(this.currentLevel);
    this.player = this.createPlayer(this.currentLevel.playerStart.x, this.currentLevel.playerStart.y);
    this.camera = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      zoom: 1,
      shakeTime: 0,
      shakeIntensity: 0
    };

    this.setupKeyboardListeners();
  }

  public recalculateTotalAcorns() {
    this.stats.totalLevelAcorns = Object.values(this.stats.levelAcorns || {}).reduce((acc, count) => acc + (count || 0), 0);
  }

  public setCollectibleStyle(style: 'acorn' | 'feather') {
    this.settings.collectibleStyle = style;
    this.renderer.collectibleStyle = style;
    this.saveProgress();
    this.notifyState();
  }

  public setUnlockAllLevels(enabled: boolean) {
    this.settings.unlockAllLevels = enabled;
    this.saveProgress();
    this.notifyState();
  }

  private loadProgress() {
    try {
      const saved = localStorage.getItem('platformer_game_progress');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.levelStars) this.stats.levelStars = parsed.levelStars;
        if (parsed.highScores) this.stats.highScores = parsed.highScores;
        if (parsed.levelAcorns) this.stats.levelAcorns = parsed.levelAcorns;
        if (typeof parsed.highestClearedLevelId === 'number') this.stats.highestClearedLevelId = parsed.highestClearedLevelId;
        if (parsed.collectibleStyle === 'acorn' || parsed.collectibleStyle === 'feather') {
          this.settings.collectibleStyle = parsed.collectibleStyle;
        }
        if (typeof parsed.unlockAllLevels === 'boolean') {
          this.settings.unlockAllLevels = parsed.unlockAllLevels;
        }
        if (parsed.enemiesDefeated && typeof parsed.enemiesDefeated === 'object') {
          this.stats.enemiesDefeated = parsed.enemiesDefeated;
        }
        if (typeof parsed.totalEnemiesDefeated === 'number') {
          this.stats.totalEnemiesDefeated = parsed.totalEnemiesDefeated;
        }
      }
    } catch {}
    this.recalculateTotalAcorns();
  }

  private saveProgress() {
    try {
      localStorage.setItem('platformer_game_progress', JSON.stringify({
        levelStars: this.stats.levelStars,
        highScores: this.stats.highScores,
        levelAcorns: this.stats.levelAcorns,
        highestClearedLevelId: this.stats.highestClearedLevelId,
        collectibleStyle: this.settings.collectibleStyle,
        unlockAllLevels: this.settings.unlockAllLevels,
        enemiesDefeated: this.stats.enemiesDefeated,
        totalEnemiesDefeated: this.stats.totalEnemiesDefeated
      }));
    } catch {}
  }

  private cloneLevel(lvl: LevelData): LevelData {
    return JSON.parse(JSON.stringify(lvl));
  }

  private createPlayer(x: number, y: number): Player {
    return {
      x,
      y,
      width: 24,
      height: 32,
      vx: 0,
      vy: 0,
      isGrounded: false,
      wasGrounded: false,
      facing: 1,
      isJumping: false,
      jumpTime: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      isDead: false,
      respawnX: x,
      respawnY: y,
      scaleX: 1,
      scaleY: 1,
      animFrame: 0,
      animTimer: 0,
      speedBoostTimer: 0,
      jumpBoostTimer: 0,
      invulnerableTimer: 0,
      hasShield: false,
      hasJetpack: false,
      jetpackFuel: 100,
      maxJetpackFuel: 100,
      isJetpacking: false,
      character: this.characterConfig
    };
  }

  public setCharacterConfig(config: CharacterConfig) {
    this.characterConfig = config;
    saveCharacterConfig(config);
    if (this.player) {
      this.player.character = config;
    }
    this.notifyState();
  }

  public setMathSettings(settings: MathSettings) {
    this.mathSettings = settings;
    saveMathSettings(settings);
    this.notifyState();
  }

  public setOnStateChange(cb: (state: GameState, stats: GameStats) => void) {
    this.onStateChangeCallback = cb;
  }

  private notifyState() {
    if (this.onStateChangeCallback) {
      this.onStateChangeCallback(this.gameState, {
        ...this.stats,
        hasShield: this.player ? !!this.player.hasShield : false,
        hasJetpack: this.player ? this.player.hasJetpack : false,
        jetpackFuel: this.player ? this.player.jetpackFuel : 100,
        maxJetpackFuel: this.player ? this.player.maxJetpackFuel : 100,
        hasActiveCheckpoint: !!this.lastCheckpoint,
        magnetTimer: this.player ? (this.player.magnetTimer ?? 0) : 0,
        isTransitioning: !!(this.transitionState && this.transitionState.active),
        transitionProgress: this.transitionState ? this.transitionState.progress : 0,
        mathSolvedCount: this.mathSolvedCount,
        mathStreak: this.mathStreak,
        activeMathChallenge: this.activeMathChallenge
      });
    }
  }

  public startLevel(levelIndex: number, resetCheckpoints: boolean = true, showPreLevelSetup: boolean = true) {
    this.currentLevelIndex = Math.max(0, Math.min(this.levels.length - 1, levelIndex));
    this.currentLevel = this.cloneLevel(this.levels[this.currentLevelIndex]);

    // Check dev level overrides (DEV ONLY)
    try {
      const devOverrides = localStorage.getItem('barnaby_dev_level_overrides');
      if (devOverrides) {
        const parsed = JSON.parse(devOverrides);
        const ov = parsed[this.currentLevel.id];
        if (
          ov &&
          ov.educationalMathRefuel &&
          ov.startWithJetpack &&
          ov.worldHeight === 700
        ) {
          this.currentLevel = this.cloneLevel(ov);
        }
      }
    } catch {}
    
    if (resetCheckpoints) {
      this.lastCheckpoint = null;
      this.mathProgressionStep = 1;
    }

    const startX = (!resetCheckpoints && this.lastCheckpoint) ? this.lastCheckpoint.x : this.currentLevel.playerStart.x;
    const startY = (!resetCheckpoints && this.lastCheckpoint) ? this.lastCheckpoint.y : this.currentLevel.playerStart.y;

    this.player = this.createPlayer(startX, startY);
    this.physics.initPlatforms(this.currentLevel);
    this.activeMathChallenge = null;
    this.mathChallengeAttempt = 0;
    this.lastMathKey = '';
    this.player.mathRefuelFailed = false;

    if (this.currentLevel.startWithJetpack || this.currentLevel.category === 'rocketeer' || this.currentLevel.id >= 58) {
      this.player.hasJetpack = true;
      this.player.jetpackFuel = this.player.maxJetpackFuel;
    }

    if (!resetCheckpoints && this.lastCheckpoint) {
      this.player.respawnX = this.lastCheckpoint.x;
      this.player.respawnY = this.lastCheckpoint.y;
      this.player.hasJetpack = this.lastCheckpoint.hasJetpack;
      this.player.hasShield = this.lastCheckpoint.hasShield ?? false;
      if (this.currentLevel.checkpoints) {
        this.currentLevel.checkpoints.forEach(cp => {
          if (Math.abs(cp.x - this.lastCheckpoint!.x) < 50) {
            cp.activated = true;
          }
        });
      }

      // Revert collectibles to checkpoint bank
      const bankedIds = this.lastCheckpoint.collectedIds || new Set<string>();
      this.currentLevel.collectibles.forEach(c => {
        c.collected = bankedIds.has(c.id);
        c.respawnTimer = undefined;
      });

      // Revert defeated enemies to checkpoint state
      const defeatedIds = this.lastCheckpoint.defeatedEnemyIds || new Set<string>();
      this.currentLevel.enemies.forEach(e => {
        e.isDead = defeatedIds.has(e.id);
      });
    }

    this.particles.clear();
    
    this.stats.time = 0;
    this.stats.levelIndex = this.currentLevelIndex;
    this.stats.score = (!resetCheckpoints && this.lastCheckpoint?.score !== undefined) ? this.lastCheckpoint.score : 0;
    this.stats.coins = (!resetCheckpoints && this.lastCheckpoint?.coins !== undefined) ? this.lastCheckpoint.coins : 0;
    this.stats.gems = (!resetCheckpoints && this.lastCheckpoint?.gems !== undefined) ? this.lastCheckpoint.gems : 0;
    this.stats.acorns = (!resetCheckpoints && this.lastCheckpoint?.acorns !== undefined) ? this.lastCheckpoint.acorns : 0;
    this.stats.lastRunStars = undefined;
    this.stats.lastRunTimeBonus = undefined;
    this.stats.lastRunTwoStarScore = undefined;
    this.stats.lastRunThreeStarScore = undefined;
    this.stats.lastRunItemsCollected = undefined;
    this.stats.lastRunTotalItems = undefined;
    this.stats.hasActiveCheckpoint = !!this.lastCheckpoint;

    this.snapCameraToPlayer();

    // Clear active inputs before beginning level
    this.input.left = false;
    this.input.right = false;
    this.input.up = false;
    this.input.down = false;
    this.input.jumpPressed = false;
    this.input.jumpReleased = false;

    this.gameState = (this.currentLevel.educationalMathRefuel && showPreLevelSetup) ? 'LEVEL_INTRO' : 'PLAYING';
    this.notifyState();
  }

  public beginLevelPlay() {
    if (this.gameState === 'LEVEL_INTRO') {
      this.input.left = false;
      this.input.right = false;
      this.input.up = false;
      this.input.down = false;
      this.input.jumpPressed = false;
      this.input.jumpReleased = false;
      this.gameState = 'PLAYING';
      this.notifyState();
    }
  }

  public respawnAtCheckpoint(restoreLives: boolean = false) {
    if (!this.player || !this.currentLevel) return;

    if (restoreLives) {
      this.stats.lives = 3;
    }

    this.player.isDead = false;

    // Use saved checkpoint if available, otherwise player's active respawn coordinates
    if (this.lastCheckpoint) {
      this.player.x = this.lastCheckpoint.x;
      this.player.y = this.lastCheckpoint.y;
      this.player.hasJetpack = this.lastCheckpoint.hasJetpack;
      this.player.hasShield = this.lastCheckpoint.hasShield ?? false;
      this.player.magnetTimer = this.lastCheckpoint.magnetTimer ?? 0;

      // Revert run stats to the checkpoint snapshot!
      this.stats.score = this.lastCheckpoint.score ?? 0;
      this.stats.coins = this.lastCheckpoint.coins ?? 0;
      this.stats.gems = this.lastCheckpoint.gems ?? 0;
      this.stats.acorns = this.lastCheckpoint.acorns ?? 0;

      // Revert any collectible grabbed AFTER this checkpoint back to uncollected!
      const bankedIds = this.lastCheckpoint.collectedIds || new Set<string>();
      this.currentLevel.collectibles.forEach(c => {
        if (!bankedIds.has(c.id)) {
          c.collected = false;
          c.respawnTimer = undefined;
        }
      });

      // Revert enemies defeated after checkpoint
      const defeatedIds = this.lastCheckpoint.defeatedEnemyIds || new Set<string>();
      this.currentLevel.enemies.forEach(e => {
        if (!defeatedIds.has(e.id)) {
          e.isDead = false;
          e.deathTimer = undefined;
        }
      });
    } else {
      this.player.x = this.player.respawnX;
      this.player.y = this.player.respawnY;

      // Died before reaching any checkpoint: reset run stats to 0!
      this.stats.score = 0;
      this.stats.coins = 0;
      this.stats.gems = 0;
      this.stats.acorns = 0;

      // Reset ALL collectibles in the level!
      this.currentLevel.collectibles.forEach(c => {
        c.collected = false;
        c.respawnTimer = undefined;
      });

      // Reset enemies
      this.currentLevel.enemies.forEach(e => {
        e.isDead = false;
        e.deathTimer = undefined;
      });

      // Reset powerups unless level inherently starts with them
      if (!this.currentLevel.startWithJetpack && this.currentLevel.category !== 'rocketeer' && this.currentLevel.id < 58) {
        this.player.hasJetpack = false;
        this.player.jetpackFuel = 0;
      }
      this.player.hasShield = false;
    }

    this.player.vx = 0;
    this.player.vy = 0;
    this.player.isGrounded = true;
    this.player.invulnerableTimer = 2.0; // 2.0s invulnerability on respawn
    this.player.mathRefuelFailed = false;
    this.activeMathChallenge = null;
    this.mathChallengeAttempt = 0;
    if (!this.lastCheckpoint) {
      this.mathProgressionStep = 1;
    }

    if (this.currentLevel.startWithJetpack || this.currentLevel.category === 'rocketeer') {
      this.player.hasJetpack = true;
      this.player.jetpackFuel = this.player.maxJetpackFuel;
      this.player.isJetpacking = false;
    } else if (this.player.hasJetpack) {
      this.player.jetpackFuel = this.player.maxJetpackFuel;
      this.player.isJetpacking = false;
    }

    // Reset any crumbling platforms so player doesn't respawn into missing ground
    this.currentLevel.platforms.forEach(p => {
      if (p.type === 'crumbling') {
        p.crumbling = false;
        p.crumbleTimer = undefined;
        p.respawnTimer = undefined;
      }
    });

    // Reset nearby patrolling enemies to their patrol boundaries so player isn't spawn-camped
    this.currentLevel.enemies.forEach(e => {
      if (!e.isDead && Math.hypot(e.x - this.player.x, e.y - this.player.y) < 180) {
        if (e.minX !== undefined) {
          e.x = e.facing === 1 ? (e.maxX ? e.maxX - e.width : e.x + 150) : e.minX;
        }
      }
    });

    // CRITICAL: On death respawn, all fuel canisters ahead of the checkpoint/respawn point
    // (and ALL fuel canisters & path guide items in Rocketeer stages) MUST respawn so the player can fly!
    const isRocketeerStage = this.currentLevel.category === 'rocketeer' || this.currentLevel.id >= 58 || !!this.currentLevel.startWithJetpack;
    this.currentLevel.collectibles.forEach(c => {
      if (c.type === 'jetpack_fuel' || c.type === 'jetpack') {
        if (isRocketeerStage || c.x >= this.player.x - 80) {
          c.collected = false;
          c.respawnTimer = undefined;
        }
      }
      if (isRocketeerStage) {
        c.collected = false;
        c.respawnTimer = undefined;
      }
    });

    // In Rocketeer stages, revive any flyer drones that were defeated
    if (isRocketeerStage) {
      this.currentLevel.enemies.forEach(e => {
        e.isDead = false;
        e.deathTimer = undefined;
      });
    }

    // Instantly frame camera on the player with forward look-ahead at the checkpoint
    this.snapCameraToPlayer();
    this.camera.shakeTime = 0;

    this.particles.emitSparkles(this.player.x + 12, this.player.y + 16, '#10B981', 20);
    this.particles.addPopup(this.player.x + 12, this.player.y - 12, this.lastCheckpoint ? 'RESPAWNED AT CHECKPOINT!' : 'RESPAWNED!', '#10B981');

    this.gameState = 'PLAYING';
    this.notifyState();
  }

  public restartCurrentLevel() {
    if (this.lastCheckpoint) {
      this.respawnAtCheckpoint(true);
    } else {
      this.startLevel(this.currentLevelIndex, true);
    }
  }

  public restartFromBeginning() {
    this.lastCheckpoint = null;
    this.transitionToLevel(this.currentLevelIndex, true);
  }

  public transitionToLevel(targetIndex: number, resetCheckpoints: boolean = true, onComplete?: () => void) {
    const clampedIndex = Math.max(0, Math.min(this.levels.length - 1, targetIndex));
    const targetLvl = this.levels[clampedIndex];

    this.transitionState = {
      active: true,
      phase: 'fade_out',
      progress: 0,
      duration: 0.38,
      holdTime: 0,
      holdDuration: 1.1,
      targetLevelIndex: clampedIndex,
      resetCheckpoints,
      levelTitle: targetLvl ? targetLvl.title : `Level ${clampedIndex + 1}`,
      worldName: targetLvl?.worldName || 'Emerald Woodlands',
      category: targetLvl?.category,
      description: targetLvl?.description,
      parTime: targetLvl?.parTime,
      threeStarScore: targetLvl?.threeStarScore,
      onComplete
    };

    sound.playLevelTransition();
    this.notifyState();
  }

  public nextLevel() {
    this.lastCheckpoint = null;
    if (this.currentLevelIndex + 1 < this.levels.length) {
      const nextLvl = this.levels[this.currentLevelIndex + 1];
      const unlockStatus = checkLevelUnlockStatus(
        nextLvl.id,
        this.stats.totalLevelAcorns,
        this.stats.highestClearedLevelId,
        this.settings.unlockAllLevels
      );
      if (unlockStatus.unlocked) {
        this.transitionToLevel(this.currentLevelIndex + 1, true);
      } else {
        this.notifyState();
      }
    } else {
      this.gameState = 'VICTORY';
      this.notifyState();
    }
  }

  public pauseGame() {
    if (this.gameState === 'PLAYING') {
      this.gameState = 'PAUSED';
      this.notifyState();
    }
  }

  public resumeGame() {
    if (this.gameState === 'PAUSED') {
      this.gameState = 'PLAYING';
      this.notifyState();
    }
  }

  public returnToMenu() {
    this.input.left = false;
    this.input.right = false;
    this.input.up = false;
    this.input.down = false;
    this.input.jumpPressed = false;
    this.input.jumpReleased = false;
    this.activeMathChallenge = null;
    this.gameState = 'MENU';
    this.notifyState();
  }

  public triggerMathRefuelChallenge() {
    if (this.gameState !== 'PLAYING' || !this.player || this.player.isDead) return;
    if (this.activeMathChallenge) return;

    // Clear active inputs so movement keys never stick while typing/clicking the math answer
    this.input.left = false;
    this.input.right = false;
    this.input.up = false;
    this.input.down = false;
    this.input.jumpPressed = false;
    this.input.jumpReleased = false;

    this.mathChallengeAttempt++;
    const levelDifficulty = this.currentLevel.mathDifficulty || 'easy';
    const challenge = generateMathChallenge(
      levelDifficulty,
      this.mathChallengeAttempt,
      this.mathSettings,
      this.lastMathKey,
      this.mathProgressionStep
    );
    this.lastMathKey = getMathQuestionKey(challenge);
    this.activeMathChallenge = challenge;
    this.gameState = 'MATH_CHALLENGE';

    sound.playJetpackEmpty();
    this.notifyState();
  }

  public resolveMathChallenge(isCorrect: boolean, timedOut: boolean = false, elapsedMs: number = 4000) {
    if (this.gameState !== 'MATH_CHALLENGE' || !this.player) return;

    const challenge = this.activeMathChallenge;
    this.activeMathChallenge = null;

    // Clear inputs again so resuming flight starts clean
    this.input.left = false;
    this.input.right = false;
    this.input.up = false;
    this.input.down = false;
    this.input.jumpPressed = false;
    this.input.jumpReleased = false;

    if (isCorrect) {
      this.player.jetpackFuel = this.player.maxJetpackFuel;
      this.player.mathRefuelFailed = false;
      this.player.vy = -4.2; // Gentle upward safety lift so player hovers smoothly after refueling
      this.player.invulnerableTimer = Math.max(this.player.invulnerableTimer, 1.0);

      this.mathSolvedCount++;
      this.mathStreak++;
      const breakdown = challenge
        ? calculateMathScore(challenge, elapsedMs, this.mathStreak)
        : {
            totalPoints: 250,
            basePoints: 250,
            speedBonus: 0,
            streakBonus: 0,
            operationMultiplier: 1,
            formatMultiplier: 1,
            elapsedSeconds: 3,
            speedLabel: 'Solved'
          };
      this.stats.score += breakdown.totalPoints;

      if (this.mathSettings.progressionMode === 'progressive') {
        this.mathProgressionStep = Math.min(MAX_PROGRESSION_STEP, this.mathProgressionStep + 1);
      }

      sound.playFuelRefill();
      this.particles.emitSparkles(this.player.x + this.player.width / 2, this.player.y + this.player.height / 2, '#10B981', 26);
      this.particles.emitSparkles(this.player.x + this.player.width / 2, this.player.y + this.player.height / 2, '#38BDF8', 18);
      const popupText =
        breakdown.speedBonus > 0
          ? `+${breakdown.totalPoints} (${breakdown.speedLabel} ${breakdown.elapsedSeconds}s)`
          : `REFUELED! +${breakdown.totalPoints}`;
      this.particles.addPopup(this.player.x + this.player.width / 2, this.player.y - 16, popupText, '#34D399');
    } else {
      // Wrong answer: jetpack engine dies permanently until respawn — player falls to their death!
      this.player.jetpackFuel = 0;
      this.player.isJetpacking = false;
      this.player.mathRefuelFailed = true;
      this.player.hasShield = false;
      this.player.vy = Math.max(this.player.vy, 2.5);
      this.mathStreak = 0;

      if (this.mathSettings.progressionMode === 'progressive') {
        this.mathProgressionStep = Math.max(1, this.mathProgressionStep - 1);
      }

      sound.playHit();
      sound.playJetpackEmpty();
      if (this.settings.screenShake) {
        this.camera.shakeTime = 0.28;
        this.camera.shakeIntensity = 6;
      }
      this.particles.emitJetpackSputter(this.player.x + this.player.width / 2, this.player.y + this.player.height * 0.75);
      this.particles.addPopup(
        this.player.x + this.player.width / 2,
        this.player.y - 16,
        timedOut ? "TIME'S UP! FALLING!" : 'ENGINE DEAD! FALLING!',
        '#F43F5E'
      );
    }

    this.gameState = 'PLAYING';
    this.notifyState();
  }

  private handlePlayerDeath() {
    this.stats.deaths++;
    this.stats.lives = Math.max(0, this.stats.lives - 1);
    if (this.settings.screenShake) {
      this.camera.shakeTime = 0.4;
      this.camera.shakeIntensity = 8;
    }

    setTimeout(() => {
      // In checkpoint platformer, dying always respawns at the active checkpoint!
      // If lives reach 0, restore lives to 3 and continue from checkpoint so progression is never lost
      if (this.stats.lives <= 0) {
        this.stats.lives = 3;
      }
      this.respawnAtCheckpoint(false);
    }, 450);
  }

  private handleLevelComplete() {
    if (this.gameState !== 'PLAYING') return;
    this.gameState = 'LEVEL_COMPLETE';
    sound.playWin();
    this.particles.emitConfetti(this.currentLevel.goal.x + 20, this.currentLevel.goal.y + 20, 50);

    // Record highest cleared level for linear unlock progression
    this.stats.highestClearedLevelId = Math.max(this.stats.highestClearedLevelId || 0, this.currentLevel.id);

    // Record best acorns earned in this level
    const currentRunAcorns = this.stats.acorns || 0;
    const currentBestAcorns = this.stats.levelAcorns[this.currentLevel.id] || 0;
    this.stats.levelAcorns[this.currentLevel.id] = Math.max(currentBestAcorns, currentRunAcorns);
    this.recalculateTotalAcorns();

    // Check if the next level was just unlocked by this run!
    if (this.currentLevelIndex + 1 < this.levels.length) {
      const nextLvl = this.levels[this.currentLevelIndex + 1];
      const unlockStatus = checkLevelUnlockStatus(
        nextLvl.id,
        this.stats.totalLevelAcorns,
        this.stats.highestClearedLevelId,
        this.settings.unlockAllLevels
      );
      if (unlockStatus.unlocked) {
        // Triumphant fanfare
        setTimeout(() => sound.playLevelUnlock(), 600);
      }
    }

    // Calculate Balanced Time Bonus & Earned 1–3 Star Rating
    const scoringItems = this.currentLevel.collectibles.filter(
      (c) => c.type === 'coin' || c.type === 'gem' || c.type === 'acorn'
    );
    const collectiblePool = scoringItems.reduce((sum, c) => sum + (c.value || 0), 0);
    const totalStageAcorns = Math.max(
      1,
      scoringItems.filter((c) => c.type === 'acorn').length
    );
    const itemsCollected = scoringItems.filter((c) => c.collected).length;

    // Realistic par flight time scaled to stage length (small speed bonus capped at +350 pts)
    const targetParTime = Math.max(15, Math.round(this.currentLevel.worldWidth / 215));
    const timeBonus = Math.min(350, Math.max(0, Math.round((targetParTime - this.stats.time) * 25)));
    const totalScore = this.stats.score + timeBonus;
    this.stats.score = totalScore;

    // Dynamic score targets calibrated to each level's actual collectible pool
    const twoStarScore = Math.max(2500, Math.round((collectiblePool * 0.45) / 100) * 100);
    const threeStarScore = Math.max(4500, Math.round((collectiblePool * 0.78) / 100) * 100);

    // 1 Star: Stage Cleared
    // 2 Stars: At least 1 Golden Acorn AND solid collectible/math score (>= twoStarScore)
    // 3 Stars: All 3 Golden Acorns AND mastery score (>= threeStarScore)
    let stars = 1;
    if (currentRunAcorns >= 1 && totalScore >= twoStarScore) {
      stars = 2;
      if (currentRunAcorns >= totalStageAcorns && totalScore >= threeStarScore) {
        stars = 3;
      }
    }

    this.stats.lastRunStars = stars;
    this.stats.lastRunTimeBonus = timeBonus;
    this.stats.lastRunTwoStarScore = twoStarScore;
    this.stats.lastRunThreeStarScore = threeStarScore;
    this.stats.lastRunItemsCollected = itemsCollected;
    this.stats.lastRunTotalItems = scoringItems.length;

    const currentStars = this.stats.levelStars[this.currentLevel.id] || 0;
    this.stats.levelStars[this.currentLevel.id] = Math.max(currentStars, stars);

    const currentHigh = this.stats.highScores[this.currentLevel.id] || 0;
    this.stats.highScores[this.currentLevel.id] = Math.max(currentHigh, totalScore);

    this.saveProgress();
    this.notifyState();
  }

  private handleAcornCollected() {
    this.stats.acorns = Math.min(3, (this.stats.acorns || 0) + 1);
    this.notifyState();
  }

  public handleEnemyDefeated(enemy: Enemy) {
    if (!this.stats.enemiesDefeated) {
      this.stats.enemiesDefeated = {};
    }
    const currentCount = this.stats.enemiesDefeated[enemy.type] || 0;
    this.stats.enemiesDefeated[enemy.type] = currentCount + 1;
    this.stats.totalEnemiesDefeated = (this.stats.totalEnemiesDefeated || 0) + 1;

    // Trigger funny popup or milestone badge
    const count = this.stats.enemiesDefeated[enemy.type];
    if (count === 1) {
      this.particles.addPopup(enemy.x + enemy.width / 2, enemy.y - 24, 'FIRST DEFEAT! 🏆', '#F59E0B');
    } else if (count % 10 === 0) {
      this.particles.addPopup(enemy.x + enemy.width / 2, enemy.y - 24, `${count} DEFEATED! ⭐`, '#F59E0B');
    }

    this.saveProgress();
    this.notifyState();
  }

  public start() {
    this.lastTime = performance.now();
    const loop = (time: number) => {
      const dt = Math.min(0.05, (time - this.lastTime) / 1000);
      this.lastTime = time;

      this.update(dt);
      this.render(dt);

      this.animationFrameId = requestAnimationFrame(loop);
    };

    this.animationFrameId = requestAnimationFrame(loop);
  }

  public stop() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private update(dt: number) {
    // 0. Update Screen Transition Animation
    if (this.transitionState && this.transitionState.active) {
      if (this.transitionState.phase === 'fade_out') {
        this.transitionState.progress += dt / this.transitionState.duration;
        if (this.transitionState.progress >= 1) {
          this.transitionState.progress = 1;
          // Switch to target level at maximum fade-to-black
          this.startLevel(this.transitionState.targetLevelIndex, this.transitionState.resetCheckpoints);
          this.transitionState.phase = 'hold';
          this.transitionState.holdTime = 0;
          this.notifyState();
        }
      } else if (this.transitionState.phase === 'hold') {
        this.transitionState.holdTime = (this.transitionState.holdTime || 0) + dt;
        const maxHold = this.transitionState.holdDuration || 1.8;
        this.transitionState.progress = Math.min(1, this.transitionState.holdTime / maxHold);

        // Allow skipping hold with jump / tap / up / space
        if (this.input.jumpPressed || this.input.up) {
          this.transitionState.holdTime = maxHold;
          this.input.jumpPressed = false;
        }

        if (this.transitionState.holdTime >= maxHold) {
          this.transitionState.phase = 'fade_in';
          this.transitionState.progress = 1;
          this.notifyState();
        }
      } else if (this.transitionState.phase === 'fade_in') {
        this.transitionState.progress -= dt / (this.transitionState.duration * 1.15);
        if (this.transitionState.progress <= 0) {
          this.transitionState.progress = 0;
          this.transitionState.active = false;
          const cb = this.transitionState.onComplete;
          this.transitionState = null;
          this.notifyState();
          if (cb) cb();
        }
      }
    }

    if (this.gameState === 'PLAYING') {
      this.stats.time += dt;

      // Update Physics
      this.physics.update(
        this.player,
        this.currentLevel,
        this.input,
        this.particles,
        dt,
        () => this.handlePlayerDeath(),
        () => this.handleLevelComplete(),
        (pts) => {
          this.stats.score += pts;
          if (pts === 100) this.stats.coins++;
          if (pts === 500) this.stats.gems++;
        },
        (cp) => {
          const collectedIds = new Set<string>();
          this.currentLevel.collectibles.forEach(c => {
            if (c.collected) collectedIds.add(c.id);
          });
          const defeatedEnemyIds = new Set<string>();
          this.currentLevel.enemies.forEach(e => {
            if (e.isDead) defeatedEnemyIds.add(e.id);
          });
          this.lastCheckpoint = {
            ...cp,
            hasShield: this.player ? !!this.player.hasShield : false,
            magnetTimer: this.player ? (this.player.magnetTimer ?? 0) : 0,
            score: this.stats.score,
            coins: this.stats.coins,
            gems: this.stats.gems,
            acorns: this.stats.acorns,
            collectedIds,
            defeatedEnemyIds
          };
          this.notifyState();
        },
        () => this.handleAcornCollected(),
        (enemy) => this.handleEnemyDefeated(enemy),
        () => this.triggerMathRefuelChallenge(),
        this.mathSettings.levelDifficulty
      );

      // Reset single-frame jump pressed trigger
      this.input.jumpPressed = false;
      this.input.jumpReleased = false;

      // Update Camera with smooth directional look-ahead & mobile zoom framing
      this.updateCamera(dt);

      if (this.camera.shakeTime > 0) {
        this.camera.shakeTime -= dt;
      }

      // Periodically sync stats & fuel to React HUD (~12fps)
      this.hudUpdateTimer += dt;
      if (this.hudUpdateTimer >= 0.08) {
        this.hudUpdateTimer = 0;
        this.notifyState();
      }
    }

    // Always update particles
    this.particles.update(dt);
  }

  private render(dt: number) {
    this.renderer.render(
      this.currentLevel,
      this.player,
      this.camera,
      this.particles.particles,
      this.particles.popups,
      dt,
      this.settings.pixelArtMode,
      this.transitionState
    );
  }

  private setupKeyboardListeners() {
    const onKeyDown = (e: KeyboardEvent) => {
      sound.unlockAudio();

      // Let the math challenge and pre-level setup modals handle keyboard input cleanly
      if (this.gameState === 'MATH_CHALLENGE' || this.gameState === 'LEVEL_INTRO') {
        return;
      }

      // Skip transition hold phase on any key press
      if (this.transitionState && this.transitionState.phase === 'hold') {
        this.transitionState.holdTime = this.transitionState.holdDuration || 1.8;
      }

      // Prevent default scrolling for arrows/space
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }

      switch (e.code) {
        case 'KeyM':
          const nextSound = !this.settings.soundEnabled;
          this.settings.soundEnabled = nextSound;
          sound.setSoundEnabled(nextSound);
          if (nextSound) {
            sound.playTestChime();
            this.particles.addPopup(this.player.x + this.player.width / 2, this.player.y - 14, 'SOUND ON 🔊', '#34D399');
          } else {
            this.particles.addPopup(this.player.x + this.player.width / 2, this.player.y - 14, 'SOUND MUTED 🔇', '#F87171');
          }
          this.notifyState();
          break;
        case 'ArrowLeft':
        case 'KeyA':
          this.input.left = true;
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.input.right = true;
          break;
        case 'ArrowUp':
        case 'KeyW':
        case 'Space':
          if (!this.input.up) {
            this.input.jumpPressed = true;
          }
          this.input.up = true;
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.input.down = true;
          break;
        case 'KeyR':
          if (this.gameState === 'PLAYING') {
            this.restartCurrentLevel();
          }
          break;
        case 'Escape':
        case 'KeyP':
          if (this.gameState === 'PLAYING') {
            this.pauseGame();
          } else if (this.gameState === 'PAUSED') {
            this.resumeGame();
          }
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          this.input.left = false;
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.input.right = false;
          break;
        case 'ArrowUp':
        case 'KeyW':
        case 'Space':
          this.input.up = false;
          this.input.jumpReleased = true;
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.input.down = false;
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
  }

  // Touch controls input setters
  public setTouchInput(action: keyof InputState, value: boolean) {
    if (this.transitionState && this.transitionState.phase === 'hold' && value) {
      this.transitionState.holdTime = this.transitionState.holdDuration || 1.8;
      return;
    }

    if (action === 'jumpPressed' && value) {
      this.input.up = true;
      this.input.jumpPressed = true;
    } else if (action === 'jumpReleased' && value) {
      this.input.up = false;
      this.input.jumpReleased = true;
    } else {
      (this.input[action] as boolean) = value;
    }
  }

  private getCameraZoom(): number {
    const w = this.canvas.width || 800;
    // Gently zoom out on narrow portrait mobile viewports so more upcoming obstacles are visible
    if (w < 600) {
      return Math.max(0.76, Math.min(1, w / 560));
    }
    return 1;
  }

  private getDesiredLookAheadX(viewWorldW: number): number {
    const isCompactViewport = (this.canvas.width || 800) < 768;
    const travelDir = Math.abs(this.player.vx) > 0.35
      ? Math.sign(this.player.vx)
      : (this.player.facing || 1);

    // Shift camera ahead in travel direction:
    // Mobile: places character ~26% from trailing edge (~74% sightline ahead)
    // Desktop: places character ~34% from trailing edge (~66% sightline ahead)
    const baseOffset = isCompactViewport
      ? travelDir * (viewWorldW * 0.24)
      : travelDir * Math.min(200, viewWorldW * 0.16);
    const velocityLead = Math.max(-45, Math.min(45, this.player.vx * 8));
    return baseOffset + velocityLead;
  }

  private clampCameraPosition(camX: number, camY: number, viewWorldW: number, viewWorldH: number): { x: number; y: number } {
    let clampedX: number;
    if (this.currentLevel.worldWidth <= viewWorldW) {
      clampedX = (this.currentLevel.worldWidth - viewWorldW) / 2;
    } else {
      clampedX = Math.max(0, Math.min(this.currentLevel.worldWidth - viewWorldW, camX));
    }

    let clampedY: number;
    if (this.currentLevel.worldHeight <= viewWorldH) {
      // On tall portrait mobile screens, place the flight corridor cleanly above bottom touch controls
      const extraH = viewWorldH - this.currentLevel.worldHeight;
      clampedY = -Math.min(42, extraH * 0.22);
    } else {
      clampedY = Math.max(0, Math.min(this.currentLevel.worldHeight - viewWorldH, camY));
    }

    return { x: clampedX, y: clampedY };
  }

  private snapCameraToPlayer() {
    const zoom = this.getCameraZoom();
    this.camera.zoom = zoom;
    const viewWorldW = (this.canvas.width || 800) / zoom;
    const viewWorldH = (this.canvas.height || 600) / zoom;

    this.cameraLookAheadX = this.getDesiredLookAheadX(viewWorldW);
    this.cameraLookAheadY = 0;

    const playerCenterX = this.player.x + this.player.width / 2;
    const playerCenterY = this.player.y + this.player.height / 2;
    const targetX = playerCenterX + this.cameraLookAheadX - viewWorldW / 2;
    const targetY = playerCenterY - viewWorldH / 2;
    const clamped = this.clampCameraPosition(targetX, targetY, viewWorldW, viewWorldH);

    this.camera.x = clamped.x;
    this.camera.y = clamped.y;
    this.camera.targetX = clamped.x;
    this.camera.targetY = clamped.y;
  }

  private updateCamera(dt: number) {
    const zoom = this.getCameraZoom();
    this.camera.zoom = zoom;
    const viewWorldW = (this.canvas.width || 800) / zoom;
    const viewWorldH = (this.canvas.height || 600) / zoom;

    const desiredLookAheadX = this.getDesiredLookAheadX(viewWorldW);
    const desiredLookAheadY = Math.max(-45, Math.min(45, this.player.vy * 6));

    // Smooth, frame-rate-independent look-ahead pan when turning or changing altitude
    const lookLerpX = 1 - Math.exp(-5.0 * dt);
    const lookLerpY = 1 - Math.exp(-4.5 * dt);
    this.cameraLookAheadX += (desiredLookAheadX - this.cameraLookAheadX) * lookLerpX;
    this.cameraLookAheadY += (desiredLookAheadY - this.cameraLookAheadY) * lookLerpY;

    const playerCenterX = this.player.x + this.player.width / 2;
    const playerCenterY = this.player.y + this.player.height / 2;
    const targetCamX = playerCenterX + this.cameraLookAheadX - viewWorldW / 2;
    const targetCamY = playerCenterY + this.cameraLookAheadY - viewWorldH / 2;

    const followLerpX = 1 - Math.exp(-7.5 * dt);
    const followLerpY = 1 - Math.exp(-6.5 * dt);

    const nextX = this.camera.x + (targetCamX - this.camera.x) * followLerpX;
    const nextY = this.camera.y + (targetCamY - this.camera.y) * followLerpY;
    const clamped = this.clampCameraPosition(nextX, nextY, viewWorldW, viewWorldH);

    this.camera.x = clamped.x;
    this.camera.y = clamped.y;
    this.camera.targetX = targetCamX;
    this.camera.targetY = targetCamY;
  }

  public resize(width: number, height: number) {
    this.canvas.width = width;
    this.canvas.height = height;
    if (this.player && this.currentLevel) {
      const zoom = this.getCameraZoom();
      this.camera.zoom = zoom;
      const viewWorldW = width / zoom;
      const viewWorldH = height / zoom;
      const clamped = this.clampCameraPosition(this.camera.x, this.camera.y, viewWorldW, viewWorldH);
      this.camera.x = clamped.x;
      this.camera.y = clamped.y;
    }
  }
}
