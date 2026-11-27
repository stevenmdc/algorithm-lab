import type { RandomInt } from "./types.ts";

export function uniformInt(
  maxExclusive: number,
  nextUint32: () => number,
): number {
  const range = 2 ** 32;
  if (
    !Number.isInteger(maxExclusive) ||
    maxExclusive < 1 ||
    maxExclusive > range
  ) {
    throw new RangeError("Invalid upper bound");
  }
  const limit = range - (range % maxExclusive);
  let value;
  do {
    value = nextUint32();
  } while (value >= limit);
  return value % maxExclusive;
}

// Buffer entropy per user-initiated trace to amortize Web Crypto calls in Monte Carlo.
export function cryptoRandom(): RandomInt {
  const buffer = new Uint32Array(128);
  let offset = buffer.length;
  function next() {
    if (offset === buffer.length) {
      globalThis.crypto.getRandomValues(buffer);
      offset = 0;
    }
    return buffer[offset++];
  }
  return (max) => uniformInt(max, next);
}
