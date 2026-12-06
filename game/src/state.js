// state.js — the keeper's run: scene, inventory, flags, feats, score.
// DOM-free: the logic test drives this module in Node.
import { SCENES, ITEMS, COMBINATIONS, FEATS } from './data.js';

export function createGame() {
  return {
    scene: 'jetty',
    inventory: ['matches', 'lens-cloth'],
    flags: {},
    examined: new Set(),
    taken: new Set(),
    solved: new Set(),
    feats: new Set(),
    sariLines: new Set(),
    dialogue: null, // { speaker, text } shown in the dialogue box
    log: [],
    actions: 0,
    startedAt: Date.now(),
    won: false,
    score: 0,
    visited: new Set(['jetty']),
    selected: null, // selected inventory item (for use on a hotspot)
  };
}

export function say(g, speaker, text) {
  g.dialogue = { speaker, text };
  g.log.push(`${speaker}: ${text}`);
}

export function strikeFeat(g, id) {
  if (g.feats.has(id)) return false;
  g.feats.add(id);
  const f = FEATS.find((x) => x.id === id);
  g.log.push(`FEAT — ${f.name}: ${f.text}`);
  return true;
}

export function hasItem(g, id) {
  return g.inventory.includes(id);
}

export function giveItem(g, id) {
  if (!hasItem(g, id)) g.inventory.push(id);
}

export function takeItem(g, id) {
  const i = g.inventory.indexOf(id);
  if (i >= 0) g.inventory.splice(i, 1);
}

export function hotspot(g, id) {
  for (const s of Object.values(SCENES)) {
    const h = s.hotspots.find((x) => x.id === id);
    if (h) return { scene: s, hotspot: h };
  }
  return null;
}

export function sceneOf(g, hotspotId) {
  const found = hotspot(g, hotspotId);
  return found ? found.scene.id : null;
}

export function canSeeInCellar(g) {
  return g.scene !== 'cellar' || hasItem(g, 'lit-lantern');
}

export function lampReady(g) {
  return ['lamp-filled', 'lamp-wicked', 'lens-polished', 'crank-fitted', 'power-restored', 'winch-repaired']
    .every((f) => g.flags[f]);
}

export function computeScore(g) {
  const puzzles = g.solved.size;
  const feats = g.feats.size;
  const timeBonus = Math.max(0, 600 - g.actions * 2);
  return puzzles * 100 + feats * 50 + timeBonus;
}

export function visitScene(g, sceneId) {
  g.scene = sceneId;
  g.visited.add(sceneId);
  g.actions += 1;
  if (g.visited.size === 8) strikeFeat(g, 'storm-watcher');
}

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}
