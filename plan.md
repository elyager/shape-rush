# Project Plan

## Goal

Build a modern web application using **Three.js** with a clean, scalable foundation for interactive 3D scenes, UI overlays, and future feature growth.

## Initial Assumptions

- The project is a browser-based web app.
- Three.js is the core rendering library.
- We want a developer-friendly stack with fast local iteration.
- We want a structure that supports both simple prototypes and future expansion.

---

## Recommended Base Stack

### Core

- **Vite** for bundling and dev server
- **TypeScript** for safety and maintainability
- **Three.js** for 3D rendering

### UI Approach

- **Vanilla TypeScript + Three.js**
- Keep the app framework-free for now
- Use lightweight DOM/UI only where needed
- Re-evaluate a UI framework later only if the interface becomes significantly more complex

### Styling

- **CSS Modules** or plain CSS for a lightweight start
- Optionally **Tailwind CSS** later if the UI becomes more complex

### Quality / Tooling

- **ESLint**
- **Prettier**
- **npm** as default package manager unless another is preferred

### Testing

- **Vitest** for unit tests
- Consider **Playwright** later for end-to-end testing if the app has meaningful user flows

---

## Architecture Direction

### High-Level Layers

1. **App Shell**
   - Bootstraps the application
   - Initializes the UI and routing if needed
   - Hosts the canvas and non-3D interface elements

2. **3D Engine Layer**
   - Creates and manages:
     - renderer
     - scene
     - camera
     - lights
     - animation loop
     - resize handling
   - Encapsulates raw Three.js setup away from page-level UI code

3. **Scene / Experience Layer**
   - Contains scene-specific logic
   - Responsible for loading models, materials, controls, interactions, and effects
   - Can be split into reusable modules as features grow

4. **State / Interaction Layer**
   - Handles app state, selection, toggles, debug state, and user interaction
   - Starts simple, with room to introduce a state library later if needed

5. **Asset Layer**
   - Models, textures, HDRIs, audio, and configuration files
   - Organized to keep runtime code separate from static resources

---

## Proposed Folder Structure

```txt
src/
  main.ts                 # app entry
  app/
    App.ts                # app shell / composition root
  styles/
    global.css
  three/
    core/
      renderer.ts
      scene.ts
      camera.ts
      loop.ts
      resize.ts
    experience/
      Experience.ts
      lights/
      objects/
      interactions/
      effects/
    loaders/
      gltf.ts
      textures.ts
  ui/
    components/
    panels/
  state/
    store.ts
  utils/
    math.ts
    events.ts
public/
  assets/
    models/
    textures/
    env/
```

---

## Core Technical Decisions

### 1. Rendering Setup

- Use a single central WebGL renderer
- Keep scene lifecycle management isolated in a dedicated Three.js module
- Use `requestAnimationFrame` via a managed render loop

### 2. Scene Management

- Start with one main experience/scene
- Design the code so additional scenes or modes can be introduced later

### 3. Assets

- Load external assets from `public/assets`
- Standardize model formats early, preferably **glTF / GLB**

### 4. Responsiveness

- Support resize handling from day one
- Set proper pixel ratio limits for performance

### 5. Performance

- Build with performance in mind from the start:
  - capped pixel ratio
  - asset compression where possible
  - lazy loading for heavy content later
  - organized animation/update loop

### 6. Debugging

- Keep room for optional debug tooling such as:
  - FPS stats
  - dat.GUI / lil-gui
  - debug panel toggles

---

## Milestones

### Phase 1 — Project Foundation

- [x] Initialize project with Vite
- [x] Add TypeScript
- [x] Install Three.js
- [x] Configure ESLint and Prettier
- [x] Create base folder structure
- [x] Add global styles and app shell

### Phase 2 — Three.js Core Setup

- [x] Create renderer, scene, camera, and animation loop
- [x] Add resize handling
- [x] Mount canvas into the app
- [x] Render a basic test scene

### Phase 3 — Basic Experience Layer

- [x] Add lights
- [x] Add a sample mesh/object
- [x] Add orbit controls for development
- [x] Define a clean `Experience` abstraction

### Phase 4 — Assets and Interaction

- [x] Add model/textures loading utilities
- [x] Define input handling structure
- [x] Add first interactive object or camera behavior

### Phase 5 — UI and State

- [x] Add lightweight UI structure
- [x] Connect UI to 3D scene state
- [x] Add debug toggles or environment controls

### Phase 6 — Hardening

- [x] Add tests for non-rendering logic
- [x] Add build checks
- [x] Review performance baseline
- [x] Prepare deployment settings

### Phase 7 — Multi-Shape Scene Expansion

- [x] Add 29 more geometric figures to the scene
- [x] Keep the same shared interaction behavior for all figures
- [x] Reuse a common object creation pattern for maintainability
- [x] Distribute the figures in a clean spatial layout
- [x] Preserve hover and click feedback across every figure
- [x] Ensure performance remains acceptable with 30 interactive objects total

### Phase 8 — Mobile Responsiveness

- [x] Ensure the layout adapts cleanly to phones and tablets
- [x] Optimize overlay and debug panel placement for small screens
- [x] Make controls touch-friendly with appropriate sizing and spacing
- [x] Verify OrbitControls and object interactions behave well on touch devices
- [x] Adjust scene framing or camera defaults for smaller viewports
- [x] Review mobile performance and reduce visual overhead if needed

---

## Minimal MVP

The first working version should include:

- A running Vite app
- A mounted Three.js canvas
- A camera, scene, and renderer
- One visible object with lighting
- Orbit controls for inspection
- Clean project structure for future growth

---

## Open Questions

These decisions should be confirmed before deeper implementation:

- Is this a **game-like experience**, **product visualization**, **data visualization**, or **art/portfolio** project?
- Will we need routing or multiple pages/views?
- Should we optimize for rapid prototyping first, or long-term production structure from the start?
- Do we expect heavy 3D assets, animations, or custom shaders?

---

## Shape Rush Game Roadmap

### Playable Mode — Shape Rush

- [x] Define and implement the first playable mode
- [x] Expand and refine the game state architecture
- [x] Separate shape data from rendering
- [x] Add a fully deterministic game controller and seeded rounds
- [x] Improve selection mechanics and keyboard accessibility
- [x] Add richer 3D gameplay feedback
- [x] Expand the game UI with pause and results details
- [x] Continue mobile playtesting and refinement
- [x] Add game modes and progressive difficulty
- [x] Add sound, saved preferences, and high scores
- [x] Improve lifecycle and performance
- [x] Expand automated coverage
- [x] Complete project documentation and validation

#### Rules

Shape Rush is a 60-second score-attack game. The HUD names one of the 30 figures and the player must find it in the 3D arena before its target timer expires. A correct selection awards 100 points multiplied by the current combo, plus a time bonus. A wrong selection or expired target costs one of three lives and resets the combo. The run ends when time or lives reach zero.

#### Controls

- Drag to orbit the arena.
- Scroll or pinch to zoom.
- Click or tap a figure to select it.
- Camera drags do not count as selections.
