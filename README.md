# 🪖 IRON PATROL

Top-down armor combat — a 3D tank game built with **WebGL + three.js**.

**▶ Play in your browser:** https://metrotechs.github.io/iron-patrol/

## Controls

| Input | Action |
|---|---|
| `W` / `S` | Drive forward / reverse |
| `A` / `D` | Turn hull |
| Mouse | Aim turret |
| Click / `Space` | Fire main gun |
| `P` / `Esc` | Pause |
| `M` | Mute |

## Gameplay

- Endless enemy waves with chase/strafe AI — survive as long as you can
- Heavy enemy tanks join from wave 3
- Shoot the **red barrels** — explosions chain-react (including yours)
- Wrecks drop pickups: armor repair and score bonuses
- destructible... cover: walls, buildings, rocks
- **Every wave cleared bolts new firepower onto your tank** — twin cannons, coax MG, heavy shells, tank-mounted mortars and an endless ladder of AP rounds, so your growth keeps pace with the rising difficulty
- Fully synthesized audio (WebAudio) — no asset files, just code
- **Procedural heavy-metal soundtrack** — distorted power-chord guitars, galloping double kick, bass and crash cymbals, all synthesized live in WebAudio. The riff cycles verse → climb → chorus, and the band **speeds up (138→174 BPM) and adds layers** (extra hi-hats from wave 4, lead runs from wave 6) as your wave count climbs

## Project structure

```
index.html      page shell + script loading order
style.css       HUD / menu styling
lib/
  three.min.js  three.js r149 (local copy + CDN fallback)
js/
  utils.js      math + cleanup helpers
  config.js     world constants, game state, entity lists
  audio.js      WebAudio synth SFX + engine sound
  music.js      procedural heavy-metal soundtrack (synthesized, no audio files)
  scene.js      renderer, camera, lights
  textures.js   procedural canvas textures
  world.js      ground, walls, buildings, rocks, barrels
  tanks.js      tank model factory (player/enemy/heavy)
  player.js     player state, spawn, movement + firing
  enemies.js    enemy spawning + chase/strafe AI
  physics.js    collision + line-of-sight helpers
  particles.js  sprite particles, flashes, blast lights
  bullets.js    projectiles, explosions, damage handling
  pickups.js    repair / score pickups
  input.js      keyboard + mouse aim
  waves.js      wave pacing + level-up flow
  armory.js     level-up weaponry ladder + loadout visuals
  hud.js        HUD, minimap, announcements
  flow.js       menu, pause, game over
  main.js       boot + main loop
```

## Run it locally

```bash
# serve the folder (opening index.html directly also works)
python -m http.server 8000
# → http://localhost:8000
```

## Tech

- three.js r149 (vendored in `lib/`, CDN fallback), WebGL
- Zero build step, zero external dependencies, zero asset files
- Procedural tank models, particles, WebAudio synth SFX, canvas HUD + minimap

## Built With

This game was built using **Qwen4-35b-a3b** `Q4_K_XL` (Extra High reasoning)
with a **Q8_0 Engram Table**, **128k context**, and **f16 KV Cache DType**.

## License

MIT — see [LICENSE](LICENSE)
