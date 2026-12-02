// render.js — all drawing: the pixel-art garden, flowers, particles and HUD.
// The garden is drawn fresh every frame from game state; no image assets.

import { flowerById, GROWTH_STAGES } from './flowers.js';
import { SEASONS, seasonForDay, dayInSeason } from './seasons.js';
import { bedStage, bedIsBloomed } from './beds.js';
import { TARGET_COINS } from './economy.js';

export const W = 1280;
export const H = 720;
export const TOP_H = 60;
export const LEFT_W = 190;
export const RIGHT_X = 1090;
export const GARDEN = { x: 190, y: 60, w: 900, h: 580 };
export const BED_ORIGIN = { x: 210, y: 86 };
export const BED_W = 200;
export const BED_H = 158;
export const BED_GAP_X = 20;
export const BED_GAP_Y = 18;

export function bedRect(bed) {
  return {
    x: BED_ORIGIN.x + bed.col * (BED_W + BED_GAP_X),
    y: BED_ORIGIN.y + bed.row * (BED_H + BED_GAP_Y),
    w: BED_W, h: BED_H,
  };
}

export function bedCenter(bed) {
  const r = bedRect(bed);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

// ---- small drawing helpers -------------------------------------------------

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill = 'rgba(255,246,229,0.96)') {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  roundRect(ctx, x + 2, y + 3, w, h, 12);
  ctx.fill();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a05b';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
}

export function text(ctx, str, x, y, size, color, align = 'left', bold = true) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ---- particles -------------------------------------------------------------

export function createParticles() {
  return { petals: [], butterflies: [], bees: [], sparks: [], drops: [], floats: [] };
}

export function spawnPetal(p, rng = Math.random) {
  p.petals.push({
    x: 190 + rng() * 900, y: 60 + rng() * 120,
    vx: (rng() - 0.5) * 12, vy: 14 + rng() * 18,
    rot: rng() * 6.28, vr: (rng() - 0.5) * 2,
    size: 5 + rng() * 5,
    color: ['#ffc2d1', '#ffffff', '#e0aaff', '#ffd93d'][Math.floor(rng() * 4)],
    life: 14,
  });
}

export function spawnButterfly(p, rng = Math.random) {
  p.butterflies.push({
    x: 250 + rng() * 750, y: 120 + rng() * 380,
    t: rng() * 100, speed: 0.6 + rng() * 0.5,
    color: ['#ff8fab', '#8ecae6', '#ffd93d', '#c77dff'][Math.floor(rng() * 4)],
    life: 20,
  });
}

export function spawnBee(p, rng = Math.random) {
  p.bees.push({
    x: 250 + rng() * 750, y: 120 + rng() * 380,
    t: rng() * 100, speed: 1 + rng() * 0.6,
    life: 16,
  });
}

export function spawnSparkle(p, x, y, color = '#ffd93d', n = 10) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 30 + Math.random() * 60;
    p.sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, life: 0.8, max: 0.8, color, size: 3 + Math.random() * 3 });
  }
}

export function spawnDrops(p, x, y, n = 8) {
  for (let i = 0; i < n; i++) {
    p.drops.push({ x: x + (Math.random() - 0.5) * 30, y, vy: 120 + Math.random() * 80, life: 0.7, max: 0.7 });
  }
}

export function addFloat(p, x, y, str, color = '#ffd93d') {
  p.floats.push({ x, y, str, color, life: 1.6, max: 1.6 });
}

export function updateParticles(p, dt, rng = Math.random) {
  if (Math.random() < dt * 0.7) spawnPetal(p, rng);
  if (p.butterflies.length < 3 && Math.random() < dt * 0.15) spawnButterfly(p, rng);
  if (p.bees.length < 2 && Math.random() < dt * 0.12) spawnBee(p, rng);
  for (const pt of p.petals) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.rot += pt.vr * dt; pt.life -= dt;
  }
  p.petals = p.petals.filter((x) => x.life > 0 && x.y < 660);
  for (const b of p.butterflies) {
    b.t += dt * b.speed;
    b.x += Math.sin(b.t * 0.7) * 22 * dt;
    b.y += Math.cos(b.t * 0.9) * 14 * dt;
    b.life -= dt;
  }
  p.butterflies = p.butterflies.filter((x) => x.life > 0);
  for (const b of p.bees) {
    b.t += dt * b.speed;
    b.x += Math.sin(b.t * 1.3) * 40 * dt;
    b.y += Math.cos(b.t * 1.7) * 26 * dt;
    b.life -= dt;
  }
  p.bees = p.bees.filter((x) => x.life > 0);
  for (const s of p.sparks) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt; s.life -= dt;
  }
  p.sparks = p.sparks.filter((x) => x.life > 0);
  for (const d of p.drops) {
    d.y += d.vy * dt; d.life -= dt;
  }
  p.drops = p.drops.filter((x) => x.life > 0);
  for (const f of p.floats) {
    f.y -= 34 * dt; f.life -= dt;
  }
  p.floats = p.floats.filter((x) => x.life > 0);
}

// ---- garden background -----------------------------------------------------

export function drawGardenBase(ctx, game, time) {
  const g = GARDEN;
  // sky-to-grass gradient
  const grad = ctx.createLinearGradient(0, g.y, 0, g.y + g.h);
  const season = seasonForDay(game.day);
  grad.addColorStop(0, season.id === 'winter' ? '#cfe8f5' : '#bfe8c9');
  grad.addColorStop(1, season.id === 'winter' ? '#eef6ee' : '#8fd07a');
  ctx.fillStyle = grad;
  ctx.fillRect(g.x, g.y, g.w, g.h);

  // grass checker
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  const cs = 40;
  for (let yy = g.y; yy < g.y + g.h; yy += cs) {
    for (let xx = g.x; xx < g.x + g.w; xx += cs) {
      if (((xx - g.x) / cs + (yy - g.y) / cs) % 2 === 0) ctx.fillRect(xx, yy, cs, cs);
    }
  }
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(g.x, g.y, g.w, 26);
  }

  // stone path along the bottom of the garden
  ctx.fillStyle = '#e8dcc3';
  ctx.fillRect(g.x, 606, g.w, 34);
  ctx.fillStyle = '#d5c49c';
  for (let xx = g.x + 8; xx < g.x + g.w; xx += 64) ctx.fillRect(xx, 612, 48, 22);

  // white picket fence along the top
  ctx.fillStyle = '#fff6e5';
  for (let xx = g.x + 10; xx < g.x + g.w - 10; xx += 26) {
    ctx.fillRect(xx, 66, 8, 18);
    ctx.fillRect(xx - 2, 62, 12, 5);
  }
  ctx.fillRect(g.x, 78, g.w, 4);

  // fountain (decor, top-right corner, always drawn)
  const fx = 1020, fy = 84;
  ctx.fillStyle = '#9db8c9';
  ctx.beginPath(); ctx.ellipse(fx, fy + 16, 42, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7ec8e3';
  ctx.beginPath(); ctx.ellipse(fx, fy + 14, 36, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8f6ff';
  ctx.beginPath(); ctx.ellipse(fx, fy + 12, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9d6df';
  ctx.fillRect(fx - 5, fy - 8, 10, 22);
  ctx.fillStyle = '#a8d8ea';
  ctx.fillRect(fx - 2, fy - 16 - Math.sin(time * 2) * 2, 4, 10);

  // bought decor
  if (game.economy.decor.includes('arch')) {
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(640, 640, 26, Math.PI, 0); ctx.stroke();
  }
  if (game.economy.decor.includes('bench')) {
    ctx.fillStyle = '#8a5a3b'; ctx.fillRect(240, 612, 60, 8); ctx.fillRect(246, 620, 6, 12); ctx.fillRect(288, 620, 6, 12);
  }
  if (game.economy.decor.includes('lantern')) {
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(1040, 620, 10 + Math.sin(time * 3) * 1.5, 0, Math.PI * 2); ctx.fill();
  }
  if (game.economy.decor.includes('beehive')) {
    ctx.fillStyle = '#d9a441'; ctx.fillRect(1030, 560, 26, 30);
    ctx.fillStyle = '#b8860b'; ctx.fillRect(1030, 570, 26, 4); ctx.fillRect(1030, 580, 26, 4);
  }
}

// ---- beds and flowers ------------------------------------------------------

export function drawBed(ctx, bed, time) {
  const r = bedRect(bed);
  const stage = bedStage(bed);
  // soil
  ctx.fillStyle = bed.tilled ? '#8a5a3b' : '#6db84a';
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.strokeStyle = bed.tilled ? '#6b4423' : '#4e9a3d';
  ctx.lineWidth = 3;
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.stroke();
  if (!bed.tilled) {
    // grass tufts on untilled plot
    ctx.fillStyle = '#5aa844';
    for (let i = 0; i < 8; i++) {
      const gx = r.x + 24 + i * 20;
      const gy = r.y + 30 + (i % 3) * 44;
      ctx.fillRect(gx, gy, 4, 12); ctx.fillRect(gx + 5, gy + 3, 4, 9); ctx.fillRect(gx + 10, gy, 4, 12);
    }
    text(ctx, 'Untilled', r.x + r.w / 2, r.y + r.h - 18, 13, 'rgba(255,255,255,0.85)', 'center');
    return;
  }
  // tilled furrows
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  for (let i = 1; i < 4; i++) ctx.fillRect(r.x + 10, r.y + i * (r.h / 4) - 2, r.w - 20, 4);
  // wet soil sheen
  if (bed.watered) {
    ctx.fillStyle = 'rgba(90,160,255,0.25)';
    roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 11);
    ctx.fill();
  }
  // wilt warning
  if (bed.flowerId && bed.wilt > 18) {
    text(ctx, '💧 thirsty!', r.x + r.w / 2, r.y + 16, 13, '#ffd93d', 'center');
  }
  if (bed.flowerId) {
    const flower = flowerById(bed.flowerId);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2 + 18;
    drawFlower(ctx, flower, stage, cx, cy, 1, time, bed.watered);
    text(ctx, flower.name, r.x + r.w / 2, r.y + 18, 13, '#fff6e5', 'center');
    text(ctx, GROWTH_STAGES[stage], r.x + r.w / 2, r.y + r.h - 16, 12, stage === 3 ? '#ffd93d' : 'rgba(255,255,255,0.8)', 'center');
    if (stage === 3) {
      // ready-to-harvest glow
      ctx.strokeStyle = `rgba(255,217,61,${0.5 + Math.sin(time * 4) * 0.3})`;
      ctx.lineWidth = 3;
      roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 12);
      ctx.stroke();
    }
  } else {
    text(ctx, 'Ready to plant', r.x + r.w / 2, r.y + r.h / 2, 14, 'rgba(255,255,255,0.9)', 'center');
  }
  if (bed.sparkle > 0) {
    ctx.fillStyle = `rgba(255,217,61,${Math.min(1, bed.sparkle)})`;
    for (let i = 0; i < 6; i++) {
      const a = time * 2 + i;
      ctx.fillRect(r.x + r.w / 2 + Math.cos(a) * 40, r.y + r.h / 2 + Math.sin(a) * 26, 4, 4);
    }
  }
  if (bed.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${bed.flash})`;
    roundRect(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.fill();
  }
}

export function drawFlower(ctx, flower, stage, cx, cy, scale, time, watered) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const sway = Math.sin(time * 2 + cx * 0.05) * (stage >= 2 ? 2 : 0);
  if (stage === 0) {
    // seeds: three dots
    ctx.fillStyle = '#5b3a29';
    ctx.fillRect(-14, -2, 5, 4); ctx.fillRect(-2, 2, 5, 4); ctx.fillRect(10, -3, 5, 4);
  } else if (stage === 1) {
    // sprout: two leaves
    ctx.fillStyle = '#4e9a3d';
    ctx.beginPath(); ctx.ellipse(-6, -8, 7, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, -8, 7, 4, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3e9e4d';
    ctx.fillRect(-1, -14, 3, 16);
  } else {
    // stem + leaves
    ctx.fillStyle = flower.stem;
    ctx.fillRect(-2, -34, 4, 36);
    ctx.beginPath(); ctx.ellipse(-9, -12, 8, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -16, 8, 4, 0.5, 0, Math.PI * 2); ctx.fill();
    if (stage === 2) {
      // closed bud
      ctx.fillStyle = flower.petal;
      ctx.beginPath(); ctx.ellipse(0, -40, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = flower.center;
      ctx.beginPath(); ctx.ellipse(0, -40, 3, 5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      // full bloom: petals around a centre
      ctx.translate(sway, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.fillStyle = flower.petal;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 11, -44 + Math.sin(a) * 11, 8, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = flower.center;
      ctx.beginPath(); ctx.arc(0, -44, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.arc(-2, -47, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// ---- particles drawing -----------------------------------------------------

export function drawParticles(ctx, p, time) {
  for (const pt of p.petals) {
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rot);
    ctx.fillStyle = pt.color;
    ctx.fillRect(-pt.size / 2, -pt.size / 4, pt.size, pt.size / 2);
    ctx.restore();
  }
  for (const b of p.butterflies) {
    const flap = Math.sin(time * 14 + b.t) * 0.7;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.ellipse(-5, -2 - flap * 3, 6, 4 + flap * 3, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, -2 - flap * 3, 6, 4 + flap * 3, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1d3a';
    ctx.fillRect(-1, -4, 2, 8);
    ctx.restore();
  }
  for (const b of p.bees) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1d3a';
    ctx.fillRect(-2, -4, 2, 8); ctx.fillRect(2, -4, 2, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.ellipse(0, -5, 4, 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const s of p.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.max);
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    ctx.globalAlpha = 1;
  }
  for (const d of p.drops) {
    ctx.globalAlpha = Math.max(0, d.life / d.max);
    ctx.fillStyle = '#7ec8e3';
    ctx.fillRect(d.x, d.y, 3, 7);
    ctx.globalAlpha = 1;
  }
  for (const f of p.floats) {
    ctx.globalAlpha = Math.max(0, f.life / f.max);
    text(ctx, f.str, f.x, f.y, 18, f.color, 'center');
    ctx.globalAlpha = 1;
  }
}

// ---- HUD -------------------------------------------------------------------

export function drawTopBar(ctx, game) {
  ctx.fillStyle = '#fff6e5';
  ctx.fillRect(0, 0, W, TOP_H);
  ctx.fillStyle = '#d9a05b';
  ctx.fillRect(0, TOP_H - 4, W, 4);
  text(ctx, '🌸 PETAL KINGDOM', 16, 30, 24, '#7b2d5e');
  // coins
  drawCoin(ctx, 300, 30, 11);
  text(ctx, `${game.economy.coins}`, 318, 30, 22, '#7b4b1e');
  // level + xp
  text(ctx, `Lv ${game.economy.level}`, 470, 30, 20, '#2e7d52');
  ctx.fillStyle = '#e0d5c1';
  roundRect(ctx, 520, 22, 110, 14, 7); ctx.fill();
  ctx.fillStyle = '#7dd8a6';
  roundRect(ctx, 520, 22, 110 * (game.economy.xp / 100), 14, 7); ctx.fill();
  // target
  const prog = Math.min(1, game.economy.coins / TARGET_COINS);
  text(ctx, `Target ${TARGET_COINS} 🪙`, 660, 20, 15, '#7b4b1e');
  ctx.fillStyle = '#e0d5c1';
  roundRect(ctx, 660, 32, 150, 12, 6); ctx.fill();
  ctx.fillStyle = prog >= 1 ? '#ffd93d' : '#ff9f1c';
  roundRect(ctx, 660, 32, 150 * prog, 12, 6); ctx.fill();
  text(ctx, `${Math.round(prog * 100)}%`, 818, 38, 13, '#7b4b1e');
  // season calendar (always visible)
  const season = seasonForDay(game.day);
  let cx = 880;
  for (const s of SEASONS) {
    const active = s.id === season.id;
    ctx.fillStyle = active ? s.color : 'rgba(0,0,0,0.08)';
    roundRect(ctx, cx, 12, 88, 36, 8); ctx.fill();
    ctx.strokeStyle = active ? s.dark : 'rgba(0,0,0,0.15)';
    ctx.lineWidth = active ? 3 : 1;
    roundRect(ctx, cx, 12, 88, 36, 8); ctx.stroke();
    text(ctx, `${s.icon} ${s.name}`, cx + 44, 30, 13, active ? '#2b1d3a' : '#8a7d6b', 'center');
    cx += 94;
  }
  ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#7b4b1e';
  ctx.textAlign = 'right';
  ctx.fillText(`Day ${game.day}/28 · ${season.name} day ${dayInSeason(game.day)}/7`, 1264, 56);
}

export function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#b8860b';
  ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('C', x, y + 0.5);
}

export function drawLeftPanel(ctx, game) {
  const x = 8, y = TOP_H + 8, w = LEFT_W - 16;
  panel(ctx, x, y, w, 178);
  text(ctx, '🛠 TOOLS  (1-4)', x + 12, y + 18, 14, '#7b2d5e');
  const tools = [
    { id: 'hoe', label: 'Hoe — till', key: '1' },
    { id: 'seed', label: 'Seeds — plant', key: '2' },
    { id: 'water', label: 'Can — water', key: '3' },
    { id: 'harvest', label: 'Basket — pick', key: '4' },
  ];
  tools.forEach((t, i) => {
    const ty = y + 40 + i * 34;
    const sel = game.player.tool === t.id;
    ctx.fillStyle = sel ? '#ffd93d' : 'rgba(0,0,0,0.06)';
    roundRect(ctx, x + 10, ty, w - 20, 28, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; roundRect(ctx, x + 10, ty, w - 20, 28, 8); ctx.stroke(); }
    text(ctx, `[${t.key}] ${t.label}`, x + 18, ty + 14, 13, '#2b1d3a');
  });

  // seed inventory
  const sy = y + 186;
  panel(ctx, x, sy, w, 216);
  text(ctx, '🌱 SEED BAG  (Q/E)', x + 12, sy + 18, 14, '#7b2d5e');
  const seeds = game.shopSeeds;
  seeds.forEach((f, i) => {
    const iy = sy + 40 + i * 22;
    const sel = game.selectedSeed === f.id;
    if (sel) { ctx.fillStyle = '#ffe9a8'; roundRect(ctx, x + 8, iy - 11, w - 16, 22, 6); ctx.fill(); }
    drawFlower(ctx, f, 3, x + 24, iy + 6, 0.32, game.time, false);
    text(ctx, `${f.name}`, x + 38, iy, 13, '#2b1d3a');
    text(ctx, `×${game.seeds[f.id] || 0}`, x + w - 14, iy, 13, '#7b4b1e', 'right');
  });

  // harvest basket
  const hy = sy + 224;
  panel(ctx, x, hy, w, 150);
  text(ctx, '🧺 HARVEST', x + 12, hy + 18, 14, '#7b2d5e');
  const entries = Object.entries(game.harvest).filter(([, n]) => n > 0);
  if (entries.length === 0) {
    text(ctx, 'Nothing yet —', x + 12, hy + 48, 13, '#8a7d6b');
    text(ctx, 'harvest a bloom!', x + 12, hy + 68, 13, '#8a7d6b');
  } else {
    entries.slice(0, 4).forEach(([id, n], i) => {
      const f = flowerById(id);
      if (!f) return;
      const iy = hy + 44 + i * 22;
      drawFlower(ctx, f, 3, x + 24, iy + 6, 0.3, game.time, false);
      text(ctx, `${f.name}`, x + 38, iy, 13, '#2b1d3a');
      text(ctx, `×${n}`, x + w - 14, iy, 13, '#7b4b1e', 'right');
    });
  }
  text(ctx, `Beauty ${game.economy.beauty + game.blooms * 2}`, x + 12, hy + 132, 12, '#b388eb');
}

export function drawRightPanel(ctx, game) {
  const x = RIGHT_X + 8, y = TOP_H + 8, w = 190 - 16;
  panel(ctx, x, y, w, 252);
  text(ctx, '💐 ORDERS', x + 12, y + 18, 14, '#7b2d5e');
  game.orders.list.forEach((o, i) => {
    const oy = y + 40 + i * 68;
    ctx.fillStyle = o.done ? '#d8f3dc' : 'rgba(0,0,0,0.05)';
    roundRect(ctx, x + 8, oy, w - 16, 60, 8); ctx.fill();
    const needs = Object.entries(o.needs).map(([id, n]) => `${n}× ${flowerById(id)?.name ?? id}`).join(' + ');
    ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
    let shown = needs;
    while (shown.length > 1 && ctx.measureText(shown).width > 146) shown = shown.slice(0, -1);
    if (shown.length < needs.length) shown = shown.slice(0, -1) + '…';
    text(ctx, shown, x + 16, oy + 14, 12, '#2b1d3a');
    drawCoin(ctx, x + 20, oy + 40, 8);
    text(ctx, `${o.reward} coins  +${o.xp} XP`, x + 32, oy + 40, 12, '#7b4b1e');
    const can = game.canFulfillOrder ? game.canFulfillOrder(o) : false;
    text(ctx, o.done ? '✓ Done!' : can ? '✓ Ready — click!' : 'Need flowers…', x + 16, oy + 54, 11, o.done ? '#2e7d52' : can ? '#e63946' : '#8a7d6b');
  });

  // visitors
  const vy = y + 260;
  panel(ctx, x, vy, w, 116);
  text(ctx, '🚶 VISITORS', x + 12, vy + 18, 14, '#7b2d5e');
  if (game.visitors.list.length === 0) {
    text(ctx, 'Visitors stroll in', x + 12, vy + 46, 12, '#8a7d6b');
    text(ctx, 'and tip coins for', x + 12, vy + 64, 12, '#8a7d6b');
    text(ctx, 'a beautiful garden.', x + 12, vy + 82, 12, '#8a7d6b');
  } else {
    game.visitors.list.slice(0, 3).forEach((v, i) => {
      const iy = vy + 44 + i * 22;
      ctx.fillStyle = v.color;
      ctx.beginPath(); ctx.arc(x + 22, iy, 7, 0, Math.PI * 2); ctx.fill();
      text(ctx, `${v.name} — tips ${v.tip} 🪙`, x + 36, iy, 12, '#2b1d3a');
    });
  }

  // missions
  const my = vy + 124;
  panel(ctx, x, my, w, 128);
  text(ctx, '🎯 MISSIONS', x + 12, my + 18, 14, '#7b2d5e');
  game.economy.missions.forEach((m, i) => {
    const iy = my + 40 + i * 30;
    ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
    let shown = m.text;
    while (shown.length > 1 && ctx.measureText((m.done ? '✓ ' : '') + shown).width > w - 26) shown = shown.slice(0, -1);
    if (shown.length < m.text.length) shown = shown.slice(0, -1) + '…';
    text(ctx, m.done ? `✓ ${shown}` : shown, x + 12, iy, 12, m.done ? '#2e7d52' : '#2b1d3a');
    ctx.fillStyle = '#e0d5c1';
    roundRect(ctx, x + 12, iy + 8, w - 24, 6, 3); ctx.fill();
    ctx.fillStyle = '#ff9f1c';
    roundRect(ctx, x + 12, iy + 8, (w - 24) * (m.progress / m.goal), 6, 3); ctx.fill();
  });
}

export const BOTTOM_BUTTONS = [
  { id: 'endday', label: '🌙 End Day', x: 210, y: 656, w: 130, h: 44 },
  { id: 'shop', label: '🛒 Shop', x: 352, y: 656, w: 110, h: 44 },
  { id: 'pause', label: '⏸ Pause', x: 474, y: 656, w: 110, h: 44 },
  { id: 'sound', label: '🔊 Sound', x: 596, y: 656, w: 110, h: 44 },
];

export function drawBottomBar(ctx, game) {
  ctx.fillStyle = '#fff6e5';
  ctx.fillRect(0, 640, W, 80);
  ctx.fillStyle = '#d9a05b';
  ctx.fillRect(0, 640, W, 4);
  // hint
  text(ctx, game.hint, 210, 648, 14, '#7b4b1e');
  // buttons
  for (const b of BOTTOM_BUTTONS) {
    const label = b.id === 'sound' && game.muted ? '🔇 Muted' : b.label;
    ctx.fillStyle = '#7b2d5e';
    roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.fillStyle = '#fff6e5';
    roundRect(ctx, b.x + 2, b.y + 2, b.w - 4, b.h - 4, 8); ctx.fill();
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 15, '#7b2d5e', 'center');
  }
  // score line
  text(ctx, `Score ${game.economy.score}   •   Day ${game.day}/28   •   WASD move · Click bed to act · 1-4 tools · Q/E seeds · B shop`, 730, 678, 13, '#8a7d6b');
}

// ---- overlays ----------------------------------------------------------------

export function drawMenu(ctx, game, time) {
  ctx.fillStyle = 'rgba(43,29,58,0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,246,229,0.97)';
  roundRect(ctx, 340, 130, 600, 440, 20); ctx.fill();
  ctx.strokeStyle = '#d9a05b'; ctx.lineWidth = 3;
  roundRect(ctx, 340, 130, 600, 440, 20); ctx.stroke();
  text(ctx, '🌸 PETAL KINGDOM 🌸', 640, 190, 44, '#7b2d5e', 'center');
  text(ctx, 'Grow a kingdom of flowers, one petal at a time', 640, 232, 18, '#7b4b1e', 'center');
  text(ctx, 'Till soil · Plant seeds · Water · Harvest · Crossbreed rare blooms', 640, 268, 15, '#2b1d3a', 'center');
  text(ctx, 'Fill bouquet orders · Welcome visitors · Beat the 500-coin target', 640, 292, 15, '#2b1d3a', 'center');
  // controls
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  roundRect(ctx, 420, 320, 440, 110, 12); ctx.fill();
  text(ctx, 'WASD / Arrows — walk the garden', 640, 340, 15, '#2b1d3a', 'center');
  text(ctx, 'Mouse click — till, plant, water, harvest', 640, 364, 15, '#2b1d3a', 'center');
  text(ctx, '1-4 tools · Q/E choose seeds · B shop · P pause', 640, 388, 15, '#2b1d3a', 'center');
  text(ctx, 'In-season flowers grow 1.5× faster and sell for +25%', 640, 412, 14, '#b388eb', 'center');
  // pulsing start
  const pulse = 0.7 + Math.sin(time * 4) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#e63946';
  roundRect(ctx, 520, 460, 240, 56, 14); ctx.fill();
  ctx.globalAlpha = 1;
  text(ctx, '▶  CLICK TO START', 640, 489, 20, '#ffffff', 'center');
  text(ctx, 'A free gardening game · 4 seasons · 28 days', 640, 540, 13, '#8a7d6b', 'center');
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(43,29,58,0.55)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, '⏸ PAUSED', 640, 320, 44, '#fff6e5', 'center');
  text(ctx, 'Press P or click Pause to continue', 640, 368, 18, '#ffd93d', 'center');
}

export function drawEndScreen(ctx, game, won) {
  ctx.fillStyle = 'rgba(43,29,58,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,246,229,0.97)';
  roundRect(ctx, 340, 150, 600, 400, 20); ctx.fill();
  ctx.strokeStyle = '#d9a05b'; ctx.lineWidth = 3;
  roundRect(ctx, 340, 150, 600, 400, 20); ctx.stroke();
  text(ctx, won ? '👑 YOUR KINGDOM BLOOMS! 👑' : '🍂 SEASON OVER', 640, 210, 36, won ? '#7b2d5e' : '#7b4b1e', 'center');
  text(ctx, won ? 'You reached the 500-coin target — the garden is famous!' : 'The 28 days are over. The garden will bloom again.', 640, 252, 16, '#2b1d3a', 'center');
  text(ctx, `Coins earned: ${game.economy.coins}  ·  Score: ${game.economy.score}`, 640, 310, 20, '#7b4b1e', 'center');
  text(ctx, `Level ${game.economy.level}  ·  Flowers harvested: ${game.stats.harvested}  ·  Orders done: ${game.stats.orders}`, 640, 344, 17, '#2b1d3a', 'center');
  text(ctx, `Rare crossbreeds: ${game.stats.crosses}  ·  Visitors welcomed: ${game.stats.visitors}`, 640, 372, 17, '#2b1d3a', 'center');
  text(ctx, 'Click to play again', 640, 470, 18, '#e63946', 'center');
}

export function drawShop(ctx, game) {
  ctx.fillStyle = 'rgba(43,29,58,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,246,229,0.98)';
  roundRect(ctx, 240, 90, 800, 540, 18); ctx.fill();
  ctx.strokeStyle = '#d9a05b'; ctx.lineWidth = 3;
  roundRect(ctx, 240, 90, 800, 540, 18); ctx.stroke();
  text(ctx, '🛒 GARDEN SHOP', 640, 130, 30, '#7b2d5e', 'center');
  drawCoin(ctx, 880, 130, 11);
  text(ctx, `${game.economy.coins}`, 898, 130, 20, '#7b4b1e');
  text(ctx, 'SEEDS', 280, 170, 16, '#2e7d52');
  game.shopSeeds.forEach((f, i) => {
    const y = 196 + i * 44;
    const afford = game.economy.coins >= f.seedPrice;
    ctx.fillStyle = afford ? 'rgba(0,0,0,0.05)' : 'rgba(0,0,0,0.02)';
    roundRect(ctx, 270, y, 360, 36, 8); ctx.fill();
    drawFlower(ctx, f, 3, 292, y + 20, 0.4, game.time, false);
    text(ctx, f.name, 312, y + 18, 14, '#2b1d3a');
    text(ctx, f.blurb, 470, y + 18, 11, '#8a7d6b');
    text(ctx, `${f.seedPrice} 🪙`, 560, y + 18, 14, afford ? '#7b4b1e' : '#c0392b', 'right');
    text(ctx, `own ×${game.seeds[f.id] || 0}`, 600, y + 18, 12, '#8a7d6b');
  });
  text(ctx, 'DECORATIONS — raise beauty, bigger visitor tips', 700, 170, 16, '#2e7d52');
  game.shopDecor.forEach((d, i) => {
    const y = 196 + i * 44;
    const owned = game.economy.decor.includes(d.id);
    const afford = game.economy.coins >= d.price;
    ctx.fillStyle = owned ? '#d8f3dc' : 'rgba(0,0,0,0.05)';
    roundRect(ctx, 700, y, 310, 36, 8); ctx.fill();
    text(ctx, d.name, 716, y + 18, 14, '#2b1d3a');
    text(ctx, owned ? '✓ Owned' : `${d.price} 🪙`, 990, y + 18, 14, owned ? '#2e7d52' : afford ? '#7b4b1e' : '#c0392b', 'right');
  });
  text(ctx, 'Click a seed or decoration to buy · Click anywhere else (or B) to close', 640, 600, 14, '#8a7d6b', 'center');
}
