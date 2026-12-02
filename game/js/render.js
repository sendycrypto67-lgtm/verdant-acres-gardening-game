// Verdant Acres — canvas rendering: beds, crops at every growth stage,
// water particles, rain, bees, and the watering can in the player's hand.
// All art is drawn in code; no image files are loaded.

import { CROPS, SEASONS } from './crops.js';
import { COLS, ROWS } from './state.js';

export const PLOT = { x: 52, y: 66, w: 108, h: 104, gap: 14 };

const particles = [];
const bees = [
  { x: 120, y: 120, t: 0, speed: 0.6 },
  { x: 480, y: 90, t: 2, speed: 0.45 },
  { x: 640, y: 200, t: 4, speed: 0.55 },
];

export function spawnWater(x, y) {
  for (let i = 0; i < 14; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 26, y: y - 6,
      vx: (Math.random() - 0.5) * 40, vy: 60 + Math.random() * 90,
      life: 0.55, max: 0.55, color: '#5db9e8', size: 2 + Math.random() * 2.5,
    });
  }
}

export function spawnSparkle(x, y, color) {
  for (let i = 0; i < 10; i++) {
    particles.push({
      x, y, vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 70,
      life: 0.6, max: 0.6, color: color || '#ffd54a', size: 2 + Math.random() * 2,
    });
  }
}

export function spawnLeaf(x, y) {
  for (let i = 0; i < 8; i++) {
    particles.push({
      x, y, vx: (Math.random() - 0.5) * 70, vy: 20 + Math.random() * 50,
      life: 0.8, max: 0.8, color: '#7dc383', size: 3 + Math.random() * 2,
    });
  }
}

function plotRect(col, row) {
  return {
    x: PLOT.x + col * (PLOT.w + PLOT.gap),
    y: PLOT.y + row * (PLOT.h + PLOT.gap),
    w: PLOT.w, h: PLOT.h,
  };
}

export function plotAt(px, py) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const r = plotRect(col, row);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return row * COLS + col;
    }
  }
  return -1;
}

export function plotCenter(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const r = plotRect(col, row);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.55, size * 0.42, size * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop at its growth stage (0..growDays) inside a plot rect. */
function drawPlant(ctx, crop, stage, maxStage, cx, baseY, withered) {
  const f = Math.min(1, stage / maxStage); // 0 seed .. 1 ripe
  const s = 10 + f * 26; // plant size grows with stage
  const stem = withered ? '#8a6d4b' : '#4e9a51';
  const leaf = withered ? '#a08a5a' : crop.color;
  if (f <= 0.05) {
    // Seeds: three dots in the soil.
    ctx.fillStyle = withered ? '#9a8a6a' : '#6b4a2f';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY - 4, 3, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  // Stem.
  ctx.strokeStyle = stem;
  ctx.lineWidth = 3 + f * 2;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + 4, baseY - s * 0.55, cx, baseY - s);
  ctx.stroke();
  // Leaves by stage.
  const leafCount = f < 0.35 ? 2 : f < 0.7 ? 4 : 6;
  for (let i = 0; i < leafCount; i++) {
    const a = -Math.PI / 2 + (i - (leafCount - 1) / 2) * 0.55;
    drawLeaf(ctx, cx, baseY - s * (0.45 + (i % 2) * 0.25), s * 0.42, a, leaf);
  }
  if (crop.id === 'sunflower' && f > 0.5) {
    // Big yellow head.
    const hy = baseY - s - 6;
    ctx.fillStyle = withered ? '#a08a5a' : '#f2c230';
    for (let p = 0; p < 10; p++) {
      const a = (p / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 13, hy + Math.sin(a) * 13, 7, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = withered ? '#8a6d4b' : '#8a5a19';
    ctx.beginPath(); ctx.arc(cx, hy, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = withered ? '#6b5636' : '#5d3f10';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(cx - 4 + (i % 3) * 4, hy - 3 + Math.floor(i / 3) * 6, 1.4, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  if (crop.id === 'pumpkin' && f > 0.6) {
    ctx.fillStyle = withered ? '#a08a5a' : crop.fruitColor;
    ctx.beginPath(); ctx.arc(cx - 8, baseY - 8, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 9, baseY - 6, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = withered ? '#8a6d4b' : '#c96a12';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + 9, baseY - 18); ctx.quadraticCurveTo(cx + 12, baseY - 26, cx + 6, baseY - 28); ctx.stroke();
    return;
  }
  if (f >= 0.85) {
    // Ripe fruit: bright dots the player can spot at a glance.
    const fruit = withered ? '#a08a5a' : crop.fruitColor;
    const spots = crop.id === 'lettuce'
      ? [[-10, -s * 0.5, 8], [8, -s * 0.62, 9], [0, -s * 0.35, 7]]
      : [[-11, -s * 0.55, 6], [10, -s * 0.7, 6], [0, -s * 0.45, 6], [-4, -s * 0.8, 5]];
    ctx.fillStyle = fruit;
    for (const [dx, dy, r] of spots) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.beginPath(); ctx.arc(cx + dx - 2, baseY + dy - 2, r * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = fruit;
    }
    // Ripe glow ring.
    ctx.strokeStyle = 'rgba(255,213,74,.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.arc(cx, baseY - s * 0.55, s * 0.85, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  } else if (f > 0.45) {
    // Buds: small pale dots.
    ctx.fillStyle = withered ? '#a08a5a' : '#fff3bf';
    for (const [dx, dy] of [[-8, -s * 0.7], [7, -s * 0.6], [0, -s * 0.85]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawWeed(ctx, cx, baseY) {
  ctx.strokeStyle = '#5d7a3a';
  ctx.lineWidth = 2;
  for (const dx of [-14, -4, 6, 14]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, baseY);
    ctx.quadraticCurveTo(cx + dx + 3, baseY - 16, cx + dx - 2, baseY - 26);
    ctx.stroke();
  }
}

function drawWateringCan(ctx, x, y) {
  // The can in the player's hand, drawn beside the cursor.
  ctx.save();
  ctx.translate(x + 14, y - 8);
  ctx.rotate(-0.25);
  ctx.fillStyle = '#5b8fd6';
  roundRect(ctx, -16, -12, 34, 24, 7);
  ctx.fill();
  ctx.strokeStyle = '#3a6ea8';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(18, -6); ctx.lineTo(34, -16); ctx.stroke();
  ctx.fillStyle = '#7fb3e8';
  ctx.beginPath(); ctx.arc(36, -17, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a6ea8';
  ctx.beginPath(); ctx.arc(-20, 0, 9, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  ctx.fillStyle = '#ffd54a';
  ctx.fillRect(-14, -9, 30, 4);
  ctx.restore();
}

export function render(ctx, state, view, now) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const { season } = view.seasonInfo;
  // Sky-tinted grass.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(1, '#8fbf6f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Soft grass texture dots.
  ctx.fillStyle = 'rgba(255,255,255,.10)';
  for (let i = 0; i < 40; i++) {
    const gx = (i * 173) % W;
    const gy = 30 + ((i * 97) % (H - 60));
    ctx.beginPath(); ctx.arc(gx, gy, 2, 0, Math.PI * 2); ctx.fill();
  }
  // Fence along the top.
  ctx.fillStyle = '#a9805a';
  ctx.fillRect(0, 8, W, 8);
  for (let x = 20; x < W; x += 90) ctx.fillRect(x, 0, 10, 22);
  // Season label on the garden.
  ctx.fillStyle = 'rgba(44,36,23,.75)';
  ctx.font = 'bold 15px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${season.icon} ${season.name} garden — Day ${state.day} · bonus: ${season.bonus.map((id) => CROPS[id].name).join(' + ')}`, 52, 48);
  ctx.textAlign = 'right';
  ctx.fillText(state.weather === 'rainy' ? '🌧 Rain waters every bed today' : '☀️ A fine day for gardening', W - 24, 48);
  ctx.textAlign = 'left';

  // Beds.
  for (let i = 0; i < state.plots.length; i++) {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const r = plotRect(col, row);
    const plot = state.plots[i];
    // Soil: darker when wet, pale when dry.
    const wet = plot.moisture / 100;
    const base = Math.round(122 + wet * -38);
    const baseG = Math.round(84 + wet * -26);
    ctx.fillStyle = `rgb(${base},${baseG},52)`;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    ctx.lineWidth = 2;
    for (let fy = r.y + 22; fy < r.y + r.h - 8; fy += 22) {
      ctx.beginPath(); ctx.moveTo(r.x + 8, fy); ctx.lineTo(r.x + r.w - 8, fy); ctx.stroke();
    }
    // Moisture dots.
    if (plot.moisture >= 60) {
      ctx.fillStyle = 'rgba(93,185,232,.55)';
      for (const [dx, dy] of [[14, 14], [r.w - 16, 18], [20, r.h - 14]]) {
        ctx.beginPath(); ctx.arc(r.x + dx, r.y + dy, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    const cx = r.x + r.w / 2;
    const baseY = r.y + r.h - 12;
    if (plot.crop) {
      const crop = CROPS[plot.crop];
      drawPlant(ctx, crop, plot.growth, crop.growDays, cx, baseY, plot.withered);
      if (plot.withered) {
        ctx.fillStyle = '#7a5a2e';
        ctx.font = 'bold 12px Trebuchet MS, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('withered', cx, r.y + 16);
        ctx.textAlign = 'left';
      } else if (plot.growth >= crop.growDays) {
        ctx.fillStyle = '#ffd54a';
        ctx.font = 'bold 12px Trebuchet MS, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✓ ripe!', cx, r.y + 16);
        ctx.textAlign = 'left';
      }
    }
    if (plot.weed) drawWeed(ctx, cx, baseY);
    // Hover highlight.
    if (view.hover === i) {
      ctx.strokeStyle = state.tool === 'water' ? '#5db9e8' : state.tool === 'harvest' ? '#ffd54a' : '#fff';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14);
      ctx.stroke();
    }
  }

  // Bees drift across the garden.
  ctx.fillStyle = '#3a2c10';
  for (const bee of bees) {
    const bx = (bee.x + now * 0.02 * bee.speed) % (W + 40) - 20;
    const by = bee.y + Math.sin(now * 0.004 + bee.t) * 12;
    ctx.beginPath(); ctx.ellipse(bx, by, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(58,44,16,.5)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(bx - 4, by - 4, 4, 2.5, -0.6, 0, Math.PI * 2); ctx.stroke();
  }

  // Rain.
  if (state.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(120,170,220,.6)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 60; i++) {
      const rx = (i * 47 + now * 0.35) % W;
      const ry = (i * 89 + now * 0.9) % H;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 14); ctx.stroke();
    }
  }

  // Particles.
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= 0.016;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.x += p.vx * 0.016;
    p.y += p.vy * 0.016;
    p.vy += 60 * 0.016;
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Watering can in hand when the water tool is active.
  if (state.tool === 'water' && view.mouse.x >= 0) {
    drawWateringCan(ctx, view.mouse.x, view.mouse.y);
  }
  // Tool cursor label.
  if (view.hover >= 0 && state.tool !== 'water') {
    ctx.fillStyle = 'rgba(44,36,23,.8)';
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    const label = state.tool === 'harvest' ? '🧺 harvest' : state.tool === 'shovel' ? '🪓 clear' : '🌱 plant';
    ctx.fillText(label, view.mouse.x + 12, view.mouse.y + 26);
  }
}

export { SEASONS };
