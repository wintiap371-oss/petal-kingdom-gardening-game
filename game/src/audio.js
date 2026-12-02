// audio.js — tiny WebAudio synth: plucks, chimes and a soft garden pad.
// No audio files: everything is synthesized, so the game loads nothing.

let ctx = null;
let muted = false;
let padNodes = null;
let unlocked = false; // audio starts only after a user gesture (no autoplay warnings)

function ensureCtx() {
  if (!unlocked) return null;
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function unlockAudio() {
  unlocked = true;
  const c = ensureCtx();
  if (c && c.state === 'suspended') c.resume();
}

export function isMuted() { return muted; }
export function toggleMute() {
  muted = !muted;
  if (muted) stopPad();
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  const t = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  plant() { tone(420, 0.12, 'triangle', 0.18); tone(630, 0.14, 'sine', 0.12, 0.05); },
  till() { tone(180, 0.1, 'square', 0.1); tone(120, 0.12, 'square', 0.1, 0.06); },
  water() { tone(900, 0.25, 'sine', 0.07, 0, 500); tone(1200, 0.2, 'sine', 0.05, 0.08, 700); },
  harvest() { tone(523, 0.12, 'triangle', 0.18); tone(659, 0.12, 'triangle', 0.18, 0.07); tone(784, 0.2, 'triangle', 0.2, 0.14); },
  coin() { tone(988, 0.1, 'sine', 0.16); tone(1319, 0.22, 'sine', 0.16, 0.08); },
  order() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.16, i * 0.09)); },
  cross() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'sine', 0.13, i * 0.07)); },
  levelup() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.25, 'triangle', 0.15, i * 0.1)); },
  click() { tone(700, 0.06, 'sine', 0.1); },
  error() { tone(220, 0.15, 'square', 0.07); },
  day() { tone(392, 0.2, 'sine', 0.12); tone(523, 0.25, 'sine', 0.12, 0.12); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, 'triangle', 0.16, i * 0.12)); },
};

// A gentle two-note pad that loops while playing.
export function startPad() {
  if (muted) return;
  const c = ensureCtx();
  if (!c || padNodes) return;
  const gain = c.createGain();
  gain.gain.value = 0.035;
  gain.connect(c.destination);
  const o1 = c.createOscillator(); o1.type = 'sine'; o1.frequency.value = 261.63;
  const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = 329.63;
  const o3 = c.createOscillator(); o3.type = 'triangle'; o3.frequency.value = 523.25;
  const g3 = c.createGain(); g3.gain.value = 0.3;
  o1.connect(gain); o2.connect(gain); o3.connect(g3); g3.connect(gain);
  o1.start(); o2.start(); o3.start();
  padNodes = { gain, oscs: [o1, o2, o3] };
}

export function stopPad() {
  if (!padNodes) return;
  try {
    padNodes.oscs.forEach((o) => o.stop());
    padNodes.gain.disconnect();
  } catch (e) { /* already stopped */ }
  padNodes = null;
}
