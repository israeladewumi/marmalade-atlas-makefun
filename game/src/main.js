// MARMALADE ATLAS entry point: the update loop that crosses the valley.
// Light follows Wren; landmarks wake inside her dawn ring; parcels pay
// base x dawn districts x streak x mode, exactly as the HUD prints.
import { WORLD_W, WORLD_H, clamp, dist, districtIndexAt, fmt } from './config.js';
import { DISTRICTS, LANDMARKS, keeperHome } from './districts.js';
import { MODES, modeByKey } from './modes.js';
import { FOOT, KITE_FLIGHT_SECONDS } from './vehicles.js';
import { onRoad, onRiver } from './world-map.js';
import {
  freshState, currentMode, currentTask, taskTarget, startTaskClock,
  deliveryMaths, say, noteDistrict,
} from './state.js';
import { drawWorld, cameraFor } from './render-world.js';
import { drawHud, drawAtlas } from './render-hud.js';
import { makeInput } from './input.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';
import { runSelftest } from './selftest.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261224);
export const state = freshState(seed);
startTaskClock(state);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function resize() {
  canvas.width = 1280;
  canvas.height = 720;
}
resize();

export function speedHere() {
  const p = state.player;
  if (!p.vehicle) return FOOT.speed;
  const v = state.vehicles.find((item) => item.id === p.vehicle);
  if (v.kind === 'cart') return onRoad(p.x, p.y) ? v.roadSpeed : v.speed;
  if (v.kind === 'boat') return onRiver(p.x, p.y) ? v.riverSpeed : v.speed;
  return v.speed;
}

export function stepGame(dt, axis, running = false) {
  if (state.paused || state.screen !== 'world') return;
  state.time += dt;
  const p = state.player;
  const di = districtIndexAt(p.x, p.y);
  state.ledger[di].litSeconds += dt;
  noteDistrict(state, p.x, p.y);
  if (state.taskClock > 0) {
    state.taskClock = Math.max(0, state.taskClock - dt);
    if (state.taskClock === 0 && state.taskStage === 'deliver') {
      state.streak = 0;
      say(state, 'Parcel clock ran out - streak reset, parcel still yours');
    }
  }
  p.moving = Boolean(axis && axis.active);
  if (p.moving) {
    let speed = speedHere();
    if (!p.vehicle && running) speed = FOOT.runSpeed;
    const dx = axis.x * speed * dt;
    const dy = axis.y * speed * dt;
    p.x = clamp(p.x + dx, 36, WORLD_W - 36);
    p.y = clamp(p.y + dy, 36, WORLD_H - 36);
    if (axis.x) p.face = axis.x > 0 ? 1 : -1;
    const paces = Math.hypot(dx, dy) / 10;
    const here = districtIndexAt(p.x, p.y);
    if (p.vehicle) state.ledger[here].vehicle += paces;
    else state.ledger[here].foot += paces;
    if (p.vehicle) {
      const v = state.vehicles.find((item) => item.id === p.vehicle);
      v.x = p.x;
      v.y = p.y;
      v.face = p.face;
    }
  }
  if (p.vehicle === 'kite-glider') {
    state.kiteSeconds -= dt;
    if (state.kiteSeconds <= 0) {
      p.vehicle = null;
      say(state, 'Kite wings cooled - landed. Walk back to a tower to fly again');
    }
  }
  wakeLandmarksInRing();
  keeperProximity();
}

function wakeLandmarksInRing() {
  const ring = currentMode(state).ring;
  for (const lm of LANDMARKS) {
    if (state.awakened.has(lm.id)) continue;
    if (dist(state.player.x, state.player.y, lm.x, lm.y) <= ring) {
      state.awakened.add(lm.id);
      state.stamps.add(lm.id);
      const led = state.ledger[lm.district];
      led.wakes = LANDMARKS.filter(
        (item) => item.district === lm.district && state.awakened.has(item.id),
      ).length;
      led.stamps = led.wakes;
      state.score += 2500;
      say(state, `☀ ${lm.name} wakes in your dawn ring · +2,500 · ${state.awakened.size}/36 awake`);
      sfx.wake();
      if (state.awakened.size === 36 && !state.finished) {
        state.finished = true;
        say(state, 'THE WHOLE VALLEY IS AWAKE - ATLAS COMPLETE', 9);
      }
    }
  }
}

let keeperNear = -1;
function keeperProximity() {
  let found = -1;
  DISTRICTS.forEach((d, di) => {
    const home = keeperHome(di);
    if (dist(state.player.x, state.player.y, home.x, home.y) < 150) found = di;
  });
  if (found !== keeperNear) {
    keeperNear = found;
    if (found >= 0) {
      const d = DISTRICTS[found];
      state.keeperLine = `${d.keeper} (${d.name}): “${d.keeperLine}”`;
      state.ledger[found].keeperTalks += 1;
    } else {
      state.keeperLine = '';
    }
  }
}

export function interact() {
  const p = state.player;
  const task = currentTask(state);
  const target = taskTarget(state);
  // parcel first: it is the point of the crossing
  if (dist(p.x, p.y, target.x, target.y) < 120) {
    if (state.taskStage === 'pickup') {
      state.taskStage = 'deliver';
      state.carrying = task.item;
      state.tripDistricts = new Set([districtIndexAt(p.x, p.y)]);
      startTaskClock(state);
      say(state, `Picked up ${task.item} - deliver to ${task.to.name}`);
      sfx.pickup();
      return 'pickup';
    }
    const maths = deliveryMaths(state);
    state.score += maths.total;
    state.bestScore = Math.max(state.bestScore, state.score);
    state.deliveries += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const led = state.ledger[target.district];
    led.deliveries += 1;
    led.bestStreak = Math.max(led.bestStreak, state.streak);
    state.lastMaths = maths;
    say(state, `Delivered! ${fmt(maths.base)} x DAWN ${maths.dawn} x STREAK ${maths.streak} x MODE ${maths.mode} = ${fmt(maths.total)}`, 6);
    sfx.deliver();
    state.taskIndex = (state.taskIndex + 1) % 72;
    state.taskStage = 'pickup';
    state.carrying = null;
    state.tripDistricts = new Set();
    startTaskClock(state);
    return 'deliver';
  }
  // then vehicles: climb in, or climb out
  if (p.vehicle) {
    const v = state.vehicles.find((item) => item.id === p.vehicle);
    p.vehicle = null;
    say(state, `Stepped off the ${v.name} - the valley is yours on foot`);
    sfx.ride();
    return 'dismount';
  }
  for (const v of state.vehicles) {
    if (dist(p.x, p.y, v.x, v.y) < 105) {
      p.vehicle = v.id;
      p.x = v.x;
      p.y = v.y;
      if (v.kind === 'kite') state.kiteSeconds = KITE_FLIGHT_SECONDS;
      say(state, `Riding the ${v.name}. ${v.blurb}`, 5);
      sfx.ride();
      return 'ride';
    }
  }
  say(state, 'Nothing to do here - follow the route ribbon to the red marker');
  return 'none';
}

export function setMode(index) {
  state.mode = clamp(index, 0, MODES.length - 1);
  startTaskClock(state);
  say(state, `${currentMode(state).name}: ${currentMode(state).blurb}`, 5);
  sfx.mode();
}

const input = makeInput(canvas, {
  onKey(key) {
    if (key === 'e' || key === ' ') interact();
    else if (key === 'm' || key === 'tab') {
      state.screen = state.screen === 'atlas' ? 'world' : 'atlas';
    } else if (key === 'p') state.paused = !state.paused;
    else if (key === 'r') {
      state.taskIndex = (state.taskIndex + 1) % 72;
      state.taskStage = 'pickup';
      state.carrying = null;
      state.streak = 0;
      startTaskClock(state);
      say(state, `Fresh parcel: ${currentTask(state).brief}`);
    } else {
      const mode = modeByKey(key);
      if (mode) setMode(MODES.indexOf(mode));
    }
  },
  onClick(x, y) {
    if (state.screen !== 'world') {
      state.screen = 'world';
      return;
    }
    const cam = cameraFor(state);
    state.waypoint = { x: clamp(x + cam.x, 40, WORLD_W - 40), y: clamp(y + cam.y, 40, WORLD_H - 40) };
    state.ledger[districtIndexAt(state.waypoint.x, state.waypoint.y)].waypoints += 1;
    say(state, 'Route plotted through your waypoint - dawn factor counts districts lit');
    sfx.plot();
  },
});

export function draw() {
  if (state.screen === 'atlas') {
    drawAtlas(ctx, state);
  } else {
    drawWorld(ctx, state);
    drawHud(ctx, state);
  }
  const task = currentTask(state);
  status.textContent =
    `Marmalade Atlas. ${DISTRICTS[districtIndexAt(state.player.x, state.player.y)].name}. ` +
    `Task ${task.n} of 72: ${task.brief} Score ${fmt(state.score)}. ` +
    `Landmarks awake ${state.awakened.size} of 36.`;
}

const shot = params.get('shot');
if (shot) stageShot(state, shot);
draw();

if (params.get('selftest')) {
  const result = runSelftest(state, { stepGame, interact, setMode, draw });
  window.__selftest = result;
  document.title = `SELFTEST ${result.pass ? 'PASS' : 'FAIL'} ${result.checks.filter((c) => c.ok).length}/${result.checks.length}`;
  status.textContent = `Selftest ${result.pass ? 'passed' : 'failed'}: ${result.summary}`;
  draw();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) stepGame(dt, input.axis(), input.running());
  else state.time += dt * 0.25; // staged shots keep a gentle shimmer
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__game = { state, stepGame, interact, setMode, draw };
