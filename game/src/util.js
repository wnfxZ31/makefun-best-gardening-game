// Small, dependable helpers: maths, colour, paths, leaves and text.
// The game uses no library, so these are the whole toolkit.

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const TAU = Math.PI * 2;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const value = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

function withAlpha(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function shade(hex, amount) {
  const { r, g, b } = hexToRgb(hex);
  const mix = amount < 0 ? 0 : 255;
  const t = Math.abs(amount);
  const to = (v) => Math.round(lerp(v, mix, t));
  return `rgb(${to(r)}, ${to(g)}, ${to(b)})`;
}

function pathRoundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRoundRect(ctx, x, y, w, h, r, fill) {
  pathRoundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeRoundRect(ctx, x, y, w, h, r, stroke, width = 1) {
  pathRoundRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawText(ctx, text, x, y, options = {}) {
  const {
    size = 16,
    font = 'ui',
    weight = 'normal',
    color = '#2e3b2c',
    align = 'left',
    baseline = 'alphabetic',
    alpha = 1,
  } = options;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.font = `${weight} ${size}px ${fontFamily(font)}`;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function measureText(ctx, text, size = 16, font = 'ui', weight = 'normal') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${fontFamily(font)}`;
  const width = ctx.measureText(text).width;
  ctx.restore();
  return width;
}

function fontFamily(kind) {
  if (kind === 'serif') return "Georgia, 'Times New Roman', serif";
  if (kind === 'hand') return "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive";
  return "'Trebuchet MS', 'Gill Sans', Verdana, sans-serif";
}

function ellipse(ctx, x, y, rx, ry, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, TAU);
}

function drawLeaf(ctx, x, y, angle, length, width, fill, veinColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(length * 0.22, -width, length * 0.78, -width, length, 0);
  ctx.bezierCurveTo(length * 0.78, width, length * 0.22, width, 0, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (veinColor) {
    ctx.beginPath();
    ctx.moveTo(length * 0.08, 0);
    ctx.quadraticCurveTo(length * 0.5, width * 0.06, length * 0.92, 0);
    ctx.strokeStyle = veinColor;
    ctx.lineWidth = Math.max(0.7, width * 0.12);
    ctx.stroke();
  }
  ctx.restore();
}

function drawShadow(ctx, x, y, rx, ry, alpha = 0.16) {
  ctx.save();
  ellipse(ctx, x, y, rx, ry);
  ctx.fillStyle = `rgba(48, 52, 31, ${alpha})`;
  ctx.fill();
  ctx.restore();
}

function drawDroplet(ctx, x, y, size, color = '#6fa9c9') {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.85, -size * 0.15, size * 0.8, size * 0.62, 0, size * 0.72);
  ctx.bezierCurveTo(-size * 0.8, size * 0.62, -size * 0.85, -size * 0.15, 0, -size);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-size * 0.22, size * 0.08, size * 0.16, size * 0.24, -0.5, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fill();
  ctx.restore();
}

function drawStar(ctx, x, y, radius, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * TAU - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.35;
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, options) {
  const words = text.split(' ');
  let line = '';
  let offset = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (measureText(ctx, test, options.size, options.font, options.weight) > maxWidth && line) {
      drawText(ctx, line, x, y + offset, options);
      line = word;
      offset += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) drawText(ctx, line, x, y + offset, options);
  return offset;
}
