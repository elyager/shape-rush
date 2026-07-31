# Shape Rush

Shape Rush is a browser-based 3D arcade game built with Three.js, TypeScript, and Vite. Find the named figure in a gallery of 30 moving shapes before the timer expires, build a combo, and chase a high score.

## Play

```bash
npm install
npm run dev
```

Open <http://localhost:5173>. The Vite process must remain running while you play.

### Modes

- **Classic:** score as many points as possible in 60 seconds.
- **Survival:** play until all three lives are lost.
- **Zen:** untimed practice without life penalties.

### Controls

- Drag: orbit the camera
- Wheel or pinch: zoom
- Click or tap: select a figure
- Arrow keys: move keyboard focus between figures
- Enter or Space: select the focused figure
- `P` or Escape: pause/resume
- `M`: mute/unmute

Correct answers award a combo-scaled base score plus a time bonus. Wrong answers and expired targets cost a life in Classic and Survival. Later rounds introduce more visually similar shapes and shorter target timers. A glow hint appears during the final two seconds.

## Scripts

```bash
npm run dev          # development server
npm run build        # type-check and production build
npm run test:run     # unit tests
npm run lint         # ESLint
npm run format:check # Prettier verification
npm run check        # all validation
```

## Architecture

- `src/game/` — game rules, deterministic randomness, shape catalog, and audio
- `src/state/` — observable application state
- `src/three/core/` — renderer, camera, resize handling, and animation loop
- `src/three/experience/` — arena objects, lights, and input interactions
- `src/ui/` — game HUD and development scene controls

Shape metadata is independent from Three.js geometry creation. The controller accepts injected time, randomness, storage, and event callbacks so core gameplay can be tested without WebGL.

## Deployment

`netlify.toml` builds with `npm run build` and publishes `dist/` using Node 20.
