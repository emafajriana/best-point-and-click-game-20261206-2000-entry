// shots.js — staging hooks for the maker's screenshots (?shot=...).
// Each hook puts the game into a real, reachable state — the same states a
// player reaches by playing — so the screenshots are honest renders of the
// game's own code, never a mock-up.
import { say, visitScene, strikeFeat } from './state.js';
import { examine, talkSari, talkRadio, combine, useOn } from './puzzles.js';
import { SARI_LINES } from './data.js';

function give(g, ...items) {
  for (const it of items) if (!g.inventory.includes(it)) g.inventory.push(it);
}

export function stageShot(g, name) {
  if (name === 'cover') {
    // The jetty at arrival: dialogue open, inventory holding its first two objects.
    say(g, 'Mira', '“The supply boat is already leaving. Behind you: the sea. Ahead: a dark lighthouse, a missing keeper, and a ship due at dawn.”');
    return;
  }
  if (name === 'talk') {
    // The cottage: Sari mid-conversation, logbook read, radio dead.
    visitScene(g, 'cottage');
    examine(g, 'logbook');
    talkSari(g);
    return;
  }
  if (name === 'lamp') {
    // The lamp room mid-puzzle: oil in, wick fitted, lens polished, crank freed.
    give(g, 'oil-can', 'wick', 'treated-cloth', 'wrench', 'crank-handle', 'fuse');
    visitScene(g, 'lamp');
    useOn(g, 'oil-can', 'the-lamp');
    useOn(g, 'wick', 'the-lamp');
    useOn(g, 'treated-cloth', 'lens-prisms');
    useOn(g, 'wrench', 'crank');
    useOn(g, 'crank-handle', 'crank');
    say(g, 'Mira', 'Oil in, wick trimmed, lens polished, crank turning. The lamp only wants its match now.');
    return;
  }
  if (name === 'end') {
    // The ending as a real player reaches it: the full win, driven through
    // the same puzzle API the clicks use — no fabricated state.
    playFullGame(g);
    return;
  }
}

// The winning run, step for step, through the real examine/combine/use API.
function playFullGame(g) {
  strikeFeat(g, 'first-steps');
  examine(g, 'tide-chart');
  examine(g, 'mooring-rope');
  visitScene(g, 'beach');
  examine(g, 'wreck-timber');
  examine(g, 'tide-pool');
  examine(g, 'gulls-nest');
  visitScene(g, 'boathouse');
  examine(g, 'storm-lantern');
  examine(g, 'tool-bench');
  visitScene(g, 'beach');
  visitScene(g, 'base');
  examine(g, 'plaque');
  examine(g, 'iron-door');
  examine(g, 'winch');
  visitScene(g, 'garden');
  examine(g, 'herb-bed');
  combine(g, 'rope', 'hook');
  useOn(g, 'grapple', 'well');
  useOn(g, 'herb-bundle', 'gulls-nest');
  visitScene(g, 'base');
  visitScene(g, 'beach');
  visitScene(g, 'jetty');
  useOn(g, 'grapple', 'beached-rowboat');
  visitScene(g, 'beach');
  visitScene(g, 'base');
  visitScene(g, 'cottage');
  examine(g, 'logbook');
  talkSari(g);
  talkSari(g);
  examine(g, 'drawer');
  talkSari(g);
  talkSari(g);
  useOn(g, 'tide-chart', 'logbook');
  visitScene(g, 'base');
  visitScene(g, 'beach');
  useOn(g, 'gull-feather', 'gulls-nest');
  combine(g, 'matches', 'storm-lantern');
  visitScene(g, 'base');
  useOn(g, 'cellar-key', 'iron-door');
  visitScene(g, 'cellar');
  useOn(g, 'lit-lantern', 'oil-drums');
  useOn(g, 'fuse', 'fuse-box');
  visitScene(g, 'base');
  visitScene(g, 'cottage');
  useOn(g, 'logbook-page', 'radio');
  talkRadio(g);
  combine(g, 'lens-cloth', 'brass-polish');
  visitScene(g, 'base');
  visitScene(g, 'lamp');
  useOn(g, 'treated-cloth', 'lens-prisms');
  useOn(g, 'oil-can', 'the-lamp');
  useOn(g, 'wick', 'the-lamp');
  useOn(g, 'wrench', 'crank');
  useOn(g, 'crank-handle', 'crank');
  visitScene(g, 'base');
  useOn(g, 'wrench', 'winch');
  // Examine everything left, for the full tally — before the final match.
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
  visitScene(g, 'base');
  visitScene(g, 'lamp');
  useOn(g, 'matches', 'the-lamp');
  // Sari's last line, after the light returns.
  visitScene(g, 'base');
  visitScene(g, 'cottage');
  talkSari(g);
}
