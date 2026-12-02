// The almanac of Sundew Hollow: four short seasons, seven heirloom crops, and the
// geometry the garden is drawn from. Everything the rules need is data here.

const WIDTH = 1280;
const HEIGHT = 720;

// Spring and summer run eight days, autumn and winter seven: a thirty-day year.
const SEASON_LENGTHS = [8, 8, 7, 7];
const SEASON_DAYS = 7;
const MAX_MOISTURE = 3;
const MAX_SOIL = 3;
const WATER_CAPACITY = 5;

const SEASONS = [
  {
    name: 'Spring',
    short: 'SPR',
    subtitle: 'Soft rain, quick greens',
    skyTop: '#b9dfd0',
    skyBottom: '#f7e8c8',
    hill: '#a9c78b',
    grass: '#86ab68',
    grassDark: '#5f854a',
    path: '#d8c9a6',
    accent: '#e58f9d',
    leafTint: '#9ed184',
    bonus: 'Leafy crops grow best in spring.',
    weather: ['sunny', 'rain', 'sunny', 'breeze'],
  },
  {
    name: 'Summer',
    short: 'SUM',
    subtitle: 'Long light, bold fruit',
    skyTop: '#9fd3d8',
    skyBottom: '#f9e3ae',
    hill: '#9dbf76',
    grass: '#7fa75f',
    grassDark: '#557d3f',
    path: '#e0cda3',
    accent: '#e6a24b',
    leafTint: '#8fc46e',
    bonus: 'Fruiting crops ripen in summer.',
    weather: ['sunny', 'heat', 'sunny', 'breeze'],
  },
  {
    name: 'Autumn',
    short: 'AUT',
    subtitle: 'Amber light, heavy harvest',
    skyTop: '#e8c49d',
    skyBottom: '#f6dfb4',
    hill: '#c19a63',
    grass: '#9c9d5f',
    grassDark: '#6f7343',
    path: '#dcc09a',
    accent: '#c96f43',
    leafTint: '#c3a95f',
    bonus: 'Gourds and roots store the season.',
    weather: ['sunny', 'breeze', 'rain', 'sunny'],
  },
  {
    name: 'Winter',
    short: 'WIN',
    subtitle: 'Short days, quiet soil',
    skyTop: '#b9c6ce',
    skyBottom: '#e9e4d8',
    hill: '#b9b8aa',
    grass: '#a8b0a0',
    grassDark: '#788273',
    path: '#d9d0c0',
    accent: '#8a9fb2',
    leafTint: '#a9c2b4',
    bonus: 'Only frost-hardy crops grow now.',
    weather: ['frost', 'sunny', 'frost', 'breeze'],
  },
];

// days = nights to ripe; price = coins per unit; form selects the plant drawing.
const CROPS = [
  {
    id: 'radish',
    name: 'Quickroot Radish',
    short: 'Radish',
    days: 1,
    price: 4,
    seasons: [0, 2],
    form: 'root',
    leaf: '#6ea65b',
    leafDark: '#4b7b3f',
    fruit: '#d6524e',
    fruitDark: '#a63a38',
    accent: '#f0a6a0',
    note: 'One night to a crisp little bulb.',
  },
  {
    id: 'lettuce',
    name: 'Dewleaf Lettuce',
    short: 'Lettuce',
    days: 2,
    price: 7,
    seasons: [0, 2],
    form: 'leaf',
    leaf: '#93c46f',
    leafDark: '#63974b',
    fruit: '#a9d47c',
    fruitDark: '#7aab55',
    accent: '#d6e9ad',
    note: 'Ruffled leaves, best in cool weather.',
  },
  {
    id: 'pea',
    name: 'Greenlace Pea',
    short: 'Pea',
    days: 2,
    price: 9,
    seasons: [0, 1],
    form: 'vine',
    leaf: '#7fb86a',
    leafDark: '#548d46',
    fruit: '#9ed46f',
    fruitDark: '#6ca349',
    accent: '#f1e7ee',
    note: 'Climbs a twig and hangs sweet pods.',
  },
  {
    id: 'tomato',
    name: 'Emberfruit Tomato',
    short: 'Tomato',
    days: 3,
    price: 13,
    seasons: [1],
    form: 'vine',
    leaf: '#6f9c55',
    leafDark: '#4a7039',
    fruit: '#d94c3f',
    fruitDark: '#9f2f2c',
    accent: '#f2d06b',
    note: 'Thirsty vines, warm red fruit.',
  },
  {
    id: 'sunflower',
    name: 'Sunwheel Sunflower',
    short: 'Sunflower',
    days: 3,
    price: 15,
    seasons: [1, 2],
    form: 'flower',
    leaf: '#7aa955',
    leafDark: '#517a3c',
    fruit: '#f2c14e',
    fruitDark: '#c98f2c',
    accent: '#7a4f2b',
    note: 'Tall enough to keep the bees busy.',
  },
  {
    id: 'pumpkin',
    name: 'Lantern Gourd',
    short: 'Pumpkin',
    days: 4,
    price: 24,
    seasons: [2],
    form: 'gourd',
    leaf: '#789b4f',
    leafDark: '#4f6f37',
    fruit: '#e07b39',
    fruitDark: '#ad5524',
    accent: '#f3c35c',
    note: 'Slow, sprawling, worth the wait.',
  },
  {
    id: 'turnip',
    name: 'Frostturn Turnip',
    short: 'Turnip',
    days: 3,
    price: 16,
    seasons: [3],
    form: 'root',
    leaf: '#7fa6a2',
    leafDark: '#567a78',
    fruit: '#eae3ee',
    fruitDark: '#c3b5d0',
    accent: '#9a6fb0',
    note: 'Sweetens after the first cold night.',
  },
];

const CROP_BY_ID = Object.fromEntries(CROPS.map((crop) => [crop.id, crop]));

const WEATHER = {
  sunny: { name: 'Sunny', icon: 'sun' },
  rain: { name: 'Rain', icon: 'rain' },
  breeze: { name: 'Breeze', icon: 'breeze' },
  heat: { name: 'Heatwave', icon: 'heat' },
  frost: { name: 'Frost', icon: 'frost' },
};

const STARTING_SEEDS = {
  radish: 4,
  lettuce: 3,
  pea: 3,
  tomato: 2,
  sunflower: 2,
  pumpkin: 2,
  turnip: 2,
};

// The garden is three rows of three raised beds, drawn in a gentle 3/4 view.
const BED_COLUMNS = [452, 640, 828];
const BED_ROWS = [
  { cy: 300, scale: 0.8, width: 158, height: 74 },
  { cy: 414, scale: 0.9, width: 178, height: 84 },
  { cy: 544, scale: 1.0, width: 198, height: 92 },
];

function cropInSeason(crop, season) {
  return Boolean(crop) && crop.seasons.includes(season);
}

function seasonLength(season) {
  return SEASON_LENGTHS[season] ?? SEASON_DAYS;
}

function seasonOf(dayIndex) {
  return Math.floor(dayIndex / SEASON_DAYS) % SEASONS.length;
}
