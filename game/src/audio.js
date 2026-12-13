// audio.js — tiny WebAudio synth: splashes, reel clicks, a catch chime.
// No audio files, no network; everything is oscillators and filtered noise.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.15, freq = 900, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  cast() { noise(0.35, 0.06, 1600); tone(700, 0.3, 'sine', 0.04, 180); },
  plop() { tone(320, 0.16, 'sine', 0.14, 90); noise(0.18, 0.1, 700); },
  nibble() { tone(520, 0.07, 'triangle', 0.05); },
  bite() { tone(880, 0.12, 'square', 0.07); tone(1180, 0.16, 'square', 0.07, null, 0.1); noise(0.25, 0.16, 900); },
  hook() { noise(0.2, 0.18, 1200); tone(240, 0.2, 'triangle', 0.12, 420); },
  reelClick() { tone(1500 + Math.random() * 500, 0.03, 'square', 0.025); },
  surge() { tone(160, 0.35, 'sawtooth', 0.06, 90); noise(0.3, 0.1, 500); },
  snap() { noise(0.12, 0.22, 2600); tone(900, 0.25, 'sawtooth', 0.08, 140); },
  escape() { tone(500, 0.4, 'sine', 0.08, 160); noise(0.3, 0.08, 600); },
  caught(legendary = false) {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, 'triangle', 0.12, null, i * 0.11));
    if (legendary) [1319, 1568, 2093].forEach((f, i) => tone(f, 0.5, 'sine', 0.1, null, 0.45 + i * 0.14));
    noise(0.4, 0.12, 800);
  },
  coin() { tone(1320, 0.1, 'square', 0.05); tone(1760, 0.18, 'square', 0.05, null, 0.07); },
};
