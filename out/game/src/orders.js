// orders.js — bouquet orders, visitors and the coins they bring.

import { FLOWERS, flowerById } from './flowers.js';

let orderSeq = 1;
let visitorSeq = 1;

const VISITOR_NAMES = [
  'Mira', 'Bram', 'Lila', 'Oscar', 'Nia', 'Theo', 'Sari', 'Kiko', 'Aya', 'Reno',
];

export function createOrders() {
  return { list: [], timer: 0 };
}

// An order asks for 2-3 flowers of 1-2 kinds.
export function makeOrder(day, rng = Math.random) {
  const kinds = FLOWERS.filter((f) => !f.rare);
  const pick = () => kinds[Math.floor(rng() * kinds.length)];
  const needs = {};
  const n = 2 + Math.floor(rng() * 2);
  for (let i = 0; i < n; i++) {
    const f = pick();
    needs[f.id] = (needs[f.id] || 0) + 1;
  }
  const reward = Object.entries(needs).reduce((sum, [id, count]) => {
    const f = flowerById(id);
    return sum + (f ? f.sellPrice * count : 0);
  }, 0) + 15 + Math.floor(rng() * 15);
  return {
    id: orderSeq++,
    needs,
    reward,
    xp: 20 + Object.values(needs).reduce((a, b) => a + b, 0) * 5,
    day,
    done: false,
    flash: 0,
  };
}

export function orderNeedsText(order) {
  return Object.entries(order.needs)
    .map(([id, count]) => `${count}× ${flowerById(id)?.name ?? id}`)
    .join(' + ');
}

export function canFulfill(order, harvest) {
  return Object.entries(order.needs).every(([id, count]) => (harvest[id] || 0) >= count);
}

export function fulfillOrder(order, harvest) {
  if (!canFulfill(order, harvest)) return false;
  for (const [id, count] of Object.entries(order.needs)) harvest[id] -= count;
  order.done = true;
  order.flash = 1.2;
  return true;
}

// Visitors wander in, admire the blooms and tip coins.
export function createVisitors() {
  return { list: [], timer: 14 };
}

export function spawnVisitor(visitors, bloomed, rng = Math.random) {
  const name = VISITOR_NAMES[Math.floor(rng() * VISITOR_NAMES.length)];
  const tip = 6 + bloomed * 3 + Math.floor(rng() * 6);
  visitors.list.push({
    id: visitorSeq++,
    name,
    tip,
    x: 1090, y: 300 + rng() * 260,
    tx: 260 + rng() * 500, ty: 120 + rng() * 420,
    phase: rng() * 6.28,
    state: 'walk',       // walk -> admire -> leave
    timer: 0,
    color: ['#ff6b9d', '#8ecae6', '#ffd93d', '#b388eb'][Math.floor(rng() * 4)],
  });
  return tip;
}

export function updateVisitors(visitors, dt, bloomed, onTip) {
  visitors.timer -= dt;
  if (visitors.timer <= 0) {
    visitors.timer = 16 + Math.random() * 10;
    spawnVisitor(visitors, bloomed);
  }
  for (const v of visitors.list) {
    v.timer += dt;
    v.phase += dt * 3;
    if (v.state === 'walk') {
      const dx = v.tx - v.x, dy = v.ty - v.y;
      const d = Math.hypot(dx, dy);
      if (d < 8) {
        v.state = 'admire';
        v.timer = 0;
      } else {
        v.x += (dx / d) * 55 * dt;
        v.y += (dy / d) * 55 * dt;
      }
    } else if (v.state === 'admire') {
      if (v.timer > 4) {
        v.state = 'leave';
        if (onTip) onTip(v);
      }
    } else {
      v.x += 70 * dt;
      if (v.x > 1120) v.gone = true;
    }
  }
  visitors.list = visitors.list.filter((v) => !v.gone);
}
