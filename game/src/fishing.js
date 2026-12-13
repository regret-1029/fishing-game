'use strict';
/* Lantern Shoal — the fishing itself: charge and cast, wait for the
   bite, then the tension fight. Reading the fish (its surges, the
   slack, the red) is the skill; mashing loses fish. */
window.LS = window.LS || {};

LS.startCharge = function startCharge(state) {
  if (state.mode !== 'idle' || state.overlay) return;
  state.mode = 'charging';
  state.power = 0; state.powerDir = 1;
};

/* Release: the bobber arcs out; power picks the depth zone. */
LS.releaseCast = function releaseCast(state) {
  if (state.mode !== 'charging') return;
  const stats = LS.gearStats(state);
  const reach = LS.CAST_MIN_X +
    (LS.CAST_MAX_X - LS.CAST_MIN_X + stats.castBonus) * (state.power / 100);
  const targetX = Math.min(1210, reach);
  const from = LS.ROD_TIP;
  const flight = 0.85;
  state.bobber = {
    x: from.x, y: from.y,
    vx: (targetX - from.x) / flight,
    vy: (LS.WATER_Y + 6 - from.y) / flight - 0.5 * 900 * flight,
    landed: false, targetX,
  };
  state.mode = 'casting';
  state.casts++;
  state.baitOnHook = state.bait > 0;
  if (state.baitOnHook) state.bait--;
  state.minutes += LS.CAST_MINUTES;
  LS.audio.castWhoosh();
};

/* The bobber is down: decide who is coming and how long it takes.
   Lantern glow on the bobber, the hour, the zone and bait all count. */
LS.planBite = function planBite(state) {
  const zone = LS.zoneAt(state.bobber.x);
  const darkness = LS.darknessAt(state.minutes);
  const glow = LS.glowAt(state, state.bobber.x);
  const rolled = LS.rollCatch(state.rng, zone.id, darkness, glow, state.baitOnHook);
  state.waitFish = rolled;
  const species = LS.speciesById(rolled.speciesId);
  let wait = LS.randomRange(state.rng, 2.2, 6.5);
  wait *= 1 - glow * 0.35 * Math.max(0, species.lure);
  if (state.baitOnHook) wait *= 0.55;
  state.biteTimer = Math.max(0.9, wait);
  state.mode = 'waiting';
};

/* Press during the bite window to set the hook. */
LS.strikeHook = function strikeHook(state) {
  if (state.mode !== 'bite') return false;
  const species = LS.speciesById(state.waitFish.speciesId);
  state.hooked = {
    speciesId: species.id, kg: state.waitFish.kg, value: state.waitFish.value,
    x: state.bobber.x, y: LS.WATER_Y + 26,
    surgeIn: LS.randomRange(state.rng, 1.4, 2.6),
  };
  state.mode = 'fighting';
  state.tension = 42; state.progress = 4;
  state.snapTimer = 0; state.slackTimer = 0;
  state.surge = 0; state.surgeWarn = 0;
  LS.addSplash(state, state.hooked.x, LS.WATER_Y + 4, 26);
  LS.addRipple(state, state.hooked.x, LS.WATER_Y + 8, true);
  LS.audio.splash(true);
  LS.say(state, 'Hooked! Hold to reel, ease off on the surge!', 3.2);
  return true;
};

LS.loseFish = function loseFish(state, reason) {
  state.escaped++;
  state.hooked = null; state.bobber = null; state.waitFish = null;
  state.mode = 'idle'; state.reelHeld = false;
  LS.audio.lineSnap();
  LS.say(state, reason, 3.4);
  LS.checkDayEnd(state);
};

/* Landed: count it, log it, show the catch card. */
LS.landFish = function landFish(state) {
  const caught = {
    speciesId: state.hooked.speciesId, kg: state.hooked.kg,
    value: state.hooked.value, day: state.day,
    at: LS.clockText(state.minutes),
    zone: LS.zoneAt(state.hooked.x).name,
  };
  state.creel.push(caught);
  state.log.push(caught);
  state.collection[caught.speciesId] = (state.collection[caught.speciesId] || 0) + 1;
  state.caught++;
  state.lastCatch = caught;
  state.hooked = null; state.bobber = null; state.waitFish = null;
  state.mode = 'caught'; state.reelHeld = false;
  const species = LS.speciesById(caught.speciesId);
  LS.audio.splash(true);
  LS.audio.catchJingle(species.rarity === 'Rare' || species.rarity === 'Legendary');
  LS.addSplash(state, 470, LS.WATER_Y + 2, 30, '#ffe9b8');
};
