// input.js — mouse and keyboard: what the cursor is over, what a click does.
// Pure hit-testing over the state; main.js owns the canvas and the loop.
import { SCENES } from './data.js';
import { INV_Y } from './render.js';

const SLOT_W = 150;
const SLOT_X0 = 130;

export function pickAt(g, x, y) {
  // inventory strip
  if (y >= INV_Y + 12 && y <= INV_Y + 68) {
    const i = Math.floor((x - SLOT_X0) / (SLOT_W + 8));
    if (i >= 0 && i < g.inventory.length && x >= SLOT_X0 + i * (SLOT_W + 8)) {
      return { type: 'inventory', id: g.inventory[i] };
    }
    return { type: 'none' };
  }
  const s = SCENES[g.scene];
  // Sari, in the cottage
  if (g.scene === 'cottage' && Math.hypot(x - 760, y - 460) < 60) {
    return { type: 'sari' };
  }
  // hotspots first (they sit above exits)
  for (const h of s.hotspots) {
    if (Math.hypot(x - h.x, y - h.y) <= Math.max(h.r * 0.55, 34)) {
      return { type: 'hotspot', id: h.id };
    }
  }
  // exits
  for (const e of s.exits) {
    if (Math.hypot(x - e.x, y - e.y) <= 44) {
      return { type: 'exit', id: e.to, exit: e };
    }
  }
  // the dialogue box and the strip below it: nothing clickable down there
  return { type: 'none' };
}

export function cursorFor(pick, g) {
  if (!pick) return 'default';
  if (pick.type === 'hotspot') return g.selected ? 'copy' : 'pointer';
  if (pick.type === 'exit') return 'pointer';
  if (pick.type === 'inventory') return 'pointer';
  if (pick.type === 'sari') return 'pointer';
  return 'default';
}
