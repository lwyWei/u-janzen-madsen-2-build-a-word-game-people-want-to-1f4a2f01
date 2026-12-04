// score.js — scoring: letter values, chain bonus, ember letters, melt bonus.
import { CONFIG } from './config.js';
import { isEmberLetter, letterValue } from './letters.js';
import { isChainWord } from './wordplay.js';

/**
 * Score one forged word.
 * Base = sum of letter values + 2 per letter beyond the first two.
 * Ember letters count triple; a chain word doubles the whole word.
 * Returns { points, chain, embers }.
 */
export function scoreWord(word, previousWord) {
  let base = 0;
  let embers = 0;
  for (const letter of word) {
    const value = letterValue(letter);
    base += isEmberLetter(letter) ? value * CONFIG.emberMultiplier : value;
    if (isEmberLetter(letter)) embers++;
  }
  base += Math.max(0, word.length - 2) * 2;
  const chain = isChainWord(word, previousWord);
  const points = chain ? base * CONFIG.chainMultiplier : base;
  return { points, chain, embers };
}

/** Bonus for melting a whole source word. */
export function meltBonus() {
  return CONFIG.meltBonusPoints;
}
