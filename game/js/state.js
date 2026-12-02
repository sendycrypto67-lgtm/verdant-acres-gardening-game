// Verdant Acres — game state: garden, inventory, economy, days and seasons.
// Water and soil moisture carry between days: a plot that was watered yesterday
// is still damp today, and a thirsty crop stalls instead of growing.

import { CROPS, CROP_ORDER, SEASONS, seasonForDay, overnightGrowth, harvestValue } from './crops.js';

export const COLS = 6;
export const ROWS = 4;
export const SAVE_KEY = 'verdant-acres-save-v1';

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 40, weed: false, withered: false };
}

export function newGameState() {
  return {
    day: 1,
    coins: 60,
    earned: 0,
    harvestedCount: 0,
    plantedCount: 0,
    wateredCount: 0,
    weedsPulled: 0,
    started: false,
    muted: false,
    weather: 'sunny',
    plots: Array.from({ length: COLS * ROWS }, () => emptyPlot()),
    seeds: { lettuce: 5, carrot: 3, sunflower: 2, tomato: 0, strawberry: 0, pumpkin: 0 },
    basket: { lettuce: 0, carrot: 0, sunflower: 0, tomato: 0, strawberry: 0, pumpkin: 0 },
    tool: 'water',
    selectedSeed: 'lettuce',
    log: [],
  };
}

export function seasonOf(state) {
  return seasonForDay(state.day);
}

export function weatherForDay(day) {
  // Deterministic-ish forecast: rain roughly one day in five, never two days running.
  const roll = (Math.sin(day * 127.1) * 43758.5453) % 1;
  const v = roll < 0 ? roll + 1 : roll;
  return v < 0.2 ? 'rainy' : 'sunny';
}

/** Plant a seed on a plot. Returns a message for the toast, or null when refused. */
export function plantSeed(state, index) {
  const plot = state.plots[index];
  if (!plot || plot.crop) return null;
  const id = state.selectedSeed;
  if ((state.seeds[id] || 0) <= 0) return `No ${CROPS[id].name} seeds left — buy more below.`;
  state.seeds[id] -= 1;
  plot.crop = id;
  plot.growth = 0;
  plot.withered = false;
  state.plantedCount += 1;
  return `Planted ${CROPS[id].name} 🌱`;
}

/** Water a plot: moisture jumps to full. Returns a message or null. */
export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return null;
  if (plot.moisture >= 100) return 'Soil is already soaked.';
  plot.moisture = 100;
  state.wateredCount += 1;
  return plot.crop ? `Watered the ${CROPS[plot.crop].name} 💧` : 'Watered the soil 💧';
}

/** Harvest a ripe crop into the basket. Returns a message or null. */
export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop) return null;
  const crop = CROPS[plot.crop];
  if (plot.growth < crop.growDays) return `The ${crop.name} is not ripe yet.`;
  state.basket[plot.crop] = (state.basket[plot.crop] || 0) + 1;
  state.harvestedCount += 1;
  const id = plot.crop;
  plot.crop = null;
  plot.growth = 0;
  return `Harvested ${crop.name} ${crop.icon} — into the basket!`;
}

/** Pull a weed, or clear a withered crop. Returns a message or null. */
export function clearPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return null;
  if (plot.weed) {
    plot.weed = false;
    state.weedsPulled += 1;
    return 'Weed pulled! The bed breathes again.';
  }
  if (plot.withered && plot.crop) {
    const name = CROPS[plot.crop].name;
    plot.crop = null;
    plot.growth = 0;
    plot.withered = false;
    return `Cleared the withered ${name}.`;
  }
  return null;
}

/** Buy one seed of a crop. Returns a message or null. */
export function buySeed(state, id) {
  const crop = CROPS[id];
  if (state.coins < crop.seedPrice) return `Not enough coins for ${crop.name} seeds.`;
  state.coins -= crop.seedPrice;
  state.seeds[id] = (state.seeds[id] || 0) + 1;
  return `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
}

/** Sell the whole basket. Returns coins earned. */
export function sellBasket(state) {
  const { season } = seasonOf(state);
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = state.basket[id] || 0;
    if (n > 0) {
      total += n * harvestValue(id, season);
      count += n;
      state.basket[id] = 0;
    }
  }
  state.coins += total;
  state.earned += total;
  return { total, count };
}

/** Advance one day: crops grow (or stall, or wither), moisture dries, weeds sprout. */
export function endDay(state) {
  state.day += 1;
  const { season } = seasonOf(state);
  state.weather = weatherForDay(state.day);
  const rain = state.weather === 'rainy';
  let grew = 0;
  let withered = 0;
  for (const plot of state.plots) {
    if (rain) plot.moisture = 100;
    if (plot.crop) {
      const before = plot.growth;
      plot.growth += overnightGrowth(plot.crop, plot.moisture, season);
      if (plot.growth > before) grew += 1;
      const crop = CROPS[plot.crop];
      if (plot.growth >= crop.growDays) plot.growth = crop.growDays;
      if (plot.moisture < 30 && !plot.withered) {
        // A second dry night withers the crop.
        plot.withered = true;
        withered += 1;
      } else if (plot.moisture >= 30) {
        plot.withered = false;
      }
    }
    if (!rain) plot.moisture = Math.max(0, plot.moisture - 35);
    // Weeds sprout on empty, damp beds.
    if (!plot.crop && !plot.weed && plot.moisture >= 50 && Math.random() < 0.12) plot.weed = true;
  }
  return { grew, withered, rain, season };
}

export function gardenScore(state) {
  const { season } = seasonOf(state);
  let value = 0;
  for (const plot of state.plots) {
    if (plot.crop) value += harvestValue(plot.crop, season) / 2;
  }
  return Math.round(state.earned + state.harvestedCount * 10 + value);
}

export function ripeCount(state) {
  let n = 0;
  for (const plot of state.plots) {
    if (plot.crop && plot.growth >= CROPS[plot.crop].growDays && !plot.withered) n += 1;
  }
  return n;
}

export function growingCount(state) {
  let n = 0;
  for (const plot of state.plots) if (plot.crop && !plot.withered) n += 1;
  return n;
}

export function saveGame(state) {
  try {
    const { log, ...rest } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify(rest));
  } catch { /* storage unavailable: play on without saving */ }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const fresh = newGameState();
    return { ...fresh, ...data, log: [] };
  } catch {
    return null;
  }
}
