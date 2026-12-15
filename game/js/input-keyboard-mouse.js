// input-keyboard-mouse.js — clicks on either panel, the keyboard reticle,
// and the H / M / R / Esc shortcuts. Both input paths mark the same way.
'use strict';

const Input = (() => {
  let onMark = () => {};
  let onHint = () => {};
  let onPauseToggle = () => {};
  let onRestart = () => {};
  let onMuteToggle = () => {};

  function canvasPoint(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * 600,
      y: (event.clientY - rect.top) / rect.height * 450,
    };
  }

  function bindCanvas(canvas) {
    canvas.addEventListener('pointerdown', (event) => {
      const point = canvasPoint(canvas, event);
      GameState.reticle.x = point.x;
      GameState.reticle.y = point.y;
      GameState.reticle.visible = false;
      onMark(point.x, point.y, canvas);
    });
    canvas.addEventListener('pointermove', (event) => {
      const point = canvasPoint(canvas, event);
      GameState.reticle.x = point.x;
      GameState.reticle.y = point.y;
    });
  }

  function moveReticle(dx, dy, fast) {
    const step = fast ? 42 : 14;
    GameState.reticle.x = Math.max(8, Math.min(592, GameState.reticle.x + dx * step));
    GameState.reticle.y = Math.max(8, Math.min(442, GameState.reticle.y + dy * step));
    GameState.reticle.visible = true;
  }

  function bindKeyboard() {
    window.addEventListener('keydown', (event) => {
      const key = event.key;
      if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
        event.preventDefault();
        moveReticle(
          key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0,
          key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0,
          event.shiftKey);
      } else if (key === 'Enter' || key === ' ') {
        if (Hud.overlayVisible()) return; // let overlay buttons take Enter
        event.preventDefault();
        GameState.reticle.visible = true;
        onMark(GameState.reticle.x, GameState.reticle.y, PanelRenderer.canvasA);
      } else if (key === 'h' || key === 'H') {
        onHint();
      } else if (key === 'm' || key === 'M') {
        onMuteToggle();
      } else if (key === 'r' || key === 'R') {
        onRestart();
      } else if (key === 'Escape' || key === 'p' || key === 'P') {
        onPauseToggle();
      }
    });
  }

  function init(handlers) {
    onMark = handlers.onMark;
    onHint = handlers.onHint;
    onPauseToggle = handlers.onPauseToggle;
    onRestart = handlers.onRestart;
    onMuteToggle = handlers.onMuteToggle;
    bindCanvas(PanelRenderer.canvasA);
    bindCanvas(PanelRenderer.canvasB);
    bindKeyboard();
  }

  return { init };
})();
