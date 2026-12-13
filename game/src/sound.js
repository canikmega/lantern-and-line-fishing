// Synthesized sound: no audio files, everything is WebAudio oscillators
// and filtered noise, started on the first user gesture.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noise(0.35, 0.05, 1600); tone(520, 0.3, 'sine', 0.03, 240); },
  plop() { tone(300, 0.16, 'sine', 0.1, 90); noise(0.12, 0.06, 700); },
  nibble() { tone(880, 0.07, 'triangle', 0.05); },
  bite() { tone(1180, 0.12, 'triangle', 0.12); tone(1560, 0.16, 'triangle', 0.1, null, 0.07); noise(0.2, 0.08, 1100); },
  hook() { noise(0.25, 0.1, 1300); tone(700, 0.2, 'sawtooth', 0.04, 1200); },
  splash() { noise(0.4, 0.12, 800); },
  snap() { noise(0.08, 0.16, 2600); tone(1400, 0.25, 'square', 0.05, 300, 0.02); },
  escape() { tone(500, 0.4, 'sine', 0.07, 180); noise(0.3, 0.05, 600, 0.05); },
  catchFish(big) {
    tone(660, 0.14, 'triangle', 0.1); tone(880, 0.16, 'triangle', 0.1, null, 0.1);
    tone(1320, 0.28, 'triangle', 0.1, null, 0.2);
    if (big) tone(1760, 0.4, 'triangle', 0.09, null, 0.34);
    noise(0.35, 0.07, 900);
  },
  coin() { tone(1560, 0.09, 'square', 0.045); tone(2090, 0.16, 'square', 0.04, null, 0.06); },
  buy() { sfx.coin(); tone(1040, 0.12, 'triangle', 0.07, null, 0.12); },
  deny() { tone(220, 0.18, 'square', 0.05, 180); },
  order() { tone(880, 0.12, 'triangle', 0.09); tone(1174, 0.12, 'triangle', 0.09, null, 0.1); tone(1568, 0.3, 'triangle', 0.09, null, 0.2); },
  night() { tone(392, 0.7, 'sine', 0.06); tone(587, 0.9, 'sine', 0.05, null, 0.25); },
};
