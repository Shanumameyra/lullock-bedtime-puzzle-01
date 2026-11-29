// The screenshot scenes behind ?shot=start|dim|breathe. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot that turns the ring toward the cradle at the game's own gentle
// pace, so the frame is what a real session looks like and the same seed always
// gives the same frame. The render clock is frozen, so nothing twinkles
// differently between captures.
import { CRADLE_ANGLE, STEP } from './config.js';
import { EVENT_BREATHE, EVENT_SETTLED, PHASE_BREATHE, PHASE_PLAY, PHASE_TITLE } from './world.js';
import { wrapAngle } from './random.js';

const SAMPLE = STEP;
const SHOT_TIME = 6;

// One autopilot step: turn toward the cradle, easing off as it arrives, and
// hold still once the star is close enough to settle on its own.
function autopilot(world) {
  const state = world.state;
  const gap = wrapAngle(world.starAngle() - CRADLE_ANGLE);
  if (Math.abs(gap) < 0.05) return 0;
  return gap > 0 ? -1 : 1;
}

function settleStars(world, count) {
  for (let step = 0; step < 60 * 240; step += 1) {
    const event = world.step(SAMPLE, autopilot(world));
    if (event & EVENT_SETTLED) {
      // Let the settle finish before turning again.
      for (let s = 0; s < 60 * 2; s += 1) world.step(SAMPLE, 0);
      if (world.state.settled >= count) return;
    }
    if (event & EVENT_BREATHE) return;
  }
}

/**
 * Set `world` to the named scene and return the frozen clock to render with.
 * start: the title, bright, the ring untouched. dim: four lights asleep, the
 * scene dimmed and quieted halfway. breathe: all seven lights asleep, mid-way
 * through the first slow breath in.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'dim') {
    world.begin();
    settleStars(world, 4);
    return { time: SHOT_TIME, phase: PHASE_PLAY };
  }
  if (name === 'breathe') {
    world.begin();
    settleStars(world, 7);
    // Halfway through the first breath in, the circle half-grown.
    for (let step = 0; step < 60 * 2; step += 1) world.step(SAMPLE, 0);
    return { time: SHOT_TIME, phase: PHASE_BREATHE };
  }
  // Any other name is the start: a few idle seconds on the title screen.
  for (let step = 0; step < 60 * 5; step += 1) world.step(SAMPLE, 0);
  return { time: SHOT_TIME, phase: PHASE_TITLE };
}
