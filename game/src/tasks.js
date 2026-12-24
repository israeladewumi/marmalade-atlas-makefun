// The 72 dawn tasks: every district posts eight parcels, each one a
// named item carried from one landmark to another across the valley.
// The route you choose decides how many districts your dawn ring lights
// on the way, and that count multiplies the delivery score.
import { LANDMARKS, DISTRICTS } from './districts.js';
import { dist } from './config.js';

export const PARCEL_ITEMS = [
  'a jar of first-light marmalade', 'a warm alarm clock', 'a bag of sunrise seeds',
  'a kettle that whistles hymns', 'a folded paper sunrise', 'a tin of dawn pepper',
  'a sleeping lantern eel', 'a spool of golden thread', 'a bottle of bottled morning',
  'a brass key still warm', 'a loaf baked at midnight', 'a map that redraws itself',
];

// Eight tasks per district, 9 x 8 = 72, built once from fixed pairings
// so the task board is identical on every visit and in every screenshot.
export const TASKS = [];
for (let d = 0; d < 9; d++) {
  for (let k = 0; k < 8; k++) {
    const from = LANDMARKS[d * 4 + (k % 4)];
    const toDistrict = (d + 1 + ((k * 3) % 8)) % 9;
    const to = LANDMARKS[toDistrict * 4 + ((k + 1) % 4)];
    const metres = Math.round(dist(from.x, from.y, to.x, to.y) / 10);
    TASKS.push({
      id: `task-${d}-${k}`,
      n: d * 8 + k + 1,
      district: d,
      item: PARCEL_ITEMS[(d * 8 + k) % PARCEL_ITEMS.length],
      from,
      to,
      metres,
      base: 4000 + metres * 6,
      minutes: Math.max(2, Math.round(metres / 55)),
      brief: `Carry ${PARCEL_ITEMS[(d * 8 + k) % PARCEL_ITEMS.length]} from ${from.name} to ${to.name}.`,
      homeName: DISTRICTS[d].name,
    });
  }
}

export function taskByNumber(n) {
  return TASKS[((n - 1) % TASKS.length + TASKS.length) % TASKS.length];
}
