// The nine districts of the Marmalade valley, laid out as a 3x3 atlas.
// Each district owns a palette, a prop family, a keeper with a face and
// a voice, and four named landmarks: 9 x 4 = 36 landmarks in all.
import { CELL_W, CELL_H } from './config.js';

export const DISTRICTS = [
  {
    id: 'pine-choir', name: 'Pine Choir', col: 0, row: 0,
    ground: '#7fb069', groundAlt: '#6a994e', accent: '#386641', roof: '#bc4749',
    prop: 'pine', keeper: 'Old Tam', keeperHat: '#386641', keeperCoat: '#f2cc8f',
    keeperLine: 'The pines hum when your dawn ring touches them, Wren.',
    blurb: 'Singing pines and a bell tower that rings itself awake.',
    landmarks: [
      ['Choir Bell Tower', 'tower'], ['Humming Pine Gate', 'gate'],
      ['Resin Chapel', 'chapel'], ['First Snow Cairn', 'cairn'],
    ],
  },
  {
    id: 'snowcap', name: 'Snowcap Observatory', col: 1, row: 0,
    ground: '#dbe7f3', groundAlt: '#c3d5e8', accent: '#4361ee', roof: '#7209b7',
    prop: 'snowpine', keeper: 'Dr. Ilse', keeperHat: '#4361ee', keeperCoat: '#ffffff',
    keeperLine: 'I chart the dawn you carry. It is late everywhere else.',
    blurb: 'A brass observatory, kite towers and frozen star charts.',
    landmarks: [
      ['Brass Observatory', 'dome'], ['Kite Launch Tower', 'kite'],
      ['Frozen Star Chart', 'chart'], ['Aurora Post Office', 'post'],
    ],
  },
  {
    id: 'plum-orchards', name: 'Plum Orchards', col: 2, row: 0,
    ground: '#e9c46a', groundAlt: '#ddb15c', accent: '#9d4edd', roof: '#6a040f',
    prop: 'plum', keeper: 'Mama Sef', keeperHat: '#9d4edd', keeperCoat: '#ffe5ec',
    keeperLine: 'Plums ripen in your light and sulk in the blue dark.',
    blurb: 'Purple orchards, jam sheds and a cider press the size of a house.',
    landmarks: [
      ['Great Cider Press', 'press'], ['Jam Jar Shrine', 'shrine'],
      ['Orchard Clock', 'clock'], ['Blossom Toll Bridge', 'bridge'],
    ],
  },
  {
    id: 'indigo-fen', name: 'Indigo Fen', col: 0, row: 1,
    ground: '#5e8b7e', groundAlt: '#4c7568', accent: '#3a0ca3', roof: '#f72585',
    prop: 'reed', keeper: 'Fenwick', keeperHat: '#3a0ca3', keeperCoat: '#caf0f8',
    keeperLine: 'Mind the lantern eels. They follow your ring like rent is due.',
    blurb: 'Reed beds, lantern eels and a river that glows when woken.',
    landmarks: [
      ['Lantern Eel Dock', 'dock'], ['Drowned Post Box', 'post'],
      ['Reed Organ', 'organ'], ['Moon Moth Hollow', 'hollow'],
    ],
  },
  {
    id: 'marigold-market', name: 'Marigold Market', col: 1, row: 1,
    ground: '#f4a261', groundAlt: '#e76f51', accent: '#e63946', roof: '#9d0208',
    prop: 'stall', keeper: 'Auntie Bisi', keeperHat: '#e63946', keeperCoat: '#fff3b0',
    keeperLine: 'Every parcel in this valley starts on my counter, Wren.',
    blurb: 'The market heart: spice stalls, parcel counter and the sun cart.',
    landmarks: [
      ['Parcel Counter', 'counter'], ['Marigold Arch', 'arch'],
      ['Spice Clock Tower', 'clock'], ['Sun Cart Depot', 'depot'],
    ],
  },
  {
    id: 'terracotta-steps', name: 'Terracotta Steps', col: 2, row: 1,
    ground: '#e07a5f', groundAlt: '#c9684f', accent: '#f2cc8f', roof: '#3d405b',
    prop: 'pot', keeper: 'Yusuf the Potter', keeperHat: '#3d405b', keeperCoat: '#f4f1de',
    keeperLine: 'Clay remembers the kiln. Steps remember every dawn carrier.',
    blurb: 'Kiln terraces and a thousand clay steps up the warm hill.',
    landmarks: [
      ['Thousand Steps', 'steps'], ['Great Kiln', 'kiln'],
      ['Glaze Fountain', 'fountain'], ['Potter\'s Maze', 'maze'],
    ],
  },
  {
    id: 'cobalt-harbour', name: 'Cobalt Harbour', col: 0, row: 2,
    ground: '#48cae4', groundAlt: '#3aa8c4', accent: '#023e8a', roof: '#ff8500',
    prop: 'boat', keeper: 'Captain Rook', keeperHat: '#023e8a', keeperCoat: '#ffd60a',
    keeperLine: 'Tide comes in when you do. Funny old valley, this.',
    blurb: 'Blue harbour, paper sails and a lighthouse with a marmalade lamp.',
    landmarks: [
      ['Marmalade Lighthouse', 'lighthouse'], ['Paper Sail Yard', 'sails'],
      ['Tide Bell Pier', 'pier'], ['Salt Fish Market', 'stalls'],
    ],
  },
  {
    id: 'salt-flats', name: 'Salt Flats', col: 1, row: 2,
    ground: '#f1fa8c', groundAlt: '#e4dd7a', accent: '#bc6c25', roof: '#606c38',
    prop: 'salt', keeper: 'Sister Alba', keeperHat: '#606c38', keeperCoat: '#ffffff',
    keeperLine: 'The flats keep every footprint until your light forgives it.',
    blurb: 'White salt pans, mirror pools and wind harps on the horizon.',
    landmarks: [
      ['Mirror Pool', 'pool'], ['Wind Harp Field', 'harp'],
      ['Salt Cathedral', 'cathedral'], ['Footprint Archive', 'archive'],
    ],
  },
  {
    id: 'amber-dunes', name: 'Amber Dunes', col: 2, row: 2,
    ground: '#ffb703', groundAlt: '#f0a500', accent: '#9c6644', roof: '#7f5539',
    prop: 'dune', keeper: 'Grandad Sol', keeperHat: '#7f5539', keeperCoat: '#ffe6a7',
    keeperLine: 'I carried the dawn before you. The dunes still owe me shade.',
    blurb: 'Amber dunes, buried bells and the last shade tree in the valley.',
    landmarks: [
      ['Buried Bell', 'bell'], ['Last Shade Tree', 'tree'],
      ['Dune Observatory', 'dome'], ['Caravan Rest', 'rest'],
    ],
  },
];

// Landmark offsets inside a district cell, kept off the cross roads.
const OFFSETS = [
  [0.24, 0.26], [0.76, 0.24], [0.26, 0.76], [0.74, 0.74],
];

export const LANDMARKS = [];
DISTRICTS.forEach((d, di) => {
  d.landmarks.forEach(([name, icon], li) => {
    LANDMARKS.push({
      id: `${d.id}-${li}`,
      name,
      icon,
      district: di,
      x: d.col * CELL_W + OFFSETS[li][0] * CELL_W,
      y: d.row * CELL_H + OFFSETS[li][1] * CELL_H,
    });
  });
});

export function keeperHome(di) {
  const d = DISTRICTS[di];
  return {
    x: d.col * CELL_W + CELL_W * 0.5 + (di % 2 ? 150 : -150),
    y: d.row * CELL_H + CELL_H * 0.5 + (di % 3 ? 90 : -90),
  };
}
