// Neon Serpent tuning: board geometry, pacing, scoring and the neon palette.
// One file holds every number the rest of the game reads, so balancing is one edit.

export const COLS = 26;
export const ROWS = 18;
export const CELL = 30;
export const BOARD_W = COLS * CELL;
export const BOARD_H = ROWS * CELL;

// Pacing: the snake steps faster every level, down to a floor.
export const BASE_INTERVAL_MS = 150;
export const MIN_INTERVAL_MS = 62;
export const SPEED_STEP_MS = 9;
export const FOODS_PER_LEVEL = 5;
export const START_LIVES = 3;

// Scoring: a plain orb pays 10 times the combo; a golden orb pays 50 times the level
// and restores one lost life (never above the starting lives).
export const ORB_POINTS = 10;
export const GOLDEN_POINTS = 50;
export const MAX_COMBO = 5;
export const COMBO_WINDOW_MS = 4000;
export const GOLDEN_EVERY_FOOD = 5;
export const GOLDEN_TTL_MS = 6000;

export const BEST_KEY = 'neon-serpent-best';

export const COLORS = {
  bg: '#05070f',
  board: '#0a0e1e',
  grid: 'rgba(56, 189, 248, 0.07)',
  wall: '#1b2547',
  wallEdge: '#38bdf8',
  snakeHead: '#a3e635',
  snakeBody: '#4ade80',
  snakeBelly: '#166534',
  orb: '#f472b6',
  orbCore: '#fdf2f8',
  golden: '#facc15',
  goldenCore: '#fffbeb',
  obstacle: '#7c3aed',
  obstacleEdge: '#c4b5fd',
  text: '#e2f3ff',
  dim: '#7d8db3',
  danger: '#fb7185',
};
