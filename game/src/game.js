// Cari Bedanya: Pasar Malam — game state, input, scoring and rendering loop.
// Two panels show the same procedural scene; the right one carries seven changes.
// Click either panel on a change to mark it. Find all seven to clear the level.

import { LEVELS, HINTS_PER_LEVEL, POINTS_PER_FIND, WRONG_CLICK_PENALTY, HINT_COST } from './levels.js';
import { W, H } from './draw-helpers.js';
import { playFound, playWrong, playHint, playWin } from './audio.js';

const $ = (id) => document.getElementById(id);
const panels = [$('panel-a'), $('panel-b')];
const ctxs = panels.map((c) => c.getContext('2d'));

const state = {
  levelIndex: 0,
  found: new Set(),
  hintsLeft: HINTS_PER_LEVEL,
  score: 0,
  levelScores: [null, null, null],
  elapsedMs: 0,
  running: false,
  paused: false,
  finished: false,
  wrongMarks: [],   // {x, y, panel, until}
  hintMark: null,   // {diff, until}
  lastFoundAt: new Map(),
  streak: 0,        // consecutive finds without a wrong click — feeds the combo bonus
  particles: [],    // {x, y, vx, vy, born, color} bursts on both panels when a find lands
  floaters: [],     // {x, y, text, born} rising score popups
  hover: null,      // {x, y} scene coords under the mouse — mirrored onto both panels
  frozen: false,    // screenshot mode: timer and animations hold still
};

let sceneCache = [null, null]; // pre-rendered original / altered panels

function level() { return LEVELS[state.levelIndex]; }

function renderScenesToCache() {
  const all = new Set(level().diffs.map((d) => d.id));
  sceneCache = [new Set(), all].map((changed) => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    level().draw(c.getContext('2d'), changed);
    return c;
  });
}

function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function setMessage(text, kind = '') {
  const el = $('message');
  el.textContent = text;
  el.className = kind;
}

function updateHud() {
  const total = level().diffs.length;
  const left = total - state.found.size;
  $('level-name').textContent = `Level ${state.levelIndex + 1} · ${level().name} — ${level().subtitle}`;
  $('left-count').textContent = left;
  $('counter-total').textContent = ` / ${total}`;
  $('timer').textContent = formatTime(state.elapsedMs);
  $('timer').className = state.elapsedMs > 180000 ? 'urgent' : '';
  $('score').textContent = state.score;
  $('hints').textContent = state.hintsLeft;
  $('btn-hint').disabled = state.hintsLeft <= 0 || state.finished;
  $('pips').innerHTML = level().diffs
    .map((d) => `<span class="pip${state.found.has(d.id) ? ' found' : ''}"></span>`)
    .join('');
  document.querySelectorAll('.tab').forEach((tab, i) => {
    tab.classList.toggle('active', i === state.levelIndex);
  });
}

function drawMarker(ctx, diff, now) {
  const foundAt = state.lastFoundAt.get(diff.id) ?? 0;
  const age = state.frozen ? 1000 : now - foundAt;
  const pop = age < 450 ? 1 + 0.45 * Math.sin((age / 450) * Math.PI) : 1;
  const breathe = state.frozen ? 1 : 1 + 0.045 * Math.sin(now / 320 + diff.x);
  const r = Math.max(21, diff.r * 0.78) * pop * breathe;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 6;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#2ec4b6';
  ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // check badge at the top-right of the ring
  const bx = diff.x + r * 0.72, by = diff.y - r * 0.72;
  ctx.fillStyle = '#2ec4b6';
  ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 4.5, by + 0.5); ctx.lineTo(bx - 1, by + 4); ctx.lineTo(bx + 5, by - 4);
  ctx.stroke();
}

function drawHintMark(ctx, diff, now) {
  const remain = state.hintMark.until - now;
  const pulse = state.frozen ? 0.5 : (Math.sin(now / 130) + 1) / 2;
  const r = diff.r + 16 + pulse * 14;
  ctx.save();
  ctx.globalAlpha = state.frozen ? 0.95 : Math.min(1, remain / 400);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = state.frozen ? 0 : -now / 24;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,209,102,.16)';
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawWrongMark(ctx, mark, now) {
  const remain = mark.until - now;
  ctx.save();
  ctx.globalAlpha = state.frozen ? 0.9 : Math.max(0, Math.min(1, remain / 350));
  ctx.strokeStyle = '#ff4d6d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const s = 13;
  ctx.beginPath();
  ctx.moveTo(mark.x - s, mark.y - s); ctx.lineTo(mark.x + s, mark.y + s);
  ctx.moveTo(mark.x + s, mark.y - s); ctx.lineTo(mark.x - s, mark.y + s);
  ctx.stroke();
  ctx.restore();
}

const PARTICLE_COLORS = ['#2ec4b6', '#ffd166', '#ff8fa3', '#7bf1d3', '#ffffff'];

function spawnBurst(x, y, now) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 0.05 + Math.random() * 0.14;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 0.05,
      born: now,
      color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
      size: 2.4 + Math.random() * 3.2,
    });
  }
}

function drawParticles(ctx, now) {
  for (const pt of state.particles) {
    const age = now - pt.born;
    if (age > 750) continue;
    const x = pt.x + pt.vx * age;
    const y = pt.y + pt.vy * age + 0.00022 * age * age;
    ctx.save();
    ctx.globalAlpha = 1 - age / 750;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(x, y, pt.size * (1 - age / 1100), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFloaters(ctx, now) {
  for (const f of state.floaters) {
    const age = now - f.born;
    if (age > 1100) continue;
    ctx.save();
    ctx.globalAlpha = 1 - Math.max(0, age - 550) / 550;
    ctx.font = '900 24px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(20,14,50,.75)';
    const y = f.y - 34 - age * 0.045;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = '#ffd166';
    ctx.fillText(f.text, f.x, y);
    ctx.restore();
  }
}

// A soft ring at the mouse position, drawn at the same scene coordinates on BOTH
// panels so the eye can flick between them and catch what changed.
function drawHoverRing(ctx) {
  if (!state.hover || state.paused || state.finished) return;
  const { x, y } = state.hover;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.9)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,209,102,.14)';
  ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.95)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y);
  ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7);
  ctx.stroke();
  ctx.restore();
}

function drawPanels(now) {
  for (let p = 0; p < 2; p++) {
    const ctx = ctxs[p];
    ctx.drawImage(sceneCache[p], 0, 0);
    if (!state.frozen) {
      drawParticles(ctx, now);
      drawFloaters(ctx, now);
    }
    if (state.hintMark && (state.frozen || now < state.hintMark.until)) {
      drawHintMark(ctx, state.hintMark.diff, now);
    }
    for (const diff of level().diffs) {
      if (state.found.has(diff.id)) drawMarker(ctx, diff, now);
    }
    for (const mark of state.wrongMarks) {
      if (mark.panel === p && (state.frozen || now < mark.until)) drawWrongMark(ctx, mark, now);
    }
    drawHoverRing(ctx);
    if (state.paused && !state.finished) {
      ctx.fillStyle = 'rgba(16,12,44,.45)';
      ctx.fillRect(0, 0, W, H);
    }
  }
}

let lastTick = performance.now();
function loop(now) {
  const dt = now - lastTick;
  lastTick = now;
  if (state.running && !state.paused && !state.finished && !state.frozen) {
    state.elapsedMs += dt;
    $('timer').textContent = formatTime(state.elapsedMs);
    $('timer').className = state.elapsedMs > 180000 ? 'urgent' : '';
  }
  state.wrongMarks = state.wrongMarks.filter((m) => state.frozen || now < m.until);
  state.particles = state.particles.filter((pt) => now - pt.born <= 750);
  state.floaters = state.floaters.filter((f) => now - f.born <= 1100);
  if (state.hintMark && !state.frozen && now >= state.hintMark.until) state.hintMark = null;
  drawPanels(now);
  requestAnimationFrame(loop);
}

function startLevel(index) {
  state.levelIndex = index;
  state.found = new Set();
  state.hintsLeft = HINTS_PER_LEVEL;
  state.elapsedMs = 0;
  state.running = true;
  state.paused = false;
  state.finished = false;
  state.wrongMarks = [];
  state.hintMark = null;
  state.lastFoundAt = new Map();
  state.streak = 0;
  state.particles = [];
  state.floaters = [];
  $('overlay').hidden = true;
  $('btn-pause').textContent = '⏸ Pause';
  renderScenesToCache();
  setMessage(level().intro);
  updateHud();
}

function showOverlay(title, text, buttons) {
  $('overlay-title').textContent = title;
  $('overlay-text').textContent = text;
  const box = $('overlay-buttons');
  box.innerHTML = '';
  for (const b of buttons) {
    const btn = document.createElement('button');
    btn.textContent = b.label;
    if (b.secondary) btn.className = 'secondary';
    btn.addEventListener('click', b.onClick);
    box.appendChild(btn);
  }
  $('overlay').hidden = false;
}

function finishLevel() {
  state.finished = true;
  state.running = false;
  const seconds = Math.floor(state.elapsedMs / 1000);
  const timeBonus = Math.max(0, 300 - seconds * 2);
  state.score += timeBonus;
  state.levelScores[state.levelIndex] = state.score;
  playWin();
  updateHud();
  const isLast = state.levelIndex === LEVELS.length - 1;
  const doneCount = state.levelScores.filter((s) => s !== null).length;
  if (isLast && doneCount === LEVELS.length) {
    showOverlay('🏆 You found them all!',
      `All 3 scenes cleared — 21 differences spotted.\nFinal score: ${state.score} points.`,
      [{ label: 'Play again', onClick: () => { state.score = 0; state.levelScores = [null, null, null]; startLevel(0); } }]);
    setMessage('Every difference found. Terima kasih for playing!', 'good');
  } else if (isLast) {
    showOverlay('🎉 Level complete!',
      `Pantai Senja cleared in ${formatTime(state.elapsedMs)}.\nTime bonus +${timeBonus} · Score ${state.score}.`,
      [
        { label: 'Back to level 1', onClick: () => startLevel(0) },
        { label: 'Replay level', secondary: true, onClick: () => startLevel(state.levelIndex) },
      ]);
  } else {
    showOverlay('🎉 Level complete!',
      `${level().name} cleared in ${formatTime(state.elapsedMs)}.\nTime bonus +${timeBonus} · Score ${state.score}.`,
      [
        { label: `Next: ${LEVELS[state.levelIndex + 1].name} →`, onClick: () => startLevel(state.levelIndex + 1) },
        { label: 'Replay level', secondary: true, onClick: () => startLevel(state.levelIndex) },
      ]);
    setMessage('All 7 differences found. On to the next scene!', 'good');
  }
}

function handleClick(panelIndex, event) {
  if (state.paused || state.finished || !state.running) return;
  const rect = panels[panelIndex].getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * W;
  const y = ((event.clientY - rect.top) / rect.height) * H;
  const hit = level().diffs.find((d) =>
    !state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r);
  if (hit) {
    const now = performance.now();
    state.found.add(hit.id);
    state.lastFoundAt.set(hit.id, now);
    if (state.hintMark?.diff.id === hit.id) state.hintMark = null;
    state.streak += 1;
    const combo = state.streak >= 3 ? Math.min(50, (state.streak - 2) * 10) : 0;
    const gained = POINTS_PER_FIND + combo;
    state.score += gained;
    spawnBurst(hit.x, hit.y, now);
    state.floaters.push({ x: hit.x, y: hit.y, text: `+${gained}`, born: now });
    playFound(state.found.size);
    const left = level().diffs.length - state.found.size;
    const comboNote = combo > 0 ? ` Combo ×${state.streak} (+${combo})!` : '';
    setMessage(left > 0
      ? `Found it! ${hit.label}. ${left} to go.${comboNote}`
      : `Found it! ${hit.label}.${comboNote}`, 'good');
    updateHud();
    if (left === 0) finishLevel();
  } else {
    const already = level().diffs.some((d) =>
      state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r);
    if (already) {
      setMessage('That one is already marked — keep hunting.');
      return;
    }
    state.score = Math.max(0, state.score - WRONG_CLICK_PENALTY);
    state.streak = 0;
    state.wrongMarks.push({ x, y, panel: panelIndex, until: performance.now() + 800 });
    playWrong();
    setMessage(`Not there — minus ${WRONG_CLICK_PENALTY} points. Compare the two pictures again.`, 'bad');
    updateHud();
  }
}

function useHint() {
  if (state.paused || state.finished || state.hintsLeft <= 0) return;
  const remaining = level().diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  const diff = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - HINT_COST);
  state.hintMark = { diff, until: performance.now() + 2400 };
  playHint();
  setMessage(`Hint: look inside the golden circle. (−${HINT_COST} points)`);
  updateHud();
}

function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  $('btn-pause').textContent = state.paused ? '▶ Resume' : '⏸ Pause';
  if (state.paused) {
    showOverlay('⏸ Paused', 'Take a breath. The differences are not going anywhere.', [
      { label: 'Resume', onClick: togglePause },
      { label: 'Restart level', secondary: true, onClick: () => startLevel(state.levelIndex) },
    ]);
  } else {
    $('overlay').hidden = true;
  }
}

// Deterministic screenshot mode: ?shot=play&level=1&found=3&time=83&score=275
// &hint=1 shows a hint ring, &wrong=1 an X mark, shot=win the completion card.
function applyShotMode(params) {
  state.frozen = true;
  const lvl = Math.min(LEVELS.length, Math.max(1, Number(params.get('level')) || 1)) - 1;
  startLevel(lvl);
  const foundCount = Math.min(level().diffs.length, Math.max(0, Number(params.get('found')) || 0));
  level().diffs.slice(0, foundCount).forEach((d, i) => {
    state.found.add(d.id);
    state.lastFoundAt.set(d.id, performance.now() - 1000 - i);
  });
  state.elapsedMs = (Number(params.get('time')) || 47) * 1000;
  state.score = params.has('score') ? Number(params.get('score')) : foundCount * POINTS_PER_FIND - 25;
  state.hintsLeft = params.has('hints') ? Number(params.get('hints')) : HINTS_PER_LEVEL - 1;
  if (params.get('hint') === '1') {
    const next = level().diffs[foundCount];
    if (next) state.hintMark = { diff: next, until: performance.now() + 60000 };
  }
  if (params.get('wrong') === '1') {
    state.wrongMarks.push({ x: 120, y: 330, panel: 1, until: performance.now() + 60000 });
  }
  if (params.has('hover')) {
    const [hx, hy] = params.get('hover').split(',').map(Number);
    if (Number.isFinite(hx) && Number.isFinite(hy)) state.hover = { x: hx, y: hy };
  }
  if (params.get('shot') === 'win') {
    level().diffs.forEach((d) => state.found.add(d.id));
    state.levelScores = [420, 815, null];
    finishLevel();
  }
  if (params.get('shot') === 'pause') togglePause();
  const left = level().diffs.length - state.found.size;
  if (params.get('shot') === 'play' && left > 0) {
    setMessage(`${level().intro} ${left} differences still hiding — click one!`);
  }
  updateHud();
}

panels.forEach((canvas, i) => {
  canvas.addEventListener('click', (e) => handleClick(i, e));
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.hover = {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  });
  canvas.addEventListener('mouseleave', () => { state.hover = null; });
});
$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', togglePause);
$('btn-restart').addEventListener('click', () => startLevel(state.levelIndex));
document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => startLevel(Number(tab.dataset.level)));
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p') togglePause();
  else if (k === 'r') startLevel(state.levelIndex);
  else if (k >= '1' && k <= '3') startLevel(Number(k) - 1);
});

const params = new URLSearchParams(location.search);
if (params.has('shot')) applyShotMode(params);
else startLevel(0);
requestAnimationFrame(loop);
