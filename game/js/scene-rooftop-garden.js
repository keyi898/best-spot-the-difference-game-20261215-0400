// scene-rooftop-garden.js — Scene 3: Rooftop Garden at Sunrise (hard).
// Differences here are smaller and tucked into busy planting, by design.
'use strict';

const GARDEN_DIFFERENCES = [
  { id: 'vane', x: 92, y: 104, r: 34, label: 'The weather vane swung round to face the other way' },
  { id: 'kite', x: 478, y: 92, r: 34, label: 'A bow fell off the kite tail' },
  { id: 'butterfly', x: 372, y: 146, r: 32, label: 'The butterfly changed from orange to blue' },
  { id: 'bee', x: 286, y: 218, r: 30, label: 'One bee left the lavender' },
  { id: 'birdhouse', x: 128, y: 238, r: 34, label: 'The bird in the birdhouse doorway is gone' },
  { id: 'tomato', x: 384, y: 252, r: 32, label: 'A ripe tomato was picked from the vine' },
  { id: 'label', x: 438, y: 330, r: 32, label: 'Plant label 5 became plant label 6' },
  { id: 'can', x: 186, y: 366, r: 34, label: 'The watering can changed colour' },
  { id: 'chair', x: 528, y: 366, r: 36, label: 'A deckchair stripe turned from coral to teal' },
  { id: 'pot', x: 292, y: 404, r: 34, label: 'The big pot swapped its spots for stripes' },
];

function drawFlowerBed(ctx, x, y, w, seed, palette) {
  const rnd = seededRandom(seed);
  ctx.fillStyle = '#3c6e35';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 14, w / 2, 22, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 46; i++) {
    const lx = x + rnd() * w, ly = y - 4 + rnd() * 30;
    fillEllipse(ctx, lx, ly, 8 + rnd() * 7, 4.5 + rnd() * 3, rnd() > 0.5 ? '#4c8a42' : '#2f5c2a');
  }
  for (let i = 0; i < 17; i++) {
    const fx = x + 8 + rnd() * (w - 16), fy = y - 6 + rnd() * 26;
    const c = palette[Math.floor(rnd() * palette.length)];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      fillCircle(ctx, fx + Math.cos(a) * 4.4, fy + Math.sin(a) * 4.4, 3.8, c);
    }
    fillCircle(ctx, fx, fy, 3, '#ffe9a8');
  }
}

function drawBee(ctx, x, y) {
  fillEllipse(ctx, x, y, 9, 7, '#f2c14e');
  drawLine(ctx, x - 3, y - 6, x - 3, y + 6, '#33241a', 3.4);
  drawLine(ctx, x + 3, y - 6, x + 3, y + 6, '#33241a', 3.4);
  ctx.globalAlpha = 0.75;
  fillEllipse(ctx, x - 2, y - 10, 7, 4, '#eaf4ff');
  fillEllipse(ctx, x + 5, y - 9, 6, 3.6, '#eaf4ff');
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(90,70,40,0.55)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 16);
  ctx.quadraticCurveTo(x - 14, y - 14, x - 8, y + 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

function paintGardenSky(ctx, alt) {
  ctx.fillStyle = verticalGradient(ctx, 0, 450, [[0, '#7ab8e0'], [0.38, '#b8dcef'], [0.58, '#f7d9a8'], [0.72, '#f2b98a'], [1, '#8a6a4e']]);
  ctx.fillRect(0, 0, 600, 450);
  glowDot(ctx, 96, 196, 30, 'rgba(255,205,110,0.95)');
  fillCircle(ctx, 96, 196, 34, '#ffd76a');
  fillCircle(ctx, 96, 196, 27, '#ffe9a8');
  // Clouds.
  for (const [cx, cy, s] of [[210, 64, 1], [420, 44, 0.8], [540, 120, 0.7], [70, 52, 0.75]]) {
    ctx.globalAlpha = 0.9;
    fillEllipse(ctx, cx, cy, 44 * s, 15 * s, '#ffffff');
    fillEllipse(ctx, cx - 26 * s, cy + 5 * s, 28 * s, 11 * s, '#ffffff');
    fillEllipse(ctx, cx + 28 * s, cy + 5 * s, 30 * s, 12 * s, '#fdf3e4');
    ctx.globalAlpha = 1;
  }
  // Distant skyline with water towers and lit windows.
  const rnd = seededRandom(31337);
  let bx = -6;
  while (bx < 600) {
    const bw = 44 + rnd() * 52, bh = 70 + rnd() * 96;
    ctx.fillStyle = ['#8a7a9a', '#7a6e94', '#96849e'][Math.floor(rnd() * 3)];
    ctx.fillRect(bx, 268 - bh, bw, bh);
    if (rnd() > 0.62) {
      fillRoundRect(ctx, bx + bw / 2 - 11, 268 - bh - 22, 22, 20, 4, '#6e5e7e');
      ctx.beginPath();
      ctx.moveTo(bx + bw / 2 - 14, 268 - bh - 22); ctx.lineTo(bx + bw / 2, 268 - bh - 34); ctx.lineTo(bx + bw / 2 + 14, 268 - bh - 22);
      ctx.closePath(); ctx.fillStyle = '#5e4e6e'; ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,236,190,0.8)';
    for (let wy = 268 - bh + 12; wy < 256; wy += 17) {
      for (let wx = bx + 7; wx < bx + bw - 9; wx += 15) {
        if (rnd() > 0.55) ctx.fillRect(wx, wy, 7, 9);
      }
    }
    bx += bw + 5;
  }

  // Weather vane on a chimney (arrow flips in B).
  fillRoundRect(ctx, 74, 128, 36, 54, 4, '#9a5a48');
  ctx.strokeStyle = 'rgba(90,40,30,0.5)'; ctx.lineWidth = 2;
  for (let ry = 140; ry < 180; ry += 13) { ctx.beginPath(); ctx.moveTo(74, ry); ctx.lineTo(110, ry); ctx.stroke(); }
  drawLine(ctx, 92, 128, 92, 84, '#3a3f4a', 4);
  const dir = alt.has('vane') ? -1 : 1;
  drawLine(ctx, 92 - dir * 30, 96, 92 + dir * 30, 96, '#3a3f4a', 4);
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath();
  ctx.moveTo(92 + dir * 42, 96); ctx.lineTo(92 + dir * 28, 88); ctx.lineTo(92 + dir * 28, 104);
  ctx.closePath(); ctx.fill();
  fillRoundRect(ctx, 92 - dir * 42, 88, dir * 14, 16, 2, '#c9552e');
  fillCircle(ctx, 92, 96, 5, '#d8a24a');
  ctx.font = '900 13px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#3a3f4a';
  ctx.fillText('N', 92, 76);

  // Kite with a bow tail (one bow missing in B).
  ctx.strokeStyle = 'rgba(60,60,80,0.6)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(478, 92); ctx.quadraticCurveTo(440, 170, 402, 252); ctx.stroke();
  ctx.fillStyle = '#e8574a';
  ctx.beginPath();
  ctx.moveTo(478, 52); ctx.lineTo(506, 86); ctx.lineTo(478, 126); ctx.lineTo(450, 86);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2b04a';
  ctx.beginPath();
  ctx.moveTo(478, 52); ctx.lineTo(506, 86); ctx.lineTo(478, 86);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3ec6a7';
  ctx.beginPath();
  ctx.moveTo(478, 86); ctx.lineTo(478, 126); ctx.lineTo(450, 86);
  ctx.closePath(); ctx.fill();
  const bowSpots = [[470, 138], [458, 162], [448, 188]];
  bowSpots.forEach(([bx2, by2], i) => {
    if (i === 0 && alt.has('kite')) return;
    ctx.fillStyle = ['#7a6fd0', '#e88bb0', '#3e7fc6'][i];
    ctx.beginPath(); ctx.moveTo(bx2, by2); ctx.lineTo(bx2 - 11, by2 - 6); ctx.lineTo(bx2 - 11, by2 + 6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx2, by2); ctx.lineTo(bx2 + 11, by2 - 6); ctx.lineTo(bx2 + 11, by2 + 6); ctx.closePath(); ctx.fill();
  });
}

function paintRooftopGarden(ctx, alt) {
  paintGardenSky(ctx, alt);

  // Rooftop deck and railing.
  ctx.fillStyle = verticalGradient(ctx, 268, 450, [[0, '#a87e58'], [1, '#7a5636']]);
  ctx.fillRect(0, 268, 600, 182);
  ctx.strokeStyle = 'rgba(70,44,22,0.4)'; ctx.lineWidth = 2;
  for (let fy = 288; fy < 450; fy += 26) { ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(600, fy); ctx.stroke(); }
  drawLine(ctx, 0, 262, 600, 262, '#5a4632', 7);
  for (let rx = 12; rx < 600; rx += 34) drawLine(ctx, rx, 262, rx, 292, '#5a4632', 4.5);
  drawBunting(ctx, 8, 236, 300, 224, 16, ['#e8574a', '#f2b04a', '#3ec6a7', '#e88bb0'], 20, 24);
  drawBunting(ctx, 300, 224, 592, 238, 16, ['#3ec6a7', '#e88bb0', '#f2b04a', '#7a6fd0'], 20, 24);

  // Birdhouse on a post (tenant is a difference).
  drawLine(ctx, 128, 268, 128, 330, '#6e4525', 8);
  fillRoundRect(ctx, 100, 206, 56, 62, 6, '#c9552e');
  ctx.fillStyle = '#7a3b22';
  ctx.beginPath(); ctx.moveTo(92, 210); ctx.lineTo(128, 182); ctx.lineTo(164, 210); ctx.closePath(); ctx.fill();
  fillCircle(ctx, 128, 232, 14, '#3a2418');
  drawLine(ctx, 116, 256, 140, 256, '#6e4525', 5);
  if (!alt.has('birdhouse')) {
    fillEllipse(ctx, 128, 240, 11, 13, '#3e7fc6');
    fillCircle(ctx, 128, 226, 8.5, '#5a9ae0');
    ctx.fillStyle = '#f2a03c';
    ctx.beginPath(); ctx.moveTo(135, 226); ctx.lineTo(144, 229); ctx.lineTo(135, 231); ctx.closePath(); ctx.fill();
    fillCircle(ctx, 131, 224, 2, '#141a33');
    fillEllipse(ctx, 128, 244, 6.5, 8, '#dfeefc');
  }

  // Lavender clump with bees (one bee is a difference).
  for (let i = 0; i < 13; i++) {
    const lx = 206 + i * 8, sway = (i % 3 - 1) * 5;
    drawLine(ctx, lx, 300, lx + sway, 238 + (i % 4) * 7, '#4c7a42', 3);
    fillEllipse(ctx, lx + sway, 232 + (i % 4) * 7, 6, 12, i % 2 ? '#8a6fd0' : '#7458c0');
  }
  drawFlowerBed(ctx, 188, 292, 128, 555, ['#e88bb0', '#f2b04a', '#ffffff']);
  drawBee(ctx, 248, 196);
  if (!alt.has('bee')) drawBee(ctx, 286, 218);
  drawBee(ctx, 216, 224);

  // Tomato trellis (one ripe tomato is a difference).
  drawLine(ctx, 352, 196, 352, 330, '#6e4525', 6);
  drawLine(ctx, 428, 196, 428, 330, '#6e4525', 6);
  for (const ty of [216, 252, 288]) drawLine(ctx, 352, ty, 428, ty, '#8a5a33', 4);
  const rnd = seededRandom(808);
  for (let i = 0; i < 34; i++) {
    fillEllipse(ctx, 356 + rnd() * 70, 204 + rnd() * 118, 11, 6.5, rnd() > 0.5 ? '#4c8a42' : '#35703a');
  }
  const tomatoes = [[372, 228], [404, 242], [332 + 52, 252], [366, 282], [412, 296], [390, 314]];
  tomatoes.forEach(([tx, ty], i) => {
    if (i === 2 && alt.has('tomato')) return;
    fillCircle(ctx, tx, ty, 10, '#d63c28');
    fillCircle(ctx, tx - 3.5, ty - 3.5, 3.2, 'rgba(255,255,255,0.55)');
    drawLine(ctx, tx, ty - 10, tx, ty - 15, '#35703a', 3);
  });
  drawFlowerBed(ctx, 340, 322, 104, 777, ['#f28c28', '#e8574a', '#ffd76a']);

  // Butterfly (wing colour is a difference).
  const wing = alt.has('butterfly') ? '#3e7fe0' : '#f28c28';
  fillEllipse(ctx, 360, 138, 15, 10, wing);
  fillEllipse(ctx, 384, 138, 15, 10, wing);
  fillEllipse(ctx, 363, 154, 11, 8, wing);
  fillEllipse(ctx, 381, 154, 11, 8, wing);
  fillEllipse(ctx, 372, 146, 4.5, 14, '#33241a');
  drawLine(ctx, 372, 133, 362, 121, '#33241a', 2.2);
  drawLine(ctx, 372, 133, 382, 121, '#33241a', 2.2);
  fillCircle(ctx, 358, 136, 3.4, '#fff2d8');
  fillCircle(ctx, 386, 136, 3.4, '#fff2d8');

  // Planters, label, watering can, deckchair, patterned pot.
  fillRoundRect(ctx, 396, 336, 92, 34, 6, '#8a5a33');
  drawFlowerBed(ctx, 398, 322, 88, 999, ['#e88bb0', '#ffffff', '#f2b04a']);
  drawLine(ctx, 438, 352, 438, 330, '#6e4525', 3.4);
  fillRoundRect(ctx, 424, 312, 28, 20, 4, '#f7ecd2');
  ctx.fillStyle = '#7a4a22'; ctx.font = '900 16px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(alt.has('label') ? '6' : '5', 438, 327);

  const canColour = alt.has('can') ? '#c9552e' : '#1d8f76';
  fillRoundRect(ctx, 158, 348, 52, 38, 9, canColour);
  ctx.strokeStyle = canColour; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(184, 348, 17, Math.PI, 0); ctx.stroke();
  drawLine(ctx, 160, 362, 132, 344, canColour, 8);
  fillEllipse(ctx, 128, 342, 9, 6, canColour);
  drawLine(ctx, 210, 356, 226, 348, canColour, 7);
  ctx.strokeStyle = 'rgba(120,190,240,0.8)'; ctx.lineWidth = 2.4; ctx.setLineDash([2, 6]);
  for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(128 + dx, 350); ctx.lineTo(122 + dx, 386); ctx.stroke(); }
  ctx.setLineDash([]);

  // Deckchair with striped sling (one stripe is a difference).
  drawLine(ctx, 492, 402, 556, 322, '#6e4525', 7);
  drawLine(ctx, 556, 402, 500, 330, '#6e4525', 7);
  drawLine(ctx, 492, 402, 566, 402, '#6e4525', 7);
  const chairStripes = ['#e8574a', '#f7ecd2', '#e8574a', '#f7ecd2', '#e8574a'];
  chairStripes.forEach((c, i) => {
    const colour = i === 2 && alt.has('chair') ? '#1d9a8a' : c;
    const t0 = i / chairStripes.length, t1 = (i + 1) / chairStripes.length;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(556 - 56 * t0, 326 + 52 * t0);
    ctx.lineTo(556 - 56 * t1, 326 + 52 * t1);
    ctx.lineTo(566 - 56 * t1, 398 - 6 * t1);
    ctx.lineTo(566 - 56 * t0, 398 - 6 * t0);
    ctx.closePath(); ctx.fill();
  });
  fillRoundRect(ctx, 516, 404, 58, 10, 5, '#3e7fc6'); // folded towel

  // Big patterned pot in the foreground (spots become stripes).
  ctx.fillStyle = '#b0512e';
  ctx.beginPath();
  ctx.moveTo(252, 388); ctx.lineTo(332, 388); ctx.lineTo(320, 442); ctx.lineTo(264, 442);
  ctx.closePath(); ctx.fill();
  fillRoundRect(ctx, 246, 378, 92, 16, 6, '#c95f38');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(252, 394); ctx.lineTo(332, 394); ctx.lineTo(320, 442); ctx.lineTo(264, 442);
  ctx.closePath(); ctx.clip();
  if (alt.has('pot')) {
    ctx.fillStyle = '#f7ecd2';
    for (let sx = 258; sx < 334; sx += 16) ctx.fillRect(sx, 394, 7, 48);
  } else {
    for (let sy = 404; sy < 442; sy += 16) {
      for (let sx = 266 + (sy % 32 === 4 ? 0 : 9); sx < 326; sx += 18) fillCircle(ctx, sx, sy, 4.6, '#f7ecd2');
    }
  }
  ctx.restore();
  drawFlowerBed(ctx, 252, 362, 84, 424, ['#e8574a', '#f2b04a', '#e88bb0']);

  // Small pots and a sleeping cat on the warm deck.
  for (const [px, py, c] of [[66, 402, '#8a4a8a'], [104, 416, '#2a6a7a'], [366, 416, '#c9862e']]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(px - 20, py); ctx.lineTo(px + 20, py); ctx.lineTo(px + 15, py + 30); ctx.lineTo(px - 15, py + 30);
    ctx.closePath(); ctx.fill();
    drawFlowerBed(ctx, px - 24, py - 16, 48, px * 3, ['#ffffff', '#e88bb0', '#ffd76a']);
  }
  fillEllipse(ctx, 452, 428, 34, 13, '#e8e2d4');
  fillCircle(ctx, 482, 420, 12, '#e8e2d4');
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath(); ctx.moveTo(474, 412); ctx.lineTo(476, 400); ctx.lineTo(482, 410); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(486, 410); ctx.lineTo(492, 400); ctx.lineTo(493, 413); ctx.closePath(); ctx.fill();
  drawLine(ctx, 476, 421, 482, 421, '#8a7a68', 2.2);
  ctx.strokeStyle = '#d8cfba'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(420, 430); ctx.quadraticCurveTo(404, 420, 412, 408); ctx.stroke();
}
