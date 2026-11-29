// Lullock's world: one slow ring, seven small lights, no score, no timer and
// no way to lose. The player turns the ring to bring the waking star to the
// moon's cradle at the top; when it arrives slowly enough it settles, the night
// dims one step and the sound quiets one step, and the next star wakes. After
// the seventh star the session closes on a slow breathing cue.
import { BREATH, CRADLE_ANGLE, DIM, QUIET, RING, SEED, STARS_TOTAL } from './config.js';
import { createRandom, wrapAngle } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATHE = 'breathe';
export const PHASE_GOODNIGHT = 'goodnight';

export const EVENT_SETTLED = 1;
export const EVENT_BREATHE = 2;
export const EVENT_GOODNIGHT = 4;

export function createWorld(seed = SEED) {
  const random = createRandom(seed);
  const state = {
    phase: PHASE_TITLE,
    angle: 0,
    velocity: 0,
    settled: 0,
    // Slot (0..7) of the waking star on the ring; the next one is drawn from the
    // seeded sequence, never the slot just settled.
    starSlot: 0,
    settleT: 0,
    breathT: 0,
    breathCycle: 0,
    time: 0,
    // Fixed background stars, placed once from the seed so the sky never changes.
    skyStars: [],
    // Slots whose stars already sleep around the moon.
    sleeping: [],
  };
  for (let i = 0; i < 46; i += 1) {
    state.skyStars.push({
      x: random(),
      y: random() * 0.62,
      r: 0.7 + random() * 1.5,
      twinkle: random() * Math.PI * 2,
    });
  }
  state.starSlot = 2 + Math.floor(random() * 5);

  function nextStarSlot() {
    let slot = state.starSlot;
    while (slot === state.starSlot) slot = Math.floor(random() * RING.slots);
    return slot;
  }

  // How bright the scene is, 1 at the start falling to DIM.darkest; and how
  // loud the sound is, 1 falling to QUIET.quietest. Both move one smooth step
  // per settled star, including part-way through a settle.
  function brightness() {
    const settled = state.settled + (state.settleT > 0 ? state.settleT : 0);
    return DIM.brightest - (DIM.brightest - DIM.darkest) * (settled / STARS_TOTAL);
  }
  function loudness() {
    const settled = state.settled + (state.settleT > 0 ? state.settleT : 0);
    return QUIET.loudest - (QUIET.loudest - QUIET.quietest) * (settled / STARS_TOTAL);
  }

  // The waking star's angle in the world: its slot on the ring plus the ring's turn.
  function starAngle() {
    return state.angle + (state.starSlot * Math.PI * 2) / RING.slots;
  }

  function beginBreathing() {
    state.phase = PHASE_BREATHE;
    state.breathT = 0;
    state.breathCycle = 0;
    return EVENT_BREATHE;
  }

  return {
    state,
    brightness,
    loudness,
    starAngle,

    reset() {
      const fresh = createWorld(seed);
      Object.assign(state, fresh.state);
    },

    begin() {
      if (state.phase === PHASE_TITLE) state.phase = PHASE_PLAY;
    },

    // A drag turns the ring directly, by exactly the hand's movement.
    nudge(delta) {
      if (state.phase !== PHASE_PLAY || state.settleT > 0) return;
      state.angle = wrapAngle(state.angle + delta);
      state.velocity = 0;
    },

    restart() {
      const fresh = createWorld(seed);
      Object.assign(state, fresh.state);
      state.phase = PHASE_PLAY;
    },

    // One fixed step. `turn` is -1, 0 or 1 from the keys, or a drag's turn rate.
    // Returns a bitmask of EVENT_* for sounds and the audio level.
    step(dt, turn) {
      state.time += dt;
      if (state.phase === PHASE_TITLE || state.phase === PHASE_GOODNIGHT) return 0;

      if (state.phase === PHASE_BREATHE) {
        state.breathT += dt;
        const cycleSeconds = BREATH.inSeconds + BREATH.holdSeconds + BREATH.outSeconds;
        if (state.breathT >= cycleSeconds) {
          state.breathT -= cycleSeconds;
          state.breathCycle += 1;
          if (state.breathCycle >= BREATH.cycles) {
            state.phase = PHASE_GOODNIGHT;
            return EVENT_GOODNIGHT;
          }
        }
        return 0;
      }

      // While a star is settling, the ring rests and the star drifts up to the moon.
      if (state.settleT > 0) {
        state.settleT += dt / RING.settleSeconds;
        state.velocity = 0;
        if (state.settleT >= 1) {
          state.settleT = 0;
          state.sleeping.push(state.starSlot);
          state.settled += 1;
          if (state.settled >= STARS_TOTAL) return beginBreathing();
          state.starSlot = nextStarSlot();
        }
        return 0;
      }

      // Gentle turning: accelerate toward the held direction, cap the speed,
      // and let the ring coast to a stop when nothing is held.
      state.velocity += turn * RING.accel * dt;
      if (turn === 0) {
        const drag = Math.max(0, 1 - RING.drag * dt);
        state.velocity *= drag;
        if (Math.abs(state.velocity) < 0.01) state.velocity = 0;
      }
      if (state.velocity > RING.maxSpeed) state.velocity = RING.maxSpeed;
      if (state.velocity < -RING.maxSpeed) state.velocity = -RING.maxSpeed;
      state.angle = wrapAngle(state.angle + state.velocity * dt);

      // A star settles only when it is close to the cradle and moving slowly:
      // the puzzle rewards arriving gently, never spinning fast.
      const gap = Math.abs(wrapAngle(starAngle() - CRADLE_ANGLE));
      if (gap < RING.snapRadians && Math.abs(state.velocity) < RING.settleSpeed) {
        state.settleT = 0.0001;
        state.velocity = 0;
        return EVENT_SETTLED;
      }
      return 0;
    },

    // The breathing cue's current moment: 'in', 'hold' or 'out', and 0..1
    // through it, for the circle and the words on screen.
    breath() {
      const t = state.breathT;
      if (t < BREATH.inSeconds) return { part: 'in', p: t / BREATH.inSeconds };
      if (t < BREATH.inSeconds + BREATH.holdSeconds) {
        return { part: 'hold', p: (t - BREATH.inSeconds) / BREATH.holdSeconds };
      }
      return {
        part: 'out',
        p: (t - BREATH.inSeconds - BREATH.holdSeconds) / BREATH.outSeconds,
      };
    },
  };
}
