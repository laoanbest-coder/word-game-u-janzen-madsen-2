// game.js — Word Weld: the whole game.
// One job: run the screens (start / play / end), the welding rules, the
// timer, the score and the keyboard + mouse controls. It imports only
// words.js, its own word stock, and touches nothing on the network.
import {
  ROUND_SETS,
  ROUNDS_PER_GAME,
  START_SECONDS,
  ROUND_BONUS_SECONDS,
  WELD_POINTS,
  STREAK_BONUS_POINTS,
  MISTAKE_POINTS,
  HINT_COST_POINTS,
  HINTS_PER_ROUND,
  rankTitleFor,
  seededRandom,
  shuffledCopy,
} from './words.js';

const screenEl = document.getElementById('screen');
const params = new URLSearchParams(window.location.search);
const SHOT = params.get('shot') || '';
const SEED = Number(params.get('seed') || '1') || 1;
const IS_SHOT = SHOT === 'start' || SHOT === 'play' || SHOT === 'end';

const state = {
  screen: 'start',
  round: 1,
  setOrder: [],
  pairs: [],
  tiles: [],
  selected: null,
  welded: [],
  score: 0,
  streak: 0,
  bestStreak: 0,
  correct: 0,
  mistakes: 0,
  hintsLeft: HINTS_PER_ROUND,
  secondsLeft: START_SECONDS,
  timerId: null,
  feedback: '',
  feedbackKind: '',
  over: false,
  demoEnd: null,
};

function formatTime(total) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m + ':' + String(s).padStart(2, '0');
}

function dealRound(roundIndex) {
  const rand = seededRandom(SEED * 1000 + roundIndex);
  const set = state.setOrder[roundIndex - 1];
  const tiles = [];
  set.forEach((pair, pairIndex) => {
    tiles.push({ text: pair.left, pair: pairIndex, side: 'left' });
    tiles.push({ text: pair.right, pair: pairIndex, side: 'right' });
  });
  state.pairs = set;
  state.tiles = shuffledCopy(tiles, rand);
  state.selected = null;
  state.hintsLeft = HINTS_PER_ROUND;
}

function newGame() {
  const rand = seededRandom(SEED);
  state.setOrder = shuffledCopy(ROUND_SETS, rand).slice(0, ROUNDS_PER_GAME);
  state.round = 1;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.correct = 0;
  state.mistakes = 0;
  state.secondsLeft = START_SECONDS;
  state.welded = [];
  state.over = false;
  state.feedback = 'Pick two halves — weld them into one real word!';
  state.feedbackKind = '';
  dealRound(1);
  state.screen = 'play';
  startTimer();
  render();
}

function startTimer() {
  stopTimer();
  if (IS_SHOT) return;
  state.timerId = window.setInterval(() => {
    if (state.screen !== 'play' || state.over) return;
    state.secondsLeft -= 1;
    const clock = document.getElementById('clock');
    if (clock) clock.textContent = formatTime(Math.max(0, state.secondsLeft));
    if (state.secondsLeft <= 0) endGame('Time ran out — the forge went cold!');
  }, 1000);
}

function stopTimer() {
  if (state.timerId !== null) {
    window.clearInterval(state.timerId);
    state.timerId = null;
  }
}

function weldPair(pairIndex) {
  const pair = state.pairs[pairIndex];
  state.welded.push(pair);
  state.correct += 1;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  let gained = WELD_POINTS;
  let bonusNote = '';
  if (state.streak >= 2) {
    gained += STREAK_BONUS_POINTS;
    bonusNote = '  Streak x' + state.streak + ': +' + STREAK_BONUS_POINTS + ' bonus!';
  }
  state.score += gained;
  state.feedback = pair.left + ' + ' + pair.right + ' = ' + pair.word + '! +' + gained + ' points.' + bonusNote;
  state.feedbackKind = 'good';
  state.selected = null;
  if (state.welded.length === state.pairs.length) {
    state.secondsLeft += ROUND_BONUS_SECONDS;
    if (state.round >= ROUNDS_PER_GAME) {
      state.feedback = 'All rounds welded! +' + gained + ' points.';
      render();
      window.setTimeout(() => endGame('Every round welded — the forge is yours!'), IS_SHOT ? 0 : 900);
    } else {
      state.feedback += '  Round clear! +' + ROUND_BONUS_SECONDS + 's bonus.';
      render();
      window.setTimeout(() => {
        state.round += 1;
        dealRound(state.round);
        state.feedback = 'Round ' + state.round + ' — weld all four pairs!';
        state.feedbackKind = '';
        render();
      }, IS_SHOT ? 0 : 1100);
    }
  } else {
    render();
  }
}

function fizzle(tile) {
  state.mistakes += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - MISTAKE_POINTS);
  state.feedback = tile.text + ' does not weld there — that is not a real word. -' + MISTAKE_POINTS + ' points.';
  state.feedbackKind = 'bad';
  state.selected = null;
  render();
  const el = document.querySelector('[data-tile="' + tile.text + '-' + tile.pair + '-' + tile.side + '"]');
  if (el) {
    el.classList.add('shake');
    window.setTimeout(() => el.classList.remove('shake'), 450);
  }
}

function pickTile(tile) {
  if (state.screen !== 'play' || state.over) return;
  if (state.welded.some((p) => state.pairs.indexOf(p) === tile.pair)) return;
  if (state.selected === null) {
    state.selected = tile;
    state.feedback = tile.text + ' selected — now pick its other half.';
    state.feedbackKind = '';
    render();
    return;
  }
  if (state.selected === tile) {
    state.selected = null;
    render();
    return;
  }
  if (state.selected.pair === tile.pair) weldPair(tile.pair);
  else fizzle(tile);
}

function useHint() {
  if (state.screen !== 'play' || state.over) return;
  if (state.hintsLeft <= 0) {
    state.feedback = 'No hints left this round.';
    state.feedbackKind = 'bad';
    render();
    return;
  }
  const remaining = state.pairs
    .map((pair, i) => i)
    .filter((i) => !state.welded.includes(state.pairs[i]));
  if (remaining.length === 0) return;
  const pairIndex = remaining[0];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - HINT_COST_POINTS);
  const pair = state.pairs[pairIndex];
  state.feedback = 'Hint: ' + pair.left + ' goes with ' + pair.right + ' — -' + HINT_COST_POINTS + ' points.';
  state.feedbackKind = 'hint';
  render();
  document.querySelectorAll('[data-pair="' + pairIndex + '"]').forEach((el) => {
    el.classList.add('hinted');
    window.setTimeout(() => el.classList.remove('hinted'), 1400);
  });
}

function endGame(message) {
  stopTimer();
  state.over = true;
  state.screen = 'end';
  state.feedback = message;
  render();
}

function accuracy() {
  const total = state.correct + state.mistakes;
  if (total === 0) return 100;
  return Math.round((100 * state.correct) / total);
}

// ---- rendering ----

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderStart() {
  screenEl.innerHTML = '';
  const wrap = el('div', 'start-wrap');

  const left = el('div', 'start-left');
  const badge = el('div', 'badge', 'A FRESH TWIST ON WORDPLAY');
  const title = el('h1', 'title');
  title.innerHTML = 'WORD<br>WELD';
  const tag = el('p', 'tagline', 'Weld two word-halves into one real word — before the forge cools!');
  const twist = el('div', 'twist');
  twist.innerHTML =
    '<strong>THE TWIST:</strong> every word is split in two and shuffled. ' +
    'There is no grid to fill and no letters to guess — you weld halves together. ' +
    'Only a <em>real</em> compound word welds: SUN + FLOWER becomes SUNFLOWER, ' +
    'but SUN + FLY just fizzles.';
  left.append(badge, title, tag, twist);

  const right = el('div', 'howto');
  const howTitle = el('h2', '', 'HOW TO PLAY');
  const rules = el('ol', 'rules');
  const ruleTexts = [
    'Click two tiles to try a weld — or use arrow keys + Enter.',
    'A real compound word welds together and scores +10 points.',
    'A wrong pair fizzles: −2 points and your streak resets.',
    'Weld all 4 pairs to clear the round and earn +15 seconds.',
    '5 rounds, 150 seconds on the clock. Weld streaks pay +5 bonus.',
  ];
  ruleTexts.forEach((t) => rules.appendChild(el('li', '', t)));
  const controls = el('p', 'controls');
  controls.innerHTML =
    '<strong>CONTROLS:</strong> Mouse — click tiles &nbsp;•&nbsp; Keyboard — arrows move, Enter welds, H hint (−5), R restart';
  const facts = el('p', 'facts', '5 rounds  •  4 welds a round  •  2 hints a round  •  No install, no network');
  const startBtn = el('button', 'big-btn', 'START WELDING  ▶');
  startBtn.id = 'start-btn';
  startBtn.addEventListener('click', newGame);
  right.append(howTitle, rules, controls, facts, startBtn);

  wrap.append(left, right);
  screenEl.append(wrap);
}

function renderPlay() {
  screenEl.innerHTML = '';
  const wrap = el('div', 'play-wrap');

  const bar = el('div', 'stat-bar');
  bar.innerHTML =
    '<span>ROUND <b>' + state.round + ' / ' + ROUNDS_PER_GAME + '</b></span>' +
    '<span>SCORE <b id="score">' + state.score + '</b></span>' +
    '<span>TIME <b id="clock">' + formatTime(Math.max(0, state.secondsLeft)) + '</b></span>' +
    '<span>STREAK <b>×' + state.streak + '</b></span>' +
    '<span>HINTS <b>' + state.hintsLeft + '</b></span>';
  const hintBtn = el('button', 'hint-btn', 'HINT (−5)');
  hintBtn.addEventListener('click', useHint);
  bar.appendChild(hintBtn);
  wrap.appendChild(bar);

  const grid = el('div', 'tile-grid');
  state.tiles.forEach((tile) => {
    const welded = state.welded.some((p) => state.pairs.indexOf(p) === tile.pair);
    if (welded) return;
    const btn = el('button', 'tile', tile.text);
    btn.dataset.tile = tile.text + '-' + tile.pair + '-' + tile.side;
    btn.dataset.pair = String(tile.pair);
    if (state.selected === tile) btn.classList.add('selected');
    btn.addEventListener('click', () => pickTile(tile));
    grid.appendChild(btn);
  });
  wrap.appendChild(grid);

  const weldedStrip = el('div', 'welded-strip');
  if (state.welded.length === 0) {
    weldedStrip.textContent = 'Welded words will appear here.';
  } else {
    state.welded.forEach((pair) => {
      weldedStrip.appendChild(el('span', 'welded-chip', pair.word + ' ✓'));
    });
  }
  wrap.appendChild(weldedStrip);

  const fb = el('p', 'feedback ' + state.feedbackKind, state.feedback);
  wrap.appendChild(fb);
  screenEl.append(wrap);
}

function renderEnd() {
  screenEl.innerHTML = '';
  const demo = state.demoEnd;
  const score = demo ? demo.score : state.score;
  const weldedCount = demo ? demo.welded : state.correct;
  const totalPairs = ROUNDS_PER_GAME * 4;
  const mistakes = demo ? demo.mistakes : state.mistakes;
  const acc = demo ? demo.accuracy : accuracy();
  const best = demo ? demo.bestStreak : state.bestStreak;
  const timeUsed = demo ? demo.timeUsed : formatTime(START_SECONDS - Math.max(0, state.secondsLeft));

  const wrap = el('div', 'end-wrap');
  const title = el('h1', 'end-title', demo ? 'FORGE COMPLETE!' : 'FORGE COMPLETE!');
  const rank = el('p', 'rank', 'RANK: ' + rankTitleFor(score));
  const big = el('p', 'big-score', String(score));
  const bigLabel = el('p', 'big-label', 'POINTS');
  const stats = el('div', 'end-stats');
  const statRows = [
    ['Words welded', weldedCount + ' / ' + totalPairs],
    ['Accuracy', acc + '%'],
    ['Wrong welds', String(mistakes)],
    ['Best streak', '×' + best],
    ['Time used', timeUsed],
  ];
  statRows.forEach(([label, value]) => {
    const row = el('div', 'stat-row');
    row.append(el('span', '', label), el('b', '', value));
    stats.appendChild(row);
  });
  const note = el('p', 'end-note', state.feedback || 'Every round welded — the forge is yours!');
  const again = el('button', 'big-btn', 'PLAY AGAIN  ↻');
  again.addEventListener('click', newGame);
  wrap.append(title, rank, big, bigLabel, stats, note, again);
  screenEl.append(wrap);
}

function render() {
  if (state.screen === 'start') renderStart();
  else if (state.screen === 'play') renderPlay();
  else renderEnd();
  const firstTile = screenEl.querySelector('.tile');
  if (firstTile) firstTile.focus();
}

// ---- deterministic screenshot states ----

function applyShot() {
  if (SHOT === 'start') {
    state.screen = 'start';
    render();
    return;
  }
  if (SHOT === 'play') {
    newGame();
    stopTimer();
    // Weld the first two pairs of round 1, then select a tile of the third.
    weldPair(0);
    weldPair(1);
    state.secondsLeft = 138;
    const remaining = state.tiles.find((t) => t.pair === 2);
    state.selected = remaining || null;
    state.feedback = (remaining ? remaining.text : '') + ' selected — now pick its other half.';
    state.feedbackKind = '';
    render();
    return;
  }
  if (SHOT === 'end') {
    state.demoEnd = {
      score: 204,
      welded: 19,
      mistakes: 3,
      accuracy: 86,
      bestStreak: 7,
      timeUsed: '1:58',
    };
    state.feedback = 'Every round welded — the forge is yours!';
    state.screen = 'end';
    render();
    return;
  }
  state.screen = 'start';
  render();
}

// ---- keyboard controls ----

document.addEventListener('keydown', (event) => {
  if (event.key === 'h' || event.key === 'H') {
    useHint();
    return;
  }
  if ((event.key === 'r' || event.key === 'R') && state.screen === 'end') {
    newGame();
    return;
  }
  if (event.key === 'Enter' && state.screen === 'start') {
    newGame();
    return;
  }
  if (state.screen !== 'play') return;
  const tiles = [...screenEl.querySelectorAll('.tile')];
  if (tiles.length === 0) return;
  const active = document.activeElement;
  let index = tiles.indexOf(active);
  if (index === -1) index = 0;
  const cols = 4;
  if (event.key === 'ArrowRight') index = Math.min(tiles.length - 1, index + 1);
  else if (event.key === 'ArrowLeft') index = Math.max(0, index - 1);
  else if (event.key === 'ArrowDown') index = Math.min(tiles.length - 1, index + cols);
  else if (event.key === 'ArrowUp') index = Math.max(0, index - cols);
  else if (event.key === 'Enter' || event.key === ' ') {
    if (active && active.classList.contains('tile')) active.click();
    event.preventDefault();
    return;
  } else return;
  tiles[index].focus();
  event.preventDefault();
});

applyShot();
