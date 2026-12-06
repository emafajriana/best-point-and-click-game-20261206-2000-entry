// audio.js — the synthesized sound box. No audio files: every sound is a
// WebAudio oscillator, so the game stays offline and self-contained.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.08, when = 0) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t = ac.currentTime + when;
  const o = ac.createOscillator();
  const gn = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  gn.gain.setValueAtTime(vol, t);
  gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(gn).connect(ac.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export function clickSound() { tone(660, 0.06, 'triangle', 0.05); }
export function pickupSound() { tone(520, 0.09, 'sine', 0.07); tone(780, 0.12, 'sine', 0.06, 0.07); }
export function solveSound() { tone(523, 0.12, 'sine', 0.08); tone(659, 0.12, 'sine', 0.08, 0.1); tone(784, 0.2, 'sine', 0.08, 0.2); }
export function featSound() { tone(880, 0.1, 'triangle', 0.07); tone(1174, 0.18, 'triangle', 0.06, 0.09); }
export function failSound() { tone(180, 0.15, 'sawtooth', 0.04); }
export function winSound() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.25, 'sine', 0.08, i * 0.13));
}
export function waveSound() { tone(220, 0.4, 'sine', 0.03); tone(196, 0.5, 'sine', 0.03, 0.15); }
