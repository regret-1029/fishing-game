/* Lantern Shoal — hand-in program.
   1. Replays the game's pure catch logic (the very files under game/)
      with a fixed seed and checks the results are sane and repeatable.
   2. Copies game/ and screenshots/ to the output directory.
   3. Writes dossier.json with buildDossier from vendor/makefun-game.ts.
   Two runs write identical bytes: no clock, no unseeded randomness. */
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUTPUT = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const FESTIVAL_SEED = 20261213;

/* The game scripts attach to window.LS; give Node a window to hold it. */
(globalThis as Record<string, unknown>).window = globalThis;
await import('./game/src/config.js');
await import('./game/src/random.js');
await import('./game/src/species.js');
const LS = (globalThis as Record<string, any>).LS;

function assert(condition: boolean, label: string): void {
  if (!condition) throw new Error('verification failed: ' + label);
}

/* Simulate three festival evenings of casts across zones and hours,
   with the lantern sometimes over the bobber, sometimes far away. */
function simulateFestival(seed: number): Record<string, number> {
  const rng = LS.makeRandom(seed);
  const zones = ['shallows', 'reeds', 'deep'];
  const tally: Record<string, number> = {};
  let totalValue = 0;
  let emberInDarkGlow = 0;
  let emberElsewhere = 0;
  for (let day = 0; day < 3; day++) {
    for (let cast = 0; cast < 40; cast++) {
      const zone = zones[cast % zones.length];
      const darkness = cast / 39;               // 16:00 -> 22:00
      const glow = cast % 2 === 0 ? 0.9 : 0.05; // lantern over it, or not
      const baited = cast % 5 === 0;
      const caught = LS.rollCatch(rng, zone, darkness, glow, baited);
      assert(caught.kg > 0 && caught.value >= 2, 'catch has weight and value');
      tally[caught.speciesId] = (tally[caught.speciesId] || 0) + 1;
      totalValue += caught.value;
      if (caught.speciesId === 'ember') {
        if (darkness > 0.7 && glow > 0.5) emberInDarkGlow++;
        else emberElsewhere++;
      }
    }
  }
  tally.__totalValue = totalValue;
  tally.__emberInDarkGlow = emberInDarkGlow;
  tally.__emberElsewhere = emberElsewhere;
  return tally;
}

const first = simulateFestival(FESTIVAL_SEED);
const second = simulateFestival(FESTIVAL_SEED);
assert(JSON.stringify(first) === JSON.stringify(second),
  'seeded simulation is deterministic');
assert(LS.SPECIES.length === 12, 'twelve species in the river');
const kindsSeen = Object.keys(first).filter((k) => !k.startsWith('__')).length;
assert(kindsSeen >= 8, 'a festival sees at least eight species');
assert(first.__totalValue > 0, 'the creel is worth something');
assert(first.__emberInDarkGlow >= first.__emberElsewhere,
  'ember carp favour full dark inside the lantern glow');
console.log('Lantern Shoal verification: 120 seeded casts, ' + kindsSeen +
  ' species, creel value ' + first.__totalValue + ' coins, deterministic.');

/* Copy the entry out and build its dossier. */
mkdirSync(OUTPUT, { recursive: true });
for (const name of ['game', 'screenshots', 'dossier.json']) {
  rmSync(join(OUTPUT, name), { recursive: true, force: true });
}
cpSync(join(HERE, 'game'), join(OUTPUT, 'game'), { recursive: true });
cpSync(join(HERE, 'screenshots'), join(OUTPUT, 'screenshots'), { recursive: true });
const dossier = buildDossier(OUTPUT, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(OUTPUT, 'dossier.json'), dossier);
console.log('Wrote game/, screenshots/ and dossier.json (' +
  dossier.length + ' bytes) to ' + OUTPUT);
