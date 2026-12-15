// draw-helpers.js — small canvas primitives every scene painter shares.
// All scenes are drawn from code (no image assets), so both panels come from
// one description and stay near-identical except for the planted changes.
'use strict';

/* Deterministic pseudo-random stream: same seed, same texture, both panels. */
function seededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function fillRoundRect(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function strokeRoundRect(ctx, x, y, w, h, r, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
}

function fillCircle(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function fillEllipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawLine(ctx, x1, y1, x2, y2, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function verticalGradient(ctx, y0, y1, stops) {
  const grad = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) grad.addColorStop(at, colour);
  return grad;
}

function glowDot(ctx, x, y, r, colour) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
  grad.addColorStop(0, colour);
  grad.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  fillCircle(ctx, x, y, r, '#fff3cf');
}

/* A paper lantern hanging from (x, topY): ribbed oval, cap, tassel. */
function drawLantern(ctx, x, topY, w, h, body, rib) {
  drawLine(ctx, x, topY - 14, x, topY, 'rgba(20,16,40,0.85)', 2);
  const cy = topY + h / 2;
  const grad = ctx.createRadialGradient(x - w * 0.18, cy - h * 0.2, 2, x, cy, w * 0.75);
  grad.addColorStop(0, '#fff6da');
  grad.addColorStop(0.35, body);
  grad.addColorStop(1, rib);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,10,0.35)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.62, -0.32, 0, 0.32, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, cy, Math.abs(w / 2 * Math.cos(f * 1.2)) + 1, h / 2 - 1, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  fillRoundRect(ctx, x - w * 0.2, topY - 3, w * 0.4, 6, 2, '#7a3b16');
  fillRoundRect(ctx, x - w * 0.2, topY + h - 3, w * 0.4, 6, 2, '#7a3b16');
  drawLine(ctx, x, topY + h + 3, x, topY + h + 13, '#e8b64c', 2.4);
  fillCircle(ctx, x, topY + h + 15, 3, '#e8b64c');
}

/* String of bulbs sagging between two points; skipIndex removes one bulb. */
function drawBulbString(ctx, x1, y1, x2, y2, sag, count, colours, skipIndex) {
  ctx.strokeStyle = 'rgba(15,18,40,0.8)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    if (i === skipIndex) continue;
    const t = count === 1 ? 0.5 : i / (count - 1);
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    drawLine(ctx, bx, by, bx, by + 5, 'rgba(15,18,40,0.8)', 1.6);
    glowDot(ctx, bx, by + 10, 4.2, colours[i % colours.length]);
  }
}

/* Triangular bunting flags along a sagging line. */
function drawBunting(ctx, x1, y1, x2, y2, sag, colours, flagW, flagH) {
  ctx.strokeStyle = 'rgba(15,18,40,0.75)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  const span = Math.hypot(x2 - x1, y2 - y1);
  const count = Math.max(3, Math.floor(span / (flagW + 7)));
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    ctx.fillStyle = colours[i % colours.length];
    ctx.beginPath();
    ctx.moveTo(bx - flagW / 2, by);
    ctx.lineTo(bx + flagW / 2, by);
    ctx.lineTo(bx, by + flagH);
    ctx.closePath();
    ctx.fill();
  }
}

/* Simple storybook person: coat, head, hat. flip mirrors the pose. */
function drawPerson(ctx, x, groundY, h, coat, skin, hat, hatColour, flip) {
  const dir = flip ? -1 : 1;
  fillEllipse(ctx, x, groundY + 3, h * 0.24, 5, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - h * 0.17, groundY);
  ctx.quadraticCurveTo(x - h * 0.2, groundY - h * 0.55, x - h * 0.1, groundY - h * 0.72);
  ctx.lineTo(x + h * 0.1, groundY - h * 0.72);
  ctx.quadraticCurveTo(x + h * 0.2, groundY - h * 0.55, x + h * 0.17, groundY);
  ctx.closePath();
  ctx.fill();
  drawLine(ctx, x + dir * h * 0.08, groundY - h * 0.62, x + dir * h * 0.3, groundY - h * 0.38, coat, h * 0.09);
  fillCircle(ctx, x + dir * h * 0.31, groundY - h * 0.37, h * 0.05, skin);
  fillCircle(ctx, x, groundY - h * 0.84, h * 0.13, skin);
  if (hat === 'cap') {
    ctx.fillStyle = hatColour;
    ctx.beginPath();
    ctx.arc(x, groundY - h * 0.88, h * 0.14, Math.PI, 0);
    ctx.fill();
    fillRoundRect(ctx, x + dir * h * 0.05, groundY - h * 0.9, dir * h * 0.2, h * 0.045, 3, hatColour);
  } else if (hat === 'wide') {
    fillEllipse(ctx, x, groundY - h * 0.93, h * 0.26, h * 0.055, hatColour);
    ctx.fillStyle = hatColour;
    ctx.beginPath();
    ctx.arc(x, groundY - h * 0.93, h * 0.13, Math.PI, 0);
    ctx.fill();
  } else if (hat === 'bun') {
    fillCircle(ctx, x - dir * h * 0.1, groundY - h * 0.95, h * 0.07, hatColour);
    ctx.strokeStyle = hatColour;
    ctx.lineWidth = h * 0.05;
    ctx.beginPath();
    ctx.arc(x, groundY - h * 0.85, h * 0.125, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();
  }
}

/* Sitting cat silhouette with tail curl. */
function drawCat(ctx, x, groundY, s, colour) {
  fillEllipse(ctx, x, groundY + 2, s * 0.55, 4, 'rgba(0,0,0,0.3)');
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, groundY - s * 0.42, s * 0.42, s * 0.46, 0, 0, Math.PI * 2);
  ctx.fill();
  fillCircle(ctx, x + s * 0.12, groundY - s * 0.95, s * 0.3, colour);
  for (const e of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + s * 0.12 + e * s * 0.26, groundY - s * 1.12);
    ctx.lineTo(x + s * 0.12 + e * s * 0.3, groundY - s * 1.42);
    ctx.lineTo(x + s * 0.12 + e * s * 0.02, groundY - s * 1.2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = colour;
  ctx.lineWidth = s * 0.14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.35, groundY - s * 0.1);
  ctx.quadraticCurveTo(x - s * 0.85, groundY - s * 0.25, x - s * 0.7, groundY - s * 0.75);
  ctx.stroke();
  fillCircle(ctx, x + s * 0.22, groundY - s * 0.98, s * 0.045, '#ffd76a');
}

/* Wooden crate with slats; optionally filled with round fruit. */
function drawCrate(ctx, x, y, w, h, fruitColour) {
  if (fruitColour) {
    const rnd = seededRandom(Math.round(x * 7 + y * 13));
    for (let i = 0; i < 7; i++) {
      fillCircle(ctx, x + 8 + rnd() * (w - 16), y + 2 + rnd() * 6, 6.5, fruitColour);
    }
  }
  fillRoundRect(ctx, x, y + 6, w, h - 6, 3, '#8a5a33');
  ctx.strokeStyle = 'rgba(60,32,12,0.55)';
  ctx.lineWidth = 2;
  for (const f of [0.3, 0.62]) {
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 6 + (h - 6) * f);
    ctx.lineTo(x + w - 2, y + 6 + (h - 6) * f);
    ctx.stroke();
  }
  strokeRoundRect(ctx, x, y + 6, w, h - 6, 3, '#5f3c1e', 2.4);
}

/* Striped awning with scalloped front edge. */
function drawAwning(ctx, x, y, w, h, colourA, colourB, stripeW) {
  const stripes = Math.ceil(w / stripeW);
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? colourB : colourA;
    const sx = x + i * stripeW;
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.lineTo(Math.min(sx + stripeW, x + w), y);
    ctx.lineTo(Math.min(sx + stripeW + 7, x + w + 7), y + h);
    ctx.lineTo(sx + 7, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx + stripeW / 2 + 7, y + h, stripeW / 2, 0, Math.PI);
    ctx.fill();
  }
}

/* Hanging shop sign: board, border, one big glyph or short word. */
function drawSign(ctx, x, y, w, h, board, ink, text, fontPx) {
  drawLine(ctx, x + 8, y - 12, x + 8, y, 'rgba(15,18,40,0.8)', 2);
  drawLine(ctx, x + w - 8, y - 12, x + w - 8, y, 'rgba(15,18,40,0.8)', 2);
  fillRoundRect(ctx, x, y, w, h, 7, board);
  strokeRoundRect(ctx, x + 3, y + 3, w - 6, h - 6, 5, ink, 2);
  ctx.fillStyle = ink;
  ctx.font = '900 ' + fontPx + 'px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
}
