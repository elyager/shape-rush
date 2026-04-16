const APP_SHELL = `
  <div class="app__viewport">
    <div id="scene-root" class="scene-root" aria-label="3D scene mount point"></div>

    <section class="app__overlay" aria-label="Project status">
      <p class="app__eyebrow">Three.js + TypeScript</p>
      <h1 class="app__title">Phase 8 mobile responsiveness is live</h1>
      <p class="app__copy">
        The scene and UI are now tuned for phones, tablets, and desktops.
        Use touch or mouse to explore the 30 interactive figures, and use the compact debug controls on smaller screens.
      </p>
    </section>

    <div id="debug-panel-root" class="app__panel-slot"></div>
  </div>
`;

export function createApp(): HTMLElement {
  const app = document.createElement("main");
  app.className = "app";
  app.innerHTML = APP_SHELL;

  return app;
}
