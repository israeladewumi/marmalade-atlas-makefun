// Wren, the dawn carrier: a small postgirl with an enormous scarf, a
// parcel satchel and a sun she is not allowed to put down. Keepers and
// valley folk share her paper-cut construction so faces read at speed.
import { INK } from './config.js';
import { inkCircle, face } from './canvas-kit.js';

export function drawPerson(ctx, x, y, opts = {}) {
  const s = opts.scale || 1;
  const faceDir = opts.face || 1;
  const bob = opts.moving ? Math.sin((opts.time || 0) * 11) * 2.4 : 0;
  const coat = opts.coat || '#c9184a';
  const hat = opts.hat || '#ffb703';
  const skin = opts.skin || '#8d5524';
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s * faceDir, s);
  // shadow
  ctx.fillStyle = 'rgba(38,49,61,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const stride = opts.moving ? Math.sin((opts.time || 0) * 11) * 9 : 4;
  ctx.beginPath();
  ctx.moveTo(-4, 8);
  ctx.lineTo(-4 - stride * 0.5, 25);
  ctx.moveTo(5, 8);
  ctx.lineTo(5 + stride * 0.5, 25);
  ctx.stroke();
  // coat body, a paper trapezoid
  ctx.beginPath();
  ctx.moveTo(-13, 12);
  ctx.lineTo(-8, -14);
  ctx.lineTo(10, -14);
  ctx.lineTo(15, 12);
  ctx.closePath();
  ctx.fillStyle = coat;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // satchel with a parcel corner showing
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(-19, -4, 15, 13);
  ctx.strokeRect(-19, -4, 15, 13);
  ctx.fillStyle = '#fb8500';
  ctx.fillRect(-15, -9, 9, 7);
  ctx.strokeRect(-15, -9, 9, 7);
  // head and face
  inkCircle(ctx, 2, -27, 13, skin, 3);
  face(ctx, 2, -27, 11, true);
  // hat brim and crown
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.ellipse(2, -37, 18, 5, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(2, -38, 10, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (opts.scarf) {
    // the enormous scarf, streaming behind her direction of travel
    ctx.beginPath();
    ctx.moveTo(-6, -16);
    const wave = Math.sin((opts.time || 0) * 6) * 5;
    ctx.quadraticCurveTo(-34, -20 + wave, -58, -8 + wave);
    ctx.quadraticCurveTo(-34, -2 + wave, -7, -7);
    ctx.closePath();
    ctx.fillStyle = '#ff8500';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-52, -9 + wave);
    ctx.lineTo(-44, -4 + wave);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawVehicle(ctx, v, time) {
  ctx.save();
  ctx.translate(v.x, v.y);
  ctx.scale((v.face || 1) * (v.scale || 1), v.scale || 1);
  ctx.fillStyle = 'rgba(38,49,61,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 24, 46, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  if (v.kind === 'cart') {
    // sunflower trike: two big wheels, a petal canopy, a parcel crate
    for (const wx of [-30, 32]) {
      inkCircle(ctx, wx, 14, 15, '#fff6e3', 3.5);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI + time * 2;
        ctx.beginPath();
        ctx.moveTo(wx, 14);
        ctx.lineTo(wx + Math.cos(a) * 13, 14 + Math.sin(a) * 13);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.moveTo(-42, 12);
    ctx.lineTo(-18, -16);
    ctx.lineTo(34, -16);
    ctx.lineTo(46, 12);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = '#fb8500';
    ctx.fillRect(-40, -34, 30, 20);
    ctx.strokeRect(-40, -34, 30, 20);
    // sunflower canopy with a face
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.save();
      ctx.translate(16 + Math.cos(a) * 24, -40 + Math.sin(a) * 15);
      ctx.rotate(a);
      ctx.fillStyle = '#ffd60a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();
    }
    inkCircle(ctx, 16, -40, 15, '#9c6644', 3);
    face(ctx, 16, -40, 12, true);
  } else if (v.kind === 'boat') {
    // reed boat with a lantern eel curled in the prow
    ctx.beginPath();
    ctx.moveTo(-52, 6);
    ctx.quadraticCurveTo(0, 34, 56, 2);
    ctx.lineTo(42, -12);
    ctx.lineTo(-38, -12);
    ctx.closePath();
    ctx.fillStyle = '#2a9d8f';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.strokeStyle = '#e9c46a';
    ctx.lineWidth = 3;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 13, -10);
      ctx.lineTo(i * 13 + 6, 12);
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, -12);
    ctx.lineTo(4, -58);
    ctx.stroke();
    ctx.fillStyle = '#fff6e3';
    ctx.beginPath();
    ctx.moveTo(4, -58);
    ctx.lineTo(38, -34);
    ctx.lineTo(4, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    inkCircle(ctx, 44, -16, 10, '#80ffdb', 2.5);
    face(ctx, 44, -16, 8, true);
  } else {
    // kite glider: a diamond paper wing on bamboo spars
    const flap = Math.sin(time * 5) * 4;
    ctx.beginPath();
    ctx.moveTo(-64, flap);
    ctx.lineTo(0, -44);
    ctx.lineTo(64, flap);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fillStyle = '#7209b7';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-64, flap);
    ctx.lineTo(64, flap);
    ctx.moveTo(0, -44);
    ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.fillStyle = '#f72585';
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(64, flap);
    ctx.lineTo(0, flap);
    ctx.closePath();
    ctx.fill();
    inkCircle(ctx, 0, -8, 13, '#ffd60a', 2.5);
    face(ctx, 0, -8, 10, true);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.quadraticCurveTo(-18, 48, -34, 42 + flap);
    ctx.stroke();
  }
  ctx.restore();
}
