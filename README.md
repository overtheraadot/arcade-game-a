# arcade-game-a

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/overtheraadot/arcade-game-a/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/overtheraadot/arcade-game-a/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**Neon Serpent** — a glowing neon snake arcade game: steer the serpent to eat orbs, chain quick eats into a combo multiplier, grab the golden orb before it fades, and dodge the crystal obstacles that appear as the levels speed up. Three lives, a persistent best score, particles and synth sound, keyboard + touch controls.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or open `game/index.html` from any static server. No build step, no network: every file the game loads lives under `game/`.

## How to play

- **Arrows / WASD** or the on-screen pad (or swipe) to steer
- **Enter / tap** to start, **P** to pause, **R** to restart
- Pink orbs are worth 10 × your combo (eat fast to raise it, up to ×5)
- A golden orb appears every 5th orb and pays 50 × your level — catch it in 6 seconds; it also restores a lost life (max 3)
- Every 5 orbs the level rises: faster snake, 2 new obstacles
- Walls, your own tail and obstacles cost a life; 3 lives, then game over

## Layout

- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `game/index.html` — the page, canvas and touch controls
- `game/src/config.js` — board, pacing, scoring, palette
- `game/src/random.js` — seeded RNG so a `?seed=N` run replays
- `game/src/snake.js` — the snake: movement, queued turns, self-collision
- `game/src/world.js` — orbs, golden orb, obstacles, levels, lives, combo, particles
- `game/src/input.js` — keyboard, touch buttons, swipe
- `game/src/audio.js` — WebAudio synth bleeps, no audio files
- `game/src/render.js` — canvas drawing, HUD, title / pause / game-over screens
- `game/src/shots.js` — staged screenshot scenes (`?shot=start|play|end`)
- `game/src/main.js` — boot and the game loop
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit

---

<sub>Entered on [make.fun](https://make.fun/?ref=8bg6hn2r&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
