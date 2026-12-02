// seasons.js — the four-season calendar: 28 days, 7 per season, always on screen.
// One job: what season/day it is, and what each season does to growth and price.
(function () {
  'use strict';

  var SEASONS = [
    { id: 'spring', name: 'Spring', icon: '🌸', sky: '#bfe8ff', grass: '#8ed081', accent: '#ff8fb3', petal: '#ffb3c7' },
    { id: 'summer', name: 'Summer', icon: '☀️', sky: '#aee6ff', grass: '#7cc46a', accent: '#ffd43b', petal: '#fff3bf' },
    { id: 'autumn', name: 'Autumn', icon: '🍂', sky: '#ffe3b3', grass: '#a9c46a', accent: '#ff922b', petal: '#ffa94d' },
    { id: 'winter', name: 'Winter', icon: '❄️', sky: '#dbe9ff', grass: '#b8d0a8', accent: '#91a7ff', petal: '#ffffff' }
  ];
  var DAYS_PER_SEASON = 7;
  var TOTAL_DAYS = 28;

  function seasonForDay(day) {
    var idx = Math.min(3, Math.max(0, Math.floor((day - 1) / DAYS_PER_SEASON)));
    return SEASONS[idx];
  }
  function dayInSeason(day) { return ((day - 1) % DAYS_PER_SEASON) + 1; }
  function seasonIndex(day) { return Math.min(3, Math.max(0, Math.floor((day - 1) / DAYS_PER_SEASON))); }

  // Growth multiplier for a flower on a given day: 1.5x in its favourite season,
  // 0.6x for a summer flower in deep winter and vice versa, otherwise 1x.
  function growthRate(flower, day) {
    if (!flower) return 1;
    var s = seasonForDay(day).id;
    if (flower.season === s) return 1.5;
    if ((flower.season === 'summer' && s === 'winter') || (flower.season === 'winter' && s === 'summer')) return 0.6;
    return 1;
  }
  // Sell bonus: +25% in its favourite season.
  function sellPrice(flower, day) {
    if (!flower) return 0;
    var p = flower.sell;
    if (flower.season === seasonForDay(day).id) p = Math.round(p * 1.25);
    return p;
  }

  window.PK = window.PK || {};
  window.PK.seasons = {
    SEASONS: SEASONS, DAYS_PER_SEASON: DAYS_PER_SEASON, TOTAL_DAYS: TOTAL_DAYS,
    seasonForDay: seasonForDay, dayInSeason: dayInSeason, seasonIndex: seasonIndex,
    growthRate: growthRate, sellPrice: sellPrice
  };
})();
