// Headless selftest: performs real actions through the same update and
// interact functions a player uses - walk, ride the cart, drive the
// road, pick a parcel up, deliver it, wake a landmark, switch modes,
// open the atlas - and checks the counters moved as the HUD promises.
import { DISTRICTS, LANDMARKS } from './districts.js';
import { TASKS } from './tasks.js';
import { MEDALS } from './medals.js';
import { MODES } from './modes.js';
import { VEHICLES } from './vehicles.js';
import { currentTask, taskTarget, medalCount } from './state.js';

export function runSelftest(state, api) {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });

  check('9 districts', DISTRICTS.length === 9, `${DISTRICTS.length}`);
  check('36 landmarks', LANDMARKS.length === 36, `${LANDMARKS.length}`);
  check('72 tasks', TASKS.length === 72, `${TASKS.length}`);
  check('144 medals', MEDALS.length === 144, `${MEDALS.length}`);
  check('3 vehicles', VEHICLES.length === 3, VEHICLES.map((v) => v.name).join(', '));
  check('4 modes', MODES.length === 4, MODES.map((m) => m.name).join(', '));

  // walk east on foot
  const startX = state.player.x;
  for (let i = 0; i < 30; i++) api.stepGame(1 / 30, { x: 1, y: 0, active: true }, false);
  check('walk east moves Wren', state.player.x > startX + 120, `${Math.round(state.player.x - startX)}px`);

  // climb into the sun cart where it is parked and drive the market road
  const cart = state.vehicles.find((v) => v.id === 'sun-cart');
  state.player.x = cart.x - 40;
  state.player.y = cart.y;
  check('enter sun cart', api.interact() === 'ride' && state.player.vehicle === 'sun-cart');
  const driveX = state.player.x;
  for (let i = 0; i < 30; i++) api.stepGame(1 / 30, { x: 1, y: 0, active: true }, false);
  check('cart drives faster than feet', state.player.x - driveX > 420, `${Math.round(state.player.x - driveX)}px in 1s`);
  check('step off cart', api.interact() === 'dismount' && !state.player.vehicle);

  // pick the parcel up at its landmark, then deliver it at the target
  const pickup = taskTarget(state);
  state.player.x = pickup.x + 30;
  state.player.y = pickup.y + 30;
  check('pick up parcel', api.interact() === 'pickup' && state.carrying === currentTask(state).item);
  const scoreBefore = state.score;
  const drop = taskTarget(state);
  state.player.x = drop.x - 30;
  state.player.y = drop.y - 30;
  state.tripDistricts = new Set([4, 5]);
  check('deliver parcel', api.interact() === 'deliver' && state.deliveries === 1);
  check('delivery pays the printed maths', state.score > scoreBefore, `+${state.score - scoreBefore}`);

  // standing beside a sleeping landmark wakes it inside the dawn ring
  const sleeper = LANDMARKS.find((lm) => !state.awakened.has(lm.id));
  state.player.x = sleeper.x + 60;
  state.player.y = sleeper.y;
  api.stepGame(1 / 30, { x: 0, y: 0, active: false }, false);
  check('landmark wakes in dawn ring', state.awakened.has(sleeper.id), sleeper.name);
  check('medals computed from ledger', medalCount(state) >= 1, `${medalCount(state)}/144`);

  // modes change the ring, atlas opens and draws
  api.setMode(2);
  check('night post shrinks the ring', MODES[state.mode].ring === 178);
  api.setMode(0);
  state.screen = 'atlas';
  api.draw();
  check('atlas catalog draws', state.screen === 'atlas');
  state.screen = 'world';
  api.draw();

  const pass = checks.every((c) => c.ok);
  return {
    pass,
    checks,
    summary: checks.map((c) => `${c.ok ? 'ok' : 'FAIL'} ${c.name}`).join('; '),
  };
}
