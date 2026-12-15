// audio-synth.js — tiny WebAudio synth: find chime, wrong buzz, hint shimmer,
// win arpeggio. No audio files, everything is oscillator envelopes.
'use strict';

const AudioSynth = (() => {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) context = new AC();
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, startIn, length, type, gainPeak, slideTo) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + startIn;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + length);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + length + 0.05);
  }

  return {
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      if (!muted) tone(660, 0, 0.12, 'sine', 0.12);
      return muted;
    },
    playFind(streak) {
      const base = 620 + Math.min(streak, 8) * 55;
      tone(base, 0, 0.16, 'sine', 0.2);
      tone(base * 1.5, 0.07, 0.22, 'sine', 0.18);
      tone(base * 2, 0.14, 0.3, 'triangle', 0.12);
    },
    playWrong() {
      tone(190, 0, 0.22, 'sawtooth', 0.1, 130);
      tone(140, 0.02, 0.24, 'square', 0.05, 95);
    },
    playHint() {
      tone(990, 0, 0.3, 'sine', 0.1, 1480);
      tone(1480, 0.16, 0.34, 'sine', 0.07, 1980);
    },
    playTick() { tone(1180, 0, 0.06, 'square', 0.045); },
    playWin() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.16));
      tone(1568, 0.68, 0.7, 'sine', 0.12);
    },
    playLose() {
      [392, 330, 262].forEach((f, i) => tone(f, i * 0.2, 0.4, 'triangle', 0.14));
    },
    playClick() { tone(740, 0, 0.07, 'sine', 0.08); },
  };
})();
