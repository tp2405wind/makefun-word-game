import { HZ, ROUND_SECONDS } from './config.js';
import { chooseTile, createRound, findPair, stepRound } from './world.js';

export const shotNames = ['start', 'play', 'forge', 'end'];

function forgePair(round) {
  const pair = findPair(round);
  if (!pair) throw new Error('The rack has no available word');
  for (const position of pair) chooseTile(round, position);
}

function advance(round, ticks) {
  for (let tick = 0; tick < ticks; tick++) stepRound(round);
}

export function stageShot(name, seed) {
  const round = createRound(seed, 0, name === 'start' ? 'title' : 'play');
  if (name === 'forge') {
    forgePair(round);
    advance(round, 12);
  }
  if (name === 'play') {
    const mark = 25 * HZ;
    while (round.played < mark) {
      forgePair(round);
      advance(round, Math.min(3.2 * HZ, mark - round.played));
    }
    forgePair(round);
    advance(round, 0.4 * HZ);
  }
  if (name === 'end') {
    while (round.screen === 'play' && round.played < ROUND_SECONDS * HZ) {
      forgePair(round);
      advance(round, 0.8 * HZ);
    }
  }
  return round;
}
