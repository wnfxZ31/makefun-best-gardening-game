// The hollow itself: wall, gate, lawn, nine raised beds, the rain barrel, the
// wheelbarrow, the gardener and the weather. Drawn back to front, every frame.

function buildLayout() {
  const beds = [];
  BED_ROWS.forEach((row, r) => {
    BED_COLUMNS.forEach((col, c) => {
      const i = r * 3 + c;
      const w = row.width;
      const h = row.height;
      beds[i] = {
        index: i,
        x: col - w / 2,
        y: row.cy - h / 2,
        w,
        h,
        cx: col,
        cy: row.cy,
        scale: row.scale,
        row: r,
        col: c,
      };
    });
  });
  return {
    beds,
    endDay: { x: 796, y: 656, w: 184, h: 50 },
    refill: { x: 300, y: 556, w: 252, h: 84 },
    seedRows: Array.from({ length: 7 }, (_, i) => ({
      x: 34,
      y: 170 + i * 48,
      w: 232,
      h: 44,
    })),
  };
}

function bedAtPoint(state, x, y) {
  const layout = state.layout;
  if (!layout) return -1;
  for (let i = layout.beds.length - 1; i >= 0; i -= 1) {
    const b = layout.beds[i];
    if (x >= b.x - 6 && x <= b.x + b.w + 6 && y >= b.y - 14 && y <= b.y + b.h + 10) return i;
  }
  return -1;
}

function nearestBedTo(state, x, y) {
  let best = -1;
  let bestDistance = 150;
  for (const bed of state.beds) {
    if (!bed.cx) continue;
    const distance = Math.hypot(bed.cx - x, (bed.cy + 10) - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = bed.index;
    }
  }
  return best;
}

function drawScene(ctx, state) {
  const season = SEASONS[state.season];
  if (!state.layout) state.layout = buildLayout();
  state.beds.forEach((bed, i) => {
    const spot = state.layout.beds[i];
    bed.cx = spot.cx;
    bed.cy = spot.cy;
    bed.scale = spot.scale;
  });

  drawSky(ctx, state, season);
  drawDistantHills(ctx, state, season);
  drawWall(ctx, state, season);
  drawGround(ctx, state, season);
  drawGardenEdges(ctx, state, season);
  drawRainBarrel(ctx, state, season);
  drawWheelbarrow(ctx, state, season);
  drawLantern(ctx, 300, 438, state, season);
  drawLantern(ctx, 978, 430, state, season);

  for (const row of [0, 1, 2]) {
    for (let c = 0; c < 3; c += 1) {
      const i = row * 3 + c;
      drawBed(ctx, state, state.layout.beds[i], season);
    }
  }

  drawGardener(ctx, state, season);
  drawForeground(ctx, state, season);
  drawWeatherOverlay(ctx, state, season);
}

// ---------------------------------------------------------------------------
// sky, hills and wall

function drawSky(ctx, state, season) {
  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, season.skyTop);
  sky.addColorStop(1, season.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 340);

  const sunX = 640;
  const sunY = 92;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 110);
  glow.addColorStop(0, 'rgba(255, 246, 205, 0.9)');
  glow.addColorStop(0.4, 'rgba(255, 235, 170, 0.28)');
  glow.addColorStop(1, 'rgba(255, 235, 170, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 120, sunY - 120, 240, 240);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, TAU);
  ctx.fillStyle = season.name === 'Winter' ? '#f3efe2' : '#f8e6ab';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(sunX - 8, sunY - 8, 20, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fill();

  drawCloud(ctx, 372, 86, 1.1, 0.9);
  drawCloud(ctx, 872, 68, 0.9, 0.8);
  drawCloud(ctx, 1060, 118, 0.7, 0.55);
  drawCloud(ctx, 160, 140, 0.6, 0.45);
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fdf7e8';
  ellipse(ctx, x - 26 * scale, y + 4 * scale, 26 * scale, 12 * scale);
  ctx.fill();
  ellipse(ctx, x + 6 * scale, y - 6 * scale, 30 * scale, 16 * scale);
  ctx.fill();
  ellipse(ctx, x + 38 * scale, y + 4 * scale, 24 * scale, 11 * scale);
  ctx.fill();
  ctx.restore();
}

function drawDistantHills(ctx, state, season) {
  ctx.beginPath();
  ctx.moveTo(0, 274);
  ctx.bezierCurveTo(160, 220, 300, 248, 470, 238);
  ctx.bezierCurveTo(660, 226, 790, 254, 960, 236);
  ctx.bezierCurveTo(1100, 222, 1200, 246, 1280, 232);
  ctx.lineTo(1280, 320);
  ctx.lineTo(0, 320);
  ctx.closePath();
  ctx.fillStyle = season.hill;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 286);
  ctx.bezierCurveTo(220, 262, 360, 284, 560, 272);
  ctx.bezierCurveTo(730, 262, 890, 286, 1080, 268);
  ctx.bezierCurveTo(1170, 260, 1230, 272, 1280, 264);
  ctx.lineTo(1280, 330);
  ctx.lineTo(0, 330);
  ctx.closePath();
  ctx.fillStyle = shade(season.hill, -0.08);
  ctx.fill();
}

function drawWall(ctx, state, season) {
  const top = 214;
  const bottom = 290;
  const left = 268;
  const right = 1012;

  // the little cottage roof peeking over the right wall
  ctx.save();
  ctx.fillStyle = '#e6d3b0';
  ctx.fillRect(842, 158, 122, 62);
  ctx.beginPath();
  ctx.moveTo(828, 160);
  ctx.lineTo(903, 120);
  ctx.lineTo(978, 160);
  ctx.closePath();
  ctx.fillStyle = '#a4654b';
  ctx.fill();
  ctx.fillRect(918, 182, 22, 38);
  ctx.fillStyle = '#7b8c6b';
  ctx.fillRect(854, 174, 24, 22);
  ctx.strokeStyle = 'rgba(80, 62, 44, 0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(854, 174, 24, 22);
  ctx.restore();

  // trees behind the wall
  drawTree(ctx, 318, 206, 1.05, season);
  drawTree(ctx, 968, 204, 0.9, season);

  // wall body
  const wallGrad = ctx.createLinearGradient(0, top, 0, bottom);
  wallGrad.addColorStop(0, '#d9c7a4');
  wallGrad.addColorStop(1, '#bfa982');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(left, top, right - left, bottom - top);

  // stone courses
  const rand = mulberry32(hashString(`wall-${state.season}`));
  for (let row = 0; row < 4; row += 1) {
    const y = top + row * 19;
    const offset = row % 2 ? 18 : 0;
    for (let x = left + offset; x < right - 8; x += 40) {
      const w = 30 + rand() * 14;
      const h = 14 + rand() * 3;
      ctx.beginPath();
      ctx.roundRect(x, y + 1, Math.min(w, right - 6 - x), h, 3);
      ctx.fillStyle = row % 2 ? 'rgba(255,255,255,0.13)' : 'rgba(120, 96, 66, 0.1)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 96, 66, 0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // mossy base
  ctx.fillStyle = 'rgba(108, 133, 78, 0.35)';
  for (let x = left; x < right; x += 9) {
    const h = 3 + rand() * 5;
    ctx.fillRect(x, bottom - h, 8, h);
  }

  // gate
  const gateX = 606;
  const gateW = 96;
  ctx.beginPath();
  ctx.moveTo(gateX, bottom);
  ctx.lineTo(gateX, top + 28);
  ctx.quadraticCurveTo(gateX + gateW / 2, top - 12, gateX + gateW, top + 28);
  ctx.lineTo(gateX + gateW, bottom);
  ctx.closePath();
  ctx.fillStyle = '#6d5337';
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(gateX + 8, bottom);
  ctx.lineTo(gateX + 8, top + 34);
  ctx.quadraticCurveTo(gateX + gateW / 2, top + 3, gateX + gateW - 8, top + 34);
  ctx.lineTo(gateX + gateW - 8, bottom);
  ctx.closePath();
  ctx.clip();
  const view = ctx.createLinearGradient(0, top, 0, bottom);
  view.addColorStop(0, '#f4e7be');
  view.addColorStop(1, '#c7d69a');
  ctx.fillStyle = view;
  ctx.fillRect(gateX, top - 20, gateW, bottom - top + 40);
  ctx.fillStyle = withAlpha(season.hill, 0.7);
  ctx.beginPath();
  ctx.ellipse(gateX + 48, bottom + 4, 64, 20, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  // wooden gate leaves and arch
  ctx.strokeStyle = '#57412c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(gateX, bottom);
  ctx.lineTo(gateX, top + 28);
  ctx.quadraticCurveTo(gateX + gateW / 2, top - 12, gateX + gateW, top + 28);
  ctx.lineTo(gateX + gateW, bottom);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(60, 44, 28, 0.8)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i += 1) {
    const x = gateX + (gateW / 5) * i;
    ctx.beginPath();
    ctx.moveTo(x, bottom - 4);
    ctx.lineTo(x, top + 40);
    ctx.stroke();
  }
  ctx.fillStyle = '#e4c46d';
  ctx.beginPath();
  ctx.arc(gateX + gateW - 26, bottom - 34, 3.2, 0, TAU);
  ctx.fill();
}

function drawTree(ctx, x, y, scale, season) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#6e533b';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, -54);
  ctx.stroke();
  const leaf = shade(season.hill, -0.02);
  const blobs = [
    [-26, -62, 26],
    [4, -78, 32],
    [30, -58, 24],
    [0, -46, 28],
  ];
  for (const [bx, by, r] of blobs) {
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, TAU);
    ctx.fillStyle = leaf;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx - r * 0.25, by - r * 0.28, r * 0.45, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.fill();
  }
  ctx.restore();
}

function drawGround(ctx, state, season) {
  const ground = ctx.createLinearGradient(0, 270, 0, 720);
  ground.addColorStop(0, season.grass);
  ground.addColorStop(1, shade(season.grass, -0.12));
  ctx.fillStyle = ground;
  ctx.fillRect(0, 270, 1280, 450);

  // mown stripes
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 310 + i * 52);
    ctx.lineTo(1280, 296 + i * 52);
    ctx.lineTo(1280, 320 + i * 52);
    ctx.lineTo(0, 334 + i * 52);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  drawStonePath(ctx, season);

  // grass texture
  const rand = mulberry32(4411);
  ctx.strokeStyle = withAlpha(season.grassDark, 0.32);
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 220; i += 1) {
    const x = 270 + rand() * 740;
    const y = 300 + rand() * 400;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 2, y - 5, x + 4, y - 8);
    ctx.stroke();
  }
}

function drawStonePath(ctx, season) {
  // stepping stones between the beds, and a wider flagstone edge at the front
  const stones = [
    [640, 362],
    [640, 478],
    [560, 330],
    [720, 330],
    [560, 452],
    [720, 452],
  ];
  for (const [x, y] of stones) {
    ctx.beginPath();
    ctx.ellipse(x, y, 24, 9, 0, 0, TAU);
    ctx.fillStyle = withAlpha(season.path, 0.85);
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 94, 68, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = withAlpha(season.path, 0.82);
  for (let i = 0; i < 11; i += 1) {
    const x = 300 + i * 68 + (i % 2) * 14;
    ctx.beginPath();
    ctx.ellipse(x, 684, 34, 15, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 94, 68, 0.16)';
    ctx.stroke();
  }
}

function drawGardenEdges(ctx, state, season) {
  const flowers = [
    { x: 296, y: 380, color: '#eaa3ae' },
    { x: 288, y: 400, color: '#f0d07e' },
    { x: 302, y: 424, color: '#c3a6d8' },
    { x: 976, y: 390, color: '#f0d07e' },
    { x: 968, y: 414, color: '#eaa3ae' },
    { x: 980, y: 440, color: '#c3a6d8' },
  ];
  for (const f of flowers) {
    ctx.strokeStyle = season.grassDark;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(f.x, f.y + 12);
    ctx.lineTo(f.x, f.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(f.x, f.y - 2, 4.5, 0, TAU);
    ctx.fillStyle = f.color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(f.x, f.y - 2, 1.6, 0, TAU);
    ctx.fillStyle = '#f6e9b9';
    ctx.fill();
  }
}

// ---------------------------------------------------------------------------
// a raised bed and whatever grows in it

function drawBed(ctx, state, spot, season) {
  const bed = state.beds[spot.index];
  const hover = state.hoverBed === spot.index;
  const nearest = state.nearestBed === spot.index;
  const crop = cropOf(bed);
  const stage = crop ? stageOf(bed.progress) : 0;
  const { x, y, w, h, cx, cy, scale } = spot;

  drawShadow(ctx, cx, y + h + 6, w * 0.48, 11, 0.13);

  // corner posts
  ctx.fillStyle = '#7d5837';
  ctx.fillRect(x - 4, y + h - 20, 9, 26);
  ctx.fillRect(x + w - 5, y + h - 20, 9, 26);

  // wooden frame, a touch narrower at the top
  const inset = 5;
  ctx.beginPath();
  ctx.moveTo(x + inset + 4, y);
  ctx.lineTo(x + w - inset - 4, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  const wood = ctx.createLinearGradient(0, y, 0, y + h);
  wood.addColorStop(0, '#b38357');
  wood.addColorStop(0.55, '#9d6d45');
  wood.addColorStop(1, '#7f5435');
  ctx.fillStyle = wood;
  ctx.fill();

  // plank lines
  ctx.strokeStyle = 'rgba(72, 48, 28, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i += 1) {
    const t = i / 4;
    ctx.beginPath();
    ctx.moveTo(x + 6 + t * 2, y + h * t);
    ctx.lineTo(x + w - 6 - t * 2, y + h * t);
    ctx.stroke();
  }

  // soil inside
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 8);
  ctx.lineTo(x + w - 12, y + 8);
  ctx.lineTo(x + w - 8, y + h - 9);
  ctx.lineTo(x + 8, y + h - 9);
  ctx.closePath();
  const wet = clamp(bed.moisture / MAX_MOISTURE, 0, 1);
  const soilTop = wet > 0.66 ? '#4e3827' : wet > 0.33 ? '#5c4430' : '#73543a';
  const soilGrad = ctx.createLinearGradient(0, y + 8, 0, y + h - 9);
  soilGrad.addColorStop(0, soilTop);
  soilGrad.addColorStop(1, shade(soilTop, -0.12));
  ctx.fillStyle = soilGrad;
  ctx.fill();

  // furrows
  ctx.strokeStyle = 'rgba(40, 27, 18, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const fy = y + 20 + i * (h - 34) / 2;
    ctx.beginPath();
    ctx.moveTo(x + 18, fy);
    ctx.quadraticCurveTo(cx, fy + 4, x + w - 18, fy);
    ctx.stroke();
  }

  // moisture glints
  if (bed.moisture > 0) {
    for (let i = 0; i < bed.moisture; i += 1) {
      const gx = x + 24 + ((i * 37 + spot.index * 13) % (w - 48));
      const gy = y + 16 + ((i * 17 + spot.index * 7) % (h - 28));
      ctx.beginPath();
      ctx.ellipse(gx, gy, 3.2, 1, 0, 0, TAU);
      ctx.fillStyle = 'rgba(160, 200, 214, 0.35)';
      ctx.fill();
    }
  }

  // soil richness flecks
  for (let i = 0; i < bed.soil; i += 1) {
    const gx = x + 30 + ((i * 53 + spot.index * 19) % (w - 60));
    const gy = y + h - 16 - (i % 2) * 5;
    ctx.beginPath();
    ctx.arc(gx, gy, 1.7, 0, TAU);
    ctx.fillStyle = 'rgba(226, 194, 132, 0.7)';
    ctx.fill();
  }

  if (crop) {
    const sway = Math.sin(state.time * 1.6 + spot.index) * 0.016;
    drawCrop(ctx, crop, stage, cx, cy + h * 0.16, scale * 1.2, {
      sway,
      dim: !crop.seasons.includes(state.season),
      sunlight: state.weather === 'sunny',
    });
    if (isRipe(bed)) {
      const bob = Math.sin(state.time * 2.4 + spot.index) * 2;
      drawStar(ctx, cx + w * 0.31, cy - 30 + bob, 4.4, 'rgba(248, 210, 100, 0.9)');
    }
    if (bed.moisture === 0) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      drawDroplet(ctx, x + w - 18, y + 2, 5, '#d46a5f');
      ctx.fillStyle = '#f7ead0';
      ctx.font = "bold 8px 'Trebuchet MS', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('!', x + w - 18, y + 7);
      ctx.restore();
    }
  }

  // a small painted tag on the near rail
  const label = crop ? crop.short : 'empty';
  const tagW = Math.max(44, label.length * 6.2 + 14);
  fillRoundRect(ctx, cx - tagW / 2, y + h - 3, tagW, 15, 4, hover ? '#f5d98c' : '#f1e4c6');
  strokeRoundRect(ctx, cx - tagW / 2, y + h - 3, tagW, 15, 4, 'rgba(108, 82, 50, 0.5)', 1);
  ctx.fillStyle = crop ? '#4d3c27' : 'rgba(90, 74, 52, 0.55)';
  ctx.font = "8px 'Trebuchet MS', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText(label, cx, y + h + 8);

  if (hover || nearest) {
    pathRoundRect(ctx, x + 2, y + 1, w - 4, h - 2, 7);
    ctx.strokeStyle = hover ? 'rgba(248, 214, 126, 0.95)' : 'rgba(250, 241, 214, 0.45)';
    ctx.lineWidth = hover ? 2.4 : 1.4;
    ctx.stroke();
  }
}

// ---------------------------------------------------------------------------
// props

function drawRainBarrel(ctx, state, season) {
  const x = 306;
  const y = 566;
  drawShadow(ctx, x, y + 30, 30, 9, 0.16);
  ctx.beginPath();
  ctx.roundRect(x - 24, y - 26, 48, 58, 9);
  const grad = ctx.createLinearGradient(x - 24, 0, x + 24, 0);
  grad.addColorStop(0, '#8a5f3c');
  grad.addColorStop(0.45, '#a9784b');
  grad.addColorStop(1, '#7a4f31');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#5c3c24';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#c9a05c';
  ctx.lineWidth = 2.4;
  for (const by of [y - 16, y + 12]) {
    ctx.beginPath();
    ctx.moveTo(x - 23, by);
    ctx.lineTo(x + 23, by);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(x, y - 26, 24, 8, 0, 0, TAU);
  ctx.fillStyle = '#4f6f78';
  ctx.fill();
  ctx.strokeStyle = '#5c3c24';
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x + 5, y - 27, 12, 4, 0, 0, TAU);
  ctx.fillStyle = 'rgba(190, 225, 232, 0.5)';
  ctx.fill();
  // little tap
  ctx.fillStyle = '#6c5133';
  ctx.fillRect(x - 6, y + 16, 12, 4);
  ctx.fillRect(x - 2, y + 20, 4, 6);
  // a watering can resting beside it
  drawWateringCan(ctx, x + 38, y + 26, 0.7, 0.1, false);
}

function drawWheelbarrow(ctx, state, season) {
  const x = 934;
  const y = 612;
  drawShadow(ctx, x, y + 18, 48, 10, 0.14);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.06);
  ctx.beginPath();
  ctx.moveTo(-38, -16);
  ctx.lineTo(30, -20);
  ctx.lineTo(40, 6);
  ctx.lineTo(-30, 12);
  ctx.closePath();
  ctx.fillStyle = '#7f8f6d';
  ctx.fill();
  ctx.strokeStyle = '#586349';
  ctx.lineWidth = 2;
  ctx.stroke();
  // load of soil
  ctx.beginPath();
  ctx.ellipse(0, -16, 30, 8, 0, 0, TAU);
  ctx.fillStyle = '#6a4b31';
  ctx.fill();
  // handle
  ctx.strokeStyle = '#8a6a45';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34, 2);
  ctx.lineTo(62, 16);
  ctx.stroke();
  // wheel
  ctx.beginPath();
  ctx.arc(-36, 16, 12, 0, TAU);
  ctx.fillStyle = '#5d4a33';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-36, 16, 5, 0, TAU);
  ctx.fillStyle = '#c9b087';
  ctx.fill();
  ctx.restore();
}

function drawLantern(ctx, x, y, state, season) {
  ctx.save();
  ctx.strokeStyle = '#4f4331';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + 34);
  ctx.lineTo(x, y - 22);
  ctx.stroke();
  ctx.fillStyle = '#4f4331';
  fillRoundRect(ctx, x - 9, y - 44, 18, 24, 3, '#4f4331');
  ctx.fillStyle = 'rgba(247, 222, 150, 0.9)';
  fillRoundRect(ctx, x - 6, y - 41, 12, 17, 2, 'rgba(247, 222, 150, 0.9)');
  ctx.beginPath();
  ctx.moveTo(x - 11, y - 44);
  ctx.lineTo(x, y - 52);
  ctx.lineTo(x + 11, y - 44);
  ctx.closePath();
  ctx.fillStyle = '#4f4331';
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// the gardener and the can

function drawGardener(ctx, state, season) {
  const { x, y, facing, watering } = state.player;
  const bob = Math.sin(state.time * 5) * (state.player.walking ? 1.6 : 0.5);
  ctx.save();
  ctx.translate(x, y + bob);
  const scale = 0.94;
  ctx.scale(scale * facing, scale);
  drawShadow(ctx, 0, 4, 26, 8, 0.18);

  // legs and boots
  ctx.strokeStyle = '#3f5a46';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -28);
  ctx.lineTo(-10, -6);
  ctx.moveTo(8, -28);
  ctx.lineTo(10, -6);
  ctx.stroke();
  ctx.fillStyle = '#5a3f2b';
  fillRoundRect(ctx, -18, -9, 16, 9, 4, '#5a3f2b');
  fillRoundRect(ctx, 2, -9, 16, 9, 4, '#5a3f2b');

  // overalls body
  ctx.beginPath();
  ctx.roundRect(-17, -62, 34, 40, 10);
  const cloth = ctx.createLinearGradient(-17, -62, 17, -20);
  cloth.addColorStop(0, '#4d7a5e');
  cloth.addColorStop(1, '#3d644d');
  ctx.fillStyle = cloth;
  ctx.fill();
  // shirt sleeves
  ctx.fillStyle = '#efe0bd';
  fillRoundRect(ctx, -22, -58, 10, 22, 5, '#efe0bd');
  fillRoundRect(ctx, 12, -58, 10, 22, 5, '#efe0bd');
  // bib
  ctx.fillStyle = '#5d8a6d';
  fillRoundRect(ctx, -11, -66, 22, 20, 4, '#5d8a6d');
  ctx.strokeStyle = '#3a6049';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -54);
  ctx.lineTo(-10, -66);
  ctx.moveTo(10, -54);
  ctx.lineTo(10, -66);
  ctx.stroke();
  ctx.fillStyle = '#e0b65e';
  ctx.beginPath();
  ctx.arc(-8, -49, 1.7, 0, TAU);
  ctx.arc(8, -49, 1.7, 0, TAU);
  ctx.fill();

  // neck and head
  ctx.fillStyle = '#e6b58c';
  ctx.fillRect(-5, -74, 10, 10);
  ctx.beginPath();
  ctx.arc(0, -82, 12, 0, TAU);
  ctx.fillStyle = '#efc19b';
  ctx.fill();
  // hair
  ctx.beginPath();
  ctx.arc(0, -86, 12, Math.PI * 1.02, Math.PI * 1.98);
  ctx.fillStyle = '#7a4f30';
  ctx.fill();
  // eyes and smile
  ctx.fillStyle = '#4a3527';
  ctx.beginPath();
  ctx.arc(-4.5, -82, 1.25, 0, TAU);
  ctx.arc(4.5, -82, 1.25, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#b06e52';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, -78, 4.2, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.fillStyle = 'rgba(214, 126, 104, 0.35)';
  ctx.beginPath();
  ctx.arc(-7, -80, 2, 0, TAU);
  ctx.arc(7, -80, 2, 0, TAU);
  ctx.fill();

  // straw hat
  ctx.beginPath();
  ctx.ellipse(0, -92, 24, 7.5, 0, 0, TAU);
  ctx.fillStyle = '#d9b266';
  ctx.fill();
  ctx.strokeStyle = '#b08a45';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -96, 13.5, 10, 0, Math.PI, TAU);
  ctx.fillStyle = '#e6c57b';
  ctx.fill();
  ctx.fillStyle = '#4d7a5e';
  ctx.fillRect(-13, -97, 26, 4);

  // arm with the watering can
  ctx.strokeStyle = '#efe0bd';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16, -54);
  ctx.quadraticCurveTo(27, -58, 30, -68);
  ctx.stroke();
  ctx.fillStyle = '#efc19b';
  ctx.beginPath();
  ctx.arc(31, -68, 4.2, 0, TAU);
  ctx.fill();

  const canTilt = watering ? -0.55 : 0.08;
  drawWateringCan(ctx, 33, -74, 0.86, canTilt, state.water > 0, watering);
  ctx.restore();
}

// The can is the game's little mascot: copper, brass-banded, with a rose spout.
function drawWateringCan(ctx, x, y, scale = 1, tilt = 0, full = true, pouring = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);

  // handle
  ctx.strokeStyle = '#8f5a35';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(-4, -10, 11, Math.PI * 0.9, Math.PI * 1.95);
  ctx.stroke();

  // body
  const grad = ctx.createLinearGradient(-14, -8, 14, 16);
  grad.addColorStop(0, '#d08a55');
  grad.addColorStop(0.5, '#b9713f');
  grad.addColorStop(1, '#96522d');
  pathRoundRect(ctx, -14, -8, 28, 24, 7);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#7c4226';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // brass bands
  ctx.strokeStyle = 'rgba(240, 205, 128, 0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-13, 1);
  ctx.lineTo(13, 1);
  ctx.moveTo(-13, 11);
  ctx.lineTo(13, 11);
  ctx.stroke();

  // spout
  ctx.beginPath();
  ctx.moveTo(10, 2);
  ctx.quadraticCurveTo(26, 0, 32, -12);
  ctx.lineTo(36, -9);
  ctx.quadraticCurveTo(29, 5, 12, 9);
  ctx.closePath();
  ctx.fillStyle = '#b9713f';
  ctx.fill();
  ctx.strokeStyle = '#7c4226';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // rose
  ctx.beginPath();
  ctx.ellipse(35, -12, 5.2, 3.4, 0.5, 0, TAU);
  ctx.fillStyle = '#caa05c';
  ctx.fill();
  ctx.strokeStyle = '#8a6738';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = 'rgba(80, 54, 30, 0.55)';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(33.5 + i * 1.1, -13 + (i % 2) * 1.8, 0.8, 0, TAU);
    ctx.fill();
  }

  // highlight
  ctx.beginPath();
  ctx.ellipse(-6, 0, 4, 2, -0.4, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();

  if (!full) {
    ctx.strokeStyle = 'rgba(90, 50, 30, 0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-8, 6);
    ctx.lineTo(8, 16);
    ctx.stroke();
  }

  if (pouring) {
    ctx.strokeStyle = 'rgba(140, 196, 218, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, -10);
    ctx.quadraticCurveTo(44, 2, 42, 18);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(140, 196, 218, 0.3)';
    ctx.beginPath();
    ctx.moveTo(33, -9);
    ctx.quadraticCurveTo(40, 4, 37, 22);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// foreground life and weather

function drawForeground(ctx, state, season) {
  // a few tall grasses at the frame's edges
  const rand = mulberry32(881);
  ctx.strokeStyle = withAlpha(season.grassDark, 0.5);
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 34; i += 1) {
    const x = 270 + rand() * 740;
    const y = 700 + rand() * 16;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 3, y - 14, x + (rand() - 0.5) * 12, y - 24);
    ctx.stroke();
  }

  // butterflies
  const time = state.time;
  drawButterfly(ctx, 415 + Math.sin(time * 0.7) * 26, 330 + Math.cos(time * 0.8) * 12, 0.8, '#f0d07e', time);
  drawButterfly(ctx, 892 + Math.cos(time * 0.6) * 22, 380 + Math.sin(time * 0.9) * 14, 0.7, '#eaa3ae', time + 1.4);
}

function drawButterfly(ctx, x, y, scale, color, time) {
  const flap = 0.2 + Math.abs(Math.sin(time * 6)) * 0.7;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(-4, -3, 5 * flap, 6, -0.5, 0, TAU);
  ctx.ellipse(4, -3, 5 * flap, 6, 0.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(80, 60, 40, 0.6)';
  ctx.fillRect(-1, -3, 2, 9);
  ctx.restore();
}

function drawWeatherOverlay(ctx, state, season) {
  if (state.weather === 'rain') {
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = '#bcd6e2';
    ctx.lineWidth = 1.3;
    const t = state.time;
    for (let i = 0; i < 60; i += 1) {
      const x = (i * 73 + t * 190) % 1280;
      const y = (i * 41 + t * 420) % 720;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 16);
      ctx.stroke();
    }
    ctx.restore();
  } else if (state.weather === 'heat') {
    const overlay = ctx.createLinearGradient(0, 0, 0, 720);
    overlay.addColorStop(0, 'rgba(245, 184, 96, 0.12)');
    overlay.addColorStop(1, 'rgba(220, 120, 60, 0.05)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, 1280, 720);
  } else if (state.weather === 'frost') {
    const overlay = ctx.createLinearGradient(0, 0, 0, 720);
    overlay.addColorStop(0, 'rgba(210, 232, 240, 0.24)');
    overlay.addColorStop(0.6, 'rgba(210, 232, 240, 0.05)');
    overlay.addColorStop(1, 'rgba(200, 225, 236, 0.18)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, 1280, 720);
  } else if (state.weather === 'sunny') {
    const overlay = ctx.createRadialGradient(640, 80, 60, 640, 420, 720);
    overlay.addColorStop(0, 'rgba(255, 240, 180, 0.1)');
    overlay.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, 1280, 720);
  }
}

function hoverTooltip(state) {
  if (state.hoverBed < 0) return null;
  const bed = state.beds[state.hoverBed];
  const crop = cropOf(bed);
  if (!crop) {
    const seed = state.seeds;
    const planted = Object.values(seed).reduce((a, b) => a + b, 0);
    return {
      title: 'Empty bed',
      lines: ['Click to plant the selected seed.', `Soil ${bed.soil}/${MAX_SOIL} · Damp ${bed.moisture}/${MAX_MOISTURE}`, `${planted} seeds left in the pouch`],
    };
  }
  return {
    title: crop.name,
    lines: [
      growthLabel(bed),
      `Water ${bed.moisture}/${MAX_MOISTURE} · Soil ${bed.soil}/${MAX_SOIL}`,
      isRipe(bed) ? 'Ready: click to harvest.' : `${crop.note}`,
    ],
  };
}
