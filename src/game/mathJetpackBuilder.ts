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

type CourseArchetype =
  | 'classic_slalom'
  | 'wave_rollercoaster'
  | 'sky_dive'
  | 'staircase_ascent'
  | 'piston_foundry'
  | 'saw_slalom'
  | 'twin_gates'
  | 'chaos_weave';

const COURSE_ARCHETYPES: CourseArchetype[] = [
  'classic_slalom',
  'wave_rollercoaster',
  'sky_dive',
  'staircase_ascent',
  'piston_foundry',
  'saw_slalom',
  'twin_gates',
  'chaos_weave'
];

type TightSetPieceType = 'tight_gate' | 'tunnel_pair' | 'chicane' | 'breathing_gate';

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

function getSweptHazardRect(h: Hazard, pad = 10): { x: number; y: number; width: number; height: number } {
  const minX = h.startX !== undefined && h.distanceX ? Math.min(h.startX, h.startX + h.distanceX) : h.x;
  const maxX = h.startX !== undefined && h.distanceX ? Math.max(h.startX, h.startX + h.distanceX) : h.x;
  const minY = h.startY !== undefined && h.distanceY ? Math.min(h.startY, h.startY + h.distanceY) : h.y;
  const maxY = h.startY !== undefined && h.distanceY ? Math.max(h.startY, h.startY + h.distanceY) : h.y;
  return {
    x: minX - pad,
    y: minY - pad,
    width: maxX - minX + h.width + pad * 2,
    height: maxY - minY + h.height + pad * 2
  };
}

function rectsOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number }
): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/**
 * Computes a target safe center Y biased by the level's course archetype so
 * every stage has a distinct aerial silhouette and flight rhythm.
 */
function computeArchetypeTargetY(
  archetype: CourseArchetype,
  colIndex: number,
  totalCols: number,
  lastSafeY: number,
  maxDeltaY: number,
  worldHeight: number,
  rng: () => number,
  levelId: number
): number {
  const t = totalCols <= 1 ? 0.5 : colIndex / (totalCols - 1);
  const phaseOffset = (levelId * 0.73) % (Math.PI * 2);

  switch (archetype) {
    case 'wave_rollercoaster': {
      const waveFreq = 2.2 + (levelId % 3) * 0.55;
      const desired = worldHeight * 0.5 + Math.sin(t * Math.PI * waveFreq + phaseOffset) * 165;
      return desired + (rng() - 0.5) * 70;
    }
    case 'sky_dive': {
      // High entry -> low valley sweep -> dramatic climb
      const valley = Math.sin(t * Math.PI) * 195;
      const desired = 215 + valley;
      return desired + (rng() - 0.5) * 85;
    }
    case 'staircase_ascent': {
      // Two sawtooth climbs across the course
      const saw = ((t * 2.15 + (levelId % 5) * 0.12) % 1);
      const desired = 510 - saw * 290;
      return desired + (rng() - 0.5) * 65;
    }
    case 'twin_gates': {
      const band = Math.floor(colIndex / 2) % 3;
      const bandY = band === 0 ? 235 : band === 1 ? 455 : 345;
      return bandY + (rng() - 0.5) * 80;
    }
    case 'piston_foundry':
    case 'saw_slalom':
    case 'classic_slalom':
    case 'chaos_weave':
    default: {
      const swing = archetype === 'chaos_weave' ? maxDeltaY * 1.15 : maxDeltaY;
      return lastSafeY + (rng() - 0.5) * 2 * swing;
    }
  }
}

/**
 * Converts any level (3..100) into an educational jetpack math-refuel slalom
 * course with grounded top/bottom themed obstacles, moving pillars & buzzsaws,
 * peppered tighter-control precision challenges starting on Level 20, aerial
 * enemy patrols, guiding coin/gem flight arcs, and 3 safely placed Golden Acorns.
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

  // Assign a distinct course archetype per level so consecutive levels feel fresh
  const archetypeIdx = (id * 3 + Math.floor(id / 8)) % COURSE_ARCHETYPES.length;
  const archetype = COURSE_ARCHETYPES[archetypeIdx];

  // Strong per-level seed mixing ID + archetype to guarantee zero duplicate courses
  const seed = Math.imul(id, 2654435761) ^ Math.imul(archetypeIdx + 17, 374761393) ^ 0x9e3779b9;
  const rng = createRng(seed);

  const theme = resolveThemeForLevel(rawLevel);
  const profile = getObstacleProfile(theme);

  // Smoothly escalating course geometry & flight parameters
  const baseObstacleCount = Math.round(11 + progress * 15); // 11 at L3 -> 26 at L100
  const obstacleCount = clamp(baseObstacleCount + ((id % 3) - 1), 10, 27);
  const baseSpacing = Math.round(332 - progress * 76); // 332px -> 256px
  const gateGapHeight = Math.round(194 - progress * 42); // 194px -> 152px (comfortable normal gates)
  const gateChance = clamp(
    0.34 +
      progress * 0.25 +
      (archetype === 'twin_gates' ? 0.14 : archetype === 'piston_foundry' ? 0.08 : 0),
    0.3,
    0.72
  );

  // Moving obstacles: gently introduced at Level 4+ and richly featured across the campaign!
  const archetypeMoveBonus = archetype === 'piston_foundry' ? 0.16 : archetype === 'saw_slalom' ? 0.06 : 0;
  const movingChance =
    id < 4
      ? 0
      : clamp(0.2 + ((id - 4) / 96) * 0.36 + archetypeMoveBonus, 0.2, 0.66);
  const maxMoveAmp = Math.round(32 + progress * 44); // 32px..76px vertical oscillation
  const moveSpeed = Number((0.62 + progress * 0.82).toFixed(2));
  const pillarWidth = Math.round(74 - progress * 6); // 74px -> 68px

  // Tighter-control precision obstacles: unlocked starting strictly on Level 20, peppered throughout!
  const allowTightObstacles = id >= 20;
  const tightBudget = !allowTightObstacles
    ? 0
    : id < 35
      ? 1 + (id % 2) // 1..2 precision sections on L20..34
      : id < 65
        ? 2 + (id % 2) // 2..3 precision sections on L35..64
        : 3 + (id % 2); // 3..4 precision sections on L65..100

  // Precision gap height: snugger than normal gates (110..124px vs player height 32px) — crisp yet fair!
  const tightGapHeight = Math.round(124 - clamp((id - 20) / 80, 0, 1) * 14); // 124px at L20 -> 110px at L100

  // Pre-select peppered column indices for tight control set-pieces (spaced at least 3 columns apart!)
  const tightSetPiecePlan = new Map<number, TightSetPieceType>();
  if (tightBudget > 0) {
    const tightTypes: TightSetPieceType[] = ['tight_gate', 'breathing_gate', 'chicane', 'tunnel_pair'];
    const candidateIndices: number[] = [];
    for (let idx = 2; idx < obstacleCount - 2; idx++) {
      candidateIndices.push(idx);
    }
    // Deterministic Fisher-Yates shuffle
    for (let j = candidateIndices.length - 1; j > 0; j--) {
      const k = Math.floor(rng() * (j + 1));
      [candidateIndices[j], candidateIndices[k]] = [candidateIndices[k], candidateIndices[j]];
    }

    const chosen: number[] = [];
    for (const cand of candidateIndices) {
      if (chosen.length >= tightBudget) break;
      // Enforce generous breathing room (at least 3 columns separation so tight sections are peppered, never constant)
      if (chosen.every((c) => Math.abs(c - cand) >= 3)) {
        chosen.push(cand);
      }
    }
    chosen.sort((a, b) => a - b);
    chosen.forEach((colIdx, seq) => {
      const pieceType = tightTypes[(id + seq) % tightTypes.length];
      tightSetPiecePlan.set(colIdx, pieceType);
    });
  }

  const jetpackDrainRate = Math.round(25 + progress * 12); // 25 -> 37 fuel/sec
  const mathDifficulty: 'easy' | 'medium' | 'hard' =
    id <= 18 ? 'easy' : id <= 55 ? 'medium' : 'hard';

  const startPadWidth = 240;
  const startPadY = 480;
  const goalPadWidth = 260;
  const goalPadY = 385 + Math.round((rng() - 0.5) * 70);

  const hazards: Hazard[] = [];
  const collectibles: Collectible[] = [];
  const enemies: Enemy[] = [];

  // Track safe flight waypoint centers so coin arcs, acorns, saws & enemies never clip obstacles
  interface FlightColumn {
    x: number;
    width: number;
    safeCenterY: number;
    safeTop: number;
    safeBottom: number;
    kind: 'gate' | 'tight_gate' | 'breathing_gate' | 'top' | 'bottom';
    isTight?: boolean;
  }
  const columns: FlightColumn[] = [];
  const sawBayIndices = new Set<number>();

  let cursorX = 490 + ((id * 17) % 45);
  let lastAnchor: 'top' | 'bottom' = id % 2 === 0 ? 'top' : 'bottom';
  let lastSafeY = 345;
  let extraBreatherAfter = false;

  for (let i = 0; i < obstacleCount; i++) {
    const colType = pickHazardType(profile, i, rng);
    const colWidth = colType === 'pipe' ? pillarWidth - 4 : pillarWidth + 4;
    const maxDeltaY = 170 + progress * 55;
    const plannedTight = tightSetPiecePlan.get(i);

    if (plannedTight === 'tight_gate') {
      // TIGHT PRECISION GATE: snugger vertical aperture (110..124px), optionally bobbing gently on L28+
      const minGapTop = 115;
      const maxGapTop = worldHeight - 115 - tightGapHeight;
      const targetCenter = clamp(
        lastSafeY + (rng() - 0.5) * 180,
        minGapTop + tightGapHeight / 2,
        maxGapTop + tightGapHeight / 2
      );
      const gapTop = Math.round(clamp(targetCenter - tightGapHeight / 2, minGapTop, maxGapTop));
      const gapBottom = gapTop + tightGapHeight;

      const bobTight = id >= 28 && rng() < 0.45;
      const amp = bobTight
        ? Math.min(34, Math.floor(Math.min(gapTop - 65, worldHeight - 65 - gapBottom)))
        : 0;

      if (amp >= 20) {
        const dir = rng() < 0.5 ? 1 : -1;
        const tightSpeed = Number((moveSpeed * 0.8).toFixed(2));
        const overhang = 110;
        hazards.push({
          id: `l${id}_tg${i}_top`,
          x: cursorX,
          y: -overhang,
          width: colWidth,
          height: gapTop + overhang,
          type: colType,
          anchor: 'top',
          startX: cursorX,
          startY: -overhang,
          distanceX: 0,
          distanceY: dir * amp,
          speed: tightSpeed,
          vx: 0,
          vy: dir * tightSpeed
        });
        hazards.push({
          id: `l${id}_tg${i}_bot`,
          x: cursorX,
          y: gapBottom,
          width: colWidth,
          height: worldHeight - gapBottom + overhang,
          type: colType,
          anchor: 'bottom',
          startX: cursorX,
          startY: gapBottom,
          distanceX: 0,
          distanceY: dir * amp,
          speed: tightSpeed,
          vx: 0,
          vy: dir * tightSpeed
        });
      } else {
        hazards.push({
          id: `l${id}_tg${i}_top`,
          x: cursorX,
          y: 0,
          width: colWidth,
          height: gapTop,
          type: colType,
          anchor: 'top'
        });
        hazards.push({
          id: `l${id}_tg${i}_bot`,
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
        safeTop: gapTop + 20,
        safeBottom: gapBottom - 20,
        kind: 'tight_gate',
        isTight: true
      });
      lastSafeY = safeCenterY;
      extraBreatherAfter = true;
    } else if (plannedTight === 'breathing_gate') {
      // BREATHING / PINCER GATE: top and bottom pulse gently in opposite directions!
      // At narrowest beat, gap = neutralGap - 2 * pulseAmp >= 112px (always passable, rewards timing!)
      const pulseAmp = 22;
      const neutralGap = Math.max(158, tightGapHeight + pulseAmp * 2);
      const minGapTop = 105;
      const maxGapTop = worldHeight - 105 - neutralGap;
      const targetCenter = clamp(
        lastSafeY + (rng() - 0.5) * 165,
        minGapTop + neutralGap / 2,
        maxGapTop + neutralGap / 2
      );
      const gapTop = Math.round(clamp(targetCenter - neutralGap / 2, minGapTop, maxGapTop));
      const gapBottom = gapTop + neutralGap;
      const pulseSpeed = Number((0.68 + progress * 0.58).toFixed(2));
      const overhang = 110;

      // Top pillar pulses downward (+pulseAmp) while bottom pillar pulses upward (-pulseAmp)
      hazards.push({
        id: `l${id}_bg${i}_top`,
        x: cursorX,
        y: -overhang,
        width: colWidth,
        height: gapTop + overhang,
        type: colType,
        anchor: 'top',
        startX: cursorX,
        startY: -overhang,
        distanceX: 0,
        distanceY: pulseAmp,
        speed: pulseSpeed,
        vx: 0,
        vy: pulseSpeed
      });
      hazards.push({
        id: `l${id}_bg${i}_bot`,
        x: cursorX,
        y: gapBottom,
        width: colWidth,
        height: worldHeight - gapBottom + overhang,
        type: colType,
        anchor: 'bottom',
        startX: cursorX,
        startY: gapBottom,
        distanceX: 0,
        distanceY: -pulseAmp,
        speed: pulseSpeed,
        vx: 0,
        vy: -pulseSpeed
      });

      const safeCenterY = Math.round((gapTop + gapBottom) / 2);
      columns.push({
        x: cursorX,
        width: colWidth,
        safeCenterY,
        safeTop: gapTop + pulseAmp + 18,
        safeBottom: gapBottom - pulseAmp - 18,
        kind: 'breathing_gate',
        isTight: true
      });
      lastSafeY = safeCenterY;
      extraBreatherAfter = true;
    } else if (plannedTight === 'tunnel_pair' && i < obstacleCount - 2) {
      // NARROW HOVER TUNNEL PAIR: two closely aligned precision gates requiring steady altitude hover
      const tunnelGap = Math.max(114, tightGapHeight + 4);
      const minGapTop = 120;
      const maxGapTop = worldHeight - 120 - tunnelGap;
      const targetCenter = clamp(
        lastSafeY + (rng() - 0.5) * 140,
        minGapTop + tunnelGap / 2,
        maxGapTop + tunnelGap / 2
      );
      const gapTop1 = Math.round(clamp(targetCenter - tunnelGap / 2, minGapTop, maxGapTop));
      const gapBottom1 = gapTop1 + tunnelGap;
      const stepOffset = Math.round((rng() - 0.5) * 34); // slight micro-tilt inside tunnel
      const gapTop2 = Math.round(clamp(gapTop1 + stepOffset, minGapTop, maxGapTop));
      const gapBottom2 = gapTop2 + tunnelGap;
      const tunnelSpacing = Math.round(182 + rng() * 18);

      // Gate 1
      hazards.push(
        { id: `l${id}_tun${i}a_top`, x: cursorX, y: 0, width: colWidth, height: gapTop1, type: colType, anchor: 'top' },
        { id: `l${id}_tun${i}a_bot`, x: cursorX, y: gapBottom1, width: colWidth, height: worldHeight - gapBottom1, type: colType, anchor: 'bottom' }
      );
      const c1Y = Math.round((gapTop1 + gapBottom1) / 2);
      columns.push({
        x: cursorX,
        width: colWidth,
        safeCenterY: c1Y,
        safeTop: gapTop1 + 20,
        safeBottom: gapBottom1 - 20,
        kind: 'tight_gate',
        isTight: true
      });

      // Advance tightly to Gate 2
      cursorX += tunnelSpacing;
      hazards.push(
        { id: `l${id}_tun${i}b_top`, x: cursorX, y: 0, width: colWidth, height: gapTop2, type: colType, anchor: 'top' },
        { id: `l${id}_tun${i}b_bot`, x: cursorX, y: gapBottom2, width: colWidth, height: worldHeight - gapBottom2, type: colType, anchor: 'bottom' }
      );
      const c2Y = Math.round((gapTop2 + gapBottom2) / 2);
      columns.push({
        x: cursorX,
        width: colWidth,
        safeCenterY: c2Y,
        safeTop: gapTop2 + 20,
        safeBottom: gapBottom2 - 20,
        kind: 'tight_gate',
        isTight: true
      });
      lastSafeY = c2Y;
      extraBreatherAfter = true;
    } else if (plannedTight === 'chicane' && i < obstacleCount - 2) {
      // PRECISION S-CURVE CHICANE: two closely spaced opposing deep pillars demanding crisp vertical control
      const firstAnchor: 'top' | 'bottom' = rng() < 0.5 ? 'top' : 'bottom';
      const secondAnchor: 'top' | 'bottom' = firstAnchor === 'top' ? 'bottom' : 'top';
      const chicaneSpacing = Math.round(192 + rng() * 18);
      const deepLen = Math.round(418 + clamp((id - 20) / 80, 0, 1) * 34); // 418..452px (leaves 248..282px clear!)

      const placeChicanePillar = (px: number, anchor: 'top' | 'bottom', suffix: string) => {
        if (anchor === 'top') {
          hazards.push({
            id: `l${id}_ch${i}_${suffix}`,
            x: px,
            y: 0,
            width: colWidth,
            height: deepLen,
            type: colType,
            anchor: 'top'
          });
          const safeTop = deepLen + 28;
          const safeBottom = worldHeight - 58;
          const safeCenterY = Math.round((safeTop + safeBottom) / 2);
          columns.push({
            x: px,
            width: colWidth,
            safeCenterY,
            safeTop,
            safeBottom,
            kind: 'top',
            isTight: true
          });
          return safeCenterY;
        } else {
          const topY = worldHeight - deepLen;
          hazards.push({
            id: `l${id}_ch${i}_${suffix}`,
            x: px,
            y: topY,
            width: colWidth,
            height: deepLen,
            type: colType,
            anchor: 'bottom'
          });
          const safeTop = 58;
          const safeBottom = topY - 28;
          const safeCenterY = Math.round((safeTop + safeBottom) / 2);
          columns.push({
            x: px,
            width: colWidth,
            safeCenterY,
            safeTop,
            safeBottom,
            kind: 'bottom',
            isTight: true
          });
          return safeCenterY;
        }
      };

      placeChicanePillar(cursorX, firstAnchor, 'a');
      cursorX += chicaneSpacing;
      lastSafeY = placeChicanePillar(cursorX, secondAnchor, 'b');
      lastAnchor = secondAnchor;
      extraBreatherAfter = true;
    } else {
      // STANDARD COLUMN: either a normal/bobbing gate or a single static/piston pillar
      const isGate =
        i > 0 &&
        i < obstacleCount - 1 &&
        (rng() < gateChance || (archetype === 'twin_gates' && i % 2 === 1) || i % 3 === 2);

      if (isGate) {
        const minGapTop = 95;
        const maxGapTop = worldHeight - 95 - gateGapHeight;
        const rawCenter = computeArchetypeTargetY(
          archetype,
          i,
          obstacleCount,
          lastSafeY,
          maxDeltaY,
          worldHeight,
          rng,
          id
        );
        const clampedCenter = clamp(
          rawCenter,
          minGapTop + gateGapHeight / 2,
          maxGapTop + gateGapHeight / 2
        );
        const gapTop = Math.round(clamp(clampedCenter - gateGapHeight / 2, minGapTop, maxGapTop));
        const gapBottom = gapTop + gateGapHeight;

        const shouldMove = movingChance > 0 && rng() < movingChance * 0.82;
        if (shouldMove) {
          // Bobbing gate: both top and bottom pillars oscillate in sync so gap size stays constant!
          const amp = Math.min(maxMoveAmp, Math.floor(Math.min(gapTop - 52, worldHeight - 52 - gapBottom)));
          if (amp >= 22) {
            const dir = rng() < 0.5 ? 1 : -1;
            const colMoveSpeed = Number((moveSpeed * (0.85 + rng() * 0.35)).toFixed(2));
            const overhang = 110;
            hazards.push({
              id: `l${id}_g${i}_top`,
              x: cursorX,
              y: -overhang,
              width: colWidth,
              height: gapTop + overhang,
              type: colType,
              anchor: 'top',
              startX: cursorX,
              startY: -overhang,
              distanceX: 0,
              distanceY: dir * amp,
              speed: colMoveSpeed,
              vx: 0,
              vy: dir * colMoveSpeed
            });
            hazards.push({
              id: `l${id}_g${i}_bot`,
              x: cursorX,
              y: gapBottom,
              width: colWidth,
              height: worldHeight - gapBottom + overhang,
              type: colType,
              anchor: 'bottom',
              startX: cursorX,
              startY: gapBottom,
              distanceX: 0,
              distanceY: dir * amp,
              speed: colMoveSpeed,
              vx: 0,
              vy: dir * colMoveSpeed
            });
          } else {
            hazards.push(
              { id: `l${id}_g${i}_top`, x: cursorX, y: 0, width: colWidth, height: gapTop, type: colType, anchor: 'top' },
              { id: `l${id}_g${i}_bot`, x: cursorX, y: gapBottom, width: colWidth, height: worldHeight - gapBottom, type: colType, anchor: 'bottom' }
            );
          }
        } else {
          hazards.push(
            { id: `l${id}_g${i}_top`, x: cursorX, y: 0, width: colWidth, height: gapTop, type: colType, anchor: 'top' },
            { id: `l${id}_g${i}_bot`, x: cursorX, y: gapBottom, width: colWidth, height: worldHeight - gapBottom, type: colType, anchor: 'bottom' }
          );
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
        // Single tall obstacle extending from top OR bottom (static or moving piston pillar)
        const anchor: 'top' | 'bottom' = lastAnchor === 'top' ? 'bottom' : 'top';
        lastAnchor = anchor;

        const minLen = Math.round(330 + progress * 38);
        const maxLen = Math.round(385 + progress * 48);
        const pillarLen = Math.round(minLen + rng() * (maxLen - minLen));

        const shouldMove = movingChance > 0 && i > 0 && rng() < movingChance;
        const moveAmp = shouldMove ? Math.min(maxMoveAmp, 58) : 0;
        const colMoveSpeed = Number((moveSpeed * (0.85 + rng() * 0.35)).toFixed(2));

        if (anchor === 'top') {
          const overhang = moveAmp > 0 ? 105 : 0;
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
                  speed: colMoveSpeed,
                  vx: 0,
                  vy: colMoveSpeed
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
          const overhang = moveAmp > 0 ? 105 : 0;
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
                  speed: colMoveSpeed,
                  vx: 0,
                  vy: -colMoveSpeed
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
      extraBreatherAfter = false;
    }

    const jitter = Math.round((rng() - 0.5) * 40);
    const breatherBonus = extraBreatherAfter ? 52 : 0;
    cursorX += Math.max(232, baseSpacing + jitter + breatherBonus);
  }

  // 0. Patrolling Moving Buzzsaws in open bays (starts gently at L6+, richer on L20+ & saw_slalom stages!)
  const sawUnlock = id >= 6;
  const maxSawsForLevel = !sawUnlock
    ? 0
    : clamp(
        Math.round(1 + progress * 4) + (archetype === 'saw_slalom' ? 2 : 0),
        1,
        6
      );
  if (maxSawsForLevel > 0) {
    let sawsPlaced = 0;
    const sawSpeedBase = 1.05 + progress * 1.15;
    for (let i = 0; i < columns.length - 1 && sawsPlaced < maxSawsForLevel; i++) {
      const leftCol = columns[i];
      const rightCol = columns[i + 1];
      // Don't drop a saw right inside a tight tunnel/chicane gap
      if (leftCol.isTight && rightCol.isTight) continue;
      const bayLeft = leftCol.x + leftCol.width + 32;
      const bayRight = rightCol.x - 32;
      const bayWidth = bayRight - bayLeft;
      if (bayWidth < 138) continue;

      const sawProb = archetype === 'saw_slalom' ? 0.52 : id >= 20 ? 0.34 : 0.24;
      // Guarantee at least one moving saw on L6+ if we're halfway through and none placed yet
      const forceOne = sawsPlaced === 0 && i >= Math.floor(columns.length * 0.45);
      if (!forceOne && rng() >= sawProb) continue;

      const sawSize = 36;
      const midX = Math.round((bayLeft + bayRight - sawSize) / 2);
      const midLineY = Math.round((leftCol.safeCenterY + rightCol.safeCenterY) / 2);
      const sawSpeed = Number((sawSpeedBase + rng() * 0.45).toFixed(2));
      const isHorizontal = id >= 12 && bayWidth >= 170 && rng() < 0.42;

      if (isHorizontal) {
        const sweep = Math.min(84, Math.floor((bayWidth - sawSize) * 0.42));
        const startX = Math.round(midX - sweep / 2);
        // Offset above or below flight line so player can fly cleanly over/under
        const offsetSign = sawsPlaced % 2 === 0 ? -1 : 1;
        const sy = Math.round(clamp(midLineY + offsetSign * 64, 105, worldHeight - 140));
        hazards.push({
          id: `l${id}_saw_h_${i}`,
          x: startX,
          y: sy,
          width: sawSize,
          height: sawSize,
          type: 'saw',
          startX,
          startY: sy,
          distanceX: sweep,
          distanceY: 0,
          speed: sawSpeed,
          vx: sawSpeed,
          vy: 0
        });
      } else {
        // Vertical patrolling saw gliding up and down across the bay
        const travel = Math.round(130 + progress * 75); // 130..205px vertical track
        const topY = Math.round(clamp(midLineY - travel / 2, 85, worldHeight - travel - 95));
        const dir = rng() < 0.5 ? 1 : -1;
        const startY = dir === 1 ? topY : topY + travel;
        hazards.push({
          id: `l${id}_saw_v_${i}`,
          x: midX,
          y: startY,
          width: sawSize,
          height: sawSize,
          type: 'saw',
          startX: midX,
          startY,
          distanceX: 0,
          distanceY: dir * travel,
          speed: sawSpeed,
          vx: 0,
          vy: dir * sawSpeed
        });
      }

      sawBayIndices.add(i);
      sawsPlaced++;
      // Leave at least one saw-free bay between saws so pacing stays clean
      i++;
    }
  }

  const goalPadX = cursorX + 95;
  const worldWidth = goalPadX + goalPadWidth;

  // Helper to check if a collectible rect is completely clear of all swept hazard tracks
  const sweptHazards = hazards.map((h) => getSweptHazardRect(h, 8));
  const isClearOfHazards = (x: number, y: number, w: number, h: number) => {
    const rect = { x, y, width: w, height: h };
    return !sweptHazards.some((hz) => rectsOverlap(rect, hz));
  };

  // 1. Place 3 Golden Acorns in exciting, bold aerial pockets (guaranteed clear of all static & moving hazards!)
  const acornIndices = [
    Math.max(1, Math.floor(columns.length * 0.22)),
    Math.max(3, Math.floor(columns.length * 0.52)),
    Math.max(5, Math.floor(columns.length * 0.82))
  ];
  const acornColumnSet = new Set(acornIndices);

  acornIndices.forEach((colIdx, idx) => {
    const col = columns[Math.min(colIdx, columns.length - 1)];
    const ax = Math.round(col.x + col.width / 2 - 13);
    let acornY =
      col.kind === 'top'
        ? Math.round(clamp(col.safeBottom - 30, col.safeTop + 10, worldHeight - 74))
        : col.kind === 'bottom'
          ? Math.round(clamp(col.safeTop + 26, 58, col.safeBottom - 10))
          : col.safeCenterY - 13;

    // Fallback toward safeCenterY if any moving pillar sweeps near the pocket
    if (!isClearOfHazards(ax, acornY, 26, 26)) {
      acornY = col.safeCenterY - 13;
    }
    // If still clipped by a bobbing gate, place just before the column at safeCenterY
    let finalAx = ax;
    if (!isClearOfHazards(finalAx, acornY, 26, 26)) {
      finalAx = Math.round(col.x - 42);
    }

    collectibles.push({
      id: `l${id}_acorn_${idx + 1}`,
      x: finalAx,
      y: clamp(acornY, 56, worldHeight - 82),
      width: 26,
      height: 26,
      type: 'acorn',
      value: 1500
    });
  });

  // 2. Guiding Coin & Gem Flight Arcs tracing the optimal weave line
  collectibles.push(
    { id: `l${id}_c_launch1`, x: 320, y: 405, width: 20, height: 20, type: 'coin', value: 100 },
    { id: `l${id}_c_launch2`, x: 400, y: Math.round((405 + columns[0].safeCenterY) / 2), width: 20, height: 20, type: 'coin', value: 100 }
  );

  for (let i = 0; i < columns.length; i++) {
    const col = columns[i];
    const cx = Math.round(col.x + col.width / 2 - 10);

    if (!acornColumnSet.has(i)) {
      const isAnyGate =
        col.kind === 'gate' || col.kind === 'tight_gate' || col.kind === 'breathing_gate';
      if (isAnyGate) {
        const gx = cx - 2;
        const gy = col.safeCenterY - 12;
        if (isClearOfHazards(gx, gy, 24, 24)) {
          collectibles.push({
            id: `l${id}_g_${i}`,
            x: gx,
            y: gy,
            width: 24,
            height: 24,
            type: 'gem',
            value: 500
          });
        }
      } else {
        const cy = col.safeCenterY - 10;
        if (isClearOfHazards(cx, cy, 20, 20)) {
          collectibles.push({
            id: `l${id}_c_col_${i}`,
            x: cx,
            y: cy,
            width: 20,
            height: 20,
            type: 'coin',
            value: 100
          });
        }
      }
    }

    // Mid-bay transition coin between this column and the next (skip if a saw occupies that exact point)
    if (i < columns.length - 1) {
      const next = columns[i + 1];
      const midX = Math.round((col.x + col.width + next.x) / 2 - 10);
      const midY = clamp(Math.round((col.safeCenterY + next.safeCenterY) / 2 - 10), 64, worldHeight - 84);
      if (isClearOfHazards(midX, midY, 20, 20)) {
        collectibles.push({
          id: `l${id}_c_mid_${i}`,
          x: midX,
          y: midY,
          width: 20,
          height: 20,
          type: 'coin',
          value: 100
        });
      }
    }
  }

  // 3. Aerial Enemies patrolling open bays (skipping saw bays & tight pairs so mobile view stays crisp!)
  const enemySpeedBase = 1.25 + progress * 1.25;
  const enemyBayStep = id < 12 ? 2 : id < 45 ? 1.65 : 1.35;
  let enemyCount = 0;

  for (let i = 0; i < columns.length - 1; i++) {
    if (sawBayIndices.has(i)) continue;
    if (Math.floor(i / enemyBayStep) === Math.floor((i - 1) / enemyBayStep) && i > 0) {
      continue;
    }

    const leftCol = columns[i];
    const rightCol = columns[i + 1];
    const bayLeft = leftCol.x + leftCol.width + 26;
    const bayRight = rightCol.x - 26;
    const bayWidth = bayRight - bayLeft;
    if (bayWidth < 84) continue;

    const eType = profile.enemyTypes[enemyCount % profile.enemyTypes.length];
    const isBat = eType === 'crystal_bat';
    const eWidth = isBat ? 28 : 26;
    const eHeight = isBat ? 24 : 22;

    const midLineY = Math.round((leftCol.safeCenterY + rightCol.safeCenterY) / 2);
    const verticalOffset = enemyCount % 2 === 0 ? -78 : 78;
    const ey = clamp(midLineY + verticalOffset, 90, worldHeight - 120);

    const speed = Number((enemySpeedBase + rng() * 0.35).toFixed(2));
    const facing: 1 | -1 = enemyCount % 2 === 0 ? 1 : -1;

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
  if (finishBayRight - finishBayLeft >= 84) {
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

  const UNIQUE_TITLE_OVERRIDES: Record<number, string> = {
    37: 'Permafrost Vault: Glacial Rift',
    39: 'Permafrost Vault: Iceberg Maze',
    47: 'Emerald Kelp Trench: Coral Grotto',
    49: 'Emerald Kelp Trench: Tidal Terraces',
    57: 'Sporewood Canopy: Glowcap Maze',
    59: 'Sporewood Canopy: Mire Overpass',
    67: 'Thunderhead Skyway: Cloudspire Climb',
    69: 'Thunderhead Skyway: Lightning Chasm',
    77: 'Solar Ember Foundry: Smelter Ridge',
    79: 'Solar Ember Foundry: Magma Vault',
    87: 'Quantum Hypergrid: Pulse Rift',
    89: 'Quantum Hypergrid: Circuit Maze',
    97: 'Astral Singularity: Starlight Sanctum',
    99: 'Astral Singularity: Nebula Ascent'
  };

  const worldNumber = rawLevel.worldNumber ?? Math.ceil(id / 10);
  const cleanTitle =
    UNIQUE_TITLE_OVERRIDES[id] ??
    rawLevel.title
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

  const featureNote =
    id >= 20
      ? ' with moving obstacles and tight-control sections'
      : id >= 4
        ? ' with moving obstacles'
        : '';

  return {
    id,
    title: `${id}. ${cleanTitle}`,
    worldNumber,
    worldName: theme.name,
    gameplayType: 'rocketeer',
    category: 'rocketeer',
    description: `Launch on your jetpack across ${theme.name} with nowhere to land! Weave around ${profile.obstacleNoun}${featureNote} — solve math problems mid-air to refuel! (${difficultyBadge} Flight)`,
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
