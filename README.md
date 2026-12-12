# Shape Rush

**Shape Rush** is a fast-paced browser 3D arcade game built with **Three.js**, **TypeScript**, and **Vite**. Spot the named 3D figure in a floating gallery of 30 rotating shapes, shatter it into 3D shards before the timer expires, chain 5× combos to ignite **FEVER ×2**, and climb ranks.

![Shape Rush 10-second gameplay preview](docs/media/gameplay.gif)

> **HD Gameplay Video (10s, 720p MP4):** [Watch or download `docs/media/gameplay.mp4`](docs/media/gameplay.mp4)

## Screenshots

| Start Menu | 3D Shatter Explosion | Fever ×2 Overdrive |
| :---: | :---: | :---: |
| ![Shape Rush Menu](docs/media/menu.png) | ![Shape Rush Explosion](docs/media/gameplay-explosion.png) | ![Shape Rush Fever Mode](docs/media/fever-mode.png) |

## Features

- **3D Shatter Explosions & Tactile Juice:** Every correct hit shatters the shape into flying geometric shards, an expanding neon shockwave ring, a brief point-light flash, and a snappy elastic respawn — paired with subtle camera shake and screen-edge flashes.
- **FEVER ×2 Mode:** Chain **5 hits in a row** to ignite Fever Mode — doubling all points, glowing the HUD in gold, supercharging explosions, and triggering a synth fanfare.
- **Streak Rewards & Speed Callouts:**
  - Every **5× streak** in Classic awards **+3s bonus time**.
  - Every **8× streak** restores **+1 ♥ life** (up to 3).
  - Fast hits trigger **LIGHTNING!** and **SWIFT!** popups.
- **Badges, Ranks & Persistent Leveling:** Earn run badges (*On Fire*, *Unstoppable*, *Lightning Reflex*, *Sharpshooter*, *High Roller*), an end-of-run rank grade (`S+` through `D`), and persistent **XP / Level** progression stored in `localStorage`.
- **Web Audio Arcade Synth:** Pitch-escalating pentatonic combo chimes, filtered-noise explosion pops, Fever fanfare, and bonus chimes (zero external audio files).

## Modes

- **Classic:** 60-second score rush (+3s every 5× combo).
- **Survival:** 3 lives — play as long as you can (+1 ♥ every 8× combo).
- **Zen:** Untimed practice without life penalties.

## Controls

- **Drag:** Orbit the camera
- **Scroll / Pinch:** Zoom
- **Click / Tap:** Shatter a figure
- **Arrow keys + Enter / Space:** Keyboard focus & select
- **`P` or `Esc`:** Pause / resume
- **`M`:** Mute / unmute audio

## Play Locally

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

## Development & Verification

```bash
npm run test:run   # Vitest unit tests
npm run lint       # ESLint
npm run build      # TypeScript + Vite production build
```
