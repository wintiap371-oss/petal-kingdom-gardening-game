// main.js — Petal Kingdom: game loop, state machine, input and day cycle.
// States: menu → playing → paused → win / gameover. Shop is an overlay.

import { FLOWERS, flowerById, crossbreedResult, sellValue } from './flowers.js';
import { seasonForDay, TOTAL_DAYS } from './seasons.js';
import {
  createBeds, tillBed, plantBed, waterBed, harvestBed, bedStage,
  updateBeds, neighbourPairs, countBloomed, bedIsBloomed,
} from './beds.js';
import { createPlayer, updatePlayer, drawPlayer } from './player.js';
import {
  createOrders, makeOrder, canFulfill, fulfillOrder,
  createVisitors, updateVisitors,
} from './orders.js';
import {
  createEconomy, addCoins, addXp, refreshMissions, missionEvent,
  buySeed, buyDecor, shopSeedList, SHOP_DECOR, TARGET_COINS,
} from './economy.js';
import { sfx, unlockAudio, toggleMute, isMuted, startPad, stopPad } from './audio.js';
import {
  W, H, GARDEN, bedRect, createParticles, updateParticles,
  spawnSparkle, spawnDrops, addFloat,
  drawGardenBase, drawBed, drawParticles,
  drawTopBar, drawLeftPanel, drawRightPanel, drawBottomBar, BOTTOM_BUTTONS,
  drawMenu, drawPause, drawEndScreen, drawShop,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot'); // staged screenshot scene 1..4, or null for real play
const staged = shot !== null;

const game = {
  state: 'menu', // menu | playing | paused | win | gameover
  shopOpen: false,
  day: 1,
  time: 0,
  muted: false,
  beds: createBeds(),
  player: createPlayer(560, 360),
  keys: { up: false, down: false, left: false, right: false },
  economy: createEconomy(),
  seeds: { daisy: 3, tulip: 2, sunflower: 1 },
  harvest: {},
  selectedSeed: 'daisy',
  shopSeeds: shopSeedList(),
  shopDecor: SHOP_DECOR,
  orders: createOrders(),
  visitors: createVisitors(),
  particles: createParticles(),
  hint: 'Welcome to Petal Kingdom! Click to start.',
  stats: { harvested: 0, orders: 0, crosses: 0, visitors: 0, earned: 0 },
  orderTimer: 0,
  crossTimer: 0,
  blooms: 0,
  canFulfillOrder(order) { return canFulfill(order, game.harvest); },
};

function resetGame() {
  game.state = 'playing';
  game.shopOpen = false;
  game.day = 1;
  game.beds = createBeds();
  game.player = createPlayer(560, 360);
  game.economy = createEconomy();
  game.seeds = { daisy: 3, tulip: 2, sunflower: 1 };
  game.harvest = {};
  game.selectedSeed = 'daisy';
  game.orders = createOrders();
  game.visitors = createVisitors();
  game.particles = createParticles();
  game.stats = { harvested: 0, orders: 0, crosses: 0, visitors: 0, earned: 0 };
  game.orderTimer = 0;
  game.crossTimer = 0;
  game.blooms = 0;
  game.hint = 'Till a plot with the Hoe (1), then plant a seed (2).';
  for (let i = 0; i < 3; i++) game.orders.list.push(makeOrder(1));
  refreshMissions(game.economy);
}

function earnCoins(n, x, y, label) {
  addCoins(game.economy, n);
  game.stats.earned += n;
  missionEvent(game.economy, 'coins', n);
  if (x !== undefined) addFloat(game.particles, x, y, `+${n} 🪙 ${label || ''}`);
  if (!staged && game.economy.coins >= TARGET_COINS) winGame();
}

function winGame() {
  if (game.state !== 'playing') return;
  game.state = 'win';
  sfx.win();
  stopPad();
}

function endDay() {
  if (game.state !== 'playing') return;
  game.day += 1;
  sfx.day();
  // soil dries overnight; wilt resets
  for (const bed of game.beds) {
    bed.waterTimer = 0;
    bed.watered = false;
    bed.wilt = 0;
  }
  // fresh orders each morning (keep unfinished ones, top up to 3)
  while (game.orders.list.length < 3) game.orders.list.push(makeOrder(game.day));
  if (game.day % 3 === 0) refreshMissions(game.economy);
  if (game.day > TOTAL_DAYS) {
    game.state = 'gameover';
    stopPad();
    return;
  }
  const season = seasonForDay(game.day);
  game.hint = `Day ${game.day} — ${season.name} begins. ${season.blurb}`;
}

function checkCrossbreeds() {
  for (const [a, b] of neighbourPairs(game.beds)) {
    if (!bedIsBloomed(a) || !bedIsBloomed(b)) continue;
    if (a.crossed || b.crossed) continue;
    const result = crossbreedResult(a.flowerId, b.flowerId);
    if (!result) continue;
    a.crossed = true;
    b.crossed = true;
    const rare = flowerById(result);
    game.seeds[result] = (game.seeds[result] || 0) + 1;
    game.stats.crosses += 1;
    missionEvent(game.economy, 'cross', 1);
    const ca = bedRect(a), cb = bedRect(b);
    spawnSparkle(game.particles, (ca.x + cb.x) / 2 + 100, (ca.y + cb.y) / 2 + 80, '#e0aaff', 16);
    addFloat(game.particles, 640, 200, `✨ Rare seed: ${rare.name}!`, '#e0aaff');
    game.hint = `Crossbreed! A ${rare.name} seed appeared in your seed bag.`;
    sfx.cross();
  }
}

function bedAtPoint(px, py) {
  for (const bed of game.beds) {
    const r = bedRect(bed);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return bed;
  }
  return null;
}

function actOnBed(bed) {
  const tool = game.player.tool;
  const r = bedRect(bed);
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  if (tool === 'hoe') {
    if (tillBed(bed)) {
      sfx.till();
      game.hint = 'Soil tilled! Switch to Seeds (2) and plant something.';
      spawnSparkle(game.particles, cx, cy, '#d9a05b', 6);
    } else {
      game.hint = bed.flowerId ? 'Something is already growing here.' : 'Already tilled — plant a seed (2).';
      sfx.error();
    }
    return;
  }
  if (tool === 'seed') {
    const f = flowerById(game.selectedSeed);
    if (!f) return;
    if ((game.seeds[f.id] || 0) <= 0) {
      game.hint = `No ${f.name} seeds left — buy more in the Shop (B).`;
      sfx.error();
      return;
    }
    if (plantBed(bed, f.id)) {
      game.seeds[f.id] -= 1;
      sfx.plant();
      missionEvent(game.economy, 'plant', 1);
      game.hint = `${f.name} planted! Water it with the Can (3) to grow.`;
      spawnSparkle(game.particles, cx, cy, f.petal, 6);
    } else {
      game.hint = bed.tilled ? 'A plant is already growing here.' : 'Till the soil first with the Hoe (1).';
      sfx.error();
    }
    return;
  }
  if (tool === 'water') {
    if (waterBed(bed)) {
      game.player.watering = 0.7;
      sfx.water();
      spawnDrops(game.particles, cx, r.y + 60, 10);
      game.hint = 'Watered! Growth resumes while the soil is wet.';
    } else {
      game.hint = 'Nothing to water here — plant a seed first.';
      sfx.error();
    }
    return;
  }
  if (tool === 'harvest') {
    const id = harvestBed(bed);
    if (id) {
      const f = flowerById(id);
      game.harvest[id] = (game.harvest[id] || 0) + 1;
      game.stats.harvested += 1;
      addXp(game.economy, f.xp);
      missionEvent(game.economy, 'harvest', 1);
      sfx.harvest();
      spawnSparkle(game.particles, cx, cy, f.petal, 12);
      addFloat(game.particles, cx, r.y + 30, `${f.name} +1 🧺`);
      game.hint = `${f.name} harvested! Fill an order (right panel) or sell with X.`;
      bed.crossed = false;
    } else {
      game.hint = bed.flowerId ? 'Not bloomed yet — water it and wait.' : 'Nothing to harvest here.';
      sfx.error();
    }
  }
}

function sellHarvest() {
  const season = seasonForDay(game.day);
  let total = 0, count = 0;
  for (const [id, n] of Object.entries(game.harvest)) {
    if (n <= 0) continue;
    const f = flowerById(id);
    if (!f) continue;
    total += sellValue(f, season.id) * n;
    count += n;
    game.harvest[id] = 0;
  }
  if (count === 0) {
    game.hint = 'Your basket is empty — harvest a bloom first.';
    sfx.error();
    return;
  }
  earnCoins(total, 640, 300, 'sold!');
  sfx.coin();
  game.hint = `Sold ${count} flowers for ${total} coins.`;
}

function tryFulfillOrderAt(px, py) {
  // order cards live in the right panel: x 1098.., y 100 + i*68, h 60
  for (let i = 0; i < game.orders.list.length; i++) {
    const o = game.orders.list[i];
    const oy = 108 + i * 68;
    if (px >= 1106 && px <= 1264 && py >= oy && py <= oy + 60) {
      if (o.done) return true;
      if (fulfillOrder(o, game.harvest)) {
        earnCoins(o.reward, 1180, oy + 30, 'order!');
        addXp(game.economy, o.xp);
        missionEvent(game.economy, 'order', 1);
        game.stats.orders += 1;
        sfx.order();
        game.hint = `Order complete! +${o.reward} coins, +${o.xp} XP.`;
        return true;
      }
      game.hint = 'You lack some flowers for that order — check your basket.';
      sfx.error();
      return true;
    }
  }
  return false;
}

function shopClick(px, py) {
  // seed rows
  for (let i = 0; i < game.shopSeeds.length; i++) {
    const y = 196 + i * 44;
    if (px >= 270 && px <= 630 && py >= y && py <= y + 36) {
      const f = game.shopSeeds[i];
      if (buySeed(game.economy, game.seeds, f.id)) {
        sfx.coin();
        game.hint = `Bought 1 ${f.name} seed for ${f.seedPrice} coins.`;
      } else {
        game.hint = 'Not enough coins for that seed.';
        sfx.error();
      }
      return;
    }
  }
  for (let i = 0; i < game.shopDecor.length; i++) {
    const y = 196 + i * 44;
    if (px >= 700 && px <= 1010 && py >= y && py <= y + 36) {
      const d = game.shopDecor[i];
      if (game.economy.decor.includes(d.id)) { game.hint = 'You already own that.'; return; }
      if (buyDecor(game.economy, d.id)) {
        sfx.coin();
        game.hint = `${d.name} placed in your garden! Beauty up.`;
      } else {
        game.hint = 'Not enough coins for that decoration.';
        sfx.error();
      }
      return;
    }
  }
  // click outside the modal closes it
  if (px < 240 || px > 1040 || py < 90 || py > 630) game.shopOpen = false;
}

// ---- input -----------------------------------------------------------------

function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (W / rect.width),
    y: (evt.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('mousedown', (evt) => {
  unlockAudio();
  const { x, y } = canvasPos(evt);
  if (game.state === 'menu') {
    resetGame();
    startPad();
    sfx.click();
    return;
  }
  if (game.state === 'win' || game.state === 'gameover') {
    resetGame();
    startPad();
    return;
  }
  if (game.state === 'paused') return;
  if (game.shopOpen) { shopClick(x, y); return; }
  // bottom buttons
  for (const b of BOTTOM_BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.id === 'endday') endDay();
      if (b.id === 'shop') { game.shopOpen = true; sfx.click(); }
      if (b.id === 'pause') { game.state = 'paused'; sfx.click(); }
      if (b.id === 'sound') { game.muted = toggleMute(); }
      return;
    }
  }
  // order cards
  if (tryFulfillOrderAt(x, y)) return;
  // tool buttons in the left panel
  if (x >= 18 && x <= 182) {
    const tools = ['hoe', 'seed', 'water', 'harvest'];
    for (let i = 0; i < 4; i++) {
      const ty = 108 + i * 34;
      if (y >= ty && y <= ty + 28) {
        game.player.tool = tools[i];
        sfx.click();
        return;
      }
    }
    // seed rows in the left panel: y 294 + i*22
    for (let i = 0; i < game.shopSeeds.length; i++) {
      const iy = 294 + i * 22;
      if (y >= iy - 11 && y <= iy + 11) {
        game.selectedSeed = game.shopSeeds[i].id;
        game.player.tool = 'seed';
        sfx.click();
        return;
      }
    }
  }
  // beds
  const bed = bedAtPoint(x, y);
  if (bed) actOnBed(bed);
});

window.addEventListener('keydown', (evt) => {
  unlockAudio();
  const k = evt.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) evt.preventDefault();
  if (k === 'arrowup' || k === 'w') game.keys.up = true;
  if (k === 'arrowdown' || k === 's') game.keys.down = true;
  if (k === 'x' && game.state === 'playing' && !game.shopOpen) sellHarvest();
  if (k === 'arrowleft' || k === 'a') game.keys.left = true;
  if (k === 'arrowright' || k === 'd') game.keys.right = true;
  if (k === '1') game.player.tool = 'hoe';
  if (k === '2') game.player.tool = 'seed';
  if (k === '3') game.player.tool = 'water';
  if (k === '4') game.player.tool = 'harvest';
  if (k === 'q' || k === 'e') {
    const idx = game.shopSeeds.findIndex((f) => f.id === game.selectedSeed);
    const next = (idx + (k === 'q' ? -1 : 1) + game.shopSeeds.length) % game.shopSeeds.length;
    game.selectedSeed = game.shopSeeds[next].id;
    game.player.tool = 'seed';
  }
  if (k === 'b' && game.state === 'playing') { game.shopOpen = !game.shopOpen; sfx.click(); }
  if ((k === 'p' || k === 'escape') && (game.state === 'playing' || game.state === 'paused')) {
    game.state = game.state === 'playing' ? 'paused' : 'playing';
    sfx.click();
  }
  if (k === 'm') game.muted = toggleMute();
  if (k === 'n' && game.state === 'playing') endDay();
  if (k === 'enter' && game.state === 'menu') { resetGame(); startPad(); }
});

window.addEventListener('keyup', (evt) => {
  const k = evt.key.toLowerCase();
  if (k === 'arrowup' || k === 'w') game.keys.up = false;
  if (k === 'arrowdown' || k === 's') game.keys.down = false;
  if (k === 'arrowleft' || k === 'a') game.keys.left = false;
  if (k === 'arrowright' || k === 'd') game.keys.right = false;
});

// ---- staged screenshot scenes ----------------------------------------------

function stageBed(bed, flowerId, stage) {
  const f = flowerById(flowerId);
  bed.tilled = true;
  bed.flowerId = flowerId;
  bed.grown = stage * f.stageSeconds;
  bed.watered = stage >= 2;
  bed.waterTimer = stage >= 2 ? 8 : 0;
}

function stageScene(n) {
  resetGame();
  game.state = 'playing';
  const beds = game.beds;
  if (n === 1) {
    // Busy garden: every mandatory element visible at once.
    game.day = 9; // Summer, day 2/7
    game.economy.coins = 342;
    game.economy.level = 3;
    game.economy.xp = 40;
    game.economy.beauty = 18;
    game.seeds = { daisy: 4, tulip: 3, sunflower: 2, lavender: 2, rose: 1, snowbell: 1 };
    game.harvest = { daisy: 3, tulip: 2, sunflower: 1 };
    game.selectedSeed = 'tulip';
    const plan = [
      ['daisy', 3], ['tulip', 2], ['sunflower', 3], ['lavender', 1],
      ['rose', 2], ['chrys', 3], ['daisy', 1], ['sunflower', 0],
      ['lavender', 3], ['tulip', 3], ['rose', 1], ['snowbell', 2],
    ];
    beds.forEach((b, i) => stageBed(b, plan[i][0], plan[i][1]));
    game.player.x = 560; game.player.y = 380; game.player.tool = 'water'; game.player.dir = 1;
    game.hint = 'Summer day 2 — water the thirsty beds, fill the bouquet orders!';
    spawnSparkle(game.particles, 700, 300, '#ffd93d', 8);
  } else if (n === 2) {
    // Watering moment: can tipped, droplets falling, wet soil.
    game.day = 4; // Spring, day 4/7
    game.economy.coins = 128;
    game.economy.level = 2;
    game.economy.xp = 55;
    game.seeds = { daisy: 5, tulip: 4, sunflower: 2 };
    game.harvest = { daisy: 1 };
    const plan = [
      ['daisy', 2], ['tulip', 1], ['sunflower', 2], ['lavender', 0],
      ['rose', 1], ['chrys', 0], ['daisy', 3], ['sunflower', 1],
      ['lavender', 2], ['tulip', 0], ['rose', 2], ['snowbell', 0],
    ];
    beds.forEach((b, i) => stageBed(b, plan[i][0], plan[i][1]));
    const target = beds[1]; // tulip sprout bed
    const r = bedRect(target);
    game.player.x = r.x - 50; game.player.y = r.y + 60; game.player.tool = 'water'; game.player.dir = 1;
    game.player.watering = 10; // keep the can tipped for the shot
    spawnDrops(game.particles, r.x + r.w / 2, r.y + 60, 12);
    game.hint = 'Watering the tulips — wet soil grows flowers 1.5× faster in season!';
  } else if (n === 3) {
    // Harvest / order complete: blooms everywhere, celebration, basket full.
    game.day = 16; // Autumn, day 2/7
    game.economy.coins = 455;
    game.economy.level = 4;
    game.economy.xp = 70;
    game.economy.beauty = 26;
    game.seeds = { daisy: 2, tulip: 2, sunflower: 1, lavender: 3, rose: 2, chrys: 2 };
    game.harvest = { rose: 3, chrys: 2, daisy: 4, sunflower: 2 };
    const plan = [
      ['rose', 3], ['chrys', 3], ['sunflower', 3], ['lavender', 3],
      ['daisy', 3], ['rose', 2], ['tulip', 3], ['chrys', 2],
      ['lavender', 3], ['sunflower', 2], ['rose', 3], ['daisy', 1],
    ];
    beds.forEach((b, i) => stageBed(b, plan[i][0], plan[i][1]));
    const done = game.orders.list[0];
    done.done = true; done.flash = 10;
    game.player.x = 600; game.player.y = 420; game.player.tool = 'harvest'; game.player.dir = -1;
    addFloat(game.particles, 640, 380, '+45 🪙 Order complete!', '#ffd93d');
    game.particles.floats[0].life = 10; game.particles.floats[0].max = 10;
    spawnSparkle(game.particles, 640, 300, '#ffd93d', 14);
    spawnSparkle(game.particles, 400, 420, '#ff6b9d', 10);
    game.hint = 'Order complete! The garden is blooming — visitors are tipping generously.';
  } else if (n === 4) {
    // Title menu over a lively pre-grown garden.
    game.day = 1;
    game.economy.coins = 50;
    const plan = [
      ['daisy', 3], ['tulip', 2], ['sunflower', 3], ['lavender', 1],
      ['rose', 2], ['chrys', 3], ['daisy', 1], ['sunflower', 0],
      ['lavender', 3], ['tulip', 3], ['rose', 1], ['snowbell', 2],
    ];
    beds.forEach((b, i) => stageBed(b, plan[i][0], plan[i][1]));
    game.state = 'menu';
    game.player.x = 560; game.player.y = 380;
  }
  // visitors present in gameplay shots
  if (n === 1 || n === 3) {
    game.visitors.list = [
      { id: 1, name: 'Mira', tip: 18, x: 420, y: 300, tx: 420, ty: 300, phase: 1, state: 'admire', timer: 1, color: '#ff6b9d' },
      { id: 2, name: 'Theo', tip: 21, x: 820, y: 480, tx: 820, ty: 480, phase: 3, state: 'admire', timer: 2, color: '#8ecae6' },
    ];
  }
  // a few butterflies/bees already flying
  for (let i = 0; i < 3; i++) game.particles.butterflies.push({
    x: 300 + i * 250, y: 150 + i * 90, t: i * 2, speed: 0.7, color: ['#ff8fab', '#8ecae6', '#ffd93d'][i], life: 30,
  });
  game.particles.bees.push({ x: 500, y: 260, t: 1, speed: 1.1, life: 30 });
}

// ---- update & render ---------------------------------------------------------

function update(dt) {
  game.time += dt;
  updateParticles(game.particles, dt);
  if (game.state !== 'playing') return;
  const season = seasonForDay(game.day);
  updatePlayer(game.player, game.keys, dt, { x: GARDEN.x + 8, y: GARDEN.y + 8, w: GARDEN.w - 50, h: GARDEN.h - 60 });
  updateBeds(game.beds, dt, season.id);
  game.blooms = countBloomed(game.beds);
  game.economy.beauty = game.economy.decor.reduce((s, d) => s + (SHOP_DECOR.find((x) => x.id === d)?.beauty || 0), 0);
  // orders trickle in
  game.orderTimer += dt;
  if (game.orderTimer > 25) {
    game.orderTimer = 0;
    if (game.orders.list.length < 3) game.orders.list.push(makeOrder(game.day));
  }
  // finished orders get replaced
  for (let i = 0; i < game.orders.list.length; i++) {
    const o = game.orders.list[i];
    if (o.done) {
      o.flash -= dt;
      if (o.flash <= 0) game.orders.list[i] = makeOrder(game.day);
    }
  }
  // visitors
  if (!staged) {
    updateVisitors(game.visitors, dt, game.blooms, (v) => {
      earnCoins(v.tip, v.x, v.y - 20, 'tip!');
      game.stats.visitors += 1;
      sfx.coin();
      game.hint = `${v.name} loved the garden and tipped ${v.tip} coins!`;
    });
  }
  // crossbreeding check
  game.crossTimer += dt;
  if (game.crossTimer > 1) {
    game.crossTimer = 0;
    checkCrossbreeds();
  }
  // bloom mission progress follows the live bloom count
  for (const m of game.economy.missions) {
    if (!m.done && m.kind === 'bloom') {
      m.progress = Math.max(m.progress, game.blooms);
      if (m.progress >= m.goal) {
        m.progress = m.goal;
        m.done = true;
        game.economy.coins += m.reward;
        game.economy.score += m.reward;
        addFloat(game.particles, 640, 240, `Mission done! +${m.reward} 🪙`);
        sfx.levelup();
      }
    }
  }
  // level-up fanfare
  if (game.economy.level > (game._lastLevel || 1)) {
    game._lastLevel = game.economy.level;
    addFloat(game.particles, 640, 260, `Level ${game.economy.level}! +25 🪙`, '#7dd8a6');
    sfx.levelup();
  }
  game._lastLevel = game.economy.level;
}

function render() {
  ctx.clearRect(0, 0, W, H);
  drawGardenBase(ctx, game, game.time);
  for (const bed of game.beds) drawBed(ctx, bed, game.time);
  // visitors behind the player
  for (const v of game.visitors.list) {
    const bob = Math.sin(v.phase) * 2;
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath(); ctx.ellipse(v.x + 12, v.y + 40, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = v.color;
    ctx.fillRect(v.x + 2, v.y + 14, 20, 22);
    ctx.fillStyle = '#f2c29b';
    ctx.fillRect(v.x + 6, v.y, 12, 12);
    ctx.fillStyle = '#2b1d3a';
    ctx.fillRect(v.x + 9, v.y + 5, 2, 2); ctx.fillRect(v.x + 14, v.y + 5, 2, 2);
    ctx.fillStyle = v.color;
    ctx.fillRect(v.x + 4, v.y - 4 + bob * 0.3, 16, 5);
    ctx.fillStyle = '#2b1d3a';
    ctx.font = 'bold 11px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(v.name, v.x + 12, v.y - 10);
  }
  drawPlayer(ctx, game.player, game.time);
  drawParticles(ctx, game.particles, game.time);
  drawTopBar(ctx, game);
  drawLeftPanel(ctx, game);
  drawRightPanel(ctx, game);
  drawBottomBar(ctx, game);
  if (game.shopOpen) drawShop(ctx, game);
  if (game.state === 'menu') drawMenu(ctx, game, game.time);
  if (game.state === 'paused') drawPause(ctx);
  if (game.state === 'win') drawEndScreen(ctx, game, true);
  if (game.state === 'gameover') drawEndScreen(ctx, game, false);
}

// ---- boot ------------------------------------------------------------------

if (staged) {
  stageScene(parseInt(shot, 10) || 1);
} else {
  // menu backdrop: a pleasant pre-grown garden behind the title
  const plan = [
    ['daisy', 3], ['tulip', 2], ['sunflower', 3], ['lavender', 1],
    ['rose', 2], ['chrys', 3], ['daisy', 1], ['sunflower', 0],
    ['lavender', 3], ['tulip', 3], ['rose', 1], ['snowbell', 2],
  ];
  game.beds.forEach((b, i) => stageBed(b, plan[i][0], plan[i][1]));
  game.orders.list.push(makeOrder(1), makeOrder(1), makeOrder(1));
  refreshMissions(game.economy);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
