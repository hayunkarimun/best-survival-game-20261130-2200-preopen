# Wild Haven — a survival game

[![Wild Haven](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![Rank](https://make.fun/badge/best-survival-game-20261130-2200/hayunkarimun/best-survival-game-20261130-2200/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![Reward](https://make.fun/badge/best-survival-game-20261130-2200/hayunkarimun/best-survival-game-20261130-2200/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

**Wild Haven** is an original top-down survival game that runs entirely offline
in a desktop browser from static files. You wake up alone in a pine clearing
with an axe, an empty stomach and five days of wilderness ahead of you.

## How to play

- **Move** with WASD or arrow keys. **Click** (mouse) to chop, gather or swing
  your axe at whatever is nearest the cursor. **E** gathers the closest
  resource. **Q** eats a berry, **F** cooks a meal at a lit campfire.
- **Gather** wood from pines, stone from boulders, berries from bushes and
  fibre from ferns. Everything you pick up lands in your inventory.
- **Build your haven** with keys **1 / 2 / 3**: a campfire (5 wood + 3 stone),
  a log shelter (8 wood + 2 fibre) and a spike wall (4 wood). Firelight keeps
  the wolves back; the shelter lets you rest and heal.
- **Survive the cycle**: days are for gathering, nights belong to the wolves.
  Hunger drains constantly — eat, or your health follows. Rain soaks the fire
  and slows you down.
- **Win** by raising a full haven (campfire + shelter + wall) and living to see
  the dawn of Day 6. **Lose** if your health reaches zero.

## The world

A hand-tuned procedural clearing: pine forest, a pond, boulders, berry bushes,
wandering deer, fireflies at night and wolves that hunt after dark. Day and
night, weather, hunger, health and crafting all feed into each other — spend
wood on walls or save it for the fire, cook berries or eat them raw, fight the
wolves or hide behind your haven's light.

## Run it

Serve `game/` with any static server and open `game/index.html`:

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

No network, no build step, no dependencies. Sounds are synthesized live with
WebAudio. Screenshots live in `screenshots/` (the first by name is the cover).

## Layout

- `game/index.html` — page, canvas, HUD shell
- `game/src/main.js` — game loop and state machine
- `game/src/config.js` — tuning constants
- `game/src/world.js` — procedural clearing, resources, weather
- `game/src/player.js` — movement, hunger, health, rest
- `game/src/crafting.js` — inventory, campfire, shelter, walls, cooking
- `game/src/wolves.js` — wolf packs, deer, day/night threat
- `game/src/render.js` — canvas drawing, lighting, HUD
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesized sound effects
- `game/src/shots.js` — staged screenshot scenes (`?shot=start|play|night|haven`)
- `main.ts` — hands `game/` + `screenshots/` to `/output` with a dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see `LICENSE`.
