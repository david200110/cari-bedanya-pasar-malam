# Cari Bedanya: Pasar Malam — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/david200110/cari-bedanya-pasar-malam/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/david200110/cari-bedanya-pasar-malam/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game set in three hand-drawn Indonesian scenes. Two near-identical
pictures sit side by side; seven changes are hiding in the right-hand one. Click a change
in either picture to ring it in teal, watch the counter tick down, and clear all three
scenes for the final score.

Built for the make.fun bounty
[best-spot-the-difference-game-20261216-0400](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

## The scenes

1. **Pasar Malam — Night Market.** A glowing ferris wheel, food stalls, string lights, a
   satay cart and a cat that may or may not be there.
2. **Stasiun Kereta — Train Station.** A morning platform, a waiting train, a station
   clock, pigeons and a suitcase.
3. **Pantai Senja — Sunset Beach.** A fishing boat under a sinking sun, palms, a
   sandcastle and a crab with somewhere to be.

Every scene is drawn procedurally on canvas — no image files, no libraries, no network.
Sounds are synthesised with WebAudio.

## How to play

- **Click** a spot that differs, in either panel. A correct find rings the spot on both
  pictures and scores 100 points; a wrong click costs 25. A dashed mirror ring follows
  your mouse at the same coordinates on both pictures to help you compare, and finds in
  a row build a combo bonus.
- The big counter shows how many differences remain, with a pip for each one found.
- **Hint** (3 per level, −40 points) draws a golden circle around one remaining change.
- Finish fast for a time bonus of up to 300 points per level.
- Keys: **H** hint · **P** pause · **R** restart level · **1–3** switch level.

## Run it locally

The game is static files under `game/` with no build step:

```sh
node serve.ts          # then open http://localhost:8080
```

Any static file server pointed at `game/` works just as well; it plays fully offline.

Deterministic screenshot states are available through the query string, e.g.
`?shot=play&level=1&found=3` (see `shots.json`).

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html`, `game/style.css` — page chrome: counter, timer, score, controls.
- `game/src/game.js` — state, input, scoring, hints, overlays, screenshot mode.
- `game/src/levels.js` — the three levels and scoring constants.
- `game/src/scene-*.js` — one procedural scene per file, each with its 7 hotspots.
- `game/src/draw-helpers.js` — shared shapes, people and props.
- `game/src/audio.js` — WebAudio synth for find / wrong / hint / win sounds.
- `screenshots/` — real browser renders of the game (first by name is the cover).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see `LICENSE`.
