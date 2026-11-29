// Lullock's renderer: one canvas, one soft night. Everything is drawn from the
// world's state, so a screenshot staged from the world is exactly what a player
// sees. The palette stays low-contrast and readable as the veil darkens it.
import { BREATH, CRADLE_ANGLE, FIELD, PALETTE, RING, STARS_TOTAL } from './config.js';
import { PHASE_BREATHE, PHASE_GOODNIGHT, PHASE_PLAY, PHASE_TITLE } from './world.js';

const CENTRE = { x: FIELD.width / 2, y: 408 };
const MOON = { x: FIELD.width / 2, y: 148, r: 62 };

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function star(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function drawSky(ctx, state, time, bright) {
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // The fixed sky, twinkling slowly, fading a little as the night deepens.
  for (const s of state.skyStars) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * 0.5 + s.twinkle);
    ctx.globalAlpha = (0.35 + 0.55 * twinkle) * bright;
    ctx.fillStyle = '#dfe3f5';
    circle(ctx, s.x * FIELD.width, s.y * FIELD.height, s.r);
  }
  ctx.globalAlpha = 1;

  // The moon, with the sleeping lights gathered softly around it.
  const glow = ctx.createRadialGradient(MOON.x, MOON.y, MOON.r * 0.4, MOON.x, MOON.y, MOON.r * 2.4);
  glow.addColorStop(0, 'rgba(244, 227, 178, 0.28)');
  glow.addColorStop(1, 'rgba(244, 227, 178, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(MOON.x - MOON.r * 2.5, MOON.y - MOON.r * 2.5, MOON.r * 5, MOON.r * 5);
  ctx.fillStyle = PALETTE.moon;
  circle(ctx, MOON.x, MOON.y, MOON.r);
  ctx.fillStyle = 'rgba(214, 193, 138, 0.5)';
  circle(ctx, MOON.x - 20, MOON.y - 12, 9);
  circle(ctx, MOON.x + 16, MOON.y + 18, 12);
  circle(ctx, MOON.x + 26, MOON.y - 22, 6);
  for (let i = 0; i < state.sleeping.length; i += 1) {
    const a = -Math.PI / 2 + (i - (state.sleeping.length - 1) / 2) * 0.42;
    const x = MOON.x + Math.cos(a) * (MOON.r + 26);
    const y = MOON.y + Math.sin(a) * (MOON.r + 26);
    star(ctx, x, y, 7, PALETTE.star);
  }
}

function drawRing(ctx, state, bright) {
  const { x, y } = CENTRE;
  // The cradle: a small open arch at the top of the ring, where the star belongs.
  const cradleX = x + Math.cos(CRADLE_ANGLE) * RING.radius;
  const cradleY = y + Math.sin(CRADLE_ANGLE) * RING.radius;
  ctx.strokeStyle = PALETTE.star;
  ctx.globalAlpha = 0.9 * bright + 0.1;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cradleX, cradleY, 26, Math.PI * 0.15, Math.PI * 0.85, true);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // The ring itself: eight soft arcs, one per slot, with a quiet tick between them.
  ctx.lineWidth = 10;
  for (let slot = 0; slot < RING.slots; slot += 1) {
    const a0 = state.angle + (slot * Math.PI * 2) / RING.slots - 0.22;
    const a1 = state.angle + ((slot + 1) * Math.PI * 2) / RING.slots - 0.22;
    ctx.strokeStyle = slot === state.starSlot ? PALETTE.arc : PALETTE.ringSoft;
    ctx.beginPath();
    ctx.arc(x, y, RING.radius, a0, a1);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.ring;
  for (let slot = 0; slot < RING.slots; slot += 1) {
    const a = state.angle + (slot * Math.PI * 2) / RING.slots;
    circle(ctx, x + Math.cos(a) * RING.radius, y + Math.sin(a) * RING.radius, 4);
  }

  // The waking star, glowing gold on its slot, lifting toward the moon while it settles.
  const sa = state.angle + (state.starSlot * Math.PI * 2) / RING.slots;
  let sx = x + Math.cos(sa) * RING.radius;
  let sy = y + Math.sin(sa) * RING.radius;
  let sr = 15;
  if (state.settleT > 0) {
    const p = state.settleT;
    sx += (MOON.x - sx) * p;
    sy += (MOON.y - sy) * p;
    sr = 15 + 4 * Math.sin(p * Math.PI);
  }
  const halo = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr * 3.2);
  halo.addColorStop(0, 'rgba(255, 217, 138, 0.55)');
  halo.addColorStop(1, 'rgba(255, 217, 138, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sx - sr * 3.2, sy - sr * 3.2, sr * 6.4, sr * 6.4);
  star(ctx, sx, sy, sr, PALETTE.star);
}

function text(ctx, line, x, y, size, colour, weight = '400') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(line, x, y);
}

function drawWords(ctx, state) {
  const cx = FIELD.width / 2;
  if (state.phase === PHASE_TITLE) {
    text(ctx, 'Lullock', cx, 250, 84, PALETTE.text, '300');
    text(ctx, 'a bedtime puzzle that dims you to sleep', cx, 312, 24, PALETTE.muted);
    text(ctx, 'Turn the ring · bring the waking star to the moon', cx, 636, 22, PALETTE.text);
    text(ctx, 'Click or press any key to begin', cx, 668, 18, PALETTE.muted);
    return;
  }
  text(ctx, 'Lullock', cx, 42, 22, PALETTE.muted, '300');
  if (state.phase === PHASE_PLAY) {
    if (state.settled === 0) {
      text(ctx, 'Bring the waking star to the moon', cx, 636, 22, PALETTE.text);
    } else {
      text(ctx, 'Shhh… the night grows dimmer', cx, 636, 22, PALETTE.text);
    }
    text(ctx, '← → or drag to turn · M sound · R begin again', cx, 668, 16, PALETTE.muted);
    return;
  }
  if (state.phase === PHASE_BREATHE) {
    text(ctx, 'Now breathe with the moon', cx, 636, 22, PALETTE.text);
    text(ctx, 'No more turning — just breathe', cx, 668, 16, PALETTE.muted);
    return;
  }
  if (state.phase === PHASE_GOODNIGHT) {
    text(ctx, 'Goodnight.', cx, 250, 64, PALETTE.text, '300');
    text(ctx, 'Lullock will keep the light low.', cx, 312, 22, PALETTE.muted);
    text(ctx, 'Press R to drift again', cx, 636, 20, PALETTE.muted);
  }
}

function drawBreath(ctx, breath, cycle) {
  const { x, y } = CENTRE;
  let radius = 46;
  let word = 'Breathe in…';
  if (breath.part === 'in') {
    radius = 46 + 96 * breath.p;
    word = 'Breathe in…';
  } else if (breath.part === 'hold') {
    radius = 142;
    word = 'Hold…';
  } else {
    radius = 142 - 96 * breath.p;
    word = 'Breathe out…';
  }
  const glow = ctx.createRadialGradient(x, y, radius * 0.3, x, y, radius * 1.5);
  glow.addColorStop(0, 'rgba(184, 198, 238, 0.22)');
  glow.addColorStop(1, 'rgba(184, 198, 238, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius * 1.6, y - radius * 1.6, radius * 3.2, radius * 3.2);
  ctx.strokeStyle = PALETTE.breath;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  text(ctx, word, x, y, 30, PALETTE.text, '300');
  // Three small dots, one per breath, filled as each breath ends.
  for (let i = 0; i < BREATH.cycles; i += 1) {
    ctx.fillStyle = i < cycle ? PALETTE.breath : PALETTE.ringSoft;
    circle(ctx, x + (i - 1) * 26, y + radius + 34, 5);
  }
}

// Draw one frame. `time` is the world's clock; in a screenshot scene it is a
// fixed number, so the frame is identical every time it is staged.
export function draw(ctx, world, time) {
  const state = world.state;
  const bright = world.brightness();
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSky(ctx, state, time, bright);
  if (state.phase === PHASE_BREATHE) {
    drawBreath(ctx, world.breath(), state.breathCycle);
  } else if (state.phase !== PHASE_GOODNIGHT) {
    drawRing(ctx, state, bright);
  } else {
    // Goodnight: the moon alone, with every light asleep around it.
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < STARS_TOTAL; i += 1) {
      const a = -Math.PI / 2 + (i - (STARS_TOTAL - 1) / 2) * 0.42;
      star(ctx, MOON.x + Math.cos(a) * (MOON.r + 26), MOON.y + Math.sin(a) * (MOON.r + 26), 7, PALETTE.star);
    }
    ctx.globalAlpha = 1;
  }
  drawWords(ctx, state);
  // The veil: the night itself, deepening one smooth step per settled star.
  ctx.fillStyle = PALETTE.veil;
  ctx.globalAlpha = (1 - bright) * 0.72;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.globalAlpha = 1;
}
