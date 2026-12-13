'use strict';
/* Lantern Shoal — the twelve fish of the river bend.
   Each species has a home depth, a favourite hour, and an opinion
   about lantern light: some drift into the glow, some keep away. */
window.LS = window.LS || {};

/* zone: shallows / reeds / deep affinity. dark: 0 = afternoon fish
   that stops biting by blue hour,
   1 = only bites at full dark. lure: how strongly lantern glow draws
   it (negative = light-shy). fight: 0..1 strength on the line. */
LS.SPECIES = [
  { id: 'minnow', name: 'Silver Minnow', rarity: 'Common',
    minKg: 0.05, maxKg: 0.3, coinsPerKg: 26, spawn: 26,
    zone: { shallows: 3, reeds: 1, deep: 0.2 }, dark: 0.05, lure: 0.7,
    fight: 0.08, body: '#b9c9cf', belly: '#eef3ee', fin: '#7e97a0',
    pattern: 'plain', len: 0.55, tall: 0.3 },
  { id: 'dace', name: 'Amber Dace', rarity: 'Common',
    minKg: 0.15, maxKg: 0.7, coinsPerKg: 22, spawn: 22,
    zone: { shallows: 2, reeds: 2.4, deep: 0.5 }, dark: 0.2, lure: 0.4,
    fight: 0.18, body: '#c98f4e', belly: '#f2ddba', fin: '#9a6834',
    pattern: 'stripes', len: 0.75, tall: 0.34 },
  { id: 'perch', name: 'Reed Perch', rarity: 'Common',
    minKg: 0.3, maxKg: 1.4, coinsPerKg: 24, spawn: 20,
    zone: { shallows: 0.6, reeds: 3, deep: 0.8 }, dark: 0.3, lure: 0.1,
    fight: 0.34, body: '#6f9a52', belly: '#e6eec9', fin: '#d97b3f',
    pattern: 'stripes', len: 0.9, tall: 0.52 },
  { id: 'gudgeon', name: 'Mud Gudgeon', rarity: 'Common',
    minKg: 0.2, maxKg: 0.9, coinsPerKg: 20, spawn: 16,
    zone: { shallows: 1.6, reeds: 1.6, deep: 1.2 }, dark: 0.45, lure: -0.3,
    fight: 0.26, body: '#8a7a5c', belly: '#d9cba6', fin: '#6b5c40',
    pattern: 'spots', len: 0.8, tall: 0.36 },
  { id: 'trout', name: 'Copper Trout', rarity: 'Uncommon',
    minKg: 0.6, maxKg: 2.6, coinsPerKg: 38, spawn: 11,
    zone: { shallows: 0.4, reeds: 1.8, deep: 2.2 }, dark: 0.35, lure: -0.1,
    fight: 0.52, body: '#b06a44', belly: '#f4e3c8', fin: '#7c4526',
    pattern: 'spots', len: 1.1, tall: 0.4 },
  { id: 'bream', name: 'Pale Bream', rarity: 'Uncommon',
    minKg: 0.8, maxKg: 3.2, coinsPerKg: 28, spawn: 10,
    zone: { shallows: 0.3, reeds: 1.2, deep: 2.6 }, dark: 0.55, lure: 0.2,
    fight: 0.44, body: '#a9b4a4', belly: '#eef0dd', fin: '#77836f',
    pattern: 'plain', len: 1.0, tall: 0.62 },
  { id: 'pike', name: 'Fen Pike', rarity: 'Uncommon',
    minKg: 1.0, maxKg: 4.5, coinsPerKg: 36, spawn: 7,
    zone: { shallows: 0.2, reeds: 2.6, deep: 1.4 }, dark: 0.5, lure: -0.5,
    fight: 0.68, body: '#4f7250', belly: '#cfdcb4', fin: '#39543c',
    pattern: 'spots', len: 1.45, tall: 0.3 },
  { id: 'catfish', name: 'Whisker Catfish', rarity: 'Rare',
    minKg: 1.5, maxKg: 6.5, coinsPerKg: 40, spawn: 5,
    zone: { shallows: 0.1, reeds: 0.8, deep: 3 }, dark: 0.8, lure: -0.2,
    fight: 0.74, body: '#5c5f7a', belly: '#b9bccf', fin: '#3f425c',
    pattern: 'plain', len: 1.35, tall: 0.42 },
  { id: 'koi', name: 'Lantern Koi', rarity: 'Rare',
    minKg: 0.9, maxKg: 3.8, coinsPerKg: 65, spawn: 4,
    zone: { shallows: 1, reeds: 2, deep: 1 }, dark: 0.65, lure: 1.0,
    fight: 0.5, body: '#f0e6d2', belly: '#fffaf0', fin: '#e2572b',
    pattern: 'koi', len: 1.15, tall: 0.46 },
  { id: 'eel', name: 'Moon Eel', rarity: 'Rare',
    minKg: 0.7, maxKg: 3.0, coinsPerKg: 55, spawn: 4,
    zone: { shallows: 0.2, reeds: 1, deep: 2.8 }, dark: 0.95, lure: 0.3,
    fight: 0.62, body: '#7d8fc9', belly: '#dbe4ff', fin: '#55659e',
    pattern: 'glow', len: 1.6, tall: 0.22 },
  { id: 'sturgeon', name: 'Old Sturgeon', rarity: 'Legendary',
    minKg: 4.0, maxKg: 11.0, coinsPerKg: 50, spawn: 1.6,
    zone: { shallows: 0, reeds: 0.3, deep: 3.4 }, dark: 0.7, lure: -0.4,
    fight: 0.92, body: '#6b6f66', belly: '#c9cabb', fin: '#484c44',
    pattern: 'spots', len: 1.7, tall: 0.44 },
  { id: 'ember', name: 'Ember Carp', rarity: 'Legendary',
    minKg: 1.2, maxKg: 4.2, coinsPerKg: 95, spawn: 2.2,
    zone: { shallows: 0.4, reeds: 1.6, deep: 1.6 }, dark: 1.0, lure: 1.0,
    fight: 0.8, body: '#e07a2e', belly: '#ffd9a0', fin: '#b34a16',
    pattern: 'glow', len: 1.25, tall: 0.55 },
];

LS.speciesById = function speciesById(id) {
  return LS.SPECIES.find((s) => s.id === id) || LS.SPECIES[0];
};

/* How likely a species is to bite here, now, under this lantern.
   glow is 0..1: how strongly the lantern light falls on the bobber. */
LS.biteWeight = function biteWeight(species, zoneId, darkness, glow, baited) {
  let w = species.spawn * (species.zone[zoneId] || 0.1);
  const hourFit = 1 - Math.abs(darkness - species.dark);
  w *= 0.15 + 1.5 * hourFit * hourFit;
  w *= 1 + species.lure * glow * 2.2;
  if (baited && (species.rarity === 'Rare' || species.rarity === 'Legendary')) w *= 1.8;
  return Math.max(0.001, w);
};

/* Roll one hooked fish: species, weight, coin value. Pure and seeded,
   so the hand-in program can replay it exactly. */
LS.rollCatch = function rollCatch(rng, zoneId, darkness, glow, baited) {
  const species = LS.weightedPick(rng, LS.SPECIES, (s) =>
    LS.biteWeight(s, zoneId, darkness, glow, baited));
  const t = LS.bellRoll(rng);
  const kg = species.minKg + (species.maxKg - species.minKg) * t;
  const value = Math.max(2, Math.round(kg * species.coinsPerKg));
  return { speciesId: species.id, kg: Math.round(kg * 100) / 100, value };
};
