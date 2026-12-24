// Geography: the roads, the river and the paper props that fill each
// district. Roads and river are real speed surfaces, not paint: the sun
// cart hurries on roads and the reed boat hurries on the river.
import { WORLD_W, WORLD_H, CELL_W, CELL_H, makeRng, dist } from './config.js';
import { DISTRICTS, LANDMARKS } from './districts.js';

// Market cross roads through every district centre, plus a ring road.
export const ROADS = [
  { x1: 90, y1: 1200, x2: WORLD_W - 90, y2: 1200, w: 74 },
  { x1: 1800, y1: 80, x2: 1800, y2: WORLD_H - 80, w: 74 },
  { x1: 600, y1: 400, x2: 3000, y2: 400, w: 52 },
  { x1: 600, y1: 2000, x2: 3000, y2: 2000, w: 52 },
  { x1: 600, y1: 400, x2: 600, y2: 2000, w: 52 },
  { x1: 3000, y1: 400, x2: 3000, y2: 2000, w: 52 },
];

// The Lantern River winds from the Snowcap down through the fen to the
// harbour, then east across the salt flats. The boat reads this line.
export const RIVER = [
  [1560, 0], [1420, 330], [1240, 640], [1085, 980], [1035, 1240],
  [940, 1560], [760, 1880], [700, 2140], [980, 2320], [1500, 2380],
  [2100, 2310], [2620, 2380],
];

function distanceToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return dist(px, py, x1 + t * dx, y1 + t * dy);
}

export function onRoad(x, y) {
  return ROADS.some((r) => distanceToSegment(x, y, r.x1, r.y1, r.x2, r.y2) <= r.w / 2);
}

export function riverDistance(x, y) {
  let best = Infinity;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const d = distanceToSegment(x, y, RIVER[i][0], RIVER[i][1], RIVER[i + 1][0], RIVER[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}

export function onRiver(x, y) {
  return riverDistance(x, y) <= 58;
}

// Seeded props: houses, trees, stalls and district furniture. The same
// seed grows the same valley, and props keep clear of roads and river.
export function growProps(seed = 20261224) {
  const rng = makeRng(seed);
  const props = [];
  DISTRICTS.forEach((d, di) => {
    let placed = 0;
    let guard = 0;
    while (placed < 96 && guard < 900) {
      guard++;
      const x = d.col * CELL_W + 46 + rng() * (CELL_W - 92);
      const y = d.row * CELL_H + 46 + rng() * (CELL_H - 92);
      if (onRoad(x, y) || onRiver(x, y)) continue;
      if (LANDMARKS.some((l) => dist(x, y, l.x, l.y) < 105)) continue;
      const roll = rng();
      const kind = roll < 0.42 ? d.prop : roll < 0.62 ? 'house' : roll < 0.8 ? 'tree' : 'lamp';
      props.push({ x, y, kind, district: di, s: 0.75 + rng() * 0.7, flip: rng() < 0.5 ? -1 : 1, tone: rng() });
      placed++;
    }
  });
  return props;
}

// Named valley folk who wander their home district and talk to Wren.
export const FOLK = [
  'Pell the bell-ringer', 'Nia with the seed basket', 'Brother Fen',
  'Auntie Bisi', 'Toma the kiln boy', 'Captain Rook',
  'Sister Alba', 'Grandad Sol', 'Dr. Ilse',
];
