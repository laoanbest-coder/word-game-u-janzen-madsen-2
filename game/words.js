// words.js — the word stock for Word Weld.
// One job: hold the compound-word sets and the small seeded shuffle the game
// uses so a screenshot seed always deals the same tiles.
// Every pair below is a real English compound word split into its two halves.
// The halves are original puzzle content written for this game; no word list
// was copied from any other game, book or site.

export const ROUND_SETS = [
  [
    { left: 'SUN', right: 'FLOWER', word: 'SUNFLOWER' },
    { left: 'RAIN', right: 'BOW', word: 'RAINBOW' },
    { left: 'BUTTER', right: 'FLY', word: 'BUTTERFLY' },
    { left: 'FIRE', right: 'WORK', word: 'FIREWORK' },
  ],
  [
    { left: 'MOON', right: 'LIGHT', word: 'MOONLIGHT' },
    { left: 'STAR', right: 'FISH', word: 'STARFISH' },
    { left: 'CUP', right: 'CAKE', word: 'CUPCAKE' },
    { left: 'BED', right: 'ROOM', word: 'BEDROOM' },
  ],
  [
    { left: 'SNOW', right: 'MAN', word: 'SNOWMAN' },
    { left: 'TOOTH', right: 'BRUSH', word: 'TOOTHBRUSH' },
    { left: 'KEY', right: 'BOARD', word: 'KEYBOARD' },
    { left: 'BOOK', right: 'MARK', word: 'BOOKMARK' },
  ],
  [
    { left: 'WATER', right: 'FALL', word: 'WATERFALL' },
    { left: 'SEA', right: 'SHELL', word: 'SEASHELL' },
    { left: 'FOOT', right: 'BALL', word: 'FOOTBALL' },
    { left: 'HAND', right: 'SHAKE', word: 'HANDSHAKE' },
  ],
  [
    { left: 'POP', right: 'CORN', word: 'POPCORN' },
    { left: 'PAN', right: 'CAKE', word: 'PANCAKE' },
    { left: 'EGG', right: 'PLANT', word: 'EGGPLANT' },
    { left: 'SUN', right: 'SHINE', word: 'SUNSHINE' },
  ],
  [
    { left: 'LIGHT', right: 'HOUSE', word: 'LIGHTHOUSE' },
    { left: 'DOOR', right: 'BELL', word: 'DOORBELL' },
    { left: 'TEA', right: 'POT', word: 'TEAPOT' },
    { left: 'GRAND', right: 'MOTHER', word: 'GRANDMOTHER' },
  ],
];

export const ROUNDS_PER_GAME = 5;
export const START_SECONDS = 150;
export const ROUND_BONUS_SECONDS = 15;
export const WELD_POINTS = 10;
export const STREAK_BONUS_POINTS = 5;
export const MISTAKE_POINTS = 2;
export const HINT_COST_POINTS = 5;
export const HINTS_PER_ROUND = 2;

export const RANK_TITLES = [
  { min: 0, title: 'SPARK APPRENTICE' },
  { min: 60, title: 'JOURNEYMAN WELDER' },
  { min: 110, title: 'WORDSMITH' },
  { min: 160, title: 'MASTER WELDER' },
  { min: 200, title: 'LEGEND OF THE FORGE' },
];

export function rankTitleFor(score) {
  let title = RANK_TITLES[0].title;
  for (const rank of RANK_TITLES) {
    if (score >= rank.min) title = rank.title;
  }
  return title;
}

// mulberry32: a tiny deterministic generator so ?seed=1 always deals one layout.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffledCopy(items, rand) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
