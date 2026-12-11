import { tone, noise, distortion, formant } from './audio';

// Every sound is synthesized live with the Web Audio API, so there are no
// audio files to download. `dur` is roughly how long it lasts (seconds),
// used to light up the button while it plays.

export const categories = ['Reactions', 'Fails', 'Wins', 'Effects', 'Chaos'];

export const sounds = [
  // ── Reactions ──────────────────────────────────────────────
  {
    id: 'boom', name: 'Boom', emoji: '💥', color: '#ff4757', category: 'Reactions', dur: 1.2,
    play() {
      tone({ freq: [160, 30], type: 'sine', dur: 1.0, vol: 1, attack: 0.005, release: 0.2 });
      tone({ freq: [90, 25], type: 'triangle', dur: 0.9, vol: 0.6, attack: 0.005, release: 0.2 });
      noise({ dur: 0.25, vol: 0.5, cutoff: [800, 60], decay: 3 });
    },
  },
  {
    id: 'bruh', name: 'Bruh', emoji: '😐', color: '#a4b0be', category: 'Reactions', dur: 0.6,
    play() {
      // A low, droopy vocal-ish "bruh": buzzy tone through a formant filter.
      tone({ freq: [140, 95], type: 'sawtooth', dur: 0.5, vol: 0.45, attack: 0.03, release: 0.1, slide: 'lin',
        dest: formant([700, 1100]) });
      noise({ dur: 0.08, vol: 0.2, filter: 'bandpass', cutoff: 1500, q: 2 });
    },
  },
  {
    id: 'dramatic', name: 'DUN DUN DUN', emoji: '😱', color: '#6c5ce7', category: 'Reactions', dur: 2.2,
    play() {
      [[196, 0, 0.35], [185, 0.45, 0.35], [147, 0.9, 1.1]].forEach(([f, s, d]) => {
        tone({ freq: f, type: 'sawtooth', start: s, dur: d, vol: 0.25, release: 0.2 });
        tone({ freq: f / 2, type: 'square', start: s, dur: d, vol: 0.15, release: 0.2 });
      });
      noise({ start: 0.9, dur: 1.2, vol: 0.25, filter: 'lowpass', cutoff: 400, decay: 1.5 });
    },
  },
  {
    id: 'suspense', name: 'Suspense', emoji: '🤨', color: '#e17055', category: 'Reactions', dur: 2.2,
    play() {
      // Eyebrow-raise: tense tremolo string swell
      tone({ freq: 233, type: 'sawtooth', dur: 2, vol: 0.18, attack: 1.2, release: 0.2, vibrato: { rate: 7, depth: 4 } });
      tone({ freq: 247, type: 'sawtooth', dur: 2, vol: 0.14, attack: 1.2, release: 0.2, vibrato: { rate: 6, depth: 3 } });
    },
  },
  {
    id: 'wow', name: 'Woooow', emoji: '😮', color: '#fdcb6e', category: 'Reactions', dur: 1.3,
    play() {
      tone({ freq: [220, 440], type: 'sawtooth', dur: 0.5, vol: 0.3, slide: 'lin', dest: formant([400, 800]) });
      tone({ freq: [440, 330], type: 'sawtooth', start: 0.5, dur: 0.7, vol: 0.3, slide: 'lin', release: 0.2,
        dest: formant([800, 1200]), vibrato: { rate: 6, depth: 8 } });
    },
  },
  {
    id: 'record', name: 'Record Scratch', emoji: '💿', color: '#2d3436', category: 'Reactions', dur: 0.5,
    play() {
      noise({ dur: 0.18, vol: 0.6, filter: 'bandpass', cutoff: [3000, 600], q: 3, decay: 0.5 });
      noise({ start: 0.18, dur: 0.22, vol: 0.5, filter: 'bandpass', cutoff: [500, 2500], q: 3, decay: 1 });
    },
  },

  // ── Fails ──────────────────────────────────────────────────
  {
    id: 'sadtrombone', name: 'Sad Trombone', emoji: '🎺', color: '#ffa502', category: 'Fails', dur: 2.2,
    play() {
      [[311, 0, 0.35], [294, 0.4, 0.35], [277, 0.8, 0.35]].forEach(([f, s, d]) =>
        tone({ freq: f, type: 'sawtooth', start: s, dur: d, vol: 0.25, release: 0.08, dest: formant([600, 1000]) }));
      tone({ freq: 262, type: 'sawtooth', start: 1.2, dur: 0.9, vol: 0.25, release: 0.15,
        dest: formant([600, 1000]), vibrato: { rate: 5, depth: 10 } });
    },
  },
  {
    id: 'wompwomp', name: 'Womp Womp', emoji: '🐸', color: '#badc58', category: 'Fails', dur: 1.4,
    play() {
      [[220, 0], [196, 0.4], [165, 0.8]].forEach(([f, s]) =>
        tone({ freq: [f, f * 0.85], type: 'sawtooth', start: s, dur: s > 0.5 ? 0.5 : 0.3, vol: 0.28, slide: 'lin',
          dest: formant([500, 900]) }));
    },
  },
  {
    id: 'gameover', name: 'Game Over', emoji: '💀', color: '#636e72', category: 'Fails', dur: 1.5,
    play() {
      [392, 330, 262, 196].forEach((f, i) =>
        tone({ freq: f, type: 'square', start: i * 0.25, dur: i === 3 ? 0.5 : 0.2, vol: 0.18 }));
      tone({ freq: [196, 98], type: 'triangle', start: 1.0, dur: 0.45, vol: 0.3 });
    },
  },
  {
    id: 'buzzer', name: 'Wrong Buzzer', emoji: '❌', color: '#d63031', category: 'Fails', dur: 0.9,
    play() {
      tone({ freq: 110, type: 'sawtooth', dur: 0.8, vol: 0.35, dest: distortion(30) });
      tone({ freq: 116, type: 'square', dur: 0.8, vol: 0.2 });
    },
  },
  {
    id: 'error', name: 'Error Ding', emoji: '⚠️', color: '#0984e3', category: 'Fails', dur: 0.6,
    play() {
      tone({ freq: 880, type: 'triangle', dur: 0.08, vol: 0.3, release: 0.25 });
      tone({ freq: 587, type: 'triangle', start: 0.12, dur: 0.1, vol: 0.3, release: 0.35 });
    },
  },
  {
    id: 'nope', name: 'Nope', emoji: '🚫', color: '#ee5a24', category: 'Fails', dur: 0.5,
    play() {
      tone({ freq: [500, 180], type: 'square', dur: 0.35, vol: 0.25, slide: 'lin' });
      tone({ freq: [503, 182], type: 'square', dur: 0.35, vol: 0.15, slide: 'lin' });
    },
  },

  // ── Wins ───────────────────────────────────────────────────
  {
    id: 'airhorn', name: 'Air Horn', emoji: '📯', color: '#ff6b81', category: 'Wins', dur: 1.6,
    play() {
      const d = distortion(80);
      [[0, 0.15], [0.2, 0.15], [0.4, 1.0]].forEach(([s, len]) => {
        [440, 554, 659].forEach((f) =>
          tone({ freq: [f * 0.97, f], type: 'sawtooth', start: s, dur: len, vol: 0.14, attack: 0.02, release: 0.08, dest: d }));
      });
    },
  },
  {
    id: 'coin', name: 'Coin', emoji: '🪙', color: '#f9ca24', category: 'Wins', dur: 0.6,
    play() {
      tone({ freq: 988, type: 'square', dur: 0.07, vol: 0.18, release: 0.01 });
      tone({ freq: 1319, type: 'square', start: 0.07, dur: 0.35, vol: 0.18, release: 0.15 });
    },
  },
  {
    id: 'levelup', name: 'Level Up', emoji: '⬆️', color: '#a29bfe', category: 'Wins', dur: 0.9,
    play() {
      [523, 659, 784, 1047, 1319, 1568].forEach((f, i) =>
        tone({ freq: f, type: 'square', start: i * 0.08, dur: 0.08, vol: 0.14, release: i === 5 ? 0.3 : 0.02 }));
    },
  },
  {
    id: 'fanfare', name: 'Fanfare', emoji: '🏆', color: '#fd9644', category: 'Wins', dur: 1.6,
    play() {
      const notes = [[523, 0, 0.12], [523, 0.15, 0.12], [523, 0.3, 0.12], [523, 0.45, 0.35], [415, 0.85, 0.3], [466, 1.0, 0.3], [523, 1.15, 0.4]];
      notes.forEach(([f, s, d]) => {
        tone({ freq: f, type: 'sawtooth', start: s, dur: d, vol: 0.14, release: 0.05, dest: formant([1200, 2400]) });
        tone({ freq: f * 1.5, type: 'square', start: s, dur: d, vol: 0.05 });
      });
    },
  },
  {
    id: 'chaching', name: 'Cha-Ching', emoji: '💰', color: '#20bf6b', category: 'Wins', dur: 1.0,
    play() {
      noise({ dur: 0.12, vol: 0.4, filter: 'highpass', cutoff: 3000, decay: 2 });
      [2093, 2637, 3136].forEach((f, i) =>
        tone({ freq: f, type: 'triangle', start: 0.12 + i * 0.03, dur: 0.05, vol: 0.2, release: 0.7 }));
    },
  },
  {
    id: 'applause', name: 'Applause', emoji: '👏', color: '#e84393', category: 'Wins', dur: 2.5,
    play() {
      for (let i = 0; i < 70; i++) {
        noise({ start: Math.random() * 2.2, dur: 0.04, vol: 0.25 + Math.random() * 0.25, filter: 'bandpass',
          cutoff: 1200 + Math.random() * 2000, q: 1.5, decay: 4 });
      }
    },
  },

  // ── Effects ────────────────────────────────────────────────
  {
    id: 'rimshot', name: 'Ba Dum Tss', emoji: '🥁', color: '#1e90ff', category: 'Effects', dur: 1.2,
    play() {
      noise({ dur: 0.15, vol: 0.5, filter: 'bandpass', cutoff: 1800, decay: 3 });
      tone({ freq: [200, 120], type: 'triangle', dur: 0.1, vol: 0.4 });
      tone({ freq: [80, 45], type: 'sine', start: 0.2, dur: 0.25, vol: 0.8 });
      noise({ start: 0.45, dur: 0.7, vol: 0.4, filter: 'highpass', cutoff: 7000, decay: 2 });
    },
  },
  {
    id: 'bonk', name: 'Bonk', emoji: '🔨', color: '#b8e994', category: 'Effects', dur: 0.4,
    play() {
      tone({ freq: [520, 300], type: 'sine', dur: 0.15, vol: 0.7, attack: 0.002, release: 0.15 });
      tone({ freq: [1300, 700], type: 'triangle', dur: 0.05, vol: 0.3, attack: 0.002, release: 0.08 });
      noise({ dur: 0.04, vol: 0.4, filter: 'bandpass', cutoff: 2500, decay: 2 });
    },
  },
  {
    id: 'boing', name: 'Boing', emoji: '🦘', color: '#00b894', category: 'Effects', dur: 0.8,
    play() {
      tone({ freq: [150, 600], type: 'sine', dur: 0.6, vol: 0.4, slide: 'exp', release: 0.15,
        vibrato: { rate: 18, depth: 60 } });
    },
  },
  {
    id: 'slide', name: 'Slide Whistle', emoji: '🎢', color: '#00cec9', category: 'Effects', dur: 1.2,
    play() {
      tone({ freq: [400, 1600], type: 'sine', dur: 0.5, vol: 0.3, slide: 'lin' });
      tone({ freq: [1600, 300], type: 'sine', start: 0.5, dur: 0.6, vol: 0.3, slide: 'lin', release: 0.05 });
    },
  },
  {
    id: 'pop', name: 'Pop', emoji: '🫧', color: '#74b9ff', category: 'Effects', dur: 0.2,
    play() {
      tone({ freq: [400, 1400], type: 'sine', dur: 0.06, vol: 0.5, attack: 0.002, release: 0.04 });
    },
  },
  {
    id: 'ping', name: 'Ping', emoji: '🔔', color: '#81ecec', category: 'Effects', dur: 0.8,
    play() {
      [1047, 1319].forEach((f, i) => tone({ freq: f, type: 'sine', start: i * 0.13, dur: 0.02, vol: 0.35, release: 0.5 }));
    },
  },
  {
    id: 'laser', name: 'Pew Pew', emoji: '🔫', color: '#55efc4', category: 'Effects', dur: 0.6,
    play() {
      [0, 0.22].forEach((s) => tone({ freq: [1800, 200], type: 'square', start: s, dur: 0.18, vol: 0.18 }));
    },
  },

  // ── Chaos ──────────────────────────────────────────────────
  {
    id: 'fart', name: 'Fart', emoji: '💨', color: '#78e08f', category: 'Chaos', dur: 0.8,
    play() {
      tone({ freq: [110, 60], type: 'sawtooth', dur: 0.6, vol: 0.5, slide: 'lin', release: 0.1,
        vibrato: { rate: 28, depth: 45 }, dest: formant([300, 500]) });
      noise({ dur: 0.6, vol: 0.2, filter: 'lowpass', cutoff: 300, decay: 1 });
    },
  },
  {
    id: 'evillaugh', name: 'Evil Laugh', emoji: '😈', color: '#b71540', category: 'Chaos', dur: 1.8,
    play() {
      for (let i = 0; i < 8; i++) {
        const f = 240 - i * 8;
        tone({ freq: [f * 1.15, f], type: 'sawtooth', start: i * 0.2, dur: 0.12, vol: 0.3, attack: 0.02,
          dest: formant([700, 1100]) });
      }
    },
  },
  {
    id: 'siren', name: 'Siren', emoji: '🚨', color: '#ff3f34', category: 'Chaos', dur: 2.2,
    play() {
      for (let i = 0; i < 4; i++) {
        tone({ freq: [600, 1200], type: 'sawtooth', start: i * 0.5, dur: 0.25, vol: 0.12, slide: 'lin', release: 0 });
        tone({ freq: [1200, 600], type: 'sawtooth', start: i * 0.5 + 0.25, dur: 0.25, vol: 0.12, slide: 'lin', release: 0.02 });
      }
    },
  },
  {
    id: 'earrape', name: 'LOUD', emoji: '🔊', color: '#ff9f1a', category: 'Chaos', dur: 1.0,
    play() {
      const d = distortion(400);
      tone({ freq: 220, type: 'square', dur: 0.9, vol: 0.12, dest: d, vibrato: { rate: 9, depth: 30 } });
      tone({ freq: 330, type: 'sawtooth', dur: 0.9, vol: 0.12, dest: d });
    },
  },
  {
    id: 'dialup', name: 'Dial-Up', emoji: '📞', color: '#a55eea', category: 'Chaos', dur: 2.6,
    play() {
      [[350, 0], [440, 0]].forEach(([f]) => tone({ freq: f, dur: 0.4, vol: 0.12 }));
      tone({ freq: 2100, type: 'sine', start: 0.5, dur: 0.4, vol: 0.12 });
      tone({ freq: [980, 1650], type: 'square', start: 1.0, dur: 0.3, vol: 0.06, vibrato: { rate: 40, depth: 300 } });
      noise({ start: 1.3, dur: 1.2, vol: 0.25, filter: 'bandpass', cutoff: 1800, q: 4, decay: 0.3 });
      tone({ freq: 1200, type: 'square', start: 1.3, dur: 1.1, vol: 0.05, vibrato: { rate: 23, depth: 500 } });
    },
  },
  {
    id: 'cricket', name: 'Crickets', emoji: '🦗', color: '#6ab04c', category: 'Chaos', dur: 2.0,
    play() {
      for (let c = 0; c < 4; c++) {
        for (let i = 0; i < 4; i++) {
          tone({ freq: 4500, type: 'sine', start: c * 0.5 + i * 0.04, dur: 0.02, vol: 0.12, attack: 0.003, release: 0.01 });
        }
      }
    },
  },
];
