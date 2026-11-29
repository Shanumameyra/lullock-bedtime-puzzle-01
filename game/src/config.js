// Lullock tuning: every number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

// The simulation's fixed step, in seconds: 60 updates a second whatever the
// display's rate, so a session plays the same on every machine.
export const STEP = 1 / 60;

// One session settles seven small lights into the moon, then breathes.
export const STARS_TOTAL = 7;

// The ring turns at a gentle pace and never faster than this (radians/second);
// a tired player should never feel rushed or startled.
export const RING = {
  slots: 8,
  radius: 208,
  maxSpeed: 0.85,
  accel: 1.6,
  drag: 2.4,
  snapRadians: 0.14,
  settleSpeed: 0.22,
  settleSeconds: 1.4,
};

// How the night dims and quiets as lights settle: brightness falls from 1 to
// 0.45 and the sound from full to a quarter, one smooth step per settled star.
export const DIM = { brightest: 1.0, darkest: 0.45 };
export const QUIET = { loudest: 1.0, quietest: 0.25 };

// The closing breathing cue: three slow breaths, 4 seconds in, 4 held, 4 out.
export const BREATH = { inSeconds: 4, holdSeconds: 4, outSeconds: 4, cycles: 3 };

// The cradle the star must reach sits at the top of the ring.
export const CRADLE_ANGLE = -Math.PI / 2;

// A fixed seed, so the same session always unfolds the same way and the
// screenshot scenes are repeatable.
export const SEED = 20261129;

export const PALETTE = {
  skyTop: '#2c3157',
  skyBottom: '#171a33',
  moon: '#f4e3b2',
  moonGlow: '#e8d194',
  star: '#ffd98a',
  starDim: '#8f86b8',
  ring: '#5d6390',
  ringSoft: '#43486e',
  arc: '#7c82ad',
  text: '#e9e6f5',
  muted: '#a9a4c4',
  breath: '#b8c6ee',
  veil: '#0a0c1e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
