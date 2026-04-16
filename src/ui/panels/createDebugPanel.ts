import type { AppStore, SceneSettings } from "../../state/store";

export function createDebugPanel(store: AppStore): HTMLElement {
  const panel = document.createElement("aside");
  panel.className = "debug-panel";
  panel.setAttribute("aria-label", "Scene controls");

  panel.innerHTML = `
    <div class="debug-panel__header">
      <p class="debug-panel__eyebrow">Debug Panel</p>
      <p class="debug-panel__status" data-role="status"></p>
    </div>

    <div class="debug-panel__controls">
      <label class="debug-toggle">
        <input type="checkbox" name="showGrid" />
        <span>Show grid</span>
      </label>

      <label class="debug-toggle">
        <input type="checkbox" name="showAxes" />
        <span>Show axes</span>
      </label>

      <label class="debug-toggle">
        <input type="checkbox" name="autoRotate" />
        <span>Auto-rotate camera</span>
      </label>
    </div>
  `;

  const status = panel.querySelector<HTMLElement>('[data-role="status"]');
  const controls = {
    showGrid: panel.querySelector<HTMLInputElement>('input[name="showGrid"]'),
    showAxes: panel.querySelector<HTMLInputElement>('input[name="showAxes"]'),
    autoRotate: panel.querySelector<HTMLInputElement>(
      'input[name="autoRotate"]',
    ),
  };

  if (
    !status ||
    !controls.showGrid ||
    !controls.showAxes ||
    !controls.autoRotate
  ) {
    throw new Error("Debug panel failed to initialize.");
  }

  const showGridControl = controls.showGrid;
  const showAxesControl = controls.showAxes;
  const autoRotateControl = controls.autoRotate;

  const updateSceneSettings = (
    key: keyof SceneSettings,
    value: boolean,
  ): void => {
    store.setState((state) => ({
      ...state,
      sceneSettings: {
        ...state.sceneSettings,
        [key]: value,
      },
    }));
  };

  showGridControl.addEventListener("change", () => {
    updateSceneSettings("showGrid", showGridControl.checked);
  });

  showAxesControl.addEventListener("change", () => {
    updateSceneSettings("showAxes", showAxesControl.checked);
  });

  autoRotateControl.addEventListener("change", () => {
    updateSceneSettings("autoRotate", autoRotateControl.checked);
  });

  store.subscribe((state) => {
    status.textContent = state.isReady ? "Scene ready" : "Booting scene...";
    showGridControl.checked = state.sceneSettings.showGrid;
    showAxesControl.checked = state.sceneSettings.showAxes;
    autoRotateControl.checked = state.sceneSettings.autoRotate;
  });

  return panel;
}
