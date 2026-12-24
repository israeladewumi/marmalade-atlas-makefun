// The valley itself: nine paper districts, the road cross, the lantern
// river, seeded props, named landmarks that wake in your dawn ring, the
// dashed route ribbon to your parcel target, keepers, vehicles and Wren.
import { WORLD_W, WORLD_H, CELL_W, CELL_H, INK, PAPER, clamp, dist } from './config.js';
import { DISTRICTS, LANDMARKS, keeperHome } from './districts.js';
import { ROADS, RIVER } from './world-map.js';
import { panel, text, inkCircle, face, sunBadge, roundRect } from './canvas-kit.js';
import { drawPerson, drawVehicle } from './character-wren.js';
import { currentMode, taskTarget } from './state.js';

export function cameraFor(state) {
  return {
    x: clamp(state.player.x - 640, 0, WORLD_W - 1280),
    y: clamp(state.player.y - 360, 0, WORLD_H - 720),
  };
}

function drawGround(ctx, cam) {
  DISTRICTS.forEach((d) => {
    const x = d.col * CELL_W - cam.x;
    const y = d.row * CELL_H - cam.y;
    if (x + CELL_W < 0 || y + CELL_H < 0 || x > 1280 || y > 720) return;
    ctx.fillStyle = d.ground;
    ctx.fillRect(x, y, CELL_W, CELL_H);
    // risograph speckle: offset dot rows in the alternate tone
    ctx.fillStyle = d.groundAlt;
    for (let gy = 26; gy < CELL_H; gy += 52) {
      for (let gx = 26 + ((gy / 52) % 2) * 26; gx < CELL_W; gx += 52) {
        ctx.beginPath();
        ctx.arc(x + gx, y + gy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(38,49,61,0.55)';
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 10]);
    ctx.strokeRect(x + 3, y + 3, CELL_W - 6, CELL_H - 6);
    ctx.setLineDash([]);
    // district name stitched into the corner of the paper
    panel(ctx, x + 18, y + 16, 252, 40, PAPER, 10);
    text(ctx, d.name.toUpperCase(), x + 144, y + 37, 17, INK, 'center', 800);
  });
}

function drawRiverAndRoads(ctx, cam, time) {
  // river first, so bridges and roads sit on top of it
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  RIVER.forEach(([x, y], i) => (i ? ctx.lineTo(x - cam.x, y - cam.y) : ctx.moveTo(x - cam.x, y - cam.y)));
  ctx.strokeStyle = INK;
  ctx.lineWidth = 122;
  ctx.stroke();
  ctx.strokeStyle = '#4361ee';
  ctx.lineWidth = 112;
  ctx.stroke();
  ctx.strokeStyle = '#90e0ef';
  ctx.lineWidth = 34;
  ctx.setLineDash([46, 38]);
  ctx.lineDashOffset = -time * 46;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  for (const r of ROADS) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r.x1 - cam.x, r.y1 - cam.y);
    ctx.lineTo(r.x2 - cam.x, r.y2 - cam.y);
    ctx.strokeStyle = INK;
    ctx.lineWidth = r.w + 8;
    ctx.stroke();
    ctx.strokeStyle = '#f7e3b0';
    ctx.lineWidth = r.w;
    ctx.stroke();
    ctx.strokeStyle = '#c9184a';
    ctx.lineWidth = 5;
    ctx.setLineDash([30, 26]);
    ctx.stroke();
    ctx.restore();
  }
}

function drawProp(ctx, p, cam) {
  const x = p.x - cam.x;
  const y = p.y - cam.y;
  if (x < -70 || y < -90 || x > 1350 || y > 810) return;
  const d = DISTRICTS[p.district];
  const s = p.s;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p.flip * s, s);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = INK;
  if (p.kind === 'house') {
    ctx.fillStyle = PAPER;
    ctx.fillRect(-24, -26, 48, 38);
    ctx.strokeRect(-24, -26, 48, 38);
    ctx.beginPath();
    ctx.moveTo(-30, -26);
    ctx.lineTo(0, -50);
    ctx.lineTo(30, -26);
    ctx.closePath();
    ctx.fillStyle = d.roof;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd60a';
    ctx.fillRect(-7, -8, 14, 20);
    ctx.strokeRect(-7, -8, 14, 20);
  } else if (p.kind === 'stall' || p.kind === 'stalls') {
    ctx.fillStyle = '#fff6e3';
    ctx.fillRect(-26, -8, 52, 24);
    ctx.strokeRect(-26, -8, 52, 24);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? d.accent : '#ffd60a';
      ctx.beginPath();
      ctx.moveTo(-30 + i * 12, -8);
      ctx.lineTo(-24 + i * 12, -30);
      ctx.lineTo(-12 + i * 12, -30);
      ctx.lineTo(-18 + i * 12, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    inkCircle(ctx, -12, 2, 7, '#fb8500', 2);
    inkCircle(ctx, 4, 2, 7, '#c9184a', 2);
    inkCircle(ctx, 18, 2, 7, '#2a9d8f', 2);
  } else if (p.kind === 'lamp') {
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(0, -34);
    ctx.stroke();
    inkCircle(ctx, 0, -42, 11, '#ffd60a', 2.5);
    face(ctx, 0, -42, 9, true);
  } else if (p.kind === 'boat') {
    ctx.beginPath();
    ctx.moveTo(-30, 8);
    ctx.quadraticCurveTo(0, 24, 32, 4);
    ctx.lineTo(22, -8);
    ctx.lineTo(-20, -8);
    ctx.closePath();
    ctx.fillStyle = d.accent;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(0, -44);
    ctx.lineTo(20, -16);
    ctx.closePath();
    ctx.fillStyle = PAPER;
    ctx.fill();
    ctx.stroke();
  } else if (p.kind === 'salt' || p.kind === 'dune') {
    ctx.beginPath();
    ctx.moveTo(-38, 14);
    ctx.quadraticCurveTo(0, -26, 40, 14);
    ctx.closePath();
    ctx.fillStyle = p.kind === 'salt' ? '#ffffff' : '#f4a261';
    ctx.fill();
    ctx.stroke();
    inkCircle(ctx, 8, -6, 6, '#ffd60a', 2);
  } else if (p.kind === 'reed') {
    ctx.strokeStyle = '#2d6a4f';
    ctx.lineWidth = 4;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 9, 16);
      ctx.quadraticCurveTo(i * 11, -16, i * 14, -38 - Math.abs(i) * -4);
      ctx.stroke();
    }
    inkCircle(ctx, 16, -30, 8, '#80ffdb', 2);
    face(ctx, 16, -30, 6, true);
  } else if (p.kind === 'pot') {
    ctx.beginPath();
    ctx.moveTo(-16, -22);
    ctx.quadraticCurveTo(-26, 8, -10, 16);
    ctx.lineTo(12, 16);
    ctx.quadraticCurveTo(26, 6, 15, -22);
    ctx.closePath();
    ctx.fillStyle = '#bc4749';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2cc8f';
    ctx.fillRect(-17, -28, 34, 8);
    ctx.strokeRect(-17, -28, 34, 8);
  } else {
    // trees of every district flavour: pine, plum, snowpine, plain
    ctx.fillStyle = '#7f5539';
    ctx.fillRect(-4, -6, 8, 22);
    ctx.strokeRect(-4, -6, 8, 22);
    const leaf = p.kind === 'plum' ? '#9d4edd' : p.kind === 'snowpine' ? '#caf0f8' : d.accent;
    if (p.kind === 'pine' || p.kind === 'snowpine') {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-26 + i * 5, -4 - i * 18);
        ctx.lineTo(0, -38 - i * 18);
        ctx.lineTo(26 - i * 5, -4 - i * 18);
        ctx.closePath();
        ctx.fillStyle = leaf;
        ctx.fill();
        ctx.stroke();
      }
    } else {
      inkCircle(ctx, 0, -30, 25, leaf, 2.5);
      inkCircle(ctx, -18, -16, 16, leaf, 2.5);
      inkCircle(ctx, 18, -16, 16, leaf, 2.5);
      if (p.kind === 'plum') {
        inkCircle(ctx, -10, -34, 5, '#ff8fab', 1.5);
        inkCircle(ctx, 12, -24, 5, '#ff8fab', 1.5);
      }
      face(ctx, 0, -30, 15, true);
    }
  }
  ctx.restore();
}

function drawLandmark(ctx, state, lm, cam, time) {
  const x = lm.x - cam.x;
  const y = lm.y - cam.y;
  if (x < -160 || y < -180 || x > 1440 || y > 900) return;
  const d = DISTRICTS[lm.district];
  const awake = state.awakened.has(lm.id);
  const target = taskTarget(state);
  const isTarget = target && target.id === lm.id;
  const near = dist(state.player.x, state.player.y, lm.x, lm.y) < 620;
  ctx.save();
  ctx.translate(x, y);
  // plinth
  ctx.fillStyle = 'rgba(38,49,61,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 44, 62, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = awake ? PAPER : '#b8c0cc';
  const roof = awake ? d.roof : '#7d8597';
  const accent = awake ? d.accent : '#8a94a6';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  // tower body shared by most landmark kinds, dressed per icon
  ctx.fillStyle = body;
  ctx.fillRect(-34, -58, 68, 100);
  ctx.strokeRect(-34, -58, 68, 100);
  ctx.beginPath();
  ctx.moveTo(-44, -58);
  ctx.lineTo(0, -102);
  ctx.lineTo(44, -58);
  ctx.closePath();
  ctx.fillStyle = roof;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = awake ? '#ffd60a' : '#d7dde8';
  ctx.fillRect(-12, 4, 24, 38);
  ctx.strokeRect(-12, 4, 24, 38);
  inkCircle(ctx, 0, -30, 15, awake ? '#ffd60a' : '#d7dde8', 3);
  face(ctx, 0, -30, 12, awake);
  if (lm.icon === 'lighthouse' || lm.icon === 'bell' || lm.icon === 'clock') {
    ctx.fillStyle = accent;
    ctx.fillRect(-34, -14, 68, 12);
    ctx.strokeRect(-34, -14, 68, 12);
  }
  if (lm.icon === 'dome' || lm.icon === 'cathedral' || lm.icon === 'shrine') {
    ctx.beginPath();
    ctx.arc(0, -84, 27, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.stroke();
  }
  if (lm.icon === 'kite' || lm.icon === 'sails' || lm.icon === 'harp') {
    ctx.beginPath();
    ctx.moveTo(0, -102);
    ctx.lineTo(38, -136);
    ctx.lineTo(10, -96);
    ctx.closePath();
    ctx.fillStyle = awake ? '#f72585' : '#98a2b3';
    ctx.fill();
    ctx.stroke();
  }
  if (lm.icon === 'tree' || lm.icon === 'hollow' || lm.icon === 'gate') {
    inkCircle(ctx, -46, -34, 24, awake ? '#2a9d8f' : '#8a94a6', 3);
    inkCircle(ctx, 46, -34, 24, awake ? '#2a9d8f' : '#8a94a6', 3);
  }
  if (awake) sunBadge(ctx, 42, -92, 13);
  ctx.restore();
  if (near || isTarget) {
    const label = `${awake ? '☀ ' : ''}${lm.name}`;
    ctx.save();
    ctx.font = '800 16px Georgia, serif';
    const w = ctx.measureText(label).width + 26;
    ctx.restore();
    panel(ctx, x - w / 2, y + 52, w, 32, isTarget ? '#ffd60a' : PAPER, 9);
    text(ctx, label, x, y + 69, 16, INK, 'center', 800);
  }
  if (isTarget) {
    const bobY = y - 150 + Math.sin(time * 4) * 7;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, bobY + 30);
    ctx.lineTo(x - 17, bobY);
    ctx.lineTo(x + 17, bobY);
    ctx.closePath();
    ctx.fillStyle = '#c9184a';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
    panel(ctx, x - 86, bobY - 44, 172, 36, '#c9184a', 10);
    text(ctx, state.taskStage === 'pickup' ? 'PICK UP HERE' : 'DELIVER HERE', x, bobY - 25, 17, '#ffffff', 'center', 800);
  }
}

function drawRoute(ctx, state, cam, time) {
  const target = taskTarget(state);
  const px = state.player.x - cam.x;
  const py = state.player.y - cam.y;
  const points = [{ x: px, y: py }];
  if (state.waypoint) points.push({ x: state.waypoint.x - cam.x, y: state.waypoint.y - cam.y });
  points.push({ x: target.x - cam.x, y: target.y - cam.y });
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.strokeStyle = INK;
  ctx.lineWidth = 11;
  ctx.setLineDash([4, 22]);
  ctx.lineDashOffset = -time * 60;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#ffd60a';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.setLineDash([]);
  // chevrons marching along the route
  for (let s = 0; s < points.length - 1; s++) {
    const a = points[s];
    const b = points[s + 1];
    const len = dist(a.x, a.y, b.x, b.y);
    const steps = Math.floor(len / 92);
    for (let i = 1; i <= steps; i++) {
      const t = i / (steps + 1);
      const cx = a.x + (b.x - a.x) * t;
      const cy = a.y + (b.y - a.y) * t;
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-7, -9);
      ctx.lineTo(-7, 9);
      ctx.closePath();
      ctx.fillStyle = '#c9184a';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
  if (state.waypoint) {
    const wx = state.waypoint.x - cam.x;
    const wy = state.waypoint.y - cam.y;
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx, wy - 44);
    ctx.stroke();
    ctx.fillStyle = '#4361ee';
    ctx.beginPath();
    ctx.moveTo(wx, wy - 44);
    ctx.lineTo(wx + 30, wy - 34);
    ctx.lineTo(wx, wy - 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export function drawWorld(ctx, state) {
  const cam = cameraFor(state);
  const time = state.time;
  ctx.fillStyle = '#2b3a67';
  ctx.fillRect(0, 0, 1280, 720);
  drawGround(ctx, cam);
  drawRiverAndRoads(ctx, cam, time);
  const sortedProps = [...state.props].sort((a, b) => a.y - b.y);
  for (const p of sortedProps) drawProp(ctx, p, cam);
  for (const lm of LANDMARKS) drawLandmark(ctx, state, lm, cam, time);
  drawRoute(ctx, state, cam, time);
  // keepers at home in each district
  DISTRICTS.forEach((d, di) => {
    const home = keeperHome(di);
    const x = home.x - cam.x;
    const y = home.y - cam.y;
    if (x < -60 || y < -80 || x > 1340 || y > 800) return;
    drawPerson(ctx, x, y, {
      scale: 1.05, face: di % 2 ? -1 : 1, coat: d.keeperCoat, hat: d.keeperHat,
      skin: di % 3 === 0 ? '#5c3a21' : '#c68642', time,
    });
    if (dist(state.player.x, state.player.y, home.x, home.y) < 430) {
      panel(ctx, x - 74, y - 96, 148, 30, PAPER, 9);
      text(ctx, d.keeper, x, y - 80, 15, INK, 'center', 800);
    }
  });
  // parked vehicles, then Wren (riding or on foot)
  for (const v of state.vehicles) {
    if (state.player.vehicle === v.id) continue;
    const vv = { ...v, x: v.x - cam.x, y: v.y - cam.y };
    if (vv.x < -110 || vv.y < -110 || vv.x > 1390 || vv.y > 830) continue;
    drawVehicle(ctx, vv, time);
    if (dist(state.player.x, state.player.y, v.x, v.y) < 430) {
      panel(ctx, vv.x - 72, vv.y - 92, 144, 30, '#caf0f8', 9);
      text(ctx, `${v.name} · E`, vv.x, vv.y - 76, 15, INK, 'center', 800);
    }
  }
  const px = state.player.x - cam.x;
  const py = state.player.y - cam.y;
  if (state.player.vehicle) {
    const v = state.vehicles.find((item) => item.id === state.player.vehicle);
    drawVehicle(ctx, { ...v, x: px, y: py, face: state.player.face, scale: 1.22 }, time);
    drawPerson(ctx, px + (v.kind === 'boat' ? -26 : 4), py - 42, {
      scale: 1.05, face: state.player.face, moving: false, scarf: true, time,
    });
  } else {
    drawPerson(ctx, px, py, {
      scale: 1.28, face: state.player.face, moving: state.player.moving, scarf: true, time,
    });
  }
  // the dawn ring: warm light around Wren, indigo night beyond it
  const ring = currentMode(state).ring;
  const grad = ctx.createRadialGradient(px, py, ring * 0.55, px, py, ring * 1.45);
  grad.addColorStop(0, 'rgba(255,183,3,0.10)');
  grad.addColorStop(0.62, 'rgba(255,133,0,0.05)');
  grad.addColorStop(0.78, 'rgba(27,38,84,0.34)');
  grad.addColorStop(1, 'rgba(19,27,64,0.52)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,214,10,0.95)';
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 12]);
  ctx.lineDashOffset = -time * 36;
  ctx.beginPath();
  ctx.arc(px, py, ring, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // sun rays on the ring itself
  ctx.strokeStyle = 'rgba(251,133,0,0.9)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + time * 0.12;
    ctx.beginPath();
    ctx.moveTo(px + Math.cos(a) * (ring + 8), py + Math.sin(a) * (ring + 8));
    ctx.lineTo(px + Math.cos(a) * (ring + 26), py + Math.sin(a) * (ring + 26));
    ctx.stroke();
  }
  ctx.restore();
  sunBadge(ctx, px + 44, py - 74, 17);
  return cam;
}
