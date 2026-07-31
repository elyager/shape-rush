import type { AppStore, SceneSettings } from "../../state/store";

export type DebugPanel = { element: HTMLElement; destroy: () => void };

export function createDebugPanel(store: AppStore): DebugPanel {
  const panel = document.createElement("aside");
  panel.className = "debug-panel";
  panel.setAttribute("aria-label", "Scene controls");
  panel.innerHTML = `
    <div class="debug-panel__header"><p class="debug-panel__eyebrow">Debug Panel</p><p class="debug-panel__status" data-role="status"></p></div>
    <div class="debug-panel__controls">
      <label class="debug-toggle"><input type="checkbox" name="showGrid" /><span>Show grid</span></label>
      <label class="debug-toggle"><input type="checkbox" name="showAxes" /><span>Show axes</span></label>
      <label class="debug-toggle"><input type="checkbox" name="autoRotate" /><span>Auto-rotate camera</span></label>
    </div>
  `;

  const get = <T extends Element>(selector: string): T => {
    const element = panel.querySelector<T>(selector);
    if (!element) throw new Error(`Debug panel is missing ${selector}`);
    return element;
  };
  const status = get<HTMLElement>('[data-role="status"]');
  const controls: Record<keyof SceneSettings, HTMLInputElement> = {
    showGrid: get<HTMLInputElement>('input[name="showGrid"]'),
    showAxes: get<HTMLInputElement>('input[name="showAxes"]'),
    autoRotate: get<HTMLInputElement>('input[name="autoRotate"]'),
  };

  const cleanups: Array<() => void> = [];
  for (const key of Object.keys(controls) as Array<keyof SceneSettings>) {
    const control = controls[key];
    const handleChange = (): void => {
      store.setState((state) => ({
        ...state,
        sceneSettings: { ...state.sceneSettings, [key]: control.checked },
      }));
    };
    control.addEventListener("change", handleChange);
    cleanups.push(() => control.removeEventListener("change", handleChange));
  }

  const unsubscribe = store.subscribe((state) => {
    status.textContent = state.isReady ? "Scene ready" : "Booting scene...";
    controls.showGrid.checked = state.sceneSettings.showGrid;
    controls.showAxes.checked = state.sceneSettings.showAxes;
    controls.autoRotate.checked = state.sceneSettings.autoRotate;
  });

  return {
    element: panel,
    destroy() {
      unsubscribe();
      cleanups.forEach((cleanup) => cleanup());
    },
  };
}
