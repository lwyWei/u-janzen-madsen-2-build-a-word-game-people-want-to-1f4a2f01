// rack.js — the letter rack: the source word's letters, melting away as words are forged.
import { letterCounts } from './letters.js';

/** A fresh rack from a source word string, e.g. 'ADVENTURE'. */
export function makeRack(sourceWord) {
  return {
    source: sourceWord,
    letters: [...sourceWord], // one entry per remaining letter, in order
    used: [], // letters already melted away, in the order they were forged
  };
}

/** The rack's remaining letters as a string, e.g. 'ADVENT'. */
export function rackLetters(rack) {
  return rack.letters.join('');
}

/** True when every letter of the source word has melted. */
export function rackIsEmpty(rack) {
  return rack.letters.length === 0;
}

/** Can `word` be built from the rack's remaining letters? */
export function rackCanSpell(rack, word) {
  const counts = letterCounts(rack.letters.join(''));
  for (const letter of word) {
    if ((counts.get(letter) ?? 0) <= 0) return false;
    counts.set(letter, counts.get(letter) - 1);
  }
  return true;
}

/** Melt a word's letters out of the rack (assumes rackCanSpell was true). */
export function rackMelt(rack, word) {
  for (const letter of word) {
    const i = rack.letters.indexOf(letter);
    rack.letters.splice(i, 1);
    rack.used.push(letter);
  }
}
