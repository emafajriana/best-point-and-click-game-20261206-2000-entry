// puzzles.js — examining, taking, combining, using, and the win.
// DOM-free: the logic test drives this module in Node.
import { SCENES, ITEMS, COMBINATIONS, SARI_LINES, CAPTAIN_LINES } from './data.js';
import { say, strikeFeat, hasItem, giveItem, takeItem, hotspot, canSeeInCellar, lampReady, computeScore } from './state.js';

function allHotspots() {
  return Object.values(SCENES).flatMap((s) => s.hotspots);
}

// ---- examine a hotspot ----
export function examine(g, hotspotId) {
  const found = hotspot(g, hotspotId);
  if (!found) return 'Nothing there.';
  const { hotspot: h } = found;
  g.actions += 1;
  g.examined.add(hotspotId);
  if (g.examined.size === 21) strikeFeat(g, 'thorough-keeper');

  // The cellar is pitch dark without the lit lantern.
  if (g.scene === 'cellar' && !hasItem(g, 'lit-lantern')) {
    say(g, 'Mira', 'It is pitch dark down here. I can hear the drums, but I cannot see a thing. I need light.');
    return g.dialogue.text;
  }
  // The radio answers when it has power and a frequency.
  if (hotspotId === 'radio') return talkRadio(g);
  // The drawer gives its contents on first look.
  if (hotspotId === 'drawer' && !g.taken.has('drawer')) {
    g.taken.add('drawer');
    giveItem(g, 'wick');
    giveItem(g, 'cellar-key');
    strikeFeat(g, 'drawer-raider');
    say(g, 'Mira', 'A fresh lamp wick, coiled neat — and a small brass key tagged “CELLAR”. Everything in its place, as always.');
    return g.dialogue.text;
  }
  // Taking from a hotspot with a take field.
  if (h.take && !g.taken.has(hotspotId)) {
    g.taken.add(hotspotId);
    const items = Array.isArray(h.take) ? h.take : [h.take];
    for (const it of items) giveItem(g, it);
    if (hotspotId === 'tide-chart') strikeFeat(g, 'tide-reader');
    if (hotspotId === 'wreck-timber') strikeFeat(g, 'wreck-diver');
    if (hotspotId === 'logbook') strikeFeat(g, 'logbook-reader');
    if (hotspotId === 'tool-bench') {
      giveItem(g, 'fuse');
      giveItem(g, 'brass-polish');
      say(g, 'Mira', 'The big wrench — and in the tin beside it, a spare fuse and brass polish. Forty years of keepers’ fixes, all in one handful.');
      return g.dialogue.text;
    }
    say(g, 'Mira', `Taken: ${items.map((i) => ITEMS[i].name).join(', ')}.`);
    return g.dialogue.text;
  }
  say(g, 'Mira', h.examine);
  return g.dialogue.text;
}

// ---- the radio: a dialogue puzzle, not a hotspot take ----
export function talkRadio(g) {
  if (!g.flags['power-restored']) {
    say(g, 'Mira', 'The radio is dead — the cottage runs off the lighthouse circuit, and the circuit is down.');
    return g.dialogue.text;
  }
  if (!g.flags['radio-tuned']) {
    say(g, 'Mira', 'The radio hums now, but the dial is anywhere. The logbook page has the frequency — 2182 kHz.');
    return g.dialogue.text;
  }
  if (!g.flags['ship-warned']) {
    g.flags['ship-warned'] = true;
    strikeFeat(g, 'radio-voice');
    say(g, 'Captain', CAPTAIN_LINES.answer);
    return g.dialogue.text;
  }
  say(g, 'Captain', CAPTAIN_LINES.saved);
  return g.dialogue.text;
}

// ---- talk to Sari (cottage NPC; she remembers) ----
// Lines are picked earliest-unseen-first, so every line stays reachable.
export function talkSari(g) {
  g.actions += 1;
  let key = null;
  if (!g.sariLines.has('first')) key = 'first';
  else if (g.examined.has('logbook') && !g.sariLines.has('logbook')) key = 'logbook';
  else if (g.taken.has('drawer') && !g.sariLines.has('wick')) key = 'wick';
  else if (hasItem(g, 'gull-feather') && !g.sariLines.has('feather')) key = 'feather';
  else if (g.flags['lamp-lit'] && !g.sariLines.has('lit')) key = 'lit';
  else key = 'first';
  g.sariLines.add(key);
  if (g.sariLines.size === 5) strikeFeat(g, 'talker');
  say(g, 'Sari', SARI_LINES[key]);
  return g.dialogue.text;
}

// ---- combine two inventory items ----
export function combine(g, a, b) {
  g.actions += 1;
  const combo = COMBINATIONS.find((c) => c.kind === 'combine' &&
    ((c.a === a && c.b === b) || (c.a === b && c.b === a)));
  if (!combo) {
    say(g, 'Mira', `Those two don’t go together — ${ITEMS[a].name} and ${ITEMS[b].name} have nothing to say to each other.`);
    return false;
  }
  if (g.solved.has(combo.id)) {
    say(g, 'Mira', 'Already done.');
    return false;
  }
  g.solved.add(combo.id);
  // Matches are a box, not a single match: the box stays in the pocket.
  if (a !== 'matches') takeItem(g, a);
  if (b !== 'matches') takeItem(g, b);
  giveItem(g, combo.gives);
  applyComboEffects(g, combo);
  say(g, 'Mira', combo.text);
  return true;
}

// ---- use an inventory item on a hotspot ----
export function useOn(g, item, hotspotId) {
  g.actions += 1;
  const combo = COMBINATIONS.find((c) => c.kind === 'use' && c.item === item && c.hotspot === hotspotId);
  if (!combo) {
    say(g, 'Mira', `That doesn’t work here — ${ITEMS[item].name} on the ${hotspotId.replace(/-/g, ' ')}.`);
    return false;
  }
  if (combo.needs) {
    if (combo.needs.scene && g.scene !== combo.needs.scene) {
      say(g, 'Mira', 'Not here. I need to be in the right place for that.');
      return false;
    }
    if (combo.needs.flag && !g.flags[combo.needs.flag]) {
      say(g, 'Mira', 'Something else has to happen first.');
      return false;
    }
    if (combo.needs.lit && !hasItem(g, 'lit-lantern')) {
      say(g, 'Mira', 'Too dark to work here. I need the lantern lit.');
      return false;
    }
  }
  if (g.solved.has(combo.id)) {
    say(g, 'Mira', 'Already done.');
    return false;
  }
  g.solved.add(combo.id);
  applyComboEffects(g, combo);
  say(g, 'Mira', combo.text);
  if (combo.final) return winGame(g);
  return true;
}

function applyComboEffects(g, combo) {
  switch (combo.id) {
    case 'c02': giveItem(g, 'crank-handle'); strikeFeat(g, 'well-diver'); break;
    case 'c03': giveItem(g, 'gull-feather'); strikeFeat(g, 'gull-friend'); break;
    case 'c04': g.flags['cellar-open'] = true; strikeFeat(g, 'cellar-opener'); break;
    case 'c05': takeItem(g, 'storm-lantern'); giveItem(g, 'lit-lantern'); strikeFeat(g, 'night-owl'); break;
    case 'c06': giveItem(g, 'oil-can'); strikeFeat(g, 'oil-baron'); break;
    case 'c07': g.flags['power-restored'] = true; strikeFeat(g, 'power-restored'); break;
    case 'c09': g.flags['lens-polished'] = true; strikeFeat(g, 'lens-polisher'); break;
    case 'c10':
      g.flags['lamp-filled'] = true;
      takeItem(g, 'oil-can');
      if (g.flags['lamp-wicked']) strikeFeat(g, 'lamp-dresser');
      break;
    case 'c11':
      g.flags['lamp-wicked'] = true;
      takeItem(g, 'wick');
      if (g.flags['lamp-filled']) strikeFeat(g, 'lamp-dresser');
      break;
    case 'c12': g.flags['crank-freed'] = true; break;
    case 'c13':
      g.flags['crank-fitted'] = true;
      takeItem(g, 'crank-handle');
      strikeFeat(g, 'crank-master');
      break;
    case 'c14': g.flags['winch-repaired'] = true; strikeFeat(g, 'winch-wright'); break;
    case 'c15': g.flags['radio-tuned'] = true; strikeFeat(g, 'route-scholar'); break;
    case 'c16': strikeFeat(g, 'route-scholar'); break;
    case 'c17': takeItem(g, 'gull-feather'); break;
    case 'c18':
      g.flags['boat-ready'] = true;
      break;
    default: break;
  }
  if (lampReady(g)) g.flags['lamp-ready'] = true;
}

// ---- the ending ----
export function winGame(g) {
  g.flags['lamp-lit'] = true;
  g.won = true;
  strikeFeat(g, 'dawn-keeper');
  if (g.actions <= 120) strikeFeat(g, 'speed-keeper');
  g.score = computeScore(g);
  say(g, 'Captain', CAPTAIN_LINES.saved);
  return true;
}

export function speedKeeperFeatId() { return 'speed-keeper'; }
export { allHotspots };
