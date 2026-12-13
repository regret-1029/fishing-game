'use strict';
/* Lantern Shoal — the whole game state in one plain object,
   plus the ambient life of the river (fish shadows, ripples,
   fireflies) that swims whether you cast or not. */
window.LS = window.LS || {};

LS.newGame = function newGame(seed) {
  const rng = LS.makeRandom(seed || 20261213);
  const state = {
    rng, time: 0, frozen: false, paused: false,
    mode: 'title',           // title idle charging casting waiting bite fighting caught dayend festival
    overlay: null,           // null | 'shop' | 'log'
    day: 1, minutes: LS.DAY_START_MIN,
    coins: LS.START_COINS, bait: LS.START_BAIT, baitOnHook: false,
    gear: { rod: 0, lantern: 0, line: 0 },   // upgrade tiers 0..3
    creel: [],               // today's unsold catches
    log: [],                 // every catch this festival
    collection: {},          // speciesId -> count
    totalEarned: 0, casts: 0, caught: 0, escaped: 0,
    lantern: { x: 560, y: 300 },            // hangs from the boom
    mouse: { x: 820, y: 520, down: false },
    keys: {},
    power: 0, powerDir: 1,
    bobber: null,            // {x, y, vx, vy, landed}
    hooked: null,            // the fish on the line, see fishing.js
    biteTimer: 0, biteWindow: 0, waitFish: null,
    tension: 0, progress: 0, snapTimer: 0, slackTimer: 0,
    surge: 0, surgeWarn: 0, reelHeld: false, clickTimer: 0,
    lastCatch: null, message: '', messageTimer: 0,
    fish: [], ripples: [], splashes: [], fireflies: [], stars: [],
    daySummary: null, won: false, rodTipNow: null,
  };
  for (let i = 0; i < 9; i++) state.fish.push(LS.spawnShadowFish(rng));
  for (let i = 0; i < 26; i++) {
    state.fireflies.push({
      x: LS.randomRange(rng, 60, 1240), y: LS.randomRange(rng, 300, 560),
      phase: LS.randomRange(rng, 0, 6.28), speed: LS.randomRange(rng, 4, 12),
    });
  }
  for (let i = 0; i < 90; i++) {
    state.stars.push({
      x: LS.randomRange(rng, 0, LS.W), y: LS.randomRange(rng, 0, 330),
      r: LS.randomRange(rng, 0.6, 1.9), phase: LS.randomRange(rng, 0, 6.28),
    });
  }
  return state;
};

/* A background fish shadow cruising the river. */
LS.spawnShadowFish = function spawnShadowFish(rng) {
  const species = LS.weightedPick(rng, LS.SPECIES, (s) => s.spawn);
  const dir = rng() < 0.5 ? 1 : -1;
  return {
    speciesId: species.id,
    x: LS.randomRange(rng, 420, 1240),
    y: LS.randomRange(rng, LS.WATER_Y + 46, LS.H - 60),
    dir, speed: LS.randomRange(rng, 14, 38),
    size: LS.randomRange(rng, 46, 92) * species.len,
    phase: LS.randomRange(rng, 0, 6.28),
  };
};

/* Derived numbers the gear tiers change. */
LS.gearStats = function gearStats(state) {
  return {
    greenLo: 26 - state.gear.rod * 5,        // tension sweet spot widens
    greenHi: 74 + state.gear.rod * 5,
    reelRate: 13 + state.gear.rod * 3.2,     // progress per second
    glowRadius: 190 + state.gear.lantern * 85,
    snapGrace: 0.9 + state.gear.line * 0.55, // seconds in the red
    castBonus: state.gear.rod * 26,          // extra reach, pixels
  };
};

/* How strongly lantern light falls on a point on the water, 0..1. */
LS.glowAt = function glowAt(state, x) {
  const stats = LS.gearStats(state);
  const dist = Math.abs(x - state.lantern.x);
  const heightBonus = (380 - state.lantern.y) / 220; // lower lantern, stronger pool
  return LS.clamp((1 - dist / stats.glowRadius) * (0.75 + heightBonus * 0.45), 0, 1);
};

LS.say = function say(state, text, seconds) {
  state.message = text;
  state.messageTimer = seconds || 3;
};

LS.addRipple = function addRipple(state, x, y, big) {
  state.ripples.push({ x, y, r: big ? 10 : 5, alpha: 0.75, big: !!big });
  if (state.ripples.length > 40) state.ripples.shift();
};

LS.addSplash = function addSplash(state, x, y, count, colour) {
  for (let i = 0; i < count; i++) {
    state.splashes.push({
      x, y,
      vx: LS.randomRange(state.rng, -90, 90),
      vy: LS.randomRange(state.rng, -230, -60),
      life: LS.randomRange(state.rng, 0.35, 0.8),
      colour: colour || '#dff3f2',
    });
  }
};

/* Ambient motion only; fishing rules live in fishing.js. */
LS.updateAmbient = function updateAmbient(state, dt) {
  const glowX = state.lantern.x;
  for (const fish of state.fish) {
    const species = LS.speciesById(fish.speciesId);
    /* light-loving fish drift toward the lantern pool */
    const pull = species.lure * LS.darknessAt(state.minutes);
    if (pull > 0.25 && Math.abs(fish.x - glowX) > 70) {
      fish.dir = fish.x < glowX ? 1 : -1;
    }
    fish.x += fish.dir * fish.speed * dt;
    fish.y += Math.sin(state.time * 1.6 + fish.phase) * 7 * dt;
    if (fish.x < 400) fish.dir = 1;
    if (fish.x > 1252) fish.dir = -1;
    fish.y = LS.clamp(fish.y, LS.WATER_Y + 34, LS.H - 44);
  }
  for (const ripple of state.ripples) {
    ripple.r += (ripple.big ? 62 : 38) * dt;
    ripple.alpha -= dt * 0.55;
  }
  state.ripples = state.ripples.filter((r) => r.alpha > 0);
  for (const drop of state.splashes) {
    drop.x += drop.vx * dt; drop.y += drop.vy * dt;
    drop.vy += 620 * dt; drop.life -= dt;
  }
  state.splashes = state.splashes.filter((d) => d.life > 0);
  for (const fly of state.fireflies) {
    fly.x += Math.sin(state.time * 0.7 + fly.phase) * fly.speed * dt;
    fly.y += Math.cos(state.time * 0.9 + fly.phase * 1.7) * 6 * dt;
  }
  if (state.messageTimer > 0) state.messageTimer -= dt;
};
