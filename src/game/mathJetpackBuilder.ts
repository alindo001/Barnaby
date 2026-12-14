import {
  Collectible,
  Enemy,
  EnemyType,
  Hazard,
  HazardType,
  LevelData,
  LevelTheme
} from '../types/game';
import { THEMES } from './themes';

interface ThemeObstacleProfile {
  theme: LevelTheme;
  primaryHazard: HazardType;
  secondaryHazard: HazardType;
  tertiaryHazard?: HazardType;
  enemyTypes: EnemyType[];
  obstacleNoun: string;
}

/**
 * Deterministic PRNG (Mulberry32) so every level (3..100) has a unique,
 * repeatable, handcrafted-feeling aerial slalom layout every time you play it.
 */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Preserves every existing level theme (Worlds 1–3) and enriches Worlds 3–10
 * with newly designed biome themes for levels that previously lacked distinct art.
 */
function resolveThemeForLevel(rawLevel: LevelData): LevelTheme {
  const id = rawLevel.id;

  // Preserve Worlds 1 & 2 exact themes (L1..L20)
  if (id <= 20) {
    return rawLevel.theme;
  }

  // World 3 (L21..L30): Preserve Twilight Dunes + Sunken Aquifer (L24),
  // introduce Golden Sunset Oasis on L26..L30
  if (id <= 25) {
    return id === 24 ? THEMES.deepSea : THEMES.twilightDunes;
  }
  if (id <= 30) {
    return THEMES.sunsetOasis;
  }

  // World 4 (L31..L40): Frostbite Tundra -> Permafrost Crystal Vault
  if (id <= 35) return THEMES.tundra;
  if (id <= 40) return THEMES.permafrost;

  // World 5 (L41..L50): Aquamarine Reef -> Emerald Kelp Trench
  if (id <= 45) return THEMES.reef;
  if (id <= 50) return THEMES.kelpGrove;

  // World 6 (L51..L60): Toxic Bayou -> Bioluminescent Sporewood
  if (id <= 55) return THEMES.toxic;
  if (id <= 60) return THEMES.fungalGrove;

  // World 7 (L61..L70): Celestial Skyway -> Thunderhead Skyway
  if (id <= 65) return THEMES.sky;
  if (id <= 70) return THEMES.stormPeaks;

  // World 8 (L71..L80): Molten Core -> Solar Ember Foundry
  if (id <= 75) return THEMES.lava;
  if (id <= 80) return THEMES.solarForge;

  // World 9 (L81..L90): Neon Cyber-Station -> Quantum Hypergrid
  if (id <= 85) return THEMES.cyber;
  if (id <= 90) return THEMES.quantumGrid;

  // World 10 (L91..L100): Twilight Eclipse -> Astral Singularity
  if (id <= 95) return THEMES.twilight;
  return THEMES.astralVoid;
}

function getObstacleProfile(theme: LevelTheme): ThemeObstacleProfile {
  const tid = theme.id || '';

  switch (tid) {
    case 'meadow':
      return {
        theme,
        primaryHazard: 'tree',
        secondaryHazard: 'pipe',
        enemyTypes: ['pigeon', 'flyer'],
        obstacleNoun: 'woodland trees and emerald pipes'
      };
    case 'cavern':
    case 'prismatic_sanctum':
      return {
        theme,
        primaryHazard: 'crystal_pillar',
        secondaryHazard: 'pipe',
        enemyTypes: ['crystal_bat', 'flyer'],
        obstacleNoun: 'glowing crystal monoliths and steel pipes'
      };
    case 'lava_core':
    case 'volcano_inferno':
    case 'solar_forge':
      return {
        theme,
        primaryHazard: 'totem_pillar',
        secondaryHazard: 'pipe',
        tertiaryHazard: 'crystal_pillar',
        enemyTypes: ['flyer', 'crystal_bat'],
        obstacleNoun: 'obsidian magma spires and furnace pipes'
      };
    case 'neon_night':
    case 'cyber_station':
    case 'quantum_grid':
      return {
        theme,
        primaryHazard: 'totem_pillar',
        secondaryHazard: 'pipe',
        enemyTypes: ['flyer', 'pigeon'],
        obstacleNoun: 'neon skyscraper pylons and energy conduits'
      };
    case 'space_station':
      return {
        theme,
        primaryHazard: 'pipe',
        secondaryHazard: 'totem_pillar',
        tertiaryHazard: 'crystal_pillar',
        enemyTypes: ['flyer', 'crystal_bat'],
        obstacleNoun: 'orbital thruster pipes and starlight pylons'
      };
    case 'glacial_aurora':
    case 'frostbite_tundra':
    case 'permafrost_cavern':
      return {
        theme,
        primaryHazard: 'crystal_pillar',
        secondaryHazard: 'pipe',
        enemyTypes: ['crystal_bat', 'pigeon'],
        obstacleNoun: 'glacial ice spires and cryo steel pipes'
      };
    case 'deep_sea':
    case 'coral_reef':
    case 'kelp_grove':
      return {
        theme,
        primaryHazard: 'tree',
        secondaryHazard: 'pipe',
        tertiaryHazard: 'crystal_pillar',
        enemyTypes: ['flyer', 'crystal_bat'],
        obstacleNoun: 'towering coral kelp spires and pressure pipes'
      };
    case 'medieval_castle':
      return {
        theme,
        primaryHazard: 'totem_pillar',
        secondaryHazard: 'pipe',
        enemyTypes: ['crystal_bat', 'pigeon'],
        obstacleNoun: 'fortress battlement towers and iron pipes'
      };
    case 'clockwork_core':
      return {
        theme,
        primaryHazard: 'pipe',
        secondaryHazard: 'totem_pillar',
        enemyTypes: ['flyer', 'pigeon'],
        obstacleNoun: 'brass steam pipes and clockwork piston towers'
      };
    case 'twilight_dunes':
    case 'sunset_oasis':
      return {
        theme,
        primaryHazard: 'totem_pillar',
        secondaryHazard: 'tree',
        tertiaryHazard: 'pipe',
        enemyTypes: ['pigeon', 'flyer'],
        obstacleNoun: 'sandstone obelisks and giant desert cacti'
      };
    case 'toxic_bayou':
      return {
        theme,
        primaryHazard: 'tree',
        secondaryHazard: 'pipe',
        tertiaryHazard: 'crystal_pillar',
        enemyTypes: ['flyer', 'crystal_bat'],
        obstacleNoun: 'gnarled bayou trees and toxic sludge pipes'
      };
    case 'fungal_grove':
      return {
        theme,
        primaryHazard: 'tree',
        secondaryHazard: 'crystal_pillar',
        tertiaryHazard: 'pipe',
        enemyTypes: ['crystal_bat', 'flyer'],
        obstacleNoun: 'glowing mushroom columns and mutagen crystals'
      };
    case 'celestial_sky':
    case 'storm_peaks':
      return {
        theme,
        primaryHazard: 'totem_pillar',
        secondaryHazard: 'pipe',
        enemyTypes: ['pigeon', 'flyer'],
        obstacleNoun: 'celestial marble columns and skywind conduits'
      };
    case 'twilight_eclipse':
    case 'astral_void':
    default:
      return {
        theme,
        primaryHazard: 'crystal_pillar',
        secondaryHazard: 'totem_pillar',
        tertiaryHazard: 'pipe',
        enemyTypes: ['crystal_bat', 'flyer'],
        obstacleNoun: 'starlight void monoliths and astral conduits'
      };
  }
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function pickHazardType(profile: ThemeObstacleProfile, index: number, rng: () => number): HazardType {
  if (profile.tertiaryHazard && index % 4 === 3) {
    return profile.tertiaryHazard;
  }
  if (rng() < 0.56) {
    return profile.primaryHazard;
  }
  return profile.secondaryHazard;
}

/**
 * Converts any level (3..100) into an educational jetpack math-refuel slalom
 * course with grounded top/bottom themed obstacles, aerial enemy patrols,
 * guiding coin/gem flight arcs, 3 safely placed Golden Acorns, and continuously
 * escalating difficulty from Level 1 through Level 100.
 */
export function buildMathJetpackLevel(rawLevel: LevelData): LevelData {
  // Keep handcrafted Levels 1 & 2 completely untouched
  if (rawLevel.id <= 2 && rawLevel.educationalMathRefuel) {
    return rawLevel;
  }

  const id = rawLevel.id;
  const worldHeight = 700;
  // Normalized progression curve: 0.02 at Level 3 -> 1.0 at Level 100
  const progress = clamp((id - 1) / 99, 0, 1);
  const rng = createRng(id * 2654435761 + 1013904223);

  const theme = resolveThemeForLevel(rawLevel);
  const profile = getObstacleProfile(theme);

  // Smoothly escalating course geometry & flight parameters
  const obstacleCount = Math.round(11 + progress * 16); // 11 columns at L3 -> 27 at L100
  const baseSpacing = Math.round(330 - progress * 82); // 330px -> 248px
  const gateGapHeight = Math.round(192 - progress * 46); // 192px -> 146px (always crisp & passable)
  const gateChance = 0.34 + progress * 0.28; // 34% gates early -> 62% gates late
  const movingChance = id < 15 ? 0 : clamp((id - 14) / 70, 0.14, 0.55); // Moving pillars unlock at L15+
  const maxMoveAmp = Math.round(34 + progress * 38); // 34px..72px vertical oscillation
  const moveSpeed = Number((0.55 + progress * 0.8).toFixed(2));
  const pillarWidth = Math.round(74 - progress * 6); // 74px -> 68px

  const jetpackDrainRate = Math.round(25 + progress * 12); // 25 -> 37 fuel/sec
  const mathDifficulty: 'easy' | 'medium' | 'hard' =
    id <= 18 ? 'easy' : id <= 55 ? 'medium' : 'hard';

  const startPadWidth = 240;
  const startPadY = 480;
  const goalPadWidth = 260;
  const goalPadY = 390 + Math.round((rng() - 0.5) * 60);

  const hazards: Hazard[] = [];
  const collectibles: Collectible[] = [];
  const enemies: Enemy[] = [];

  // Track safe flight waypoint centers so coin arcs, acorns & enemies never clip obstacles
  interface FlightColumn {
    x: number;
    width: number;
    safeCenterY: number;
    safeTop: number;
    safeBottom: number;
    kind: 'gate' | 'top' | 'bottom';
  }
  const columns: FlightColumn[] = [];

  let cursorX = 500;
  let lastAnchor: 'top' | 'bottom' = id % 2 === 0 ? 'top' : 'bottom';
  let lastSafeY = 350;

  for (let i = 0; i < obstacleCount; i++) {
    const colType = pickHazardType(profile, i, rng);
    const colWidth = colType === 'pipe' ? pillarWidth - 4 : pillarWidth + 4;

    // Decide whether this column is a dual top+bottom gate or single alternating tall obstacle
    const isGate = i > 0 && i < obstacleCount - 1 && (rng() < gateChance || (i % 3 === 2));

    // Keep transitions between successive columns fair and rhythmic
    const maxDeltaY = 175 + progress * 55;

    if (isGate) {
      const minGapTop = 95;
      const maxGapTop = worldHeight - 95 - gateGapHeight;
      const rawCenter = clamp(
        lastSafeY + (rng() - 0.5) * 2 * maxDeltaY,
        minGapTop + gateGapHeight / 2,
        maxGapTop + gateGapHeight / 2
      );
      const gapTop = Math.round(clamp(rawCenter - gateGapHeight / 2, minGapTop, maxGapTop));
      const gapBottom = gapTop + gateGapHeight;

      const shouldMove = movingChance > 0 && rng() < movingChance * 0.7;
      if (shouldMove) {
        // Bobbing gate: both top and bottom pillars move in sync so gap size stays constant!
        const amp = Math.min(maxMoveAmp, Math.floor(Math.min(gapTop - 55, worldHeight - 55 - gapBottom)));
        if (amp >= 24) {
          const dir = rng() < 0.5 ? 1 : -1;
          const topOverhang = 110;
          const botOverhang = 110;
          hazards.push({
            id: `l${id}_g${i}_top`,
            x: cursorX,
            y: -topOverhang,
            width: colWidth,
            height: gapTop + topOverhang,
            type: colType,
            anchor: 'top',
            startX: cursorX,
            startY: -topOverhang,
            distanceX: 0,
            distanceY: dir * amp,
            speed: moveSpeed,
            vx: 0,
            vy: dir * moveSpeed
          });
          hazards.push({
            id: `l${id}_g${i}_bot`,
            x: cursorX,
            y: gapBottom,
            width: colWidth,
            height: worldHeight - gapBottom + botOverhang,
            type: colType,
            anchor: 'bottom',
            startX: cursorX,
            startY: gapBottom,
            distanceX: 0,
            distanceY: dir * amp,
            speed: moveSpeed,
            vx: 0,
            vy: dir * moveSpeed
          });
        } else {
          hazards.push({
            id: `l${id}_g${i}_top`,
            x: cursorX,
            y: 0,
            width: colWidth,
            height: gapTop,
            type: colType,
            anchor: 'top'
          });
          hazards.push({
            id: `l${id}_g${i}_bot`,
            x: cursorX,
            y: gapBottom,
            width: colWidth,
            height: worldHeight - gapBottom,
            type: colType,
            anchor: 'bottom'
          });
        }
      } else {
        hazards.push({
          id: `l${id}_g${i}_top`,
          x: cursorX,
          y: 0,
          width: colWidth,
          height: gapTop,
          type: colType,
          anchor: 'top'
        });
        hazards.push({
          id: `l${id}_g${i}_bot`,
          x: cursorX,
          y: gapBottom,
          width: colWidth,
          height: worldHeight - gapBottom,
          type: colType,
          anchor: 'bottom'
        });
      }

      const safeCenterY = Math.round((gapTop + gapBottom) / 2);
      columns.push({
        x: cursorX,
        width: colWidth,
        safeCenterY,
        safeTop: gapTop + 26,
        safeBottom: gapBottom - 26,
        kind: 'gate'
      });
      lastSafeY = safeCenterY;
    } else {
      // Single tall obstacle extending from top OR bottom about halfway (or deeper on harder levels)
      const anchor: 'top' | 'bottom' = lastAnchor === 'top' ? 'bottom' : 'top';
      lastAnchor = anchor;

      const minLen = Math.round(335 + progress * 38); // 335..373px
      const maxLen = Math.round(388 + progress * 48); // 388..436px
      const pillarLen = Math.round(minLen + rng() * (maxLen - minLen));

      const shouldMove = movingChance > 0 && i > 0 && rng() < movingChance;
      const moveAmp = shouldMove ? Math.min(maxMoveAmp, 54) : 0;

      if (anchor === 'top') {
        const overhang = moveAmp > 0 ? 100 : 0;
        hazards.push({
          id: `l${id}_p${i}_top`,
          x: cursorX,
          y: -overhang,
          width: colWidth,
          height: pillarLen + overhang,
          type: colType,
          anchor: 'top',
          ...(moveAmp > 0
            ? {
                startX: cursorX,
                startY: -overhang,
                distanceX: 0,
                distanceY: moveAmp,
                speed: moveSpeed,
                vx: 0,
                vy: moveSpeed
              }
            : {})
        });

        const safeTop = pillarLen + moveAmp + 32;
        const safeBottom = worldHeight - 62;
        const safeCenterY = Math.round((safeTop + safeBottom) / 2);
        columns.push({
          x: cursorX,
          width: colWidth,
          safeCenterY,
          safeTop,
          safeBottom,
          kind: 'top'
        });
        lastSafeY = safeCenterY;
      } else {
        const topY = worldHeight - pillarLen;
        const overhang = moveAmp > 0 ? 100 : 0;
        hazards.push({
          id: `l${id}_p${i}_bot`,
          x: cursorX,
          y: topY,
          width: colWidth,
          height: pillarLen + overhang,
          type: colType,
          anchor: 'bottom',
          ...(moveAmp > 0
            ? {
                startX: cursorX,
                startY: topY,
                distanceX: 0,
                distanceY: -moveAmp,
                speed: moveSpeed,
                vx: 0,
                vy: -moveSpeed
              }
            : {})
        });

        const safeTop = 64;
        const safeBottom = topY - moveAmp - 32;
        const safeCenterY = Math.round((safeTop + safeBottom) / 2);
        columns.push({
          x: cursorX,
          width: colWidth,
          safeCenterY,
          safeTop,
          safeBottom,
          kind: 'bottom'
        });
        lastSafeY = safeCenterY;
      }
    }

    const jitter = Math.round((rng() - 0.5) * 34);
    cursorX += Math.max(230, baseSpacing + jitter);
  }

  const goalPadX = cursorX + 90;
  const worldWidth = goalPadX + goalPadWidth;

  // 1. Place 3 Golden Acorns in exciting, bold aerial pockets (guaranteed clear of pillars!)
  const acornIndices = [
    Math.max(1, Math.floor(columns.length * 0.22)),
    Math.max(3, Math.floor(columns.length * 0.52)),
    Math.max(5, Math.floor(columns.length * 0.82))
  ];
  const acornColumnSet = new Set(acornIndices);

  acornIndices.forEach((colIdx, idx) => {
    const col = columns[Math.min(colIdx, columns.length - 1)];
    const acornY =
      col.kind === 'top'
        ? Math.round(clamp(col.safeBottom - 30, col.safeTop + 10, worldHeight - 74))
        : col.kind === 'bottom'
          ? Math.round(clamp(col.safeTop + 26, 58, col.safeBottom - 10))
          : col.safeCenterY - 13;

    collectibles.push({
      id: `l${id}_acorn_${idx + 1}`,
      x: Math.round(col.x + col.width / 2 - 13),
      y: acornY,
      width: 26,
      height: 26,
      type: 'acorn',
      value: 1500
    });
  });

  // 2. Guiding Coin & Gem Flight Arcs tracing the optimal weave line
  // Opening launch arc
  collectibles.push(
    { id: `l${id}_c_launch1`, x: 325, y: 405, width: 20, height: 20, type: 'coin', value: 100 },
    { id: `l${id}_c_launch2`, x: 405, y: Math.round((405 + columns[0].safeCenterY) / 2), width: 20, height: 20, type: 'coin', value: 100 }
  );

  for (let i = 0; i < columns.length; i++) {
    const col = columns[i];
    const cx = Math.round(col.x + col.width / 2 - 10);

    // Put a gem in gate windows (or coin above/below single pillars) if not occupied by an acorn
    if (!acornColumnSet.has(i)) {
      if (col.kind === 'gate') {
        collectibles.push({
          id: `l${id}_g_${i}`,
          x: cx - 2,
          y: col.safeCenterY - 12,
          width: 24,
          height: 24,
          type: 'gem',
          value: 500
        });
      } else {
        collectibles.push({
          id: `l${id}_c_col_${i}`,
          x: cx,
          y: col.safeCenterY - 10,
          width: 20,
          height: 20,
          type: 'coin',
          value: 100
        });
      }
    }

    // Mid-bay transition coin between this column and the next
    if (i < columns.length - 1) {
      const next = columns[i + 1];
      const midX = Math.round((col.x + col.width + next.x) / 2 - 10);
      const midY = Math.round((col.safeCenterY + next.safeCenterY) / 2 - 10);
      collectibles.push({
        id: `l${id}_c_mid_${i}`,
        x: midX,
        y: clamp(midY, 64, worldHeight - 84),
        width: 20,
        height: 20,
        type: 'coin',
        value: 100
      });
    }
  }

  // 3. Aerial Enemies patrolling open bays between pillars (never intersecting pillars!)
  const enemySpeedBase = 1.25 + progress * 1.25; // 1.25 -> 2.50 px/frame
  const enemyBayStep = id < 12 ? 2 : id < 45 ? 1.65 : 1.3;
  let enemyCount = 0;

  for (let i = 0; i < columns.length - 1; i++) {
    if (Math.floor(i / enemyBayStep) === Math.floor((i - 1) / enemyBayStep) && i > 0) {
      continue;
    }

    const leftCol = columns[i];
    const rightCol = columns[i + 1];
    const bayLeft = leftCol.x + leftCol.width + 24;
    const bayRight = rightCol.x - 24;
    const bayWidth = bayRight - bayLeft;
    if (bayWidth < 76) continue;

    const eType = profile.enemyTypes[enemyCount % profile.enemyTypes.length];
    const isBat = eType === 'crystal_bat';
    const eWidth = isBat ? 28 : 26;
    const eHeight = isBat ? 24 : 22;

    // Position enemy offset slightly above or below the optimal mid-line so players can weave past cleanly
    const midLineY = Math.round((leftCol.safeCenterY + rightCol.safeCenterY) / 2);
    const verticalOffset = enemyCount % 2 === 0 ? -78 : 78;
    const ey = clamp(midLineY + verticalOffset, 90, worldHeight - 120);

    const speed = Number((enemySpeedBase + (rng() * 0.35)).toFixed(2));
    const facing: 1 | -1 = enemyCount % 2 === 0 ? 1 : -1;

    // Starting World 3 (L21+), some flyers add gentle vertical bobbing patrols!
    const verticalPatrol = id >= 21 && enemyCount % 3 === 1;
    const minY = clamp(ey - 55, 70, worldHeight - 190);
    const maxY = clamp(ey + 55, 190, worldHeight - 85);

    enemies.push({
      id: `l${id}_e_${enemyCount + 1}`,
      x: Math.round((bayLeft + bayRight - eWidth) / 2),
      y: ey,
      width: eWidth,
      height: eHeight,
      type: eType,
      vx: facing * speed,
      vy: verticalPatrol ? Number((0.75 + progress * 0.7).toFixed(2)) : 0,
      minX: bayLeft,
      maxX: bayRight,
      ...(verticalPatrol ? { minY, maxY } : {}),
      facing
    });
    enemyCount++;
  }

  // Final guard flyer near finish approach
  const lastCol = columns[columns.length - 1];
  const finishBayLeft = lastCol.x + lastCol.width + 26;
  const finishBayRight = goalPadX - 24;
  if (finishBayRight - finishBayLeft >= 80) {
    const finalType = profile.enemyTypes[0];
    enemies.push({
      id: `l${id}_e_final`,
      x: Math.round((finishBayLeft + finishBayRight) / 2 - 14),
      y: clamp(goalPadY - 125, 110, 320),
      width: 26,
      height: 22,
      type: finalType,
      vx: -Number((enemySpeedBase + 0.2).toFixed(2)),
      vy: 0,
      minX: finishBayLeft,
      maxX: finishBayRight,
      facing: -1
    });
  }

  const worldNumber = rawLevel.worldNumber ?? Math.ceil(id / 10);
  const cleanTitle = rawLevel.title
    .replace(/^\d+\.\s*/, '')
    .replace(/The Blaster Foundry/gi, 'The Molten Foundry')
    .replace(/Blaster Siege/gi, 'Jetpack Gauntlet')
    .replace(/\bBlaster\b/gi, 'Jetpack');
  const difficultyBadge =
    id <= 15
      ? 'Gentle'
      : id <= 35
        ? 'Stepping Up'
        : id <= 65
          ? 'Precision'
          : 'Master';

  return {
    id,
    title: `${id}. ${cleanTitle}`,
    worldNumber,
    worldName: theme.name,
    gameplayType: 'rocketeer',
    category: 'rocketeer',
    description: `Launch on your jetpack across ${theme.name} with nowhere to land! Weave around ${profile.obstacleNoun}${id >= 15 ? ' including shifting pillars' : ''} — solve math problems mid-air to refuel! (${difficultyBadge} Flight)`,
    worldWidth,
    worldHeight,
    theme,
    playerStart: { x: 80, y: startPadY - 40 },
    startWithJetpack: true,
    isUnderwater: false,
    educationalMathRefuel: true,
    mathDifficulty,
    jetpackDrainRate,
    goal: { x: goalPadX + 115, y: goalPadY - 60, width: 44, height: 60 },
    checkpoints: [],
    platforms: [
      { id: `l${id}_edu_start_pad`, x: 0, y: startPadY, width: startPadWidth, height: worldHeight - startPadY, type: 'solid' },
      { id: `l${id}_edu_goal_pad`, x: goalPadX, y: goalPadY, width: goalPadWidth, height: worldHeight - goalPadY, type: 'solid' }
    ],
    hazards,
    collectibles,
    enemies,
    parTime: Math.max(15, Math.round(worldWidth / 215)),
    threeStarScore: Math.max(
      4500,
      Math.round(
        (collectibles
          .filter((c) => c.type === 'coin' || c.type === 'gem' || c.type === 'acorn')
          .reduce((sum, c) => sum + (c.value || 0), 0) *
          0.78) /
          100
      ) * 100
    )
  };
}
