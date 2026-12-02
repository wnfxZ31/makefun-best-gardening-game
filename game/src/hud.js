// The paper layer of Sundew Hollow: title, almanac, seed pouch, harvest
// basket, watering-can gauge, the action bar and the little notices.

const INK = '#34402f';
const FADED = '#7d7a64';
const PAPER = '#f8efd9';
const PAPER_DEEP = '#f2e5c8';
const BORDER = '#d9c8a2';

const SEASON_COLORS = ['#7fa663', '#d9a54a', '#c1744a', '#8fa6b4'];

function drawHud(ctx, state) {
  if (state.screen === 'title') {
    drawTitleScreen(ctx, state);
    return;
  }
  drawTitle(ctx, state);
  drawAlmanac(ctx, state);
  drawSeedPouch(ctx, state);
  drawBasket(ctx, state);
  drawCanCard(ctx, state);
  drawActionBar(ctx, state);
  if (!state.yearDone) drawToast(ctx, state);
  drawTooltip(ctx, state);
  if (state.yearDone) drawEndScreen(ctx, state);
}

// ---------------------------------------------------------------------------
// cards

function paper(ctx, x, y, w, h, options = {}) {
  const { fill = PAPER, radius = 12, border = BORDER, shadow = true, rotate = 0 } = options;
  ctx.save();
  if (rotate) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(rotate);
    ctx.translate(-(x + w / 2), -(y + h / 2));
  }
  if (shadow) {
    ctx.save();
    ctx.shadowColor = 'rgba(45, 48, 30, 0.22)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 5;
    fillRoundRect(ctx, x, y, w, h, radius, fill);
    ctx.restore();
  } else {
    fillRoundRect(ctx, x, y, w, h, radius, fill);
  }
  strokeRoundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, radius, withAlpha(border, 0.85), 1);
  // a faint inner rule, like a printed card
  strokeRoundRect(ctx, x + 4.5, y + 4.5, w - 9, h - 9, Math.max(3, radius - 3), 'rgba(150, 128, 88, 0.18)', 1);
  ctx.restore();
}

function header(ctx, text, x, y, right = null, rightX = x) {
  drawText(ctx, text, x, y, { size: 10, weight: 'bold', color: FADED });
  if (right) drawText(ctx, right, rightX, y, { size: 9.5, color: FADED, align: 'right' });
}

function sprig(ctx, x, y, scale, color, accent) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.quadraticCurveTo(-1, 2, 0, -10);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const yy = 10 - i * 6;
    const side = i % 2 === 0 ? 1 : -1;
    ctx.beginPath();
    ctx.ellipse(side * 5, yy, 5.4, 2.6, side * -0.55, 0, TAU);
    ctx.fillStyle = i === 1 ? accent : color;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, -12, 3, 0, TAU);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// title

function drawTitle(ctx, state) {
  const x = 24;
  const y = 18;
  const w = 322;
  const h = 96;
  paper(ctx, x, y, w, h);
  sprig(ctx, x + 38, y + 48, 1.15, '#6f9a5e', '#e0a75e');

  drawText(ctx, 'SUNDEW', x + 72, y + 40, { size: 26, font: 'serif', weight: 'bold', color: '#31462f' });
  drawText(ctx, 'HOLLOW', x + 72, y + 66, { size: 26, font: 'serif', weight: 'bold', color: '#31462f' });
  drawText(ctx, 'a garden across four seasons', x + 74, y + 84, { size: 10.5, font: 'serif', color: FADED });
  drawText(ctx, `YEAR ${state.year ?? 1}`, x + w - 16, y + 22, { size: 9, weight: 'bold', color: FADED, align: 'right' });

  // pantry goal, a small jam-jar meter
  const gx = x + 190;
  const gy = y + 44;
  const progress = clamp(state.stats.harvested / state.goal, 0, 1);
  drawText(ctx, 'PANTRY', gx, gy, { size: 8.5, weight: 'bold', color: FADED });
  fillRoundRect(ctx, gx, gy + 6, 108, 7, 3.5, '#e2d3b2');
  if (progress > 0) fillRoundRect(ctx, gx, gy + 6, Math.max(5, 108 * progress), 7, 3.5, '#c98b4c');
  drawText(ctx, `${state.stats.harvested}/${state.goal}`, gx + 108, gy + 31, { size: 9.5, color: INK, align: 'right' });
  drawText(ctx, 'harvests', gx, gy + 31, { size: 9, color: FADED });
}

// ---------------------------------------------------------------------------
// almanac and calendar

function drawAlmanac(ctx, state) {
  const x = 988;
  const y = 18;
  const w = 268;
  const h = 186;
  const season = SEASONS[state.season];
  paper(ctx, x, y, w, h);

  const lastDay = seasonLength(state.season);
  header(ctx, 'ALMANAC', x + 16, y + 24, `Day ${state.day} of ${lastDay}`, x + w - 16);
  drawText(ctx, season.name, x + 16, y + 58, { size: 28, font: 'serif', weight: 'bold', color: shade(SEASON_COLORS[state.season], -0.35) });
  drawText(ctx, season.subtitle, x + 16, y + 76, { size: 10.5, font: 'serif', color: FADED });

  // weather chip
  const wx = x + w - 78;
  const wy = y + 40;
  fillRoundRect(ctx, wx, wy, 62, 24, 12, withAlpha(SEASON_COLORS[state.season], 0.16));
  drawWeatherIcon(ctx, state.weather, wx + 14, wy + 12, 7);
  drawText(ctx, weatherName(state).split(' ')[0], wx + 26, wy + 15, { size: 9.5, color: INK, weight: 'bold' });

  // seven day pips
  const pipGap = Math.min(33, (w - 38) / Math.max(1, lastDay - 1));
  for (let i = 0; i < lastDay; i += 1) {
    const px = x + 20 + i * pipGap;
    const py = y + 102;
    const active = i + 1 === state.day;
    const past = i + 1 < state.day;
    ctx.beginPath();
    ctx.arc(px + 9, py, 10, 0, TAU);
    ctx.fillStyle = active ? SEASON_COLORS[state.season] : past ? withAlpha(SEASON_COLORS[state.season], 0.24) : '#e7d9ba';
    ctx.fill();
    if (active) {
      ctx.beginPath();
      ctx.arc(px + 9, py, 13, 0, TAU);
      ctx.strokeStyle = withAlpha(SEASON_COLORS[state.season], 0.5);
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    drawText(ctx, String(i + 1), px + 9, py + 3.5, { size: 9, align: 'center', weight: 'bold', color: active ? '#fbf4e1' : INK });
  }

  // four-season strip
  const sx = x + 20;
  const sy = y + 130;
  const sw = 54;
  for (let i = 0; i < 4; i += 1) {
    const on = i === state.season;
    fillRoundRect(ctx, sx + i * (sw + 6), sy, sw, 24, 7, on ? SEASON_COLORS[i] : '#ece0c5');
    drawText(ctx, SEASONS[i].short, sx + i * (sw + 6) + sw / 2, sy + 16, {
      size: 9,
      align: 'center',
      weight: 'bold',
      color: on ? '#fbf4e1' : FADED,
    });
  }
  drawText(ctx, `${daysLeftInSeason(state)} days left in ${season.name}`, x + 16, y + h - 14, { size: 9.5, color: FADED });
  drawText(ctx, 'N ends the day', x + w - 16, y + h - 14, { size: 9, color: FADED, align: 'right' });
}

function drawWeatherIcon(ctx, weather, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (weather === 'rain') {
    ctx.strokeStyle = '#6f93a6';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * size * 0.55, -size);
      ctx.lineTo(i * size * 0.55 - size * 0.25, size * 0.6);
      ctx.stroke();
    }
  } else if (weather === 'heat') {
    ctx.strokeStyle = '#c98a3c';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i += 1) {
      const ox = (i - 1) * size * 0.6;
      ctx.beginPath();
      ctx.moveTo(ox, -size);
      ctx.quadraticCurveTo(ox + size * 0.5, 0, ox, size);
      ctx.stroke();
    }
  } else if (weather === 'frost') {
    ctx.strokeStyle = '#7f9caf';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i += 1) {
      ctx.save();
      ctx.rotate((i / 3) * Math.PI);
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.lineTo(size, 0);
      ctx.stroke();
      ctx.restore();
    }
  } else if (weather === 'breeze') {
    ctx.strokeStyle = '#7f9c8a';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-size, i * size * 0.55);
      ctx.quadraticCurveTo(size * 0.4, i * size * 0.55 - size * 0.5, size, i * size * 0.55);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#e0ad4d';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.62, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#e0ad4d';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * size * 0.88, Math.sin(a) * size * 0.88);
      ctx.lineTo(Math.cos(a) * size * 1.15, Math.sin(a) * size * 1.15);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// seed pouch

function drawSeedPouch(ctx, state) {
  const x = 24;
  const y = 132;
  const w = 252;
  const h = 404;
  paper(ctx, x, y, w, h);
  header(ctx, 'SEED POUCH', x + 16, y + 24, '1 – 7', x + w - 16);

  const rows = state.layout?.seedRows ?? [];
  CROPS.forEach((crop, i) => {
    const row = rows[i];
    if (!row) return;
    const selected = state.selected === i;
    const count = state.seeds[crop.id] ?? 0;
    const inSeason = cropInSeason(crop, state.season);
    if (selected) {
      fillRoundRect(ctx, row.x, row.y, row.w, row.h, 8, '#fbf2dd');
      strokeRoundRect(ctx, row.x, row.y, row.w, row.h, 8, '#d9a75e', 1.6);
      fillRoundRect(ctx, row.x + 4, row.y + 8, 3.5, row.h - 16, 2, '#d9a75e');
    } else {
      fillRoundRect(ctx, row.x, row.y, row.w, row.h, 8, withAlpha('#fdf6e6', 0.55));
    }

    // key badge
    fillRoundRect(ctx, row.x + 12, row.y + 13, 19, 19, 5, selected ? '#3f6a4d' : '#e3d4b5');
    drawText(ctx, String(i + 1), row.x + 21.5, row.y + 26.5, {
      size: 10,
      align: 'center',
      weight: 'bold',
      color: selected ? '#fbf4e1' : INK,
    });

    drawSeedIcon(ctx, crop, row.x + 55, row.y + 28, 25);

    drawText(ctx, crop.short, row.x + 74, row.y + 20, { size: 12, weight: 'bold', color: count ? INK : FADED });
    drawText(ctx, `${crop.days} day${crop.days > 1 ? 's' : ''} · ${crop.price}¢`, row.x + 74, row.y + 34, {
      size: 9,
      color: FADED,
    });

    if (!inSeason) {
      drawText(ctx, 'off', row.x + row.w - 42, row.y + 20, { size: 7.5, color: '#b08a5e', align: 'right' });
    }

    // seed count
    const countColor = count > 0 ? '#3f6a4d' : '#b27a6a';
    drawText(ctx, `×${count}`, row.x + row.w - 14, row.y + 33, { size: 12, weight: 'bold', color: countColor, align: 'right' });
  });

  drawText(ctx, 'Click a packet or press its number', x + 16, y + h - 14, { size: 9, color: FADED });
}

// ---------------------------------------------------------------------------
// basket, coins and compost

function drawBasket(ctx, state) {
  const x = 988;
  const y = 430;
  const w = 268;
  const h = 210;
  paper(ctx, x, y, w, h);
  header(ctx, 'HARVEST BASKET', x + 16, y + 24);

  // coin purse
  fillRoundRect(ctx, x + w - 84, y + 12, 68, 24, 12, '#f0dfb8');
  ctx.beginPath();
  ctx.arc(x + w - 70, y + 24, 7, 0, TAU);
  ctx.fillStyle = '#d9a750';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + w - 70, y + 24, 3.2, 0, TAU);
  ctx.fillStyle = '#f6e4b0';
  ctx.fill();
  drawText(ctx, `${state.coins}¢`, x + w - 22, y + 28.5, { size: 11, weight: 'bold', color: '#7c5a24', align: 'right' });

  const collected = CROPS.filter((crop) => (state.basket[crop.id] ?? 0) > 0);
  if (collected.length === 0) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    drawBasketShape(ctx, x + 34, y + 92, 0.9);
    ctx.restore();
    drawText(ctx, 'Nothing picked yet.', x + 78, y + 84, { size: 11, color: FADED });
    drawText(ctx, 'Ripe crops wait in the beds.', x + 78, y + 100, { size: 9.5, color: FADED });
  } else {
    collected.slice(0, 7).forEach((crop, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const cx = x + 28 + col * 58;
      const cy = y + 70 + row * 52;
      fillRoundRect(ctx, cx - 20, cy - 18, 50, 44, 8, '#fbf2dd');
      drawSeedIcon(ctx, crop, cx + 5, cy + 6, 30);
      drawText(ctx, `×${state.basket[crop.id]}`, cx + 5, cy + 22, { size: 9, weight: 'bold', color: INK, align: 'center' });
    });
  }

  drawText(ctx, 'COMPOST', x + 16, y + h - 40, { size: 8.5, weight: 'bold', color: FADED });
  for (let i = 0; i < Math.min(state.compost, 5); i += 1) {
    ctx.beginPath();
    ctx.arc(x + 78 + i * 11, y + h - 44, 4, 0, TAU);
    ctx.fillStyle = '#8a6a45';
    ctx.fill();
  }
  if (state.compost > 5) drawText(ctx, `+${state.compost - 5}`, x + 132, y + h - 40, { size: 8.5, color: FADED });
  drawText(ctx, `${state.totalHarvested} harvested`, x + w - 16, y + h - 14, { size: 9, color: FADED, align: 'right' });
  drawText(ctx, 'harvests refill the heap', x + 16, y + h - 14, { size: 9, color: FADED });
}

function drawBasketShape(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.lineTo(26, 34);
  ctx.lineTo(-26, 34);
  ctx.closePath();
  ctx.fillStyle = '#c9a26a';
  ctx.fill();
  ctx.strokeStyle = '#8c6a42';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90, 64, 36, 0.4)';
  ctx.lineWidth = 1;
  for (let i = -20; i <= 20; i += 10) {
    ctx.beginPath();
    ctx.moveTo(i, 3);
    ctx.lineTo(i * 0.8, 31);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 34, Math.PI, TAU);
  ctx.strokeStyle = '#a27c4c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// watering-can gauge and action bar

function drawCanCard(ctx, state) {
  const x = 24;
  const y = 548;
  const w = 252;
  const h = 92;
  const hover = state.hoverRefill;
  paper(ctx, x, y, w, h, { fill: hover ? '#fbeecf' : PAPER });
  header(ctx, 'WATERING CAN', x + 16, y + 22);

  drawWateringCan(ctx, x + 190, y + 56, 1.15, 0.04, state.water > 0, false);

  for (let i = 0; i < WATER_CAPACITY; i += 1) {
    const filled = i < state.water;
    drawDroplet(ctx, x + 28 + i * 20, y + 50, 7, filled ? '#6fa9c9' : '#dccfb4');
    if (!filled) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      drawDroplet(ctx, x + 28 + i * 20, y + 50, 7, '#f6ecd4');
      ctx.restore();
    }
  }
  drawText(ctx, `${state.water}/${WATER_CAPACITY} pours`, x + 16, y + 76, { size: 9.5, color: FADED });
  fillRoundRect(ctx, x + 108, y + 64, 128, 20, 10, hover ? '#e9cf98' : '#eddfc1');
  drawText(ctx, 'R · Refill at barrel', x + 172, y + 78, { size: 9, color: '#6b5a3c', align: 'center' });
}

function drawActionBar(ctx, state) {
  const layout = state.layout;
  if (!layout) return;
  const { x, y, w, h } = { x: 300, y: 656, w: 680, h: 50 };
  ctx.save();
  ctx.shadowColor = 'rgba(40, 44, 26, 0.28)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 4;
  fillRoundRect(ctx, x, y, w, h, 14, '#314a38');
  ctx.restore();
  strokeRoundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 14, 'rgba(220, 200, 150, 0.35)', 1);

  // action label
  ctx.beginPath();
  ctx.arc(x + 26, y + 25, 13, 0, TAU);
  ctx.fillStyle = '#e0b45b';
  ctx.fill();
  drawText(ctx, 'E', x + 26, y + 29.5, { size: 11, weight: 'bold', color: '#31402b', align: 'center' });
  drawText(ctx, tendLabel(state, state.nearestBed), x + 46, y + 29.5, { size: 12, color: '#f7edd8' });

  const end = layout.endDay;
  fillRoundRect(ctx, end.x, end.y + 4, end.w, end.h - 8, 10, '#e0b45b');
  drawText(ctx, 'N · End the day', end.x + end.w / 2, end.y + 28, { size: 11.5, weight: 'bold', color: '#31402b', align: 'center' });

  drawText(ctx, 'WASD move · 1–7 seed · R refill · C compost', x + 8, y - 7, { size: 9, color: '#f0e4c6', alpha: 0.75 });
}

// ---------------------------------------------------------------------------
// notices

function drawToast(ctx, state) {
  const t = state.toast;
  if (!t || t.life <= 0) return;
  const fade = clamp(t.life / 0.5, 0, 1);
  const pop = clamp((t.max - t.life) / 0.2, 0, 1);
  const w = 480;
  const h = 58;
  const x = 640 - w / 2;
  const y = 124;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(0, (1 - pop) * 8);
  paper(ctx, x, y, w, h, { fill: '#fbf2dc', radius: 12 });
  ctx.beginPath();
  ctx.arc(x + 30, y + h / 2, 13, 0, TAU);
  ctx.fillStyle = '#e0b45b';
  ctx.fill();
  drawStar(ctx, x + 30, y + h / 2, 7, '#fff6dd');
  drawText(ctx, t.title, x + 54, y + 25, { size: 15, font: 'serif', weight: 'bold', color: INK });
  drawText(ctx, t.sub, x + 54, y + 43, { size: 10.5, color: FADED });
  ctx.restore();
}

function drawTooltip(ctx, state) {
  if (state.hoverBed < 0 || state.yearDone) return;
  const spot = state.layout?.beds[state.hoverBed];
  const bed = state.beds[state.hoverBed];
  if (!spot || !bed) return;
  const crop = cropOf(bed);
  const lines = [];
  let title;
  if (crop) {
    title = crop.name;
    lines.push(growthLabel(bed));
    lines.push(`Water ${bed.moisture}/${MAX_MOISTURE} · Soil ${bed.soil}/${MAX_SOIL}`);
    lines.push(isRipe(bed) ? 'Click to harvest — it is ready.' : crop.note);
  } else {
    title = 'An empty bed';
    lines.push(`Soil ${bed.soil}/${MAX_SOIL} · Damp ${bed.moisture}/${MAX_MOISTURE}`);
    lines.push(`Click to plant ${CROPS[state.selected].short}.`);
  }
  const w = 248;
  const h = 78;
  let x = clamp(spot.cx - w / 2, 286, 1280 - w - 286);
  let y = spot.y - h - 14;
  if (y < 112) y = spot.y + spot.h + 26;
  paper(ctx, x, y, w, h, { fill: '#fbf3df', radius: 10 });
  drawText(ctx, title, x + 14, y + 23, { size: 12.5, font: 'serif', weight: 'bold', color: INK });
  lines.forEach((line, i) => {
    drawText(ctx, line, x + 14, y + 40 + i * 14, { size: 9.3, color: i === 0 ? '#5f6a4d' : FADED });
  });
}

function drawTitleScreen(ctx, state) {
  ctx.fillStyle = 'rgba(32, 43, 32, 0.5)';
  ctx.fillRect(0, 0, 1280, 720);
  const w = 660;
  const h = 430;
  const x = 640 - w / 2;
  const y = 146;
  paper(ctx, x, y, w, h, { fill: '#fbf2dc', radius: 18 });

  sprig(ctx, x + 54, y + 80, 1.7, '#6f9a5e', '#e0a75e');
  sprig(ctx, x + w - 54, y + 80, 1.7, '#6f9a5e', '#e0a75e');
  drawText(ctx, 'A GARDEN ACROSS FOUR SEASONS', 640, y + 50, { size: 10, weight: 'bold', color: FADED, align: 'center' });
  drawText(ctx, 'SUNDEW HOLLOW', 640, y + 112, { size: 50, font: 'serif', weight: 'bold', color: '#31462f', align: 'center' });
  drawText(ctx, 'One short year to fill the pantry.', 640, y + 140, { size: 14, font: 'serif', color: FADED, align: 'center' });

  // the four seasons, a small ribbon
  const pillW = 96;
  const pillGap = 8;
  const ribbonW = pillW * 4 + pillGap * 3;
  for (let i = 0; i < 4; i += 1) {
    const px = 640 - ribbonW / 2 + i * (pillW + pillGap);
    const py = y + 162;
    fillRoundRect(ctx, px, py, pillW, 24, 12, withAlpha(SEASON_COLORS[i], 0.2));
    drawText(ctx, SEASONS[i].name, px + pillW / 2, py + 16, { size: 9.5, weight: 'bold', color: shade(SEASON_COLORS[i], -0.35), align: 'center' });
  }

  // the run's two goals
  const gx = 640 - 208;
  const gy = y + 214;
  drawText(ctx, 'HARVEST', gx, gy, { size: 8.5, weight: 'bold', color: FADED });
  drawText(ctx, `${state.goal} crops`, gx, gy + 24, { size: 19, font: 'serif', weight: 'bold', color: INK });
  drawText(ctx, 'EARN', gx + 208, gy, { size: 8.5, weight: 'bold', color: FADED });
  drawText(ctx, `${state.coinGoal}¢`, gx + 208, gy + 24, { size: 19, font: 'serif', weight: 'bold', color: INK });
  drawText(ctx, `before winter closes on day ${SEASON_LENGTHS.reduce((n, v) => n + v, 0)}`, gx, gy + 44, { size: 9.5, color: FADED });

  drawText(ctx, 'W A S D walk · E tend · 1 – 7 seeds · R refill · C compost · N ends the day', 640, y + 296, { size: 10.5, color: '#5f6a4d', align: 'center' });
  drawText(ctx, 'Ripe crops pay more in their season, and rich soil adds a crop.', 640, y + 316, { size: 9.5, color: FADED, align: 'center' });

  fillRoundRect(ctx, 640 - 160, y + 342, 320, 44, 12, '#3f6a4d');
  drawText(ctx, 'Press Enter or click to begin', 640, y + 369, { size: 12.5, weight: 'bold', color: '#fbf4e1', align: 'center' });
  drawText(ctx, 'Your garden waits under a soft morning sky.', 640, y + h - 16, { size: 9, color: FADED, align: 'center' });
}

function drawEndScreen(ctx, state) {
  const won = wonRun(state);
  ctx.fillStyle = 'rgba(39, 48, 34, 0.58)';
  ctx.fillRect(0, 0, 1280, 720);
  const w = 560;
  const h = 386;
  const x = 640 - w / 2;
  const y = 167;
  paper(ctx, x, y, w, h, { fill: '#fbf2dc', radius: 16 });

  drawText(ctx, won ? 'THE PANTRY IS FULL' : 'THE FIRST FROST', 640, y + 40, { size: 10, weight: 'bold', color: won ? '#3f6a4d' : '#a06048', align: 'center' });
  drawText(ctx, won ? 'The garden provides' : 'Winter takes the hollow', 640, y + 78, { size: 29, font: 'serif', weight: 'bold', color: '#31462f', align: 'center' });
  drawText(ctx, won ? `${state.stats.days} days of tending paid for the long cold.` : 'The year closed before the pantry filled.', 640, y + 104, { size: 11, color: FADED, align: 'center' });

  const cropsMet = state.stats.harvested >= state.goal;
  const coinsMet = state.coins >= state.coinGoal;
  const goals = [
    ['HARVEST', `${state.stats.harvested} / ${state.goal} crops`, cropsMet],
    ['PURSE', `${state.coins} / ${state.coinGoal}¢`, coinsMet],
    ['BEST HAUL', `${state.stats.bestHaul} crops`, true],
    ['DAYS TENDED', String(state.stats.days), true],
  ];
  goals.forEach(([label, value, met], i) => {
    const sx = x + 48 + (i % 2) * 244;
    const sy = y + 146 + Math.floor(i / 2) * 62;
    ctx.beginPath();
    ctx.arc(sx + 5, sy + 12, 4.5, 0, TAU);
    ctx.fillStyle = met ? '#5f8a52' : '#c07a5a';
    ctx.fill();
    drawText(ctx, label, sx + 18, sy, { size: 8.5, weight: 'bold', color: FADED });
    drawText(ctx, value, sx + 18, sy + 24, { size: 18, font: 'serif', weight: 'bold', color: INK });
  });

  const missingCrops = Math.max(0, state.goal - state.stats.harvested);
  const missingCoins = Math.max(0, state.coinGoal - state.coins);
  const note = won
    ? 'Every bed did its part. The hollow sleeps well fed.'
    : `${missingCrops} crop${missingCrops === 1 ? '' : 's'} and ${missingCoins}¢ short of the pantry goal.`;
  drawText(ctx, note, 640, y + 288, { size: 10.5, color: won ? '#4a6b45' : '#8a5a44', align: 'center' });

  fillRoundRect(ctx, 640 - 122, y + 314, 244, 40, 10, won ? '#3f6a4d' : '#8a5a44');
  drawText(ctx, 'Plant another year', 640, y + 339, { size: 12.5, weight: 'bold', color: '#fbf4e1', align: 'center' });
  drawText(ctx, 'or press Enter', 640, y + h - 16, { size: 8.5, color: FADED, align: 'center' });
}

// ---------------------------------------------------------------------------
// hit testing for the paper controls

function hudHit(state, x, y) {
  const layout = state.layout;
  if (!layout) return null;
  if (state.screen === 'title') return { type: 'start' };
  if (state.yearDone) return { type: 'restart' };
  if (x >= layout.endDay.x && x <= layout.endDay.x + layout.endDay.w && y >= layout.endDay.y && y <= layout.endDay.y + layout.endDay.h) {
    return { type: 'endDay' };
  }
  if (x >= 24 && x <= 276 && y >= 548 && y <= 640) return { type: 'refill' };
  for (let i = 0; i < layout.seedRows.length; i += 1) {
    const row = layout.seedRows[i];
    if (x >= row.x && x <= row.x + row.w && y >= row.y && y <= row.y + row.h) return { type: 'seed', index: i };
  }
  return null;
}
