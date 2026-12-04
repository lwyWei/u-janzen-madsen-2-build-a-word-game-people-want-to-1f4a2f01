// sound.js — synthesized sound effects with WebAudio: no audio files, no network.
let audioContext = null;

function context() {
  if (!audioContext) {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

/** One short beep: frequency in Hz, length in seconds, kind of wave. */
function beep(freq, seconds, type = 'sine', when = 0) {
  const ctx = context();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ctx.currentTime + when;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.18, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.05);
}

/** A tile click. */
export function soundClick() {
  beep(620, 0.05, 'triangle');
}

/** A word forged: a rising two-note chime. */
export function soundForge(chain) {
  beep(523, 0.09, 'sine');
  beep(chain ? 1046 : 784, 0.14, 'sine', 0.08);
}

/** A rejected word: a low buzz. */
export function soundReject() {
  beep(160, 0.16, 'sawtooth');
}

/** A whole source word melted: a bright arpeggio. */
export function soundMelt() {
  [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.16, 'sine', i * 0.09));
}

/** The game is over: a short closing phrase. */
export function soundGameOver() {
  [392, 330, 262].forEach((f, i) => beep(f, 0.2, 'triangle', i * 0.13));
}
