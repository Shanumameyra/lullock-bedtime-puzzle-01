// Lullock's sound: nothing is loaded, everything is synthesised in the browser
// with the Web Audio API, so the game stays offline and self-contained. A soft
// low pad hums underneath; each settled star rings one quiet chime. The master
// volume follows the night: it fades a little with every star, never in a jump.
// Audio only starts after the player's first gesture, as browsers require.
export function createAudio() {
  let context = null;
  let master = null;
  let padGain = null;
  let muted = false;
  let level = 1;

  // The pad: two low sines a fifth apart, breathing slowly through a low-pass
  // filter, quiet enough to fall asleep to.
  function startPad() {
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    padGain = context.createGain();
    padGain.gain.value = 0.05;
    filter.connect(padGain);
    padGain.connect(master);
    const notes = [110, 164.81, 220];
    for (const freq of notes) {
      const osc = context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(filter);
      osc.start();
    }
    const lfo = context.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = context.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(padGain.gain);
    lfo.start();
  }

  return {
    // Call from a user gesture (key, click, drag). Safe to call repeatedly.
    ensure() {
      if (context !== null) {
        if (context.state === 'suspended') void context.resume();
        return;
      }
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (AudioContext === undefined) return;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : level;
      master.connect(context.destination);
      startPad();
    },

    // The night's quiet level, 0..1: set once per settled star, eased smoothly.
    setLevel(next) {
      level = next;
      if (context !== null && !muted) {
        master.gain.setTargetAtTime(level, context.currentTime, 0.8);
      }
    },

    // One soft chime when a star settles: a high sine and its octave, fading
    // out over three slow seconds.
    chime() {
      if (context === null || muted) return;
      const now = context.currentTime;
      for (const [freq, gain] of [[880, 0.08], [1318.5, 0.04]]) {
        const osc = context.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const g = context.createGain();
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(gain, now + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 3);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 3.1);
      }
    },

    toggleMuted() {
      muted = !muted;
      if (context !== null) {
        master.gain.setTargetAtTime(muted ? 0 : level, context.currentTime, 0.2);
      }
      return muted;
    },

    get muted() {
      return muted;
    },
  };
}
