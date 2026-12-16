// Level 2 — Stasiun Kereta (train station): morning platform, a waiting train, pigeons.
// draw(ctx, changed) renders the scene; `changed` holds the difference ids showing
// their altered version (empty for the original panel, all seven for the other).

import { W, H, skyGradient, circle, ring, ellipse, rect, roundRect, line, poly, text, seeded, person, pigeon } from './draw-helpers.js';

export const STATION_DIFFS = [
  { id: 'station-sign', x: 112, y: 84, r: 44, label: 'The station sign now reads STASIUN KITA' },
  { id: 'clock', x: 306, y: 96, r: 34, label: 'The platform clock shows a different time' },
  { id: 'signal', x: 188, y: 216, r: 28, label: 'The signal light turned red' },
  { id: 'window', x: 348, y: 239, r: 30, label: 'One carriage window went dark' },
  { id: 'loco-number', x: 486, y: 292, r: 34, label: 'The locomotive number changed' },
  { id: 'suitcase', x: 166, y: 376, r: 32, label: 'The suitcase changed colour' },
  { id: 'pigeons', x: 286, y: 388, r: 36, label: 'A pigeon flew away' },
];

function mountains(ctx) {
  poly(ctx, [[0, 210], [90, 118], [170, 196], [260, 104], [350, 200], [440, 126], [560, 208], [560, 330], [0, 330]], '#7d8fb3');
  poly(ctx, [[90, 118], [112, 142], [90, 152], [70, 140]], '#eef3fb');
  poly(ctx, [[260, 104], [284, 130], [260, 142], [238, 128]], '#eef3fb');
  poly(ctx, [[440, 126], [460, 148], [440, 156], [422, 146]], '#eef3fb');
  poly(ctx, [[0, 260], [120, 196], [240, 262], [380, 200], [560, 264], [560, 340], [0, 340]], '#5d7a68');
}

function stationBuilding(ctx, changed) {
  // main hall on the left
  rect(ctx, 8, 108, 208, 224, '#e8dcc4');
  rect(ctx, 8, 108, 208, 14, '#c9b48c');
  poly(ctx, [[-4, 112], [112, 58], [228, 112]], '#8a4b2a');       // tiled roof
  for (let i = 0; i < 9; i++) line(ctx, 12 + i * 25, 108 - Math.abs(i - 4) * -2, 26 + i * 22, 84, 'rgba(90,45,20,.35)', 2);
  // sign board (difference: KOTA -> KITA)
  roundRect(ctx, 30, 70, 164, 30, 6, '#1d4e5f');
  text(ctx, changed.has('station-sign') ? 'STASIUN KITA' : 'STASIUN KOTA', 112, 86, 19, '#ffe9b8');
  // arched windows and door
  for (const wx of [36, 84, 132]) {
    roundRect(ctx, wx, 140, 34, 62, 14, '#33566b');
    roundRect(ctx, wx + 4, 144, 26, 54, 10, '#bfe3f2');
    line(ctx, wx + 17, 144, wx + 17, 198, '#33566b', 3);
    line(ctx, wx + 4, 172, wx + 30, 172, '#33566b', 3);
  }
  roundRect(ctx, 176, 196, 34, 136, 14, '#5d3b29');
  circle(ctx, 202, 268, 3.5, '#ffd166');
  // ticket window with queue sign
  roundRect(ctx, 30, 224, 92, 54, 5, '#33566b');
  roundRect(ctx, 35, 229, 82, 34, 4, '#ffe9b8');
  text(ctx, 'LOKET', 76, 240, 14, '#7c2d12');
  text(ctx, 'TIKET', 76, 256, 14, '#7c2d12');
  rect(ctx, 30, 278, 92, 8, '#8a5a36');
  // hanging flower baskets
  for (const fx of [52, 112, 172]) {
    line(ctx, fx, 122, fx, 134, '#5d3b29', 2);
    ellipse(ctx, fx, 140, 13, 8, '#2a9d5c');
    circle(ctx, fx - 7, 136, 4, '#ff8fa3'); circle(ctx, fx + 6, 135, 4, '#ffb703'); circle(ctx, fx, 132, 4, '#e4572e');
  }
}

function clock(ctx, changed) {
  const cx = 306, cy = 96;
  line(ctx, cx, 34, cx, cy - 30, '#33566b', 5);
  circle(ctx, cx, cy, 31, '#1d4e5f');
  circle(ctx, cx, cy, 26, '#fffdf4');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, cx + Math.sin(a) * 21, cy - Math.cos(a) * 21, i % 3 === 0 ? 2.6 : 1.4, '#33566b');
  }
  // difference: 10:10 vs 10:35 — the minute hand swings from 2 to 7
  const minute = changed.has('clock') ? 35 : 10;
  const ma = (minute / 60) * Math.PI * 2;
  const ha = ((10 + minute / 60) / 12) * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.sin(ha) * 13, cy - Math.cos(ha) * 13, '#1d3557', 4.5);
  line(ctx, cx, cy, cx + Math.sin(ma) * 20, cy - Math.cos(ma) * 20, '#e4572e', 3.5);
  circle(ctx, cx, cy, 3.4, '#1d3557');
}

function train(ctx, changed) {
  // carriage
  roundRect(ctx, 222, 196, 196, 122, 12, '#dfe7ee');
  rect(ctx, 222, 196, 196, 16, '#9fb4c4');
  rect(ctx, 222, 272, 196, 20, '#0f766e');
  rect(ctx, 222, 292, 196, 6, '#ffb703');
  text(ctx, 'KAI · EKONOMI', 320, 282, 13, '#ffffff');
  for (let i = 0; i < 4; i++) {
    const wx = 238 + i * 46;
    const dark = i === 2 && changed.has('window'); // difference: third window dark
    roundRect(ctx, wx, 222, 36, 34, 6, dark ? '#22303c' : '#ffe3a3');
    if (!dark) {
      circle(ctx, wx + 18, 240, 7, '#c98a5e');              // passenger head
      poly(ctx, [[wx + 8, 256], [wx + 28, 256], [wx + 24, 246], [wx + 12, 246]], ['#e4572e', '#4361ee', '#7c3aed', '#2a9d5c'][i]);
    }
    rect(ctx, wx, 222, 36, 5, 'rgba(255,255,255,.5)');
  }
  roundRect(ctx, 228, 262, 26, 56, 4, '#b9c9d6');            // carriage door
  line(ctx, 241, 262, 241, 318, '#7d93a8', 3);
  // locomotive
  poly(ctx, [[424, 318], [424, 206], [470, 206], [512, 232], [552, 244], [552, 318]], '#e4572e');
  poly(ctx, [[424, 206], [470, 206], [486, 222], [424, 222]], '#c2410c');
  roundRect(ctx, 434, 218, 34, 30, 5, '#bfe3f2');            // cab window
  circle(ctx, 451, 236, 7, '#8a5a3b');
  poly(ctx, [[516, 240], [548, 250], [548, 268], [516, 262]], '#33566b'); // windshield
  rect(ctx, 424, 272, 128, 20, '#0f766e');
  rect(ctx, 424, 292, 128, 6, '#ffb703');
  // difference: locomotive number
  text(ctx, changed.has('loco-number') ? 'CC 209' : 'CC 206', 486, 282, 17, '#ffffff');
  circle(ctx, 540, 282, 7, '#fff3c4');                       // headlamp
  ctx.globalAlpha = 0.35; circle(ctx, 540, 282, 14, '#ffe9b8'); ctx.globalAlpha = 1;
  rect(ctx, 500, 226, 8, 22, '#333');                        // exhaust stack
  ctx.globalAlpha = 0.55;
  ellipse(ctx, 504, 212, 13, 8, '#eef3fb');
  ellipse(ctx, 516, 196, 18, 10, '#eef3fb');
  ellipse(ctx, 534, 178, 24, 12, '#f7fafd');
  ctx.globalAlpha = 1;
  // bogies and wheels
  for (const bx of [248, 368, 448, 516]) {
    rect(ctx, bx - 24, 316, 48, 12, '#2b3440');
    circle(ctx, bx - 13, 332, 10, '#161c24'); circle(ctx, bx + 13, 332, 10, '#161c24');
    circle(ctx, bx - 13, 332, 4, '#5c6b84'); circle(ctx, bx + 13, 332, 4, '#5c6b84');
  }
}

function signalPost(ctx, changed) {
  line(ctx, 188, 332, 188, 196, '#33566b', 6);
  roundRect(ctx, 172, 188, 32, 58, 8, '#1d2733');
  // difference: green vs red aspect
  const red = changed.has('signal');
  ctx.globalAlpha = 0.3;
  circle(ctx, 188, 204, 13, red ? '#ff4d4d' : '#3a4a5a');
  circle(ctx, 188, 230, 13, red ? '#3a4a5a' : '#2ee66b');
  ctx.globalAlpha = 1;
  circle(ctx, 188, 204, 8, red ? '#ff4d4d' : '#3a4a5a');
  circle(ctx, 188, 230, 8, red ? '#3a4a5a' : '#2ee66b');
  poly(ctx, [[172, 332], [204, 332], [196, 312], [180, 312]], '#5c6b84');
}

export function drawStation(ctx, changed) {
  skyGradient(ctx, [[0, '#a8d8f0'], [0.5, '#d8eef7'], [0.8, '#fdeec9'], [1, '#fdeec9']]);
  circle(ctx, 508, 52, 24, '#ffd166');
  ctx.globalAlpha = 0.3; circle(ctx, 508, 52, 38, '#ffd166'); ctx.globalAlpha = 1;
  const rnd = seeded(7);
  for (let i = 0; i < 5; i++) {                              // soft clouds
    const cx = 60 + rnd() * 440, cy = 30 + rnd() * 60;
    ellipse(ctx, cx, cy, 34, 11, 'rgba(255,255,255,.9)');
    ellipse(ctx, cx + 22, cy + 3, 26, 9, 'rgba(255,255,255,.9)');
    ellipse(ctx, cx - 24, cy + 4, 22, 8, 'rgba(255,255,255,.85)');
  }
  mountains(ctx);
  stationBuilding(ctx, changed);
  // platform canopy
  poly(ctx, [[216, 128], [560, 108], [560, 126], [216, 148]], '#1d4e5f');
  poly(ctx, [[216, 148], [560, 126], [560, 134], [216, 156]], '#ffb703');
  for (const px of [252, 392, 532]) line(ctx, px, 140, px, 336, '#33566b', 6);
  clock(ctx, changed);
  // departure board
  roundRect(ctx, 356, 140, 118, 44, 6, '#14202e');
  text(ctx, 'JAKARTA  10:15', 415, 154, 13, '#ffd166', 'center', 700);
  text(ctx, 'BANDUNG  11:40', 415, 172, 13, '#7bf1d3', 'center', 700);
  train(ctx, changed);
  signalPost(ctx, changed);
  // tracks + platform
  rect(ctx, 0, 338, W, 14, '#6b5a48');
  for (let i = 0; i < 16; i++) rect(ctx, 6 + i * 36, 340, 22, 9, '#4a3a2a');
  line(ctx, 0, 340, W, 340, '#9fb4c4', 3);
  rect(ctx, 0, 352, W, H - 352, '#b8a88e');
  rect(ctx, 0, 352, W, 8, '#e8dcc4');
  for (let i = 0; i < 14; i++) rect(ctx, 10 + i * 40, 356, 22, 5, i % 2 ? '#e4572e' : '#fff7e0'); // safety line
  for (let i = 0; i < 8; i++) line(ctx, i * 80, 420, i * 80 + 30, 366, 'rgba(90,75,55,.35)', 2);
  // bench + suitcase (difference: suitcase colour)
  for (const by of [362, 376]) rect(ctx, 34, by, 118, 7, '#8a5a36');
  rect(ctx, 34, 388, 118, 8, '#a06a3e');
  line(ctx, 44, 396, 44, 414, '#33566b', 5); line(ctx, 142, 396, 142, 414, '#33566b', 5);
  const caseColor = changed.has('suitcase') ? '#4361ee' : '#b91c1c';
  roundRect(ctx, 158, 368, 34, 42, 6, caseColor);
  rect(ctx, 158, 384, 34, 6, 'rgba(0,0,0,.25)');
  line(ctx, 168, 368, 168, 356, '#5d3b29', 4); line(ctx, 182, 368, 182, 356, '#5d3b29', 4);
  line(ctx, 166, 356, 184, 356, '#5d3b29', 5);
  circle(ctx, 166, 412, 5, '#333'); circle(ctx, 186, 412, 5, '#333');
  // waiting people
  person(ctx, 92, 414, 88, { shirt: '#4361ee', pants: '#2e4057', hat: '#ffd166' });
  person(ctx, 430, 412, 84, { shirt: '#e4572e', pants: '#5d3b29', skirt: true });
  person(ctx, 470, 414, 90, { shirt: '#2a9d5c', pants: '#33304d' });
  roundRect(ctx, 452, 376, 20, 26, 5, '#7c3aed');            // backpack between them
  // pigeons (difference: three vs two)
  pigeon(ctx, 262, 398, 1);
  pigeon(ctx, 292, 406, -1);
  if (!changed.has('pigeons')) pigeon(ctx, 316, 394, 1);
  // scattered crumbs
  const crumb = seeded(11);
  for (let i = 0; i < 14; i++) circle(ctx, 240 + crumb() * 100, 392 + crumb() * 18, 1.8, '#e8dcc4');
}
