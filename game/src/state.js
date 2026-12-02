// The whole save of a Sundew Hollow year, in one plain object.

function makeBed(index, moisture = 1, soil = 1) {
  return {
    index,
    crop: null,
    progress: 0,
    moisture,
    soil,
    dryNights: 0,
    plantedSeason: 0,
    harvested: 0,
  };
}

function createState(options = {}) {
  const state = {
    season: 0,
    day: 1,
    coins: 18,
    compost: 2,
    water: WATER_CAPACITY,
    waterMax: WATER_CAPACITY,
    selected: 0,
    seeds: { ...STARTING_SEEDS },
    basket: {},
    totalHarvested: 0,
    totalEarned: 0,
    beds: Array.from({ length: 9 }, (_, i) => makeBed(i, i % 3 === 0 ? 2 : 1, 1)),
    player: { x: 640, y: 606, facing: 1, step: 0, watering: false },
    weather: 'sunny',
    toast: null,
    floaters: [],
    particles: [],
    hoverBed: -1,
    nearestBed: -1,
    layout: null,
    time: 0,
    yearDone: false,
    paused: false,
    shot: null,
    stats: { planted: 0, watered: 0, harvested: 0, days: 1, bestHaul: 0 },
    goal: 12,
    coinGoal: 300,
    screen: 'title',
    wind: 0,
    seed: 7,
    ...options,
  };
  state.seasonName = SEASONS[state.season].name;
  return state;
}

function toast(state, title, sub = '', life = 3.2) {
  state.toast = { title, sub, life, max: life };
}

function selectSeed(state, indexCount, index) {
  if (index < 0 || index >= indexCount) return false;
  state.selected = index;
  return true;
}
