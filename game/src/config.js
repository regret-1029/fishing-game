'use strict';
/* Lantern Shoal — shared constants: canvas, clock, economy, layout. */
window.LS = window.LS || {};

LS.TITLE = 'Lantern Shoal';
LS.W = 1280;
LS.H = 800;
LS.WATER_Y = 468;          // waterline; everything below is the river
LS.DOCK_Y = 512;           // top face of the wooden dock
LS.ANGLER_X = 292;         // where the fisher stands
LS.ROD_TIP = { x: 452, y: 348 };
LS.CAST_MIN_X = 500;       // shortest cast lands here (the shallows)
LS.CAST_MAX_X = 1188;      // longest cast lands here (the deep channel)

LS.DAY_START_MIN = 16 * 60;   // a fishing day runs 16:00 -> 22:00
LS.DAY_END_MIN = 22 * 60;
LS.CAST_MINUTES = 20;         // each cast moves the evening on
LS.FESTIVAL_DAYS = 3;
LS.GOLDEN_LANTERN_PRICE = 1200;
LS.START_COINS = 60;
LS.START_BAIT = 3;

LS.ZONES = [
  { id: 'shallows', name: 'Shallows', maxX: 680, note: 'small, quick fish' },
  { id: 'reeds', name: 'Reed Bed', maxX: 930, note: 'perch and dace' },
  { id: 'deep', name: 'Deep Channel', maxX: 1280, note: 'slow, heavy fish' },
];

LS.zoneAt = function zoneAt(x) {
  for (const zone of LS.ZONES) if (x <= zone.maxX) return zone;
  return LS.ZONES[LS.ZONES.length - 1];
};

/* darkness 0 at 16:00 (amber) .. 1 at 22:00 (full indigo night) */
LS.darknessAt = function darknessAt(minutes) {
  const t = (minutes - LS.DAY_START_MIN) / (LS.DAY_END_MIN - LS.DAY_START_MIN);
  return Math.max(0, Math.min(1, t));
};

LS.clockText = function clockText(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
};

LS.phaseName = function phaseName(minutes) {
  if (minutes < 17.5 * 60) return 'Late afternoon';
  if (minutes < 19 * 60) return 'Golden dusk';
  if (minutes < 20.5 * 60) return 'Blue hour';
  return 'Full dark';
};

/* Clickable button rectangles, shared by the renderer and the input. */
LS.BUTTONS = {
  shop: { x: 1012, y: 18, w: 118, h: 44, label: 'SHOP' },
  log: { x: 1142, y: 18, w: 118, h: 44, label: 'LOG' },
  start: { x: 490, y: 596, w: 300, h: 64, label: 'START FISHING' },
  keep: { x: 540, y: 684, w: 200, h: 50, label: 'KEEP  (Enter)' },
  close: { x: 1096, y: 122, w: 52, h: 44, label: 'X' },
  sell: { x: 812, y: 640, w: 336, h: 52, label: 'SELL CREEL' },
  nextDay: { x: 490, y: 620, w: 300, h: 60, label: 'NEXT DAY' },
  again: { x: 490, y: 620, w: 300, h: 60, label: 'FISH AGAIN' },
};

LS.inRect = function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
};

LS.clamp = function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
LS.lerp = function lerp(a, b, t) { return a + (b - a) * t; };

/* Blend two [r,g,b] colours; used for the sky as evening deepens. */
LS.mixColour = function mixColour(a, b, t) {
  const r = Math.round(LS.lerp(a[0], b[0], t));
  const g = Math.round(LS.lerp(a[1], b[1], t));
  const bl = Math.round(LS.lerp(a[2], b[2], t));
  return 'rgb(' + r + ',' + g + ',' + bl + ')';
};
