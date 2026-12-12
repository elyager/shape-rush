import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAppStore } from "../state/store";
import { createGameController } from "./GameController";

const targets = [
  { id: "box-1", label: "Box", difficulty: 1 as const },
  { id: "sphere-1", label: "Sphere", difficulty: 1 as const },
];

function createHarness() {
  let now = 0;
  const store = createAppStore();
  const controller = createGameController(store, targets, {
    random: () => 0,
    now: () => now,
    tickIntervalMs: 100,
    storage: null,
  });
  const advanceTicks = (count: number): void => {
    for (let index = 0; index < count; index += 1) {
      now += 250;
      vi.advanceTimersByTime(100);
    }
  };
  return { store, controller, advanceTicks };
}

describe("Shape Rush game controller", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("starts with a countdown, then begins a 60-second game", () => {
    const { store, controller, advanceTicks } = createHarness();
    controller.start();
    expect(store.getState().game.phase).toBe("countdown");

    advanceTicks(12);

    expect(store.getState().game).toMatchObject({
      phase: "playing",
      score: 0,
      lives: 3,
      round: 1,
      targetId: "box-1",
      targetLabel: "Box",
      timeRemaining: 60,
    });
    controller.destroy();
  });

  it("awards a time and combo bonus for a correct shape", () => {
    const { store, controller, advanceTicks } = createHarness();
    controller.start();
    advanceTicks(12);
    controller.selectShape("box-1");

    expect(store.getState().game).toMatchObject({
      score: 180,
      combo: 1,
      round: 2,
      targetId: "sphere-1",
    });
    controller.destroy();
  });

  it("removes a life for wrong selections and ends at zero lives", () => {
    const { store, controller, advanceTicks } = createHarness();
    controller.start();
    advanceTicks(12);
    controller.selectShape("sphere-1");
    controller.selectShape("box-1");
    controller.selectShape("sphere-1");

    expect(store.getState().game.phase).toBe("gameOver");
    expect(store.getState().game.lives).toBe(0);
    controller.destroy();
  });

  it("loses a life when a target expires", () => {
    const { store, controller, advanceTicks } = createHarness();
    controller.start();
    advanceTicks(12);
    advanceTicks(32);

    expect(store.getState().game.lives).toBe(2);
    expect(store.getState().game.round).toBe(2);
    controller.destroy();
  });

  it("pauses without advancing timers", () => {
    const { store, controller, advanceTicks } = createHarness();
    controller.start();
    advanceTicks(12);
    controller.togglePause();
    advanceTicks(8);

    expect(store.getState().game.phase).toBe("paused");
    expect(store.getState().game.timeRemaining).toBe(60);
    controller.togglePause();
    expect(store.getState().game.phase).toBe("playing");
    controller.destroy();
  });

  it("activates Fever mode at 5x combo, doubles points, adds bonus time, and unlocks On Fire", () => {
    const { store, controller, advanceTicks } = createHarness();
    controller.start("classic");
    advanceTicks(12);

    for (let i = 0; i < 5; i += 1) {
      const targetId = store.getState().game.targetId!;
      controller.selectShape(targetId);
    }

    const game = store.getState().game;
    expect(game.combo).toBe(5);
    expect(game.fever).toBe(true);
    expect(game.badges).toContain("On Fire");
    expect(game.timeRemaining).toBe(63);
    expect(game.selectionFeedback?.fever).toBe(true);
    expect(game.selectionFeedback?.points).toBeGreaterThan(1000);
    controller.destroy();
  });
});
