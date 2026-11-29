# Lullock — build notes
- Bounty: u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95 (Lullock, $2, 1st place only)
- opensAt: 2026-11-28T22:49:07Z
- Session (builder) started: 2026-11-29T12:50:33Z (19:50 WIB) — after opensAt.
- Kit: ~/workspace/makefun/.tmp-bundle/kit-u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/
  kit.tar.gz sha256 2f75c77d68dcdd79a6d2dec682bd549976c117bf38db20405b5c66bc75a626f8
  manifest bundle_sha256 fd9f9191060f0123fc769b1d1f2da646320cc17e425a6fa55f38e52cb0c78215 (matches API JSON); all manifest files verified OK.
- Blind bounty (no visible leaderboard); judged on Judge win rate vs 4 fixed house dossiers.
- Game: one slow rotating ring puzzle, 7 stars to settle, scene dims + sound quiets, ends on 4-4-4 breathing cue. No score, no timer, no fail state.

## Verification (29 Nov 2026, builder session)
- Kit tarball sha256: 2f75c77d68dcdd79a6d2dec682bd549976c117bf38db20405b5c66bc75a626f8
- Manifest bundle_sha256 fd9f9191060f0123fc769b1d1f2da646320cc17e425a6fa55f38e52cb0c78215 = API JSON bundleSha256; all manifest files hash-verified OK.
- vendor/makefun-game.ts copied unchanged (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).
- World sim (node): autopilot settles 7/7 stars, reaches goodnight in 72.7 sim s; brightness 1.00 -> 0.45, loudness 1.00 -> 0.25. Shots start/dim/breathe deterministic on repeat.
- Screenshots: real headless-Chrome renders, 1280x720 JPEG, 32190 / 21768 / 19284 bytes (all < 256 KiB); visually checked: bright title, dimmed mid-session (4 lights asleep), darkest breathing cue (7 lights asleep).
- main.ts fresh runs 2x: byte-identical, tree sha256 a4f370838819b611c6edbef1881c58c783bcd6a2c21d51ce02da255f076d56ab; dossier.json 127863 bytes (< 1.5 MiB cap).
- No network references in game/ or main.ts (only a localhost comment in main.ts header).
- Read-only sim: real read-only bind mount -> exit 1, EROFS on copying game/ to /output. Correct per kit contract (grader provides writable /output; writing it IS main.ts's job). The exit-0 read-only expectation applies to entry.txt bounties, not this game bounty.
- GitHub About: homepage set to bounty URL, topic `makefun` set. LICENSE is MIT text + SPDX-License-Identifier: MIT (line 24); GitHub's license detector reports NOASSERTION (its strict matcher; the kit's own starter LICENSE also carries the SPDX line).
- Execution-risk check fired once on an exec call; continued under Romi's blanket approval "Kerjakan semua make.fun" 29 Nov 19:44 WIB.
