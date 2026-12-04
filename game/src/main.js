// main.js — WORD MELT: the game state machine, input handling and clock.
// A small, complete, original word game: melt one big source word into many
// small words before the clock runs out. Keyboard + mouse, offline, no network.
import { CONFIG, GAME_TITLE } from './config.js';
import { SOURCE_WORDS } from './source-words.js';
import { makeRack, rackCanSpell, rackIsEmpty, rackMelt } from './rack.js';
import { checkWord, isChainWord, rejectMessage } from './wordplay.js';
import { meltBonus, scoreWord } from './score.js';
import { makeTimer, timerAddSeconds, timerStart, timerStop, timerTick } from './timer.js';
import { soundClick, soundForge, soundGameOver, soundMelt, soundReject } from './sound.js';
import { attachInput } from './input.js';
import { renderAll, showScreen } from './render.js';
import { demoEndState, demoPlayState, showResults } from './screens.js';

/** A tiny seeded random generator, so ?shot=...&seed=N is deterministic. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed') ?? '1');
const random = mulberry32(Number.isFinite(seedParam) ? seedParam : 1);
const shot = params.get('shot'); // start | play | end — screenshot presets

/** A fresh game state for one source word. */
function freshState() {
  const source = SOURCE_WORDS[Math.floor(random() * SOURCE_WORDS.length)];
  return {
    screen: 'title',
    rack: makeRack(source),
    current: '',
    currentPoints: 0,
    forged: [],
    score: 0,
    previousWord: null,
    currentChain: 0, // length of the running chain (1 = no chain yet)
    bestChain: 0,
    meltedSources: 0,
    timer: makeTimer(CONFIG.gameSeconds),
    message: 'Forge your first word!',
    messageKind: '',
    soundOn: true,
    over: false,
  };
}

let state = freshState();
let clockHandle = null;

function setMessage(text, kind = '') {
  state.message = text;
  state.messageKind = kind;
}

/** How many of `letter` the current word already uses. */
function currentLetterCount(letter) {
  return [...state.current].filter((c) => c === letter).length;
}

/** Add a letter to the word being built, if the rack still holds one. */
function onLetter(letter) {
  if (state.screen !== 'play' || state.over) return;
  const inRack = state.rack.letters.filter((c) => c === letter).length;
  if (currentLetterCount(letter) >= inRack) {
    setMessage(`No ${letter} left in the rack — the rack only melts what it holds.`, 'bad');
    soundReject();
    renderAll(state);
    return;
  }
  state.current += letter;
  state.currentPoints = state.current.length >= CONFIG.minWordLength
    ? scoreWord(state.current, state.previousWord).points : 0;
  if (state.soundOn) soundClick();
  renderAll(state);
}

/** Remove the last letter of the word being built (or the one at `index`). */
function onBackspace(index) {
  if (state.screen !== 'play' || state.over) return;
  if (state.current.length === 0) return;
  state.current = index === undefined
    ? state.current.slice(0, -1)
    : state.current.slice(0, index) + state.current.slice(index + 1);
  state.currentPoints = state.current.length >= CONFIG.minWordLength
    ? scoreWord(state.current, state.previousWord).points : 0;
  if (state.soundOn) soundClick();
  renderAll(state);
}

/** Clear the word being built. */
function onClear() {
  if (state.screen !== 'play' || state.over) return;
  state.current = '';
  state.currentPoints = 0;
  renderAll(state);
}

/** Forge the word being built: check it, melt it, score it. */
function onSubmit() {
  if (state.screen !== 'play' || state.over) return;
  const word = state.current;
  if (word.length === 0) return;
  const checked = checkWord(word, state.rack);
  if (!checked.ok) {
    setMessage(rejectMessage(checked.reason, word), 'bad');
    if (state.soundOn) soundReject();
    renderAll(state);
    return;
  }
  const result = scoreWord(word, state.previousWord);
  rackMelt(state.rack, word);
  state.forged.push({ word, points: result.points, chain: result.chain, embers: result.embers });
  state.score += result.points;
  state.currentChain = result.chain ? state.currentChain + 1 : 1;
  state.bestChain = Math.max(state.bestChain, state.currentChain);
  state.previousWord = word;
  const chainNote = result.chain ? ` CHAIN x${CONFIG.chainMultiplier}!` : '';
  const emberNote = result.embers > 0 ? ` Ember x${result.embers}!` : '';
  setMessage(`${word} — +${result.points} pts!${chainNote}${emberNote}`, 'good');
  if (state.soundOn) soundForge(result.chain);
  state.current = '';
  state.currentPoints = 0;
  // A whole source word melted: bonus points, bonus time, a fresh word.
  if (rackIsEmpty(state.rack)) {
    state.score += meltBonus();
    timerAddSeconds(state.timer, CONFIG.meltBonusSeconds);
    state.meltedSources += 1;
    state.message += ` Whole word melted! +${meltBonus()} pts, +${CONFIG.meltBonusSeconds}s — a fresh word arrives!`;
    if (state.soundOn) soundMelt();
    const next = SOURCE_WORDS[Math.floor(random() * SOURCE_WORDS.length)];
    state.rack = makeRack(next);
  }
  renderAll(state);
}

/** Start a fresh game from the title screen. */
function startGame() {
  state = freshState();
  state.screen = 'play';
  showScreen('play');
  timerStart(state.timer, performance.now());
  clockHandle = setInterval(() => {
    if (timerTick(state.timer, performance.now())) endGame();
    renderAll(state);
  }, 100);
  renderAll(state);
}

/** The clock ran out: show the results screen. */
function endGame() {
  clearInterval(clockHandle);
  clockHandle = null;
  timerStop(state.timer);
  state.over = true;
  state.screen = 'end';
  if (state.soundOn) soundGameOver();
  showResults(state);
}

/** Wire the buttons on the title and results screens. */
function attachButtons() {
  document.getElementById('start-button').addEventListener('click', () => {
    if (state.soundOn) soundClick();
    startGame();
  });
  document.getElementById('again-button').addEventListener('click', () => {
    if (state.soundOn) soundClick();
    startGame();
  });
  document.getElementById('sound-button').addEventListener('click', (event) => {
    state.soundOn = !state.soundOn;
    event.currentTarget.textContent = state.soundOn ? 'Sound: on' : 'Sound: off';
  });
  document.getElementById('sound-button-play').addEventListener('click', (event) => {
    state.soundOn = !state.soundOn;
    event.currentTarget.textContent = state.soundOn ? 'Sound: on' : 'Sound: off';
  });
}

// ---- boot ----
// The rack still holds the letters the current word borrowed: renderRack marks
// them as in use. (See render.js.)
document.title = `${GAME_TITLE} — melt a word into words`;
attachButtons();
attachInput({ onLetter, onBackspace, onSubmit, onClear });

if (shot === 'play') {
  state = demoPlayState();
  state.screen = 'play';
  showScreen('play');
  renderAll(state);
} else if (shot === 'end') {
  state = demoEndState();
  state.screen = 'end';
  showResults(state);
} else {
  showScreen('title');
}
window.__shotReady = true;
