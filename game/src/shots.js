import { RULE } from './config.js';
import { availablePair, choose, createRound, tick } from './world.js';

export const SHOTS = ['start', 'play', 'forge', 'end'];

function advance(world, ticks) {
  for (let step = 0; step < ticks && world.screen === 'play'; step++) tick(world);
}

function forge(world) {
  const pair = availablePair(world);
  if (!pair) throw new Error('The screenshot player has no playable pair');
  choose(world, pair[0]);
  choose(world, pair[1]);
}

export function stageShot(name, seed) {
  const world = createRound(seed, 0, name === 'start' ? 'title' : 'play');
  if (name === 'play') {
    const target = 25 * RULE.rate;
    while (world.elapsed < target && world.screen === 'play') {
      forge(world);
      advance(world, Math.min(target - world.elapsed, 3.2 * RULE.rate));
    }
    forge(world);
    advance(world, 0.4 * RULE.rate);
  } else if (name === 'forge') {
    forge(world);
    advance(world, 12);
  } else if (name === 'end') {
    while (world.screen === 'play') {
      forge(world);
      advance(world, 0.8 * RULE.rate);
    }
  }
  return world;
}
