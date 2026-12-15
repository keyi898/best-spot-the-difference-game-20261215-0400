// hud-and-screens.js — the counter, timer bar, score, scene strip, message
// line and the overlay screens (menu, help, pause, win, time-up).
'use strict';

const Hud = (() => {
  const el = {};
  let lastRemaining = -1;

  function cacheElements() {
    for (const id of ['scene-name', 'left-number', 'left-counter', 'timer-text', 'timer-bar',
      'score-text', 'streak-text', 'found-text', 'message-line', 'hint-button', 'hint-count',
      'scene-buttons', 'overlay', 'overlay-title', 'overlay-body', 'overlay-actions',
      'sound-button', 'pause-button']) {
      el[id] = document.getElementById(id);
    }
  }

  function refresh(now) {
    const scene = GameState.scene;
    if (!scene) return;
    el['scene-name'].textContent =
      'Scene ' + (GameState.sceneIndex + 1) + ' of ' + SCENES.length + ' · ' + scene.title +
      ' · ' + scene.difficulty;
    const remaining = GameState.remaining();
    el['left-number'].textContent = remaining;
    if (remaining !== lastRemaining) {
      if (lastRemaining !== -1) {
        el['left-counter'].classList.remove('bump');
        void el['left-counter'].offsetWidth;
        el['left-counter'].classList.add('bump');
      }
      lastRemaining = remaining;
    }
    el['timer-text'].textContent = GameState.formatTime();
    el['timer-text'].classList.toggle('danger', GameState.timeLeft <= 30 && !GameState.finished);
    const fraction = GameState.totalTime ? GameState.timeLeft / GameState.totalTime : 0;
    el['timer-bar'].style.width = (fraction * 100).toFixed(1) + '%';
    el['timer-bar'].classList.toggle('low', fraction < 0.22);
    el['score-text'].textContent = GameState.score;
    el['streak-text'].textContent = '×' + GameState.streak;
    el['found-text'].textContent = GameState.found.size + ' / ' + scene.differences.length;
    el['hint-count'].textContent = GameState.hintsLeft;
    const cooling = now < GameState.hintReadyAt;
    el['hint-button'].disabled = GameState.hintsLeft <= 0 || cooling || GameState.finished ||
      (GameState.paused && !GameState.staged);
    el['hint-button'].firstChild.textContent = cooling
      ? 'Hint ' + Math.ceil((GameState.hintReadyAt - now) / 1000) + 's '
      : 'Hint ';
    el['pause-button'].textContent = GameState.paused && !GameState.staged ? 'Resume' : 'Pause';
    el['sound-button'].textContent = AudioSynth.muted ? 'Sound off' : 'Sound on';
    refreshSceneButtons();
  }

  function refreshSceneButtons() {
    const buttons = el['scene-buttons'].children;
    for (let i = 0; i < buttons.length; i++) {
      buttons[i].classList.toggle('active', i === GameState.sceneIndex);
      const done = GameState.completedScenes.has(i);
      buttons[i].querySelector('.scene-check').textContent = done ? ' ✓' : '';
    }
  }

  function buildSceneButtons(onPick) {
    el['scene-buttons'].innerHTML = '';
    SCENES.forEach((scene, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'scene-button';
      button.innerHTML = (i + 1) + '. ' + scene.title.split(' at ')[0].replace('The ', '') +
        '<span class="diff-dots">' + scene.dots + '</span><span class="scene-check"></span>';
      button.title = scene.title + ' — ' + scene.difficulty + ', ' + scene.differences.length + ' differences';
      button.addEventListener('click', () => onPick(i));
      el['scene-buttons'].appendChild(button);
    });
  }

  function say(text, mood) {
    el['message-line'].textContent = text;
    el['message-line'].className = mood || '';
  }

  function showOverlay(title, body, actions) {
    el['overlay-title'].textContent = title;
    el['overlay-body'].textContent = body;
    el['overlay-actions'].innerHTML = '';
    for (const action of actions) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'overlay-button' + (action.primary ? ' primary' : '');
      button.textContent = action.label;
      button.addEventListener('click', () => { AudioSynth.playClick(); action.run(); });
      el['overlay-actions'].appendChild(button);
    }
    el['overlay'].hidden = false;
    const first = el['overlay-actions'].querySelector('button');
    if (first) first.focus();
  }

  function hideOverlay() {
    el['overlay'].hidden = true;
  }

  function overlayVisible() {
    return !el['overlay'].hidden;
  }

  return { cacheElements, refresh, buildSceneButtons, say, showOverlay, hideOverlay, overlayVisible };
})();

/* ---- Screens (called from main.js / game-state.js) ---- */

function showMenuScreen(onStart) {
  Hud.showOverlay(
    'Mothlight Market',
    'A spot-the-difference hunt in three hand-drawn scenes.\n' +
    'Two pictures side by side — Picture B hides sneaky changes.\n' +
    'Click a difference on either picture before the lanterns burn down.\n' +
    'Wrong clicks cost 10 seconds. Hints pulse a region, never the exact spot.\n\n' +
    SCENES.map((s, i) => (i + 1) + '. ' + s.title + ' — ' + s.differences.length +
      ' differences, ' + Math.floor(s.seconds / 60) + ':' + String(s.seconds % 60).padStart(2, '0')).join('\n'),
    [
      { label: 'Start Scene 1', primary: true, run: () => onStart(0) },
      { label: 'How to play', run: () => showHelpScreen(() => showMenuScreen(onStart)) },
    ]);
}

function showHelpScreen(onBack) {
  Hud.showOverlay(
    'How to play',
    'Find every difference between Picture A and Picture B.\n' +
    '• Mouse: click the changed spot on either picture.\n' +
    '• Keyboard: arrow keys move the golden reticle, Enter marks it.\n' +
    '• H = hint (pulses a region, −40 pts, short cooldown)\n' +
    '• M = mute · R = restart scene · Esc / P = pause\n' +
    '• Finds in a row build a streak bonus. Wrong clicks cost 10 seconds\n' +
    '  and break the streak. Finish fast for a time bonus.\n' +
    'Scenes rise in difficulty: market → workshop → rooftop garden.',
    [{ label: 'Back', primary: true, run: onBack }]);
}

function showPauseScreen(onResume, onRestart) {
  Hud.showOverlay('Paused', 'The lanterns wait for you.\n' +
    GameState.remaining() + ' differences still hiding in ' + GameState.scene.title + '.',
    [
      { label: 'Resume', primary: true, run: onResume },
      { label: 'Restart scene', run: onRestart },
    ]);
}

function showWinScreen(onNext, onReplay, onMenu) {
  const isLast = GameState.sceneIndex >= SCENES.length - 1;
  const allDone = GameState.completedScenes.size >= SCENES.length;
  Hud.showOverlay(
    isLast && allDone ? 'Master of Mothlight Market!' : 'Scene complete!',
    'Every difference found in ' + GameState.scene.title + '.\n' +
    'Score ' + GameState.score + ' · best streak ×' + GameState.bestStreak +
    ' · mistakes ' + GameState.mistakes + ' · time left ' + GameState.formatTime() +
    (isLast && allDone
      ? '\nAll three scenes cleared — the market moths salute you.'
      : '\nNext scene hides ' + (isLast ? '' : SCENES[GameState.sceneIndex + 1].differences.length + ' differences.')),
    [
      isLast
        ? { label: 'Play again from Scene 1', primary: true, run: onMenu }
        : { label: 'Next scene →', primary: true, run: onNext },
      { label: 'Replay this scene', run: onReplay },
    ]);
}

function showTimeUpScreen(onRetry, onMenu) {
  const missed = GameState.unfoundDifferences();
  Hud.showOverlay(
    'The lanterns burned down…',
    'Time up in ' + GameState.scene.title + ' with ' + missed.length + ' still hiding:\n' +
    missed.map((d) => '• ' + d.label).join('\n') +
    '\nScore ' + GameState.score + '. The pictures remember — try again.',
    [
      { label: 'Try this scene again', primary: true, run: onRetry },
      { label: 'Back to Scene 1', run: onMenu },
    ]);
}
