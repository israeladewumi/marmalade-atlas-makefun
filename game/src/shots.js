// Staged screenshot states: real game states the update loop could
// reach, set up deterministically so each render tells one part of the
// story - cover crossing, atlas catalog, fen delivery, finale dawn.
import { LANDMARKS } from './districts.js';
import { TASKS } from './tasks.js';
import { startTaskClock } from './state.js';

// Wake landmarks district by district in the order Wren plausibly
// crossed them, so the district in frame is awake in its own shot.
function wake(state, count, districtOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8]) {
  let done = 0;
  for (const di of districtOrder) {
    for (const lm of LANDMARKS.filter((item) => item.district === di)) {
      if (done >= count) break;
      state.awakened.add(lm.id);
      state.stamps.add(lm.id);
      done++;
    }
  }
  syncWakeLedger(state);
}

function syncWakeLedger(state) {
  state.ledger.forEach((led, di) => {
    led.wakes = LANDMARKS.filter((lm) => lm.district === di && state.awakened.has(lm.id)).length;
    led.stamps = led.wakes;
  });
}

// Fill district ledgers to a believable mid/late-game depth. Medal
// counts on the HUD are then computed from these counters, not typed.
function deepenLedger(state, districts, level) {
  for (let di = 0; di < districts; di++) {
    const led = state.ledger[di];
    led.deliveries = level >= 2 ? 6 : 3;
    led.foot = level >= 2 ? 2100 : 900;
    led.vehicle = level >= 2 ? 2400 : 800;
    led.keeperTalks = 2;
    led.litSeconds = level >= 2 ? 420 : 130;
    led.waypoints = 5;
    led.bestStreak = level >= 2 ? 6 : 3;
  }
  syncWakeLedger(state);
}

function ride(state, vehicleId, x, y) {
  const v = state.vehicles.find((item) => item.id === vehicleId);
  v.x = x;
  v.y = y;
  state.player.x = x;
  state.player.y = y;
  state.player.vehicle = vehicleId;
  state.player.face = 1;
  state.player.moving = true;
}

function carryTask(state, predicate, tripDistricts, streak) {
  const idx = TASKS.findIndex(predicate);
  state.taskIndex = idx >= 0 ? idx : 32;
  state.taskStage = 'deliver';
  state.carrying = TASKS[state.taskIndex].item;
  state.tripDistricts = new Set(tripDistricts);
  state.streak = streak;
  state.bestStreak = Math.max(state.bestStreak, streak);
  startTaskClock(state);
  state.taskClock = Math.max(95, state.taskClock * 0.72);
}

export function stageShot(state, shot) {
  state.time = 42;
  state.keeperLine = '';
  if (shot === 'cover') {
    // Mid-crossing in Marigold Market, riding the sun cart east with a
    // parcel for the Great Kiln; arch and depot awake in the ring.
    wake(state, 14, [4, 3, 0, 5, 1, 2, 6, 7, 8]);
    deepenLedger(state, 5, 1);
    state.score = 1284500;
    state.deliveries = 11;
    ride(state, 'sun-cart', 1965, 1200);
    carryTask(state, (t) => t.to.name === 'Great Kiln', [3, 4], 2);
    state.waypoint = { x: 2480, y: 1060 };
    state.toast = '☀ Sun Cart Depot wakes in your dawn ring · 14/36 awake';
    state.toastUntil = state.time + 30;
  } else if (shot === 'atlas') {
    wake(state, 27);
    deepenLedger(state, 7, 2);
    state.score = 2940750;
    state.deliveries = 23;
    state.screen = 'atlas';
    state.player.x = 1965;
    state.player.y = 1200;
    carryTask(state, (t) => t.to.name === 'Great Kiln', [3, 4, 5], 4);
    state.waypoint = { x: 2480, y: 1060 };
  } else if (shot === 'fen') {
    // A different biome and a different vehicle: the reed boat on the
    // glowing river in Indigo Fen, delivering to the Drowned Post Box.
    wake(state, 19, [3, 4, 0, 6, 1, 2, 5, 7, 8]);
    deepenLedger(state, 6, 1);
    state.score = 1876200;
    state.deliveries = 16;
    ride(state, 'reed-boat', 1045, 1080);
    carryTask(state, (t) => t.to.name === 'Drowned Post Box', [4, 3], 3);
    state.waypoint = { x: 990, y: 1010 };
    state.toast = 'Lantern eels follow your ring · river speed x3';
    state.toastUntil = state.time + 30;
  } else if (shot === 'finale') {
    // Late game at the Snowcap: nearly every landmark awake, the kite
    // glider parked by its tower, one parcel left for the Aurora Post.
    wake(state, 33);
    deepenLedger(state, 9, 2);
    state.score = 4812900;
    state.deliveries = 41;
    state.player.x = 1745;
    state.player.y = 560;
    const kite = state.vehicles.find((v) => v.id === 'kite-glider');
    kite.x = 1605;
    kite.y = 535;
    state.player.face = 1;
    state.player.moving = true;
    carryTask(state, (t) => t.to.name === 'Aurora Post Office', [4, 1, 2], 6);
    state.waypoint = { x: 1960, y: 520 };
    state.toast = '33/36 landmarks awake · the valley is nearly dawn';
    state.toastUntil = state.time + 30;
  }
  return state;
}
