// Staged scenes for screenshots: deterministic tableaus of the real game, painted by
// the real renderer. ?shot=start|play|end with &seed=N stages one, paints it twice
// and sets window.__shotReady. The live game never uses these.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { createSnake } from './snake.js';

export function stageShot(name, world, nowMs) {
  if (name === 'start') {
    world.screen = SCREEN_TITLE;
    world.snake = createSnake(9, 9, 6);
    world.score = 0;
    world.level = 1;
    world.lives = 3;
    world.foodsEaten = 0;
    world.food = { x: 17, y: 6 };
    world.golden = null;
    world.obstacles = [];
    return { screen: SCREEN_TITLE, best: 480 };
  }
  if (name === 'play') {
    world.screen = SCREEN_PLAY;
    world.snake = createSnake(14, 9, 9);
    world.snake.cells = [
      { x: 14, y: 9 }, { x: 13, y: 9 }, { x: 12, y: 9 }, { x: 11, y: 9 },
      { x: 11, y: 8 }, { x: 11, y: 7 }, { x: 12, y: 7 }, { x: 13, y: 7 },
      { x: 14, y: 7 },
    ];
    world.snake.dir = { x: 1, y: 0 };
    world.score = 240;
    world.level = 3;
    world.lives = 2;
    world.foodsEaten = 12;
    world.combo = 3;
    world.comboLeftMs = 2600;
    world.food = { x: 19, y: 9 };
    world.golden = { x: 6, y: 4 };
    world.goldenAt = nowMs - 1500;
    world.obstacles = [
      { x: 5, y: 12 }, { x: 20, y: 5 }, { x: 8, y: 14 }, { x: 21, y: 13 },
    ];
    world.banner = 'LEVEL 3';
    world.bannerUntilMs = nowMs + 900;
    return { screen: SCREEN_PLAY, best: 480 };
  }
  // 'end'
  world.screen = SCREEN_OVER;
  world.snake = createSnake(10, 9, 7);
  world.score = 480;
  world.level = 4;
  world.lives = 0;
  world.foodsEaten = 21;
  world.combo = 1;
  world.comboLeftMs = 0;
  world.food = { x: 18, y: 5 };
  world.golden = null;
  world.obstacles = [
    { x: 5, y: 12 }, { x: 20, y: 5 }, { x: 8, y: 14 }, { x: 21, y: 13 },
  ];
  return { screen: SCREEN_OVER, best: 480 };
}
