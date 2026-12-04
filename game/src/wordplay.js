// wordplay.js — the wordplay rules of WORD MELT: what counts as a forged word.
import { CONFIG } from './config.js';
import { WORDS } from './wordlist.js';
import { rackCanSpell } from './rack.js';

/**
 * Check a word against the rack and the dictionary.
 * Returns { ok: true } or { ok: false, reason } where reason is one of
 * 'too-short' | 'not-a-word' | 'not-in-rack'.
 */
export function checkWord(word, rack) {
  if (word.length < CONFIG.minWordLength) return { ok: false, reason: 'too-short' };
  if (!WORDS.has(word.toLowerCase())) return { ok: false, reason: 'not-a-word' };
  if (!rackCanSpell(rack, word)) return { ok: false, reason: 'not-in-rack' };
  return { ok: true };
}

/** A chain word starts with the last letter of the previous forged word. */
export function isChainWord(word, previousWord) {
  return !!previousWord && word[0] === previousWord[previousWord.length - 1];
}

/** Human-readable feedback for a rejected word. */
export function rejectMessage(reason, word) {
  if (reason === 'too-short') return `"${word}" is too short — forge words of ${CONFIG.minWordLength}+ letters.`;
  if (reason === 'not-a-word') return `"${word}" is not in the word list — try another word.`;
  if (reason === 'not-in-rack') return `"${word}" needs letters the rack no longer has.`;
  return 'That word does not melt.';
}
