// Four ways to carry the dawn. A mode changes the size of your light,
// the clock on every parcel and the multiplier printed on the HUD.
export const MODES = [
  {
    id: 'dawn-crossing', name: 'Dawn Crossing', key: '1',
    ring: 305, clock: 1, multiplier: 1,
    blurb: 'The valley as it was meant to be crossed: generous light, honest clock.',
  },
  {
    id: 'market-rush', name: 'Market Rush', key: '2',
    ring: 262, clock: 0.62, multiplier: 2,
    blurb: 'Auntie Bisi pays double, but every parcel clock runs hot.',
  },
  {
    id: 'night-post', name: 'Night Post', key: '3',
    ring: 178, clock: 1.25, multiplier: 3,
    blurb: 'A candle-sized dawn ring. Landmarks wake late and pay triple.',
  },
  {
    id: 'atlas-roam', name: 'Atlas Roam', key: '4',
    ring: 392, clock: 0, multiplier: 1,
    blurb: 'No parcel clock at all. Fill the atlas, wake every landmark.',
  },
];

export function modeByKey(key) {
  return MODES.find((m) => m.key === key) || null;
}
