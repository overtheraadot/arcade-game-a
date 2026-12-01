// Boot and the one loop: input is read every frame, the world advances in real time,
// and the renderer paints what is there. Screens: title, play, paused, game over.
//
// ?seed=N fixes the board. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady.

import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createWorld, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, startGame, steer, updateWorld } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

let best = readBest();

function runShot(name) {
  const scene = stageShot(name, world, performance.now());
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.best, performance.now());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

// Debug handle for automated playtests: the current screen, score and positions.
window.__neonState = function neonState() {
  const head = world.snake.cells[0];
  return {
    screen: world.screen,
    score: world.score,
    lives: world.lives,
    level: world.level,
    head: { x: head.x, y: head.y },
    dir: { x: world.snake.dir.x, y: world.snake.dir.y },
    food: world.food ? { x: world.food.x, y: world.food.y } : null,
    golden: world.golden ? { x: world.golden.x, y: world.golden.y } : null,
    body: world.snake.cells.slice(1).map((c) => ({ x: c.x, y: c.y })),
    obstacles: world.obstacles.map((c) => ({ x: c.x, y: c.y })),
  };
};

function playSound(event) {
  if (event === 'eat') audio.eat();
  else if (event === 'golden') audio.golden();
  else if (event === 'level') audio.level();
  else if (event === 'die') audio.die();
  else if (event === 'over') audio.over();
}

function announce() {
  status.textContent = `Score ${world.score}, level ${world.level}, ${world.lives} lives left.`;
}

function confirm() {
  audio.unlock();
  if (world.screen === SCREEN_TITLE) {
    audio.click();
    startGame(world, performance.now());
  } else if (world.screen === SCREEN_OVER) {
    audio.click();
    startGame(world, performance.now());
  } else if (world.screen === SCREEN_PAUSED) {
    audio.click();
    world.screen = SCREEN_PLAY;
  }
}

function pause() {
  audio.unlock();
  if (world.screen === SCREEN_PLAY) {
    world.screen = SCREEN_PAUSED;
    audio.click();
  } else if (world.screen === SCREEN_PAUSED) {
    world.screen = SCREEN_PLAY;
    audio.click();
  }
}

function restart() {
  audio.unlock();
  if (world.screen === SCREEN_PLAY || world.screen === SCREEN_PAUSED || world.screen === SCREEN_OVER) {
    audio.click();
    startGame(world, performance.now());
  }
}

const input = createInput({
  onDirection: (dx, dy) => { audio.unlock(); steer(world, dx, dy); },
  onConfirm: confirm,
  onPause: pause,
  onRestart: restart,
});
input.bindSwipe(canvas);

if (shot === 'start' || shot === 'play' || shot === 'end') {
  runShot(shot);
} else {
  let lastMs = performance.now();
  function frame(nowMs) {
    const dtMs = Math.min(nowMs - lastMs, 250);
    lastMs = nowMs;
    const events = updateWorld(world, dtMs, nowMs);
    for (const event of events) playSound(event);
    if (events.length > 0) announce();
    if (world.screen === SCREEN_OVER && world.score > best) {
      best = world.score;
      saveBest(best);
    }
    renderer.draw(world, best, nowMs);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
