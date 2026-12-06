// render.js — every pixel: painted scenes, the keeper, the NPC, the HUD.
// Canvas 2D only, no images: each scene is drawn from gradients and shapes,
// so the game is a single self-contained page with no network requests.
import { SCENES, ITEMS, FEATS, COMBINATIONS } from './data.js';
import { clamp } from './rng.js';

export const W = 1280;
export const H = 720;
const SCENE_H = 560;
const DLG_Y = 560;
const INV_Y = 640;

function sky(ctx, colors, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.55, colors[1]);
  g.addColorStop(1, colors[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SCENE_H);
  // dusk stars, fading in with time
  ctx.fillStyle = 'rgba(255,255,240,0.8)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173 + 41) % W;
    const y = ((i * 97 + 13) % 150) + 8;
    const a = 0.25 + 0.35 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.globalAlpha = a;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r) {
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210,190,150,0.6)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.22, 0, Math.PI * 2);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
}

function sea(ctx, color, y0, t) {
  ctx.fillStyle = color;
  ctx.fillRect(0, y0, W, SCENE_H - y0);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = y0 + 14 + row * 18;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.2 + row * 2) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function ground(ctx, color, y0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, y0);
  ctx.lineTo(W, y0);
  ctx.lineTo(W, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fill();
}

function lighthouse(ctx, x, baseY, h, lit, t) {
  const wTop = 46;
  const wBot = 78;
  // tower
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath();
  ctx.moveTo(x - wBot / 2, baseY);
  ctx.lineTo(x - wTop / 2, baseY - h);
  ctx.lineTo(x + wTop / 2, baseY - h);
  ctx.lineTo(x + wBot / 2, baseY);
  ctx.closePath();
  ctx.fill();
  // red bands
  ctx.fillStyle = '#a83c2a';
  for (const [fy, fh] of [[0.18, 0.14], [0.52, 0.14]]) {
    const y = baseY - h * fy - h * fh;
    const wt = wBot + (wTop - wBot) * (fy + fh);
    const wb = wBot + (wTop - wBot) * fy;
    ctx.beginPath();
    ctx.moveTo(x - wb / 2, baseY - h * fy);
    ctx.lineTo(x - wt / 2, y);
    ctx.lineTo(x + wt / 2, y);
    ctx.lineTo(x + wb / 2, baseY - h * fy);
    ctx.closePath();
    ctx.fill();
  }
  // gallery + lamp room
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(x - 34, baseY - h - 26, 68, 26);
  ctx.fillStyle = lit ? '#ffe9a8' : '#3a3f4a';
  ctx.fillRect(x - 24, baseY - h - 52, 48, 26);
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath();
  ctx.moveTo(x - 30, baseY - h - 52);
  ctx.lineTo(x, baseY - h - 72);
  ctx.lineTo(x + 30, baseY - h - 52);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    // sweeping beam
    const ang = Math.sin(t * 0.5) * 0.5;
    ctx.save();
    ctx.translate(x, baseY - h - 40);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 620, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.55)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(620, -70);
    ctx.lineTo(620, 70);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,233,168,0.25)';
    ctx.beginPath();
    ctx.arc(x, baseY - h - 40, 60, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Mira, the keeper: small silhouette with a cloak and a satchel.
export function drawMira(ctx, x, y, t, withLantern) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(t * 2) * 1.5;
  ctx.translate(0, bob);
  ctx.fillStyle = '#1d2436';
  ctx.beginPath(); // cloak
  ctx.moveTo(-11, 0);
  ctx.lineTo(-7, -34);
  ctx.lineTo(7, -34);
  ctx.lineTo(11, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b48a'; // head
  ctx.beginPath();
  ctx.arc(0, -40, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c96f2e'; // hair
  ctx.beginPath();
  ctx.arc(0, -42, 7.5, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-7.5, -42, 3, 12);
  ctx.fillRect(4.5, -42, 3, 12);
  if (withLantern) {
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, -22);
    ctx.lineTo(18, -14);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,130,0.9)';
    ctx.beginPath();
    ctx.arc(19, -11, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Sari, the keeper's granddaughter: red scarf, arms crossed, unimpressed.
export function drawSari(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(t * 1.4 + 2) * 1;
  ctx.translate(0, bob);
  ctx.fillStyle = '#7a2e35'; // dress
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(-8, -36);
  ctx.lineTo(8, -36);
  ctx.lineTo(12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath();
  ctx.arc(0, -42, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20242e'; // hair
  ctx.beginPath();
  ctx.arc(0, -44, 7.5, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-7.5, -44, 3, 16);
  ctx.fillRect(4.5, -44, 3, 16);
  ctx.fillStyle = '#c93a3a'; // red scarf
  ctx.fillRect(-8, -36, 16, 4);
  ctx.restore();
}

function hotspotMarker(ctx, h, hovered, t, solved) {
  const pulse = 1 + 0.12 * Math.sin(t * 3 + h.x);
  ctx.save();
  ctx.strokeStyle = hovered ? '#ffd76a' : 'rgba(255,215,106,0.75)';
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.beginPath();
  ctx.arc(h.x, h.y, h.r * 0.42 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = hovered ? '#ffd76a' : 'rgba(255,215,106,0.9)';
  ctx.beginPath();
  ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
  ctx.fill();
  if (solved) {
    ctx.strokeStyle = '#7ddb8a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(h.x - 8, h.y);
    ctx.lineTo(h.x - 2, h.y + 6);
    ctx.lineTo(h.x + 9, h.y - 6);
    ctx.stroke();
  }
  ctx.restore();
}

function exitArrow(ctx, e, hovered) {
  ctx.save();
  ctx.fillStyle = hovered ? '#ffd76a' : 'rgba(232,221,200,0.85)';
  ctx.strokeStyle = hovered ? '#ffd76a' : 'rgba(232,221,200,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(e.x - 14, e.y);
  ctx.lineTo(e.x + 14, e.y);
  ctx.lineTo(e.x + 6, e.y - 7);
  ctx.moveTo(e.x + 14, e.y);
  ctx.lineTo(e.x + 6, e.y + 7);
  ctx.stroke();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(e.label, e.x, e.y + 26);
  ctx.restore();
}

export function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---- the 8 painted scenes ----
function paintJetty(ctx, g, t) {
  const s = SCENES.jetty;
  sky(ctx, s.sky, t);
  moon(ctx, 1050, 90, 34);
  sea(ctx, s.sea, 330, t);
  // jetty planks
  ctx.fillStyle = '#6a5138';
  ctx.beginPath();
  ctx.moveTo(80, 560); ctx.lineTo(560, 420); ctx.lineTo(640, 460); ctx.lineTo(180, 560);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(120 + i * 60, 548 - i * 18);
    ctx.lineTo(180 + i * 60, 528 - i * 18);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(150, 380, 14, 60); // post with the tide chart
  ctx.fillStyle = '#e8ddc8';
  ctx.fillRect(138, 330, 38, 52);
  ctx.fillStyle = '#2c2c34';
  ctx.font = '9px Georgia, serif';
  ctx.fillText('TIDE', 142, 344);
  ctx.fillText('03:40', 141, 356);
  // mooring rope coil
  ctx.strokeStyle = '#c9b083';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(420, 470, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(420, 470, 16, 0, Math.PI * 2); ctx.stroke();
  // beached rowboat
  ctx.fillStyle = '#7a5a3a';
  ctx.beginPath();
  ctx.moveTo(700, 540); ctx.lineTo(830, 540); ctx.lineTo(800, 505); ctx.lineTo(730, 505);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(720, 512, 90, 8);
  ground(ctx, s.ground, 545);
  lighthouse(ctx, 1080, 545, 300, g.flags['lamp-lit'], t);
  drawMira(ctx, 330, 500, t, g.inventory.includes('lit-lantern'));
}

function paintBeach(ctx, g, t) {
  const s = SCENES.beach;
  sky(ctx, s.sky, t);
  moon(ctx, 180, 80, 30);
  sea(ctx, s.sea, 300, t);
  // reef rocks
  ctx.fillStyle = '#2e2a26';
  for (const [x, y, r] of [[150, 340, 42], [230, 360, 30], [1050, 330, 48], [1130, 355, 30]]) {
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (const [x, y] of [[150, 330], [1050, 320]]) {
    ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
  }
  ground(ctx, s.ground, 420);
  // wreck timber
  ctx.fillStyle = '#5a4028';
  ctx.save();
  ctx.translate(300, 480); ctx.rotate(-0.25);
  ctx.fillRect(-70, -12, 140, 24);
  ctx.restore();
  ctx.strokeStyle = '#8a8a8a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(330, 470); ctx.lineTo(360, 440); ctx.stroke();
  // tide pool
  ctx.fillStyle = '#2a6a7a';
  ctx.beginPath(); ctx.ellipse(620, 560, 70, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cfe8ee';
  ctx.beginPath(); ctx.ellipse(600, 556, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
  // gull's nest
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath(); ctx.ellipse(950, 300, 46, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath(); ctx.ellipse(950, 288, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a83a';
  ctx.beginPath(); ctx.moveTo(966, 284); ctx.lineTo(978, 288); ctx.lineTo(966, 292); ctx.closePath(); ctx.fill();
  // boat house silhouette at the right
  ctx.fillStyle = '#3a2e22';
  ctx.fillRect(1120, 440, 120, 100);
  ctx.beginPath(); ctx.moveTo(1110, 440); ctx.lineTo(1180, 390); ctx.lineTo(1250, 440); ctx.closePath(); ctx.fill();
  lighthouse(ctx, 640, 420, 190, g.flags['lamp-lit'], t);
  drawMira(ctx, 480, 520, t, g.inventory.includes('lit-lantern'));
}

function paintBase(ctx, g, t) {
  const s = SCENES.base;
  sky(ctx, s.sky, t);
  moon(ctx, 1100, 80, 30);
  ground(ctx, s.ground, 380);
  // the tower, big
  lighthouse(ctx, 640, 560, 420, g.flags['lamp-lit'], t);
  // iron door
  ctx.fillStyle = '#2e4a3a';
  ctx.fillRect(600, 470, 80, 90);
  ctx.strokeStyle = '#c9b083';
  ctx.lineWidth = 3;
  ctx.strokeRect(600, 470, 80, 90);
  ctx.fillStyle = '#c9b083';
  ctx.beginPath(); ctx.arc(668, 515, 5, 0, Math.PI * 2); ctx.fill();
  // cellar door, low in the wall
  ctx.fillStyle = g.flags['cellar-open'] ? '#14100c' : '#3a2e22';
  ctx.fillRect(880, 520, 60, 40);
  ctx.strokeStyle = '#c9b083';
  ctx.strokeRect(880, 520, 60, 40);
  // winch
  ctx.strokeStyle = '#6a6a6a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(340, 560); ctx.lineTo(340, 470); ctx.lineTo(420, 470); ctx.stroke();
  ctx.fillStyle = '#8a8a8a';
  ctx.beginPath(); ctx.arc(380, 470, 18, 0, Math.PI * 2); ctx.fill();
  // plaque
  ctx.fillStyle = '#c9b083';
  ctx.fillRect(880, 360, 44, 34);
  ctx.fillStyle = '#2c2c34';
  ctx.font = '8px Georgia, serif';
  ctx.fillText('1911', 890, 380);
  // cottage + garden hints at the edges
  ctx.fillStyle = '#3a2e22';
  ctx.fillRect(1080, 480, 130, 80);
  ctx.beginPath(); ctx.moveTo(1070, 480); ctx.lineTo(1145, 430); ctx.lineTo(1220, 480); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(1120, 500, 18, 22);
  drawMira(ctx, 520, 560, t, g.inventory.includes('lit-lantern'));
}

function paintLamp(ctx, g, t) {
  const s = SCENES.lamp;
  sky(ctx, s.sky, t);
  moon(ctx, 1050, 90, 30);
  sea(ctx, s.sea, 380, t);
  ground(ctx, s.ground, 470);
  // gallery floor
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(0, 470, W, 90);
  // the great lens: concentric prisms
  const cx = 640;
  const cy = 300;
  const lit = g.flags['lamp-lit'];
  ctx.fillStyle = lit ? 'rgba(255,233,168,0.35)' : 'rgba(200,200,210,0.12)';
  ctx.beginPath(); ctx.arc(cx, cy, 150, 0, Math.PI * 2); ctx.fill();
  for (let r = 130; r > 20; r -= 22) {
    ctx.strokeStyle = lit ? 'rgba(255,233,168,0.85)' : 'rgba(220,225,235,0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
  // brass burner + reservoir below the lens
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(cx - 60, cy + 130, 120, 26);
  ctx.fillStyle = g.flags['lamp-filled'] ? '#3a6a4a' : '#4a3a2a';
  ctx.fillRect(cx - 44, cy + 156, 88, 22);
  ctx.fillStyle = '#c9b083';
  ctx.fillRect(cx - 6, cy + 96, 12, 40);
  if (lit) {
    ctx.fillStyle = '#ffdf7a';
    ctx.beginPath(); ctx.ellipse(cx, cy + 92, 10, 18, 0, 0, Math.PI * 2); ctx.fill();
    const beam = ctx.createLinearGradient(cx, cy, 1280, cy - 60);
    beam.addColorStop(0, 'rgba(255,233,168,0.5)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20); ctx.lineTo(1280, cy - 120); ctx.lineTo(1280, cy + 40); ctx.lineTo(cx, cy + 20);
    ctx.closePath(); ctx.fill();
  }
  // crank, right side
  ctx.strokeStyle = '#6a6a6a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(860, 360, 34, 0, Math.PI * 2); ctx.stroke();
  if (g.flags['crank-fitted']) {
    ctx.beginPath(); ctx.moveTo(860, 360); ctx.lineTo(910, 330); ctx.stroke();
    ctx.beginPath(); ctx.arc(912, 328, 8, 0, Math.PI * 2); ctx.stroke();
  }
  drawMira(ctx, 420, 540, t, g.inventory.includes('lit-lantern'));
}

function paintCottage(ctx, g, t) {
  const s = SCENES.cottage;
  sky(ctx, s.sky, t);
  ground(ctx, s.ground, 400);
  // cottage interior: warm wall, window, table
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(0, 120, W, 300);
  ctx.fillStyle = '#6a4a30';
  ctx.fillRect(0, 120, W, 14);
  // window with the night outside
  ctx.fillStyle = '#1f2c4e';
  ctx.fillRect(90, 170, 150, 120);
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath(); ctx.arc(200, 210, 18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 6;
  ctx.strokeRect(90, 170, 150, 120);
  ctx.beginPath(); ctx.moveTo(165, 170); ctx.lineTo(165, 290); ctx.moveTo(90, 230); ctx.lineTo(240, 230); ctx.stroke();
  // table with logbook + radio
  ctx.fillStyle = '#4a3020';
  ctx.fillRect(240, 380, 800, 20);
  ctx.fillRect(280, 400, 16, 90);
  ctx.fillRect(980, 400, 16, 90);
  // logbook
  ctx.fillStyle = '#e8ddc8';
  ctx.save();
  ctx.translate(320, 360); ctx.rotate(-0.08);
  ctx.fillRect(-40, -26, 80, 52);
  ctx.strokeStyle = '#2c2c34';
  ctx.strokeRect(-40, -26, 80, 52);
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, 26); ctx.stroke();
  ctx.restore();
  // radio set
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(580, 320, 130, 60);
  ctx.fillStyle = g.flags['power-restored'] ? '#7ddb8a' : '#3a3f4a';
  ctx.beginPath(); ctx.arc(610, 340, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9b083';
  ctx.fillRect(640, 332, 50, 8);
  ctx.strokeStyle = '#8a8a8a';
  ctx.beginPath(); ctx.moveTo(700, 320); ctx.lineTo(730, 260); ctx.stroke();
  // drawer
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(920, 330, 90, 60);
  ctx.strokeStyle = '#c9b083';
  ctx.strokeRect(920, 330, 90, 60);
  ctx.fillStyle = '#c9b083';
  ctx.beginPath(); ctx.arc(965, 360, 5, 0, Math.PI * 2); ctx.fill();
  drawSari(ctx, 760, 490, t);
  drawMira(ctx, 180, 500, t, g.inventory.includes('lit-lantern'));
}

function paintGarden(ctx, g, t) {
  const s = SCENES.garden;
  sky(ctx, s.sky, t);
  moon(ctx, 150, 80, 28);
  ground(ctx, s.ground, 360);
  // garden wall
  ctx.fillStyle = '#5a4a3a';
  ctx.fillRect(0, 340, W, 26);
  // well
  ctx.fillStyle = '#6a6a6a';
  ctx.fillRect(360, 330, 120, 80);
  ctx.fillStyle = '#0a0a12';
  ctx.beginPath(); ctx.ellipse(420, 340, 52, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(350, 300, 10, 50);
  ctx.fillRect(480, 300, 10, 50);
  ctx.beginPath(); ctx.moveTo(340, 300); ctx.lineTo(420, 260); ctx.lineTo(500, 300); ctx.closePath(); ctx.fill();
  // herb beds
  for (const [x, c] of [[860, '#3a7a3a'], [930, '#5a8a2a'], [1000, '#2a6a4a']]) {
    ctx.fillStyle = '#4a3626';
    ctx.fillRect(x - 40, 440, 80, 50);
    ctx.fillStyle = c;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(x - 28 + i * 14, 462, 9, 0, Math.PI * 2); ctx.fill();
    }
  }
  // chillies
  ctx.fillStyle = '#c93a3a';
  for (const [x, y] of [[870, 500], [900, 505], [1040, 500]]) {
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  }
  lighthouse(ctx, 1180, 360, 170, g.flags['lamp-lit'], t);
  drawMira(ctx, 560, 520, t, g.inventory.includes('lit-lantern'));
}

function paintCellar(ctx, g, t) {
  const s = SCENES.cellar;
  const lit = g.inventory.includes('lit-lantern');
  ctx.fillStyle = lit ? '#241c14' : '#0a0a0e';
  ctx.fillRect(0, 0, W, SCENE_H);
  if (lit) {
    const glow = ctx.createRadialGradient(420, 420, 20, 420, 420, 520);
    glow.addColorStop(0, 'rgba(255,210,120,0.28)');
    glow.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, SCENE_H);
  }
  // stone steps
  ctx.fillStyle = '#3a3630';
  for (let i = 0; i < 5; i++) ctx.fillRect(560 + i * 24, 480 - i * 16, 160, 16);
  // oil drums
  for (const [x, y] of [[380, 400], [450, 410], [340, 430]]) {
    ctx.fillStyle = lit ? '#5a2e2e' : '#241c1c';
    ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lit ? '#c9b083' : '#4a4038';
    ctx.font = '10px Georgia, serif';
    ctx.fillText('OIL', x - 10, y + 3);
  }
  // fuse box
  ctx.fillStyle = lit ? '#4a4a52' : '#1e1e24';
  ctx.fillRect(840, 320, 80, 90);
  ctx.strokeStyle = '#c9b083';
  ctx.strokeRect(840, 320, 80, 90);
  ctx.fillStyle = g.flags['power-restored'] ? '#7ddb8a' : '#c93a3a';
  ctx.beginPath(); ctx.arc(880, 350, 7, 0, Math.PI * 2); ctx.fill();
  if (!lit) {
    ctx.fillStyle = 'rgba(232,221,200,0.85)';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('It is pitch dark. You need light to work down here.', 640, 280);
    ctx.textAlign = 'left';
  }
  drawMira(ctx, 560, 520, t, lit);
}

function paintBoathouse(ctx, g, t) {
  const s = SCENES.boathouse;
  sky(ctx, s.sky, t);
  moon(ctx, 1100, 80, 28);
  ground(ctx, s.ground, 380);
  // boathouse: big timber frame
  ctx.fillStyle = '#3a2e22';
  ctx.fillRect(180, 220, 920, 260);
  ctx.fillStyle = '#2a2118';
  ctx.beginPath(); ctx.moveTo(160, 220); ctx.lineTo(640, 120); ctx.lineTo(1120, 220); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(180, 220); ctx.lineTo(180, 480); ctx.moveTo(1100, 220); ctx.lineTo(1100, 480); ctx.stroke();
  // hanging storm lantern
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(380, 220); ctx.lineTo(380, 300); ctx.stroke();
  ctx.fillStyle = '#c9a83a';
  ctx.fillRect(368, 300, 24, 40);
  ctx.fillStyle = 'rgba(255,220,130,0.7)';
  ctx.fillRect(372, 308, 16, 24);
  // tool bench
  ctx.fillStyle = '#4a3020';
  ctx.fillRect(820, 380, 220, 20);
  ctx.fillRect(840, 400, 14, 80);
  ctx.fillRect(1000, 400, 14, 80);
  ctx.fillStyle = '#8a8a8a';
  ctx.fillRect(860, 350, 60, 10);
  ctx.fillRect(940, 352, 40, 8);
  ctx.fillStyle = '#c9b083';
  ctx.fillRect(900, 366, 30, 14);
  // coiled rope + oars
  ctx.strokeStyle = '#c9b083';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(240, 430, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#7a5a3a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(1080, 300); ctx.lineTo(1080, 470); ctx.stroke();
  drawMira(ctx, 560, 520, t, g.inventory.includes('lit-lantern'));
}

const PAINTERS = {
  jetty: paintJetty, beach: paintBeach, base: paintBase, lamp: paintLamp,
  cottage: paintCottage, garden: paintGarden, cellar: paintCellar, boathouse: paintBoathouse,
};

// ---- HUD: top bar, dialogue box, inventory strip ----
function drawTopBar(ctx, g) {
  const s = SCENES[g.scene];
  ctx.fillStyle = 'rgba(10,10,16,0.72)';
  ctx.fillRect(0, 0, W, 34);
  ctx.fillStyle = '#e8ddc8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${s.name} — beat ${s.beat} of 8`, 14, 22);
  ctx.textAlign = 'right';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Puzzles ${g.solved.size}/19   Feats ${g.feats.size}/22   Score ${g.won ? g.score : '—'}`, W - 14, 22);
  ctx.textAlign = 'left';
}

function drawDialogue(ctx, g) {
  ctx.fillStyle = '#14141c';
  ctx.fillRect(0, DLG_Y, W, INV_Y - DLG_Y);
  ctx.strokeStyle = '#c9b083';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, DLG_Y + 1, W - 2, INV_Y - DLG_Y - 2);
  if (!g.dialogue) {
    ctx.fillStyle = '#8a8a9a';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Click a glowing hotspot to examine it. Click an exit arrow to walk there. Click Sari to talk.', 20, DLG_Y + 32);
    ctx.fillText('Select an inventory item, then click a hotspot to use it — or click a second item to combine them.', 20, DLG_Y + 58);
    return;
  }
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(g.dialogue.speaker, 20, DLG_Y + 24);
  ctx.fillStyle = '#e8ddc8';
  ctx.font = '16px Georgia, serif';
  const lines = wrapText(ctx, g.dialogue.text, W - 40);
  lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 20, DLG_Y + 50 + i * 22));
}

function drawInventory(ctx, g, ui) {
  ctx.fillStyle = '#1d1d26';
  ctx.fillRect(0, INV_Y, W, H - INV_Y);
  ctx.strokeStyle = '#c9b083';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, INV_Y);
  ctx.lineTo(W, INV_Y);
  ctx.stroke();
  ctx.fillStyle = '#e8ddc8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('INVENTORY', 14, INV_Y + 22);
  const slotW = 150;
  const slotH = 56;
  const x0 = 130;
  g.inventory.forEach((id, i) => {
    const x = x0 + i * (slotW + 8);
    const y = INV_Y + 12;
    const hovered = ui.hover && ui.hover.type === 'inventory' && ui.hover.id === id;
    const selected = g.selected === id;
    ctx.fillStyle = selected ? '#4a3a1a' : hovered ? '#2e2e3a' : '#262630';
    ctx.fillRect(x, y, slotW, slotH);
    ctx.strokeStyle = selected ? '#ffd76a' : '#5a5a6a';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(x, y, slotW, slotH);
    const it = ITEMS[id];
    ctx.font = '22px serif';
    ctx.fillText(it.icon, x + 10, y + 34);
    ctx.fillStyle = '#e8ddc8';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(it.name, x + 40, y + 24);
    ctx.fillStyle = '#8a8a9a';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(selected ? 'selected — click a hotspot' : 'click to select', x + 40, y + 42);
  });
  // hint of the night's task, right side
  ctx.fillStyle = '#8a8a9a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(g.flags['lamp-lit'] ? 'The lamp burns. The Cahaya is safe.' : 'Relight the lamp before dawn.', W - 16, INV_Y + 52);
  ctx.textAlign = 'left';
}

function drawHotspotsAndExits(ctx, g, ui, t) {
  const s = SCENES[g.scene];
  for (const h of s.hotspots) {
    const solved = hotspotSolved(g, h.id);
    const hovered = ui.hover && ui.hover.type === 'hotspot' && ui.hover.id === h.id;
    hotspotMarker(ctx, h, hovered, t, solved);
    if (hovered) {
      ctx.fillStyle = '#ffd76a';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(h.name, h.x, h.y - h.r * 0.42 - 12);
      ctx.textAlign = 'left';
    }
  }
  for (const e of s.exits) {
    const locked = e.locked && !g.flags[`${e.locked}-open`];
    if (locked) {
      ctx.fillStyle = 'rgba(232,221,200,0.6)';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🔒 ${e.label}`, e.x, e.y + 26);
      ctx.textAlign = 'left';
      continue;
    }
    const hovered = ui.hover && ui.hover.type === 'exit' && ui.hover.id === e.to;
    exitArrow(ctx, e, hovered);
  }
  // Sari is clickable in the cottage
  if (g.scene === 'cottage') {
    const hovered = ui.hover && ui.hover.type === 'sari';
    ctx.fillStyle = hovered ? '#ffd76a' : 'rgba(232,221,200,0.85)';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sari — talk', 760, 400);
    ctx.textAlign = 'left';
  }
}

function COMBO_FOR_HOTSPOT(hotspotId) {
  // a hotspot reads as "solved" once any solved combination used it
  return COMBINATIONS.some((c) => c.hotspot === hotspotId);
}

function hotspotSolved(g, hotspotId) {
  return [...g.solved].some((id) => {
    const c = COMBINATIONS.find((x) => x.id === id);
    return c && c.hotspot === hotspotId;
  });
}

// ---- title + ending screens ----
export function drawTitle(ctx, t) {
  ctx.fillStyle = '#1f2c4e';
  ctx.fillRect(0, 0, W, H);
  sky(ctx, ['#1f2c4e', '#54455f', '#c97e4e'], t);
  sea(ctx, '#1c3f52', 420, t);
  lighthouse(ctx, 960, 560, 380, false, t);
  ctx.fillStyle = '#e8ddc8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('The Last Light', 80, 170);
  ctx.fillText('of Pulau Karang', 80, 235);
  ctx.fillStyle = '#ffd76a';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('8 scenes · 21 clues · 19 combinations · 22 feats', 80, 285);
  ctx.fillStyle = '#e8ddc8';
  ctx.font = '17px Georgia, serif';
  const lines = [
    'You are Mira, the new keeper of a lighthouse gone dark.',
    'The freighter MV Cahaya passes the reef at dawn.',
    'Relight the lamp — or the sea takes her.',
  ];
  lines.forEach((ln, i) => ctx.fillText(ln, 80, 340 + i * 28));
  ctx.fillStyle = (Math.sin(t * 3) > 0) ? '#ffd76a' : '#e8ddc8';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Click to begin the night', 80, 480);
  ctx.fillStyle = '#8a8a9a';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Point and click · mouse to walk, examine and use · M mute', 80, 520);
}

export function drawEnding(ctx, g, t) {
  ctx.fillStyle = '#e8935a';
  ctx.fillRect(0, 0, W, H);
  sky(ctx, ['#e8935a', '#d99a6a', '#f4d9a0'], t);
  sea(ctx, '#3a6a7a', 500, t);
  ctx.fillStyle = '#c9a06a';
  ctx.fillRect(0, 560, W, H - 560);
  lighthouse(ctx, 960, 560, 380, true, t);
  ctx.fillStyle = '#2c2c34';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Dawn over Pulau Karang', 80, 140);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('The beam sweeps the reef. MV Cahaya passes safe.', 80, 185);
  ctx.fillText('Pak Darma’s light burns again — in your hands.', 80, 215);
  ctx.fillStyle = '#2c2c34';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`SCORE  ${g.score}`, 80, 285);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Puzzles solved  ${g.solved.size} / 19`, 80, 320);
  ctx.fillText(`Feats struck  ${g.feats.size} / 22`, 80, 348);
  ctx.fillText(`Actions taken  ${g.actions}`, 80, 376);
  ctx.fillText(`Hotspots examined  ${g.examined.size} / 21`, 80, 404);
  ctx.fillStyle = '#7a2e35';
  ctx.font = 'italic 16px Georgia, serif';
  const feats = [...g.feats].map((id) => FEATS.find((f) => f.id === id).name);
  const featLines = wrapText(ctx, 'Feats: ' + feats.join(' · '), 1120);
  featLines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 80, 438 + i * 22));
  ctx.fillStyle = '#2c2c34';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Click to play again', 80, 620);
}

// ---- main draw ----
export function drawGame(ctx, g, ui, t) {
  const s = SCENES[g.scene];
  PAINTERS[g.scene](ctx, g, t);
  drawHotspotsAndExits(ctx, g, ui, t);
  drawTopBar(ctx, g);
  drawDialogue(ctx, g);
  drawInventory(ctx, g, ui);
}

export { SCENE_H, DLG_Y, INV_Y };
