// Lullock's input: arrow keys or A/D to turn the ring, drag it with the mouse
// or a finger, any key or click to begin, M to hush the sound, R to begin again.
// Nothing here is fast: a held key turns the ring at the world's gentle pace,
// and a drag turns it exactly as far as the hand moves.
import { RING } from './config.js';

export function createInput(canvas, hooks) {
  let left = false;
  let right = false;
  let dragging = false;
  let lastX = 0;

  function turnFromKeys() {
    if (left && !right) return -1;
    if (right && !left) return 1;
    return 0;
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      left = true;
      event.preventDefault();
    } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      right = true;
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      hooks.onMute();
    } else if (event.key === 'r' || event.key === 'R') {
      hooks.onRestart();
    } else {
      hooks.onBegin();
    }
  }

  function onKeyUp(event) {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') left = false;
    if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') right = false;
  }

  function pointerX(event) {
    const rect = canvas.getBoundingClientRect();
    return event.clientX - rect.left;
  }

  function onPointerDown(event) {
    hooks.onBegin();
    dragging = true;
    lastX = pointerX(event);
    canvas.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (!dragging) return;
    const x = pointerX(event);
    const dx = x - lastX;
    lastX = x;
    // A drag turns the ring by the hand's movement, scaled to the ring's size.
    hooks.onDrag((dx / RING.radius) * 1.4);
  }

  function onPointerUp() {
    dragging = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  return {
    // -1, 0 or 1 this frame, from the keys; a drag is applied directly.
    turn() {
      return turnFromKeys();
    },
  };
}
