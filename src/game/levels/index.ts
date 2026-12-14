import { LevelData } from '../../types/game';
import { WORLD_1_LEVELS } from './world1';
import { WORLD_2_LEVELS } from './world2';
import { WORLD_3_LEVELS } from './world3';
import { WORLD_4_LEVELS } from './world4';
import { WORLD_5_LEVELS } from './world5';
import { WORLD_6_LEVELS } from './world6';
import { WORLD_7_LEVELS } from './world7';
import { WORLD_8_LEVELS } from './world8';
import { WORLD_9_LEVELS } from './world9';
import { WORLD_10_LEVELS } from './world10';
import { buildMathJetpackLevel } from '../mathJetpackBuilder';

const RAW_100_LEVELS: LevelData[] = [
  ...WORLD_1_LEVELS,
  ...WORLD_2_LEVELS,
  ...WORLD_3_LEVELS,
  ...WORLD_4_LEVELS,
  ...WORLD_5_LEVELS,
  ...WORLD_6_LEVELS,
  ...WORLD_7_LEVELS,
  ...WORLD_8_LEVELS,
  ...WORLD_9_LEVELS,
  ...WORLD_10_LEVELS,
];

export const ALL_100_LEVELS: LevelData[] = RAW_100_LEVELS.map(buildMathJetpackLevel);
