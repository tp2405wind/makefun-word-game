import { BEST_KEY, HEIGHT, HZ, MAX_FRAME, WIDTH } from './config.js';
import { bindInput } from './input.js';
import { draw } from './render.js';
import { shotNames, stageShot } from './shots.js';
import { chooseTile, clearSelection, createRound, redeal, stepRound } from './world.js';

const canvas = document.querySelector('canvas');
const status = document.querySelector('[role="status"]');
const context = canvas.getContext('2d');
const query = new URLSearchParams(location.search);
const seedText = query.get('seed');
const fixedSeed = seedText !== null && /^[+-]?\d+$/.test(seedText)
  ? Number(BigInt.asUintN(32, BigInt(seedText)))
  : null;
const shot = query.get('shot');

function nextSeed() {
  return fixedSeed ?? crypto.getRandomValues(new Uint32Array(1))[0];
}

function loadBest() {
  try {
    const score = Number(localStorage.getItem(BEST_KEY));
    return Number.isSafeInteger(score) && score >= 0 ? score : 0;
  } catch {
    return 0;
  }
}

let best = loadBest();
let seed = nextSeed();
let round = createRound(seed, best);
let previous = null;
let remainder = 0;

function viewport() {
  const scale = Math.min(canvas.clientWidth / WIDTH, canvas.clientHeight / HEIGHT);
  return {
    scale,
    x: (canvas.clientWidth - WIDTH * scale) / 2,
    y: (canvas.clientHeight - HEIGHT * scale) / 2,
  };
}

function paint() {
  const ratio = window.devicePixelRatio || 1;
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(canvas.clientHeight * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const { x, y, scale } = viewport();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, width, height);
  context.setTransform(scale * ratio, 0, 0, scale * ratio, x * ratio, y * ratio);
  draw(context, round);
}

function publish(oldScreen, oldBanner) {
  if (round.best > best) {
    best = round.best;
    try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* Storage is optional. */ }
  }

  if (round.screen !== oldScreen) {
    const messages = {
      title: 'Wordforge. Press Space or click to play.',
      play: oldScreen === 'pause' ? 'Round resumed.' : 'Round started. Forge 12 words in 90 seconds.',
      pause: 'Paused. Press P to resume.',
      timeout: 'Time is up. ' + round.log.length + ' words forged. Score ' + round.score + '.',
      win: 'Round complete. 12 words forged. Score ' + round.score + '.',
    };
    const forge = oldBanner !== round.banner && round.screen === 'win' ? round.log[0].word + '. ' : '';
    status.textContent = forge + messages[round.screen];
  } else if (round.banner && round.banner !== oldBanner) {
    status.textContent = round.banner.title + '. ' + round.banner.detail;
  }
}

function dispatch(action) {
  const oldScreen = round.screen;
  const oldBanner = round.banner;
  if (action.type === 'start' && ['title', 'win', 'timeout'].includes(round.screen)) {
    if (round.screen !== 'title') seed = nextSeed();
    round = createRound(seed, best, 'play');
    previous = null;
    remainder = 0;
  } else if (action.type === 'pause' && ['play', 'pause'].includes(round.screen)) {
    round.screen = round.screen === 'play' ? 'pause' : 'play';
    previous = null;
  } else if (action.type === 'hide' && round.screen === 'play') {
    round.screen = 'pause';
    previous = null;
  } else if (round.screen === 'play') {
    if (action.type === 'tile') chooseTile(round, action.index);
    if (action.type === 'deal') redeal(round);
    if (action.type === 'clear') clearSelection(round);
  }
  publish(oldScreen, oldBanner);
  paint();
}

function frame(now) {
  const previousScreen = round.screen;
  const previousBanner = round.banner;
  if (previous !== null && round.screen === 'play') {
    remainder += Math.min((now - previous) / 1000, MAX_FRAME) * HZ;
    const steps = Math.floor(remainder);
    remainder -= steps;
    for (let step = 0; step < steps && round.screen === 'play'; step++) stepRound(round);
  }
  previous = now;
  if (round.screen !== previousScreen) publish(previousScreen, previousBanner);
  paint();
  requestAnimationFrame(frame);
}

if (shotNames.includes(shot)) {
  round = stageShot(shot, seed);
  paint();
  requestAnimationFrame(() => {
    paint();
    window.shotReady = true;
  });
} else {
  bindInput(canvas, () => round, viewport, dispatch);
  publish(null, null);
  requestAnimationFrame(frame);
}
window.addEventListener('resize', paint);
