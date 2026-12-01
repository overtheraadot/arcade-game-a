// The snake: a list of grid cells, head first. Direction changes queue up so a fast
// double-turn in one step cannot reverse the snake into itself.

export function createSnake(startX, startY, length) {
  const cells = [];
  for (let i = 0; i < length; i += 1) cells.push({ x: startX - i, y: startY });
  return {
    cells,
    dir: { x: 1, y: 0 },
    pending: [],
    growBy: 0,
  };
}

export function queueDirection(snake, dx, dy) {
  const last = snake.pending.length > 0 ? snake.pending[snake.pending.length - 1] : snake.dir;
  // No reversing, and no repeating the same turn twice in the queue.
  if ((dx === -last.x && dy === -last.y) || (dx === last.x && dy === last.y)) return;
  if (snake.pending.length < 3) snake.pending.push({ x: dx, y: dy });
}

export function stepSnake(snake) {
  if (snake.pending.length > 0) snake.dir = snake.pending.shift();
  const head = snake.cells[0];
  const next = { x: head.x + snake.dir.x, y: head.y + snake.dir.y };
  snake.cells.unshift(next);
  if (snake.growBy > 0) {
    snake.growBy -= 1;
  } else {
    snake.cells.pop();
  }
  return next;
}

export function snakeOccupies(snake, x, y, ignoreTail) {
  const end = ignoreTail ? snake.cells.length - 1 : snake.cells.length;
  for (let i = 0; i < end; i += 1) {
    if (snake.cells[i].x === x && snake.cells[i].y === y) return true;
  }
  return false;
}

export function snakeHead(snake) {
  return snake.cells[0];
}

// True when the head sits on any body cell. The tail cell is skipped when it is
// about to move away this step (the snake is not growing).
export function selfCollision(snake) {
  const head = snake.cells[0];
  const end = snake.growBy > 0 ? snake.cells.length : snake.cells.length - 1;
  for (let i = 1; i < end; i += 1) {
    if (snake.cells[i].x === head.x && snake.cells[i].y === head.y) return true;
  }
  return false;
}
