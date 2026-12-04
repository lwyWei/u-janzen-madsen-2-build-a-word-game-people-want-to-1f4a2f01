// render.js — draws the game into the page: HUD, rack tiles, current word, forged words.
import { isEmberLetter, letterValue } from './letters.js';
import { timerDisplay, timerIsLow } from './timer.js';

function el(id) {
  return document.getElementById(id);
}

/** Show exactly one of the three screens: title, play, or end. */
export function showScreen(name) {
  for (const screen of ['title', 'play', 'end']) {
    el(`screen-${screen}`).classList.toggle('hidden', screen !== name);
  }
}

/** The HUD: score, words forged, chain, timer, source-word progress. */
export function renderHud(state) {
  el('hud-score').textContent = String(state.score);
  el('hud-words').textContent = String(state.forged.length);
  el('hud-chain').textContent = state.bestChain >= 2 ? `best chain x${state.bestChain}` : 'no chain yet';
  const timerEl = el('hud-timer');
  timerEl.textContent = timerDisplay(state.timer);
  timerEl.classList.toggle('low', timerIsLow(state.timer));
  el('hud-source').textContent = `${state.rack.source} — ${state.rack.letters.length} letters left`;
  el('hud-melted').textContent = `${state.meltedSources} source word${state.meltedSources === 1 ? '' : 's'} melted`;
}

/** The rack: one tile per remaining letter, ember letters glowing.
 * Letters the current word already borrowed are shown dimmed (in use). */
export function renderRack(state) {
  const rackEl = el('rack');
  rackEl.innerHTML = '';
  const borrowed = new Map();
  for (const letter of state.current) borrowed.set(letter, (borrowed.get(letter) ?? 0) + 1);
  state.rack.letters.forEach((letter) => {
    const usedByCurrent = (borrowed.get(letter) ?? 0) > 0;
    if (usedByCurrent) borrowed.set(letter, borrowed.get(letter) - 1);
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile' + (isEmberLetter(letter) ? ' ember' : '') + (usedByCurrent ? ' in-use' : '');
    tile.dataset.letter = letter;
    tile.innerHTML = `<span class="tile-letter">${letter}</span><span class="tile-value">${letterValue(letter)}</span>`;
    rackEl.appendChild(tile);
  });
  if (state.rack.letters.length === 0) {
    const done = document.createElement('div');
    done.className = 'rack-empty';
    done.textContent = 'Melted! A fresh word is on its way…';
    rackEl.appendChild(done);
  }
}

/** The word being built right now, with its live point value. */
export function renderCurrentWord(state) {
  const wordEl = el('current-word');
  wordEl.innerHTML = '';
  [...state.current].forEach((letter, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile current' + (isEmberLetter(letter) ? ' ember' : '');
    tile.dataset.index = String(index);
    tile.innerHTML = `<span class="tile-letter">${letter}</span><span class="tile-value">${letterValue(letter)}</span>`;
    wordEl.appendChild(tile);
  });
  const hint = document.createElement('span');
  hint.className = 'current-hint';
  hint.textContent = state.current.length === 0
    ? 'Type or click letters to build a word…'
    : `Enter to forge · Backspace to undo`;
  wordEl.appendChild(hint);
  el('current-points').textContent = state.current.length >= 3
    ? `worth ${state.currentPoints} pts`
    : '';
}

/** The list of forged words, newest first, with points and chain marks. */
export function renderForged(state) {
  const listEl = el('forged-list');
  listEl.innerHTML = '';
  [...state.forged].reverse().forEach((entry) => {
    const row = document.createElement('li');
    row.className = 'forged-row' + (entry.chain ? ' chain' : '');
    row.innerHTML = `<span class="forged-word">${entry.word}</span>` +
      `<span class="forged-tags">${entry.chain ? 'CHAIN x2 · ' : ''}${entry.embers > 0 ? `EMBER x${entry.embers} · ` : ''}</span>` +
      `<span class="forged-points">+${entry.points}</span>`;
    listEl.appendChild(row);
  });
  el('forged-empty').classList.toggle('hidden', state.forged.length > 0);
}

/** The feedback line under the rack: success green, rejection red. */
export function renderMessage(state) {
  const msgEl = el('message');
  msgEl.textContent = state.message;
  msgEl.className = state.messageKind === 'good' ? 'message good'
    : state.messageKind === 'bad' ? 'message bad' : 'message';
}

/** Redraw everything from the state. */
export function renderAll(state) {
  renderHud(state);
  renderRack(state);
  renderCurrentWord(state);
  renderForged(state);
  renderMessage(state);
}
