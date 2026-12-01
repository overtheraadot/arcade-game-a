// Renderer: draws the board, the snake, orbs, obstacles, particles, the HUD and the
// title / pause / game-over overlays on one canvas. Everything is canvas shapes and
// glow — no image files.

import { BOARD_H, BOARD_W, CELL, COLORS, COLS, COMBO_WINDOW_MS, ROWS } from './config.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Reserve room below the board for the touch pad and the hint line, so the
    // whole column fits in the viewport and the HUD row is never pushed off-screen.
    const availH = Math.max(window.innerHeight - 140, 300);
    const scale = Math.min(window.innerWidth / BOARD_W, availH / BOARD_H, 1.4);
    canvas.width = Math.round(BOARD_W * scale * dpr);
    canvas.height = Math.round(BOARD_H * scale * dpr);
    canvas.style.width = `${Math.round(BOARD_W * scale)}px`;
    canvas.style.height = `${Math.round(BOARD_H * scale)}px`;
    ctx.setTransform(canvas.width / BOARD_W, 0, 0, canvas.height / BOARD_H, 0, 0);
  }
  window.addEventListener('resize', fit);
  fit();

  function drawCell(x, y, size, color, glow) {
    const px = x * CELL + (CELL - size) / 2;
    const py = y * CELL + (CELL - size) / 2;
    ctx.save();
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(px, py, size, size, size * 0.28);
    ctx.fill();
    ctx.restore();
  }

  function drawBoard(nowMs) {
    ctx.fillStyle = COLORS.board;
    ctx.fillRect(0, 0, BOARD_W, BOARD_H);
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 1; x < COLS; x += 1) {
      ctx.moveTo(x * CELL, 0);
      ctx.lineTo(x * CELL, BOARD_H);
    }
    for (let y = 1; y < ROWS; y += 1) {
      ctx.moveTo(0, y * CELL);
      ctx.lineTo(BOARD_W, y * CELL);
    }
    ctx.stroke();
    // Neon frame.
    ctx.save();
    ctx.shadowColor = COLORS.wallEdge;
    ctx.shadowBlur = 18;
    ctx.strokeStyle = COLORS.wallEdge;
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, BOARD_W - 3, BOARD_H - 3);
    ctx.restore();
    void nowMs;
  }

  function drawSnake(world) {
    const cells = world.snake.cells;
    for (let i = cells.length - 1; i >= 1; i -= 1) {
      const t = i / Math.max(cells.length - 1, 1);
      const color = i % 2 === 0 ? COLORS.snakeBody : COLORS.snakeBelly;
      const size = CELL - 4 - t * 6;
      drawCell(cells[i].x, cells[i].y, size, color, false);
    }
    const head = cells[0];
    drawCell(head.x, head.y, CELL - 2, COLORS.snakeHead, true);
    // Eyes look where the snake is heading.
    const dir = world.snake.dir;
    const cx = head.x * CELL + CELL / 2;
    const cy = head.y * CELL + CELL / 2;
    const ex = dir.x * 6;
    const ey = dir.y * 6;
    ctx.fillStyle = '#052e16';
    ctx.beginPath();
    ctx.arc(cx - 6 + ex, cy - 6 + ey, 3.4, 0, Math.PI * 2);
    ctx.arc(cx + 6 + ex, cy - 6 + ey, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFood(world, nowMs) {
    if (world.food) {
      const pulse = 1 + Math.sin(nowMs / 180) * 0.14;
      drawCell(world.food.x, world.food.y, (CELL - 10) * pulse, COLORS.orb, true);
      drawCell(world.food.x, world.food.y, 7, COLORS.orbCore, false);
    }
    if (world.golden) {
      const left = 1 - (nowMs - world.goldenAt) / 6000;
      const pulse = 1 + Math.sin(nowMs / 110) * 0.2;
      drawCell(world.golden.x, world.golden.y, (CELL - 6) * pulse, COLORS.golden, true);
      drawCell(world.golden.x, world.golden.y, 8, COLORS.goldenCore, false);
      ctx.fillStyle = COLORS.golden;
      ctx.fillRect(world.golden.x * CELL + 4, world.golden.y * CELL + 2, (CELL - 8) * Math.max(left, 0), 3);
    }
  }

  function drawObstacles(world) {
    for (const o of world.obstacles) {
      drawCell(o.x, o.y, CELL - 3, COLORS.obstacle, true);
      ctx.strokeStyle = COLORS.obstacleEdge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(o.x * CELL + 8, o.y * CELL + 8);
      ctx.lineTo(o.x * CELL + CELL - 8, o.y * CELL + CELL - 8);
      ctx.moveTo(o.x * CELL + CELL - 8, o.y * CELL + 8);
      ctx.lineTo(o.x * CELL + 8, o.y * CELL + CELL - 8);
      ctx.stroke();
    }
  }

  function drawParticles(world) {
    for (const p of world.particles) {
      const t = 1 - p.ageMs / p.lifeMs;
      ctx.globalAlpha = Math.max(t, 0);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x * CELL, p.y * CELL, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawHud(world, best) {
    ctx.textBaseline = 'top';
    // Lives: hearts in the top-left corner.
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    for (let i = 0; i < world.lives; i += 1) {
      ctx.fillStyle = COLORS.danger;
      ctx.fillText('♥', 14 + i * 26, 12);
    }
    // Score across the top centre.
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(String(world.score).padStart(4, '0'), BOARD_W / 2, 10);
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillStyle = COLORS.dim;
    ctx.fillText('SCORE', BOARD_W / 2, 40);
    // Level and best in the top-right corner.
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`LEVEL ${world.level}`, BOARD_W - 14, 12);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = COLORS.dim;
    ctx.fillText(`BEST ${best}`, BOARD_W - 14, 38);
    // Combo meter under the score while it is hot.
    if (world.combo > 1 && world.comboLeftMs > 0) {
      const w = 90 * (world.comboLeftMs / COMBO_WINDOW_MS);
      ctx.fillStyle = COLORS.golden;
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`COMBO x${world.combo}`, BOARD_W / 2, 58);
      ctx.fillRect(BOARD_W / 2 - 45, 78, w, 4);
    }
  }

  function dim() {
    ctx.fillStyle = 'rgba(3, 6, 16, 0.72)';
    ctx.fillRect(0, 0, BOARD_W, BOARD_H);
  }

  function centreTitle(text, y, size, color) {
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    ctx.fillText(text, BOARD_W / 2, y);
  }

  function centreLine(text, y, size, color) {
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.font = `${size}px system-ui, sans-serif`;
    ctx.fillText(text, BOARD_W / 2, y);
  }

  function drawTitle(world, best) {
    dim();
    ctx.save();
    ctx.shadowColor = '#4ade80';
    ctx.shadowBlur = 26;
    centreTitle('NEON SERPENT', 150, 58, '#a3e635');
    ctx.restore();
    centreLine('Eat the orbs. Chain combos. Dodge the walls.', 230, 19, COLORS.text);
    centreLine('Every 5 orbs: faster level, new obstacles, a golden orb.', 260, 16, COLORS.dim);
    centreLine('Arrows / WASD or swipe to steer  ·  P pauses  ·  R restarts', 300, 16, COLORS.dim);
    if (best > 0) centreLine(`BEST SCORE  ${best}`, 340, 18, COLORS.golden);
    centreLine('▶  PRESS ENTER OR TAP TO PLAY', 400, 20, COLORS.snakeHead);
  }

  function drawPaused() {
    dim();
    centreTitle('PAUSED', 210, 48, COLORS.text);
    centreLine('Press P or tap pause to keep playing', 280, 17, COLORS.dim);
  }

  function drawOver(world, best) {
    dim();
    centreTitle('GAME OVER', 150, 52, COLORS.danger);
    centreLine(`FINAL SCORE  ${world.score}`, 230, 26, COLORS.text);
    centreLine(`BEST  ${Math.max(best, world.score)}    ·    LEVEL ${world.level}    ·    ORBS ${world.foodsEaten}`, 275, 17, COLORS.dim);
    if (world.score >= best && world.score > 0) {
      centreLine('★ NEW BEST SCORE ★', 315, 20, COLORS.golden);
    }
    centreLine('Press R or Enter to play again', 370, 18, COLORS.snakeHead);
  }

  function drawBanner(world, nowMs) {
    if (!world.banner || nowMs > world.bannerUntilMs) return;
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.golden;
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.shadowColor = COLORS.golden;
    ctx.shadowBlur = 20;
    ctx.fillText(world.banner, BOARD_W / 2, BOARD_H / 2 - 60);
    ctx.restore();
  }

  return {
    draw(world, best, nowMs) {
      ctx.save();
      if (world.shakeMs > 0) {
        const m = world.shakeMs / 260;
        ctx.translate((Math.random() - 0.5) * 10 * m, (Math.random() - 0.5) * 10 * m);
      }
      drawBoard(nowMs);
      drawObstacles(world);
      drawFood(world, nowMs);
      drawSnake(world);
      drawParticles(world);
      drawHud(world, best);
      drawBanner(world, nowMs);
      if (world.screen === SCREEN_TITLE) drawTitle(world, best);
      else if (world.screen === SCREEN_PAUSED) drawPaused();
      else if (world.screen === SCREEN_OVER) drawOver(world, best);
      ctx.restore();
    },
  };
}
