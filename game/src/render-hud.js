// The heads-up display and the atlas catalog screen. The HUD always
// prints the one rule, the live task, the route distance, the score
// maths and the progression counters, because that is the game.
import { INK, PAPER, HOOK, WORLD_W, WORLD_H, CELL_W, CELL_H, fmt, dist, districtIndexAt } from './config.js';
import { DISTRICTS, LANDMARKS } from './districts.js';
import { MODES } from './modes.js';
import { MEDALS, FEATS } from './medals.js';
import { panel, text, wrapText, chip, inkCircle, sunBadge, roundRect } from './canvas-kit.js';
import { currentMode, currentTask, taskTarget, deliveryMaths, medalCount } from './state.js';
import { RIVER } from './world-map.js';

function clockLabel(seconds) {
  if (!seconds) return 'NO CLOCK';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function drawMinimap(ctx, state, x, y, w, h) {
  panel(ctx, x - 6, y - 34, w + 12, h + 44, PAPER, 12);
  text(ctx, 'VALLEY MAP · 9 DISTRICTS', x + w / 2, y - 17, 14, INK, 'center', 800);
  const sx = w / WORLD_W;
  const sy = h / WORLD_H;
  DISTRICTS.forEach((d) => {
    ctx.fillStyle = d.ground;
    ctx.fillRect(x + d.col * CELL_W * sx, y + d.row * CELL_H * sy, CELL_W * sx, CELL_H * sy);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + d.col * CELL_W * sx, y + d.row * CELL_H * sy, CELL_W * sx, CELL_H * sy);
  });
  ctx.save();
  ctx.beginPath();
  RIVER.forEach(([rx, ry], i) => (i ? ctx.lineTo(x + rx * sx, y + ry * sy) : ctx.moveTo(x + rx * sx, y + ry * sy)));
  ctx.strokeStyle = '#4361ee';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
  for (const lm of LANDMARKS) {
    const awake = state.awakened.has(lm.id);
    inkCircle(ctx, x + lm.x * sx, y + lm.y * sy, awake ? 5 : 3.5, awake ? '#ffd60a' : '#ffffff', 1.5);
  }
  const target = taskTarget(state);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + state.player.x * sx, y + state.player.y * sy);
  if (state.waypoint) ctx.lineTo(x + state.waypoint.x * sx, y + state.waypoint.y * sy);
  ctx.lineTo(x + target.x * sx, y + target.y * sy);
  ctx.strokeStyle = '#c9184a';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 5]);
  ctx.stroke();
  ctx.restore();
  inkCircle(ctx, x + target.x * sx, y + target.y * sy, 8, '#c9184a', 2);
  text(ctx, '!', x + target.x * sx, y + target.y * sy + 1, 13, '#ffffff', 'center', 800);
  sunBadge(ctx, x + state.player.x * sx, y + state.player.y * sy, 9);
}

export function drawHud(ctx, state) {
  const mode = currentMode(state);
  const task = currentTask(state);
  const target = taskTarget(state);
  const maths = deliveryMaths(state);
  const di = districtIndexAt(state.player.x, state.player.y);
  const metres = Math.round(dist(state.player.x, state.player.y, target.x, target.y) / 10);

  // title and one-rule hook plate
  panel(ctx, 16, 14, 646, 74, '#26313d', 14);
  text(ctx, 'MARMALADE ATLAS', 36, 40, 30, '#ffd60a', 'left', 800);
  text(ctx, HOOK, 36, 70, 15, '#ffffff', 'left', 800);
  chip(ctx, 486, 24, `${mode.name.toUpperCase()} x${mode.multiplier}`, '#ffd60a');

  // score and progression counters, top right of the hook plate
  panel(ctx, 676, 14, 300, 74, PAPER, 14);
  text(ctx, `SCORE ${fmt(state.score)}`, 692, 38, 24, INK, 'left', 800);
  text(ctx, `MEDALS ${medalCount(state)}/144 · LANDMARKS ${state.awakened.size}/36`, 692, 66, 15, '#9d0208', 'left', 800);
  drawMinimap(ctx, state, 1006, 52, 252, 168);

  // live task card, left
  panel(ctx, 16, 102, 356, 196, PAPER, 14);
  ctx.fillStyle = '#c9184a';
  roundRect(ctx, 16, 102, 356, 38, 12);
  ctx.fill();
  text(ctx, `DAWN TASK ${task.n}/72 · ${state.taskStage === 'pickup' ? 'PICK UP' : 'DELIVER'}`, 32, 122, 17, '#ffffff', 'left', 800);
  wrapText(ctx, task.brief, 32, 160, 324, 16, INK, 21);
  text(ctx, `ROUTE ${metres} m → ${target.name}`, 32, 228, 16, '#023e8a', 'left', 800);
  text(ctx, `CLOCK ${clockLabel(state.taskClock)} · STREAK x${maths.streak} · ${DISTRICTS[di].name.toUpperCase()}`, 32, 254, 13, INK, 'left', 700);
  text(ctx, state.carrying ? `CARRYING: ${state.carrying}` : 'HANDS EMPTY - FOLLOW THE RIBBON', 32, 278, 14, '#9d0208', 'left', 800);

  // score maths plate, bottom left: paid exactly as printed
  panel(ctx, 16, 606, 640, 98, '#26313d', 14);
  text(ctx, 'DELIVERY MATHS, PAID AS PRINTED', 34, 628, 14, '#ffd60a', 'left', 800);
  text(
    ctx,
    `${fmt(maths.base)} x DAWN ${maths.dawn} x STREAK ${maths.streak} x MODE ${maths.mode} + CLOCK ${fmt(maths.clockBonus)} = ${fmt(maths.total)}`,
    34, 658, 21, '#ffffff', 'left', 800,
  );
  text(ctx, 'DAWN = districts your ring lights on the carry. Longer lit routes pay more.', 34, 686, 14, '#caf0f8', 'left', 600);

  // travel plate, bottom right
  panel(ctx, 676, 606, 588, 98, PAPER, 14);
  const ride = state.player.vehicle
    ? state.vehicles.find((v) => v.id === state.player.vehicle).name.toUpperCase()
    : 'ON FOOT';
  text(ctx, `CROSSING BY: ${ride} · DELIVERIES ${state.deliveries} · STAMPS ${state.stamps.size}/36`, 694, 630, 17, INK, 'left', 800);
  text(ctx, 'WASD / arrows move · Shift run · E pick up, deliver, ride · Click plot route', 694, 658, 15, INK, 'left', 600);
  text(ctx, 'M atlas of 36 landmarks + 144 medals · 1-4 modes · R new parcel · P pause', 694, 684, 15, INK, 'left', 600);

  if (state.toast && state.time < state.toastUntil) {
    panel(ctx, 372, 452, 536, 52, '#ffd60a', 14);
    text(ctx, state.toast, 640, 479, 19, INK, 'center', 800);
  }
  if (state.keeperLine) {
    panel(ctx, 300, 512, 680, 74, PAPER, 14);
    wrapText(ctx, state.keeperLine, 322, 538, 636, 16, INK, 21);
  }
  if (state.paused) {
    panel(ctx, 440, 300, 400, 110, PAPER, 16);
    text(ctx, 'PAUSED', 640, 338, 34, INK, 'center', 800);
    text(ctx, 'Press P to carry the dawn again', 640, 378, 17, INK, 'center', 600);
  }
}

export function drawAtlas(ctx, state) {
  ctx.fillStyle = '#f3e5c8';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 18, 14, 1244, 72, '#26313d', 14);
  text(ctx, 'MARMALADE ATLAS · THE WHOLE VALLEY ON ONE PAGE', 40, 42, 27, '#ffd60a', 'left', 800);
  text(ctx, `${HOOK} · MEDALS ${medalCount(state)}/144 · LANDMARKS AWAKE ${state.awakened.size}/36 · SCORE ${fmt(state.score)}`, 40, 70, 15, '#ffffff', 'left', 800);

  // big map, left
  drawMinimap(ctx, state, 40, 142, 470, 313);
  panel(ctx, 34, 500, 482, 196, PAPER, 14);
  text(ctx, 'HOW THE VALLEY PAYS', 54, 526, 18, '#9d0208', 'left', 800);
  const maths = deliveryMaths(state);
  wrapText(ctx, `Delivery = base x dawn districts lit x streak x mode + clock bonus. Right now: ${fmt(maths.base)} x ${maths.dawn} x ${maths.streak} x ${maths.mode} + ${fmt(maths.clockBonus)} = ${fmt(maths.total)}. Cross more districts with the parcel lit and the dawn factor grows.`, 54, 554, 442, 15, INK, 20);
  text(ctx, '72 DAWN TASKS: 8 parcels posted in every district', 54, 606, 15, INK, 'left', 800);
  text(ctx, 'Cross on foot, or ride: SUN CART loves roads,', 54, 632, 15, INK, 'left', 600);
  text(ctx, 'REED BOAT loves the river, KITE GLIDER flies 20s.', 54, 654, 15, INK, 'left', 600);
  text(ctx, 'FOOT · SUN CART · REED BOAT · KITE GLIDER', 54, 682, 14, '#023e8a', 'left', 800);

  // district catalog, right: every landmark named, awake ones sun-stamped
  let y = 104;
  DISTRICTS.forEach((d, di) => {
    const x = 536 + (di % 3) * 240;
    const yy = y + Math.floor(di / 3) * 150;
    panel(ctx, x, yy, 228, 138, PAPER, 12);
    ctx.fillStyle = d.ground;
    roundRect(ctx, x, yy, 228, 34, 10);
    ctx.fill();
    text(ctx, d.name.toUpperCase(), x + 12, yy + 18, 14, INK, 'left', 800);
    d.landmarks.forEach(([name], li) => {
      const lm = LANDMARKS[di * 4 + li];
      const awake = state.awakened.has(lm.id);
      text(ctx, `${awake ? '☀' : '○'} ${name}`, x + 12, yy + 54 + li * 20, 13.5, awake ? '#9d0208' : INK, 'left', awake ? 800 : 600);
    });
  });

  // modes and medal feats strip
  panel(ctx, 536, 566, 726, 130, '#26313d', 14);
  text(ctx, '4 MODES', 556, 590, 16, '#ffd60a', 'left', 800);
  MODES.forEach((m, i) => {
    text(ctx, `${m.key} ${m.name} x${m.multiplier} · ring ${m.ring}`, 556 + (i % 2) * 360, 618 + Math.floor(i / 2) * 24, 14, '#ffffff', 'left', 700);
  });
  text(ctx, `144 MEDALS = 16 FEATS x 9 DISTRICTS: ${FEATS.slice(0, 4).map((f) => f[0]).join(' · ')} …`, 556, 676, 13.5, '#caf0f8', 'left', 700);
  text(ctx, 'Press M to return to the valley', 900, 556, 15, INK, 'center', 800);
  void MEDALS;
}
