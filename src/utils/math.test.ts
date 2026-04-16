import { describe, expect, it } from "vitest";

import { clamp } from "./math";

describe("clamp", () => {
  it("returns the input when it is within range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it("returns the minimum when the input is too low", () => {
    expect(clamp(-3, 0, 10)).toBe(0);
  });

  it("returns the maximum when the input is too high", () => {
    expect(clamp(42, 0, 10)).toBe(10);
  });
});
