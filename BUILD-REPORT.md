# Build report — best-point-and-click-game-20261206-2000

Entry: **The Last Light of Pulau Karang — 8 scenes, 21 clues, 19 combinations, 22 feats**

A browser point-and-click adventure built for the make.fun bounty
best-point-and-click-game-20261206-2000 (static files under `game/`, no
network, keyboard + mouse). You are Mira, the new keeper of a lighthouse
gone dark on Pulau Karang, a small island in the Java Sea. The freighter MV
Cahaya passes the reef at dawn; the old keeper has vanished, his
granddaughter Sari remembers everything you do, and the lamp must burn
again before first light.

## The world

One specific place, not a genre sampler: a lighthouse island at dusk, with
a jetty, a reef beach, a tower, a cottage, a garden well, a cellar and a
boat house — each scene its own painted place and story beat, not a reskin:

1. **The Jetty** — arrival; the tide chart and the mooring rope.
2. **The Beach & Reef** — wreck timber, a tide pool, a gull's nest.
3. **The Lighthouse Base** — the iron door, the seized winch, the 1911 plaque.
4. **The Lamp Room** — the dead lamp, the salt-filmed prisms, the crank.
5. **The Keeper's Cottage** — Sari, the logbook, the dead radio, the drawer.
6. **The Garden & Well** — the herb bed and the well with brass at the bottom.
7. **The Cellar** — oil drums and the fuse box, in pitch dark without a lantern.
8. **The Boat House** — the storm lantern and forty years of tools.

## Counted depth

- **8** scenes, each with its own sky, sea, ground and painted structures.
- **21** examinable hotspots, each with its own examine text; several hide
  items (tide chart, rope, boat hook, herbs, wick, cellar key, logbook page,
  wrench, fuse, brass polish, storm lantern).
- **19** combinations that chain into one another: knot the grapple and fish
  the crank handle out of the well, befriend the gull with basil, light the
  storm lantern to work the cellar, fit the fuse to restore power, tune the
  radio to 2182 kHz and warn the ship, polish the prisms, dress the lamp
  with oil and a fresh wick, free the crank, repair the winch — and only
  then strike the match.
- **22** feats struck from live flags, tallies and dialogue: *First Steps* to
  *Dawn Keeper*, including *Talker* (all five of Sari's lines), *Thorough
  Keeper* (all 21 hotspots), *Storm Watcher* (all 8 scenes) and *Speed
  Keeper* (light the lamp within 120 actions).

## Real systems

- **Navigation**: click exit arrows to walk between the 8 scenes; the
  cellar stays locked until the brass key turns.
- **Hotspots**: click to examine (every hotspot has its own text); the
  cellar is pitch dark until the storm lantern is lit.
- **Dialogue**: Sari's lines change with what you have done (logbook read,
  drawer opened, gull feather held, lamp lit); the radio captain answers
  once the circuit is restored and the frequency is dialled.
- **Inventory**: a strip with combine (two items) and use (item on hotspot);
  the matchbox is reusable, everything else is consumed where it should be.
- **Puzzle chain**: the lamp only lights when oil, wick, polished lens,
  fitted crank, restored power and repaired winch are all true — a real
  gate, not a single flag.
- **Score**: puzzles × 100 + feats × 50 + a time bonus, shown live in the
  top bar and on the ending screen with the full feat list.
- **Sound**: a synthesized WebAudio box (clicks, pickups, solves, feat
  stings, the win arpeggio) — no audio files.

## Bugs found and fixed while building

- Exits drawn at y 560–640 sat in the dialogue-box/inventory dead zone, so
  clicks on them were swallowed: all return exits moved into the scene area
  (y ≤ 530) and `pickAt` now checks hotspots and exits before the
  dialogue-box rejection.
- The matchbox was consumed by the first combine (lighting the lantern),
  leaving no match for the lamp: matches are now non-consumable, as a box
  should be.
- The ending screen's feat list wrapped to a third line that the sea band
  cut off: the list now fits above a lowered horizon, and the staged ending
  drives the real full win instead of hand-set flags, so its numbers are
  honest (19/19, 22/22, 92 actions, score 3372).
- The browser's own favicon 404 showed as a console error: the page now
  carries an inline `data:,` favicon, so the play pass reports zero errors.

## Screenshots

- `screenshots/1-jetty.jpg` (cover) — the jetty at arrival: painted scene,
  character, three hotspots, a dialogue line, inventory with two objects.
- `screenshots/2-cottage.jpg` — the cottage: Sari mid-conversation, logbook
  read, radio dead.
- `screenshots/3-lamp.jpg` — the lamp room mid-puzzle: oil in, wick fitted,
  lens polished, crank turning.
- `screenshots/4-dawn.jpg` — the ending: dawn, the beam sweeping, score
  3372, 19/19 puzzles, 22/22 feats.
