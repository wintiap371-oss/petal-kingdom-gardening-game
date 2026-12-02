// beds.js — the 12 garden beds: tilling, planting, watering, growth, wilting, harvest.
// One job: everything that happens in the soil. Soil moisture carries between days:
// a watered bed stays damp into the next day, a dry bed wilts its flower.
(function () {
  'use strict';

  var COLS = 4, ROWS = 3;
  var BED_W = 204, BED_H = 158, GAP_X = 14, GAP_Y = 12;
  var GARDEN_X = 206, GARDEN_Y = 106;

  function bedRect(col, row) {
    return {
      x: GARDEN_X + col * (BED_W + GAP_X),
      y: GARDEN_Y + row * (BED_H + GAP_Y),
      w: BED_W, h: BED_H
    };
  }
  function bedAt(px, py) {
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var b = bedRect(c, r);
        if (px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h) return r * COLS + c;
      }
    }
    return -1;
  }

  function newBeds() {
    var beds = [];
    for (var i = 0; i < COLS * ROWS; i++) {
      beds.push({ tilled: false, kind: null, stage: 0, growth: 0, water: 0, wilted: false, sparkle: 0 });
    }
    return beds;
  }

  function till(beds, i) {
    var b = beds[i];
    if (!b || b.tilled) return false;
    b.tilled = true;
    return true;
  }
  function plant(beds, i, kind) {
    var b = beds[i];
    if (!b || !b.tilled || b.kind) return false;
    b.kind = kind; b.stage = 0; b.growth = 0; b.water = 30; b.wilted = false;
    return true;
  }
  function water(beds, i) {
    var b = beds[i];
    if (!b || !b.kind) return false;
    b.water = 100;
    if (b.wilted) { b.wilted = false; }
    return true;
  }
  function harvest(beds, i) {
    var b = beds[i];
    if (!b || !b.kind || b.stage < 3) return null;
    var kind = b.kind;
    b.kind = null; b.stage = 0; b.growth = 0; b.water = 40; b.wilted = false; b.sparkle = 0;
    return kind;
  }
  function stageOf(b) {
    if (!b.kind) return 0;
    if (b.growth >= 1) return 3;
    if (b.growth >= 0.66) return 2;
    if (b.growth >= 0.3) return 1;
    return 0;
  }

  // End of day: watered flowers grow (faster in-season), soil dries, thirsty flowers wilt.
  // Returns { grew: n, wilted: n, blooms: [kinds that just bloomed] }.
  function endDay(beds, day, flowers, seasons) {
    var out = { grew: 0, wilted: 0, blooms: [] };
    for (var i = 0; i < beds.length; i++) {
      var b = beds[i];
      if (!b.kind) continue;
      var wasBloom = b.stage >= 3;
      if (b.water >= 50 && !b.wilted) {
        var f = flowers.flowerOf(b.kind);
        b.growth += seasons.growthRate(f, day) / f.growDays;
        if (b.growth > 1) b.growth = 1;
        out.grew++;
      }
      b.water = Math.max(0, b.water - 45);
      if (b.water <= 0 && b.stage < 3) {
        if (!b.wilted) { b.wilted = true; out.wilted++; }
      }
      b.stage = stageOf(b);
      if (!wasBloom && b.stage >= 3) out.blooms.push(b.kind);
    }
    return out;
  }

  // Crossbreeding at end of day: blooming neighbours of a recipe pair drop a rare seed.
  function crossbreedCheck(beds, flowers) {
    var found = [];
    var seen = {};
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var i = r * COLS + c;
        var b = beds[i];
        if (!b.kind || b.stage < 3) continue;
        var neighbours = [];
        if (c + 1 < COLS) neighbours.push(beds[i + 1]);
        if (r + 1 < ROWS) neighbours.push(beds[i + COLS]);
        for (var n = 0; n < neighbours.length; n++) {
          var nb = neighbours[n];
          if (!nb.kind || nb.stage < 3) continue;
          var recipe = flowers.crossbreedsFor(b.kind, nb.kind);
          if (recipe && !seen[recipe.out]) {
            seen[recipe.out] = true;
            found.push(recipe);
            b.sparkle = 1; nb.sparkle = 1;
          }
        }
      }
    }
    return found;
  }

  window.PK = window.PK || {};
  window.PK.beds = {
    COLS: COLS, ROWS: ROWS, BED_W: BED_W, BED_H: BED_H, GARDEN_X: GARDEN_X, GARDEN_Y: GARDEN_Y,
    bedRect: bedRect, bedAt: bedAt, newBeds: newBeds, till: till, plant: plant, water: water,
    harvest: harvest, stageOf: stageOf, endDay: endDay, crossbreedCheck: crossbreedCheck
  };
})();
