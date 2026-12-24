// Three vehicles, plus your own two feet. Each one crosses the valley
// differently, so the route ribbon is a real choice, not a decoration:
// the cart loves roads, the boat loves the river, the kite ignores both
// but only flies while its paper wings stay warm in your dawn ring.
export const VEHICLES = [
  {
    id: 'sun-cart', name: 'Sun Cart', kind: 'cart',
    home: { x: 1965, y: 1290 }, speed: 445, roadSpeed: 585,
    blurb: 'A sunflower trike with a marmalade bell. Fastest on market roads.',
  },
  {
    id: 'reed-boat', name: 'Reed Boat', kind: 'boat',
    home: { x: 1035, y: 1120 }, speed: 150, riverSpeed: 470,
    blurb: 'A lantern-eel boat. Slow beached, swift on the glowing river.',
  },
  {
    id: 'kite-glider', name: 'Kite Glider', kind: 'kite',
    home: { x: 1800, y: 205 }, speed: 640, roadSpeed: 640,
    blurb: 'Launched from the Snowcap kite tower. Twenty seconds of paper flight.',
  },
];

export const FOOT = { name: 'On foot', speed: 218, runSpeed: 338 };
export const KITE_FLIGHT_SECONDS = 20;
