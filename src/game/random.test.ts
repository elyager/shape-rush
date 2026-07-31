import { describe, expect, it } from "vitest";

import { createSeededRandom, pickWithoutImmediateRepeat } from "./random";

describe("seeded game randomness", () => {
  it("repeats the same sequence for the same seed", () => {
    const first = createSeededRandom(42);
    const second = createSeededRandom(42);
    expect([first(), first(), first()]).toEqual([second(), second(), second()]);
  });

  it("does not immediately repeat a target", () => {
    const items = [{ id: "a" }, { id: "b" }, { id: "c" }];
    expect(pickWithoutImmediateRepeat(items, "a", () => 0).id).toBe("b");
  });

  it("supports a one-item collection", () => {
    expect(pickWithoutImmediateRepeat([{ id: "a" }], "a", () => 0).id).toBe(
      "a",
    );
  });
});
