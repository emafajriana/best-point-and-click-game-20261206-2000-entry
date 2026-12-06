// logic-test.mjs — full play-through of Pulau Karang in Node (no browser):
// counts the content, walks every scene, solves all 19 combinations, talks
// to Sari through all 5 lines, warns the ship, and lights the lamp.
// Run: node logic-test.mjs
import { SCENES, SCENE_ORDER, COMBINATIONS, FEATS, ITEMS } from './game/src/data.js';
import { createGame, visitScene, strikeFeat, hasItem } from './game/src/state.js';
import { examine, combine, useOn, talkSari, talkRadio } from './game/src/puzzles.js';

let fails = 0;
function check(cond, label) {
  console.log((cond ? 'PASS' : 'FAIL') + ' ' + label);
  if (!cond) fails++;
}

// ---- counted depth ----
const hotspots = Object.values(SCENES).flatMap((s) => s.hotspots);
check(SCENE_ORDER.length === 8, `scenes = 8 (got ${SCENE_ORDER.length})`);
check(hotspots.length === 21, `hotspots = 21 (got ${hotspots.length})`);
check(COMBINATIONS.length === 19, `combinations = 19 (got ${COMBINATIONS.length})`);
check(FEATS.length === 22, `feats = 22 (got ${FEATS.length})`);
check(new Set(hotspots.map((h) => h.id)).size === 21, 'hotspot ids unique');
check(new Set(COMBINATIONS.map((c) => c.id)).size === 19, 'combination ids unique');
check(new Set(FEATS.map((f) => f.id)).size === 22, 'feat ids unique');
for (const c of COMBINATIONS) {
  if (c.kind === 'combine') {
    check(!!ITEMS[c.a] && !!ITEMS[c.b] && !!ITEMS[c.gives], `combo ${c.id} items exist`);
  } else {
    check(!!ITEMS[c.item] && hotspots.some((h) => h.id === c.hotspot), `combo ${c.id} item+hotspot exist`);
  }
}

// ---- full play-through ----
const g = createGame();
strikeFeat(g, 'first-steps');
check(g.inventory.join() === 'matches,lens-cloth', 'start inventory: matches + lens cloth');

// Jetty: tide chart + rope
examine(g, 'tide-chart');
examine(g, 'mooring-rope');
check(hasItem(g, 'tide-chart') && hasItem(g, 'rope'), 'took tide chart + rope');
// Beach: hook, examine pool + nest
visitScene(g, 'beach');
examine(g, 'wreck-timber');
examine(g, 'tide-pool');
examine(g, 'gulls-nest');
check(hasItem(g, 'hook'), 'took boat hook');
// Boathouse: lantern + bench (wrench, fuse, polish)
visitScene(g, 'boathouse');
examine(g, 'storm-lantern');
examine(g, 'tool-bench');
check(hasItem(g, 'storm-lantern') && hasItem(g, 'wrench') && hasItem(g, 'fuse') && hasItem(g, 'brass-polish'), 'boathouse haul complete');
// Base: plaque + winch + door; garden: well + herbs
visitScene(g, 'beach');
visitScene(g, 'base');
examine(g, 'plaque');
examine(g, 'iron-door');
examine(g, 'winch');
visitScene(g, 'garden');
examine(g, 'herb-bed');
check(hasItem(g, 'herb-bundle'), 'took herb bundle');
// c01 rope+hook, c02 grapple on well, c03 herbs on nest, c17 feather back, c18 grapple on rowboat
check(combine(g, 'rope', 'hook') === true, 'c01 rope+hook = grapple');
check(useOn(g, 'grapple', 'well') === true, 'c02 grapple fishes crank handle');
check(hasItem(g, 'crank-handle'), 'crank handle recovered');
check(useOn(g, 'herb-bundle', 'gulls-nest') === true, 'c03 gull befriended');
check(hasItem(g, 'gull-feather'), 'gull feather given');
visitScene(g, 'base');
visitScene(g, 'beach');
visitScene(g, 'jetty');
check(useOn(g, 'grapple', 'beached-rowboat') === true, 'c18 rowboat hauled to water');
// Cottage: logbook, drawer, Sari lines (feather line while still holding it)
visitScene(g, 'beach');
visitScene(g, 'base');
visitScene(g, 'cottage');
examine(g, 'logbook');
check(hasItem(g, 'logbook-page'), 'logbook page taken');
talkSari(g); // first
talkSari(g); // logbook
examine(g, 'drawer');
check(hasItem(g, 'wick') && hasItem(g, 'cellar-key'), 'drawer: wick + cellar key');
talkSari(g); // wick
talkSari(g); // feather — still holding it
check(g.sariLines.size === 4, `Sari lines so far: ${[...g.sariLines]}`);
check(useOn(g, 'tide-chart', 'logbook') === true, 'c16 tide chart + logbook');
// c17: return the feather to the nest (beach)
visitScene(g, 'base');
visitScene(g, 'beach');
check(useOn(g, 'gull-feather', 'gulls-nest') === true, 'c17 feather returned');
// c05 light the lantern (combine matches + storm-lantern)
check(combine(g, 'matches', 'storm-lantern') === true, 'c05 lantern lit');
check(hasItem(g, 'lit-lantern'), 'lit lantern in inventory');
// Cellar: unlock with key (c04), then oil (c06) + fuse (c07) by lantern light
visitScene(g, 'base');
check(useOn(g, 'cellar-key', 'iron-door') === true, 'c04 cellar unlocked');
visitScene(g, 'cellar');
check(useOn(g, 'lit-lantern', 'oil-drums') === true, 'c06 oil can filled');
check(hasItem(g, 'oil-can'), 'oil can in inventory');
check(useOn(g, 'fuse', 'fuse-box') === true, 'c07 fuse fitted, power restored');
check(g.flags['power-restored'] === true, 'power flag set');
// Radio: tune (c15) then hail the captain
visitScene(g, 'base');
visitScene(g, 'cottage');
check(useOn(g, 'logbook-page', 'radio') === true, 'c15 radio tuned to 2182');
talkRadio(g);
check(g.flags['ship-warned'] === true, 'ship warned on the radio');
talkSari(g); // feather line needs the feather — re-befriend? gull already gave feather once; c03 solved.
// Lamp room: polish (c08+c09), fill (c10), wick (c11), crank (c12+c13), winch (c14)
check(combine(g, 'lens-cloth', 'brass-polish') === true, 'c08 treated cloth');
visitScene(g, 'base');
visitScene(g, 'lamp');
check(useOn(g, 'treated-cloth', 'lens-prisms') === true, 'c09 lens polished');
check(useOn(g, 'oil-can', 'the-lamp') === true, 'c10 lamp filled');
check(useOn(g, 'wick', 'the-lamp') === true, 'c11 wick fitted');
check(useOn(g, 'wrench', 'crank') === true, 'c12 crank freed');
check(useOn(g, 'crank-handle', 'crank') === true, 'c13 crank handle fitted');
visitScene(g, 'base');
check(useOn(g, 'wrench', 'winch') === true, 'c14 winch repaired');
// Light it (c19) — the ending
visitScene(g, 'lamp');
check(useOn(g, 'matches', 'the-lamp') === true, 'c19 THE LAMP IS LIT');
check(g.won === true, 'game won');
check(g.solved.size === 19, `all 19 combinations solved (got ${g.solved.size})`);
check(g.score > 0, `score computed: ${g.score}`);
console.log('feats struck:', g.feats.size, [...g.feats].sort().join(', '));
console.log('examined hotspots:', g.examined.size, '/ 21');
console.log('visited scenes:', g.visited.size, '/ 8');
console.log('actions:', g.actions, 'score:', g.score);
// Sari's final line after the lamp is lit
visitScene(g, 'base');
visitScene(g, 'cottage');
talkSari(g);
console.log('Sari lines heard:', [...g.sariLines].join(', '));
check(g.sariLines.size === 5, 'all 5 Sari lines heard (Talker)');
check(g.feats.has('talker'), 'Talker feat struck');

// Full-examine pass: every hotspot, to verify Thorough Keeper
visitScene(g, 'base');
visitScene(g, 'lamp');
for (const id of ['the-lamp', 'lens-prisms', 'crank']) examine(g, id);
visitScene(g, 'base');
visitScene(g, 'garden');
for (const id of ['well', 'herb-bed']) examine(g, id);
visitScene(g, 'base');
visitScene(g, 'cellar');
for (const id of ['oil-drums', 'fuse-box']) examine(g, id);
visitScene(g, 'base');
visitScene(g, 'jetty');
for (const id of ['tide-chart', 'mooring-rope', 'beached-rowboat']) examine(g, id);
visitScene(g, 'beach');
for (const id of ['wreck-timber', 'tide-pool', 'gulls-nest']) examine(g, id);
visitScene(g, 'boathouse');
for (const id of ['storm-lantern', 'tool-bench']) examine(g, id);
visitScene(g, 'beach');
visitScene(g, 'base');
for (const id of ['iron-door', 'winch', 'plaque']) examine(g, id);
visitScene(g, 'cottage');
examine(g, 'radio');
check(g.examined.size === 21, `all 21 hotspots examined (got ${g.examined.size})`);
check(g.feats.has('thorough-keeper'), 'Thorough Keeper feat struck');
check(g.feats.has('storm-watcher'), 'Storm Watcher feat struck (all 8 scenes)');
check(g.feats.has('speed-keeper'), 'Speed Keeper feat struck (<=120 actions)');

// negative controls: wrong combos fail, repeat combos fail
const g2 = createGame();
check(combine(g2, 'matches', 'rope') === false, 'nonsense combine fails');
check(useOn(g2, 'rope', 'the-lamp') === false, 'wrong use fails');
check(useOn(g2, 'matches', 'the-lamp') === false, 'lighting an unready lamp fails');

console.log(fails === 0 ? 'LOGIC TEST: ALL PASS' : `LOGIC TEST: ${fails} FAILURES`);
process.exit(fails === 0 ? 0 : 1);
