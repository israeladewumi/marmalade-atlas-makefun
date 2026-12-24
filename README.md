# MARMALADE ATLAS: light follows you, landmarks only wake inside your dawn ring - 9 districts, 36 landmarks, 72 dawn tasks, 144 medals, 3 vehicles, 4 modes

![make.fun competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)
![rank](https://make.fun/badge/best-open-world-game-20261224-0000/israeladewumi/marmalade-atlas-makefun/rank.svg)
![reward](https://make.fun/badge/best-open-world-game-20261224-0000/israeladewumi/marmalade-atlas-makefun/reward.svg)

An original open world game entered in
[make.fun's best open world game bounty](https://make.fun/bounty/best-open-world-game-20261224-0000)
(competition `best-open-world-game-20261224-0000`).

**The one rule: light follows you — landmarks only wake inside your
dawn ring.** You are Wren, the dawn carrier, crossing a paper-cut
valley that sits in indigo night except where your ring of sunrise
touches it. Every parcel route is a choice about which districts to
light on the way, because the dawn factor multiplies the delivery.

- **9 districts** in a 3x3 atlas — Pine Choir, Snowcap Observatory,
  Plum Orchards, Indigo Fen, Marigold Market, Terracotta Steps,
  Cobalt Harbour, Salt Flats and Amber Dunes — each with its own
  palette, props and a named keeper who talks to you
- **36 landmarks**, four named per district, asleep and grey until
  your dawn ring wakes them; each wake pays and stamps the atlas
- **72 dawn tasks** — eight parcels posted in every district, carried
  landmark to landmark along the dashed route ribbon you plot
- **144 medals** — sixteen measured feats in each district, computed
  from a real district ledger (wakes, deliveries, paces on foot and
  by vehicle, keeper talks, lit seconds, waypoints, streaks, stamps)
- **3 vehicles** plus your feet: the Sun Cart (fastest on roads), the
  Reed Boat (fastest on the lantern river) and the Kite Glider
  (twenty seconds of paper flight from the Snowcap tower)
- **4 modes**: Dawn Crossing, Market Rush (double pay, hot clocks),
  Night Post (candle-sized ring, triple pay) and Atlas Roam (no clock)
- Score maths on the HUD, paid exactly as printed:
  `base x DAWN districts lit x STREAK x MODE + clock bonus`
- A valley map with the live route, an atlas catalog screen (M)
  naming every landmark, and WebAudio bells, chimes and fanfares

## Play

```sh
node serve.ts   # then open http://localhost:8080/
```

Or open `game/index.html` in desktop Chrome. No build step, no
network: every file the game loads lives under `game/`.

Controls: WASD or arrow keys move, Shift runs, E picks up, delivers
and rides, click plots a route waypoint, M opens the atlas, 1-4
switch modes, R takes a fresh parcel, P pauses.

## Layout

- `game/` — the static game, one job per file under `game/src/`:
  config, districts, tasks, modes, vehicles, medals, world-map,
  state, canvas-kit, character-wren, render-world, render-hud,
  input, audio, shots, selftest, main
- `screenshots/` — four 1280x720 renders of the game itself
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`,
  writes `dossier.json` via the kit's `vendor/makefun-game.ts`)
- `tools/smoke.mjs`, `tools/playtest.mjs`, `tools/shots.mjs` — the
  checks and screenshot capture I ran before entering

Repository: `israeladewumi/marmalade-atlas-makefun`.
GitHub About: homepage
`https://make.fun/bounty/best-open-world-game-20261224-0000`, topic
`makefun`.

MIT licensed; see `LICENSE`.
