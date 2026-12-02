// Verdant Acres — game loop and wiring: start screen, day flow, toasts,
// save/load, and showcase scenes used for the entry screenshots.
// ?scene=showcase | harvest | autumn | rain sets up a mid-game garden state
// so a screenshot shows the game at its most complete.

import { CROPS, CROP_ORDER, seasonForDay } from './crops.js';
import {
  newGameState, loadGame, saveGame, endDay, sellBasket,
  seasonOf, weatherForDay, emptyPlot,
} from './state.js';
import { render, spawnSparkle } from './render.js';
import { makeInput } from './input.js';
import { buildToolbar, renderCalendar, renderSeeds, renderBasket, renderTopbar } from './ui.js';
import { sfx, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = loadGame() || newGameState();
state.log = [];
if (!state.started) state = newGameState();

let toastTimer = null;
function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function refresh() {
  renderCalendar(state);
  renderSeeds(state, (msg) => { toast(msg); refresh(); }, refresh);
  renderBasket(state, onSell);
  renderTopbar(state);
  buildToolbar(state, (tool) => { state.tool = tool; refresh(); });
}

function showDayBanner(text) {
  const el = document.getElementById('day-banner');
  el.textContent = text;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 1800);
}

function onSell() {
  const { total, count } = sellBasket(state);
  if (count > 0) {
    sfx.coin();
    toast(`Sold ${count} crops for ${total} coins! 💰`);
    spawnSparkle(380, 280);
    refresh();
    saveGame(state);
  }
}

function doEndDay() {
  if (!state.started) return;
  const { grew, withered, rain, season } = endDay(state);
  sfx.day();
  const bits = [];
  if (grew > 0) bits.push(`${grew} crop${grew > 1 ? 's' : ''} grew`);
  if (withered > 0) bits.push(`${withered} withered — water them!`);
  if (rain) bits.push('rain watered every bed 🌧️');
  showDayBanner(`Day ${state.day} — ${season.name} ${seasonForDay(state.day).dayInSeason}/${season.days}`);
  toast(bits.length ? `Morning! ${bits.join(' · ')}` : 'A quiet morning in the garden.');
  refresh();
  saveGame(state);
}

function toggleMute() {
  state.muted = !state.muted;
  if (state.muted) { /* WebAudio stays silent: sfx guard below */ }
  refresh();
}

// Mute guard: wrap the shared sfx object once.
const realSfx = { ...sfx };
for (const key of Object.keys(sfx)) {
  sfx[key] = (...args) => { if (!state.muted) realSfx[key](...args); };
}

const view = makeInput(canvas, state, {
  toast,
  refresh,
  endDay: doEndDay,
  toggleMute,
});

document.getElementById('end-day-btn').addEventListener('click', doEndDay);
document.getElementById('mute-btn').addEventListener('click', toggleMute);
document.getElementById('new-btn').addEventListener('click', () => {
  if (confirm('Start a brand-new garden? Your current garden will be replaced.')) {
    Object.assign(state, newGameState());
    state.started = true;
    document.getElementById('start-screen').style.display = 'none';
    refresh();
    saveGame(state);
    toast('A fresh patch of earth. Happy planting! 🌱');
  }
});
document.getElementById('start-btn').addEventListener('click', () => {
  unlockAudio();
  state.started = true;
  document.getElementById('start-screen').style.display = 'none';
  sfx.day();
  refresh();
  saveGame(state);
});

// ---- showcase scenes (for screenshots): real game states, no staging tricks ----
function applyScene(name) {
  const base = newGameState();
  base.started = true;
  base.coins = 240;
  base.earned = 310;
  base.harvestedCount = 14;
  base.wateredCount = 31;
  base.tool = 'water';
  base.selectedSeed = 'tomato';
  const setPlot = (i, crop, growth, moisture, weed = false) => {
    base.plots[i] = { crop, growth, moisture, weed, withered: false };
  };
  if (name === 'showcase') {
    base.day = 5; // Spring, day 5 of 7 — lettuce and strawberry in season
    base.weather = 'sunny';
    // Beds with crops at several stages of growth: sprouts, mid growth, ripe.
    setPlot(0, 'lettuce', 1, 90);
    setPlot(1, 'carrot', 1, 70);
    setPlot(2, 'tomato', 1, 100);
    setPlot(3, 'sunflower', 2, 45);
    setPlot(4, 'strawberry', 1, 80);
    setPlot(5, 'pumpkin', 2, 60);
    setPlot(6, 'carrot', 2, 85);
    setPlot(7, 'lettuce', 1, 40);
    setPlot(8, 'tomato', 2, 95);
    setPlot(9, 'sunflower', 1, 30);
    setPlot(10, 'strawberry', 3, 75);
    setPlot(11, 'pumpkin', 4, 55);
    setPlot(12, 'lettuce', 1, 100);
    setPlot(13, 'carrot', 1, 65);
    setPlot(14, 'tomato', 3, 90);
    setPlot(15, null, 0, 50, true);
    setPlot(16, 'sunflower', 2, 70);
    setPlot(17, 'strawberry', 2, 85);
    setPlot(18, 'pumpkin', 3, 45);
    setPlot(19, null, 0, 80);
    setPlot(20, 'carrot', 2, 95);
    setPlot(21, 'tomato', 1, 60);
    setPlot(22, 'lettuce', 1, 75);
    setPlot(23, 'sunflower', 2, 100);
    base.basket = { lettuce: 3, carrot: 2, sunflower: 1, tomato: 2, strawberry: 0, pumpkin: 0 };
    base.seeds = { lettuce: 4, carrot: 3, sunflower: 2, tomato: 2, strawberry: 1, pumpkin: 1 };
  } else if (name === 'harvest') {
    base.day = 9; // Spring, day 2 of 7
    base.weather = 'sunny';
    base.tool = 'harvest';
    for (let i = 0; i < 24; i++) {
      const id = CROP_ORDER[i % CROP_ORDER.length];
      const crop = CROPS[id];
      setPlot(i, id, crop.growDays, 55 + ((i * 13) % 40));
    }
    base.basket = { lettuce: 5, carrot: 4, sunflower: 3, tomato: 2, strawberry: 2, pumpkin: 1 };
    base.seeds = { lettuce: 6, carrot: 4, sunflower: 3, tomato: 2, strawberry: 2, pumpkin: 1 };
  } else if (name === 'autumn') {
    base.day = 16; // Autumn, day 2 of 7 — pumpkin and carrot in season
    base.weather = 'sunny';
    setPlot(0, 'pumpkin', 4, 80);
    setPlot(1, 'pumpkin', 4, 70);
    setPlot(2, 'carrot', 2, 90);
    setPlot(3, 'pumpkin', 3, 60);
    setPlot(4, 'carrot', 2, 50);
    setPlot(5, 'tomato', 2, 65);
    setPlot(6, 'pumpkin', 4, 85);
    setPlot(7, 'carrot', 1, 75);
    setPlot(8, 'lettuce', 1, 95);
    setPlot(9, 'pumpkin', 3, 55);
    setPlot(10, 'carrot', 2, 80);
    setPlot(11, 'sunflower', 2, 40);
    setPlot(12, 'pumpkin', 4, 90);
    setPlot(13, 'carrot', 2, 70);
    setPlot(14, 'tomato', 1, 60);
    setPlot(15, 'pumpkin', 3, 75);
    setPlot(16, 'lettuce', 1, 85);
    setPlot(17, 'carrot', 2, 65);
    setPlot(18, 'pumpkin', 4, 95);
    setPlot(19, null, 0, 70, true);
    setPlot(20, 'carrot', 2, 88);
    setPlot(21, 'pumpkin', 3, 52);
    setPlot(22, 'lettuce', 1, 78);
    setPlot(23, 'carrot', 2, 92);
    base.basket = { lettuce: 1, carrot: 6, sunflower: 0, tomato: 1, strawberry: 0, pumpkin: 3 };
    base.seeds = { lettuce: 3, carrot: 5, sunflower: 1, tomato: 1, strawberry: 0, pumpkin: 2 };
  } else if (name === 'rain') {
    base.day = 5; // Spring, day 5 of 7
    base.weather = 'rainy';
    setPlot(0, 'strawberry', 3, 100);
    setPlot(1, 'tomato', 2, 100);
    setPlot(2, 'lettuce', 1, 100);
    setPlot(3, 'carrot', 2, 100);
    setPlot(4, 'sunflower', 2, 100);
    setPlot(5, 'tomato', 3, 100);
    setPlot(6, 'strawberry', 2, 100);
    setPlot(7, 'carrot', 1, 100);
    setPlot(8, 'lettuce', 1, 100);
    setPlot(9, 'pumpkin', 2, 100);
    setPlot(10, 'tomato', 3, 100);
    setPlot(11, 'sunflower', 1, 100);
    setPlot(12, 'strawberry', 3, 100);
    setPlot(13, 'carrot', 2, 100);
    setPlot(14, 'lettuce', 1, 100);
    setPlot(15, 'pumpkin', 1, 100);
    setPlot(16, 'tomato', 2, 100);
    setPlot(17, 'sunflower', 2, 100);
    setPlot(18, 'strawberry', 2, 100);
    setPlot(19, 'carrot', 2, 100);
    setPlot(20, 'lettuce', 1, 100);
    setPlot(21, 'tomato', 3, 100);
    setPlot(22, 'pumpkin', 2, 100);
    setPlot(23, 'sunflower', 1, 100);
    base.basket = { lettuce: 2, carrot: 1, sunflower: 2, tomato: 3, strawberry: 1, pumpkin: 0 };
    base.seeds = { lettuce: 5, carrot: 4, sunflower: 3, tomato: 3, strawberry: 2, pumpkin: 1 };
  } else {
    return;
  }
  // Mutate the live state object (input handlers close over it), never reassign.
  Object.assign(state, base);
  document.getElementById('start-screen').style.display = 'none';
}

const scene = new URLSearchParams(location.search).get('scene');
if (scene) applyScene(scene);

refresh();
if (state.started) document.getElementById('start-screen').style.display = 'none';

// Game loop: render every frame so growth, bees, rain and particles stay alive.
function loop(now) {
  render(ctx, state, { seasonInfo: seasonOf(state), hover: view.hover, mouse: view.mouse }, now);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Autosave every 10 seconds while playing.
setInterval(() => { if (state.started) saveGame(state); }, 10000);
