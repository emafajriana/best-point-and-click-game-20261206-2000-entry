// inventory.js — the strip at the bottom of the screen: select an item,
// combine two, or use one on a hotspot. Pure logic over the state module;
// render.js draws the strip, input.js routes the clicks.
import { ITEMS, COMBINATIONS } from './data.js';
import { hasItem } from './state.js';
import { combine, useOn } from './puzzles.js';

// Click an inventory slot: select it, or combine it with the selected one.
export function clickInventory(g, itemId) {
  if (!hasItem(g, itemId)) return null;
  if (!g.selected) {
    g.selected = itemId;
    return { kind: 'select', item: itemId };
  }
  if (g.selected === itemId) {
    g.selected = null;
    return { kind: 'deselect', item: itemId };
  }
  const a = g.selected;
  g.selected = null;
  const ok = combine(g, a, itemId);
  return { kind: ok ? 'combined' : 'no-combine', a, b: itemId };
}

// Click a hotspot while an item is selected: try to use it there.
export function clickHotspotWithItem(g, hotspotId) {
  if (!g.selected) return null;
  const item = g.selected;
  g.selected = null;
  const ok = useOn(g, item, hotspotId);
  return { kind: ok ? 'used' : 'no-use', item, hotspot: hotspotId };
}

// Which pairs in the current inventory are a real recipe? (hint for the
// "combine" glow — the game never lists recipes, but the strip warms up.)
export function knownPairs(g) {
  const pairs = [];
  for (const c of COMBINATIONS) {
    if (c.kind !== 'combine') continue;
    if (hasItem(g, c.a) && hasItem(g, c.b) && !g.solved.has(c.id)) pairs.push([c.a, c.b]);
  }
  return pairs;
}

export function itemLabel(id) {
  const it = ITEMS[id];
  return it ? `${it.icon} ${it.name}` : id;
}
