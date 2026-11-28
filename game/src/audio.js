// Gobble Dash — all sound is synthesized with the WebAudio API. No audio files.
let audioContext = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

// A cheerful autumn pluck, banjo-ish: short triangle notes over a walking bass.
const MELODY = [523, 659, 784, 659, 587, 698, 880, 784, 659, 587, 523, 0, 440, 523, 659, 587];
const BASS = [131, 131, 175, 196, 165, 175, 196, 220, 175, 165, 131, 131, 110, 131, 165, 196];

export function ensureAudio() {
  if (!audioContext) {
    try { audioContext = new (window.AudioContext || window.webkitAudioContext)(); } catch { audioContext = null; }
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, start, dur, type, vol, slideTo) {
  if (!audioContext || muted || !freq) return;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain).connect(audioContext.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

export function playJump() {
  const ctx = ensureAudio(); if (!ctx) return;
  tone(320, ctx.currentTime, 0.16, 'sine', 0.22, 720);
}

export function playDoubleJump() {
  const ctx = ensureAudio(); if (!ctx) return;
  tone(520, ctx.currentTime, 0.14, 'sine', 0.2, 980);
}

export function playCorn() {
  const ctx = ensureAudio(); if (!ctx) return;
  const t = ctx.currentTime;
  tone(880, t, 0.09, 'triangle', 0.22);
  tone(1318, t + 0.07, 0.12, 'triangle', 0.2);
}

export function playGobble() {
  const ctx = ensureAudio(); if (!ctx) return;
  const t = ctx.currentTime;
  // Three quick descending gobbles: a turkey's own war cry.
  [0, 0.11, 0.22].forEach((off, i) => {
    tone(420 - i * 60, t + off, 0.1, 'sawtooth', 0.1, 240 - i * 30);
  });
}

export function playThud() {
  const ctx = ensureAudio(); if (!ctx) return;
  tone(140, ctx.currentTime, 0.22, 'square', 0.25, 60);
}

export function playSpotted() {
  const ctx = ensureAudio(); if (!ctx) return;
  const t = ctx.currentTime;
  tone(980, t, 0.09, 'square', 0.14, 1240);
  tone(1240, t + 0.1, 0.12, 'square', 0.14, 980);
}

export function playCaught() {
  const ctx = ensureAudio(); if (!ctx) return;
  const t = ctx.currentTime;
  [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.18, 0.22, 'triangle', 0.22));
}

export function playEscaped() {
  const ctx = ensureAudio(); if (!ctx) return;
  const t = ctx.currentTime;
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, t + i * 0.13, 0.2, 'triangle', 0.22));
}

export function playHide() {
  const ctx = ensureAudio(); if (!ctx) return;
  tone(600, ctx.currentTime, 0.3, 'sine', 0.12, 180);
}

export function startMusic() {
  const ctx = ensureAudio(); if (!ctx || musicTimer) return;
  musicTimer = setInterval(() => {
    if (muted || !audioContext) return;
    const t = audioContext.currentTime + 0.02;
    tone(MELODY[musicStep % MELODY.length], t, 0.22, 'triangle', 0.07);
    tone(BASS[musicStep % BASS.length], t, 0.24, 'sine', 0.09);
    musicStep++;
  }, 210);
}

export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
