'use strict';
/* Lantern Shoal — painting the river bend: sky deepening from amber
   to indigo, layered hills, teal water, the dock, the boom lantern
   and its pool of light, fish, and the line itself. */
window.LS = window.LS || {};

LS.SUN_X = 180;
LS.MOON_X = 1128;

LS.drawScene = function drawScene(ctx, state) {
  const dark = LS.darknessAt(state.minutes);
  LS.drawSky(ctx, state, dark);
  LS.drawHills(ctx, dark);
  LS.drawWater(ctx, state, dark);
  LS.drawLanternGlow(ctx, state, dark);
  LS.drawShadowFish(ctx, state, dark);
  LS.drawRipples(ctx, state);
  LS.drawDock(ctx, state, dark);
  LS.drawAnglerAndRod(ctx, state);
  LS.drawBoomLantern(ctx, state, dark);
  LS.drawLineAndBobber(ctx, state);
  LS.drawHookedFish(ctx, state);
  LS.drawSplashes(ctx, state);
  LS.drawFireflies(ctx, state, dark);
};

LS.drawSky = function drawSky(ctx, state, dark) {
  const grad = ctx.createLinearGradient(0, 0, 0, LS.WATER_Y);
  grad.addColorStop(0, LS.mixColour([86, 116, 176], [13, 18, 48], dark));
  grad.addColorStop(0.55, LS.mixColour([232, 150, 92], [38, 42, 92], dark));
  grad.addColorStop(1, LS.mixColour([250, 196, 120], [74, 62, 118], dark));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LS.W, LS.WATER_Y + 2);
  /* sun sinking left, moon rising right */
  const sunY = LS.lerp(330, 486, dark);
  ctx.fillStyle = 'rgba(255,214,140,' + (0.95 - dark * 0.9) + ')';
  ctx.beginPath(); ctx.arc(180, sunY, 44, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,190,110,' + (0.35 - dark * 0.3) + ')';
  ctx.beginPath(); ctx.arc(180, sunY, 74, 0, 6.29); ctx.fill();
  const moonY = LS.lerp(300, 108, dark);
  ctx.fillStyle = 'rgba(240,244,255,' + (0.25 + dark * 0.75) + ')';
  ctx.beginPath(); ctx.arc(1128, moonY, 34, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(200,212,240,' + (0.2 + dark * 0.5) + ')';
  ctx.beginPath(); ctx.arc(1116, moonY - 8, 7, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(1140, moonY + 12, 5, 0, 6.29); ctx.fill();
  if (dark > 0.25) {
    for (const star of state.stars) {
      const tw = 0.5 + 0.5 * Math.sin(state.time * 2 + star.phase);
      ctx.fillStyle = 'rgba(255,255,240,' + ((dark - 0.25) * tw).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(star.x, star.y, star.r, 0, 6.29); ctx.fill();
    }
  }
};

LS.drawHills = function drawHills(ctx, dark) {
  const ridge = (base, amp, colour, seed) => {
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.moveTo(0, LS.WATER_Y);
    for (let x = 0; x <= LS.W; x += 32) {
      const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp
        - Math.sin(x * 0.011 + seed * 2) * amp * 0.3;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(LS.W, LS.WATER_Y); ctx.closePath(); ctx.fill();
  };
  ridge(430, 120, LS.mixColour([104, 122, 140], [30, 38, 76], dark), 1.7);
  ridge(462, 74, LS.mixColour([66, 96, 92], [20, 34, 58], dark), 4.2);
  /* pine silhouettes on the near ridge */
  ctx.fillStyle = LS.mixColour([40, 70, 62], [12, 24, 44], dark);
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 50 + Math.sin(i * 7.3) * 14;
    const y = 462 - Math.abs(Math.sin(x * 0.004 + 4.2)) * 74;
    const h = 34 + (Math.sin(i * 3.1) * 0.5 + 0.5) * 30;
    ctx.beginPath();
    ctx.moveTo(x, y - h); ctx.lineTo(x - 11, y); ctx.lineTo(x + 11, y);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 2, y, 4, 8);
  }
};

LS.drawWater = function drawWater(ctx, state, dark) {
  const grad = ctx.createLinearGradient(0, LS.WATER_Y, 0, LS.H);
  grad.addColorStop(0, LS.mixColour([46, 128, 134], [16, 44, 78], dark));
  grad.addColorStop(0.4, LS.mixColour([26, 96, 112], [11, 34, 66], dark));
  grad.addColorStop(1, LS.mixColour([14, 62, 84], [6, 22, 48], dark));
  ctx.fillStyle = grad;
  ctx.fillRect(0, LS.WATER_Y, LS.W, LS.H - LS.WATER_Y);
  /* moon / sun glitter path */
  const glitterX = dark > 0.55 ? 1128 : 210;
  for (let i = 0; i < 46; i++) {
    const y = LS.WATER_Y + 8 + i * 7.2;
    const wob = Math.sin(state.time * 1.8 + i * 1.7) * (10 + i * 0.8);
    const len = 26 + i * 2.4 + Math.sin(i * 5.3) * 16;
    ctx.strokeStyle = dark > 0.55
      ? 'rgba(210,226,255,' + (0.16 + dark * 0.14) + ')'
      : 'rgba(255,206,140,0.30)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(glitterX + wob - len / 2, y);
    ctx.lineTo(glitterX + wob + len / 2, y);
    ctx.stroke();
  }
  /* drifting surface strokes */
  ctx.strokeStyle = 'rgba(190,235,230,0.13)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const y = LS.WATER_Y + 18 + (i * 53) % 300;
    const x = (i * 211 + state.time * (9 + i % 5)) % (LS.W + 160) - 80;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 44 + (i % 4) * 18, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(230,250,246,0.5)';
  ctx.fillRect(0, LS.WATER_Y - 1, LS.W, 2);
};

/* The lantern's warm pool on the water — the heart of the game. */
LS.drawLanternGlow = function drawLanternGlow(ctx, state, dark) {
  const stats = LS.gearStats(state);
  const x = state.lantern.x;
  const strength = 0.35 + dark * 0.65;
  const pool = ctx.createRadialGradient(x, LS.WATER_Y + 90, 10,
    x, LS.WATER_Y + 90, stats.glowRadius);
  pool.addColorStop(0, 'rgba(255,196,96,' + (0.42 * strength) + ')');
  pool.addColorStop(0.55, 'rgba(255,166,72,' + (0.18 * strength) + ')');
  pool.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = pool;
  ctx.save();
  ctx.translate(x, LS.WATER_Y + 90); ctx.scale(1, 0.52); ctx.translate(-x, -(LS.WATER_Y + 90));
  ctx.beginPath(); ctx.arc(x, LS.WATER_Y + 90, stats.glowRadius, 0, 6.29); ctx.fill();
  ctx.restore();
  /* shimmering reflection column */
  for (let i = 0; i < 22; i++) {
    const y = LS.WATER_Y + 10 + i * 13;
    const wob = Math.sin(state.time * 2.6 + i * 2.1) * (6 + i * 1.1);
    const len = 30 + i * 3.4;
    ctx.strokeStyle = 'rgba(255,205,120,' + (0.34 * strength * (1 - i / 26)) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + wob - len / 2, y); ctx.lineTo(x + wob + len / 2, y);
    ctx.stroke();
  }
};

/* One fish, drawn from its species: body, belly, fins, pattern, eye.
   size is body length in pixels; dir 1 faces right, -1 faces left. */
LS.drawFish = function drawFish(ctx, species, x, y, size, dir, opts) {
  const o = opts || {};
  const len = size, tall = size * species.tall;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (o.tilt) ctx.rotate(o.tilt);
  if (o.glow || species.pattern === 'glow') {
    ctx.shadowColor = species.body;
    ctx.shadowBlur = o.glow ? 26 : 14;
  }
  /* tail fin */
  ctx.fillStyle = o.silhouette || species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -tall * 0.72);
  ctx.lineTo(-len * 0.6, 0);
  ctx.lineTo(-len * 0.68, tall * 0.72);
  ctx.closePath(); ctx.fill();
  /* body */
  ctx.fillStyle = o.silhouette || species.body;
  ctx.beginPath();
  ctx.moveTo(-len * 0.5, 0);
  ctx.quadraticCurveTo(-len * 0.1, -tall * 0.95, len * 0.34, -tall * 0.42);
  ctx.quadraticCurveTo(len * 0.52, -tall * 0.1, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.52, tall * 0.1, len * 0.34, tall * 0.42);
  ctx.quadraticCurveTo(-len * 0.1, tall * 0.95, -len * 0.5, 0);
  ctx.fill();
  ctx.shadowBlur = 0;
  if (!o.silhouette) {
    /* belly */
    ctx.fillStyle = species.belly;
    ctx.beginPath();
    ctx.moveTo(-len * 0.34, tall * 0.3);
    ctx.quadraticCurveTo(len * 0.05, tall * 0.86, len * 0.4, tall * 0.3);
    ctx.quadraticCurveTo(len * 0.05, tall * 0.52, -len * 0.34, tall * 0.3);
    ctx.fill();
    /* patterns */
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, 0);
    ctx.quadraticCurveTo(-len * 0.1, -tall * 0.95, len * 0.34, -tall * 0.42);
    ctx.quadraticCurveTo(len * 0.52, 0, len * 0.34, tall * 0.42);
    ctx.quadraticCurveTo(-len * 0.1, tall * 0.95, -len * 0.5, 0);
    ctx.clip();
    if (species.pattern === 'stripes') {
      ctx.fillStyle = 'rgba(30,46,34,0.45)';
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(-len * 0.34 + i * len * 0.16, -tall, len * 0.07, tall * 2);
      }
    } else if (species.pattern === 'spots') {
      ctx.fillStyle = 'rgba(40,34,26,0.5)';
      for (let i = 0; i < 12; i++) {
        const sx = -len * 0.36 + (i * 37 % 70) / 100 * len;
        const sy = -tall * 0.5 + (i * 53 % 80) / 100 * tall;
        ctx.beginPath(); ctx.arc(sx, sy, len * 0.035, 0, 6.29); ctx.fill();
      }
    } else if (species.pattern === 'koi') {
      ctx.fillStyle = '#e2572b';
      ctx.beginPath(); ctx.ellipse(-len * 0.12, -tall * 0.3, len * 0.17, tall * 0.42, 0.4, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.ellipse(len * 0.22, tall * 0.18, len * 0.12, tall * 0.3, -0.3, 0, 6.29); ctx.fill();
    } else if (species.pattern === 'glow') {
      ctx.fillStyle = 'rgba(255,240,200,0.85)';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.34 + i * len * 0.15, tall * 0.08, len * 0.03, 0, 6.29);
        ctx.fill();
      }
    }
    ctx.restore();
    /* dorsal + pectoral fins */
    ctx.fillStyle = species.fin;
    ctx.beginPath();
    ctx.moveTo(-len * 0.18, -tall * 0.62);
    ctx.quadraticCurveTo(len * 0.02, -tall * 1.25, len * 0.2, -tall * 0.55);
    ctx.quadraticCurveTo(0, -tall * 0.42, -len * 0.18, -tall * 0.62);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(len * 0.12, tall * 0.3);
    ctx.quadraticCurveTo(len * 0.3, tall * 0.85, len * 0.06, tall * 0.78);
    ctx.quadraticCurveTo(len * 0.02, tall * 0.5, len * 0.12, tall * 0.3);
    ctx.fill();
    /* gill, eye, mouth */
    ctx.strokeStyle = 'rgba(30,40,40,0.35)'; ctx.lineWidth = Math.max(1.4, len * 0.014);
    ctx.beginPath();
    ctx.arc(len * 0.3, 0, tall * 0.38, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(len * 0.38, -tall * 0.18, len * 0.045, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#18222c';
    ctx.beginPath(); ctx.arc(len * 0.4, -tall * 0.18, len * 0.026, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(30,40,40,0.55)';
    ctx.beginPath();
    ctx.arc(len * 0.5, tall * 0.08, len * 0.05, 0.4, 2.2);
    ctx.stroke();
    if (species.id === 'catfish') {
      ctx.strokeStyle = 'rgba(230,232,245,0.8)'; ctx.lineWidth = 2;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.48, tall * 0.1 * s);
        ctx.quadraticCurveTo(len * 0.66, tall * 0.3 * s, len * 0.72, tall * 0.62 * s);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
};

LS.drawShadowFish = function drawShadowFish(ctx, state, dark) {
  for (const fish of state.fish) {
    const species = LS.speciesById(fish.speciesId);
    const inGlow = LS.glowAt(state, fish.x) > 0.35 && dark > 0.4;
    ctx.globalAlpha = inGlow ? 0.92 : 0.5;
    if (inGlow && species.lure > 0.3) {
      LS.drawFish(ctx, species, fish.x, fish.y, fish.size, fish.dir, { glow: true });
    } else {
      LS.drawFish(ctx, species, fish.x, fish.y, fish.size, fish.dir,
        { silhouette: 'rgba(8,30,44,0.85)' });
    }
    ctx.globalAlpha = 1;
  }
};

LS.drawRipples = function drawRipples(ctx, state) {
  for (const ripple of state.ripples) {
    ctx.strokeStyle = 'rgba(215,245,240,' + Math.max(0, ripple.alpha).toFixed(3) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, ripple.r, ripple.r * 0.32, 0, 0, 6.29);
    ctx.stroke();
  }
};

LS.drawDock = function drawDock(ctx, state, dark) {
  /* posts down into the water */
  ctx.fillStyle = LS.mixColour([92, 64, 42], [34, 28, 34], dark);
  for (const x of [36, 150, 264, 378]) ctx.fillRect(x, LS.DOCK_Y, 20, 190);
  /* deck planks */
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2
      ? LS.mixColour([150, 104, 64], [66, 50, 46], dark)
      : LS.mixColour([168, 118, 72], [76, 58, 50], dark);
    ctx.fillRect(i * 50, LS.DOCK_Y - 16, 48, 18);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, LS.DOCK_Y + 2, 452, 6);
  /* crates, bucket and the creel basket */
  ctx.fillStyle = LS.mixColour([128, 88, 54], [58, 44, 40], dark);
  ctx.fillRect(52, LS.DOCK_Y - 62, 54, 46);
  ctx.fillRect(66, LS.DOCK_Y - 100, 42, 38);
  ctx.strokeStyle = 'rgba(40,26,16,0.6)'; ctx.lineWidth = 3;
  ctx.strokeRect(52, LS.DOCK_Y - 62, 54, 46);
  ctx.strokeRect(66, LS.DOCK_Y - 100, 42, 38);
  ctx.fillStyle = '#7d8a96';
  ctx.beginPath();
  ctx.moveTo(352, LS.DOCK_Y - 44); ctx.lineTo(398, LS.DOCK_Y - 44);
  ctx.lineTo(390, LS.DOCK_Y - 14); ctx.lineTo(360, LS.DOCK_Y - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#aeb9c2';
  ctx.fillRect(350, LS.DOCK_Y - 50, 50, 8);
  if (state.creel.length > 0) {
    const top = state.creel[state.creel.length - 1];
    LS.drawFish(ctx, LS.speciesById(top.speciesId), 376, LS.DOCK_Y - 56, 62, 1, {});
  }
  /* reeds at the dock edge and far right */
  ctx.strokeStyle = LS.mixColour([62, 110, 78], [22, 48, 52], dark);
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const x = 440 + i * 13 + Math.sin(i * 4.7) * 5;
    const sway = Math.sin(state.time * 1.3 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(x, LS.WATER_Y + 66);
    ctx.quadraticCurveTo(x + sway * 0.4, LS.WATER_Y + 6, x + sway, LS.WATER_Y - 46 - (i % 4) * 12);
    ctx.stroke();
  }
  for (let i = 0; i < 10; i++) {
    const x = 1180 + i * 11;
    const sway = Math.sin(state.time * 1.1 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(x, LS.WATER_Y + 60);
    ctx.quadraticCurveTo(x, LS.WATER_Y, x + sway, LS.WATER_Y - 40 - (i % 3) * 14);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
};

/* The fisher: straw hat, teal coat, rod bending under tension. */
LS.drawAnglerAndRod = function drawAnglerAndRod(ctx, state) {
  const x = LS.ANGLER_X, feet = LS.DOCK_Y - 16;
  const lean = state.mode === 'charging' ? -state.power / 100 * 0.16
    : state.mode === 'fighting' ? -0.1 - state.tension / 900 : 0;
  ctx.save();
  ctx.translate(x, feet); ctx.rotate(lean);
  /* legs and boots */
  ctx.strokeStyle = '#3c4658'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -62); ctx.lineTo(-14, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -62); ctx.lineTo(20, -4); ctx.stroke();
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(-28, -10, 26, 10); ctx.fillRect(10, -10, 28, 10);
  /* coat */
  ctx.fillStyle = '#2e7d7b';
  ctx.beginPath();
  ctx.moveTo(-20, -58); ctx.quadraticCurveTo(-26, -118, -6, -132);
  ctx.lineTo(18, -130); ctx.quadraticCurveTo(30, -96, 24, -56);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2b64f'; ctx.fillRect(-20, -72, 46, 9);
  /* head and straw hat */
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(4, -148, 17, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(4, -160, 34, 9, -0.08, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(2, -168, 19, 12, 0, 3.14, 6.29); ctx.fill();
  ctx.fillStyle = '#c75146'; ctx.fillRect(-16, -166, 38, 6);
  /* arms reaching to the rod handle */
  ctx.strokeStyle = '#2e7d7b'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(14, -118); ctx.lineTo(52, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -104); ctx.lineTo(38, -82); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(54, -95, 8, 0, 6.29); ctx.fill();
  ctx.restore();
  /* rod, bending with power / tension */
  const bend = state.mode === 'charging' ? state.power * 0.55
    : state.mode === 'fighting' ? state.tension * 0.6 : 8;
  const hand = { x: x + 54, y: feet - 95 };
  const tip = { x: LS.ROD_TIP.x, y: LS.ROD_TIP.y + bend * 0.35 };
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hand.x - 26, hand.y + 16);
  ctx.quadraticCurveTo(hand.x + 70, hand.y - 62 + bend * 0.4, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#8a623e'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hand.x + 40, hand.y - 44 + bend * 0.25);
  ctx.quadraticCurveTo(hand.x + 84, hand.y - 66 + bend * 0.42, tip.x, tip.y);
  ctx.stroke();
  ctx.lineCap = 'butt';
  state.rodTipNow = tip;
};

/* Boom arm over the water with the movable paper lantern. */
LS.drawBoomLantern = function drawBoomLantern(ctx, state, dark) {
  const base = { x: 128, y: LS.DOCK_Y - 16 };
  const boomEnd = { x: 760, y: 196 };
  ctx.strokeStyle = LS.mixColour([96, 66, 42], [40, 32, 38], dark);
  ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(base.x, 236); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(base.x, 236); ctx.lineTo(boomEnd.x, boomEnd.y); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(60,44,34,0.8)';
  ctx.beginPath(); ctx.moveTo(base.x, 300); ctx.lineTo(560, 210); ctx.stroke();
  ctx.lineCap = 'butt';
  const lx = state.lantern.x, ly = state.lantern.y;
  const boomY = 236 + (boomEnd.y - 236) * ((lx - base.x) / (boomEnd.x - base.x));
  ctx.strokeStyle = 'rgba(40,32,28,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(lx, boomY); ctx.lineTo(lx, ly - 34); ctx.stroke();
  ctx.fillStyle = '#3a3230';
  ctx.fillRect(lx - 9, boomY - 6, 18, 12);
  /* halo */
  const halo = ctx.createRadialGradient(lx, ly, 6, lx, ly, 150);
  halo.addColorStop(0, 'rgba(255,214,140,' + (0.55 + dark * 0.35) + ')');
  halo.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(lx, ly, 150, 0, 6.29); ctx.fill();
  /* paper lantern body */
  const bodyGrad = ctx.createRadialGradient(lx, ly, 4, lx, ly, 46);
  bodyGrad.addColorStop(0, '#fff3cf');
  bodyGrad.addColorStop(0.6, '#ffc46b');
  bodyGrad.addColorStop(1, '#f08c3a');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath(); ctx.ellipse(lx, ly, 34, 42, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(180,90,30,0.55)'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, Math.max(6, 34 - Math.abs(i) * 11), 42, 0, 0, 6.29);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a4a22';
  ctx.fillRect(lx - 15, ly - 48, 30, 9);
  ctx.fillRect(lx - 15, ly + 39, 30, 9);
  ctx.strokeStyle = '#c75146'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(lx, ly + 48); ctx.lineTo(lx, ly + 74); ctx.stroke();
  ctx.fillStyle = '#c75146';
  ctx.beginPath(); ctx.ellipse(lx, ly + 82, 6, 12, 0, 0, 6.29); ctx.fill();
};

/* Line from rod tip to bobber / hooked fish, with a natural sag
   that pulls straight as tension rises. */
LS.drawLineAndBobber = function drawLineAndBobber(ctx, state) {
  const tip = state.rodTipNow || LS.ROD_TIP;
  let end = null;
  if (state.mode === 'fighting' && state.hooked) {
    end = { x: state.hooked.x + 30, y: state.hooked.y - 6 };
  } else if (state.bobber) {
    end = { x: state.bobber.x, y: state.bobber.y };
  }
  if (end) {
    const tension = state.mode === 'fighting' ? state.tension / 100 : 0.15;
    const sag = (1 - tension) * Math.min(90, Math.abs(end.x - tip.x) * 0.16);
    ctx.strokeStyle = state.mode === 'fighting' && state.tension > 88
      ? 'rgba(255,120,100,0.95)' : 'rgba(240,248,250,0.9)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + end.x) / 2, (tip.y + end.y) / 2 + sag, end.x, end.y);
    ctx.stroke();
  }
  if (state.bobber && state.mode !== 'fighting') {
    const b = state.bobber;
    const dip = state.mode === 'bite' ? 13 : Math.sin(state.time * 3.2) * 2.5;
    const bx = b.x, by = (b.landed ? LS.WATER_Y + 4 : b.y) + (b.landed ? dip * 0.6 : 0);
    ctx.fillStyle = '#e8e2d4';
    ctx.beginPath(); ctx.arc(bx, by, 10, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#d64541';
    ctx.beginPath(); ctx.arc(bx, by, 10, 3.14, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(bx - 2, by - 20, 4, 12);
    if (state.mode === 'bite') {
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 3;
      ctx.font = '900 54px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.strokeText('!', bx, by - 38);
      ctx.fillText('!', bx, by - 38);
    }
  }
  /* aim marker while idle / charging: where the cast will land */
  if ((state.mode === 'idle' || state.mode === 'charging') && !state.overlay) {
    const stats = LS.gearStats(state);
    const power = state.mode === 'charging' ? state.power : 55;
    const x = Math.min(1210, LS.CAST_MIN_X +
      (LS.CAST_MAX_X - LS.CAST_MIN_X + stats.castBonus) * power / 100);
    const zone = LS.zoneAt(x);
    ctx.strokeStyle = 'rgba(255,209,102,0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.ellipse(x, LS.WATER_Y + 16, 44, 13, 0, 0, 6.29);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(10,24,40,0.72)';
    const label = zone.name + ' · ' + zone.note;
    ctx.font = '700 17px Georgia, serif';
    const w = ctx.measureText(label).width + 26;
    LS.roundRect(ctx, x - w / 2, LS.WATER_Y + 36, w, 30, 9);
    ctx.fill();
    ctx.fillStyle = '#ffe9b8'; ctx.textAlign = 'center';
    ctx.fillText(label, x, LS.WATER_Y + 57);
  }
};

LS.drawHookedFish = function drawHookedFish(ctx, state) {
  if (state.mode !== 'fighting' || !state.hooked) return;
  const fish = state.hooked;
  const species = LS.speciesById(fish.speciesId);
  const size = 92 + Math.min(90, fish.kg * 16);
  const tilt = Math.sin(state.time * 6.4) * 0.22 - 0.12;
  LS.drawFish(ctx, species, fish.x, fish.y, size * species.len, -1,
    { tilt, glow: species.pattern === 'glow' });
  if (state.surgeWarn > 0) {
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 3;
    ctx.font = '900 30px Georgia, serif'; ctx.textAlign = 'center';
    ctx.strokeText('SURGE!', fish.x, fish.y - 74);
    ctx.fillText('SURGE!', fish.x, fish.y - 74);
  }
};

LS.drawSplashes = function drawSplashes(ctx, state) {
  for (const drop of state.splashes) {
    ctx.fillStyle = drop.colour;
    ctx.globalAlpha = Math.min(1, drop.life * 1.8);
    ctx.beginPath(); ctx.arc(drop.x, drop.y, 3.2, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
};

LS.drawFireflies = function drawFireflies(ctx, state, dark) {
  if (dark < 0.45) return;
  for (const fly of state.fireflies) {
    const glow = (Math.sin(state.time * 2.4 + fly.phase * 3) * 0.5 + 0.5) * (dark - 0.4);
    ctx.fillStyle = 'rgba(255,236,160,' + glow.toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(fly.x, fly.y, 3, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,236,160,' + (glow * 0.25).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(fly.x, fly.y, 9, 0, 6.29); ctx.fill();
  }
};

LS.roundRect = function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
