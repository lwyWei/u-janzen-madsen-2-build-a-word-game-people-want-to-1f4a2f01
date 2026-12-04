// letters.js — letter values and ember letters: the scoring atoms of WORD MELT.
import { CONFIG } from './config.js';

/** The point value of one letter, before any multiplier. */
export function letterValue(letter) {
  return CONFIG.letterValues[letter] ?? 1;
}

/** Ember letters (J, Q, X, Z) are rare and worth triple. */
export function isEmberLetter(letter) {
  return CONFIG.emberLetters.has(letter);
}

/** Count how many of each letter a word holds. */
export function letterCounts(word) {
  const counts = new Map();
  for (const letter of word) counts.set(letter, (counts.get(letter) ?? 0) + 1);
  return counts;
}
