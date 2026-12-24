// MARMALADE ATLAS - shared constants and the seeded random source.
// One rule runs the whole valley: light follows you, and landmarks
// only wake inside your dawn ring. Everything else is geography.

export const TITLE =
  'MARMALADE ATLAS: light follows you, landmarks only wake inside your dawn ring' +
  ' - 9 districts, 36 landmarks, 72 dawn tasks, 144 medals, 3 vehicles, 4 modes';

export const HOOK = 'LIGHT FOLLOWS YOU - LANDMARKS ONLY WAKE IN YOUR DAWN RING';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 3600;
export const WORLD_H = 2400;
export const CELL_W = WORLD_W / 3;
export const CELL_H = WORLD_H / 3;

export const INK = '#26313d';
export const PAPER = '#fff6e3';
export const PAPER_DIM = '#f3e5c8';
export const DAWN = '#ffb703';
export const DAWN_DEEP = '#fb8500';
export const BERRY = '#c9184a';
export const TEAL = '#0a9396';

// Deterministic generator: the same seed always grows the same valley,
// so screenshots, selftests and a fresh visit all agree on the map.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function dist(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.hypot(dx, dy);
}

export function fmt(n) {
  return Math.round(n).toLocaleString('en-GB');
}

export function districtIndexAt(x, y) {
  const col = clamp(Math.floor(x / CELL_W), 0, 2);
  const row = clamp(Math.floor(y / CELL_H), 0, 2);
  return row * 3 + col;
}
