// economy.js — coins, XP, levels, missions, the 500-coin garden target and the shop.
// One job: the numbers that make the garden worth tending.
(function () {
  'use strict';

  var TARGET_COINS = 500;

  function newEconomy() {
    return {
      coins: 50, coinsEarned: 0, xp: 0, level: 1,
      harvestTotal: 0, ordersDone: 0, rareGrown: 0,
      beauty: 0, score: 50,
      decor: { fountain: false, fence: false, lanterns: false },
      missions: [
        { id: 'plant5', text: 'Plant 5 seeds', done: false, progress: 0, goal: 5, reward: 20 },
        { id: 'harvest4', text: 'Harvest 4 flowers', done: false, progress: 0, goal: 4, reward: 25 },
        { id: 'order1', text: 'Complete 1 order', done: false, progress: 0, goal: 1, reward: 30 },
        { id: 'earn80', text: 'Earn 80 coins', done: false, progress: 0, goal: 80, reward: 25 },
        { id: 'rare1', text: 'Grow a rare bloom', done: false, progress: 0, goal: 1, reward: 60 }
      ]
    };
  }

  function xpForLevel(level) { return level * 60; }

  function addCoins(eco, n) {
    eco.coins += n;
    if (n > 0) eco.coinsEarned += n;
    updateScore(eco);
  }
  function spendCoins(eco, n) {
    if (eco.coins < n) return false;
    eco.coins -= n;
    updateScore(eco);
    return true;
  }
  function addXp(eco, n) {
    eco.xp += n;
    var leveled = false;
    while (eco.xp >= xpForLevel(eco.level)) {
      eco.xp -= xpForLevel(eco.level);
      eco.level += 1;
      leveled = true;
      addCoins(eco, 25); // level-up bonus
    }
    updateScore(eco);
    return leveled;
  }
  // Score is alive from the first coin: starting grant + coins earned + harvests + beauty. Never stuck at 0.
  function updateScore(eco) {
    eco.score = 50 + eco.coinsEarned + eco.harvestTotal * 10 + eco.beauty * 5 + (eco.level - 1) * 40 + eco.ordersDone * 15;
  }
  function targetProgress(eco) { return Math.min(1, eco.coinsEarned / TARGET_COINS); }

  function bumpMission(eco, id, n) {
    for (var i = 0; i < eco.missions.length; i++) {
      var m = eco.missions[i];
      if (m.id === id && !m.done) {
        m.progress = Math.min(m.goal, m.progress + (n || 1));
        if (m.progress >= m.goal) {
          m.done = true;
          addCoins(eco, m.reward);
          return m;
        }
      }
    }
    return null;
  }

  var SHOP_ITEMS = [
    { kind: 'seed', flower: 'daisy', price: 5 },
    { kind: 'seed', flower: 'tulip', price: 8 },
    { kind: 'seed', flower: 'sunflower', price: 10 },
    { kind: 'seed', flower: 'lavender', price: 9 },
    { kind: 'seed', flower: 'rose', price: 12 },
    { kind: 'seed', flower: 'chrysanthemum', price: 11 },
    { kind: 'seed', flower: 'snowbell', price: 10 },
    { kind: 'decor', id: 'fountain', name: 'Fountain', price: 60, beauty: 6, desc: '+6 beauty, visitors tip more' },
    { kind: 'decor', id: 'lanterns', name: 'Lanterns', price: 40, beauty: 4, desc: '+4 beauty, garden glows' },
    { kind: 'decor', id: 'fence', name: 'White fence', price: 35, beauty: 3, desc: '+3 beauty, tidy borders' }
  ];

  window.PK = window.PK || {};
  window.PK.economy = {
    TARGET_COINS: TARGET_COINS, SHOP_ITEMS: SHOP_ITEMS,
    newEconomy: newEconomy, xpForLevel: xpForLevel, addCoins: addCoins, spendCoins: spendCoins,
    addXp: addXp, updateScore: updateScore, targetProgress: targetProgress, bumpMission: bumpMission
  };
})();
