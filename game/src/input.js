'use strict';
/* Lantern Shoal — mouse and keyboard, both complete:
   hold/release casts and reels, A/D + W/S slide the lantern,
   B/L open shop and log, M mute, P pause, R restart. */
window.LS = window.LS || {};

LS.PREVENT_KEYS = [' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];

LS.attachInput = function attachInput(canvas, getState, restart) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * LS.W / rect.width,
      y: (event.clientY - rect.top) * LS.H / rect.height,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const state = getState();
    const pos = toGame(event);
    state.mouse.x = pos.x; state.mouse.y = pos.y;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const state = getState();
    const pos = toGame(event);
    state.mouse.x = pos.x; state.mouse.y = pos.y; state.mouse.down = true;
    LS.audio.ensureStarted();
    if (event.button === 2) { LS.reelInEmpty(state); return; }
    LS.pressAction(state, pos, restart);
  });

  window.addEventListener('pointerup', () => {
    const state = getState();
    state.mouse.down = false;
    LS.releaseAction(state);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (event) => {
    const state = getState();
    const key = event.key.toLowerCase();
    if (LS.PREVENT_KEYS.includes(key)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    state.keys[key] = true;
    LS.audio.ensureStarted();
    if (key === ' ') LS.pressAction(state, null, restart);
    else if (key === 'enter') LS.confirmAction(state, restart);
    else if (key === 'b') LS.toggleOverlay(state, 'shop');
    else if (key === 'l') LS.toggleOverlay(state, 'log');
    else if (key === 'escape') {
      if (state.overlay) state.overlay = null;
      else state.paused = !state.paused;
    } else if (key === 'p') state.paused = !state.paused;
    else if (key === 'm') {
      const muted = LS.audio.toggleMute();
      LS.say(state, muted ? 'Sound off.' : 'Sound on.', 1.6);
    } else if (key === 'r') restart();
    else if (key === 'backspace') LS.reelInEmpty(state);
  });

  window.addEventListener('keyup', (event) => {
    const state = getState();
    const key = event.key.toLowerCase();
    state.keys[key] = false;
    if (key === ' ') LS.releaseAction(state);
  });
};

LS.toggleOverlay = function toggleOverlay(state, name) {
  if (state.mode === 'title' || state.mode === 'dayend' || state.mode === 'festival') return;
  state.overlay = state.overlay === name ? null : name;
};

/* One press, whatever the mode: start, cast-charge, strike, reel,
   or click a panel button when a position is given. */
LS.pressAction = function pressAction(state, pos, restart) {
  if (state.paused) { state.paused = false; return; }
  if (pos && LS.inRect(pos.x, pos.y, LS.BUTTONS.shop)) {
    LS.toggleOverlay(state, 'shop'); return;
  }
  if (pos && LS.inRect(pos.x, pos.y, LS.BUTTONS.log)) {
    LS.toggleOverlay(state, 'log'); return;
  }
  if (state.overlay) {
    if (pos) LS.panelClick(state, pos);
    return;
  }
  if (state.mode === 'title') {
    if (!pos || LS.inRect(pos.x, pos.y, LS.BUTTONS.start)) {
      state.mode = 'idle';
      LS.say(state, 'Hold to charge your cast. Move the lantern with A/D.', 4);
    }
    return;
  }
  if (state.mode === 'caught') { LS.confirmAction(state, restart); return; }
  if (state.mode === 'dayend' || state.mode === 'festival') {
    LS.confirmAction(state, restart); return;
  }
  if (state.mode === 'idle') LS.startCharge(state);
  else if (state.mode === 'bite') { LS.strikeHook(state); state.reelHeld = true; }
  else if (state.mode === 'fighting') state.reelHeld = true;
};

LS.releaseAction = function releaseAction(state) {
  if (state.mode === 'charging') LS.releaseCast(state);
  state.reelHeld = false;
};

LS.confirmAction = function confirmAction(state, restart) {
  if (state.mode === 'title') { state.mode = 'idle'; return; }
  if (state.mode === 'caught') {
    state.mode = 'idle';
    LS.checkDayEnd(state);
    return;
  }
  if (state.mode === 'dayend') { LS.startNextDay(state); return; }
  if (state.mode === 'festival') restart();
};

LS.panelClick = function panelClick(state, pos) {
  if (LS.inRect(pos.x, pos.y, LS.BUTTONS.close)) { state.overlay = null; return; }
  if (state.overlay !== 'shop') return;
  if (LS.inRect(pos.x, pos.y, LS.BUTTONS.sell)) { LS.sellCreel(state); return; }
  for (const card of LS.shopCards()) {
    if (LS.inRect(pos.x, pos.y, card)) { LS.buyUpgrade(state, card.id); return; }
  }
};

/* Held keys slide the lantern along its boom, every frame. */
LS.updateLanternKeys = function updateLanternKeys(state, dt) {
  const speed = 260;
  if (state.keys.a || state.keys.arrowleft) state.lantern.x -= speed * dt;
  if (state.keys.d || state.keys.arrowright) state.lantern.x += speed * dt;
  if (state.keys.w || state.keys.arrowup) state.lantern.y -= speed * 0.7 * dt;
  if (state.keys.s || state.keys.arrowdown) state.lantern.y += speed * 0.7 * dt;
  state.lantern.x = LS.clamp(state.lantern.x, 300, 740);
  state.lantern.y = LS.clamp(state.lantern.y, 238, 392);
};
