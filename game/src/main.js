// Lullock's main loop: a fixed-step simulation at 60 updates a second, drawn
// on a canvas scaled to the window. A ?shot=start|dim|breathe query stages one
// frozen screenshot scene instead of a live session.
import { FIELD, STEP } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { EVENT_BREATHE, EVENT_GOODNIGHT, EVENT_SETTLED, createWorld } from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const world = createWorld();
const audio = createAudio();

function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

function announce(line) {
  status.textContent = line;
}

function onEvent(event) {
  if (event & EVENT_SETTLED) {
    audio.chime();
    announce('A light settles into the moon. The night grows dimmer.');
  }
  if (event & EVENT_BREATHE) {
    announce('All seven lights are asleep. Now breathe with the moon.');
  }
  if (event & EVENT_GOODNIGHT) {
    announce('Goodnight. Lullock will keep the light low.');
  }
}

const input = createInput(canvas, {
  onBegin() {
    audio.ensure();
    world.begin();
  },
  onDrag(delta) {
    audio.ensure();
    world.nudge(delta);
  },
  onMute() {
    audio.ensure();
    announce(audio.toggleMuted() ? 'Sound hushed.' : 'Sound on, soft as before.');
  },
  onRestart() {
    audio.ensure();
    world.restart();
    announce('A new night begins. Turn the ring, gently.');
  },
});

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot !== null) {
  // A screenshot scene: staged synchronously, drawn once on a frozen clock.
  const staged = stageShot(shot, world);
  fitCanvas();
  draw(ctx, world, staged.time);
} else {
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  announce('Lullock, a bedtime puzzle. Turn the ring and bring the waking star to the moon.');
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      const event = world.step(STEP, input.turn());
      onEvent(event);
      audio.setLevel(world.loudness());
    }
    draw(ctx, world, world.state.time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
