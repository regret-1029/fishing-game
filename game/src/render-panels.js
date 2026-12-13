'use strict';
/* Lantern Shoal — shop and log panels, plus the day-settlement and
   festival-ending cards. The log is the day's worth at a glance. */
window.LS = window.LS || {};

LS.drawShop = function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(8,14,30,0.55)';
  ctx.fillRect(0, 0, LS.W, LS.H);
  LS.panel(ctx, 140, 108, 1000, 608);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3d6'; ctx.font = '900 40px Georgia, serif';
  ctx.fillText('Dock Shop', 176, 168);
  ctx.font = '700 20px Georgia, serif'; ctx.fillStyle = LS.GOLD;
  ctx.fillText('Coins ' + state.coins + '   ·   Creel ' + state.creel.length +
    ' fish worth ' + LS.creelValue(state) + 'c   ·   Bait ' + state.bait, 176, 202);
  ctx.fillStyle = '#cfe3ea'; ctx.font = '600 17px Georgia, serif';
  ctx.fillText('Sell the creel, then upgrade. Better gear = rarer, heavier fish.',
    176, 230);
  if (state.creel.length > 0) {
    const best = state.creel.reduce((a, c) => (c.value > a.value ? c : a));
    const bestSpecies = LS.speciesById(best.speciesId);
    LS.drawFish(ctx, bestSpecies, 872, 168, 88 * bestSpecies.len, 1,
      { glow: bestSpecies.pattern === 'glow' });
    ctx.textAlign = 'center';
    ctx.fillStyle = LS.GOLD; ctx.font = '800 17px Georgia, serif';
    ctx.fillText('best in creel: ' + bestSpecies.name + ' ' +
      best.kg.toFixed(2) + ' kg · ' + best.value + 'c', 872, 238);
    ctx.textAlign = 'left';
  }
  LS.button(ctx, LS.BUTTONS.close, 'X', false);
  const cards = LS.shopCards();
  LS.UPGRADES.forEach((upgrade, i) => {
    const card = cards[i];
    const tier = state.gear[upgrade.id];
    LS.panel(ctx, card.x, card.y, card.w, card.h, 'rgba(246,234,210,0.98)');
    ctx.textAlign = 'center';
    LS.drawUpgradeIcon(ctx, upgrade.icon, card.x + card.w / 2, card.y + 82, tier);
    ctx.fillStyle = LS.INK; ctx.font = '900 23px Georgia, serif';
    ctx.fillText(upgrade.tiers[tier], card.x + card.w / 2, card.y + 166);
    ctx.font = '700 15px Georgia, serif'; ctx.fillStyle = '#6b5636';
    ctx.fillText(upgrade.name + ' · tier ' + tier + ' / 3', card.x + card.w / 2, card.y + 192);
    /* tier pips */
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < tier ? '#e08a3c' : 'rgba(90,70,40,0.25)';
      ctx.beginPath();
      ctx.arc(card.x + card.w / 2 - 26 + p * 26, card.y + 218, 8, 0, 6.29);
      ctx.fill();
    }
    ctx.font = '600 15.5px Georgia, serif'; ctx.fillStyle = '#4c3f28';
    LS.wrapText(ctx, upgrade.blurb, card.x + card.w / 2, card.y + 242, card.w - 28, 20);
    ctx.font = '900 20px Georgia, serif';
    if (tier >= 3) {
      ctx.fillStyle = '#4fae62';
      ctx.fillText('MAX TIER', card.x + card.w / 2, card.y + 294);
    } else {
      const price = upgrade.prices[tier];
      ctx.fillStyle = state.coins >= price ? '#a8641e' : '#b03a30';
      ctx.fillText('Upgrade: ' + price + 'c', card.x + card.w / 2, card.y + 294);
    }
  });
  /* bait card */
  const bait = cards[3];
  LS.panel(ctx, bait.x, bait.y, bait.w, bait.h, 'rgba(246,234,210,0.98)');
  ctx.textAlign = 'center';
  LS.drawUpgradeIcon(ctx, 'bait', bait.x + bait.w / 2, bait.y + 82, 1);
  ctx.fillStyle = LS.INK; ctx.font = '900 23px Georgia, serif';
  ctx.fillText('Glow-Worm Bait', bait.x + bait.w / 2, bait.y + 166);
  ctx.font = '700 15px Georgia, serif'; ctx.fillStyle = '#6b5636';
  ctx.fillText('You hold ' + state.bait, bait.x + bait.w / 2, bait.y + 192);
  ctx.font = '600 15.5px Georgia, serif'; ctx.fillStyle = '#4c3f28';
  LS.wrapText(ctx, 'Faster bites; rare fish come looking.',
    bait.x + bait.w / 2, bait.y + 238, bait.w - 28, 20);
  ctx.font = '900 20px Georgia, serif';
  ctx.fillStyle = state.coins >= LS.BAIT_PRICE ? '#a8641e' : '#b03a30';
  ctx.fillText('Buy ' + LS.BAIT_PACK + ': ' + LS.BAIT_PRICE + 'c',
    bait.x + bait.w / 2, bait.y + 294);
  /* sell + hint */
  const sellLabel = 'SELL CREEL  (+' + LS.creelValue(state) + 'c)';
  LS.button(ctx, LS.BUTTONS.sell, sellLabel, LS.creelValue(state) > 0);
  ctx.fillStyle = '#cfe3ea'; ctx.font = '600 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Click a card to buy · B or X to close', 176, 672);
};

LS.drawUpgradeIcon = function drawUpgradeIcon(ctx, icon, x, y, tier) {
  ctx.save(); ctx.translate(x, y);
  if (icon === 'rod') {
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-52, 34);
    ctx.quadraticCurveTo(6, -6, 56, -40); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,110,120,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(56, -40); ctx.lineTo(56, 6); ctx.stroke();
    ctx.fillStyle = '#d64541';
    ctx.beginPath(); ctx.arc(56, 12, 7, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#8a623e';
    ctx.beginPath(); ctx.arc(-34, 20, 11, 0, 6.29); ctx.fill();
  } else if (icon === 'lantern') {
    const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 58);
    halo.addColorStop(0, 'rgba(255,205,110,0.85)');
    halo.addColorStop(1, 'rgba(255,180,90,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, 58, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffc46b';
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 34, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(180,90,30,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 34, 0, 0, 6.29); ctx.stroke();
    ctx.fillStyle = '#8a4a22';
    ctx.fillRect(-12, -42, 24, 8); ctx.fillRect(-12, 34, 24, 8);
  } else if (icon === 'line') {
    ctx.strokeStyle = '#7d8a96'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = '#aeb9c2'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 19, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = '#e8e2d4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(26, -18);
    ctx.quadraticCurveTo(56, -34, 62, -6); ctx.stroke();
    ctx.fillStyle = '#d64541';
    ctx.beginPath(); ctx.arc(62, 0, 6, 0, 6.29); ctx.fill();
  } else {
    ctx.fillStyle = '#5c4632';
    ctx.beginPath();
    ctx.moveTo(-34, -18); ctx.lineTo(34, -18); ctx.lineTo(26, 34); ctx.lineTo(-26, 34);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = 'rgba(190,255,170,0.95)';
      ctx.shadowColor = '#a8ff9e'; ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(-20 + (i * 13) % 42, -24 - (i % 3) * 7, 5, 0, 6.29);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }
  ctx.restore();
};

LS.wrapText = function wrapText(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, cx, yy); line = word; yy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, cx, yy);
};

/* The catch log: every fish counted, with weights and the day total. */
LS.drawLog = function drawLog(ctx, state) {
  ctx.fillStyle = 'rgba(8,14,30,0.55)';
  ctx.fillRect(0, 0, LS.W, LS.H);
  LS.panel(ctx, 240, 108, 800, 608);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3d6'; ctx.font = '900 38px Georgia, serif';
  ctx.fillText('Catch Log — Day ' + state.day, 280, 144);
  LS.button(ctx, LS.BUTTONS.close, 'X', false);
  const today = state.log.filter((c) => c.day === state.day);
  ctx.font = '700 19px Georgia, serif'; ctx.fillStyle = LS.GOLD;
  ctx.fillText(today.length + ' fish counted today · worth ' +
    LS.dayValue(state, state.day) + ' coins · creel holds ' +
    LS.creelValue(state) + 'c unsold', 280, 180);
  if (today.length === 0) {
    ctx.fillStyle = '#cfe3ea'; ctx.font = 'italic 600 21px Georgia, serif';
    ctx.fillText('Nothing yet. The river is waiting for your first cast.', 280, 240);
  }
  const rows = today.slice(-8);
  rows.forEach((caught, i) => {
    const species = LS.speciesById(caught.speciesId);
    const y = 224 + i * 48;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)';
    LS.roundRect(ctx, 272, y - 34, 736, 46, 10); ctx.fill();
    LS.drawFish(ctx, species, 330, y - 11, 74 * species.len, 1, {});
    ctx.fillStyle = '#fff3d6'; ctx.font = '800 20px Georgia, serif';
    ctx.fillText(species.name, 392, y - 10);
    ctx.font = '600 15px Georgia, serif'; ctx.fillStyle = '#cfe3ea';
    ctx.fillText(species.rarity + ' · ' + caught.zone + ' · ' + caught.at, 392, y + 9);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff3d6'; ctx.font = '800 21px Georgia, serif';
    ctx.fillText(caught.kg.toFixed(2) + ' kg', 880, y - 4);
    ctx.fillStyle = LS.GOLD;
    ctx.fillText(caught.value + 'c', 986, y - 4);
    ctx.textAlign = 'left';
  });
  /* collection strip: which of the twelve have been found */
  const kinds = Object.keys(state.collection).length;
  ctx.fillStyle = '#fff3d6'; ctx.font = '800 19px Georgia, serif';
  ctx.fillText('Species collection ' + kinds + ' / 12', 280, 622);
  LS.SPECIES.forEach((species, i) => {
    const x = 312 + i * 62, y = 664;
    const found = state.collection[species.id] > 0;
    ctx.globalAlpha = found ? 1 : 0.28;
    LS.drawFish(ctx, species, x, y, 52 * species.len, 1,
      found ? {} : { silhouette: '#9fb4c0' });
    ctx.globalAlpha = 1;
  });
};

LS.drawDayEnd = function drawDayEnd(ctx, state) {
  const s = state.daySummary;
  ctx.fillStyle = 'rgba(8,14,30,0.5)';
  ctx.fillRect(0, 0, LS.W, LS.H);
  LS.panel(ctx, 340, 170, 600, 420, 'rgba(246,234,210,0.98)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#a8641e'; ctx.font = '800 20px Georgia, serif';
  ctx.fillText('THE LANTERNS DIM · 22:00', LS.W / 2, 224);
  ctx.fillStyle = LS.INK; ctx.font = '900 46px Georgia, serif';
  ctx.fillText('Day ' + s.day + ' settled', LS.W / 2, 276);
  ctx.font = '700 24px Georgia, serif'; ctx.fillStyle = '#4c3f28';
  ctx.fillText(s.fish + ' fish · ' + s.kg.toFixed(1) + ' kg · worth ' + s.value + ' coins',
    LS.W / 2, 330);
  ctx.fillText('Creel sold for ' + s.soldNow + 'c · purse now ' + state.coins + 'c',
    LS.W / 2, 372);
  ctx.fillText('Golden Lantern: ' + state.coins + ' / ' + LS.GOLDEN_LANTERN_PRICE +
    ' coins', LS.W / 2, 414);
  const left = LS.FESTIVAL_DAYS - state.day;
  ctx.font = 'italic 600 20px Georgia, serif'; ctx.fillStyle = '#6b5636';
  ctx.fillText(left === 1 ? 'One evening left. Fish the dark water.'
    : left + ' evenings left. Rare fish bite after blue hour.',
    LS.W / 2, 462);
  ctx.fillText('Tip: open the shop before your first cast tomorrow.', LS.W / 2, 494);
  LS.button(ctx, LS.BUTTONS.nextDay, 'START DAY ' + (state.day + 1), true);
};

LS.drawFestivalEnd = function drawFestivalEnd(ctx, state) {
  ctx.fillStyle = 'rgba(8,14,30,0.5)';
  ctx.fillRect(0, 0, LS.W, LS.H);
  LS.panel(ctx, 320, 140, 640, 460, 'rgba(246,234,210,0.98)');
  ctx.textAlign = 'center';
  LS.drawUpgradeIcon(ctx, 'lantern', LS.W / 2, 232, 3);
  ctx.fillStyle = LS.INK; ctx.font = '900 44px Georgia, serif';
  ctx.fillText(state.won ? 'The Golden Lantern is yours!'
    : 'The festival ends...', LS.W / 2, 330);
  ctx.font = '700 23px Georgia, serif'; ctx.fillStyle = '#4c3f28';
  const kinds = Object.keys(state.collection).length;
  ctx.fillText(state.caught + ' fish caught · ' + kinds + ' of 12 species · ' +
    state.escaped + ' escaped', LS.W / 2, 380);
  ctx.fillText('Purse ' + state.coins + 'c · earned ' + state.totalEarned +
    'c over three evenings', LS.W / 2, 420);
  ctx.font = 'italic 600 20px Georgia, serif'; ctx.fillStyle = '#6b5636';
  ctx.fillText(state.won
    ? 'It hangs over the shoal now, and the ember carp circle it.'
    : 'You needed ' + LS.GOLDEN_LANTERN_PRICE + 'c. The ember carp keep the light... this year.',
    LS.W / 2, 466);
  const score = state.totalEarned + kinds * 40 + state.caught * 5;
  ctx.font = '900 26px Georgia, serif'; ctx.fillStyle = '#a8641e';
  ctx.fillText('Festival score: ' + score, LS.W / 2, 512);
  LS.button(ctx, LS.BUTTONS.again, 'FISH AGAIN', true);
};

LS.drawPaused = function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(8,14,30,0.55)';
  ctx.fillRect(0, 0, LS.W, LS.H);
  ctx.fillStyle = '#fff3d6'; ctx.font = '900 56px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', LS.W / 2, 390);
  ctx.font = '600 20px Georgia, serif'; ctx.fillStyle = '#cfe3ea';
  ctx.fillText('Press P to keep fishing', LS.W / 2, 432);
};
