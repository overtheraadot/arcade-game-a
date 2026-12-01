// Deterministic randomness: mulberry32, so a ?seed=N run replays the same board.
// The live game seeds from Math.random; staged screenshots pass a fixed seed.

export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickCell(random, cols, rows, blocked) {
  for (let tries = 0; tries < 400; tries += 1) {
    const x = Math.floor(random() * cols);
    const y = Math.floor(random() * rows);
    if (!blocked(x, y)) return { x, y };
  }
  return null;
}
