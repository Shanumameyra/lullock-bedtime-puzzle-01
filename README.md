# Lullock — a bedtime puzzle that dims you to sleep

![Lullock bounty](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)
![Lullock rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Shanumameyra/lullock-bedtime-puzzle-01/rank.svg)
![Lullock reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Shanumameyra/lullock-bedtime-puzzle-01/reward.svg)

One slow rotating puzzle for an adult who plays to switch off. Turn the ring —
arrow keys, A/D, or drag — and bring the waking star to the moon's cradle. When
it arrives gently, the star settles, the night dims one step, and the sound
quiets one step. Seven lights asleep, and the session closes on a slow 4-4-4
breathing cue: breathe in, hold, breathe out, three times. Then goodnight.

No score, no timer, no fail state, no fast action. The ring never turns faster
than a calm pace, and nothing flashes or startles.

## Play

Serve `game/` with any static server and open `index.html` in desktop Chrome —
no install, no network. For local play:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

- **← → / A D** — turn the ring, gently
- **Drag** — turn the ring with the hand
- **M** — hush / restore the sound
- **R** — begin a new night

The sound is synthesised live with the Web Audio API (a soft low pad and one
quiet chime per settled star); no audio file is loaded, and it starts only
after your first gesture.

## Files

| File | Job |
| --- | --- |
| `game/index.html` | The page: canvas, status line, loads the game |
| `game/src/main.js` | Fixed-step loop, screens, screenshot staging |
| `game/src/world.js` | The puzzle: ring, stars, settling, breathing |
| `game/src/render.js` | One canvas, one soft night |
| `game/src/config.js` | Every tuning number and colour |
| `game/src/random.js` | Seeded random, so a session repeats exactly |
| `game/src/audio.js` | Synthesised pad and chimes, fading with the night |
| `game/src/input.js` | Keys, drag, mute, restart |
| `game/src/shots.js` | The three deterministic screenshot scenes |
| `main.ts` | Hands the game in: copies `game/` + `screenshots/`, writes `dossier.json` |
| `vendor/makefun-game.ts` | make.fun's dossier library, unchanged from the kit |

Screenshots (`screenshots/`, first by name is the cover): the bright opening,
four lights asleep in a dimmed night, and the closing breathing cue — each a
real render of the game's own code, staged by `?shot=start|dim|breathe` with a
fixed seed and a frozen clock, so the same run always gives the same frame.

## Entry

- Bounty: [Lullock on make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
- Built for the `u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95` bounty.
- License: MIT (see `LICENSE`).
