// Verdant Acres — crop and season definitions.
// Every crop pays off on its own schedule; each season rewards two crops with
// faster growth and a bigger harvest, so the player must choose what to plant now
// against what the season rewards.

export const CROPS = {
  lettuce: {
    id: 'lettuce', name: 'Lettuce', icon: '🥬',
    seedPrice: 5, sellPrice: 12, growDays: 1,
    stages: 3, color: '#7dc383', fruitColor: '#a8e063',
    blurb: 'Fast and cheap. Ready tomorrow.',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', icon: '🥕',
    seedPrice: 8, sellPrice: 22, growDays: 2,
    stages: 4, color: '#e8913a', fruitColor: '#ff7b2f',
    blurb: 'Steady two-day root crop.',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', icon: '🌻',
    seedPrice: 12, sellPrice: 30, growDays: 2,
    stages: 4, color: '#f2c230', fruitColor: '#8a5a19',
    blurb: 'Tall, bright, worth the wait.',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', icon: '🍅',
    seedPrice: 15, sellPrice: 45, growDays: 3,
    stages: 5, color: '#e05252', fruitColor: '#ff3b30',
    blurb: 'Thirsty but pays triple.',
  },
  strawberry: {
    id: 'strawberry', name: 'Strawberry', icon: '🍓',
    seedPrice: 20, sellPrice: 55, growDays: 3,
    stages: 5, color: '#e85d75', fruitColor: '#ff2e63',
    blurb: 'Sweet spring favourite.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', icon: '🎃',
    seedPrice: 25, sellPrice: 80, growDays: 4,
    stages: 5, color: '#ef8f2e', fruitColor: '#ff8c1a',
    blurb: 'Slow giant. Autumn gold.',
  },
};

export const CROP_ORDER = ['lettuce', 'carrot', 'sunflower', 'tomato', 'strawberry', 'pumpkin'];

export const SEASONS = [
  { id: 'spring', name: 'Spring', icon: '🌸', days: 7, bonus: ['lettuce', 'strawberry'], sky: '#bfe3a8' },
  { id: 'summer', name: 'Summer', icon: '☀️', days: 7, bonus: ['tomato', 'sunflower'], sky: '#ffe9a8' },
  { id: 'autumn', name: 'Autumn', icon: '🍂', days: 7, bonus: ['pumpkin', 'carrot'], sky: '#f2c48d' },
  { id: 'winter', name: 'Winter', icon: '❄️', days: 7, bonus: ['carrot', 'lettuce'], sky: '#cfe4ef' },
];

/** Season (and its day within the season) for an absolute day number, starting at 1. */
export function seasonForDay(day) {
  const cycle = SEASONS.reduce((sum, s) => sum + s.days, 0);
  const d = ((day - 1) % cycle);
  let acc = 0;
  for (const s of SEASONS) {
    if (d < acc + s.days) return { season: s, dayInSeason: d - acc + 1 };
    acc += s.days;
  }
  return { season: SEASONS[0], dayInSeason: 1 };
}

/** Growth points a crop gains overnight: 0 when dry, 1 normally, 2 when wet and in season. */
export function overnightGrowth(cropId, moisture, season) {
  if (moisture < 30) return 0;
  const inSeason = season.bonus.includes(cropId);
  if (inSeason && moisture >= 60) return 2;
  return 1;
}

/** Coins a harvest is worth: in-season crops pay 1.5x. */
export function harvestValue(cropId, season) {
  const base = CROPS[cropId].sellPrice;
  return season.bonus.includes(cropId) ? Math.round(base * 1.5) : base;
}
