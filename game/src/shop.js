'use strict';
/* Lantern Shoal — the dock shop and the catch log: sell the creel,
   buy rod / lantern / line tiers and bait, and settle each day of
   the three-day festival. */
window.LS = window.LS || {};

LS.UPGRADES = [
  { id: 'rod', name: 'Rod', icon: 'rod',
    blurb: 'Wider green zone, faster reel, longer cast.',
    tiers: ['Bamboo Rod', 'Split-Cane Rod', 'Carbon Rod', 'Festival Rod'],
    prices: [70, 150, 280] },
  { id: 'lantern', name: 'Lantern', icon: 'lantern',
    blurb: 'Bigger pool of light; rare fish drift in.',
    tiers: ['Paper Lantern', 'Oiled Lantern', 'Brass Lantern', 'Moon Lantern'],
    prices: [60, 140, 260] },
  { id: 'line', name: 'Line', icon: 'line',
    blurb: 'Forgives longer in the red before it snaps.',
    tiers: ['Twine Line', 'Braided Line', 'Silk Line', 'Dragon Line'],
    prices: [50, 120, 230] },
];
LS.BAIT_NAME = 'Glow-Worm Bait';
LS.BAIT_PRICE = 18;
LS.BAIT_PACK = 5;

/* Card rectangles for the shop panel, shared by render and input. */
LS.shopCards = function shopCards() {
  return LS.UPGRADES.map((u, i) => ({
    id: u.id, x: 176 + i * 238, y: 256, w: 218, h: 316,
  })).concat([{ id: 'bait', x: 890, y: 256, w: 218, h: 316 }]);
};

LS.creelValue = function creelValue(state) {
  return state.creel.reduce((sum, c) => sum + c.value, 0);
};

LS.dayValue = function dayValue(state, day) {
  return state.log.filter((c) => c.day === day)
    .reduce((sum, c) => sum + c.value, 0);
};

LS.sellCreel = function sellCreel(state) {
  const value = LS.creelValue(state);
  if (value <= 0) { LS.audio.denied(); return 0; }
  state.coins += value;
  state.totalEarned += value;
  state.creel = [];
  LS.audio.coin();
  LS.say(state, 'Sold the creel for ' + value + ' coins.', 3);
  return value;
};

LS.buyUpgrade = function buyUpgrade(state, id) {
  if (id === 'bait') {
    if (state.coins < LS.BAIT_PRICE) { LS.audio.denied(); return false; }
    state.coins -= LS.BAIT_PRICE;
    state.bait += LS.BAIT_PACK;
    LS.audio.buyChime();
    LS.say(state, 'Bought ' + LS.BAIT_PACK + ' glow-worm bait.', 2.6);
    return true;
  }
  const upgrade = LS.UPGRADES.find((u) => u.id === id);
  const tier = state.gear[id];
  if (!upgrade || tier >= 3) { LS.audio.denied(); return false; }
  const price = upgrade.prices[tier];
  if (state.coins < price) {
    LS.audio.denied();
    LS.say(state, 'Need ' + price + ' coins for the ' + upgrade.tiers[tier + 1] + '.', 2.8);
    return false;
  }
  state.coins -= price;
  state.gear[id] = tier + 1;
  LS.audio.buyChime();
  LS.say(state, 'Now fishing with the ' + upgrade.tiers[tier + 1] + '!', 3);
  return true;
};

/* At 22:00 the day settles: creel auto-sells, summary shows, and
   after day three the Golden Lantern is won or missed. */
LS.checkDayEnd = function checkDayEnd(state) {
  if (state.minutes < LS.DAY_END_MIN) return;
  if (state.mode !== 'idle') return;
  const sold = LS.creelValue(state);
  const dayFish = state.log.filter((c) => c.day === state.day);
  state.daySummary = {
    day: state.day, fish: dayFish.length,
    kg: Math.round(dayFish.reduce((s, c) => s + c.kg, 0) * 10) / 10,
    value: LS.dayValue(state, state.day), soldNow: sold,
  };
  if (sold > 0) { state.coins += sold; state.totalEarned += sold; state.creel = []; }
  state.overlay = null;
  if (state.day >= LS.FESTIVAL_DAYS) {
    state.won = state.coins >= LS.GOLDEN_LANTERN_PRICE;
    state.mode = 'festival';
  } else {
    state.mode = 'dayend';
  }
  LS.audio.coin();
};

LS.startNextDay = function startNextDay(state) {
  state.day++;
  state.minutes = LS.DAY_START_MIN;
  state.mode = 'idle';
  state.daySummary = null;
  LS.say(state, 'Day ' + state.day + ' of the festival. The river is waking up.', 3.4);
};
