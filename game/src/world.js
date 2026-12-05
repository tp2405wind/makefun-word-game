import { RULE, WORDS } from './config.js';
import { mulberry32, shuffle } from './random.js';

const compounds = new Map(WORDS.map(([left, right]) => [left + ' ' + right, left + right]));
const parts = WORDS.flat();
const stock = [...parts, ...parts];

export function createRound(seed, best = 0, screen = 'title') {
  const world = {
    seed, best, screen, random: mulberry32(seed), bag: [], rack: [],
    ticks: RULE.seconds * RULE.rate, elapsed: 0, score: 0, chain: 0,
    bestChain: 0, misses: 0, journal: [], forged: new Set(),
    selected: null, lastPair: null, notice: null, flying: [],
  };
  fillRack(world, false);
  return world;
}

function wordFor(world, first, second) {
  return compounds.get(world.rack[first].part + ' ' + world.rack[second].part);
}

export function availablePair(world) {
  for (let first = 0; first < world.rack.length; first++) {
    for (let second = 0; second < world.rack.length; second++) {
      if (first === second) continue;
      const word = wordFor(world, first, second);
      if (word && !world.forged.has(word)) return [first, second];
    }
  }
  return null;
}

function drawPart(world, fresh) {
  if (!world.bag.length) world.bag = shuffle([...stock], world.random);
  return { part: world.bag.pop(), fresh };
}

function fillRack(world, fresh = true) {
  while (world.rack.length < RULE.slots) world.rack.push(drawPart(world, fresh));
  if (availablePair(world)) return;

  const possible = WORDS.filter(([left, right]) => !world.forged.has(left + right));
  const repair = possible.find(([left]) => world.rack.some(tile => tile.part === left));
  if (repair) {
    const [left, right] = repair;
    const first = world.rack.findIndex(tile => tile.part === left);
    const second = first === world.rack.length - 1 ? first - 1 : world.rack.length - 1;
    world.rack[second] = { part: right, fresh };
    return;
  }

  // A rack can contain only suffixes or leads whose words are all spent.
  const [left, right] = possible[Math.floor(world.random() * possible.length)];
  world.rack.splice(-2, 2, { part: left, fresh }, { part: right, fresh });
}

function announce(world, tone, title, detail) {
  world.notice = { tone, title, detail, birth: world.elapsed };
}

function addScore(world, points) {
  world.score += points;
  world.best = Math.max(world.best, world.score);
}

export function clearSelection(world) {
  if (world.screen === 'play') world.selected = null;
}

export function choose(world, slot) {
  if (world.screen !== 'play' || !Number.isInteger(slot) || !world.rack[slot]) return;
  const first = world.selected;
  if (first === null || first === slot) {
    world.lastPair = null;
    world.selected = first === slot ? null : slot;
    return;
  }

  const left = world.rack[first].part;
  const right = world.rack[slot].part;
  const word = wordFor(world, first, slot);
  const duplicate = world.forged.has(word);
  world.selected = null;
  world.lastPair = [left, right];

  if (!word || duplicate) {
    world.misses++;
    world.chain = 0;
    if (duplicate) {
      announce(world, 'bad', 'Already forged', word + ' is in your journal. Find a new word.');
    } else {
      announce(world, 'bad', 'Not a word', left + ' + ' + right + ' forged nothing. Try another pair.');
    }
    return;
  }

  const points = RULE.points * (word.length + world.chain);
  world.chain++;
  world.bestChain = Math.max(world.chain, world.bestChain);
  world.forged.add(word);
  world.journal.unshift({ word, points, number: world.forged.size });
  addScore(world, points);
  announce(world, 'good', word, left + ' + ' + right + '  ·  ' + word.length + ' letters  ·  chain ' + world.chain);
  world.flying.push({ points, birth: world.elapsed });
  for (const index of [first, slot].sort((a, b) => b - a)) world.rack.splice(index, 1);
  fillRack(world);

  if (world.forged.size === RULE.goal) {
    const bonus = Math.floor(world.ticks / RULE.rate) * RULE.bonus;
    addScore(world, bonus);
    world.screen = 'win';
    announce(world, 'good', 'Round complete', '12 words forged  ·  +' + bonus + ' time bonus');
  }
}

export function redeal(world) {
  if (world.screen !== 'play') return;
  world.selected = null;
  world.lastPair = null;
  world.rack = [];
  fillRack(world);
  world.ticks = Math.max(0, world.ticks - RULE.dealCost * RULE.rate);
  announce(world, 'neutral', 'New rack dealt', 'Fresh word parts  ·  −5 seconds');
  if (!world.ticks) world.screen = 'time';
}

export function tick(world) {
  if (world.screen !== 'play') return;
  world.elapsed++;
  world.ticks--;
  if (world.notice && world.elapsed - world.notice.birth >= RULE.notice) {
    world.notice = null;
    world.lastPair = null;
  }
  world.flying = world.flying.filter(item => world.elapsed - item.birth < RULE.fly);
  if (!world.ticks) world.screen = 'time';
}
