// scene-lantern-market.js — Scene 1: Lantern Row Night Market (easy).
// paintLanternMarket draws the whole scene; `alt` is the set of difference
// ids switched on for Picture B, so both panels share one description.
'use strict';

const MARKET_DIFFERENCES = [
  { id: 'moon', x: 518, y: 56, r: 36, label: 'The moon lost its bite — crescent became full' },
  { id: 'bulb', x: 196, y: 92, r: 32, label: 'One bulb on the top string went out' },
  { id: 'window', x: 76, y: 108, r: 32, label: 'A lit window upstairs went dark' },
  { id: 'lantern', x: 300, y: 128, r: 38, label: 'The big centre lantern changed colour' },
  { id: 'sign', x: 452, y: 196, r: 36, label: 'Stall number 7 became number 9' },
  { id: 'hat', x: 212, y: 302, r: 34, label: 'A shopper swapped her teal cap for purple' },
  { id: 'jars', x: 500, y: 292, r: 36, label: 'One honey jar vanished from the counter' },
  { id: 'cat', x: 92, y: 392, r: 38, label: 'The cat on the crate slipped away' },
  { id: 'fruit', x: 528, y: 398, r: 36, label: 'Oranges in the crate turned into green apples' },
];

function paintMarketSky(ctx, alt) {
  ctx.fillStyle = verticalGradient(ctx, 0, 450, [[0, '#1b2450'], [0.45, '#27336b'], [0.72, '#4a3566'], [1, '#2a2140']]);
  ctx.fillRect(0, 0, 600, 450);
  const rnd = seededRandom(1234);
  for (let i = 0; i < 90; i++) {
    const sx = rnd() * 600, sy = rnd() * 190, sr = 0.8 + rnd() * 1.6;
    ctx.globalAlpha = 0.35 + rnd() * 0.6;
    fillCircle(ctx, sx, sy, sr, '#ffeec2');
  }
  ctx.globalAlpha = 1;
  // Moon: crescent in A, full in B.
  glowDot(ctx, 518, 56, 20, 'rgba(255,238,190,0.85)');
  fillCircle(ctx, 518, 56, 24, '#ffedb8');
  fillCircle(ctx, 510, 48, 5, 'rgba(210,180,120,0.5)');
  fillCircle(ctx, 526, 64, 4, 'rgba(210,180,120,0.45)');
  if (!alt.has('moon')) fillCircle(ctx, 532, 46, 21, '#232c5c');
}

function paintMarketBuildings(ctx, alt) {
  const blocks = [
    { x: 0, w: 150, top: 78, c: '#2c2a52' }, { x: 140, w: 130, top: 58, c: '#332c5c' },
    { x: 330, w: 140, top: 66, c: '#2c2a52' }, { x: 460, w: 140, top: 88, c: '#38305f' },
  ];
  for (const b of blocks) {
    ctx.fillStyle = b.c;
    ctx.fillRect(b.x, b.top, b.w, 300 - b.top);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.moveTo(b.x - 4, b.top); ctx.lineTo(b.x + b.w / 2, b.top - 20); ctx.lineTo(b.x + b.w + 4, b.top);
    ctx.closePath(); ctx.fill();
  }
  // Windows grid; one upstairs window is a difference.
  const rnd = seededRandom(777);
  for (const b of blocks) {
    for (let wy = b.top + 22; wy < 250; wy += 42) {
      for (let wx = b.x + 16; wx < b.x + b.w - 22; wx += 36) {
        const lit = rnd() > 0.42;
        fillRoundRect(ctx, wx, wy, 18, 24, 3, lit ? '#ffca7a' : '#1d2148');
        drawLine(ctx, wx + 9, wy, wx + 9, wy + 24, 'rgba(40,30,60,0.6)', 2);
      }
    }
  }
  fillRoundRect(ctx, 67, 96, 18, 24, 3, alt.has('window') ? '#1d2148' : '#ffd98c');
  drawLine(ctx, 76, 96, 76, 120, 'rgba(40,30,60,0.6)', 2);
  strokeRoundRect(ctx, 67, 96, 18, 24, 3, 'rgba(255,220,150,0.5)', 1.6);
}

function paintMarketStall(ctx, x, awningA, awningB, counter) {
  // Warm interior back panel with stocked shelves, so stalls feel lived-in.
  ctx.fillStyle = verticalGradient(ctx, 196, 352, [[0, '#4a2c3e'], [1, '#33203a']]);
  ctx.fillRect(x + 8, 196, 204, 158);
  const bottleColours = ['#3ec6a7', '#e8a13c', '#c93b6e', '#3e7fc6', '#8fc63c', '#e8574a'];
  for (const shelfY of [238, 272]) {
    fillRoundRect(ctx, x + 22, shelfY + 16, 176, 6, 3, '#6e4525');
    for (let i = 0; i < 8; i++) {
      const bx = x + 30 + i * 22;
      fillRoundRect(ctx, bx, shelfY - 8, 13, 24, 4, bottleColours[(i + (shelfY > 250 ? 3 : 0)) % bottleColours.length]);
      fillRoundRect(ctx, bx + 4, shelfY - 14, 5, 7, 2, '#d8c9a8');
      fillRoundRect(ctx, bx + 2.5, shelfY + 2, 8, 8, 2, 'rgba(255,246,220,0.85)');
    }
  }
  drawBulbString(ctx, x + 16, 206, x + 204, 206, 10, 7,
    ['rgba(255,190,90,0.75)', 'rgba(255,150,200,0.75)'], -1);
  drawLine(ctx, x + 12, 196, x + 12, 352, '#4a2f1a', 7);
  drawLine(ctx, x + 208, 196, x + 208, 352, '#4a2f1a', 7);
  fillRoundRect(ctx, x, 300, 220, 58, 6, counter);
  fillRoundRect(ctx, x - 6, 292, 232, 16, 6, '#a06a3c');
  ctx.strokeStyle = 'rgba(50,28,10,0.5)';
  ctx.lineWidth = 2;
  for (let px = x + 28; px < x + 220; px += 32) {
    ctx.beginPath(); ctx.moveTo(px, 310); ctx.lineTo(px, 354); ctx.stroke();
  }
  drawAwning(ctx, x - 14, 158, 248, 40, awningA, awningB, 31);
  drawLine(ctx, x - 14, 158, x + 234, 158, 'rgba(0,0,0,0.3)', 3);
}

function paintLanternMarket(ctx, alt) {
  paintMarketSky(ctx, alt);
  paintMarketBuildings(ctx, alt);

  // Festoon strings across the street (one bulb is a difference).
  drawBulbString(ctx, 6, 66, 300, 44, 26, 9, ['rgba(255,180,90,0.8)', 'rgba(255,120,110,0.8)', 'rgba(120,230,200,0.8)'], alt.has('bulb') ? 5 : -1);
  drawBulbString(ctx, 300, 44, 594, 70, 24, 9, ['rgba(120,230,200,0.8)', 'rgba(255,180,90,0.8)', 'rgba(255,150,200,0.8)'], -1);
  drawBunting(ctx, 20, 128, 580, 118, 20, ['#e8574a', '#f2b04a', '#3ec6a7', '#7a6fd0', '#e88bb0'], 22, 26);

  // Hanging lanterns, big centre one changes colour in B.
  drawLantern(ctx, 96, 150, 44, 54, '#e8574a', '#a82e24');
  drawLantern(ctx, 512, 142, 44, 54, '#f2a03c', '#b96a18');
  drawLantern(ctx, 300, 96, 62, 76, alt.has('lantern') ? '#2fbfa5' : '#e8402f', alt.has('lantern') ? '#177a68' : '#9c2418');
  drawLantern(ctx, 196, 168, 34, 42, '#f2b04a', '#c07c1e');
  drawLantern(ctx, 408, 164, 34, 42, '#e88bb0', '#b0517c');

  // Two stalls.
  paintMarketStall(ctx, 26, '#c93b30', '#f4e3c2', '#6e4525');
  paintMarketStall(ctx, 354, '#1d7a6e', '#f4e3c2', '#5f3c22');

  // Left stall goods: stacked bowls, hanging dried peppers, spice mounds.
  for (let i = 0; i < 3; i++) fillEllipse(ctx, 70, 288 - i * 9, 20 - i * 3, 7, ['#3e7fc6', '#e8574a', '#f2b04a'][i]);
  for (let i = 0; i < 5; i++) {
    drawLine(ctx, 128 + i * 4, 206, 128 + i * 4, 232 + (i % 2) * 8, '#7a2a1a', 2);
    fillEllipse(ctx, 128 + i * 4, 240 + (i % 2) * 8, 4, 9, '#d63c28');
  }
  const spice = ['#e8a13c', '#c93b30', '#7a9a3c', '#8a4a8a'];
  spice.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(158 + i * 24, 292); ctx.lineTo(170 + i * 24, 268); ctx.lineTo(182 + i * 24, 292);
    ctx.closePath(); ctx.fill();
    fillEllipse(ctx, 170 + i * 24, 292, 13, 4, '#5f3c1e');
  });

  // Right stall: honey jars (one vanishes), bread loaves, sign number.
  const jarCount = alt.has('jars') ? 3 : 4;
  for (let i = 0; i < jarCount; i++) {
    const jx = 470 + i * 26;
    fillRoundRect(ctx, jx, 262, 20, 30, 6, '#e8a13c');
    fillRoundRect(ctx, jx + 2, 256, 16, 8, 3, '#8a5a33');
    fillRoundRect(ctx, jx + 4, 272, 12, 10, 2, '#fff2d8');
  }
  for (let i = 0; i < 3; i++) fillEllipse(ctx, 396 + i * 30, 284, 15, 9, '#d99a55');
  drawSign(ctx, 424, 178, 56, 38, '#f4e3c2', '#8a2a1a', alt.has('sign') ? '9' : '7', 27);
  drawSign(ctx, 58, 206, 66, 34, '#274a5e', '#ffd98c', 'TEA', 19);

  // Street, rug, crates, cat, fruit.
  ctx.fillStyle = verticalGradient(ctx, 352, 450, [[0, '#3a2c4e'], [1, '#241c38']]);
  ctx.fillRect(0, 352, 600, 98);
  const rnd = seededRandom(4242);
  ctx.strokeStyle = 'rgba(255,220,170,0.13)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const px = rnd() * 600, py = 360 + rnd() * 84;
    ctx.beginPath(); ctx.ellipse(px, py, 16 + rnd() * 22, 5 + rnd() * 4, 0, 0, Math.PI * 2); ctx.stroke();
  }
  fillRoundRect(ctx, 238, 392, 130, 40, 8, '#8a2f3c');
  strokeRoundRect(ctx, 246, 398, 114, 28, 6, '#e8b64c', 2.4);
  drawCrate(ctx, 52, 396, 84, 42, '#c93b30');
  if (!alt.has('cat')) drawCat(ctx, 92, 398, 34, '#1c1a2e');
  drawCrate(ctx, 486, 392, 88, 44, alt.has('fruit') ? '#8fc63c' : '#f28c28');
  drawCrate(ctx, 392, 404, 70, 36, '#e8c33c');

  // Crowd: shoppers and stall-keepers (one cap changes colour).
  drawPerson(ctx, 150, 356, 96, '#3e7fc6', '#e8b48c', 'bun', '#2a2018', false);
  drawPerson(ctx, 212, 386, 104, '#c95a3c', '#c98a5e', 'cap', alt.has('hat') ? '#8a4ad0' : '#1d9a8a', true);
  drawPerson(ctx, 322, 372, 98, '#5a7a3c', '#e8b48c', 'wide', '#e8c33c', false);
  drawPerson(ctx, 452, 360, 92, '#7a4a8a', '#a06a42', 'bun', '#181018', true);
  drawPerson(ctx, 560, 388, 100, '#2a6a7a', '#e8b48c', 'cap', '#e8574a', false);
  fillRoundRect(ctx, 196, 352, 26, 20, 4, '#f2b04a'); // shopping bag
  drawLine(ctx, 202, 352, 209, 340, '#8a5a33', 2.4);
  drawLine(ctx, 216, 352, 209, 340, '#8a5a33', 2.4);
}
