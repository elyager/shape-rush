import type { GameState } from "../game/types";

export type SceneSettings = {
  showGrid: boolean;
  showAxes: boolean;
  autoRotate: boolean;
};

export type AppState = {
  isReady: boolean;
  sceneSettings: SceneSettings;
  game: GameState;
};

export const initialGameState: GameState = {
  phase: "menu",
  mode: "classic",
  score: 0,
  highScore: 0,
  lives: 3,
  combo: 0,
  bestCombo: 0,
  fever: false,
  feverProgress: 0,
  hits: 0,
  misses: 0,
  fastestHitMs: null,
  badges: [],
  latestToast: "",
  toastNonce: 0,
  rank: "C",
  xp: 0,
  level: 1,
  lastXpGain: 0,
  round: 0,
  countdown: 3,
  timeRemaining: 60,
  targetTimeRemaining: 8,
  targetTimeLimit: 8,
  targetId: null,
  targetLabel: "",
  feedback: "",
  selectionFeedback: null,
  soundEnabled: true,
  seed: 0,
};

export const initialAppState: AppState = {
  isReady: false,
  sceneSettings: {
    showGrid: true,
    showAxes: true,
    autoRotate: false,
  },
  game: initialGameState,
};

export type AppStateListener = (state: AppState) => void;

export type AppStore = {
  getState: () => AppState;
  setState: (
    updater: Partial<AppState> | ((state: AppState) => AppState),
  ) => void;
  subscribe: (listener: AppStateListener) => () => void;
};

export function createAppStore(
  initialState: AppState = initialAppState,
): AppStore {
  let state = initialState;
  const listeners = new Set<AppStateListener>();

  const notify = (): void => {
    for (const listener of listeners) {
      listener(state);
    }
  };

  return {
    getState() {
      return state;
    },
    setState(updater) {
      state =
        typeof updater === "function"
          ? updater(state)
          : {
              ...state,
              ...updater,
            };

      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      listener(state);

      return () => {
        listeners.delete(listener);
      };
    },
  };
}
