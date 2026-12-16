// Shared canvas drawing helpers: gradients, shapes, people and props reused by every scene.
// Scenes are drawn in a fixed 560x420 logical space; the page scales the canvas with CSS.

export const W = 560;
export const H = 420;

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ring(ctx, x, y, r, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Deterministic pseudo-random from a seed, so both panels scatter stars/sparkles identically.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function starField(ctx, seed, count, maxY, color = '#ffffff') {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * W;
    const y = rnd() * maxY;
    const r = 0.7 + rnd() * 1.5;
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    circle(ctx, x, y, r, color);
  }
  ctx.globalAlpha = 1;
}

// A simple standing person seen from the side/front: head, torso, legs, one arm.
// opts: skin, shirt, pants, hair, skirt (bool), hat (color or null), armUp (bool)
export function person(ctx, x, groundY, h, opts = {}) {
  const skin = opts.skin ?? '#c98a5e';
  const shirt = opts.shirt ?? '#e4572e';
  const pants = opts.pants ?? '#2e4057';
  const hair = opts.hair ?? '#241a12';
  const headR = h * 0.11;
  const headY = groundY - h + headR;
  const shoulderY = groundY - h + headR * 2.1;
  const hipY = groundY - h * 0.42;
  // legs / skirt
  if (opts.skirt) {
    poly(ctx, [[x - h * 0.16, groundY - h * 0.08], [x + h * 0.16, groundY - h * 0.08],
               [x + h * 0.09, hipY], [x - h * 0.09, hipY]], pants);
    line(ctx, x - h * 0.07, groundY - h * 0.08, x - h * 0.07, groundY, skin, h * 0.055);
    line(ctx, x + h * 0.07, groundY - h * 0.08, x + h * 0.07, groundY, skin, h * 0.055);
  } else {
    line(ctx, x - h * 0.02, hipY, x - h * 0.09, groundY, pants, h * 0.085);
    line(ctx, x + h * 0.02, hipY, x + h * 0.1, groundY, pants, h * 0.085);
  }
  // torso
  roundRect(ctx, x - h * 0.13, shoulderY, h * 0.26, hipY - shoulderY + h * 0.04, h * 0.06, shirt);
  // arms
  if (opts.armUp) {
    line(ctx, x + h * 0.11, shoulderY + h * 0.05, x + h * 0.3, shoulderY - h * 0.22, skin, h * 0.06);
  } else {
    line(ctx, x + h * 0.12, shoulderY + h * 0.04, x + h * 0.2, hipY + h * 0.06, skin, h * 0.06);
  }
  line(ctx, x - h * 0.12, shoulderY + h * 0.04, x - h * 0.19, hipY + h * 0.05, skin, h * 0.06);
  // head + hair
  circle(ctx, x, headY, headR, skin);
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(x, headY - headR * 0.18, headR * 1.02, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  if (opts.hat) {
    ellipse(ctx, x, headY - headR * 0.55, headR * 1.7, headR * 0.42, opts.hat);
    roundRect(ctx, x - headR * 0.85, headY - headR * 1.35, headR * 1.7, headR * 0.85, headR * 0.4, opts.hat);
  }
}

export function cat(ctx, x, groundY, color = '#3a3a44', belly = '#f2e8d5') {
  ellipse(ctx, x, groundY - 10, 17, 10, color);                 // body
  circle(ctx, x + 16, groundY - 18, 9, color);                  // head
  poly(ctx, [[x + 9, groundY - 24], [x + 12, groundY - 33], [x + 16, groundY - 25]], color); // ear
  poly(ctx, [[x + 17, groundY - 26], [x + 22, groundY - 33], [x + 24, groundY - 23]], color); // ear
  ellipse(ctx, x + 2, groundY - 7, 10, 6, belly);               // belly patch
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();                                              // tail curling up
  ctx.moveTo(x - 16, groundY - 12);
  ctx.quadraticCurveTo(x - 30, groundY - 26, x - 24, groundY - 38);
  ctx.stroke();
  line(ctx, x - 9, groundY - 4, x - 9, groundY, color, 4);      // legs
  line(ctx, x + 10, groundY - 4, x + 10, groundY, color, 4);
  circle(ctx, x + 19, groundY - 19, 1.6, '#ffd166');            // eye
}

export function pigeon(ctx, x, groundY, flip = 1) {
  ellipse(ctx, x, groundY - 7, 11, 7, '#8d99ae');
  circle(ctx, x + 10 * flip, groundY - 14, 5, '#5c6b84');
  poly(ctx, [[x - 9 * flip, groundY - 8], [x - 20 * flip, groundY - 13], [x - 18 * flip, groundY - 4]], '#6b7a94');
  circle(ctx, x + 11 * flip, groundY - 15, 1.3, '#111');
  line(ctx, x - 2, groundY - 2, x - 2, groundY, '#e4572e', 2);
  line(ctx, x + 3, groundY - 2, x + 3, groundY, '#e4572e', 2);
}

export function palmTree(ctx, x, groundY, h, lean = 1, coconuts = 3) {
  const topX = x + lean * h * 0.22;
  const topY = groundY - h;
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = h * 0.055;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.quadraticCurveTo(x + lean * h * 0.05, groundY - h * 0.55, topX, topY);
  ctx.stroke();
  // trunk rings
  ctx.strokeStyle = 'rgba(60,38,18,.55)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 5; i++) {
    const t = i / 6;
    const px = x + lean * h * 0.22 * t * t;
    const py = groundY - h * t;
    line(ctx, px - 6, py, px + 6, py - 3, 'rgba(60,38,18,.55)', 2);
  }
  // fronds
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.08 + i * 0.14);
    const len = h * 0.42;
    const ex = topX + Math.cos(a) * len * (i < 3.5 ? -1 : 1) * (0.55 + (i % 3) * 0.22);
    const ey = topY - Math.sin(a) * len * 0.55 + len * 0.28;
    ctx.strokeStyle = i % 2 ? '#2a9d5c' : '#35b96b';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + (ex - topX) * 0.5, topY - len * 0.32, ex, ey);
    ctx.stroke();
  }
  for (let i = 0; i < coconuts; i++) {
    circle(ctx, topX - 10 + i * 10, topY + 11 + (i % 2) * 5, 7, '#6b8e3d');
    circle(ctx, topX - 12 + i * 10, topY + 8 + (i % 2) * 5, 2.4, '#8fbf57');
  }
  return { topX, topY };
}
