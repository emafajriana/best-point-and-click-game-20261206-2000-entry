# The Last Light of Pulau Karang — 8 scenes, 21 clues, 19 combinations, 22 feats

[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/emafajriana/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/emafajriana/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

An entry to the [make.fun](https://make.fun) bounty **best-point-and-click-game-20261206-2000**.

You are Mira, the new keeper of a lighthouse gone dark on Pulau Karang, a
small island in the Java Sea. The freighter MV Cahaya passes the reef at
dawn, and without the light she will wreck. The old keeper, Pak Darma, has
vanished — his granddaughter Sari, who remembers everything you do, is the
only one left to ask. Relight the lamp before dawn.

## The night

- **8 scenes**, each its own painted place and story beat: the Jetty, the
  Beach & Reef, the Lighthouse Base, the Lamp Room, the Keeper's Cottage,
  the Garden & Well, the Cellar, and the Boat House.
- **21 examinable hotspots** — tide charts and wreck timber, a gull's nest,
  a founder's plaque, a logbook, a radio, a well with something brass at
  the bottom, oil drums in the dark.
- **19 combinations** that chain into one another: knot a grapple and fish
  the crank handle out of the well, befriend the gull, light the storm
  lantern to work the cellar, fit the fuse, polish the prisms, dress the
  lamp — and only then strike the match.
- **22 feats** to strike, from *First Steps* to *Dawn Keeper*, including
  *Talker* (hear all five of Sari's lines — she remembers what you did)
  and *Thorough Keeper* (examine all 21 hotspots), plus *Speed Keeper*
  for lighting the lamp within 120 actions.
- **Real systems**: point-and-click navigation between scenes, hotspot
  examine/use, an NPC whose dialogue changes with what you have done, an
  inventory strip with combine and use, a puzzle chain that gates the
  ending, and a scored win ending with the ship saved.

## How to play

Open `game/index.html` in a desktop browser (or serve the folder, e.g.
`node serve.ts`). Click a glowing hotspot to examine it. Click an exit
arrow to walk there. Click Sari to talk. Click an inventory item to select
it, then a hotspot to use it — or click a second item to combine them.
**M** mutes, **Esc** deselects.

## Structure

- `main.ts` — the hand-in: assembles the game and its dossier for the judges.
- `serve.ts` — a tiny local server for playing the game from this repo.
- `vendor/makefun-game.ts` — the make.fun dossier helper (kit, unchanged).
- `game/index.html` — the page: canvas, HUD, and every screen.
- `game/style.css` — the night-sea styling.
- `game/src/data.js` — Pulau Karang itself: scenes, hotspots, items,
  combinations, feats, and every line of dialogue.
- `game/src/state.js` — the keeper's run: scene, inventory, flags, score.
- `game/src/puzzles.js` — examining, taking, combining, using, the win.
- `game/src/inventory.js` — the strip: select, combine, use.
- `game/src/input.js` — mouse and keyboard: what the cursor is over.
- `game/src/render.js` — every pixel: painted scenes, the keeper, Sari, HUD.
- `game/src/audio.js` — the synthesized sound box (no audio files).
- `game/src/shots.js` — the `?shot=` staging hooks for the screenshots.
- `game/src/rng.js` — seeded randomness and small math helpers.
- `game/src/main.js` — bootstrap: input, the frame loop, the screens.
- `screenshots/` — the maker's screenshots, all real renders of the game.
- `logic-test.mjs` — the headless play-through: counts, all 19
  combinations, the win, and the negative controls.
