# Lantern Shoal

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/regret-1029/fishing-game/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/regret-1029/fishing-game/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

Three evenings on a quiet river bend. You fish from a wooden dock under
a paper lantern on a boom — and the fish can see the light. Slide the
lantern along the boom to lure koi and ember carp into its glow, cast
into the shallows, the reed bed or the deep channel, strike on the
bite, then work the tension needle through the fish's surges. Sell
each day's creel at the dock shop, upgrade rod, lantern and line, and
bank **1200 coins for the Golden Lantern** by the end of day three.

Competition: https://make.fun/bounty/best-fishing-game-20261213-1200
Competition page: https://make.fun/c/best-fishing-game-20261213-1200

## How to play

- A fishing day runs 16:00–22:00; every cast moves the evening on.
  The sky deepens from amber to indigo, and different species bite at
  different hours. Rare fish — moon eel, lantern koi, ember carp —
  come out at full dark, inside the lantern's pool of light.
- **Depth matters.** Short casts land in the shallows (small, quick
  fish), medium casts in the reed bed (perch, pike), long casts in
  the deep channel (bream, catfish, the old sturgeon).
- **Light matters.** Lantern glow on your bobber draws light-loving
  species and spooks light-shy ones. Move the lantern before you cast.
- **The fight matters.** Hold to reel: progress rises, but so does
  tension. Keep the needle in the green. Fish surge — telegraphed by
  a splash and a warning — and reeling through a surge snaps the
  line; too much slack lets the fish shake free.
- Between casts, open the **shop** to sell the creel and buy upgrades
  (3 tiers each of rod, lantern and line, plus glow-worm bait), and
  the **log** to see every counted catch, its weight, and what the
  day was worth. Twelve species to collect.

## Controls

| Input | Action |
|---|---|
| Hold mouse / Space, release | Charge and cast; hold again to reel |
| Mouse / Space on the bite | Strike to set the hook |
| A/D or ←/→, W/S or ↑/↓ | Slide / raise / lower the lantern |
| B | Dock shop |
| L | Catch log |
| Right-click / Backspace | Reel in an empty line |
| Enter | Confirm (keep fish, next day) |
| M / P / R | Mute / pause / restart |

## Run it

Static files, no build step, no network: serve `game/` with any static
server, or run the included one:

```sh
node serve.ts        # http://localhost:8080
```

Hand-in (copies `game/` + `screenshots/` to `MAKEFUN_OUTPUT_DIR` or
`/output` and writes `dossier.json`, after a seeded verification of
the catch logic):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders staged with `?shot=1` … `?shot=4`
(see `shots.json`).

## Layout

- `game/index.html` — page shell; loads the scripts below in order
- `game/src/config.js` — constants, clock, zones, button layout
- `game/src/random.js` — seeded RNG (mulberry32) and weighted picks
- `game/src/species.js` — the twelve fish and the pure catch roll
- `game/src/audio.js` — WebAudio-synthesised water, plips, coins
- `game/src/state.js` — game state, gear stats, ambient river life
- `game/src/fishing.js` — cast, bite planning, hook, land, lose
- `game/src/fishing-update.js` — per-frame cast/wait/fight updates
- `game/src/shop.js` — upgrades, bait, selling, day settlement
- `game/src/render-scene.js` — sky, water, dock, lantern, fish, line
- `game/src/render-ui.js` — HUD, bars, title, catch card
- `game/src/render-panels.js` — shop and log panels, endings
- `game/src/input.js` — mouse and keyboard
- `game/src/shots.js` — staged screenshot scenes (`?shot=1..4`)
- `game/src/main.js` — boot and fixed-step frame loop
- `main.ts` — deterministic hand-in program
- `serve.ts` — tiny static server for local play
- `vendor/makefun-game.ts` — the kit's dossier builder, unchanged

All art is drawn in code and all sound is synthesised with WebAudio;
the game loads nothing from the network and needs no build step.
