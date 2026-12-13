'use strict';
/* Lantern Shoal — staged screenshot scenes (?shot=1..4).
   Each one puts the real game into a real state — a cast in flight,
   a fish on the line, a counted catch, the night shop — and freezes
   time so the render is exact. No overlays are faked. */
window.LS = window.LS || {};

LS.stageCatch = function stageCatch(state, speciesId, kg, at, zone) {
  const species = LS.speciesById(speciesId);
  const caught = {
    speciesId, kg, at, zone, day: state.day,
    value: Math.max(2, Math.round(kg * species.coinsPerKg)),
  };
  state.creel.push(caught);
  state.log.push(caught);
  state.collection[speciesId] = (state.collection[speciesId] || 0) + 1;
  state.caught++;
  return caught;
};

LS.applyShot = function applyShot(state, shot) {
  state.frozen = true;
  state.time = 12.4;
  if (shot === 1) {
    /* Cover: title banner over a cast arcing across dusk water. */
    state.mode = 'casting';
    state.coverTitle = true;
    state.day = 1; state.minutes = 18 * 60 + 24;
    state.coins = 145; state.bait = 4;
    state.lantern = { x: 620, y: 292 };
    LS.stageCatch(state, 'perch', 0.86, '17:52', 'Reed Bed');
    LS.stageCatch(state, 'dace', 0.44, '18:08', 'Shallows');
    state.bobber = { x: 918, y: 252, vx: 0, vy: 0, landed: false, targetX: 1040 };
    state.message = ''; state.messageTimer = 0;
  } else if (shot === 2) {
    /* Hooked: a copper trout mid-fight, tension in the green. */
    state.mode = 'fighting';
    state.day = 1; state.minutes = 19 * 60 + 42;
    state.coins = 132; state.bait = 2;
    state.lantern = { x: 660, y: 306 };
    LS.stageCatch(state, 'perch', 0.92, '18:20', 'Reed Bed');
    LS.stageCatch(state, 'dace', 0.51, '18:44', 'Shallows');
    LS.stageCatch(state, 'bream', 1.74, '19:12', 'Deep Channel');
    state.bobber = { x: 972, y: LS.WATER_Y + 6, landed: true, targetX: 972 };
    state.hooked = { speciesId: 'trout', kg: 2.14, value: 133,
      x: 812, y: LS.WATER_Y + 22, surgeIn: 2 };
    state.tension = 56; state.progress = 62;
    state.reelHeld = true;
    LS.addSplash(state, 812, LS.WATER_Y + 2, 30);
    LS.addRipple(state, 812, LS.WATER_Y + 10, true);
    LS.addRipple(state, 760, LS.WATER_Y + 16, false);
    LS.say(state, 'Hooked! Hold to reel, ease off on the surge!', 99);
  } else if (shot === 3) {
    /* Catch card: the counted fish, the creel and the day so far. */
    state.mode = 'caught';
    state.day = 2; state.minutes = 20 * 60 + 8;
    state.coins = 238; state.bait = 3;
    state.gear = { rod: 1, lantern: 1, line: 1 };
    state.lantern = { x: 700, y: 318 };
    LS.stageCatch(state, 'dace', 0.58, '16:40', 'Shallows');
    LS.stageCatch(state, 'perch', 1.12, '17:18', 'Reed Bed');
    LS.stageCatch(state, 'trout', 1.86, '18:02', 'Deep Channel');
    LS.stageCatch(state, 'pike', 2.64, '18:47', 'Reed Bed');
    LS.stageCatch(state, 'koi', 2.21, '19:31', 'Reed Bed');
    state.lastCatch = LS.stageCatch(state, 'ember', 2.84, '20:08', 'Reed Bed');
    LS.addSplash(state, 470, LS.WATER_Y + 2, 24, '#ffe9b8');
  } else if (shot === 4) {
    /* Night shop: full dark, upgraded gear, an ember carp to sell. */
    state.mode = 'idle';
    state.overlay = 'shop';
    state.day = 2; state.minutes = 21 * 60 + 36;
    state.coins = 486; state.bait = 6;
    state.gear = { rod: 1, lantern: 2, line: 1 };
    state.lantern = { x: 706, y: 330 };
    LS.stageCatch(state, 'perch', 1.05, '17:02', 'Reed Bed');
    LS.stageCatch(state, 'catfish', 3.42, '18:58', 'Deep Channel');
    LS.stageCatch(state, 'eel', 1.67, '20:44', 'Deep Channel');
    LS.stageCatch(state, 'ember', 3.18, '21:20', 'Reed Bed');
    state.caught = 11;
    state.collection = { minnow: 2, dace: 2, perch: 2, trout: 1, pike: 1,
      catfish: 1, koi: 1, eel: 1, ember: 1 };
  }
  return state;
};

LS.shotFromUrl = function shotFromUrl() {
  const match = /[?&]shot=([1-4])/.exec(window.location.search);
  return match ? Number(match[1]) : 0;
};
