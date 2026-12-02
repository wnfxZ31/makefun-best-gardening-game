// Every plant is drawn with paths, one crop at a time: a seed tag, a sprout,
// young leaves, a bud, then the ripe thing itself. No sprite sheets, no assets.

const STAGE_HEIGHT = {
  root: [0, 12, 22, 28, 32],
  leaf: [0, 8, 14, 18, 20],
  vine: [0, 15, 30, 44, 52],
  flower: [0, 14, 32, 54, 86],
  gourd: [0, 10, 18, 22, 24],
};

function drawCrop(ctx, crop, stage, x, y, scale = 1, options = {}) {
  if (!crop) return;
  const dim = options.dim ? 0.78 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (options.sway) ctx.rotate(options.sway);
  ctx.globalAlpha = dim;

  drawShadow(ctx, 0, 2, 22, 7, 0.14);

  if (stage <= 0) {
    drawSeedTag(ctx, crop);
  } else if (crop.form === 'root') {
    drawRootCrop(ctx, crop, stage, options);
  } else if (crop.form === 'leaf') {
    drawLeafyCrop(ctx, crop, stage, options);
  } else if (crop.form === 'vine') {
    drawVineCrop(ctx, crop, stage, options);
  } else if (crop.form === 'flower') {
    drawSunflower(ctx, crop, stage, options);
  } else if (crop.form === 'gourd') {
    drawGourd(ctx, crop, stage, options);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// shared pieces

function drawStem(ctx, height, color, width = 3, bend = 0.14) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(height * bend, -height * 0.55, height * bend * 0.35, -height);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawSeedTag(ctx, crop) {
  const rnd = (crop.id.charCodeAt(0) % 7) / 7;
  ctx.save();
  ellipse(ctx, 0, 0, 22, 8);
  ctx.fillStyle = '#8a6747';
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(-3, -3, 4.6, 3.2, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = crop.accent;
  ctx.fill();
  ctx.strokeStyle = withAlpha('#4b3a28', 0.5);
  ctx.lineWidth = 1;
  ctx.stroke();

  // A little wooden plant tag with the crop's colour painted on it.
  ctx.strokeStyle = '#8f7654';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(15, -2);
  ctx.lineTo(17, -26);
  ctx.stroke();
  ctx.save();
  ctx.translate(17, -30);
  ctx.rotate(-0.12 + rnd * 0.1);
  ctx.fillStyle = '#f6ecd4';
  ctx.strokeStyle = '#b9a583';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(-9, -6, 18, 12, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawBulb(ctx, crop, radius, ripe) {
  const rx = radius;
  const ry = radius * 0.78;
  ctx.save();
  ctx.translate(0, -ry * 0.55);
  ellipse(ctx, 0, 0, rx, ry);
  const grad = ctx.createLinearGradient(-rx, -ry, rx, ry);
  grad.addColorStop(0, crop.fruit);
  grad.addColorStop(1, crop.fruitDark);
  ctx.fillStyle = grad;
  ctx.fill();
  if (crop.id === 'turnip') {
    ctx.save();
    ellipse(ctx, 0, 0, rx, ry);
    ctx.clip();
    ctx.fillStyle = crop.accent;
    ctx.fillRect(-rx, -ry, rx * 2, ry * 0.95);
    ctx.restore();
  }
  ellipse(ctx, -rx * 0.3, -ry * 0.28, rx * 0.32, ry * 0.22, -0.5);
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.fill();
  if (ripe) {
    ctx.beginPath();
    ctx.moveTo(0, ry * 0.8);
    ctx.quadraticCurveTo(2, ry * 1.35, -1, ry * 1.7);
    ctx.strokeStyle = crop.fruitDark;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
}

function drawTomatoFruit(ctx, x, y, r, crop) {
  const grad = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r);
  grad.addColorStop(0, '#ef7a63');
  grad.addColorStop(0.55, crop.fruit);
  grad.addColorStop(1, crop.fruitDark);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - r * 0.32, y - r * 0.35, r * 0.22, r * 0.16, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fill();
  // calyx
  ctx.fillStyle = crop.leafDark;
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + Math.cos(a - 0.28) * r * 0.42, y - r + Math.sin(a - 0.28) * r * 0.25 + r * 0.25);
    ctx.lineTo(x + Math.cos(a + 0.28) * r * 0.42, y - r + Math.sin(a + 0.28) * r * 0.25 + r * 0.25);
    ctx.closePath();
    ctx.fill();
  }
}

function drawFlower(ctx, x, y, r, petal, center) {
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, r, r * 0.62, a, 0, Math.PI * 2);
    ctx.fillStyle = petal;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
  ctx.fillStyle = center;
  ctx.fill();
}

// ---------------------------------------------------------------------------
// root crops: radish and turnip

function drawRootCrop(ctx, crop, stage, options) {
  const height = STAGE_HEIGHT.root[stage];
  drawStem(ctx, height * 0.72, crop.leafDark, stage > 2 ? 3 : 2);
  const spread = stage === 1 ? 0.9 : 1.25;
  const count = stage === 1 ? 2 : stage === 2 ? 5 : 7;
  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const angle = -Math.PI / 2 + (t - 0.5) * Math.PI * spread;
    const lift = -height * (0.35 + (i % 3) * 0.12);
    const length = (stage === 1 ? 12 : stage === 2 ? 20 : 25) + (i % 2) * 4;
    drawLeaf(
      ctx,
      Math.sin(angle) * 2,
      lift,
      angle,
      length,
      length * 0.38,
      i % 2 ? crop.leaf : crop.leafDark,
      withAlpha('#2f4a2b', 0.25),
    );
  }
  if (stage >= 3) drawBulb(ctx, crop, stage === 3 ? 6 : 15, stage === 4);
  if (stage === 4) {
    ctx.globalAlpha = 0.9;
    drawStar(ctx, 8, -height - 3, 2.4, options.sunlight ? '#f4d67d' : 'rgba(255,255,255,0.55)');
    ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------------------
// lettuce: a ruffled rosette

function drawLeafyCrop(ctx, crop, stage) {
  const layers = stage === 1 ? 1 : stage === 2 ? 2 : 3;
  const base = stage === 1 ? 5 : stage === 2 ? 8 : 10;
  for (let layer = 0; layer < layers; layer += 1) {
    const count = 6 + layer * 2;
    const length = base + (layers - layer) * 7;
    const color = layer === 0 ? crop.leafDark : layer === 1 ? crop.leaf : crop.fruit;
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + layer * 0.28;
      const x = Math.cos(angle) * 3;
      const y = -4 + Math.sin(angle) * 2.4;
      drawLeaf(ctx, x, y, angle, length, length * 0.34, color, withAlpha('#2f4a2b', 0.18));
    }
  }
  if (stage === 4) {
    ctx.beginPath();
    ctx.arc(0, -7, 9, 0, Math.PI * 2);
    ctx.fillStyle = crop.accent;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-3, -9, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
  }
}

// ---------------------------------------------------------------------------
// pea and tomato: a twining vine

function drawVineCrop(ctx, crop, stage) {
  const height = STAGE_HEIGHT.vine[stage];
  const isPea = crop.id === 'pea';
  if (isPea) {
    ctx.strokeStyle = '#a98c62';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4, 2);
    ctx.lineTo(2, -height - 6);
    ctx.stroke();
  }
  drawStem(ctx, height, crop.leafDark, 3);

  const leafCount = stage === 1 ? 2 : stage === 2 ? 4 : 6;
  for (let i = 0; i < leafCount; i += 1) {
    const y = -height * (0.18 + (i / leafCount) * 0.74);
    const side = i % 2 === 0 ? 1 : -1;
    drawLeaf(
      ctx,
      side * 2,
      y,
      side > 0 ? -0.35 : Math.PI + 0.35,
      isPea ? 13 : 19,
      isPea ? 6 : 9,
      i % 3 === 0 ? crop.leafDark : crop.leaf,
      withAlpha('#2f4a2b', 0.2),
    );
  }

  if (stage === 3) {
    for (let i = 0; i < 3; i += 1) {
      drawFlower(ctx, -8 + i * 8, -height + 2 + (i % 2) * 7, isPea ? 2.7 : 3.2, crop.accent, isPea ? '#f6e7a9' : '#c9862c');
    }
  }

  if (stage === 4) {
    if (isPea) {
      // three fat pods hanging from the vine
      for (let i = 0; i < 3; i += 1) {
        const px = -12 + i * 11;
        const py = -height * 0.42 + i * 6;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(0.25 + i * 0.16);
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.4, 12, 0, 0, Math.PI * 2);
        ctx.fillStyle = crop.fruit;
        ctx.fill();
        ctx.strokeStyle = crop.fruitDark;
        ctx.lineWidth = 1;
        ctx.stroke();
        for (let p = 0; p < 3; p += 1) {
          ctx.beginPath();
          ctx.arc(0, -5 + p * 4.2, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = withAlpha('#e8f6c8', 0.6);
          ctx.fill();
        }
        ctx.restore();
      }
    } else {
      drawTomatoFruit(ctx, -11, -height * 0.55, 9, crop);
      drawTomatoFruit(ctx, 9, -height * 0.4, 10, crop);
      drawTomatoFruit(ctx, 1, -height * 0.16, 8, crop);
      drawTomatoFruit(ctx, 12, -height * 0.72, 7, crop);
    }
  }
}

// ---------------------------------------------------------------------------
// sunflower: a tall stem and one great wheel

function drawSunflower(ctx, crop, stage) {
  const height = STAGE_HEIGHT.flower[stage];
  drawStem(ctx, height, crop.leafDark, stage >= 3 ? 4 : 3, 0.08);

  const leafCount = stage === 1 ? 2 : stage === 2 ? 4 : 5;
  for (let i = 0; i < leafCount; i += 1) {
    const t = 0.16 + (i / leafCount) * 0.66;
    const side = i % 2 === 0 ? 1 : -1;
    drawLeaf(
      ctx,
      0,
      -height * t,
      side > 0 ? -0.15 : Math.PI + 0.15,
      stage === 1 ? 10 : 21 + i * 1.6,
      stage === 1 ? 5 : 10,
      i % 2 ? crop.leaf : crop.leafDark,
      withAlpha('#2f4a2b', 0.22),
    );
  }

  if (stage === 3) {
    ctx.save();
    ctx.translate(0, -height);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#7fa653';
    ctx.fill();
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i - 2) * 0.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4);
      ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 10);
      ctx.strokeStyle = crop.leafDark;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  if (stage === 4) {
    ctx.save();
    ctx.translate(0, -height);
    ctx.rotate(-0.1);
    const petals = 16;
    for (let i = 0; i < petals; i += 1) {
      const a = (i / petals) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(18, 0, 11, 3.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? crop.fruit : '#f7d268';
      ctx.fill();
      ctx.restore();
    }
    const grad = ctx.createRadialGradient(-3, -3, 2, 0, 0, 14);
    grad.addColorStop(0, '#8a5c33');
    grad.addColorStop(1, '#5a3a24');
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 226, 160, 0.28)';
    for (let ring = 0; ring < 3; ring += 1) {
      const count = 6 + ring * 4;
      for (let i = 0; i < count; i += 1) {
        const a = (i / count) * Math.PI * 2 + ring * 0.3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (3 + ring * 3.4), Math.sin(a) * (3 + ring * 3.4), 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// pumpkin: a sprawling vine with a lantern of a fruit

function drawGourd(ctx, crop, stage) {
  if (stage === 1) {
    drawStem(ctx, 10, crop.leafDark, 2.4);
    drawLeaf(ctx, 0, -6, -0.5, 10, 5, crop.leaf, withAlpha('#2f4a2b', 0.2));
    drawLeaf(ctx, 0, -6, Math.PI + 0.5, 10, 5, crop.leafDark, withAlpha('#2f4a2b', 0.2));
    return;
  }

  // The runner: two curving vines along the soil.
  ctx.beginPath();
  ctx.moveTo(-2, -3);
  ctx.bezierCurveTo(-24, -8, -34, 2, -44, -1);
  ctx.moveTo(2, -4);
  ctx.bezierCurveTo(22, -12, 34, -2, 42, -6);
  ctx.strokeStyle = crop.leafDark;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.stroke();

  const leaves = stage === 2 ? 3 : 4;
  const leafSpots = [
    [-30, -7, 13],
    [28, -10, 14],
    [-12, -4, 11],
    [16, -3, 10],
  ];
  for (let i = 0; i < leaves; i += 1) {
    const [lx, ly, size] = leafSpots[i];
    drawLeaf(
      ctx,
      lx,
      ly,
      i % 2 ? -0.7 : Math.PI + 0.7,
      size,
      size * 0.52,
      i % 2 ? crop.leaf : crop.leafDark,
      withAlpha('#2f4a2b', 0.2),
    );
  }

  if (stage === 3) {
    // A squash blossom, wide open for the bees.
    ctx.save();
    ctx.translate(2, -8);
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(-9, -2, -5, -11);
    ctx.quadraticCurveTo(0, -14, 5, -11);
    ctx.quadraticCurveTo(9, -2, 0, 4);
    ctx.fillStyle = crop.accent;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -4, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#c98f2c';
    ctx.fill();
    ctx.restore();
  }

  if (stage === 4) {
    // The pumpkin itself, ribbed and warm.
    ctx.save();
    ctx.translate(14, -1);
    const grad = ctx.createRadialGradient(-7, -9, 2, 0, 0, 20);
    grad.addColorStop(0, '#f09a4d');
    grad.addColorStop(0.6, crop.fruit);
    grad.addColorStop(1, crop.fruitDark);
    ellipse(ctx, 0, 0, 19, 14);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = withAlpha('#8f4519', 0.5);
    ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.ellipse(i * 3.4, 0, 2.2, 13.4, 0, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-2, -13);
    ctx.quadraticCurveTo(0, -21, 5, -22);
    ctx.strokeStyle = '#6d7c3a';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-6, -6, 4, 2.6, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fill();
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// small icons for the seed pouch and basket

function drawSeedIcon(ctx, crop, x, y, size = 20) {
  const scale = size / 40;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (crop.form === 'root') {
    drawBulbIcon(ctx, crop);
  } else if (crop.form === 'leaf') {
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      drawLeaf(ctx, 0, -7, a, 15, 6, i % 2 ? crop.leaf : crop.leafDark, null);
    }
    ctx.beginPath();
    ctx.arc(0, -7, 5, 0, Math.PI * 2);
    ctx.fillStyle = crop.accent;
    ctx.fill();
  } else if (crop.form === 'vine') {
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(2, -8, 0, -18);
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawLeaf(ctx, 0, -9, -0.5, 13, 6, crop.leaf, null);
    drawLeaf(ctx, 0, -13, Math.PI + 0.4, 11, 5, crop.leafDark, null);
    if (crop.id === 'tomato') {
      ctx.beginPath();
      ctx.arc(6, -5, 6, 0, Math.PI * 2);
      ctx.fillStyle = crop.fruit;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(4, -7, 1.7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(5, -3, 3.4, 8, 0.4, 0, Math.PI * 2);
      ctx.fillStyle = crop.fruit;
      ctx.fill();
    }
  } else if (crop.form === 'flower') {
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -8);
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawLeaf(ctx, 0, -2, -0.6, 10, 4, crop.leaf, null);
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 9, -12 + Math.sin(a) * 9, 5, 2, a, 0, Math.PI * 2);
      ctx.fillStyle = crop.fruit;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, -12, 5, 0, Math.PI * 2);
    ctx.fillStyle = crop.accent;
    ctx.fill();
  } else if (crop.form === 'gourd') {
    ctx.beginPath();
    ctx.ellipse(0, 2, 14, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = crop.fruit;
    ctx.fill();
    ctx.strokeStyle = crop.fruitDark;
    ctx.lineWidth = 1;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(i * 4.5, 2, 2, 9, 0, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-1, -8);
    ctx.quadraticCurveTo(0, -13, 4, -14);
    ctx.strokeStyle = '#6d7c3a';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  ctx.restore();
}

function drawBulbIcon(ctx, crop) {
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i - 2) * 0.5;
    drawLeaf(ctx, 0, -8, a, 14, 5, i % 2 ? crop.leaf : crop.leafDark, null);
  }
  ctx.beginPath();
  ctx.ellipse(0, 2, 10, 7.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = crop.id === 'turnip' ? crop.fruit : crop.fruit;
  ctx.fill();
  if (crop.id === 'turnip') {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 2, 10, 7.5, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = crop.accent;
    ctx.fillRect(-10, -6, 20, 7);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.ellipse(-2.5, 0, 2.4, 1.5, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fill();
}

function cropById(id) {
  return CROP_BY_ID[id];
}
