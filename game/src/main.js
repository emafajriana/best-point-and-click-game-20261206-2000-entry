// main.js — bootstrap: canvas, frame loop, screens, and the click router.
// The game has three screens: title → play → ending. Everything the player
// does goes through the state/puzzle modules; this file only wires them up.
import { SCENES, INTRO_LINE } from './data.js';
import { createGame, say, strikeFeat, visitScene } from './state.js';
import { examine, talkSari, winGame } from './puzzles.js';
import { clickInventory, clickHotspotWithItem } from './inventory.js';
import { pickAt, cursorFor } from './input.js';
import { drawGame, drawTitle, drawEnding, W, H } from './render.js';
import { ensureAudio, clickSound, pickupSound, solveSound, featSound, failSound, winSound, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const g = createGame();
let screen = 'title'; // title | play | end
let hover = null;
let mouse = { x: 0, y: 0 };
let lastFeatCount = 0;

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function afterAction(wasSolved) {
  if (g.feats.size > lastFeatCount) {
    lastFeatCount = g.feats.size;
    featSound();
  } else if (wasSolved) solveSound();
  if (g.won && screen !== 'end') {
    screen = 'end';
    winSound();
  }
  announce(g.dialogue ? `${g.dialogue.speaker}: ${g.dialogue.text}` : '');
}

function startGame() {
  screen = 'play';
  strikeFeat(g, 'first-steps');
  lastFeatCount = g.feats.size;
  say(g, 'Mira', INTRO_LINE);
  ensureAudio();
  announce(g.dialogue.text);
}

function walkTo(exit) {
  if (exit.locked && !g.flags[`${exit.locked}-open`]) {
    say(g, 'Mira', 'Locked. The cellar door needs its brass key.');
    failSound();
    announce(g.dialogue.text);
    return;
  }
  visitScene(g, exit.to);
  clickSound();
  const s = SCENES[exit.to];
  say(g, 'Mira', s.blurb);
  announce(g.dialogue.text);
}

function onClick(x, y) {
  if (screen === 'title') { startGame(); return; }
  if (screen === 'end') {
    // play again: a fresh run in place
    const fresh = createGame();
    Object.assign(g, fresh);
    lastFeatCount = 0;
    startGame();
    return;
  }
  ensureAudio();
  const pick = pickAt(g, x, y);
  if (pick.type === 'none') return;
  if (pick.type === 'inventory') {
    const r = clickInventory(g, pick.id);
    if (r && r.kind === 'combined') afterAction(true);
    else if (r) clickSound();
    return;
  }
  if (pick.type === 'sari') {
    talkSari(g);
    afterAction(false);
    return;
  }
  if (pick.type === 'exit') { walkTo(pick.exit); return; }
  if (pick.type === 'hotspot') {
    const before = g.solved.size;
    if (g.selected) {
      const r = clickHotspotWithItem(g, pick.id);
      afterAction(g.solved.size > before);
      if (r && r.kind === 'no-use') failSound();
    } else {
      const invBefore = g.inventory.length;
      examine(g, pick.id);
      afterAction(g.solved.size > before);
      if (g.inventory.length > invBefore) pickupSound();
      else clickSound();
    }
  }
}

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * W;
  mouse.y = ((e.clientY - rect.top) / rect.height) * H;
  hover = screen === 'play' ? pickAt(g, mouse.x, mouse.y) : null;
  canvas.style.cursor = screen === 'play' ? cursorFor(hover, g) : 'pointer';
});
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * W;
  const y = ((e.clientY - rect.top) / rect.height) * H;
  onClick(x, y);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') {
    const m = toggleMute();
    say(g, 'Mira', m ? 'Sound off.' : 'Sound on.');
  }
  if (e.key === 'Escape') g.selected = null;
});

fitCanvas();
window.addEventListener('resize', fitCanvas);

// ?shot= staging for the maker's screenshots (see shots.js)
const params = new URLSearchParams(location.search);
if (params.has('shot')) {
  screen = 'play';
  stageShot(g, params.get('shot'));
  strikeFeat(g, 'first-steps');
  lastFeatCount = g.feats.size;
  if (g.won) screen = 'end';
}

let start = null;
function frame(ts) {
  if (start === null) start = ts;
  const t = (ts - start) / 1000;
  ctx.clearRect(0, 0, W, H);
  if (screen === 'title') drawTitle(ctx, t);
  else if (screen === 'end') drawEnding(ctx, g, t);
  else drawGame(ctx, g, { hover, mouse }, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for the headless play-through test: drive the game without a mouse.
window.__game = g;
window.__play = { startGame, onClick, examine, talkSari, visitScene };
