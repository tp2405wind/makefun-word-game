export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

export function shuffle(items, random) {
  for (let tail = items.length - 1; tail > 0; tail--) {
    const other = Math.floor(random() * (tail + 1));
    [items[tail], items[other]] = [items[other], items[tail]];
  }
  return items;
}

export function pageSeed(value) {
  if (value !== null && /^[-+]?\d+$/.test(value)) {
    return Number(BigInt.asUintN(32, BigInt(value)));
  }
  return crypto.getRandomValues(new Uint32Array(1))[0];
}
