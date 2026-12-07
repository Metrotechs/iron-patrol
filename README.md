# 🪖 IRON PATROL

Top-down armor combat — a single-file 3D tank game built with **WebGL + three.js**.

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
- Fully synthesized audio (WebAudio) — no asset files, just code

## Run it locally

The entire game is one self-contained HTML file (three.js is inlined — works offline):

```bash
# just open it
start index.html        # Windows
open index.html         # macOS
xdg-open index.html     # Linux

# or serve it
python -m http.server 8000
# → http://localhost:8000
```

## Tech

- three.js r149 (inlined), WebGL
- Zero build step, zero external dependencies, zero asset files
- Procedural tank models, particles, WebAudio synth SFX, canvas HUD + minimap

## Built With

This game was built using **Qwen4-35b-a3b** `Q4_K_XL` (Extra High reasoning)
with a **Q8_0 Engram Table**, **128k context**, and **f16 KV Cache DType**.

## License

MIT — see [LICENSE](LICENSE)
