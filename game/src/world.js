// The world: everything that changes while playing — snake, orbs, golden orb,
// obstacles, score, combo, level, lives and particles. update() advances the world
// in real milliseconds and returns the events the loop should sound or announce.

import {
  BASE_INTERVAL_MS,
  COLS,
  COMBO_WINDOW_MS,
  FOODS_PER_LEVEL,
  GOLDEN_EVERY_FOOD,
  GOLDEN_POINTS,
  GOLDEN_TTL_MS,
  MAX_COMBO,
  MIN_INTERVAL_MS,
  ORB_POINTS,
  ROWS,
  SPEED_STEP_MS,
  START_LIVES,
} from './config.js';
import { pickCell } from './random.js';
import { createSnake, queueDirection, selfCollision, snakeHead, snakeOccupies, stepSnake } from './snake.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function levelInterval(level) {
  return Math.max(MIN_INTERVAL_MS, BASE_INTERVAL_MS - (level - 1) * SPEED_STEP_MS);
}

export function createWorld(random) {
  return {
    random,
    screen: SCREEN_TITLE,
    snake: createSnake(6, Math.floor(ROWS / 2), 4),
    food: null,
    golden: null,
    goldenAt: 0,
    obstacles: [],
    score: 0,
    combo: 1,
    comboLeftMs: 0,
    foodsEaten: 0,
    level: 1,
    lives: START_LIVES,
    particles: [],
    accumulatorMs: 0,
    banner: null,
    bannerUntilMs: 0,
    nowMs: 0,
    shakeMs: 0,
    deaths: 0,
  };
}

function blockedCell(world, x, y) {
  if (snakeOccupies(world.snake, x, y, false)) return true;
  if (world.food && world.food.x === x && world.food.y === y) return true;
  for (const o of world.obstacles) if (o.x === x && o.y === y) return true;
  return false;
}

function spawnFood(world) {
  world.food = pickCell(world.random, COLS, ROWS, (x, y) => blockedCell(world, x, y));
}

function spawnGolden(world, nowMs) {
  const cell = pickCell(world.random, COLS, ROWS, (x, y) => blockedCell(world, x, y));
  if (!cell) return;
  world.golden = cell;
  world.goldenAt = nowMs;
}

function addObstacles(world, count) {
  for (let i = 0; i < count; i += 1) {
    // Keep the middle rows clear near the spawn so a new level never starts doomed.
    const cell = pickCell(world.random, COLS, ROWS, (x, y) => {
      if (x < 9 && Math.abs(y - Math.floor(ROWS / 2)) <= 2) return true;
      return blockedCell(world, x, y);
    });
    if (cell) world.obstacles.push(cell);
  }
}

function burst(world, x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    const angle = world.random() * Math.PI * 2;
    const speed = 0.06 + world.random() * 0.22;
    world.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      lifeMs: 350 + world.random() * 350,
      ageMs: 0,
      color,
      size: 2 + world.random() * 3,
    });
  }
}

function startLevel(world, nowMs) {
  world.banner = `LEVEL ${world.level}`;
  world.bannerUntilMs = nowMs + 1400;
}

export function startGame(world, nowMs) {
  world.snake = createSnake(6, Math.floor(ROWS / 2), 4);
  world.obstacles = [];
  world.score = 0;
  world.combo = 1;
  world.comboLeftMs = 0;
  world.foodsEaten = 0;
  world.level = 1;
  world.lives = START_LIVES;
  world.particles = [];
  world.golden = null;
  world.accumulatorMs = 0;
  world.deaths = 0;
  world.shakeMs = 0;
  spawnFood(world);
  world.screen = SCREEN_PLAY;
  startLevel(world, nowMs);
}

function die(world, nowMs, events) {
  const head = snakeHead(world.snake);
  burst(world, head.x, head.y, '#fb7185', 26);
  world.lives -= 1;
  world.deaths += 1;
  world.shakeMs = 260;
  world.combo = 1;
  world.comboLeftMs = 0;
  if (world.lives <= 0) {
    world.screen = SCREEN_OVER;
    events.push('over');
    return;
  }
  events.push('die');
  // Respawn short, in the clear, with a fresh start.
  world.snake = createSnake(6, Math.floor(ROWS / 2), 3);
  world.accumulatorMs = 0;
  world.banner = 'WATCH OUT!';
  world.bannerUntilMs = nowMs + 1100;
}

function eatOrb(world, nowMs, events) {
  const gained = ORB_POINTS * world.combo;
  world.score += gained;
  world.foodsEaten += 1;
  world.snake.growBy += 1;
  burst(world, world.food.x, world.food.y, '#f472b6', 14);
  if (world.comboLeftMs > 0 && world.combo < MAX_COMBO) world.combo += 1;
  world.comboLeftMs = COMBO_WINDOW_MS;
  events.push('eat');
  if (world.foodsEaten % GOLDEN_EVERY_FOOD === 0) spawnGolden(world, nowMs);
  spawnFood(world);
  const nextLevel = Math.floor(world.foodsEaten / FOODS_PER_LEVEL) + 1;
  if (nextLevel > world.level) {
    world.level = nextLevel;
    addObstacles(world, 2);
    events.push('level');
    startLevel(world, nowMs);
  }
}

function eatGolden(world, nowMs, events) {
  const gained = GOLDEN_POINTS * world.level;
  world.score += gained;
  world.snake.growBy += 2;
  burst(world, world.golden.x, world.golden.y, '#facc15', 22);
  world.golden = null;
  // A golden orb is a second chance as well as points: it restores a lost life.
  if (world.lives < START_LIVES) {
    world.lives += 1;
    world.banner = 'GOLDEN  +1 LIFE';
    world.bannerUntilMs = nowMs + 1400;
  }
  events.push('golden');
}

export function updateWorld(world, dtMs, nowMs) {
  world.nowMs = nowMs;
  const events = [];
  if (world.shakeMs > 0) world.shakeMs = Math.max(0, world.shakeMs - dtMs);
  for (const p of world.particles) {
    p.ageMs += dtMs;
    p.x += p.vx * dtMs;
    p.y += p.vy * dtMs;
  }
  world.particles = world.particles.filter((p) => p.ageMs < p.lifeMs);
  if (world.comboLeftMs > 0) {
    world.comboLeftMs -= dtMs;
    if (world.comboLeftMs <= 0) world.combo = 1;
  }
  if (world.golden && nowMs - world.goldenAt > GOLDEN_TTL_MS) world.golden = null;
  if (world.screen !== SCREEN_PLAY) return events;

  world.accumulatorMs += dtMs;
  const interval = levelInterval(world.level);
  while (world.accumulatorMs >= interval) {
    world.accumulatorMs -= interval;
    const head = stepSnake(world.snake);
    if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS) {
      die(world, nowMs, events);
      break;
    }
    if (selfCollision(world.snake)) {
      die(world, nowMs, events);
      break;
    }
    for (const o of world.obstacles) {
      if (o.x === head.x && o.y === head.y) {
        die(world, nowMs, events);
        break;
      }
    }
    if (world.screen !== SCREEN_PLAY) break;
    if (world.food && head.x === world.food.x && head.y === world.food.y) {
      eatOrb(world, nowMs, events);
    }
    if (world.golden && head.x === world.golden.x && head.y === world.golden.y) {
      eatGolden(world, nowMs, events);
    }
  }
  return events;
}

export function steer(world, dx, dy) {
  if (world.screen === SCREEN_PLAY) queueDirection(world.snake, dx, dy);
}
