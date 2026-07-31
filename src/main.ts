import { createApp } from "./app/App";
import { createGameAudio } from "./game/audio";
import { createGameController } from "./game/GameController";
import { SHAPE_CATALOG } from "./game/shapeCatalog";
import { createAppStore } from "./state/store";
import "./styles/global.css";
import { mountExperience } from "./three/mountExperience";
import { createDebugPanel } from "./ui/panels/createDebugPanel";
import { createGamePanel } from "./ui/panels/createGamePanel";

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("App root element '#app' was not found.");

const store = createAppStore();
const audio = createGameAudio();
const controller = createGameController(store, SHAPE_CATALOG, {
  onEvent: audio.play,
});
const app = createApp();
root.replaceChildren(app);

const sceneRoot = app.querySelector<HTMLDivElement>("#scene-root");
const gamePanelRoot = app.querySelector<HTMLDivElement>("#game-panel-root");
const debugPanelRoot = app.querySelector<HTMLDivElement>("#debug-panel-root");
if (!sceneRoot || !gamePanelRoot || !debugPanelRoot) {
  throw new Error("One or more application mount points were not found.");
}

const gamePanel = createGamePanel(store, controller);
const debugPanel = createDebugPanel(store);
gamePanelRoot.replaceChildren(gamePanel.element);
debugPanelRoot.replaceChildren(debugPanel.element);
const mountedExperience = mountExperience(
  sceneRoot,
  store,
  controller.selectShape,
);

const handleKeyboard = (event: KeyboardEvent): void => {
  if (event.key.toLowerCase() === "p" || event.key === "Escape") {
    controller.togglePause();
  } else if (event.key.toLowerCase() === "m") {
    controller.setSoundEnabled(!store.getState().game.soundEnabled);
  }
};
const handleVisibility = (): void => {
  if (document.hidden && store.getState().game.phase === "playing") {
    controller.togglePause();
  }
};
window.addEventListener("keydown", handleKeyboard);
document.addEventListener("visibilitychange", handleVisibility);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener("keydown", handleKeyboard);
    document.removeEventListener("visibilitychange", handleVisibility);
    mountedExperience.destroy();
    gamePanel.destroy();
    debugPanel.destroy();
    controller.destroy();
    audio.destroy();
  });
}
