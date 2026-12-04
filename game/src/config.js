// config.js — the rules and numbers of WORD MELT, in one place.
export const CONFIG = {
  gameSeconds: 90, // the clock for one game
  meltBonusSeconds: 10, // +time when a whole source word is melted
  meltBonusPoints: 50, // +points when a whole source word is melted
  minWordLength: 3, // a forged word must be at least this long
  chainMultiplier: 2, // a chain word (starts with the last letter of the previous word) scores x2
  emberMultiplier: 3, // an ember letter (J, Q, X, Z) is worth x3
  emberLetters: new Set(['J', 'Q', 'X', 'Z']),
  // Letter values, Scrabble-style but simpler.
  letterValues: {
    A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
    M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
    Y: 4, Z: 10,
  },
};

// The title and the short pitch shown on the title screen and the cover shot.
export const GAME_TITLE = 'WORD MELT';
export const GAME_TAGLINE = 'Melt one big word into many small words — before the clock runs out!';
