// main.js — boot, the frame loop, and wiring HUD buttons to game rules.
// Also handles ?shot= staging used to photograph real game states.
'use strict';

let lastFrameAt = performance.now();

function startHunt(sceneIndex, keepScore) {
  const scene = GameState.startScene(sceneIndex, keepScore);
  Hud.hideOverlay();
  Hud.say(scene.blurb + ' ' + scene.differences.length + ' to find — click either picture.');
  Hud.refresh(performance.now());
}

function handleMark(x, y, canvas) {
  const result = GameState.markAt(x, y);
  if (result.kind === 'found') {
    AudioSynth.playFind(GameState.streak);
    const left = GameState.remaining();
    Hud.say(left === 0
      ? 'That was the last one — ' + result.diff.label + '!'
      : 'Found it! ' + result.diff.label + '. ' + left + ' still hiding.', 'good');
  } else if (result.kind === 'already') {
    Hud.say('Already ringed — that one is found. Keep hunting.', '');
  } else if (result.kind === 'wrong') {
    AudioSynth.playWrong();
    Hud.say('Not there — minus ' + WRONG_CLICK_SECONDS + ' seconds. Streak broken.', 'bad');
    const frame = canvas.closest('.panel-frame');
    frame.classList.remove('shake');
    void frame.offsetWidth;
    frame.classList.add('shake');
  }
  Hud.refresh(performance.now());
}

function handleHint() {
  const pick = GameState.useHint(performance.now());
  if (pick) {
    AudioSynth.playHint();
    Hud.say('Hint: watch the pulsing ring — a difference hides inside it. (−40 pts)', '');
  } else if (GameState.hintsLeft <= 0) {
    Hud.say('No hints left in this scene. Trust your eyes.', 'bad');
  }
  Hud.refresh(performance.now());
}

function togglePause() {
  if (GameState.finished) return;
  if (GameState.paused) {
    GameState.paused = false;
    Hud.hideOverlay();
    Hud.say('Back to the hunt — ' + GameState.remaining() + ' still hiding.');
  } else {
    GameState.paused = true;
    showPauseScreen(togglePause, () => startHunt(GameState.sceneIndex, true));
  }
  Hud.refresh(performance.now());
}

function onHuntFinished(won) {
  if (won) {
    AudioSynth.playWin();
    Hud.say('Scene complete — every difference ringed!', 'good');
    setTimeout(() => showWinScreen(
      () => startHunt(GameState.sceneIndex + 1, true),
      () => startHunt(GameState.sceneIndex, true),
      () => { GameState.completedScenes.clear(); startHunt(0, false); }), 900);
  } else {
    AudioSynth.playLose();
    Hud.say('Time up — ' + GameState.remaining() + ' differences stayed hidden.', 'bad');
    setTimeout(() => showTimeUpScreen(
      () => startHunt(GameState.sceneIndex, true),
      () => startHunt(0, false)), 900);
  }
  Hud.refresh(performance.now());
}

function frameLoop(now) {
  const dt = Math.min(0.1, (now - lastFrameAt) / 1000);
  lastFrameAt = now;
  GameState.tick(dt, now);
  PanelRenderer.draw(now);
  Hud.refresh(now);
  requestAnimationFrame(frameLoop);
}

/* Stage a real mid-hunt state for screenshots: ?shot=cover|workshop|garden|complete */
function stageShot(name) {
  const plans = {
    cover: { scene: 0, found: ['moon', 'lantern', 'sign', 'cat'], timeLeft: 107, score: 525, streak: 3,
      message: 'Found it! The big centre lantern changed colour. 5 still hiding.' },
    workshop: { scene: 1, found: ['clock', 'gear', 'candle', 'lamp'], timeLeft: 118, score: 640, streak: 2,
      message: 'Found it! The desk lamp shade changed colour. 6 still hiding.' },
    garden: { scene: 2, found: ['vane', 'kite', 'birdhouse', 'can', 'chair'], timeLeft: 96, score: 815, streak: 4,
      hint: 'tomato', message: 'Hint: watch the pulsing ring — a difference hides inside it. (−40 pts)' },
    complete: { scene: 0, found: 'all', timeLeft: 63, score: 1425, streak: 9,
      message: 'Scene complete — every difference ringed! Time bonus added.' },
  };
  const plan = plans[name];
  if (!plan) return false;
  startHunt(plan.scene, false);
  const ids = plan.found === 'all'
    ? GameState.scene.differences.map((d) => d.id)
    : plan.found;
  for (const id of ids) GameState.found.add(id);
  if (plan.found === 'all') GameState.completedScenes.add(plan.scene);
  GameState.timeLeft = plan.timeLeft;
  GameState.score = plan.score;
  GameState.streak = plan.streak;
  GameState.bestStreak = plan.streak;
  GameState.hintsLeft = Math.max(0, GameState.scene.hints - (plan.hint ? 1 : 0));
  if (plan.hint) {
    GameState.hintTarget = plan.hint;
    GameState.hintUntil = performance.now() + 60000;
  }
  GameState.paused = true; // freeze the staged moment; panels stay fully visible
  GameState.staged = true;
  Hud.say(plan.message, 'good');
  Hud.refresh(performance.now());
  return true;
}

function boot() {
  Hud.cacheElements();
  PanelRenderer.init();
  Hud.buildSceneButtons((i) => { AudioSynth.playClick(); startHunt(i, true); });
  Input.init({
    onMark: handleMark,
    onHint: handleHint,
    onPauseToggle: togglePause,
    onRestart: () => startHunt(GameState.sceneIndex, true),
    onMuteToggle: () => { AudioSynth.toggleMute(); Hud.refresh(performance.now()); },
  });
  document.getElementById('hint-button').addEventListener('click', handleHint);
  document.getElementById('pause-button').addEventListener('click', togglePause);
  document.getElementById('restart-button').addEventListener('click', () => startHunt(GameState.sceneIndex, true));
  document.getElementById('sound-button').addEventListener('click', () => {
    AudioSynth.toggleMute();
    Hud.refresh(performance.now());
  });
  document.getElementById('help-button').addEventListener('click', () => {
    const wasRunning = GameState.running && !GameState.finished;
    if (wasRunning) GameState.paused = true;
    showHelpScreen(() => {
      Hud.hideOverlay();
      if (wasRunning) GameState.paused = false;
    });
  });

  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!stageShot(shot)) {
    startHunt(0, false);
    GameState.paused = true;
    showMenuScreen((i) => startHunt(i, false));
  }
  requestAnimationFrame(frameLoop);
}

document.addEventListener('DOMContentLoaded', boot);
