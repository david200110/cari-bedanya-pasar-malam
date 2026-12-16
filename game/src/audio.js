// Tiny WebAudio synth: no audio files, every sound is a few oscillators.
// The context is created lazily on the first user gesture, as browsers require.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, startAt, duration, type = 'sine', volume = 0.16) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + startAt;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

// A bright two-note chime when a difference is found; pitch rises with progress.
export function playFound(foundCount) {
  const base = 660 + foundCount * 60;
  tone(base, 0, 0.18, 'sine', 0.18);
  tone(base * 1.5, 0.09, 0.26, 'sine', 0.18);
  tone(base * 2, 0.09, 0.2, 'triangle', 0.07);
}

// A low buzz for a wrong click.
export function playWrong() {
  tone(160, 0, 0.22, 'square', 0.07);
  tone(120, 0.05, 0.24, 'square', 0.07);
}

// A soft sparkle arpeggio when a hint is used.
export function playHint() {
  tone(880, 0, 0.16, 'triangle', 0.12);
  tone(1174, 0.08, 0.16, 'triangle', 0.12);
  tone(1568, 0.16, 0.24, 'triangle', 0.1);
}

// A little fanfare for finishing a level.
export function playWin() {
  const notes = [523, 659, 784, 1046, 784, 1046];
  notes.forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.16));
}
