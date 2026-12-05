import {
  BANNER_SECONDS, CHAIN_POINTS, dictionary, FLOAT_SECONDS, HZ, LETTER_POINTS,
  RACK_COST, RACK_SIZE, ROUND_SECONDS, TARGET, TIME_POINTS,
} from './config.js';
import { mulberry32, shuffle } from './random.js';

const wordByPair = new Map(dictionary.map(([first, second, word]) => [first + ' ' + second, word]));
const parts = dictionary.flatMap(([first, second]) => [first, second]);

export function createRound(seed, best = 0, screen = 'title') {
  const round = {
    screen, best, score: 0, chain: 0, bestChain: 0, misses: 0,
    ticks: ROUND_SECONDS * HZ, played: 0, selected: null, attempted: null,
    banner: null, floats: [], bonus: 0, log: [], words: new Set(),
    rack: [], bag: [], random: mulberry32(seed),
  };
  refillRack(round);
  return round;
}

function drawTile(round) {
  if (!round.bag.length) round.bag = shuffle([...parts, ...parts], round.random);
  return { part: round.bag.pop(), fresh: true };
}

function availableWord(round, first, second) {
  const word = wordByPair.get(first + ' ' + second);
  return word && !round.words.has(word) ? word : null;
}

export function findPair(round) {
  for (const [first, tile] of round.rack.entries()) {
    for (const [second, next] of round.rack.entries()) {
      if (first !== second && availableWord(round, tile.part, next.part)) return [first, second];
    }
  }
  return null;
}

function refillRack(round) {
  while (round.rack.length < RACK_SIZE) round.rack.push(drawTile(round));
  if (findPair(round)) return;

  for (const [slot, tile] of round.rack.entries()) {
    const match = dictionary.find(([first, , word]) => first === tile.part && !round.words.has(word));
    if (match) {
      const replacement = (slot + RACK_SIZE - 1) % RACK_SIZE;
      round.rack[replacement] = { part: match[1], fresh: true };
      return;
    }
  }

  // A rack can contain only suffixes. Give it a whole pair in that case.
  const [first, second] = dictionary.find(([, , word]) => !round.words.has(word));
  round.rack.splice(RACK_SIZE - 2, 2, { part: first, fresh: true }, { part: second, fresh: true });
}

function feedback(round, kind, title, detail) {
  round.banner = { kind, title, detail, tick: round.played };
}

function addScore(round, points) {
  round.score += points;
  round.best = Math.max(round.best, round.score);
}

export function clearSelection(round) {
  round.selected = null;
  round.attempted = null;
}

export function chooseTile(round, index) {
  if (round.screen !== 'play' || !round.rack[index]) return;
  if (round.selected === index) {
    clearSelection(round);
    return;
  }
  if (round.selected === null) {
    round.selected = index;
    round.attempted = null;
    return;
  }

  const firstIndex = round.selected;
  const first = round.rack[firstIndex].part;
  const second = round.rack[index].part;
  const pair = first + ' + ' + second;
  const word = wordByPair.get(first + ' ' + second);
  round.selected = null;
  round.attempted = [first, second];

  if (!word || round.words.has(word)) {
    round.chain = 0;
    round.misses++;
    if (word) {
      feedback(round, 'bad', 'Already forged', word + ' is in your journal. Find a new word.');
    } else {
      feedback(round, 'bad', 'Not a word', pair + ' forged nothing. Try another pair.');
    }
    return;
  }

  const points = word.length * LETTER_POINTS + round.chain * CHAIN_POINTS;
  addScore(round, points);
  round.chain++;
  round.bestChain = Math.max(round.bestChain, round.chain);
  round.words.add(word);
  round.log.unshift({ word, points, number: round.words.size });
  round.floats.push({ points, tick: round.played });
  feedback(round, 'good', word, pair + '  ·  ' + word.length + ' letters  ·  Chain ' + round.chain);
  round.rack = round.rack.filter((_, slot) => slot !== firstIndex && slot !== index);
  refillRack(round);

  if (round.words.size === TARGET) {
    round.screen = 'win';
    round.bonus = TIME_POINTS * Math.floor(round.ticks / HZ);
    addScore(round, round.bonus);
    feedback(round, 'win', 'Round complete', '12 words forged  ·  +' + round.bonus + ' time bonus');
  }
}

export function redeal(round) {
  if (round.screen !== 'play') return;
  round.rack = [];
  refillRack(round);
  clearSelection(round);
  feedback(round, 'deal', 'New rack dealt', 'Fresh parts dealt  ·  5 seconds deducted');
  spendTime(round, RACK_COST * HZ);
}

function spendTime(round, ticks) {
  round.ticks = Math.max(0, round.ticks - ticks);
  if (round.ticks === 0) round.screen = 'timeout';
}

export function stepRound(round) {
  if (round.screen !== 'play') return;
  round.played++;
  if (round.banner && round.played - round.banner.tick >= BANNER_SECONDS * HZ) {
    round.banner = null;
    round.attempted = null;
  }
  round.floats = round.floats.filter(item => round.played - item.tick < FLOAT_SECONDS * HZ);
  spendTime(round, 1);
}
