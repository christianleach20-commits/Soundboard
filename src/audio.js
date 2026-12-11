// Shared audio engine: one AudioContext, one master volume, and a registry of
// live sources so "Stop all" can silence everything instantly.

let ac = null;
let master = null;
const live = new Set();

export function audio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain();
    master.gain.value = 0.7;
    master.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return { ac, out: master, t: ac.currentTime };
}

export function setVolume(v) {
  audio();
  master.gain.setTargetAtTime(v, ac.currentTime, 0.02);
}

function track(src) {
  live.add(src);
  src.addEventListener('ended', () => live.delete(src));
  return src;
}

export function stopAll() {
  for (const src of live) {
    try { src.stop(); } catch { /* already stopped */ }
  }
  live.clear();
}

/**
 * Play a tone.
 * opts: freq | [from, to], type, start, dur, vol, attack, release, slide ('lin'|'exp'), dest, vibrato {rate, depth}
 */
export function tone(opts) {
  const { ac, out, t } = audio();
  const {
    freq = 440, type = 'sine', start = 0, dur = 0.3, vol = 0.3,
    attack = 0.01, release = 0.05, slide = 'exp', dest = out, vibrato,
  } = opts;
  const t0 = t + start;
  const osc = track(ac.createOscillator());
  const g = ac.createGain();
  osc.type = type;
  if (Array.isArray(freq)) {
    osc.frequency.setValueAtTime(freq[0], t0);
    if (slide === 'exp') osc.frequency.exponentialRampToValueAtTime(freq[1], t0 + dur);
    else osc.frequency.linearRampToValueAtTime(freq[1], t0 + dur);
  } else {
    osc.frequency.setValueAtTime(freq, t0);
  }
  if (vibrato) {
    const lfo = track(ac.createOscillator());
    const lg = ac.createGain();
    lfo.frequency.value = vibrato.rate;
    lg.gain.value = vibrato.depth;
    lfo.connect(lg).connect(osc.frequency);
    lfo.start(t0);
    lfo.stop(t0 + dur + release + 0.05);
  }
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + attack);
  g.gain.setValueAtTime(vol, t0 + Math.max(attack, dur - release));
  g.gain.linearRampToValueAtTime(0, t0 + dur + release);
  osc.connect(g).connect(dest);
  osc.start(t0);
  osc.stop(t0 + dur + release + 0.05);
  return osc;
}

/** Play filtered white noise. opts: start, dur, vol, filter ('lowpass'|'highpass'|'bandpass'), cutoff | [from,to], q, decay */
export function noise(opts) {
  const { ac, out, t } = audio();
  const {
    start = 0, dur = 0.3, vol = 0.3, filter = 'lowpass', cutoff = 2000, q = 1,
    decay = 2, dest = out,
  } = opts;
  const t0 = t + start;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  const src = track(ac.createBufferSource());
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = filter;
  f.Q.value = q;
  if (Array.isArray(cutoff)) {
    f.frequency.setValueAtTime(cutoff[0], t0);
    f.frequency.exponentialRampToValueAtTime(cutoff[1], t0 + dur);
  } else {
    f.frequency.value = cutoff;
  }
  const g = ac.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(dest);
  src.start(t0);
  return src;
}

/** A gritty distortion bus; returns a node to use as `dest`. */
export function distortion(amount = 50) {
  const { ac, out } = audio();
  const ws = ac.createWaveShaper();
  const n = 1024;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  ws.curve = curve;
  ws.connect(out);
  return ws;
}

const decoded = new Map();

/** Play an uploaded clip (ArrayBuffer), caching the decoded audio by id. */
export async function playBuffer(id, arrayBuffer) {
  const { ac, out } = audio();
  let buf = decoded.get(id);
  if (!buf) {
    buf = await ac.decodeAudioData(arrayBuffer.slice(0));
    decoded.set(id, buf);
  }
  const src = track(ac.createBufferSource());
  src.buffer = buf;
  src.connect(out);
  src.start();
  return buf.duration;
}

export function forgetBuffer(id) {
  decoded.delete(id);
}

/** Vowel-ish formant filter bank to make buzzy tones sound more "voiced". Returns a node to use as `dest`. */
export function formant([f1, f2]) {
  const { ac, out } = audio();
  const input = ac.createGain();
  [f1, f2].forEach((f, i) => {
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f;
    bp.Q.value = 5;
    const g = ac.createGain();
    g.gain.value = i === 0 ? 2.5 : 1.5;
    input.connect(bp).connect(g).connect(out);
  });
  const dry = ac.createGain();
  dry.gain.value = 0.3;
  input.connect(dry).connect(out);
  return input;
}
