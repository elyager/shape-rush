import { createApp } from "./app/App";
import { createAppStore } from "./state/store";
import "./styles/global.css";
import { mountExperience } from "./three/mountExperience";
import { createDebugPanel } from "./ui/panels/createDebugPanel";

const root = document.querySelector<HTMLDivElement>("#app");

if (!root) {
  throw new Error("App root element '#app' was not found.");
}

const store = createAppStore();
const app = createApp();
root.replaceChildren(app);

const sceneRoot = app.querySelector<HTMLDivElement>("#scene-root");
const debugPanelRoot = app.querySelector<HTMLDivElement>("#debug-panel-root");

if (!sceneRoot) {
  throw new Error("Scene root element '#scene-root' was not found.");
}

if (!debugPanelRoot) {
  throw new Error(
    "Debug panel root element '#debug-panel-root' was not found.",
  );
}

const debugPanel = createDebugPanel(store);
debugPanelRoot.replaceChildren(debugPanel);

const mountedExperience = mountExperience(sceneRoot, store);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    mountedExperience.destroy();
  });
}
