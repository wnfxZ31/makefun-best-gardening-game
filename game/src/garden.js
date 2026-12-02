// Every gardening verb lives here: plant, water, compost, harvest and the slow
// overnight growth. The functions return what happened so the sound and the
// floating numbers can answer at once.

function cropOf(bed) {
  return bed.crop ? CROP_BY_ID[bed.crop] : null;
}

function isRipe(bed) {
  return Boolean(bed.crop) && bed.progress >= 4;
}

// 0 seed, 1 sprout, 2 young, 3 bud, 4 ripe: the shape the drawing uses.
function stageOf(progress) {
  if (progress <= 0.25) return 0;
  if (progress < 1.45) return 1;
  if (progress < 2.55) return 2;
  if (progress < 3.7) return 3;
  return 4;
}

function growthLabel(bed) {
  const crop = cropOf(bed);
  if (!crop) return 'Empty bed';
  if (isRipe(bed)) return `${crop.short} ready`;
  const names = ['seeded', 'sprouting', 'leafing', 'budding'];
  return `${crop.short} · ${names[stageOf(bed.progress)]}`;
}

function plantSeed(state, index) {
  const bed = state.beds[index];
  const crop = CROPS[state.selected];
  if (!bed || !crop) return { ok: false, reason: 'No bed there.' };
  if (bed.crop) return { ok: false, reason: `${cropOf(bed).short} already grows here.` };
  if (!state.seeds[crop.id]) return { ok: false, reason: `No ${crop.short} seeds left.` };

  state.seeds[crop.id] -= 1;
  bed.crop = crop.id;
  bed.progress = 0.12;
  bed.plantedSeason = state.season;
  bed.dryNights = 0;
  state.stats.planted += 1;

  const fertile = cropInSeason(crop, state.season);
  spawnFloater(state, bed.cx ?? 640, (bed.cy ?? 500) - 34, `Planted ${crop.short}`, fertile ? '#3f7a45' : '#8a6a3a');
  spawnBurst(state, bed.cx ?? 640, (bed.cy ?? 500) + 6, 'soil', 7);
  return { ok: true, kind: 'plant', message: `${crop.short} tucked into the soil.` };
}

function waterBed(state, index) {
  const bed = state.beds[index];
  if (!bed) return { ok: false, reason: 'No bed there.' };
  if (!bed.crop) return { ok: false, reason: 'Water the soil after you plant something.' };
  if (bed.moisture >= MAX_MOISTURE) return { ok: false, reason: 'This bed is already damp.' };
  if (state.water <= 0) return { ok: false, reason: 'The watering can is empty. Press R at the rain barrel.' };

  state.water -= 1;
  bed.moisture = Math.min(MAX_MOISTURE, bed.moisture + 1);
  bed.dryNights = 0;
  state.stats.watered += 1;
  spawnBurst(state, bed.cx ?? 640, (bed.cy ?? 500) - 10, 'water', 12);
  spawnFloater(state, bed.cx ?? 640, (bed.cy ?? 500) - 40, '+1 water', '#4b86a6', 0.9);
  return { ok: true, kind: 'water' };
}

function harvestBed(state, index) {
  const bed = state.beds[index];
  const crop = cropOf(bed);
  if (!bed || !crop) return { ok: false, reason: 'Nothing to harvest here.' };
  if (!isRipe(bed)) return { ok: false, reason: `${crop.short} is still ${growthLabel(bed).split('· ')[1] ?? 'growing'}.` };

  const inSeason = cropInSeason(crop, state.season);
  const units = 1 + (inSeason ? 1 : 0) + (bed.soil >= MAX_SOIL ? 1 : 0);
  const coins = units * crop.price;

  state.coins += coins;
  state.totalEarned += coins;
  state.basket[crop.id] = (state.basket[crop.id] ?? 0) + units;
  state.totalHarvested += units;
  bed.harvested += units;
  state.stats.harvested += units;
  state.stats.bestHaul = Math.max(state.stats.bestHaul, units);
  bed.soil = Math.max(1, bed.soil - 1);
  state.compost += 1;
  bed.crop = null;
  bed.progress = 0;
  bed.dryNights = 0;

  spawnBurst(state, bed.cx ?? 640, (bed.cy ?? 500) - 20, 'sparkle', 12);
  spawnFloater(state, bed.cx ?? 640, (bed.cy ?? 500) - 44, `+${units} ${crop.short} · +${coins}¢`, '#8a5a1f', 1.6);
  return { ok: true, kind: 'harvest', units, coins, crop };
}

function compostBed(state, index) {
  const bed = state.beds[index];
  if (!bed) return { ok: false, reason: 'No bed there.' };
  if (state.compost <= 0) return { ok: false, reason: 'No compost left. Harvesting refills the heap.' };
  if (bed.soil >= MAX_SOIL) return { ok: false, reason: 'This soil is already rich.' };

  state.compost -= 1;
  bed.soil = Math.min(MAX_SOIL, bed.soil + 1);
  spawnBurst(state, bed.cx ?? 640, (bed.cy ?? 500) + 4, 'soil', 6);
  spawnFloater(state, bed.cx ?? 640, (bed.cy ?? 500) - 30, '+1 soil', '#7a5a34', 1.1);
  return { ok: true, kind: 'compost' };
}

function tendBed(state, index) {
  const bed = state.beds[index];
  if (!bed) return { ok: false, reason: 'No bed there.' };
  if (!bed.crop) return plantSeed(state, index);
  if (isRipe(bed)) return harvestBed(state, index);
  if (bed.moisture < MAX_MOISTURE) return waterBed(state, index);
  return compostBed(state, index);
}

function tendLabel(state, index) {
  const bed = state.beds[index];
  if (!bed) return 'Move with WASD · click a bed to tend it';
  const crop = cropOf(bed);
  if (!crop) return `E · Plant ${CROPS[state.selected].short}`;
  if (isRipe(bed)) return `E · Harvest ${crop.short} (+${crop.price}¢ each)`;
  if (bed.moisture < MAX_MOISTURE) return `E · Water the ${crop.short}`;
  return `C · Compost this bed · or end the day`;
}

function growOvernight(state) {
  for (const bed of state.beds) {
    const crop = cropOf(bed);
    if (!crop) continue;
    const hardy = state.weather === 'frost' ? cropInSeason(crop, 3) : true;
    if (!hardy) {
      bed.progress = Math.max(0, bed.progress - 0.1);
      continue;
    }
    if (bed.moisture <= 0) {
      bed.dryNights += 1;
      bed.progress = Math.max(0, bed.progress - (bed.dryNights > 1 ? 0.25 : 0.1));
      continue;
    }

    bed.dryNights = 0;
    const perDay = 4 / crop.days;
    const seasonFactor = cropInSeason(crop, state.season) ? 1 : 0.45;
    const soilFactor = bed.soil >= MAX_SOIL ? 1.12 : 1;
    const breezeFactor = state.weather === 'breeze' ? 1.06 : 1;
    bed.progress = Math.min(4, bed.progress + perDay * seasonFactor * soilFactor * breezeFactor);
    bed.moisture = Math.max(0, bed.moisture - 1);

    if (bed.progress >= 4) {
      bed.progress = 4;
      if (!bed.announced) {
        bed.announced = true;
        if (bed.cx) spawnFloater(state, bed.cx, bed.cy - 40, `${crop.short} is ready`, '#3f7a45', 1.4);
      }
    } else {
      bed.announced = false;
    }
  }
}

function harvestGoalProgress(state) {
  return Math.min(1, state.stats.harvested / state.goal);
}
