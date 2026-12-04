// timer.js — the game clock: counts down, adds bonus seconds on a full melt.
export function makeTimer(seconds) {
  return { total: seconds, left: seconds, running: false, lastTick: 0 };
}

export function timerStart(timer, nowMs) {
  timer.running = true;
  timer.lastTick = nowMs;
}

/** Advance the clock to `nowMs`; returns true when time just ran out. */
export function timerTick(timer, nowMs) {
  if (!timer.running) return false;
  const elapsed = (nowMs - timer.lastTick) / 1000;
  timer.lastTick = nowMs;
  timer.left = Math.max(0, timer.left - elapsed);
  return timer.left <= 0;
}

export function timerAddSeconds(timer, seconds) {
  timer.left += seconds;
}

export function timerStop(timer) {
  timer.running = false;
}

/** "1:23" style display. */
export function timerDisplay(timer) {
  const s = Math.ceil(timer.left);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** True when the clock is in its last 10 seconds (HUD turns red). */
export function timerIsLow(timer) {
  return timer.left <= 10;
}
