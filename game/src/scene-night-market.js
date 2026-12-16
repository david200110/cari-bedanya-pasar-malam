// Level 1 — Pasar Malam (night market): ferris wheel, food stalls, string lights.
// draw(ctx, changed) renders the scene; `changed` is a Set of difference ids that should
// show their altered version (empty for the original panel, all seven for the other).

import { W, H, skyGradient, circle, ring, ellipse, rect, roundRect, line, poly, text, starField, person, cat } from './draw-helpers.js';

export const NIGHT_MARKET_DIFFS = [
  { id: 'moon', x: 66, y: 56, r: 36, label: 'The moon turned into a crescent' },
  { id: 'cabin', x: 452, y: 68, r: 28, label: 'The top ferris-wheel cabin changed colour' },
  { id: 'bulb', x: 168, y: 118, r: 26, label: 'A string-light bulb went out' },
  { id: 'awning', x: 96, y: 200, r: 42, label: 'The left stall awning changed colour' },
  { id: 'sate-sign', x: 452, y: 340, r: 40, label: 'The food-cart sign now reads SOTO' },
  { id: 'cat', x: 214, y: 382, r: 32, label: 'The cat wandered off' },
  { id: 'balloons', x: 322, y: 226, r: 40, label: 'One balloon floated away' },
];

const BULB_COLORS = ['#ffd166', '#ff8fa3', '#7bf1d3', '#f9a826', '#cdbcf2'];

function stringLights(ctx, x1, y1, x2, y2, sag, count, darkIndex = -1) {
  ctx.strokeStyle = 'rgba(20,16,40,.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    line(ctx, x, y, x, y + 7, 'rgba(20,16,40,.9)', 2);
    if (i === darkIndex) {
      circle(ctx, x, y + 13, 5.5, '#4a4560'); // burnt-out bulb
    } else {
      const c = BULB_COLORS[i % BULB_COLORS.length];
      ctx.globalAlpha = 0.28;
      circle(ctx, x, y + 13, 11, c);
      ctx.globalAlpha = 1;
      circle(ctx, x, y + 13, 5.5, c);
      circle(ctx, x - 1.5, y + 11, 1.8, '#fffbe8');
    }
  }
}

function ferrisWheel(ctx, changed) {
  const cx = 452, cy = 152, r = 94;
  // support legs
  line(ctx, cx, cy, cx - 58, 362, '#574b8a', 7);
  line(ctx, cx, cy, cx + 58, 362, '#574b8a', 7);
  line(ctx, cx - 34, 292, cx + 34, 292, '#574b8a', 5);
  ring(ctx, cx, cy, r, '#8f7fd6', 4);
  ring(ctx, cx, cy, r - 16, 'rgba(143,127,214,.5)', 2);
  const cabinColors = ['#e4572e', '#ffb703', '#2ec4b6', '#ff8fa3', '#7bf1d3', '#f9a826', '#cdbcf2', '#4cc9f0'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    line(ctx, cx, cy, x, y, 'rgba(167,147,216,.75)', 3);
    // rim bulbs
    for (let b = 1; b <= 3; b++) {
      const ba = a + (b / 4) * (Math.PI / 4);
      circle(ctx, cx + Math.cos(ba) * r, cy + Math.sin(ba) * r, 3, BULB_COLORS[(i + b) % BULB_COLORS.length]);
    }
    const color = i === 0 && changed.has('cabin') ? '#2ec4b6' : cabinColors[i];
    line(ctx, x, y, x, y + 8, '#d9d2f2', 3);
    roundRect(ctx, x - 15, y + 8, 30, 22, 6, color);
    roundRect(ctx, x - 10, y + 12, 20, 10, 3, '#fff3c4');
    poly(ctx, [[x - 17, y + 9], [x + 17, y + 9], [x, y - 3]], '#3b2a63');
  }
  circle(ctx, cx, cy, 13, '#ffd166');
  circle(ctx, cx, cy, 6, '#e4572e');
}

function stall(ctx, x, w, awningA, awningB, signText, signColor) {
  const topY = 196, counterY = 308;
  // posts + back wall
  rect(ctx, x + 6, topY + 26, w - 12, counterY - topY - 10, '#4a2f22');
  rect(ctx, x + 6, topY + 26, w - 12, 46, '#5d3b29');
  // hanging goods: jars and packets on shelves
  const jarColors = ['#ffb703', '#e4572e', '#2ec4b6', '#ff8fa3', '#f9a826', '#7bf1d3'];
  for (let shelf = 0; shelf < 2; shelf++) {
    const sy = topY + 62 + shelf * 34;
    rect(ctx, x + 14, sy + 16, w - 28, 4, '#7a5230');
    for (let i = 0; i < 6; i++) {
      const jx = x + 20 + i * ((w - 44) / 5);
      roundRect(ctx, jx - 7, sy - 4, 14, 20, 3, jarColors[(i + shelf * 2) % jarColors.length]);
      rect(ctx, jx - 7, sy - 8, 14, 5, '#2e1c12');
    }
  }
  // counter
  rect(ctx, x, counterY, w, 52, '#6b4429');
  rect(ctx, x - 4, counterY - 6, w + 8, 10, '#8a5a36');
  for (let i = 0; i < 5; i++) ellipse(ctx, x + 22 + i * ((w - 40) / 4), counterY - 10, 13, 6, jarColors[i % jarColors.length]);
  // striped awning with scalloped edge
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 8 + (i * (w + 16)) / stripes;
    poly(ctx, [[sx, topY + 30], [sx + (w + 16) / stripes, topY + 30],
               [sx + (w + 16) / stripes - 3, topY - 12], [sx + 3, topY - 12]],
         i % 2 ? awningB : awningA);
    ellipse(ctx, sx + (w + 16) / stripes / 2, topY + 31, (w + 16) / stripes / 2, 7, i % 2 ? awningB : awningA);
  }
  // sign board
  roundRect(ctx, x + w / 2 - 52, topY - 44, 104, 28, 6, signColor);
  text(ctx, signText, x + w / 2, topY - 29, 17, '#fff7e0');
  // side lanterns
  for (const lx of [x + 2, x + w - 2]) {
    line(ctx, lx, topY + 30, lx, topY + 44, '#2e1c12', 2);
    ellipse(ctx, lx, topY + 56, 9, 12, '#ffcf5c');
    ellipse(ctx, lx, topY + 56, 5, 12, '#ffb703');
  }
}

function satayCart(ctx, changed) {
  const x = 386, y = 318;
  // umbrella
  line(ctx, x + 66, y - 96, x + 66, y + 6, '#5d3b29', 4);
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + (i / 6) * Math.PI;
    const a2 = Math.PI + ((i + 1) / 6) * Math.PI;
    poly(ctx, [[x + 66, y - 96],
               [x + 66 + Math.cos(a1) * 84, y - 96 + Math.sin(a1) * 34],
               [x + 66 + Math.cos(a2) * 84, y - 96 + Math.sin(a2) * 34]],
         i % 2 ? '#fff3c4' : '#2a9d5c');
  }
  // cart body + glass case with skewers
  roundRect(ctx, x, y, 132, 46, 6, '#7a4a21');
  roundRect(ctx, x + 8, y - 40, 74, 42, 4, 'rgba(190,230,240,.75)');
  rect(ctx, x + 8, y - 40, 74, 6, '#5d3b29');
  for (let i = 0; i < 6; i++) {
    const sx = x + 18 + i * 11;
    line(ctx, sx, y - 4, sx + 4, y - 32, '#c98a5e', 2);
    circle(ctx, sx + 2, y - 18, 4.5, '#8a4b12');
    circle(ctx, sx + 3, y - 26, 4.5, '#a85d18');
  }
  // grill smoke
  ctx.globalAlpha = 0.5;
  ellipse(ctx, x + 108, y - 26, 12, 7, '#cfd4e6');
  ellipse(ctx, x + 116, y - 42, 16, 9, '#cfd4e6');
  ctx.globalAlpha = 1;
  rect(ctx, x + 92, y - 14, 34, 12, '#333');
  for (let i = 0; i < 4; i++) circle(ctx, x + 98 + i * 8, y - 15, 3.4, '#ff7b33');
  // sign
  roundRect(ctx, x + 14, y + 10, 104, 26, 5, '#b91c1c');
  text(ctx, changed.has('sate-sign') ? 'SOTO AYAM' : 'SATE AYAM', x + 66, y + 24, 16, '#ffe9b8');
  // wheels + stool
  circle(ctx, x + 24, y + 52, 13, '#2b2118'); circle(ctx, x + 24, y + 52, 5, '#8a5a36');
  circle(ctx, x + 108, y + 52, 13, '#2b2118'); circle(ctx, x + 108, y + 52, 5, '#8a5a36');
  rect(ctx, x + 140, y + 30, 26, 6, '#2ec4b6');
  line(ctx, x + 144, y + 36, x + 142, y + 54, '#17877c', 4);
  line(ctx, x + 162, y + 36, x + 164, y + 54, '#17877c', 4);
}

export function drawNightMarket(ctx, changed) {
  skyGradient(ctx, [[0, '#0d1030'], [0.55, '#23205c'], [0.82, '#4a2a6e'], [1, '#6e3560']]);
  starField(ctx, 42, 90, 190);
  // moon (difference: full vs crescent)
  ctx.globalAlpha = 0.25; circle(ctx, 66, 56, 42, '#ffe9b8'); ctx.globalAlpha = 1;
  circle(ctx, 66, 56, 27, '#f7ead0');
  circle(ctx, 56, 48, 5, '#e3d2ae'); circle(ctx, 76, 64, 4, '#e3d2ae'); circle(ctx, 70, 44, 3, '#e3d2ae');
  if (changed.has('moon')) circle(ctx, 84, 46, 24, '#141238');
  // distant rooftops
  poly(ctx, [[0, 250], [60, 214], [120, 250], [180, 222], [250, 250], [320, 218], [560, 250], [560, 360], [0, 360]], '#1c1745');
  ferrisWheel(ctx, changed);
  // entrance sign arch
  roundRect(ctx, 168, 26, 196, 40, 10, '#7c2d12');
  roundRect(ctx, 174, 31, 184, 30, 8, '#9a3412');
  text(ctx, 'PASAR MALAM', 266, 47, 25, '#ffd166');
  for (let i = 0; i < 9; i++) circle(ctx, 182 + i * 21, 24, 3.6, BULB_COLORS[i % BULB_COLORS.length]);
  line(ctx, 176, 66, 176, 150, '#574b8a', 5);
  line(ctx, 356, 66, 356, 150, '#574b8a', 5);
  // string lights (difference: one bulb out on the first strand)
  stringLights(ctx, 6, 84, 330, 66, 52, 13, changed.has('bulb') ? 6 : -1);
  stringLights(ctx, 230, 92, 554, 78, 46, 12);
  // ground
  rect(ctx, 0, 358, W, H - 358, '#2a2140');
  rect(ctx, 0, 358, W, 5, '#3d3160');
  for (let i = 0; i < 12; i++) ellipse(ctx, 30 + i * 47, 392 + (i % 3) * 9, 17, 3.5, 'rgba(255,209,102,.13)');
  // stalls (difference: left awning colour)
  const awningA = changed.has('awning') ? '#2a9d5c' : '#d62828';
  stall(ctx, 18, 156, awningA, '#fff3c4', 'ES TEH', '#0f766e');
  stall(ctx, 196, 140, '#4361ee', '#fff3c4', 'MAINAN', '#7c3aed');
  satayCart(ctx, changed);
  // people
  person(ctx, 120, 404, 92, { shirt: '#ffb703', pants: '#274156', hat: '#e4572e' });
  person(ctx, 262, 400, 86, { shirt: '#ff8fa3', pants: '#7c3aed', skirt: true, hair: '#120c08' });
  person(ctx, 356, 402, 90, { shirt: '#2ec4b6', pants: '#33304d' });
  // kid with balloons (difference: one balloon gone)
  person(ctx, 306, 406, 62, { shirt: '#4cc9f0', pants: '#e4572e', armUp: true });
  const handX = 306 + 62 * 0.3, handY = 406 - 62 + 62 * 0.11 * 2.1 - 62 * 0.22 + 4;
  const balloons = changed.has('balloons')
    ? [[300, 214, '#ff8fa3'], [338, 202, '#ffd166']]
    : [[300, 214, '#ff8fa3'], [322, 196, '#2ec4b6'], [344, 212, '#ffd166']];
  for (const [bx, by, c] of balloons) {
    ctx.strokeStyle = 'rgba(240,235,255,.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(handX, handY);
    ctx.quadraticCurveTo((handX + bx) / 2 + 6, (handY + by) / 2, bx, by + 20); ctx.stroke();
    ellipse(ctx, bx, by, 15, 19, c);
    ellipse(ctx, bx - 5, by - 7, 4.5, 7, 'rgba(255,255,255,.55)');
    poly(ctx, [[bx - 3, by + 19], [bx + 3, by + 19], [bx, by + 24]], c);
  }
  // crates + motorbike silhouette at the edges
  rect(ctx, 470, 372, 34, 26, '#6b4429'); rect(ctx, 478, 348, 30, 24, '#7a5230');
  line(ctx, 470, 385, 504, 385, '#4a2f22', 3); line(ctx, 478, 360, 508, 360, '#4a2f22', 3);
  // cat (difference: present vs gone)
  if (!changed.has('cat')) cat(ctx, 214, 402);
  else ellipse(ctx, 214, 400, 20, 4, 'rgba(0,0,0,.25)');
}
