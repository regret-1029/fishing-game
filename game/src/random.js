'use strict';
/* Lantern Shoal — a small seeded random source.
   The game seeds it once per session; the hand-in program replays the
   same generator in Node to verify catches are reproducible. */
window.LS = window.LS || {};

/* mulberry32: tiny, fast, good enough for fish. */
LS.makeRandom = function makeRandom(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

LS.randomRange = function randomRange(rng, lo, hi) {
  return lo + rng() * (hi - lo);
};

LS.randomInt = function randomInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
};

/* Weighted pick: items carry a numeric weight via weightOf(item). */
LS.weightedPick = function weightedPick(rng, items, weightOf) {
  let total = 0;
  for (const item of items) total += Math.max(0, weightOf(item));
  if (total <= 0) return items[0];
  let roll = rng() * total;
  for (const item of items) {
    roll -= Math.max(0, weightOf(item));
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
};

/* A bell-ish curve in 0..1 for fish weights: most are middling,
   a few are tiddlers, and the odd one is a personal best. */
LS.bellRoll = function bellRoll(rng) {
  return (rng() + rng() + rng()) / 3;
};
