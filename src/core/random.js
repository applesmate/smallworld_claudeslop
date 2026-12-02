// Seeded randomness for map generation, plus the reinforcement die.

/** Small, fast seeded PRNG returning floats in [0, 1). */
export function mulberry32(seed) {
  let a = seed | 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 2D value noise in [0, 1) built from a seeded PRNG. */
export function makeNoise(rnd) {
  const table = new Float32Array(65536);
  for (let i = 0; i < table.length; i++) table[i] = rnd();
  const fade = (t) => t * t * (3 - 2 * t);
  const at = (x, y) => table[(x & 255) * 256 + (y & 255)];
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = fade(x - xi), yf = fade(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}

/** In-place Fisher–Yates shuffle. */
export function shuffle(list, rnd = Math.random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** The reinforcement die has three blank faces and faces for 1, 2 and 3. */
export const REINFORCEMENT_DIE = [0, 0, 0, 1, 2, 3];
export const rollDie = () => REINFORCEMENT_DIE[Math.floor(Math.random() * REINFORCEMENT_DIE.length)];
