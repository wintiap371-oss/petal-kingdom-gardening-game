// orders.js — bouquet orders and garden visitors.
// One job: turn harvested blooms into coins, and make visitors tip for beauty.
(function () {
  'use strict';

  var VISITOR_NAMES = [
    { name: 'Mira', color: '#f783ac', hat: '#ff8fb3' },
    { name: 'Theo', color: '#74c0fc', hat: '#91a7ff' },
    { name: 'Luna', color: '#b197fc', hat: '#9775fa' }
  ];

  function randomOrder(rng, flowerKinds, day) {
    var n = 1 + Math.floor(rng() * 2); // 1-2 flower types
    var kinds = flowerKinds.slice();
    var need = {};
    for (var k = 0; k < n; k++) {
      var kind = kinds.splice(Math.floor(rng() * kinds.length), 1)[0];
      need[kind] = 1 + Math.floor(rng() * 2);
    }
    var coins = 0;
    Object.keys(need).forEach(function (kind) { coins += need[kind] * (14 + Math.floor(rng() * 10)); });
    return { need: need, coins: coins, xp: 30 + n * 5, done: false, id: Math.floor(rng() * 1e9) };
  }

  function newOrders(rng, flowerKinds) {
    var orders = [];
    for (var i = 0; i < 3; i++) orders.push(randomOrder(rng, flowerKinds, 1));
    return orders;
  }

  function orderReady(order, harvest) {
    return Object.keys(order.need).every(function (kind) {
      return (harvest[kind] || 0) >= order.need[kind];
    });
  }
  function orderMissing(order, harvest) {
    var missing = [];
    Object.keys(order.need).forEach(function (kind) {
      var have = harvest[kind] || 0;
      if (have < order.need[kind]) missing.push((order.need[kind] - have) + '× ' + kind);
    });
    return missing;
  }
  // Fill an order: consume harvested blooms, return coins+xp earned (0 if not ready).
  function fillOrder(order, harvest, rng, flowerKinds) {
    if (order.done || !orderReady(order, harvest)) return null;
    Object.keys(order.need).forEach(function (kind) { harvest[kind] -= order.need[kind]; });
    order.done = true;
    var earned = { coins: order.coins, xp: order.xp };
    return earned;
  }
  function refreshDoneOrders(orders, rng, flowerKinds) {
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].done) orders[i] = randomOrder(rng, flowerKinds, 1);
    }
  }

  function newVisitors(rng) {
    var visitors = [];
    for (var i = 0; i < 2; i++) {
      visitors.push({
        name: VISITOR_NAMES[i % VISITOR_NAMES.length].name,
        color: VISITOR_NAMES[i % VISITOR_NAMES.length].color,
        hat: VISITOR_NAMES[i % VISITOR_NAMES.length].hat,
        x: 240 + rng() * 700, tip: 0, mood: 'admiring'
      });
    }
    return visitors;
  }
  // Visitors tip at end of day: base 8 + 2 per beauty point, +fountain bonus.
  function visitorTips(visitors, beauty, hasFountain, rng) {
    var total = 0;
    visitors.forEach(function (v) {
      v.tip = 8 + beauty * 2 + (hasFountain ? 6 : 0) + Math.floor(rng() * 6);
      total += v.tip;
    });
    return total;
  }

  window.PK = window.PK || {};
  window.PK.orders = {
    VISITOR_NAMES: VISITOR_NAMES,
    randomOrder: randomOrder, newOrders: newOrders, orderReady: orderReady,
    orderMissing: orderMissing, fillOrder: fillOrder, refreshDoneOrders: refreshDoneOrders,
    newVisitors: newVisitors, visitorTips: visitorTips
  };
})();
