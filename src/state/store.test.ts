import { describe, expect, it, vi } from "vitest";

import { createAppStore, initialAppState } from "./store";

describe("createAppStore", () => {
  it("returns the initial state", () => {
    const store = createAppStore();

    expect(store.getState()).toEqual(initialAppState);
  });

  it("updates state from a partial object", () => {
    const store = createAppStore();

    store.setState({ isReady: true });

    expect(store.getState()).toEqual({
      ...initialAppState,
      isReady: true,
    });
  });

  it("updates state from an updater function", () => {
    const store = createAppStore();

    store.setState((state) => ({
      ...state,
      sceneSettings: {
        ...state.sceneSettings,
        autoRotate: true,
      },
    }));

    expect(store.getState().sceneSettings.autoRotate).toBe(true);
  });

  it("notifies subscribers immediately and on updates", () => {
    const store = createAppStore();
    const listener = vi.fn();

    store.subscribe(listener);
    store.setState({ isReady: true });

    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenLastCalledWith({
      ...initialAppState,
      isReady: true,
    });
  });

  it("stops notifying unsubscribed listeners", () => {
    const store = createAppStore();
    const listener = vi.fn();

    const unsubscribe = store.subscribe(listener);
    unsubscribe();
    store.setState({ isReady: true });

    expect(listener).toHaveBeenCalledTimes(1);
  });
});
