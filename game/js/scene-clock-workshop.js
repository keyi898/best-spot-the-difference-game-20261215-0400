// scene-clock-workshop.js — Scene 2: The Clockmaker's Workshop (medium).
// Same contract as every scene: one painter, `alt` switches Picture B changes.
'use strict';

const WORKSHOP_DIFFERENCES = [
  { id: 'clock', x: 300, y: 94, r: 38, label: 'The big clock jumped from ten-past to twenty-to' },
  { id: 'bird', x: 502, y: 88, r: 34, label: 'The bird outside the window flew off' },
  { id: 'book', x: 492, y: 168, r: 34, label: 'One book spine changed from red to blue' },
  { id: 'gear', x: 118, y: 182, r: 36, label: 'A brass gear turned verdigris teal' },
  { id: 'poster', x: 398, y: 204, r: 34, label: 'The repair ticket number flipped 12 to 21' },
  { id: 'wrench', x: 204, y: 238, r: 34, label: 'A wrench vanished from the pegboard' },
  { id: 'key', x: 344, y: 262, r: 32, label: 'The brass key on its hook is gone' },
  { id: 'candle', x: 84, y: 300, r: 34, label: 'The candle flame went out' },
  { id: 'lamp', x: 540, y: 300, r: 36, label: 'The desk lamp shade changed colour' },
  { id: 'flower', x: 146, y: 386, r: 34, label: 'The potted plant lost its orange flower' },
];

function drawGear(ctx, x, y, r, teeth, colour, holeColour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.82 : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  fillCircle(ctx, x, y, r * 0.34, holeColour);
  fillCircle(ctx, x, y, r * 0.16, colour);
}

function drawClockFace(ctx, x, y, r, hourAngle, minuteAngle) {
  fillCircle(ctx, x, y, r + 7, '#6e4525');
  fillCircle(ctx, x, y, r, '#f7ecd2');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? r - 13 : r - 8;
    drawLine(ctx, x + Math.sin(a) * inner, y - Math.cos(a) * inner,
      x + Math.sin(a) * (r - 3), y - Math.cos(a) * (r - 3), '#5a4028', i % 3 === 0 ? 4 : 2.2);
  }
  drawLine(ctx, x, y, x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52, '#33241a', 6);
  drawLine(ctx, x, y, x + Math.sin(minuteAngle) * r * 0.78, y - Math.cos(minuteAngle) * r * 0.78, '#33241a', 4);
  fillCircle(ctx, x, y, 5.5, '#b8862e');
}

function paintWorkshopRoom(ctx, alt) {
  ctx.fillStyle = verticalGradient(ctx, 0, 450, [[0, '#5a4030'], [0.62, '#6e4e36'], [1, '#4a3222']]);
  ctx.fillRect(0, 0, 600, 450);
  // Wallpaper diamonds + wainscot + floorboards.
  ctx.fillStyle = 'rgba(255,225,180,0.07)';
  for (let wy = 18; wy < 320; wy += 36) {
    for (let wx = (wy % 72 === 18 ? 18 : 36); wx < 600; wx += 36) {
      ctx.beginPath();
      ctx.moveTo(wx, wy - 7); ctx.lineTo(wx + 7, wy); ctx.lineTo(wx, wy + 7); ctx.lineTo(wx - 7, wy);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.fillStyle = '#4e3423';
  ctx.fillRect(0, 322, 600, 14);
  ctx.fillStyle = verticalGradient(ctx, 336, 450, [[0, '#7a5636'], [1, '#54381f']]);
  ctx.fillRect(0, 336, 600, 114);
  ctx.strokeStyle = 'rgba(40,22,10,0.45)';
  ctx.lineWidth = 2;
  for (let fx = 30; fx < 600; fx += 62) {
    ctx.beginPath(); ctx.moveTo(fx, 336); ctx.lineTo(fx - 18, 450); ctx.stroke();
  }
  fillRoundRect(ctx, 196, 392, 220, 44, 10, '#7a3040');
  strokeRoundRect(ctx, 206, 399, 200, 30, 8, '#d8a24a', 2.4);

  // Arched window with night sky, moon sliver and a visiting bird.
  fillRoundRect(ctx, 452, 34, 116, 150, 14, '#3a2a1c');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(460, 42, 100, 134, 10); ctx.clip();
  ctx.fillStyle = verticalGradient(ctx, 42, 176, [[0, '#1e2a55'], [1, '#4a4a7a']]);
  ctx.fillRect(460, 42, 100, 134);
  const rnd = seededRandom(99);
  for (let i = 0; i < 26; i++) fillCircle(ctx, 462 + rnd() * 96, 44 + rnd() * 120, 1.3, '#ffeec2');
  fillCircle(ctx, 536, 66, 13, '#ffedb8');
  fillCircle(ctx, 543, 60, 11, '#26305e');
  if (!alt.has('bird')) {
    ctx.fillStyle = '#141a33';
    fillEllipse(ctx, 502, 90, 13, 8, '#141a33');
    fillCircle(ctx, 514, 84, 6.5, '#141a33');
    ctx.beginPath();
    ctx.moveTo(519, 84); ctx.lineTo(528, 87); ctx.lineTo(519, 89); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(492, 88); ctx.lineTo(478, 80); ctx.lineTo(490, 96); ctx.closePath(); ctx.fill();
    fillCircle(ctx, 516, 82, 1.6, '#ffd76a');
  }
  ctx.restore();
  drawLine(ctx, 510, 42, 510, 176, '#3a2a1c', 6);
  drawLine(ctx, 460, 109, 560, 109, '#3a2a1c', 6);
  fillRoundRect(ctx, 446, 182, 128, 10, 4, '#5a3c22');
}

function paintWorkshopShelves(ctx, alt) {
  // Bookshelf under the window; one spine changes colour.
  fillRoundRect(ctx, 446, 196, 128, 10, 4, '#5a3c22');
  const spines = ['#7a4a8a', '#2a6a7a', '#c9862e', '#5a7a3c', '#a83a30', '#3e5a9a', '#8a5a33'];
  spines.forEach((c, i) => {
    const colour = i === 4 && alt.has('book') ? '#2e5ac9' : c;
    fillRoundRect(ctx, 452 + i * 17, 150 + (i % 3) * 4, 14, 46 - (i % 3) * 4, 2, colour);
    fillRoundRect(ctx, 454 + i * 17, 158 + (i % 3) * 4, 10, 3, 1, 'rgba(255,240,200,0.75)');
  });
  // Jars of screws and a small hourglass on the lower shelf.
  fillRoundRect(ctx, 452, 252, 128, 9, 4, '#5a3c22');
  for (let i = 0; i < 3; i++) {
    fillRoundRect(ctx, 458 + i * 34, 222, 26, 30, 5, 'rgba(200,225,235,0.5)');
    fillRoundRect(ctx, 458 + i * 34, 238, 26, 14, 5, ['#b8862e', '#8a8f9a', '#a85a30'][i]);
    fillRoundRect(ctx, 461 + i * 34, 217, 20, 6, 2, '#6e4525');
  }
  drawLine(ctx, 552, 220, 568, 252, '#6e4525', 4);
  drawLine(ctx, 568, 220, 552, 252, '#6e4525', 4);
  fillRoundRect(ctx, 548, 214, 24, 7, 3, '#6e4525');
  fillRoundRect(ctx, 548, 251, 24, 7, 3, '#6e4525');
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.moveTo(554, 236); ctx.lineTo(566, 236); ctx.lineTo(560, 246); ctx.closePath(); ctx.fill();

  // Gear wall, left; one gear oxidises in B.
  drawGear(ctx, 66, 96, 40, 10, '#b8862e', '#5a4030');
  drawGear(ctx, 138, 76, 27, 8, '#8a8f9a', '#5a4030');
  drawGear(ctx, 118, 182, 34, 9, alt.has('gear') ? '#2e9a8a' : '#c9983a', '#5a4030');
  drawGear(ctx, 52, 196, 24, 8, '#a85a30', '#5a4030');
  drawGear(ctx, 176, 140, 20, 8, '#b8862e', '#5a4030');

  // Pegboard of tools; one wrench goes missing.
  fillRoundRect(ctx, 158, 196, 118, 96, 8, '#7a5636');
  ctx.fillStyle = 'rgba(40,22,10,0.5)';
  for (let py = 208; py < 288; py += 14) for (let px = 168; px < 270; px += 14) fillCircle(ctx, px, py, 1.8, 'rgba(40,22,10,0.5)');
  drawLine(ctx, 182, 214, 182, 258, '#c9ccd4', 6); // screwdriver
  fillRoundRect(ctx, 176, 254, 12, 22, 5, '#c93b30');
  if (!alt.has('wrench')) {
    ctx.strokeStyle = '#c9ccd4'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(204, 228); ctx.lineTo(204, 266); ctx.stroke();
    ctx.beginPath(); ctx.arc(204, 220, 10, Math.PI * 0.7, Math.PI * 2.15); ctx.stroke();
  }
  drawLine(ctx, 232, 216, 232, 252, '#8a5a33', 7); // hammer
  fillRoundRect(ctx, 218, 206, 30, 13, 4, '#8a8f9a');
  drawLine(ctx, 256, 214, 248, 258, '#c9ccd4', 5); // pliers
  drawLine(ctx, 256, 214, 264, 258, '#c9ccd4', 5);
  fillCircle(ctx, 256, 232, 5, '#5a5f6a');

  // Repair-ticket poster; its number flips.
  fillRoundRect(ctx, 368, 172, 60, 66, 5, '#f2e4c4');
  strokeRoundRect(ctx, 368, 172, 60, 66, 5, '#a8845a', 2.4);
  ctx.fillStyle = '#7a4a22';
  ctx.font = '900 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('FIX', 398, 192);
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText(alt.has('poster') ? '21' : '12', 398, 222);
  fillCircle(ctx, 398, 178, 4, '#c93b30');
}

function paintClockWorkshop(ctx, alt) {
  paintWorkshopRoom(ctx, alt);
  paintWorkshopShelves(ctx, alt);

  // The big clock: 10:10 in A (classic display time), 10:40 in B.
  const minute = alt.has('clock') ? (40 / 60) * Math.PI * 2 : (10 / 60) * Math.PI * 2;
  drawClockFace(ctx, 300, 94, 52, (10.17 / 12) * Math.PI * 2, minute);
  drawLine(ctx, 300, 153, 300, 196, '#b8862e', 4); // pendulum
  fillCircle(ctx, 300, 204, 13, '#d8a24a');
  fillRoundRect(ctx, 282, 146, 36, 70, 8, 'rgba(90,60,35,0.55)');

  // Small mantel clocks on a ledge.
  fillRoundRect(ctx, 240, 252, 150, 9, 4, '#5a3c22');
  drawClockFace(ctx, 268, 228, 21, (3 / 12) * Math.PI * 2, (25 / 60) * Math.PI * 2);
  drawClockFace(ctx, 368, 228, 21, (7 / 12) * Math.PI * 2, (5 / 60) * Math.PI * 2);
  // Brass key on a hook between them.
  fillCircle(ctx, 344, 238, 4, '#3a2a1c');
  if (!alt.has('key')) {
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(344, 252, 9, 0, Math.PI * 2); ctx.stroke();
    drawLine(ctx, 344, 261, 344, 282, '#e8b64c', 4.5);
    drawLine(ctx, 344, 274, 354, 274, '#e8b64c', 4);
    drawLine(ctx, 344, 282, 352, 282, '#e8b64c', 4);
  }

  // Workbench with tools, blueprint, candle and lamp.
  fillRoundRect(ctx, 36, 330, 528, 18, 6, '#8a5f38');
  fillRoundRect(ctx, 52, 348, 16, 66, 4, '#6e4525');
  fillRoundRect(ctx, 532, 348, 16, 66, 4, '#6e4525');
  fillRoundRect(ctx, 150, 352, 300, 40, 6, '#5f3c22');
  for (let i = 0; i < 3; i++) {
    strokeRoundRect(ctx, 162 + i * 98, 360, 86, 24, 4, 'rgba(255,225,180,0.35)', 2);
    fillCircle(ctx, 205 + i * 98, 372, 4.5, '#d8a24a');
  }
  fillRoundRect(ctx, 238, 296, 128, 36, 4, '#dfe8f2'); // blueprint
  ctx.strokeStyle = '#5a7ab0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(272, 314, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(272, 314, 6, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 3; i++) drawLine(ctx, 298, 304 + i * 9, 356, 304 + i * 9, '#5a7ab0', 2.4);
  drawGear(ctx, 410, 312, 17, 8, '#b8862e', '#8a5f38');
  drawGear(ctx, 442, 318, 12, 7, '#8a8f9a', '#8a5f38');
  drawLine(ctx, 190, 322, 226, 310, '#c9ccd4', 5);
  fillRoundRect(ctx, 176, 316, 18, 10, 4, '#2a6a7a');

  // Candle in a holder (flame is a difference).
  fillEllipse(ctx, 84, 330, 20, 6, '#6e4525');
  fillRoundRect(ctx, 76, 300, 16, 30, 4, '#f2e4c4');
  drawLine(ctx, 84, 300, 84, 293, '#33241a', 2.4);
  if (!alt.has('candle')) {
    glowDot(ctx, 84, 284, 7, 'rgba(255,180,80,0.9)');
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath();
    ctx.moveTo(84, 272); ctx.quadraticCurveTo(92, 286, 84, 293); ctx.quadraticCurveTo(76, 286, 84, 272);
    ctx.fill();
    fillCircle(ctx, 84, 287, 3.4, '#fff3cf');
  }

  // Desk lamp (shade colour is a difference).
  drawLine(ctx, 540, 330, 528, 292, '#3a3f4a', 6);
  drawLine(ctx, 528, 292, 540, 272, '#3a3f4a', 6);
  fillEllipse(ctx, 540, 332, 22, 6, '#3a3f4a');
  ctx.fillStyle = alt.has('lamp') ? '#8a4ad0' : '#1d8f76';
  ctx.beginPath();
  ctx.moveTo(518, 300); ctx.lineTo(532, 268); ctx.lineTo(552, 268); ctx.lineTo(564, 300);
  ctx.closePath(); ctx.fill();
  glowDot(ctx, 541, 302, 6, 'rgba(255,220,150,0.85)');

  // Potted plant on the floor (its flower is a difference) + stool + toolbox.
  ctx.fillStyle = '#b0512e';
  ctx.beginPath();
  ctx.moveTo(122, 404); ctx.lineTo(170, 404); ctx.lineTo(162, 442); ctx.lineTo(130, 442);
  ctx.closePath(); ctx.fill();
  fillRoundRect(ctx, 118, 396, 56, 12, 4, '#c95f38');
  const leafAngles = [-0.9, -0.5, -0.15, 0.25, 0.65, 1.0];
  leafAngles.forEach((a, i) => {
    const lx = 146 + Math.sin(a) * 34, ly = 396 - Math.cos(a) * 34;
    ctx.strokeStyle = '#3c7a3c'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(146, 398); ctx.quadraticCurveTo(146 + Math.sin(a) * 18, 380, lx, ly); ctx.stroke();
    fillEllipse(ctx, lx, ly, 11, 6, i % 2 ? '#4c9a4c' : '#35703a');
  });
  if (!alt.has('flower')) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      fillCircle(ctx, 146 + Math.cos(a) * 8, 372 + Math.sin(a) * 8, 7, '#f28c28');
    }
    fillCircle(ctx, 146, 372, 6, '#ffd76a');
  }
  fillEllipse(ctx, 486, 392, 30, 9, '#8a5f38');
  drawLine(ctx, 468, 398, 462, 440, '#6e4525', 6);
  drawLine(ctx, 504, 398, 510, 440, '#6e4525', 6);
  fillRoundRect(ctx, 250, 404, 84, 34, 7, '#c93b30');
  strokeRoundRect(ctx, 250, 404, 84, 34, 7, '#8a241c', 2.6);
  ctx.strokeStyle = '#5a5f6a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(292, 404, 20, Math.PI, 0); ctx.stroke();
  fillRoundRect(ctx, 282, 416, 20, 12, 3, '#e8b64c');
}
