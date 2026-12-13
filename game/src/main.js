'use strict';
/* Lantern Shoal — boot and the frame loop. Fixed-step updates keep
   the fight fair at any refresh rate; rendering is one canvas. */
window.LS = window.LS || {};

LS.FRAME_STEP = 1 / 60;

LS.boot = function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let state = LS.newGame(20261213);
  const shot = LS.shotFromUrl();
  if (shot) LS.applyShot(state, shot);

  const restart = () => { state = LS.newGame(20261213 + state.casts + state.caught); };
  LS.attachInput(canvas, () => state, restart);
  /* exposed for play-testing and screenshot staging */
  window.LanternShoal = { get state() { return state; }, restart };

  let last = performance.now();
  let accumulator = 0;
  const STEP = LS.FRAME_STEP;

  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (state.frozen) dt = 0;
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      if (!state.paused && !state.frozen) {
        state.time += STEP;
        LS.updateLanternKeys(state, STEP);
        if (!state.overlay) LS.updateFishing(state, STEP);
        LS.updateAmbient(state, STEP);
      }
    }
    LS.drawScene(ctx, state);
    LS.drawUI(ctx, state);
  }
  requestAnimationFrame(frame);
};

LS.boot();
