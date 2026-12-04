// screens.js — the title / how-to-play screen, the results screen, and the
// screenshot presets (?shot=start|play|end) that stage a fixed game state.
import { CONFIG } from './config.js';
import { makeRack } from './rack.js';
import { scoreWord } from './score.js';
import { makeTimer } from './timer.js';
import { showScreen } from './render.js';

/** The rules, as the title screen shows them (also in index.html). */
export const HOW_TO_PLAY = [
  'A big SOURCE WORD melts letter by letter.',
  `Type or click its letters to forge a word of ${CONFIG.minWordLength}+ letters, then press Enter.`,
  'Every forged word MELTS its letters away — the rack shrinks as you play.',
  `CHAIN: start a word with the last letter of your previous word and it scores x${CONFIG.chainMultiplier}.`,
  `EMBER letters J Q X Z are rare and score x${CONFIG.emberMultiplier}.`,
  `Melt a whole source word for +${CONFIG.meltBonusPoints} pts and +${CONFIG.meltBonusSeconds}s — then a fresh word arrives.`,
  `${CONFIG.gameSeconds} seconds on the clock. Forge as many words as you can!`,
];

/** Fill the results screen from the finished game state. */
export function showResults(state) {
  const best = state.forged.reduce((top, entry) => (entry.points > (top?.points ?? 0) ? entry : top), null);
  const set = (id, text) => { document.getElementById(id).textContent = text; };
  set('end-score', String(state.score));
  set('end-words', String(state.forged.length));
  set('end-best', best ? `${best.word} (+${best.points})` : '—');
  set('end-chain', state.bestChain >= 2 ? `${state.bestChain} words in a row` : '—');
  set('end-melted', String(state.meltedSources));
  set('end-letters', String(state.rack.used.length));
  const listEl = document.getElementById('end-list');
  listEl.innerHTML = '';
  [...state.forged].reverse().forEach((entry) => {
    const row = document.createElement('li');
    row.innerHTML = `<span>${entry.word}</span><span>+${entry.points}</span>`;
    listEl.appendChild(row);
  });
  showScreen('end');
}

/** A deterministic demo game for screenshots: ?shot=play stages this state. */
export function demoPlayState() {
  const rack = makeRack('CONSTELLATION');
  const state = {
    rack,
    current: 'NEST',
    currentPoints: 0,
    forged: [],
    score: 0,
    previousWord: null,
    currentChain: 0,
    bestChain: 0,
    meltedSources: 0,
    timer: makeTimer(CONFIG.gameSeconds),
    message: '',
    messageKind: '',
    soundOn: true,
  };
  // Forge a real chain, exactly as a player would: COAL -> LION -> NEST
  // (each word starts with the last letter of the previous word).
  for (const word of ['COAL', 'LION']) {
    const result = scoreWord(word, state.previousWord);
    state.forged.push({ word, points: result.points, chain: result.chain, embers: result.embers });
    state.score += result.points;
    state.currentChain = result.chain ? state.currentChain + 1 : 1;
    state.bestChain = Math.max(state.bestChain, state.currentChain);
    state.previousWord = word;
    for (const letter of word) {
      const i = state.rack.letters.indexOf(letter);
      state.rack.letters.splice(i, 1);
      state.rack.used.push(letter);
    }
  }
  state.timer.left = 47;
  state.currentPoints = scoreWord('NEST', 'LION').points;
  state.message = 'LION — CHAIN x2! +16 pts. Keep the chain going!';
  state.messageKind = 'good';
  return state;
}

/** A deterministic finished game for screenshots: ?shot=end stages this state. */
export function demoEndState() {
  const state = demoPlayState();
  // A staged full game: the player chained COAL -> LION -> NEST, melted one
  // source word, and forged eight words in all before the clock ran out.
  state.forged = [
    { word: 'COAL', points: 10, chain: false, embers: 0 },
    { word: 'LION', points: 16, chain: true, embers: 0 },
    { word: 'NEST', points: 16, chain: true, embers: 0 },
    { word: 'TALE', points: 12, chain: false, embers: 0 },
    { word: 'SEAT', points: 10, chain: false, embers: 0 },
    { word: 'NOTE', points: 12, chain: false, embers: 0 },
    { word: 'LATE', points: 10, chain: false, embers: 0 },
    { word: 'TONE', points: 12, chain: false, embers: 0 },
  ];
  state.score = state.forged.reduce((sum, entry) => sum + entry.points, 0);
  state.bestChain = 3;
  state.meltedSources = 1;
  // Letters melted across the whole staged game: every forged word's letters.
  state.rack.used = [...state.forged.map((entry) => entry.word).join('')];
  state.timer.left = 0;
  state.current = '';
  state.message = '';
  return state;
}
