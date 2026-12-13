'use strict';
/* Lantern Shoal — per-frame fishing updates: the cast arc, the
   waiting bobber, the bite window and the tension fight. */
window.LS = window.LS || {};

LS.SURGE_WARNING_SECONDS = 0.55;

LS.updateFishing = function updateFishing(state, dt) {
  if (state.mode === 'charging') {
    state.power += state.powerDir * 78 * dt;
    if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  }

  if (state.mode === 'casting' && state.bobber) {
    const b = state.bobber;
    b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt;
    if (b.y >= LS.WATER_Y + 6 && b.vy > 0) {
      b.y = LS.WATER_Y + 6; b.landed = true;
      LS.addRipple(state, b.x, LS.WATER_Y + 8, true);
      LS.addSplash(state, b.x, LS.WATER_Y + 2, 10);
      LS.audio.plip(); LS.audio.splash(false);
      LS.planBite(state);
    }
  }

  if (state.mode === 'waiting') {
    state.biteTimer -= dt;
    if (state.rng() < dt * 0.7) {
      LS.addRipple(state, state.bobber.x + LS.randomRange(state.rng, -26, 26),
        LS.WATER_Y + 10, false);
    }
    if (state.biteTimer <= 0) {
      state.mode = 'bite';
      state.biteWindow = 0.95;
      LS.audio.biteAlarm();
      LS.addSplash(state, state.bobber.x, LS.WATER_Y + 2, 14);
      LS.addRipple(state, state.bobber.x, LS.WATER_Y + 8, true);
    }
  }

  if (state.mode === 'bite') {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) {
      state.bobber = null; state.waitFish = null; state.mode = 'idle';
      LS.say(state, 'It slipped the hook... cast again.', 2.6);
      LS.checkDayEnd(state);
    }
  }

  if (state.mode === 'fighting' && state.hooked) LS.updateFight(state, dt);
};

/* The fight: hold to reel (progress up, tension up), release to let
   tension fall. Surges are telegraphed — reeling through one snaps
   the line; letting it go slack lets the fish shake free. */
LS.updateFight = function updateFight(state, dt) {
  const fish = state.hooked;
  const species = LS.speciesById(fish.speciesId);
  const stats = LS.gearStats(state);
  const strength = 0.55 + species.fight;

  fish.surgeIn -= dt;
  if (fish.surgeIn <= LS.SURGE_WARNING_SECONDS && state.surge <= 0) {
    state.surgeWarn = LS.SURGE_WARNING_SECONDS;
  }
  if (fish.surgeIn <= 0) {
    state.surge = LS.randomRange(state.rng, 0.7, 1.15);
    fish.surgeIn = LS.randomRange(state.rng, 1.8, 3.2) / strength;
    LS.addSplash(state, fish.x, LS.WATER_Y + 2, 18);
    LS.audio.splash(false);
  }
  if (state.surge > 0) state.surge -= dt;
  if (state.surgeWarn > 0) state.surgeWarn -= dt;

  if (state.reelHeld) {
    state.tension += (30 + species.fight * 26) * dt;
    const inGreen = state.tension >= stats.greenLo && state.tension <= stats.greenHi;
    state.progress += stats.reelRate * (inGreen ? 1 : 0.45) / strength * dt;
    state.clickTimer -= dt;
    if (state.clickTimer <= 0) { LS.audio.reelClick(); state.clickTimer = 0.09; }
  } else {
    state.tension -= 46 * dt;
    state.progress -= 2.4 * strength * dt;
  }
  if (state.surge > 0) {
    state.tension += 34 * strength * dt;
    state.progress -= 3.2 * strength * dt;
  }
  state.tension = LS.clamp(state.tension, 0, 108);
  state.progress = LS.clamp(state.progress, 0, 100);

  /* the fish is drawn toward the dock as progress grows */
  const startX = state.bobber ? state.bobber.x : 900;
  fish.x = LS.lerp(startX, 486, state.progress / 100) +
    Math.sin(state.time * 7) * 7;
  fish.y = LS.WATER_Y + 30 - Math.sin(state.time * 5.2) * 16 -
    (state.surge > 0 ? 20 : 0);
  if (state.rng() < dt * 6) LS.addRipple(state, fish.x, LS.WATER_Y + 8, false);

  if (state.tension >= 100) {
    state.snapTimer += dt;
    if (state.snapTimer > stats.snapGrace) {
      LS.loseFish(state, 'The line snapped! Ease off in the red.');
      return;
    }
  } else state.snapTimer = Math.max(0, state.snapTimer - dt * 2);

  if (state.tension <= 4 && state.progress > 6) {
    state.slackTimer += dt;
    if (state.slackTimer > 1.1) {
      LS.loseFish(state, 'Too much slack — it shook free.');
      return;
    }
  } else state.slackTimer = Math.max(0, state.slackTimer - dt * 2);

  if (state.progress >= 100) LS.landFish(state);
};

/* Reel the empty line back in while waiting (right-click / Backspace). */
LS.reelInEmpty = function reelInEmpty(state) {
  if (state.mode !== 'waiting' && state.mode !== 'bite') return;
  state.bobber = null; state.waitFish = null; state.mode = 'idle';
  LS.say(state, 'Reeled in. Move the lantern, try another spot.', 2.4);
  LS.checkDayEnd(state);
};
