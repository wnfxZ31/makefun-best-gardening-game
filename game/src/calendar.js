// Day, season and weather: the quiet clock that turns one garden into a year.

function pickWeather(season, day, seed = 7) {
  const options = SEASONS[season].weather;
  const random = mulberry32(hashString(`weather-${seed}-${season}-${day}`));
  return options[Math.floor(random() * options.length)];
}

function weatherName(state) {
  const table = {
    sunny: 'Sunny',
    rain: 'Gentle rain',
    breeze: 'Breezy',
    heat: 'Heatwave',
    frost: 'Frost',
  };
  return table[state.weather] ?? 'Sunny';
}

function forecast(state) {
  const last = seasonLength(state.season);
  const nextDay = state.day + 1 > last ? 1 : state.day + 1;
  const nextSeason = state.day + 1 > last ? (state.season + 1) % 4 : state.season;
  return pickWeather(nextSeason, nextDay, state.seed);
}

// Overnight the beds grow, the soil dries, the almanac turns a page, and the
// weather for the new morning settles in. Returns a small event record.
function advanceDay(state) {
  if (state.yearDone) return { ended: true };

  const events = { seasonChanged: false, yearDone: false };
  growOvernight(state);

  state.day += 1;

  if (state.day > seasonLength(state.season)) {
    state.day = 1;
    if (state.season === SEASONS.length - 1) {
      state.season = 0;
      state.yearDone = true;
      events.yearDone = true;
      toast(state, 'The year turns full circle', 'Your garden rests under a quiet sky.', 6);
      return events;
    }
    state.season += 1;
    events.seasonChanged = true;
  }

  state.stats.days += 1;
  state.weather = pickWeather(state.season, state.day, state.seed);

  if (state.weather === 'rain') {
    for (const bed of state.beds) {
      bed.moisture = Math.min(3, bed.moisture + 1);
    }
  } else if (state.weather === 'heat') {
    for (const bed of state.beds) {
      bed.moisture = Math.max(0, bed.moisture - 1);
    }
  }

  const season = SEASONS[state.season];
  if (events.seasonChanged) {
    toast(state, `${season.name} arrives in the hollow`, season.bonus, 4.4);
  } else {
    const weatherLine = {
      sunny: 'Warm light on the beds.',
      rain: 'Rain topped up every bed.',
      breeze: 'A soft breeze, good for drying soil.',
      heat: 'The heat pulled water from the beds.',
      frost: 'Frost settled; only hardy crops grow.',
    }[state.weather];
    toast(state, `Day ${state.day} of ${season.name}`, weatherLine, 3.6);
  }
  return events;
}

function seasonBonusCrops(season) {
  return CROPS.filter((crop) => cropInSeason(crop, season)).map((crop) => crop.short);
}

function daysLeftInSeason(state) {
  return seasonLength(state.season) - state.day + 1;
}

function yearProgress(state) {
  let total = 0;
  let elapsed = 0;
  for (let s = 0; s < SEASONS.length; s += 1) {
    total += seasonLength(s);
    if (s < state.season) elapsed += seasonLength(s);
  }
  elapsed += state.day - 1;
  return elapsed / total;
}

function wonRun(state) {
  return state.coins >= state.coinGoal && state.stats.harvested >= state.goal;
}
