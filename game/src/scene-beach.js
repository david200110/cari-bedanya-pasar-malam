// Level 3 — Pantai Senja (sunset beach): fishing boat, palms, sandcastle and a crab.
// draw(ctx, changed) renders the scene; `changed` holds the difference ids showing
// their altered version (empty for the original panel, all seven for the other).

import { W, H, skyGradient, circle, ellipse, rect, roundRect, line, poly, text, seeded, person, palmTree } from './draw-helpers.js';

export const BEACH_DIFFS = [
  { id: 'sun', x: 196, y: 216, r: 42, label: 'The sun sank lower toward the sea' },
  { id: 'birds', x: 428, y: 76, r: 38, label: 'One bird left the flock' },
  { id: 'sail', x: 424, y: 238, r: 40, label: 'The boat sail changed colour' },
  { id: 'coconuts', x: 460, y: 148, r: 34, label: 'A coconut fell from the palm' },
  { id: 'umbrella', x: 142, y: 312, r: 42, label: 'The beach umbrella changed colour' },
  { id: 'castle-flag', x: 312, y: 338, r: 30, label: 'The sandcastle lost its flag' },
  { id: 'crab', x: 398, y: 398, r: 32, label: 'The crab scuttled away' },
];

function cloud(ctx, x, y, scale, color) {
  ellipse(ctx, x, y, 42 * scale, 13 * scale, color);
  ellipse(ctx, x + 30 * scale, y + 4 * scale, 30 * scale, 10 * scale, color);
  ellipse(ctx, x - 32 * scale, y + 5 * scale, 26 * scale, 9 * scale, color);
}

function bird(ctx, x, y, s) {
  ctx.strokeStyle = '#3a2a4a';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y);
  ctx.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  ctx.stroke();
}

function lighthouse(ctx) {
  // rocky point on the left
  poly(ctx, [[0, 330], [26, 292], [74, 284], [112, 308], [128, 340], [0, 348]], '#5a4a5e');
  poly(ctx, [[26, 292], [74, 284], [92, 306], [40, 314]], '#6e5a72');
  // striped tower
  poly(ctx, [[52, 292], [60, 196], [84, 196], [92, 292]], '#f4ede1');
  poly(ctx, [[55, 262], [89, 262], [91, 284], [53, 284]], '#d62828');
  poly(ctx, [[58, 224], [86, 224], [87, 242], [57, 242]], '#d62828');
  rect(ctx, 56, 186, 32, 12, '#3a2a4a');
  roundRect(ctx, 62, 164, 20, 24, 3, '#ffd166');
  circle(ctx, 72, 176, 6, '#fff3c4');
  poly(ctx, [[58, 164], [86, 164], [72, 146]], '#3a2a4a');
  roundRect(ctx, 66, 268, 12, 24, 5, '#3a2a4a');
  // light beam toward the sea
  ctx.globalAlpha = 0.16;
  poly(ctx, [[82, 170], [300, 226], [300, 262], [82, 184]], '#ffe9b8');
  ctx.globalAlpha = 1;
}

function fishingBoat(ctx, changed) {
  const x = 424, waterY = 312;
  // hull
  poly(ctx, [[x - 58, waterY - 16], [x + 62, waterY - 16], [x + 42, waterY + 14], [x - 38, waterY + 14]], '#8a4b2a');
  poly(ctx, [[x - 58, waterY - 16], [x + 62, waterY - 16], [x + 56, waterY - 4], [x - 52, waterY - 4]], '#0f766e');
  text(ctx, 'NELAYAN', x + 2, waterY + 4, 12, '#ffe9b8');
  // mast + sail (difference: sail colour)
  line(ctx, x - 4, waterY - 14, x - 4, waterY - 118, '#5d3b29', 5);
  const sail = changed.has('sail') ? '#7c3aed' : '#fff3c4';
  poly(ctx, [[x, waterY - 116], [x, waterY - 22], [x + 52, waterY - 22]], sail);
  poly(ctx, [[x - 8, waterY - 108], [x - 8, waterY - 22], [x - 42, waterY - 22]], changed.has('sail') ? '#cdbcf2' : '#ffb703');
  line(ctx, x - 4, waterY - 118, x + 58, waterY - 18, 'rgba(60,40,20,.6)', 2);
  // pennant + fisherman + lantern
  poly(ctx, [[x - 4, waterY - 118], [x + 20, waterY - 112], [x - 4, waterY - 106]], '#d62828');
  person(ctx, x - 30, waterY - 14, 44, { shirt: '#4361ee', pants: '#5d3b29', hat: '#e8dcc4' });
  line(ctx, x + 56, waterY - 16, x + 56, waterY - 44, '#5d3b29', 3);
  ellipse(ctx, x + 56, waterY - 52, 7, 9, '#ffcf5c');
  ctx.globalAlpha = 0.3; circle(ctx, x + 56, waterY - 52, 15, '#ffcf5c'); ctx.globalAlpha = 1;
  // wake
  ctx.globalAlpha = 0.5;
  ellipse(ctx, x, waterY + 20, 66, 6, '#ffffff');
  ellipse(ctx, x - 20, waterY + 30, 44, 4, '#ffffff');
  ctx.globalAlpha = 1;
}

function crab(ctx, x, y) {
  ellipse(ctx, x, y, 17, 11, '#e4572e');
  ellipse(ctx, x, y - 3, 12, 7, '#f2703f');
  for (const s of [-1, 1]) {
    // claw arms
    line(ctx, x + s * 14, y - 4, x + s * 26, y - 16, '#d62828', 5);
    circle(ctx, x + s * 29, y - 19, 8, '#e4572e');
    poly(ctx, [[x + s * 29, y - 19], [x + s * 38, y - 26], [x + s * 36, y - 14]], '#fff3c4');
    // walking legs
    for (let i = 0; i < 3; i++) {
      line(ctx, x + s * 13, y + 2 + i * 3, x + s * (24 + i * 3), y + 12, '#c2410c', 3.5);
    }
    // eye stalks
    line(ctx, x + s * 6, y - 9, x + s * 8, y - 19, '#c2410c', 3);
    circle(ctx, x + s * 8, y - 21, 4, '#fffdf4');
    circle(ctx, x + s * 8, y - 21, 2, '#1d2733');
  }
}

function sandcastle(ctx, changed) {
  const x = 304, base = 408;
  ellipse(ctx, x, base + 2, 58, 9, 'rgba(160,110,50,.35)');
  // keep + towers, a shade darker than the beach so the castle reads clearly
  poly(ctx, [[x - 34, base], [x + 34, base], [x + 26, base - 42], [x - 26, base - 42]], '#dda855');
  poly(ctx, [[x + 6, base], [x + 34, base], [x + 26, base - 42], [x + 4, base - 42]], '#cf9842');
  for (const tx of [x - 44, x + 44]) {
    poly(ctx, [[tx - 15, base], [tx + 15, base], [tx + 11, base - 34], [tx - 11, base - 34]], '#dda855');
    for (let i = -1; i <= 1; i++) rect(ctx, tx + i * 10 - 4, base - 42, 8, 9, '#dda855');
    roundRect(ctx, tx - 5, base - 24, 10, 14, 4, '#a8792f');
  }
  for (let i = -2; i <= 2; i++) rect(ctx, x + i * 12 - 4, base - 52, 8, 11, '#dda855');
  roundRect(ctx, x - 10, base - 26, 20, 26, 8, '#b98a44');   // gate
  circle(ctx, x, base - 34, 5, '#fff3c4');                    // shell window
  // moat + bucket and spade
  ctx.strokeStyle = 'rgba(120,180,200,.8)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, base + 4, 66, 10, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  poly(ctx, [[x + 66, base - 2], [x + 88, base - 2], [x + 84, base - 24], [x + 70, base - 24]], '#2ec4b6');
  line(ctx, x + 92, base, x + 104, base - 26, '#e4572e', 4);
  ellipse(ctx, x + 106, base - 30, 6, 9, '#ffb703');
  // flag (difference: present vs gone)
  if (!changed.has('castle-flag')) {
    line(ctx, x, base - 52, x, base - 84, '#8a5a36', 3.5);
    poly(ctx, [[x, base - 84], [x + 26, base - 77], [x, base - 69]], '#d62828');
  }
}

export function drawBeach(ctx, changed) {
  skyGradient(ctx, [[0, '#3b2a63'], [0.34, '#8e4585'], [0.58, '#e56b6f'], [0.76, '#f9a826'], [1, '#f9a826']]);
  // sun (difference: higher vs sinking into the sea)
  const sunY = changed.has('sun') ? 238 : 196;
  ctx.globalAlpha = 0.32; circle(ctx, 196, sunY, 62, '#ffd166'); ctx.globalAlpha = 1;
  circle(ctx, 196, sunY, 40, '#ffdf8e');
  circle(ctx, 196, sunY, 33, '#fff3c4');
  cloud(ctx, 96, 64, 1, 'rgba(255,190,170,.75)');
  cloud(ctx, 330, 44, 0.8, 'rgba(255,205,180,.7)');
  cloud(ctx, 486, 108, 0.9, 'rgba(255,180,160,.65)');
  cloud(ctx, 210, 118, 0.65, 'rgba(255,215,190,.6)');
  // birds (difference: five vs four)
  const flock = [[388, 64, 1.35], [424, 48, 1.55], [460, 66, 1.3], [406, 94, 1.15], [448, 96, 1.1]];
  const shown = changed.has('birds') ? flock.slice(0, 4) : flock;
  for (const [bx, by, s] of shown) bird(ctx, bx, by, s);
  // sea
  const sea = ctx.createLinearGradient(0, 252, 0, 348);
  sea.addColorStop(0, '#e56b6f');
  sea.addColorStop(0.35, '#7a5a9e');
  sea.addColorStop(1, '#2e4a7a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 252, W, 96);
  // sun glitter path
  const rnd = seeded(23);
  for (let i = 0; i < 46; i++) {
    const gy = 258 + rnd() * 82;
    const spread = 14 + (gy - 252) * 0.55;
    const gx = 196 + (rnd() - 0.5) * 2 * spread;
    ctx.globalAlpha = 0.35 + rnd() * 0.55;
    rect(ctx, gx - 7 - rnd() * 10, gy, 14 + rnd() * 20, 2.6, '#ffd166');
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 22; i++) {                              // wave sparkles elsewhere
    const wx = rnd() * W, wy = 262 + rnd() * 76;
    ctx.globalAlpha = 0.25 + rnd() * 0.4;
    rect(ctx, wx, wy, 10 + rnd() * 16, 2.2, '#cfe8ff');
  }
  ctx.globalAlpha = 1;
  lighthouse(ctx);
  fishingBoat(ctx, changed);
  // sand
  const sand = ctx.createLinearGradient(0, 336, 0, H);
  sand.addColorStop(0, '#f2d49b');
  sand.addColorStop(1, '#e0b978');
  ctx.fillStyle = sand;
  ctx.beginPath();
  ctx.moveTo(0, 348);
  ctx.quadraticCurveTo(180, 330, 360, 342);
  ctx.quadraticCurveTo(470, 350, W, 340);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4;   // foam edge
  ctx.beginPath();
  ctx.moveTo(0, 348);
  ctx.quadraticCurveTo(180, 330, 360, 342);
  ctx.quadraticCurveTo(470, 350, W, 340);
  ctx.stroke();
  // palms (difference: coconuts on the tall right palm)
  palmTree(ctx, 36, 402, 128, 1, 3);
  const coconuts = changed.has('coconuts') ? 1 : 3;
  palmTree(ctx, 516, 414, 268, -1, coconuts);
  if (changed.has('coconuts')) circle(ctx, 486, 402, 7, '#6b8e3d'); // fallen coconut
  // umbrella + towel (difference: umbrella colour)
  line(ctx, 142, 322, 154, 398, '#8a5a36', 4.5);
  const umbA = changed.has('umbrella') ? '#7c3aed' : '#d62828';
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + (i / 6) * Math.PI;
    const a2 = Math.PI + ((i + 1) / 6) * Math.PI;
    poly(ctx, [[142, 322],
               [142 + Math.cos(a1) * 76, 322 + Math.sin(a1) * 40],
               [142 + Math.cos(a2) * 76, 322 + Math.sin(a2) * 40]],
         i % 2 ? '#fff3c4' : umbA);
  }
  circle(ctx, 142, 318, 5, '#8a5a36');
  poly(ctx, [[96, 404], [196, 404], [186, 386], [106, 386]], '#2ec4b6');
  poly(ctx, [[116, 404], [136, 404], [130, 386], [120, 386]], '#fff3c4');
  poly(ctx, [[156, 404], [176, 404], [168, 386], [158, 386]], '#fff3c4');
  person(ctx, 214, 406, 80, { shirt: '#ffb703', pants: '#0f766e', hat: '#fff3c4' });
  person(ctx, 248, 408, 58, { shirt: '#ff8fa3', pants: '#4361ee', armUp: true });
  sandcastle(ctx, changed);
  // shells + starfish
  const shellRnd = seeded(31);
  for (let i = 0; i < 12; i++) {
    ellipse(ctx, 30 + shellRnd() * 500, 382 + shellRnd() * 32, 5, 3.4, i % 2 ? '#fff3e0' : '#ffb3c1');
  }
  ctx.save();
  ctx.translate(452, 388);
  ctx.rotate(0.4);
  ctx.fillStyle = '#f2703f';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 6 : 14;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // crab (difference: present vs gone)
  if (!changed.has('crab')) crab(ctx, 398, 398);
  else ellipse(ctx, 398, 406, 22, 4, 'rgba(160,110,50,.4)');
}
