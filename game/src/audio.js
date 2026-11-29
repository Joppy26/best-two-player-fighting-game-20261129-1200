// Ember Clash — every sound is synthesized with WebAudio. No audio files,
// no network. The context is created on the first key press or click, so
// browsers' autoplay rules are never in the way; if audio is unavailable
// the game simply stays silent.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
}

function tone(freqFrom, freqTo, dur, type, vol, delay = 0) {
  if (!ctx || !master) return;
  try {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // A sound failing must never break the fight.
  }
}

function noise(dur, filterFreq, vol, delay = 0) {
  if (!ctx || !master) return;
  try {
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(filter).connect(g).connect(master);
    src.start(t0);
  } catch {
    // Silent is fine.
  }
}

export const sfx = {
  /** A fist cutting air as a move starts. */
  swing() { noise(0.09, 900, 0.5); },
  /** A clean hit; strength 0 light, 1 medium, 2 heavy. */
  hit(strength = 0) {
    tone(180 - strength * 30, 55, 0.12 + strength * 0.04, 'sine', 0.9);
    noise(0.08 + strength * 0.03, 500 + strength * 200, 0.6 + strength * 0.25);
  },
  /** A blocked blow: a short metallic clink. */
  block() {
    tone(620, 420, 0.07, 'square', 0.25);
    noise(0.05, 2400, 0.3);
  },
  /** A jump's soft push-off. */
  jump() { noise(0.07, 500, 0.25); },
  /** Feet landing. */
  land() { noise(0.06, 300, 0.35); },
  /** A special move leaving the hands. */
  special() {
    tone(220, 880, 0.28, 'sawtooth', 0.3);
    noise(0.25, 1400, 0.4);
  },
  /** The round bell: two strikes. */
  bell() {
    tone(1180, 1180, 0.5, 'sine', 0.5);
    tone(1180, 1180, 0.7, 'sine', 0.4, 0.28);
    tone(1760, 1760, 0.4, 'sine', 0.2);
  },
  /** The knockout boom. */
  ko() {
    tone(120, 28, 0.7, 'sine', 1.0);
    noise(0.5, 220, 0.9);
    tone(60, 30, 0.9, 'triangle', 0.7, 0.05);
  },
  /** A menu click. */
  click() { tone(700, 900, 0.06, 'square', 0.2); },
};
