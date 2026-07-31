const APP_SHELL = `
  <div class="app__viewport">
    <div id="scene-root" class="scene-root" aria-label="Interactive 3D Shape Rush arena"></div>
    <div id="game-panel-root" class="game-panel-root"></div>

    <details class="settings-drawer">
      <summary>Scene settings</summary>
      <div id="debug-panel-root"></div>
    </details>
  </div>
`;

export function createApp(): HTMLElement {
  const app = document.createElement("main");
  app.className = "app";
  app.innerHTML = APP_SHELL;

  return app;
}
