export type SceneSettings = {
  showGrid: boolean;
  showAxes: boolean;
  autoRotate: boolean;
};

export type AppState = {
  isReady: boolean;
  sceneSettings: SceneSettings;
};

export const initialAppState: AppState = {
  isReady: false,
  sceneSettings: {
    showGrid: true,
    showAxes: true,
    autoRotate: false,
  },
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
