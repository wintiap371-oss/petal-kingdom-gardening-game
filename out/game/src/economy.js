// economy.js — coins, level, XP, missions, the garden target and the shop.

import { FLOWERS, flowerById } from './flowers.js';

export const TARGET_COINS = 500;   // the garden target: reach this many coins
export const XP_PER_LEVEL = 100;

export function createEconomy() {
  return {
    coins: 50,
    xp: 0,
    level: 1,
    score: 0,
    beauty: 0,          // garden beauty from blooms + decor
    decor: [],          // bought decorations
    missions: [],
    missionTimer: 0,
  };
}

export function addCoins(economy, n) {
  economy.coins += n;
  economy.score += n;
  return economy.coins;
}

export function addXp(economy, n) {
  economy.xp += n;
  while (economy.xp >= XP_PER_LEVEL) {
    economy.xp -= XP_PER_LEVEL;
    economy.level += 1;
    economy.coins += 25; // level-up bonus
  }
}

export function levelProgress(economy) {
  return economy.xp / XP_PER_LEVEL;
}

export function targetProgress(economy) {
  return Math.min(1, economy.coins / TARGET_COINS);
}

// Missions rotate: each has a goal, a reward and progress.
export function makeMission(kind, rng = Math.random) {
  const pool = [
    { kind: 'harvest', text: 'Harvest 4 flowers', goal: 4, reward: 30 },
    { kind: 'coins', text: 'Earn 80 coins', goal: 80, reward: 25 },
    { kind: 'bloom', text: 'Have 6 blooms at once', goal: 6, reward: 35 },
    { kind: 'plant', text: 'Plant 5 seeds', goal: 5, reward: 20 },
    { kind: 'order', text: 'Complete 1 order', goal: 1, reward: 40 },
    { kind: 'cross', text: 'Grow a rare bloom', goal: 1, reward: 60 },
  ];
  const m = pool[Math.floor(rng() * pool.length)];
  return { ...m, progress: 0, done: false, claimed: false };
}

export function refreshMissions(economy) {
  // Three distinct missions, drawn without replacement.
  const pool = [
    { kind: 'harvest', text: 'Harvest 4 flowers', goal: 4, reward: 30 },
    { kind: 'coins', text: 'Earn 80 coins', goal: 80, reward: 25 },
    { kind: 'bloom', text: 'Have 6 blooms at once', goal: 6, reward: 35 },
    { kind: 'plant', text: 'Plant 5 seeds', goal: 5, reward: 20 },
    { kind: 'order', text: 'Complete 1 order', goal: 1, reward: 40 },
    { kind: 'cross', text: 'Grow a rare bloom', goal: 1, reward: 60 },
  ];
  const picked = [];
  while (picked.length < 3) {
    const m = pool[Math.floor(Math.random() * pool.length)];
    if (!picked.includes(m)) picked.push(m);
  }
  economy.missions = picked.map((m) => ({ ...m, progress: 0, done: false, claimed: false }));
}

export function missionEvent(economy, kind, amount = 1) {
  for (const m of economy.missions) {
    if (m.done || m.kind !== kind) continue;
    m.progress += amount;
    if (m.progress >= m.goal) {
      m.progress = m.goal;
      m.done = true;
      economy.coins += m.reward;
      economy.score += m.reward;
    }
  }
}

// Shop: seeds (priced per flower), decorations and a new bed row is not sold
// (the garden is fixed 4x3); decor raises beauty, which raises visitor tips.
export const SHOP_DECOR = [
  { id: 'fountain', name: 'Fountain', price: 60, beauty: 12, blurb: 'A sparkling marble fountain.' },
  { id: 'lantern', name: 'Paper Lantern', price: 35, beauty: 6, blurb: 'Warm light for evening walks.' },
  { id: 'arch', name: 'Rose Arch', price: 45, beauty: 8, blurb: 'A flowery gateway.' },
  { id: 'bench', name: 'Garden Bench', price: 25, beauty: 5, blurb: 'Visitors love to sit here.' },
  { id: 'beehive', name: 'Beehive', price: 50, beauty: 10, blurb: 'Happy bees, happy blooms.' },
];

export function shopSeedList() {
  return FLOWERS.filter((f) => !f.rare);
}

export function buySeed(economy, seeds, flowerId) {
  const f = flowerById(flowerId);
  if (!f || f.seedPrice <= 0) return false;
  if (economy.coins < f.seedPrice) return false;
  economy.coins -= f.seedPrice;
  seeds[flowerId] = (seeds[flowerId] || 0) + 1;
  return true;
}

export function buyDecor(economy, decorId) {
  const d = SHOP_DECOR.find((x) => x.id === decorId);
  if (!d) return false;
  if (economy.coins < d.price) return false;
  if (economy.decor.includes(decorId)) return false;
  economy.coins -= d.price;
  economy.decor.push(decorId);
  economy.beauty += d.beauty;
  return true;
}
