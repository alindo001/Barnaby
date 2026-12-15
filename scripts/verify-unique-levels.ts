import { createHash } from 'crypto';
import { ALL_100_LEVELS } from '../src/game/levels/index';
import { Hazard, LevelData } from '../src/types/game';

interface GateInfo {
  x: number;
  minGap: number;
  maxGap: number;
  moving: boolean;
  breathing: boolean;
}

interface LevelAudit {
  id: number;
  title: string;
  exactHash: string;
  silhouetteTokens: string[];
  columnCount: number;
  movingHazardCount: number;
  sawCount: number;
  tightPieceCount: number;
  tightRatio: number;
  minGateClearance: number;
  acornClearanceIssues: string[];
}

function getSweptHazardRect(h: Hazard, pad = 2) {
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

function analyzeLevel(level: LevelData): LevelAudit {
  // 1. Canonical exact structural fingerprint (ignores cosmetic IDs/titles)
  const canonicalPayload = {
    worldWidth: level.worldWidth,
    worldHeight: level.worldHeight,
    goal: level.goal,
    hazards: level.hazards.map((h) => ({
      x: h.x,
      y: h.y,
      w: h.width,
      h: h.height,
      type: h.type,
      anchor: h.anchor || null,
      dx: h.distanceX || 0,
      dy: h.distanceY || 0,
      speed: h.speed || 0
    })),
    enemies: level.enemies.map((e) => ({
      x: e.x,
      y: e.y,
      type: e.type,
      vx: e.vx,
      vy: e.vy
    })),
    collectibles: level.collectibles.map((c) => ({
      x: c.x,
      y: c.y,
      type: c.type
    }))
  };

  const exactHash = createHash('sha256').update(JSON.stringify(canonicalPayload)).digest('hex');

  // 2. Group pillar hazards by X column to analyze gates, spacing, movement, and silhouette
  const pillarHazards = level.hazards.filter((h) => h.type !== 'saw' && h.type !== 'spike' && h.type !== 'lava');
  const sawHazards = level.hazards.filter((h) => h.type === 'saw');
  const movingHazardCount = level.hazards.filter(
    (h) => !!h.speed && ((h.distanceX && h.distanceX !== 0) || (h.distanceY && h.distanceY !== 0))
  ).length;

  const colMap = new Map<number, Hazard[]>();
  for (const h of pillarHazards) {
    const bucket = Math.round(h.x / 4) * 4;
    const list = colMap.get(bucket) || [];
    list.push(h);
    colMap.set(bucket, list);
  }

  const sortedColXs = Array.from(colMap.keys()).sort((a, b) => a - b);
  const gates: GateInfo[] = [];
  const silhouetteTokens: string[] = [];
  let tightPieceCount = 0;

  let prevX: number | null = null;
  for (const cx of sortedColXs) {
    const group = colMap.get(cx)!;
    const spacing = prevX === null ? 0 : cx - prevX;
    const spacingBucket = prevX === null ? 'S' : spacing <= 215 ? 'T' : spacing <= 290 ? 'M' : 'W';
    prevX = cx;

    const top = group.find((h) => h.anchor === 'top');
    const bot = group.find((h) => h.anchor === 'bottom');

    if (top && bot) {
      const topEdge = top.y + top.height;
      const botEdge = bot.y;
      const topDy = top.distanceY || 0;
      const botDy = bot.distanceY || 0;
      const isMoving = !!(top.speed && (topDy !== 0 || botDy !== 0));
      const isBreathing = isMoving && Math.sign(topDy) !== Math.sign(botDy);

      // Compute minimum vertical clearance over full oscillation cycle
      let minGap = botEdge - topEdge;
      let maxGap = minGap;
      if (isBreathing) {
        const worstTopEdge = topEdge + Math.max(0, topDy);
        const worstBotEdge = botEdge + Math.min(0, botDy);
        minGap = worstBotEdge - worstTopEdge;
        maxGap = botEdge + Math.max(0, botDy) - (topEdge + Math.min(0, topDy));
      }

      gates.push({ x: cx, minGap, maxGap, moving: isMoving, breathing: isBreathing });

      const isTightGate = minGap <= 132 || isBreathing;
      if (isTightGate) {
        tightPieceCount++;
      }

      const centerBucket = Math.round(((topEdge + botEdge) / 2) / 50);
      const kindCode = isBreathing ? 'BG' : isTightGate ? 'TG' : isMoving ? 'MG' : 'G';
      silhouetteTokens.push(`${kindCode}:${centerBucket}:${spacingBucket}`);
    } else if (top) {
      const topEdge = top.y + top.height;
      const isMoving = !!(top.speed && top.distanceY);
      const lenBucket = Math.round(topEdge / 50);
      if (spacing > 0 && spacing <= 215) {
        tightPieceCount++;
      }
      silhouetteTokens.push(`${isMoving ? 'MT' : 'T'}:${lenBucket}:${spacingBucket}`);
    } else if (bot) {
      const isMoving = !!(bot.speed && bot.distanceY);
      const lenBucket = Math.round((level.worldHeight - bot.y) / 50);
      if (spacing > 0 && spacing <= 215) {
        tightPieceCount++;
      }
      silhouetteTokens.push(`${isMoving ? 'MB' : 'B'}:${lenBucket}:${spacingBucket}`);
    }
  }

  for (const saw of sawHazards) {
    const dir = saw.distanceX ? 'SH' : 'SV';
    const yBucket = Math.round(saw.y / 60);
    silhouetteTokens.push(`${dir}:${yBucket}`);
  }

  // 3. Check Golden Acorn clearance against all static & moving hazards
  const sweptHazards = level.hazards.map((h) => getSweptHazardRect(h, 2));
  const acornClearanceIssues: string[] = [];
  const acorns = level.collectibles.filter((c) => c.type === 'acorn');
  for (const acorn of acorns) {
    for (let hi = 0; hi < sweptHazards.length; hi++) {
      if (rectsOverlap(acorn, sweptHazards[hi])) {
        acornClearanceIssues.push(
          `Level ${level.id}: Acorn ${acorn.id} overlaps swept hazard ${level.hazards[hi].id}`
        );
      }
    }
  }

  const minGateClearance = gates.length > 0 ? Math.min(...gates.map((g) => g.minGap)) : 999;
  const columnCount = sortedColXs.length;
  const tightRatio = columnCount > 0 ? tightPieceCount / columnCount : 0;

  return {
    id: level.id,
    title: level.title,
    exactHash,
    silhouetteTokens,
    columnCount,
    movingHazardCount,
    sawCount: sawHazards.length,
    tightPieceCount,
    tightRatio,
    minGateClearance,
    acornClearanceIssues
  };
}

/**
 * Computes normalized positional + multiset similarity between two level silhouettes (0..1).
 */
function computePairSimilarity(a: string[], b: string[]): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;

  // Positional match ratio
  const minLen = Math.min(a.length, b.length);
  let posMatches = 0;
  for (let i = 0; i < minLen; i++) {
    if (a[i] === b[i]) posMatches++;
  }
  const posScore = posMatches / maxLen;

  // Bigram Jaccard similarity (captures repeated obstacle pattern runs)
  const bigramsA = new Set<string>();
  const bigramsB = new Set<string>();
  for (let i = 0; i < a.length - 1; i++) bigramsA.add(`${a[i]}->${a[i + 1]}`);
  for (let i = 0; i < b.length - 1; i++) bigramsB.add(`${b[i]}->${b[i + 1]}`);

  let intersection = 0;
  for (const bg of bigramsA) {
    if (bigramsB.has(bg)) intersection++;
  }
  const union = bigramsA.size + bigramsB.size - intersection;
  const bigramScore = union === 0 ? 0 : intersection / union;

  return Math.max(posScore, bigramScore);
}

function runVerification() {
  const levels = ALL_100_LEVELS;
  const errors: string[] = [];

  console.log(`\n=== Level Uniqueness & Design Verification (${levels.length} levels) ===\n`);

  // Check sequential IDs 1..100 and unique titles
  const seenIds = new Set<number>();
  const seenTitles = new Map<string, number>();
  for (const lvl of levels) {
    if (seenIds.has(lvl.id)) {
      errors.push(`Duplicate level ID: ${lvl.id}`);
    }
    seenIds.add(lvl.id);

    const normalizedTitle = lvl.title.replace(/^\d+\.\s*/, '').trim().toLowerCase();
    if (seenTitles.has(normalizedTitle)) {
      errors.push(
        `Duplicate title "${lvl.title}" (matches Level ${seenTitles.get(normalizedTitle)})`
      );
    } else {
      seenTitles.set(normalizedTitle, lvl.id);
    }
  }

  const audits = levels.map(analyzeLevel);

  // 1. Exact duplicate structural hash check
  const hashMap = new Map<string, number[]>();
  for (const a of audits) {
    const existing = hashMap.get(a.exactHash) || [];
    existing.push(a.id);
    hashMap.set(a.exactHash, existing);
  }
  for (const [hash, ids] of hashMap.entries()) {
    if (ids.length > 1) {
      errors.push(`EXACT DUPLICATE LAYOUT detected across levels: ${ids.join(', ')} (hash ${hash.slice(0, 10)})`);
    }
  }

  // 2. Exact silhouette sequence check + pairwise near-duplicate check across all pairs
  const silhouetteMap = new Map<string, number[]>();
  for (const a of audits) {
    const key = a.silhouetteTokens.join('|');
    const existing = silhouetteMap.get(key) || [];
    existing.push(a.id);
    silhouetteMap.set(key, existing);
  }
  for (const [, ids] of silhouetteMap.entries()) {
    if (ids.length > 1) {
      errors.push(`IDENTICAL OBSTACLE SILHOUETTE across levels: ${ids.join(', ')}`);
    }
  }

  let maxSim = 0;
  let maxSimPair: [number, number] = [0, 0];
  const SIMILARITY_THRESHOLD = 0.65;

  for (let i = 0; i < audits.length; i++) {
    for (let j = i + 1; j < audits.length; j++) {
      const sim = computePairSimilarity(audits[i].silhouetteTokens, audits[j].silhouetteTokens);
      if (sim > maxSim) {
        maxSim = sim;
        maxSimPair = [audits[i].id, audits[j].id];
      }
      if (sim >= SIMILARITY_THRESHOLD) {
        errors.push(
          `Near-duplicate layout (${(sim * 100).toFixed(1)}% similar) between Level ${audits[i].id} and Level ${audits[j].id}`
        );
      }
    }
  }

  // 3. Moving obstacles, Level 20+ peppered tighter-control obstacles, passability & acorn clearance
  let levelsWithMoving = 0;
  let levelsWithSaws = 0;
  let totalMovingHazards = 0;
  let totalSaws = 0;
  let l20PlusTightCount = 0;
  let maxTightRatioL20Plus = 0;
  let globalMinGate = 999;

  for (const a of audits) {
    if (a.movingHazardCount > 0) levelsWithMoving++;
    if (a.sawCount > 0) levelsWithSaws++;
    totalMovingHazards += a.movingHazardCount;
    totalSaws += a.sawCount;
    if (a.minGateClearance < globalMinGate) globalMinGate = a.minGateClearance;

    if (a.minGateClearance < 96) {
      errors.push(`Level ${a.id} has an impassably narrow gate (${a.minGateClearance}px < 96px minimum)`);
    }

    if (a.id < 20 && a.id >= 3 && a.tightPieceCount > 0) {
      errors.push(`Level ${a.id} has tighter-control obstacles before Level 20 (${a.tightPieceCount})`);
    }

    if (a.id >= 20) {
      if (a.tightPieceCount === 0) {
        errors.push(`Level ${a.id} (20+) has 0 tighter-control obstacles`);
      } else {
        l20PlusTightCount++;
      }
      if (a.tightRatio > maxTightRatioL20Plus) {
        maxTightRatioL20Plus = a.tightRatio;
      }
      if (a.tightRatio > 0.45) {
        errors.push(
          `Level ${a.id} has too many tight obstacles (${(a.tightRatio * 100).toFixed(0)}% > 45% — should be peppered, not everywhere)`
        );
      }
    }

    errors.push(...a.acornClearanceIssues);
  }

  console.log(`Total Levels Checked        : ${levels.length}`);
  console.log(`Unique Exact Layouts        : ${hashMap.size} / ${levels.length}`);
  console.log(`Unique Obstacle Silhouettes : ${silhouetteMap.size} / ${levels.length}`);
  console.log(
    `Max Pairwise Similarity     : ${(maxSim * 100).toFixed(1)}% (Level ${maxSimPair[0]} vs Level ${maxSimPair[1]}, threshold < ${SIMILARITY_THRESHOLD * 100}%)`
  );
  console.log(`Levels w/ Moving Obstacles  : ${levelsWithMoving} / ${levels.length} (${totalMovingHazards} total moving hazards)`);
  console.log(`Levels w/ Patrolling Saws   : ${levelsWithSaws} / ${levels.length} (${totalSaws} total moving saws)`);
  console.log(`Levels 20–100 w/ Tight Obst : ${l20PlusTightCount} / 81 (max density ${(maxTightRatioL20Plus * 100).toFixed(1)}% of columns)`);
  console.log(`Minimum Gate Clearance      : ${globalMinGate}px (player height: 32px)`);

  if (errors.length > 0) {
    console.error(`\nFAILED with ${errors.length} issue(s):`);
    for (const err of errors.slice(0, 25)) {
      console.error(`  - ${err}`);
    }
    if (errors.length > 25) {
      console.error(`  ... and ${errors.length - 25} more.`);
    }
    process.exit(1);
  }

  console.log(`\nPASS: All ${levels.length} levels are 100% unique, passable, and verified!\n`);
}

runVerification();
