// Verdant Acres — mouse and keyboard input: tools, seed selection, shortcuts.
// One sentence of instructions: click a seed, click a bed to plant, water it,
// harvest when ripe, end the day to grow.

import { CROP_ORDER } from './crops.js';
import { plotAt, plotCenter, spawnWater, spawnSparkle, spawnLeaf } from './render.js';
import { plantSeed, waterPlot, harvestPlot, clearPlot } from './state.js';
import { sfx } from './audio.js';

export function makeInput(canvas, state, hooks) {
  // Start the cursor over a middle bed so the tool in hand (the watering can)
  // is visible at once; the first real mouse move takes over from here.
  const view = { hover: 8, mouse: plotCenter(8) };

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function actOnPlot(index) {
    if (index < 0) return;
    const center = plotCenter(index);
    let message = null;
    if (state.tool === 'water') {
      message = waterPlot(state, index);
      if (message && !message.startsWith('Soil')) { spawnWater(center.x, center.y); sfx.water(); }
      else if (message) sfx.error();
    } else if (state.tool === 'harvest') {
      message = harvestPlot(state, index);
      if (message && message.startsWith('Harvested')) { spawnSparkle(center.x, center.y - 20); sfx.harvest(); }
      else if (message) sfx.error();
    } else if (state.tool === 'shovel') {
      message = clearPlot(state, index);
      if (message) { spawnLeaf(center.x, center.y); sfx.weed(); }
      else sfx.error();
    } else if (state.tool === 'seed') {
      message = plantSeed(state, index);
      if (message && message.startsWith('Planted')) { spawnSparkle(center.x, center.y - 10, '#7dc383'); sfx.plant(); }
      else if (message) sfx.error();
    }
    if (message) hooks.toast(message);
    hooks.refresh();
  }

  canvas.addEventListener('mousemove', (event) => {
    const pos = canvasPos(event);
    view.mouse = pos;
    view.hover = plotAt(pos.x, pos.y);
  });
  canvas.addEventListener('mouseleave', () => { view.hover = -1; view.mouse = { x: -1, y: -1 }; });
  canvas.addEventListener('click', (event) => {
    if (!state.started) return;
    const pos = canvasPos(event);
    actOnPlot(plotAt(pos.x, pos.y));
  });

  window.addEventListener('keydown', (event) => {
    if (!state.started) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '6') {
      const id = CROP_ORDER[Number(key) - 1];
      if (id) { state.selectedSeed = id; state.tool = 'seed'; hooks.refresh(); hooks.toast(`${id} seed selected`); }
    } else if (key === 'q') { state.tool = 'water'; hooks.refresh(); }
    else if (key === 'e') { state.tool = 'harvest'; hooks.refresh(); }
    else if (key === 'r') { state.tool = 'shovel'; hooks.refresh(); }
    else if (key === ' ') { event.preventDefault(); hooks.endDay(); }
    else if (key === 'm') { hooks.toggleMute(); }
  });

  return view;
}
