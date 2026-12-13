'use strict';
/* Lantern Shoal — interface painting: HUD, power and tension bars,
   title, catch card, shop and log panels, day and festival endings.
   Panels are warm parchment over the teal night so they read small. */
window.LS = window.LS || {};

LS.PANEL = 'rgba(24,30,52,0.92)';
LS.PARCHMENT = '#f6ead2';
LS.INK = '#2b2418';
LS.GOLD = '#ffd166';

LS.panel = function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  LS.roundRect(ctx, x + 5, y + 7, w, h, 18); ctx.fill();
  ctx.fillStyle = fill || LS.PANEL;
  LS.roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.55)'; ctx.lineWidth = 2;
  LS.roundRect(ctx, x, y, w, h, 18); ctx.stroke();
};

LS.button = function button(ctx, rect, label, active) {
  ctx.fillStyle = active ? '#e08a3c' : 'rgba(24,30,52,0.88)';
  LS.roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.8)'; ctx.lineWidth = 2;
  LS.roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.stroke();
  ctx.fillStyle = active ? '#fff7e6' : LS.GOLD;
  ctx.font = '800 19px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
};

LS.drawUI = function drawUI(ctx, state) {
  LS.drawHUD(ctx, state);
  if (state.mode === 'charging') LS.drawPowerBar(ctx, state);
  if (state.mode === 'fighting') LS.drawTensionBar(ctx, state);
  if (state.mode === 'waiting' || state.mode === 'bite') LS.drawWaitHint(ctx, state);
  if (state.messageTimer > 0 && state.mode !== 'title') LS.drawMessage(ctx, state);
  if (state.coverTitle) LS.drawCoverBanner(ctx, state);
  if (state.mode === 'title') LS.drawTitle(ctx, state);
  if (state.mode === 'caught' && !state.overlay) LS.drawCatchCard(ctx, state);
  if (state.overlay === 'shop') LS.drawShop(ctx, state);
  if (state.overlay === 'log') LS.drawLog(ctx, state);
  if (state.mode === 'dayend') LS.drawDayEnd(ctx, state);
  if (state.mode === 'festival') LS.drawFestivalEnd(ctx, state);
  if (state.paused) LS.drawPaused(ctx);
};

LS.drawHUD = function drawHUD(ctx, state) {
  ctx.fillStyle = 'rgba(14,20,40,0.78)';
  LS.roundRect(ctx, 16, 14, 648, 58, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.4)'; ctx.lineWidth = 1.6;
  LS.roundRect(ctx, 16, 14, 648, 58, 14); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3d6';
  ctx.font = '800 24px Georgia, serif';
  ctx.fillText('Day ' + state.day + ' / ' + LS.FESTIVAL_DAYS, 34, 52);
  ctx.fillStyle = LS.GOLD;
  ctx.fillText(LS.clockText(state.minutes), 196, 52);
  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = '#cfe3ea';
  ctx.fillText(LS.phaseName(state.minutes), 34, 30);
  /* coins, creel, bait, catches */
  ctx.font = '800 22px Georgia, serif';
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(356, 43, 11, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#8a5a12'; ctx.font = '900 14px Georgia, serif';
  ctx.textAlign = 'center'; ctx.fillText('c', 356, 48);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff3d6';
  ctx.font = '800 22px Georgia, serif';
  ctx.fillText(String(state.coins), 374, 52);
  ctx.font = '700 18px Georgia, serif'; ctx.fillStyle = '#cfe3ea';
  ctx.fillText('Creel ' + state.creel.length + ' fish · ' +
    LS.creelValue(state) + 'c', 440, 52);
  ctx.fillText('Bait ' + state.bait, 440, 30);
  ctx.fillText('Caught ' + state.caught, 540, 30);
  /* festival goal progress */
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  LS.roundRect(ctx, 16, 80, 648, 20, 9); ctx.fill();
  const goalT = LS.clamp(state.coins / LS.GOLDEN_LANTERN_PRICE, 0, 1);
  ctx.fillStyle = '#f2a541';
  if (goalT > 0) { LS.roundRect(ctx, 16, 80, Math.max(20, 648 * goalT), 20, 9); ctx.fill(); }
  ctx.fillStyle = '#fff7e6'; ctx.font = '700 14px Georgia, serif';
  ctx.fillText('Golden Lantern fund: ' + state.coins + ' / ' +
    LS.GOLDEN_LANTERN_PRICE + ' coins by the end of day 3', 28, 95);
  LS.button(ctx, LS.BUTTONS.shop, 'SHOP', state.overlay === 'shop');
  LS.button(ctx, LS.BUTTONS.log, 'LOG', state.overlay === 'log');
  /* controls footer */
  ctx.fillStyle = 'rgba(10,18,36,0.66)';
  ctx.fillRect(0, LS.H - 34, LS.W, 34);
  ctx.fillStyle = '#d7e6ec'; ctx.font = '600 15.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Hold mouse / Space: charge + cast, then hold to reel   ·   ' +
    'A/D + W/S: move lantern   ·   B: shop   L: log   M: mute   P: pause   R: restart',
    LS.W / 2, LS.H - 12);
};

LS.drawMessage = function drawMessage(ctx, state) {
  ctx.font = '700 21px Georgia, serif';
  const w = ctx.measureText(state.message).width + 44;
  ctx.fillStyle = 'rgba(14,20,40,0.85)';
  LS.roundRect(ctx, (LS.W - w) / 2, 112, w, 42, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 1.6;
  LS.roundRect(ctx, (LS.W - w) / 2, 112, w, 42, 12); ctx.stroke();
  ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'center';
  ctx.fillText(state.message, LS.W / 2, 140);
};

LS.drawPowerBar = function drawPowerBar(ctx, state) {
  const x = 390, y = 700, w = 500, h = 34;
  LS.panel(ctx, x - 18, y - 46, w + 36, 96);
  ctx.fillStyle = '#fff3d6'; ctx.font = '800 19px Georgia, serif';
  ctx.textAlign = 'center';
  const zone = LS.zoneAt(LS.CAST_MIN_X +
    (LS.CAST_MAX_X - LS.CAST_MIN_X) * state.power / 100);
  ctx.fillText('CAST POWER — landing in the ' + zone.name, LS.W / 2, y - 18);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57b8a2'); grad.addColorStop(0.55, '#ffd166');
  grad.addColorStop(1, '#e2572b');
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  LS.roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = grad;
  LS.roundRect(ctx, x, y, Math.max(14, w * state.power / 100), h, 10); ctx.fill();
  ctx.fillStyle = '#2b2418'; ctx.font = '900 19px Georgia, serif';
  ctx.fillText(Math.round(state.power) + '%', LS.W / 2, y + 24);
};

LS.drawTensionBar = function drawTensionBar(ctx, state) {
  const stats = LS.gearStats(state);
  const x = 340, y = 692, w = 600, h = 36;
  LS.panel(ctx, x - 20, y - 54, w + 40, 122);
  ctx.fillStyle = '#fff3d6'; ctx.font = '800 20px Georgia, serif';
  ctx.textAlign = 'center';
  const hint = state.surge > 0 ? 'SURGE — let go!'
    : state.tension > stats.greenHi ? 'Too tight — ease off!'
    : state.tension < stats.greenLo ? 'Too slack — reel!'
    : 'Perfect tension — keep reeling!';
  ctx.fillText('LINE TENSION · ' + hint, LS.W / 2, y - 26);
  /* track with red / green / red zones */
  ctx.fillStyle = '#c7433a';
  LS.roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = '#e8b84b';
  ctx.fillRect(x + w * 0.08, y, w * (stats.greenLo / 100 - 0.08), h);
  ctx.fillRect(x + w * stats.greenHi / 100, y, w * (0.94 - stats.greenHi / 100), h);
  ctx.fillStyle = '#4fae62';
  ctx.fillRect(x + w * stats.greenLo / 100, y,
    w * (stats.greenHi - stats.greenLo) / 100, h);
  /* needle */
  const nx = x + w * LS.clamp(state.tension, 0, 100) / 100;
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#2b2418'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 10, y - 24); ctx.lineTo(nx + 10, y - 24);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(nx - 2.5, y - 4, 5, h + 8);
  /* progress to the dock */
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  LS.roundRect(ctx, x, y + h + 10, w, 14, 7); ctx.fill();
  ctx.fillStyle = '#57c7d4';
  LS.roundRect(ctx, x, y + h + 10, Math.max(12, w * state.progress / 100), 14, 7);
  ctx.fill();
  ctx.fillStyle = '#dff3f2'; ctx.font = '700 14px Georgia, serif';
  ctx.fillText('fish to the dock: ' + Math.round(state.progress) + '%',
    LS.W / 2, y + h + 22);
};

LS.drawWaitHint = function drawWaitHint(ctx, state) {
  const text = state.mode === 'bite'
    ? 'BITE! Press mouse / Space NOW!'
    : 'Waiting... move the lantern with A/D — light draws rare fish';
  ctx.font = '800 22px Georgia, serif';
  const w = ctx.measureText(text).width + 48;
  ctx.fillStyle = state.mode === 'bite' ? 'rgba(160,60,20,0.92)' : 'rgba(14,20,40,0.85)';
  LS.roundRect(ctx, (LS.W - w) / 2, 664, w, 48, 13); ctx.fill();
  ctx.strokeStyle = LS.GOLD; ctx.lineWidth = 2;
  LS.roundRect(ctx, (LS.W - w) / 2, 664, w, 48, 13); ctx.stroke();
  ctx.fillStyle = '#fff7e6'; ctx.textAlign = 'center';
  ctx.fillText(text, LS.W / 2, 696);
};

LS.drawTitle = function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,36,0.34)';
  ctx.fillRect(0, 0, LS.W, LS.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.font = '900 96px Georgia, serif';
  ctx.fillText('LANTERN SHOAL', LS.W / 2 + 4, 164);
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('LANTERN SHOAL', LS.W / 2, 160);
  ctx.font = 'italic 700 27px Georgia, serif';
  ctx.fillStyle = LS.GOLD;
  ctx.fillText('Three evenings. One river. Fish that follow the light.', LS.W / 2, 206);
  LS.panel(ctx, 340, 232, 600, 252, 'rgba(246,234,210,0.96)');
  ctx.fillStyle = LS.INK; ctx.font = '700 21px Georgia, serif';
  const lines = [
    'Hold mouse / Space to charge, release to cast.',
    'Depth matters: shallows, reed bed, deep channel.',
    'Move the lantern (A/D, W/S) — its glow lures',
    'koi and ember carp, but spooks the pike.',
    'Strike on the bite, then hold to reel and keep',
    'the tension needle in the green through surges.',
    'Sell each creel, upgrade your gear, and bank',
    LS.GOLDEN_LANTERN_PRICE + ' coins for the Golden Lantern by day 3.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, LS.W / 2, 274 + i * 27));
  LS.button(ctx, LS.BUTTONS.start, 'START FISHING', true);
  ctx.fillStyle = '#d7e6ec'; ctx.font = '600 16px Georgia, serif';
  ctx.fillText('12 species to collect · rare fish bite at full dark, inside the lantern glow',
    LS.W / 2, 700);
};

/* Cover banner: the title over the live scene, nothing hidden. */
LS.drawCoverBanner = function drawCoverBanner(ctx, state) {
  ctx.textAlign = 'center';
  ctx.font = '900 84px Georgia, serif';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText('LANTERN SHOAL', LS.W / 2 + 4, 172);
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('LANTERN SHOAL', LS.W / 2, 168);
  ctx.font = 'italic 700 26px Georgia, serif';
  ctx.fillStyle = LS.GOLD;
  ctx.fillText('Three evenings. One river. Fish that follow the light.',
    LS.W / 2, 208);
  const hint = 'Cast into the lantern glow — koi and ember carp bite at full dark';
  ctx.font = '700 19px Georgia, serif';
  const w = ctx.measureText(hint).width + 44;
  ctx.fillStyle = 'rgba(14,20,40,0.85)';
  LS.roundRect(ctx, (LS.W - w) / 2, 688, w, 44, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.6)'; ctx.lineWidth = 1.8;
  LS.roundRect(ctx, (LS.W - w) / 2, 688, w, 44, 12); ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(hint, LS.W / 2, 717);
};

LS.drawCatchCard = function drawCatchCard(ctx, state) {
  const caught = state.lastCatch;
  const species = LS.speciesById(caught.speciesId);
  ctx.fillStyle = 'rgba(8,14,30,0.45)';
  ctx.fillRect(0, 0, LS.W, LS.H);
  LS.panel(ctx, 340, 118, 600, 552, 'rgba(246,234,210,0.98)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#a8641e'; ctx.font = '800 20px Georgia, serif';
  ctx.fillText('CAUGHT!  ·  fish #' + state.caught + ' counted', LS.W / 2, 152);
  /* the fish, big but inside its card */
  ctx.fillStyle = 'rgba(46,128,134,0.18)';
  ctx.beginPath(); ctx.ellipse(LS.W / 2, 300, 200, 82, 0, 0, 6.29); ctx.fill();
  LS.drawFish(ctx, species, LS.W / 2, 300, 236 * Math.min(1.15, species.len), 1,
    { glow: species.pattern === 'glow' });
  ctx.fillStyle = LS.INK; ctx.font = '900 44px Georgia, serif';
  ctx.fillText(species.name, LS.W / 2, 436);
  ctx.font = '700 21px Georgia, serif'; ctx.fillStyle = '#6b5636';
  ctx.fillText(species.rarity + ' · ' + caught.zone + ' · ' + caught.at, LS.W / 2, 468);
  ctx.font = '900 30px Georgia, serif'; ctx.fillStyle = LS.INK;
  ctx.fillText(caught.kg.toFixed(2) + ' kg   ·   worth ' + caught.value + ' coins',
    LS.W / 2, 514);
  const kinds = Object.keys(state.collection).length;
  ctx.font = '700 19px Georgia, serif'; ctx.fillStyle = '#6b5636';
  ctx.fillText('Creel: ' + state.creel.length + ' fish worth ' + LS.creelValue(state) +
    'c · Species found ' + kinds + ' / 12', LS.W / 2, 548);
  /* today's log, right on the card: what the day is worth so far */
  const today = state.log.filter((c) => c.day === state.day);
  ctx.fillStyle = '#a8641e'; ctx.font = '800 17px Georgia, serif';
  ctx.fillText('TODAY\'S LOG — ' + today.length + ' fish · ' +
    LS.dayValue(state, state.day) + ' coins', LS.W / 2, 578);
  ctx.font = '600 15.5px Georgia, serif'; ctx.fillStyle = '#4c3f28';
  today.slice(-6).forEach((c, i) => {
    const colX = i < 3 ? 500 : 780;
    const rowY = 602 + (i % 3) * 21;
    ctx.fillText(LS.speciesById(c.speciesId).name + ' ' +
      c.kg.toFixed(2) + 'kg · ' + c.value + 'c', colX, rowY);
  });
  LS.button(ctx, LS.BUTTONS.keep, 'KEEP  (Enter)', true);
};
