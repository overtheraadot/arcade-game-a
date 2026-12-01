// Input: arrow keys / WASD, on-screen touch buttons, and swipe on the canvas.
// Every action goes through the callbacks main.js hands in, so input never touches
// the world directly.

export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_RESTART = 'restart';

const KEY_DIRS = {
  ArrowUp: [-0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0],
};

export function createInput(handlers) {
  const { onDirection, onConfirm, onPause, onRestart } = handlers;

  function onKeyDown(event) {
    const dir = KEY_DIRS[event.code];
    if (dir) {
      event.preventDefault();
      onDirection(dir[0], dir[1]);
      return;
    }
    if (event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      onConfirm();
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      event.preventDefault();
      onPause();
    } else if (event.code === 'KeyR') {
      event.preventDefault();
      onRestart();
    }
  }
  window.addEventListener('keydown', onKeyDown);

  // Touch buttons: each carries data-dir="x,y" or data-action="pause".
  function bindButtons() {
    for (const button of document.querySelectorAll('[data-dir]')) {
      const [dx, dy] = button.dataset.dir.split(',').map(Number);
      button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        onDirection(dx, dy);
      });
    }
    for (const button of document.querySelectorAll('[data-action]')) {
      button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        if (button.dataset.action === 'pause') onPause();
        else if (button.dataset.action === 'confirm') onConfirm();
      });
    }
  }

  // Swipe on the canvas steers the snake; a tap confirms on menus.
  function bindSwipe(canvas) {
    let startX = 0;
    let startY = 0;
    canvas.addEventListener('pointerdown', (event) => {
      startX = event.clientX;
      startY = event.clientY;
    });
    canvas.addEventListener('pointerup', (event) => {
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) {
        onConfirm();
        return;
      }
      if (Math.abs(dx) > Math.abs(dy)) onDirection(Math.sign(dx), 0);
      else onDirection(0, Math.sign(dy));
    });
  }

  bindButtons();
  return { bindSwipe };
}
