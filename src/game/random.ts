export type RandomSource = () => number;

/** Mulberry32: a compact, reproducible 32-bit pseudo-random generator. */
export function createSeededRandom(seed: number): RandomSource {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickWithoutImmediateRepeat<T extends { id: string }>(
  items: T[],
  previousId: string | null,
  random: RandomSource,
): T {
  if (items.length === 0) {
    throw new Error("Cannot pick from an empty collection.");
  }

  const choices =
    items.length > 1 ? items.filter(({ id }) => id !== previousId) : items;
  const index = Math.min(
    choices.length - 1,
    Math.floor(random() * choices.length),
  );
  return choices[index];
}
