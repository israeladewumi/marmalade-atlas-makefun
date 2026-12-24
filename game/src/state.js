// Game state and the scoring maths printed on the HUD. The delivery
// formula is paid exactly as shown: base x dawn districts lit on the
// carry x delivery streak x mode multiplier, plus a clock bonus.
import { MODES } from './modes.js';
import { TASKS } from './tasks.js';
import { VEHICLES } from './vehicles.js';
import { freshLedger, earnedMedals } from './medals.js';
import { growProps } from './world-map.js';
import { districtIndexAt } from './config.js';

export function freshState(seed = 20261224) {
  return {
    seed,
    time: 0,
    mode: 0,
    screen: 'world', // 'world' or 'atlas'
    player: { x: 1800, y: 1200, vx: 0, vy: 0, face: 1, moving: false, vehicle: null },
    vehicles: VEHICLES.map((v) => ({ ...v, x: v.home.x, y: v.home.y, face: 1 })),
    kiteSeconds: 0,
    taskIndex: 4, // first parcel: a market task, picked up at the counter
    taskStage: 'pickup', // 'pickup' then 'deliver'
    carrying: null,
    taskClock: 0,
    tripDistricts: new Set(),
    streak: 0,
    bestStreak: 0,
    score: 0,
    bestScore: 0,
    deliveries: 0,
    awakened: new Set(),
    stamps: new Set(),
    ledger: freshLedger(),
    waypoint: null,
    toast: '',
    toastUntil: 0,
    keeperLine: '',
    lastMaths: null,
    props: growProps(seed),
    paused: false,
    finished: false,
  };
}

export function currentMode(state) {
  return MODES[state.mode];
}

export function currentTask(state) {
  return TASKS[state.taskIndex % TASKS.length];
}

export function taskTarget(state) {
  const task = currentTask(state);
  return state.taskStage === 'pickup' ? task.from : task.to;
}

export function startTaskClock(state) {
  const task = currentTask(state);
  const mode = currentMode(state);
  state.taskClock = mode.clock === 0 ? 0 : task.minutes * 60 * mode.clock;
}

export function dawnMultiplier(state) {
  return Math.max(1, state.tripDistricts.size);
}

export function streakMultiplier(state) {
  return 1 + Math.min(7, state.streak);
}

// The exact arithmetic the HUD prints before you deliver.
export function deliveryMaths(state) {
  const task = currentTask(state);
  const base = task.base;
  const dawn = dawnMultiplier(state);
  const streak = streakMultiplier(state);
  const mode = currentMode(state).multiplier;
  const clockBonus = Math.round(Math.max(0, state.taskClock) * 25);
  const total = base * dawn * streak * mode + clockBonus;
  return { base, dawn, streak, mode, clockBonus, total };
}

export function medalCount(state) {
  return earnedMedals(state.ledger).length;
}

export function say(state, text, seconds = 4) {
  state.toast = text;
  state.toastUntil = state.time + seconds;
}

export function noteDistrict(state, x, y) {
  const di = districtIndexAt(x, y);
  if (state.taskStage === 'deliver') state.tripDistricts.add(di);
  return di;
}
