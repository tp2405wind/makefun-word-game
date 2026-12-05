import { BEST_KEY, FIELD, RULE } from './config.js';
import { bindInput } from './input.js';
import { pageSeed } from './random.js';
import { render } from './render.js';
import { SHOTS, stageShot } from './shots.js';
import { choose, clearSelection, createRound, redeal, tick } from './world.js';

const canvas = document.querySelector('#forge');
const status = document.querySelector('#status');
const context = canvas.getContext('2d');
const query = new URLSearchParams(location.search);
const seed = pageSeed(query.get('seed'));
const shot = query.get('shot');
const isShot = SHOTS.includes(shot);

function loadBest() {
  try {
    const best = Number(localStorage.getItem(BEST_KEY));
    return Number.isSafeInteger(best) && best > 0 ? best : 0;
  } catch {
    return 0;
  }
}

let best = isShot ? 0 : loadBest();
let world = isShot ? stageShot(shot, seed) : createRound(seed, best);
let lastFrame;
let accumulated = 0;
const step = 1000 / RULE.rate;

function draw() {
  context.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  render(context, world, isShot && shot === 'start');
}

function fit() {
  const scale = Math.min(innerWidth / FIELD.width, innerHeight / FIELD.height);
  const width = FIELD.width * scale;
  const height = FIELD.height * scale;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  canvas.width = Math.max(1, Math.round(width * devicePixelRatio));
  canvas.height = Math.max(1, Math.round(height * devicePixelRatio));
  draw();
}

const screenMessage = {
  title: 'Wordforge. Forge 12 words in 90 seconds. Press Space to play.',
  play: 'Forge open. Choose two tiles in order, using keys 1 through 8.',
  paused: 'Paused. Press P to resume.',
  time: 'Time is up. Press Space to play again.',
  win: 'Round complete. Press Space to forge again.',
};

function report(previousScreen, previousNotice) {
  if (world.best > best) {
    best = world.best;
    try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* Storage can be unavailable. */ }
  }
  const messages = [];
  const latest = world.notice;
  if (latest && latest !== previousNotice) messages.push(latest.title + '. ' + latest.detail);
  if (world.screen !== previousScreen) messages.push(screenMessage[world.screen]);
  if (messages.length) status.textContent = messages.join(' ');
}

function act(command, slot) {
  const previous = world.screen;
  const notice = world.notice;
  if (command === 'start' && ['title', 'time', 'win'].includes(previous)) {
    const roundSeed = previous === 'title' || query.has('seed') ? seed : pageSeed(null);
    world = createRound(roundSeed, best, 'play');
  } else if (command === 'pause' && ['play', 'paused'].includes(previous)) {
    world.screen = previous === 'play' ? 'paused' : 'play';
  } else if (command === 'tile') {
    choose(world, slot);
  } else if (command === 'clear') {
    clearSelection(world);
  } else if (command === 'deal') {
    redeal(world);
  }
  if (previous !== world.screen) {
    lastFrame = undefined;
    accumulated = 0;
  }
  report(previous, notice);
  draw();
}

function frame(now) {
  const before = world.screen;
  const notice = world.notice;
  if (before === 'play' && lastFrame !== undefined) {
    accumulated += Math.min(RULE.frameCap, now - lastFrame);
    while (accumulated + 1e-7 >= step && world.screen === 'play') {
      tick(world);
      accumulated -= step;
    }
  }
  lastFrame = now;
  report(before, notice);
  draw();
  requestAnimationFrame(frame);
}

fit();
window.addEventListener('resize', fit);
if (isShot) {
  requestAnimationFrame(() => {
    draw();
    window.shotReady = true;
  });
} else {
  status.textContent = screenMessage.title;
  bindInput(canvas, () => world, act);
  requestAnimationFrame(frame);
}
