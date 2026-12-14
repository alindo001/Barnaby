import {
  LevelDifficultySetting,
  MathChallengeData,
  MathOperation,
  MathProgressionMode,
  MathScoreBreakdown,
  MathSettings
} from '../types/game';

const STORAGE_KEY = 'platformer_math_settings_v3';

export const MAX_PROGRESSION_STEP = 7;

export const DEFAULT_MATH_SETTINGS: MathSettings = {
  levelDifficulty: 'normal',
  progressionMode: 'flashcard', // Default: maintain steady difficulty for flashcarding
  difficulty: 'easy',
  timerMode: 'unlimited',
  timeLimitSeconds: 10,
  operations: ['addition'],
  answerFormat: 'multiple_choice'
};

export const LEVEL_DIFFICULTY_META: Record<
  LevelDifficultySetting,
  {
    label: string;
    sub: string;
    fuelMultiplier: number;
    enemySpeedMultiplier: number;
  }
> = {
  easy: {
    label: 'Easy',
    sub: 'Slower fuel & foes',
    fuelMultiplier: 0.76,
    enemySpeedMultiplier: 0.72
  },
  normal: {
    label: 'Normal',
    sub: 'Balanced flight',
    fuelMultiplier: 1.0,
    enemySpeedMultiplier: 1.0
  },
  hard: {
    label: 'Hard',
    sub: 'Fast fuel & foes',
    fuelMultiplier: 1.32,
    enemySpeedMultiplier: 1.28
  }
};

export const ALL_MATH_OPERATIONS: MathOperation[] = [
  'addition',
  'subtraction',
  'multiplication',
  'division'
];

export const MATH_OPERATION_META: Record<
  MathOperation,
  { label: string; shortLabel: string; symbol: '+' | '−' | '×' | '÷'; scoreMultiplier: number }
> = {
  addition: { label: 'Addition', shortLabel: 'Add', symbol: '+', scoreMultiplier: 1.0 },
  subtraction: { label: 'Subtraction', shortLabel: 'Sub', symbol: '−', scoreMultiplier: 1.15 },
  multiplication: { label: 'Multiplication', shortLabel: 'Mult', symbol: '×', scoreMultiplier: 1.35 },
  division: { label: 'Division', shortLabel: 'Div', symbol: '÷', scoreMultiplier: 1.5 }
};

export function loadMathSettings(): MathSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_MATH_SETTINGS, operations: [...DEFAULT_MATH_SETTINGS.operations] };
    const parsed = JSON.parse(raw);

    const validLevelDiffs = ['easy', 'normal', 'hard'] as const;
    const levelDifficulty = validLevelDiffs.includes(parsed.levelDifficulty)
      ? parsed.levelDifficulty
      : DEFAULT_MATH_SETTINGS.levelDifficulty;

    const progressionMode: MathProgressionMode =
      parsed.progressionMode === 'progressive' || parsed.progressionMode === 'flashcard'
        ? parsed.progressionMode
        : DEFAULT_MATH_SETTINGS.progressionMode;

    const validDiffs = ['auto', 'easy', 'medium', 'hard'] as const;
    const difficulty = validDiffs.includes(parsed.difficulty)
      ? parsed.difficulty
      : DEFAULT_MATH_SETTINGS.difficulty;

    const timerMode =
      parsed.timerMode === 'timed' || parsed.timerMode === 'unlimited'
        ? parsed.timerMode
        : DEFAULT_MATH_SETTINGS.timerMode;

    const rawSeconds = Number(parsed.timeLimitSeconds);
    const timeLimitSeconds =
      Number.isFinite(rawSeconds) && rawSeconds >= 3 && rawSeconds <= 60
        ? Math.round(rawSeconds)
        : DEFAULT_MATH_SETTINGS.timeLimitSeconds;

    const validOps: MathOperation[] = Array.isArray(parsed.operations)
      ? parsed.operations.filter((op: unknown): op is MathOperation =>
          ALL_MATH_OPERATIONS.includes(op as MathOperation)
        )
      : [];
    const operations: MathOperation[] =
      validOps.length > 0 ? Array.from(new Set(validOps)) : [...DEFAULT_MATH_SETTINGS.operations];

    const answerFormat =
      parsed.answerFormat === 'multiple_choice' || parsed.answerFormat === 'typed_only'
        ? parsed.answerFormat
        : DEFAULT_MATH_SETTINGS.answerFormat;

    return {
      levelDifficulty,
      progressionMode,
      difficulty,
      timerMode,
      timeLimitSeconds,
      operations,
      answerFormat
    };
  } catch {
    return { ...DEFAULT_MATH_SETTINGS, operations: [...DEFAULT_MATH_SETTINGS.operations] };
  }
}

export function saveMathSettings(settings: MathSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota/privacy mode failures
  }
}

export function getMathQuestionKey(challenge: Pick<MathChallengeData, 'operation' | 'operandA' | 'operandB'>): string {
  if (challenge.operation === 'addition' || challenge.operation === 'multiplication') {
    const lo = Math.min(challenge.operandA, challenge.operandB);
    const hi = Math.max(challenge.operandA, challenge.operandB);
    return `${challenge.operation}:${lo}:${hi}`;
  }
  return `${challenge.operation}:${challenge.operandA}:${challenge.operandB}`;
}

/**
 * Computes points earned for solving a math problem based on:
 * - Arithmetic operation (+ 1.0x, - 1.15x, × 1.35x, ÷ 1.5x)
 * - Problem difficulty & mental-math complexity tier (harder problems = more points)
 * - Answer format (Type Only earns +25% over Multiple Choice)
 * - Solve speed (faster answers earn up to +100% speed bonus)
 * - Consecutive refuel streak
 */
export function calculateMathScore(
  challenge: MathChallengeData,
  elapsedMs: number,
  nextStreak: number
): MathScoreBreakdown {
  const safeElapsedMs = Math.max(250, Number.isFinite(elapsedMs) ? elapsedMs : 4500);
  const elapsedSeconds = Number((safeElapsedMs / 1000).toFixed(1));

  const tier = Math.max(1, Math.min(MAX_PROGRESSION_STEP, challenge.complexityTier || 2));
  const tierBaseTable = [0, 100, 140, 185, 235, 290, 350, 420];
  const tierBase = tierBaseTable[tier] ?? 185;

  // Fine-grained operand complexity bonus so e.g. 8+9 earns more than 1+2 within the same tier
  let operandComplexity = 0;
  if (challenge.operation === 'addition') {
    operandComplexity = Math.min(45, Math.round((challenge.operandA + challenge.operandB) * 0.45));
  } else if (challenge.operation === 'subtraction') {
    operandComplexity = Math.min(45, Math.round((challenge.operandA + challenge.operandB) * 0.42));
  } else if (challenge.operation === 'multiplication') {
    operandComplexity = Math.min(50, Math.round((challenge.operandA + challenge.operandB) * 1.9));
  } else {
    operandComplexity = Math.min(50, Math.round((challenge.operandB + challenge.answer) * 2.0));
  }

  const operationMultiplier = MATH_OPERATION_META[challenge.operation]?.scoreMultiplier ?? 1.0;
  const formatMultiplier = challenge.answerFormat === 'typed_only' ? 1.25 : 1.0;

  const basePoints = Math.round((tierBase + operandComplexity) * operationMultiplier * formatMultiplier);

  // Smooth speed bonus curve: faster solves earn significantly more points (up to +100%)
  let speedFactor = 0;
  let speedLabel = 'Solved';
  if (elapsedSeconds <= 1.5) {
    speedFactor = 1.0;
    speedLabel = 'Lightning';
  } else if (elapsedSeconds <= 3.0) {
    speedFactor = 0.7 + ((3.0 - elapsedSeconds) / 1.5) * 0.3;
    speedLabel = 'Fast';
  } else if (elapsedSeconds <= 5.5) {
    speedFactor = 0.35 + ((5.5 - elapsedSeconds) / 2.5) * 0.35;
    speedLabel = 'Quick';
  } else if (elapsedSeconds <= 9.0) {
    speedFactor = 0.1 + ((9.0 - elapsedSeconds) / 3.5) * 0.25;
    speedLabel = 'Steady';
  } else {
    speedFactor = 0;
    speedLabel = 'Thoughtful';
  }

  const speedBonus = Math.round(basePoints * speedFactor);
  const streakBonus = Math.min(Math.max(0, nextStreak), 8) * 30;
  const totalPoints = basePoints + speedBonus + streakBonus;

  return {
    totalPoints,
    basePoints,
    speedBonus,
    streakBonus,
    operationMultiplier,
    formatMultiplier,
    elapsedSeconds,
    speedLabel
  };
}

/**
 * Generates an educational mental-math problem across enabled operations.
 * - Flashcard Mode (default): holds steady at the selected difficulty tier so learners can drill facts consistently.
 * - Progressive Mode: starts gently (e.g., 1+1 -> 1+7) and ramps up cleanly step-by-step while always staying doable in one's head.
 */
export function generateMathChallenge(
  levelDefaultDifficulty: 'easy' | 'medium' | 'hard' = 'easy',
  attemptNumber: number = 1,
  settings: MathSettings = DEFAULT_MATH_SETTINGS,
  previousQuestionKey?: string,
  progressionStep: number = 1
): MathChallengeData {
  const progressionMode: MathProgressionMode = settings.progressionMode || 'flashcard';
  const clampedStep = Math.max(1, Math.min(MAX_PROGRESSION_STEP, progressionStep));

  // Determine the mental-math complexity tier (1..7)
  let complexityTier: number;
  let effectiveDifficulty: 'easy' | 'medium' | 'hard';

  if (progressionMode === 'progressive') {
    complexityTier = clampedStep;
    effectiveDifficulty = clampedStep <= 2 ? 'easy' : clampedStep <= 5 ? 'medium' : 'hard';
  } else {
    // Flashcard Mode: strictly maintains steady difficulty (never drifts upward unexpectedly)
    effectiveDifficulty =
      settings.difficulty === 'auto' ? levelDefaultDifficulty : settings.difficulty;
    complexityTier =
      effectiveDifficulty === 'easy' ? 2 : effectiveDifficulty === 'medium' ? 4 : 6;
  }

  const activeOps: MathOperation[] =
    settings.operations && settings.operations.length > 0
      ? settings.operations
      : ['addition'];

  let operation: MathOperation = activeOps[randInt(0, activeOps.length - 1)];
  let operandA = 1;
  let operandB = 1;
  let answer = 2;

  // Retry up to 14 times to avoid back-to-back identical problems
  for (let i = 0; i < 14; i++) {
    operation = activeOps[randInt(0, activeOps.length - 1)];
    const generated = generateMentalMathOperands(operation, complexityTier, progressionMode === 'progressive' && clampedStep === 1 && attemptNumber === 1);
    operandA = generated.operandA;
    operandB = generated.operandB;
    answer = generated.answer;

    const key = getMathQuestionKey({ operation, operandA, operandB });
    if (key !== previousQuestionKey) {
      break;
    }
  }

  const choices = buildSmartChoices(operation, operandA, operandB, answer);

  return {
    id: `math_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    operation,
    operatorSymbol: MATH_OPERATION_META[operation].symbol,
    operandA,
    operandB,
    answer,
    choices,
    difficulty: effectiveDifficulty,
    progressionMode,
    progressionStep: clampedStep,
    complexityTier,
    attemptNumber,
    timeLimitSeconds: settings.timerMode === 'timed' ? settings.timeLimitSeconds : null,
    answerFormat: settings.answerFormat
  };
}

/**
 * Generates strictly mental-math-friendly operands across 7 carefully tuned tiers.
 * Even Tier 7 stays crisp and solvable in your head (no 352 + 271).
 */
function generateMentalMathOperands(
  operation: MathOperation,
  tier: number,
  isVeryFirstWarmup: boolean
): { operandA: number; operandB: number; answer: number } {
  if (operation === 'addition') {
    if (tier <= 1) {
      // Gentle start: 1+1, 1+2, 2+2, 1+3, 2+3
      if (isVeryFirstWarmup) {
        const b = randInt(1, 2);
        return { operandA: 1, operandB: b, answer: 1 + b };
      }
      const a = randInt(1, 3);
      const b = randInt(1, 3);
      return { operandA: a, operandB: b, answer: a + b };
    }
    if (tier === 2) {
      // Single-digit facts (e.g., 1+7, 4+5, 6+8) — ideal for flashcard Easy & Progressive Step 2
      const a = randInt(1, 9);
      const b = randInt(2, 9);
      return { operandA: a, operandB: b, answer: a + b };
    }
    if (tier === 3) {
      // Bridging teens cleanly (e.g., 8+7, 12+6, 9+9)
      const a = randInt(6, 15);
      const b = randInt(4, 12);
      return { operandA: a, operandB: b, answer: a + b };
    }
    if (tier === 4) {
      // Friendly mental teens & twenties (e.g., 18+7, 24+13) — Flashcard Medium
      const a = randInt(12, 32);
      const b = randInt(6, 18);
      return { operandA: a, operandB: b, answer: a + b };
    }
    if (tier === 5) {
      // Snappy two-digit mental addition (e.g., 27+16, 42+19)
      const a = randInt(18, 48);
      const b = randInt(11, 26);
      return { operandA: a, operandB: b, answer: a + b };
    }
    if (tier === 6) {
      // Crisp two-digit mental math under 100 (e.g., 46+27, 58+24) — Flashcard Hard
      const a = randInt(25, 64);
      const b = randInt(14, 34);
      return { operandA: a, operandB: b, answer: a + b };
    }
    // Tier 7: Challenging yet cleanly doable in one's head (never 3-digit)
    const a = randInt(34, 74);
    const b = randInt(18, 38);
    return { operandA: a, operandB: b, answer: a + b };
  }

  if (operation === 'subtraction') {
    if (tier <= 1) {
      const b = randInt(1, 3);
      const answer = randInt(1, 4);
      return { operandA: b + answer, operandB: b, answer };
    }
    if (tier === 2) {
      const b = randInt(1, 8);
      const answer = randInt(1, 9);
      return { operandA: b + answer, operandB: b, answer };
    }
    if (tier === 3) {
      const b = randInt(4, 10);
      const answer = randInt(4, 14);
      return { operandA: b + answer, operandB: b, answer };
    }
    if (tier === 4) {
      const b = randInt(6, 18);
      const answer = randInt(8, 26);
      return { operandA: b + answer, operandB: b, answer };
    }
    if (tier === 5) {
      const b = randInt(11, 25);
      const answer = randInt(12, 36);
      return { operandA: b + answer, operandB: b, answer };
    }
    if (tier === 6) {
      const b = randInt(15, 36);
      const answer = randInt(16, 48);
      return { operandA: b + answer, operandB: b, answer };
    }
    const b = randInt(18, 42);
    const answer = randInt(22, 54);
    return { operandA: b + answer, operandB: b, answer };
  }

  if (operation === 'division') {
    if (tier <= 1) {
      const divisor = randInt(1, 3);
      const quotient = randInt(1, 4);
      return { operandA: divisor * quotient, operandB: divisor, answer: quotient };
    }
    if (tier === 2) {
      const divisor = randInt(2, 6);
      const quotient = randInt(2, 7);
      return { operandA: divisor * quotient, operandB: divisor, answer: quotient };
    }
    if (tier === 3) {
      const divisor = randInt(2, 8);
      const quotient = randInt(3, 9);
      return { operandA: divisor * quotient, operandB: divisor, answer: quotient };
    }
    if (tier === 4) {
      const divisor = randInt(3, 10);
      const quotient = randInt(4, 11);
      return { operandA: divisor * quotient, operandB: divisor, answer: quotient };
    }
    if (tier === 5) {
      const divisor = randInt(4, 12);
      const quotient = randInt(5, 12);
      return { operandA: divisor * quotient, operandB: divisor, answer: quotient };
    }
    if (tier === 6) {
      const divisor = randInt(5, 12);
      const quotient = randInt(6, 14);
      return { operandA: divisor * quotient, operandB: divisor, answer: quotient };
    }
    const divisor = randInt(6, 12);
    const quotient = randInt(7, 15);
    return { operandA: divisor * quotient, operandB: divisor, answer: quotient };
  }

  // Multiplication (strictly clean mental-math tables)
  if (tier <= 1) {
    const a = randInt(1, 3);
    const b = randInt(1, 4);
    return { operandA: a, operandB: b, answer: a * b };
  }
  if (tier === 2) {
    const a = randInt(2, 6);
    const b = randInt(2, 7);
    return { operandA: a, operandB: b, answer: a * b };
  }
  if (tier === 3) {
    const a = randInt(3, 9);
    const b = randInt(3, 9);
    return { operandA: a, operandB: b, answer: a * b };
  }
  if (tier === 4) {
    const a = randInt(4, 10);
    const b = randInt(4, 11);
    return { operandA: a, operandB: b, answer: a * b };
  }
  if (tier === 5) {
    const a = randInt(5, 12);
    const b = randInt(5, 12);
    return { operandA: a, operandB: b, answer: a * b };
  }
  if (tier === 6) {
    const a = randInt(6, 12);
    const b = randInt(7, 13);
    return { operandA: a, operandB: b, answer: a * b };
  }
  const a = randInt(7, 12);
  const b = randInt(8, 15);
  return { operandA: a, operandB: b, answer: a * b };
}

function buildSmartChoices(
  operation: MathOperation,
  a: number,
  b: number,
  answer: number
): number[] {
  const candidates = new Set<number>();
  let potentialDistractors: number[] = [];

  if (operation === 'multiplication') {
    potentialDistractors = [
      a * (b + 1),
      a * (b - 1),
      (a + 1) * b,
      (a - 1) * b,
      answer + 2,
      answer - 2,
      answer + 10,
      answer - 10,
      answer + 1,
      answer - 1,
      a + b
    ];
  } else if (operation === 'division') {
    potentialDistractors = [
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      answer + 3,
      answer - 3,
      b,
      answer + b
    ];
  } else if (operation === 'addition') {
    potentialDistractors = [
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      answer + 10,
      answer - 10,
      answer + 3,
      answer - 3,
      Math.abs(a - b)
    ];
  } else {
    potentialDistractors = [
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      answer + 10,
      answer - 10,
      answer + 3,
      answer - 3,
      a + b
    ];
  }

  for (let i = potentialDistractors.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [potentialDistractors[i], potentialDistractors[j]] = [potentialDistractors[j], potentialDistractors[i]];
  }

  for (const val of potentialDistractors) {
    if (val > 0 && val !== answer && candidates.size < 3) {
      candidates.add(val);
    }
  }

  let offset = 1;
  while (candidates.size < 3) {
    const up = answer + offset;
    if (up > 0 && up !== answer && !candidates.has(up)) {
      candidates.add(up);
    }
    if (candidates.size < 3) {
      const down = answer - offset;
      if (down > 0 && down !== answer && !candidates.has(down)) {
        candidates.add(down);
      }
    }
    offset++;
  }

  const allChoices = [answer, ...Array.from(candidates)];
  for (let i = allChoices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allChoices[i], allChoices[j]] = [allChoices[j], allChoices[i]];
  }
  return allChoices;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
