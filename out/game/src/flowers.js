// flowers.js — every flower kind in Petal Kingdom: look, value, season, crossbreeds.
// Original designs, drawn from code in render.js. One job: flower data.
(function () {
  'use strict';

  // growDays: watered days needed seed -> bloom. sell: coins per harvested bloom.
  // seedPrice: coins per seed in the shop. season: the season it loves (1.5x growth, +25% sell).
  var FLOWERS = {
    daisy:        { name: 'Daisy',        icon: '🌼', petal: '#ffffff', center: '#ffc93c', stem: '#2f9e44', growDays: 2, sell: 12, seedPrice: 5,  season: 'spring', shape: 'daisy' },
    tulip:        { name: 'Tulip',        icon: '🌷', petal: '#ff5d8f', center: '#ff8fb3', stem: '#2f9e44', growDays: 3, sell: 18, seedPrice: 8,  season: 'spring', shape: 'tulip' },
    sunflower:    { name: 'Sunflower',    icon: '🌻', petal: '#ffd43b', center: '#7a4a12', stem: '#2f9e44', growDays: 3, sell: 22, seedPrice: 10, season: 'summer', shape: 'sunflower' },
    lavender:     { name: 'Lavender',     icon: '💜', petal: '#9775fa', center: '#7048e8', stem: '#2f9e44', growDays: 3, sell: 20, seedPrice: 9,  season: 'autumn', shape: 'lavender' },
    rose:         { name: 'Rose',         icon: '🌹', petal: '#e03131', center: '#a61e1e', stem: '#2f9e44', growDays: 4, sell: 28, seedPrice: 12, season: 'summer', shape: 'rose' },
    chrysanthemum:{ name: 'Chrysanthemum',icon: '🌸', petal: '#ff922b', center: '#e8590c', stem: '#2f9e44', growDays: 4, sell: 26, seedPrice: 11, season: 'autumn', shape: 'chrysanthemum' },
    snowbell:     { name: 'Snowbell',     icon: '🔔', petal: '#dbe4ff', center: '#748ffc', stem: '#2f9e44', growDays: 3, sell: 24, seedPrice: 10, season: 'winter', shape: 'snowbell' },
    moonbloom:    { name: 'Moonbloom',    icon: '🌙', petal: '#b197fc', center: '#e5dbff', stem: '#2f9e44', growDays: 5, sell: 60, seedPrice: 0,  season: 'winter', shape: 'moonbloom', rare: true },
    sunsetTulip:  { name: 'Sunset Tulip', icon: '🌅', petal: '#ff7b00', center: '#ffd43b', stem: '#2f9e44', growDays: 4, sell: 55, seedPrice: 0,  season: 'summer', shape: 'tulip', rare: true },
    pinkPeony:    { name: 'Pink Peony',   icon: '🌺', petal: '#f783ac', center: '#fff0f6', stem: '#2f9e44', growDays: 4, sell: 52, seedPrice: 0,  season: 'spring', shape: 'peony', rare: true }
  };

  var SEED_ORDER = ['daisy', 'tulip', 'sunflower', 'lavender', 'rose', 'chrysanthemum', 'snowbell'];

  // Crossbreeding: two blooming neighbours of these kinds yield a rare seed at end of day.
  var CROSS_RECIPES = [
    { a: 'rose', b: 'lavender', out: 'moonbloom', label: 'Rose × Lavender → Moonbloom' },
    { a: 'sunflower', b: 'tulip', out: 'sunsetTulip', label: 'Sunflower × Tulip → Sunset Tulip' },
    { a: 'daisy', b: 'rose', out: 'pinkPeony', label: 'Daisy × Rose → Pink Peony' }
  ];

  function flowerOf(kind) { return FLOWERS[kind] || null; }
  function flowerNames() { return SEED_ORDER.slice(); }
  function rareKinds() { return ['moonbloom', 'sunsetTulip', 'pinkPeony']; }
  function crossbreedsFor(a, b) {
    for (var i = 0; i < CROSS_RECIPES.length; i++) {
      var r = CROSS_RECIPES[i];
      if ((r.a === a && r.b === b) || (r.a === b && r.b === a)) return r;
    }
    return null;
  }

  window.PK = window.PK || {};
  window.PK.flowers = {
    FLOWERS: FLOWERS, SEED_ORDER: SEED_ORDER, CROSS_RECIPES: CROSS_RECIPES,
    flowerOf: flowerOf, flowerNames: flowerNames, rareKinds: rareKinds, crossbreedsFor: crossbreedsFor
  };
})();
