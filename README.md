[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/keyi898/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/keyi898/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Mothlight Market — Spot the Difference

A complete, original spot-the-difference game that runs offline in a desktop
browser from static files. Every scene is drawn in code on canvas — no image
assets, no network requests, no build step.

## Play

Serve `game/` with any static server and open `index.html`, e.g.:

```sh
python3 -m http.server 8080 --directory game
# then open the local address it prints
```

## The hunt

Three hand-drawn scenes of rising difficulty, each with two near-identical
pictures side by side:

1. **Lantern Row Night Market** (Easy) — 9 differences, 2:30
2. **The Clockmaker's Workshop** (Medium) — 10 differences, 3:00
3. **Rooftop Garden at Sunrise** (Hard) — 10 differences, 3:30

Click a changed spot on either picture to ring it on both. A big counter
shows how many are left; the timer bar drains and reddens as time runs out.
Wrong clicks cost 10 seconds and break your streak. Hints pulse a region
around one hidden difference (never the exact spot) for −40 points with a
cooldown. Streaks and leftover time add bonus points. Keyboard play: arrow
keys move the golden reticle, Enter marks, H hint, M mute, R restart,
Esc pause. Sounds are synthesized with WebAudio — no audio files.

## How it is built

Both panels render from one scene description per scene; Picture B switches
on the planted changes, so the pictures are guaranteed near-identical and
hit-testing matches the art exactly.

- `game/js/draw-helpers.js` — shared canvas primitives (lanterns, people, crates…)
- `game/js/scene-lantern-market.js` / `scene-clock-workshop.js` / `scene-rooftop-garden.js` — one painter + difference list per scene
- `game/js/scene-registry.js` — scene order, difficulty, time, hints
- `game/js/game-state.js` — hunt rules: timer, score, streak, hints, penalties
- `game/js/render-panels.js` — both panels, found rings, hint pulse, effects
- `game/js/hud-and-screens.js` — counter, timer bar, menu/help/pause/win screens
- `game/js/input-keyboard-mouse.js` — mouse + keyboard reticle
- `game/js/audio-synth.js` — WebAudio chimes and buzzes
- `game/js/main.js` — boot, frame loop, `?shot=` staging for screenshots

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory (`MAKEFUN_OUTPUT_DIR` outside the grader) and writes
`dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

MIT licensed — see `LICENSE`.
