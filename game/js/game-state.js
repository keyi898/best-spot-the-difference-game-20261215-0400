// game-state.js — one hunt's state and rules: timer, score, streak, hints,
// wrong-click penalty, win/lose. Rendering and input read this, never own it.
'use strict';

const WRONG_CLICK_SECONDS = 10;
const HINT_COOLDOWN_MS = 6000;

const GameState = {
  sceneIndex: 0,
  scene: null,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 0,
  hintReadyAt: 0,
  hintTarget: null,      // difference id currently pulsing, or null
  hintUntil: 0,
  timeLeft: 0,
  totalTime: 0,
  running: false,
  paused: false,
  finished: false,
  won: false,
  lastTickSecond: -1,
  effects: [],           // transient marks: {kind, x, y, born, label}
  reticle: { x: 300, y: 225, visible: false },
  completedScenes: new Set(),

  startScene(index, keepScore) {
    this.sceneIndex = index;
    this.scene = sceneByIndex(index);
    this.found = new Set();
    this.streak = 0;
    this.mistakes = 0;
    this.hintsLeft = this.scene.hints;
    this.hintReadyAt = 0;
    this.hintTarget = null;
    this.timeLeft = this.scene.seconds;
    this.totalTime = this.scene.seconds;
    this.running = true;
    this.paused = false;
    this.finished = false;
    this.won = false;
    this.effects = [];
    this.lastTickSecond = -1;
    if (!keepScore) this.score = 0;
    return this.scene;
  },

  remaining() {
    return this.scene.differences.length - this.found.size;
  },

  unfoundDifferences() {
    return this.scene.differences.filter((d) => !this.found.has(d.id));
  },

  /* Try to mark a point (scene coordinates). Returns what happened. */
  markAt(x, y) {
    if (!this.running || this.paused || this.finished) return { kind: 'idle' };
    let nearest = null;
    let nearestDist = Infinity;
    for (const diff of this.scene.differences) {
      const dist = Math.hypot(x - diff.x, y - diff.y);
      if (dist < nearestDist) { nearestDist = dist; nearest = diff; }
    }
    if (nearest && nearestDist <= nearest.r && !this.found.has(nearest.id)) {
      this.found.add(nearest.id);
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const points = 100 + (this.streak - 1) * 25;
      this.score += points;
      if (this.hintTarget === nearest.id) this.hintTarget = null;
      this.effects.push({ kind: 'find', x: nearest.x, y: nearest.y, born: performance.now(), label: '+' + points });
      if (this.remaining() === 0) this.finish(true);
      return { kind: 'found', diff: nearest, points };
    }
    if (nearest && nearestDist <= nearest.r && this.found.has(nearest.id)) {
      return { kind: 'already', diff: nearest };
    }
    this.streak = 0;
    this.mistakes += 1;
    this.timeLeft = Math.max(0, this.timeLeft - WRONG_CLICK_SECONDS);
    this.effects.push({ kind: 'wrong', x, y, born: performance.now(), label: '-' + WRONG_CLICK_SECONDS + 's' });
    if (this.timeLeft <= 0) this.finish(false);
    return { kind: 'wrong' };
  },

  /* Spend a hint: pulse a generous region around one unfound difference. */
  useHint(now) {
    if (!this.running || this.paused || this.finished) return null;
    if (this.hintsLeft <= 0 || now < this.hintReadyAt) return null;
    const pool = this.unfoundDifferences();
    if (!pool.length) return null;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    this.hintsLeft -= 1;
    this.hintReadyAt = now + HINT_COOLDOWN_MS;
    this.hintTarget = pick.id;
    this.hintUntil = now + 3400;
    this.score = Math.max(0, this.score - 40);
    return pick;
  },

  tick(dtSeconds, now) {
    if (!this.running || this.paused || this.finished) return;
    this.timeLeft = Math.max(0, this.timeLeft - dtSeconds);
    const whole = Math.ceil(this.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== this.lastTickSecond) {
      this.lastTickSecond = whole;
      AudioSynth.playTick();
    }
    if (this.hintTarget && now > this.hintUntil) this.hintTarget = null;
    this.effects = this.effects.filter((e) => now - e.born < 1100);
    if (this.timeLeft <= 0) this.finish(false);
  },

  finish(won) {
    if (this.finished) return;
    this.finished = true;
    this.won = won;
    this.running = false;
    if (won) {
      const timeBonus = Math.round(this.timeLeft) * 5;
      this.score += timeBonus;
      this.completedScenes.add(this.sceneIndex);
      this.effects.push({ kind: 'bonus', x: 300, y: 120, born: performance.now(), label: 'Time bonus +' + timeBonus });
    }
    if (typeof onHuntFinished === 'function') onHuntFinished(won);
  },

  formatTime() {
    const t = Math.max(0, Math.ceil(this.timeLeft));
    return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  },
};
