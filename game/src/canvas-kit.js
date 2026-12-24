// Small drawing helpers in the paper-cut house style: cream panels,
// ink outlines, stitched borders and faces on everything that moves.
import { INK, PAPER } from './config.js';

export function panel(ctx, x, y, w, h, fill = PAPER, radius = 14) {
  ctx.save();
  ctx.fillStyle = 'rgba(38,49,61,0.28)';
  roundRect(ctx, x + 4, y + 5, w, h, radius);
  ctx.fill();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

export function text(ctx, str, x, y, size = 16, colour = INK, align = 'left', weight = 700) {
  ctx.save();
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function wrapText(ctx, str, x, y, maxWidth, size = 15, colour = INK, lineHeight = 19) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  ctx.save();
  ctx.font = `600 ${size}px Georgia, serif`;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  ctx.restore();
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineHeight, size, colour, 'left', 600));
  return lines.length;
}

export function inkCircle(ctx, x, y, r, fill, lineWidth = 3) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

export function face(ctx, x, y, r, happy = true) {
  ctx.save();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x - r * 0.34, y - r * 0.12, Math.max(1.6, r * 0.11), 0, Math.PI * 2);
  ctx.arc(x + r * 0.34, y - r * 0.12, Math.max(1.6, r * 0.11), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.6, r * 0.1);
  ctx.beginPath();
  if (happy) ctx.arc(x, y + r * 0.08, r * 0.42, 0.25, Math.PI - 0.25);
  else ctx.arc(x, y + r * 0.62, r * 0.36, Math.PI + 0.4, -0.4);
  ctx.stroke();
  ctx.restore();
}

export function sunBadge(ctx, x, y, r) {
  ctx.save();
  ctx.strokeStyle = '#fb8500';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.15);
    ctx.lineTo(x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55);
    ctx.stroke();
  }
  inkCircle(ctx, x, y, r, '#ffd60a', 2.5);
  face(ctx, x, y, r * 0.85, true);
  ctx.restore();
}

export function chip(ctx, x, y, label, fill) {
  ctx.save();
  ctx.font = '700 13px Georgia, serif';
  const w = ctx.measureText(label).width + 18;
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, 24, 12);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
  text(ctx, label, x + w / 2, y + 13, 13, INK, 'center', 700);
  return w;
}
