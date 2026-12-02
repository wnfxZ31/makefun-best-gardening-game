// The porch of Sundew Hollow: it opens the gate, listens to the player's hands on
// keys and pointer, and turns the handle of one canvas loop. Every action lands
// here and is passed to the module that owns the rule.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const layout = buildLayout();
const held = new Set();
const cursor = { x: -1, y: -1, inside: false };

function freshState() {
  const started = createState();
  started.layout = layout;
  started.weather = pickWeather(started.season, started.day, started.seed);
  started.year = 1;
  started.wateringFor = 0;
  started.ambientTimer = 0;
  started.celebrated = false;
  started.screen = 'title';
  return started;
}

let state = freshState();

function greet() {
  toast(state, 'Welcome to Sundew Hollow', 'W A S D to walk · E to tend · N ends the day', 5.2);
}

function begin() {
  if (state.screen !== 'title') return;
  state.screen = 'play';
  state.time = 0;
  greet();
  play('click');
}

// ---------------------------------------------------------------------------
// what the player can do to the garden

function tend(index) {
  if (index < 0) {
    toast(state, 'Nothing nearby', 'Walk closer to a bed, or click one.', 2.2);
    play('fail');
    return;
  }
  const bed = state.beds[index];
  if (!bed) return;
  const result = tendBed(state, index);
  if (!result.ok) {
    toast(state, 'Not just now', result.reason, 2.4);
    play('fail');
    return;
  }

  state.player.facing = (bed.cx ?? state.player.x) >= state.player.x ? 1 : -1;

  if (result.kind === 'water') {
    state.wateringFor = 0.55;
    state.player.watering = true;
    play('water');
    return;
  }
  if (result.kind === 'harvest') {
    play('harvest');
    toast(state, 'Into the basket', `${result.units} ${result.crop.short} · +${result.coins}¢`, 2.2);
    if (!state.celebrated && state.stats.harvested >= state.goal) {
      state.celebrated = true;
      toast(state, 'Pantry goal met', `${state.stats.harvested} crops brought in this run.`, 4.4);
    }
    return;
  }
  if (result.kind === 'compost') {
    play('plant');
    toast(state, 'Soil fed', 'The bed is a little richer.', 2);
    return;
  }
  play('plant');
  if (result.message) toast(state, 'Tucked in', result.message, 2);
}

function compost(index) {
  if (index < 0) {
    toast(state, 'Nothing nearby', 'Stand by a bed to feed its soil.', 2.2);
    play('fail');
    return;
  }
  const result = compostBed(state, index);
  if (!result.ok) {
    toast(state, 'Not just now', result.reason, 2.2);
    play('fail');
    return;
  }
  play('plant');
  toast(state, 'Soil fed', 'The bed is a little richer.', 2);
}

function choose(index) {
  if (!selectSeed(state, CROPS.length, index)) return;
  const crop = CROPS[index];
  const ripe = cropInSeason(crop, state.season);
  play('click');
  toast(state, `Holding ${crop.short} seeds`, ripe ? `${crop.note}` : `${crop.short} is out of season now; it will grow slowly.`, 2.4);
}

function refillCan() {
  if (state.water >= WATER_CAPACITY) {
    toast(state, 'The can is full', 'The rain barrel can wait.', 1.8);
    play('click');
    return;
  }
  state.water = WATER_CAPACITY;
  play('refill');
  toast(state, 'Watering can filled', 'Rain barrel: five good pours.', 2.2);
}

function restartYear() {
  state = freshState();
  state.screen = 'play';
  greet();
  play('day');
}

function endTheDay() {
  if (state.screen !== 'play') return;
  if (state.yearDone) {
    restartYear();
    return;
  }
  const events = advanceDay(state);
  play('day');
  if (events.yearDone) state.year += 1;
}

function press(hit) {
  if (!hit) return;
  if (hit.type === 'start') begin();
  else if (hit.type === 'restart') restartYear();
  else if (hit.type === 'endDay') endTheDay();
  else if (hit.type === 'refill') refillCan();
  else if (hit.type === 'seed') choose(hit.index);
}

// ---------------------------------------------------------------------------
// pointer and keys

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const point = canvasPoint(event);
  if (point === null) return;
  cursor.x = point.x;
  cursor.y = point.y;
  cursor.inside = true;
  canvas.focus();
  if (state.screen === 'title') {
    begin();
    return;
  }
  if (state.yearDone) {
    restartYear();
    return;
  }
  const hit = hudHit(state, point.x, point.y);
  if (hit) {
    press(hit);
    return;
  }
  const index = bedAtPoint(state, point.x, point.y);
  if (index >= 0) tend(index);
});

canvas.addEventListener('pointermove', (event) => {
  const point = canvasPoint(event);
  if (point === null) return;
  cursor.x = point.x;
  cursor.y = point.y;
  cursor.inside = true;
});

canvas.addEventListener('pointerleave', () => {
  cursor.inside = false;
});

canvas.addEventListener('pointercancel', () => {
  cursor.inside = false;
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (event.key.startsWith('Arrow') || event.key === ' ') event.preventDefault();
  unlockAudio();
  if (state.screen === 'title') {
    if (key === 'enter' || key === ' ') begin();
    return;
  }
  held.add(key);
  if (state.yearDone) {
    if (key === 'enter') restartYear();
    return;
  }
  if (key === 'e') tend(state.nearestBed);
  else if (key === 'n') endTheDay();
  else if (key === 'r') refillCan();
  else if (key === 'c') compost(state.nearestBed);
  else if (key === 'enter' && state.yearDone) restartYear();
  else if (key >= '1' && key <= '7') choose(Number(key) - 1);
});

window.addEventListener('keyup', (event) => {
  held.delete(event.key.toLowerCase());
});

window.addEventListener('blur', () => held.clear());

// ---------------------------------------------------------------------------
// the quiet clock

function update(dt) {
  state.time += dt;

  if (state.screen === 'play' && !state.yearDone) {
    const dx = (held.has('d') || held.has('arrowright') ? 1 : 0) - (held.has('a') || held.has('arrowleft') ? 1 : 0);
    const dy = (held.has('s') || held.has('arrowdown') ? 1 : 0) - (held.has('w') || held.has('arrowup') ? 1 : 0);
    if (dx !== 0 || dy !== 0) {
      const length = Math.hypot(dx, dy) || 1;
      const speed = 230;
      state.player.x = clamp(state.player.x + (dx / length) * speed * dt, 300, 980);
      state.player.y = clamp(state.player.y + (dy / length) * speed * dt, 316, 668);
      if (dx !== 0) state.player.facing = dx < 0 ? -1 : 1;
      state.player.step = (state.player.step ?? 0) + dt * 9;
      state.player.walking = true;
    } else {
      state.player.walking = false;
    }
  }

  if (state.wateringFor > 0) {
    state.wateringFor -= dt;
    state.player.watering = state.wateringFor > 0;
  } else {
    state.player.watering = false;
  }

  const interactive = state.screen === 'play' && !state.yearDone;
  state.hoverBed = interactive && cursor.inside ? bedAtPoint(state, cursor.x, cursor.y) : -1;
  state.hoverRefill = interactive && cursor.inside && cursor.x >= 24 && cursor.x <= 276 && cursor.y >= 548 && cursor.y <= 640;
  state.nearestBed = interactive ? nearestBedTo(state, state.player.x, state.player.y - 30) : -1;

  if (state.toast) {
    state.toast.life -= dt;
    if (state.toast.life <= 0) state.toast = null;
  }

  state.ambientTimer += dt;
  if (state.ambientTimer > 0.42 && state.particles.length < 64) {
    state.ambientTimer = 0;
    const kind = state.weather === 'frost' ? 'pollen' : state.weather === 'rain' ? 'water' : state.season === 2 ? 'petal' : 'pollen';
    spawnAmbient(state, kind, 300 + Math.random() * 680, 320 + Math.random() * 360);
  }

  updateEffects(state, dt);
}

function draw() {
  drawScene(ctx, state);
  drawEffects(ctx, state);
  drawHud(ctx, state);
}

let last = typeof performance !== 'undefined' ? performance.now() : 0;

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
