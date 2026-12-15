// render-panels.js — draws both pictures every frame: the scene itself,
// found rings on BOTH panels, the hint pulse, find/wrong effects, reticle.
'use strict';

const PanelRenderer = (() => {
  let canvasA = null, canvasB = null, ctxA = null, ctxB = null;

  function init() {
    canvasA = document.getElementById('panel-a');
    canvasB = document.getElementById('panel-b');
    ctxA = canvasA.getContext('2d');
    ctxB = canvasB.getContext('2d');
  }

  function drawFoundRing(ctx, diff, now, justFound) {
    const pulse = justFound ? 1 + Math.sin(Math.min(1, justFound) * Math.PI) * 0.35 : 1;
    const r = (diff.r - 4) * pulse;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,80,60,0.95)';
    ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(255,90,60,0.8)';
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,220,0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r + 4.5, 0, Math.PI * 2);
    ctx.stroke();
    // Check badge at the ring's top-right.
    const bx = diff.x + r * 0.72, by = diff.y - r * 0.72;
    ctx.shadowBlur = 6;
    fillCircle(ctx, bx, by, 11, '#e8402f');
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff6dc';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 5, by);
    ctx.lineTo(bx - 1.5, by + 4);
    ctx.lineTo(bx + 5.5, by - 4.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawHintPulse(ctx, diff, now) {
    const phase = (now % 1200) / 1200;
    for (const [offset, alpha] of [[0, 0.85], [0.5, 0.5]]) {
      const p = (phase + offset) % 1;
      ctx.strokeStyle = 'rgba(62,230,190,' + (alpha * (1 - p)).toFixed(3) + ')';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, 26 + p * 62, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(62,230,190,0.9)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawEffects(ctx, now) {
    for (const effect of GameState.effects) {
      const age = (now - effect.born) / 1100;
      if (age < 0 || age > 1) continue;
      ctx.save();
      ctx.globalAlpha = 1 - age * age;
      if (effect.kind === 'wrong') {
        ctx.strokeStyle = '#ff5040';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        const s = 15;
        ctx.beginPath();
        ctx.moveTo(effect.x - s, effect.y - s); ctx.lineTo(effect.x + s, effect.y + s);
        ctx.moveTo(effect.x + s, effect.y - s); ctx.lineTo(effect.x - s, effect.y + s);
        ctx.stroke();
      }
      if (effect.kind === 'find') {
        // Sparkle burst around the new ring.
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 + age * 1.6;
          const dist = 20 + age * 46;
          fillCircle(ctx, effect.x + Math.cos(a) * dist, effect.y + Math.sin(a) * dist, 3.4 * (1 - age) + 0.6, '#ffd76a');
        }
      }
      ctx.font = '900 25px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(20,16,40,0.85)';
      const ly = effect.y - 40 - age * 34;
      ctx.strokeText(effect.label, effect.x, ly);
      ctx.fillStyle = effect.kind === 'wrong' ? '#ff8a76' : '#ffe9a8';
      ctx.fillText(effect.label, effect.x, ly);
      ctx.restore();
    }
  }

  function drawReticle(ctx, now) {
    if (!GameState.reticle.visible) return;
    const { x, y } = GameState.reticle;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,215,106,0.95)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.arc(x, y, 21 + Math.sin(now / 240) * 2.5, 0, Math.PI * 2);
    ctx.stroke();
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      drawLine(ctx, x + dx * 26, y + dy * 26, x + dx * 36, y + dy * 36, 'rgba(255,215,106,0.95)', 3.4);
    }
    fillCircle(ctx, x, y, 3, '#ffd76a');
    ctx.restore();
  }

  function drawPanel(ctx, altIds, now) {
    ctx.clearRect(0, 0, 600, 450);
    GameState.scene.paint(ctx, altIds);
    if (GameState.hintTarget) {
      const target = GameState.scene.differences.find((d) => d.id === GameState.hintTarget);
      if (target) drawHintPulse(ctx, target, now);
    }
    for (const diff of GameState.scene.differences) {
      if (!GameState.found.has(diff.id)) continue;
      const effect = GameState.effects.find((e) => e.kind === 'find' && e.x === diff.x && e.y === diff.y);
      const justFound = effect ? (now - effect.born) / 650 : 0;
      drawFoundRing(ctx, diff, now, justFound > 0 && justFound < 1 ? justFound : 0);
    }
    drawEffects(ctx, now);
    drawReticle(ctx, now);
  }

  function draw(now) {
    if (!ctxA || !GameState.scene) return;
    drawPanel(ctxA, new Set(), now);
    drawPanel(ctxB, new Set(GameState.scene.differences.map((d) => d.id)), now);
  }

  return { init, draw, get canvasA() { return canvasA; }, get canvasB() { return canvasB; } };
})();
