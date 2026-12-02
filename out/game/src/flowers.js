// flowers.js — flower kinds, their seasons, growth and crossbreeding.
// Petal Kingdom: every flower is original, drawn by the game's own renderer.

export const GROWTH_STAGES = ['Seed', 'Sprout', 'Bud', 'Bloom'];

// stageSeconds: seconds of watered growth per stage.
export const FLOWERS = [
  {
    id: 'daisy', name: 'Daisy', season: 'spring',
    petal: '#ffffff', center: '#ffd93d', stem: '#3e9e4d',
    seedPrice: 5, sellPrice: 12, xp: 8, stageSeconds: 5,
    blurb: 'Cheerful and quick — a spring favourite.',
  },
  {
    id: 'tulip', name: 'Tulip', season: 'spring',
    petal: '#ff6b9d', center: '#ffe066', stem: '#3e9e4d',
    seedPrice: 8, sellPrice: 18, xp: 10, stageSeconds: 7,
    blurb: 'A neat pink cup, loved by visitors.',
  },
  {
    id: 'sunflower', name: 'Sunflower', season: 'summer',
    petal: '#ffb703', center: '#7b4b1e', stem: '#3e9e4d',
    seedPrice: 12, sellPrice: 26, xp: 14, stageSeconds: 9,
    blurb: 'Tall and golden; thrives in summer sun.',
  },
  {
    id: 'lavender', name: 'Lavender', season: 'summer',
    petal: '#b388eb', center: '#7c5cbf', stem: '#4d8a4d',
    seedPrice: 14, sellPrice: 30, xp: 15, stageSeconds: 10,
    blurb: 'Calm purple spikes; bees adore it.',
  },
  {
    id: 'rose', name: 'Rose', season: 'autumn',
    petal: '#e63946', center: '#a4133c', stem: '#2f7d32',
    seedPrice: 18, sellPrice: 40, xp: 20, stageSeconds: 12,
    blurb: 'The queen of the kingdom; slow but precious.',
  },
  {
    id: 'chrys', name: 'Chrysanthemum', season: 'autumn',
    petal: '#ff9f1c', center: '#e36414', stem: '#3e9e4d',
    seedPrice: 16, sellPrice: 36, xp: 18, stageSeconds: 11,
    blurb: 'Autumn fire in full bloom.',
  },
  {
    id: 'snowbell', name: 'Snowbell', season: 'winter',
    petal: '#cdeffd', center: '#8ecae6', stem: '#5a8a6a',
    seedPrice: 20, sellPrice: 46, xp: 22, stageSeconds: 13,
    blurb: 'A brave winter bell that rings in the snow.',
  },
  {
    id: 'moonbloom', name: 'Moonbloom', season: 'winter',
    petal: '#e0aaff', center: '#fff3b0', stem: '#6a994e',
    seedPrice: 0, sellPrice: 90, xp: 40, stageSeconds: 14, rare: true,
    blurb: 'Rare! Born only from a Rose x Lavender cross.',
  },
  {
    id: 'sunset', name: 'Sunset Tulip', season: 'summer',
    petal: '#fb8500', center: '#ff006e', stem: '#3e9e4d',
    seedPrice: 0, sellPrice: 80, xp: 36, stageSeconds: 13, rare: true,
    blurb: 'Rare! Born only from a Sunflower x Tulip cross.',
  },
  {
    id: 'peony', name: 'Pink Peony', season: 'spring',
    petal: '#ffc2d1', center: '#ff8fab', stem: '#3e9e4d',
    seedPrice: 0, sellPrice: 70, xp: 32, stageSeconds: 12, rare: true,
    blurb: 'Rare! Born only from a Daisy x Rose cross.',
  },
];

// Crossbreeding: two blooming neighbours of these kinds yield one rare seed.
export const CROSSES = [
  { a: 'rose', b: 'lavender', result: 'moonbloom' },
  { a: 'sunflower', b: 'tulip', result: 'sunset' },
  { a: 'daisy', b: 'rose', result: 'peony' },
];

export function flowerById(id) {
  return FLOWERS.find((f) => f.id === id) || null;
}

export function crossbreedResult(a, b) {
  for (const c of CROSSES) {
    if ((c.a === a && c.b === b) || (c.a === b && c.b === a)) return c.result;
  }
  return null;
}

// Growth stage 0..3 from accumulated watered seconds.
export function stageOf(flower, grownSeconds) {
  const s = Math.floor(grownSeconds / flower.stageSeconds);
  return Math.min(3, Math.max(0, s));
}

export function isBloomed(flower, grownSeconds) {
  return stageOf(flower, grownSeconds) >= 3;
}

// In-season flowers grow 1.5x as fast and sell for +25%.
export function seasonMultiplier(flower, seasonId) {
  return flower.season === seasonId ? 1.5 : 1;
}

export function sellValue(flower, seasonId) {
  return Math.round(flower.sellPrice * (flower.season === seasonId ? 1.25 : 1));
}
