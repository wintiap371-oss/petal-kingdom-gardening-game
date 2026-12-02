// render.js — draws the whole garden: beds, big recognisable flowers, the gardener
// with her watering can, HUD panels, particles and overlays. One job: what you see.
// Everything is drawn from code; no image files.
(function () {
  'use strict';

  var W = 1280, H = 720;
  var CREAM = '#fff8e7', PANEL = '#fff3d6', INK = '#5b3a29', MUTED = '#8a6d5a';
  var GOLD = '#e9a319', GREEN = '#2f9e44', DARK = '#3b2b4f';

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function text(ctx, s, x, y, size, color, weight, align) {
    ctx.fillStyle = color || INK;
    ctx.font = (weight || '') + ' ' + size + 'px system-ui, sans-serif';
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(s, x, y);
  }
  function circle(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function ellipse(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }

  // ---------- flowers: big, distinct silhouettes, recognisable at every stage ----------
  function drawFlower(ctx, kind, stage, cx, baseY, sway, wilted, glow) {
    var F = window.PK.flowers.flowerOf(kind);
    if (!F) return;
    var stemC = wilted ? '#8a8a6a' : F.stem;
    var petal = wilted ? '#b9b9a8' : F.petal;
    var center = wilted ? '#9a9a88' : F.center;
    if (stage === 0) {
      // seed: three dots in the soil
      circle(ctx, cx - 8, baseY - 4, 3, '#6b4423');
      circle(ctx, cx + 2, baseY - 7, 3, '#6b4423');
      circle(ctx, cx + 10, baseY - 3, 3, '#8a5a33');
      return;
    }
    var h = stage === 1 ? 26 : stage === 2 ? 46 : 66;
    var topY = baseY - h;
    var lean = Math.sin(sway) * (stage === 3 ? 3 : 1.5);
    // stem
    ctx.strokeStyle = stemC; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + lean, baseY - h * 0.5, cx + lean * 2, topY); ctx.stroke();
    // leaves
    ctx.fillStyle = stemC;
    ctx.beginPath(); ctx.ellipse(cx - 9, baseY - h * 0.45, 11, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 9, baseY - h * 0.6, 11, 5, 0.5, 0, Math.PI * 2); ctx.fill();
    if (stage === 1) {
      ellipse(ctx, cx - 7 + lean, topY + 4, 7, 4, stemC);
      ellipse(ctx, cx + 7 + lean, topY + 2, 7, 4, stemC);
      return;
    }
    var hx = cx + lean * 2, hy = topY;
    if (stage === 2) {
      // closed bud
      ctx.fillStyle = petal;
      ctx.beginPath(); ctx.ellipse(hx, hy - 4, 9, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = center;
      ctx.beginPath(); ctx.ellipse(hx, hy - 10, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
      return;
    }
    // bloom — one big flower per kind
    if (glow) { ctx.save(); ctx.shadowColor = '#d0bfff'; ctx.shadowBlur = 22; }
    var i, a;
    if (F.shape === 'daisy' || F.shape === 'chrysanthemum') {
      var n = F.shape === 'daisy' ? 8 : 12;
      var pr = F.shape === 'daisy' ? 26 : 28;
      for (i = 0; i < n; i++) {
        a = (i / n) * Math.PI * 2 + 0.2;
        ellipse(ctx, hx + Math.cos(a) * 15, hy - 8 + Math.sin(a) * 15, 11, 6, petal);
        ctx.save(); ctx.translate(hx + Math.cos(a) * 15, hy - 8 + Math.sin(a) * 15); ctx.rotate(a); ctx.restore();
      }
      circle(ctx, hx, hy - 8, 11, center);
      circle(ctx, hx - 3, hy - 11, 3, '#fff3bf');
    } else if (F.shape === 'sunflower') {
      for (i = 0; i < 12; i++) {
        a = (i / 12) * Math.PI * 2;
        ctx.save(); ctx.translate(hx, hy - 8); ctx.rotate(a);
        ctx.fillStyle = petal;
        ctx.beginPath(); ctx.ellipse(0, -24, 8, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      circle(ctx, hx, hy - 8, 15, center);
      circle(ctx, hx - 4, hy - 12, 2.5, '#a16207');
      circle(ctx, hx + 4, hy - 6, 2.5, '#a16207');
      circle(ctx, hx + 1, hy - 13, 2.5, '#a16207');
    } else if (F.shape === 'tulip') {
      ctx.fillStyle = petal;
      ctx.beginPath(); ctx.moveTo(hx - 15, hy - 26); ctx.quadraticCurveTo(hx - 17, hy + 2, hx, hy + 4); ctx.quadraticCurveTo(hx + 17, hy + 2, hx + 15, hy - 26);
      ctx.quadraticCurveTo(hx + 7, hy - 18, hx, hy - 26); ctx.quadraticCurveTo(hx - 7, hy - 18, hx - 15, hy - 26); ctx.fill();
      ctx.fillStyle = center;
      ctx.beginPath(); ctx.ellipse(hx, hy - 20, 5, 6, 0, 0, Math.PI * 2); ctx.fill();
    } else if (F.shape === 'peony') {
      for (i = 0; i < 8; i++) {
        a = (i / 8) * Math.PI * 2;
        circle(ctx, hx + Math.cos(a) * 12, hy - 8 + Math.sin(a) * 12, 11, petal);
      }
      circle(ctx, hx, hy - 8, 13, center);
      circle(ctx, hx, hy - 8, 7, petal);
    } else if (F.shape === 'lavender') {
      for (i = 0; i < 6; i++) {
        circle(ctx, hx + Math.sin(i * 1.3) * 4, hy - 34 + i * 8, 8 - i * 0.5, i % 2 ? petal : center);
      }
      circle(ctx, hx, hy - 38, 6, petal);
    } else if (F.shape === 'rose') {
      circle(ctx, hx, hy - 8, 16, petal);
      circle(ctx, hx - 5, hy - 12, 10, '#ff6b6b');
      circle(ctx, hx, hy - 8, 9, center);
      circle(ctx, hx, hy - 8, 4, '#ffd43b');
    } else if (F.shape === 'snowbell') {
      ctx.fillStyle = petal;
      ctx.beginPath(); ctx.moveTo(hx - 13, hy - 24); ctx.lineTo(hx + 13, hy - 24); ctx.lineTo(hx + 8, hy + 2); ctx.quadraticCurveTo(hx, hy + 8, hx - 8, hy + 2); ctx.closePath(); ctx.fill();
      circle(ctx, hx, hy - 26, 5, center);
      ctx.strokeStyle = center; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(hx, hy - 24); ctx.lineTo(hx, hy - 14); ctx.stroke();
    } else if (F.shape === 'moonbloom') {
      for (i = 0; i < 6; i++) {
        a = (i / 6) * Math.PI * 2;
        ctx.save(); ctx.translate(hx, hy - 8); ctx.rotate(a);
        ctx.fillStyle = petal;
        ctx.beginPath(); ctx.ellipse(0, -20, 8, 15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      circle(ctx, hx, hy - 8, 10, center);
      circle(ctx, hx, hy - 8, 4, '#fff');
    }
    if (glow) ctx.restore();
  }

  // ---------- gardener ----------
  function drawGardener(ctx, p, t) {
    var x = p.x, y = p.y;
    var bob = p.moving ? Math.abs(Math.sin(p.bob)) * 2 : Math.sin(t * 2) * 1;
    ellipse(ctx, x, y + 2, 18, 5, 'rgba(0,0,0,0.18)');
    // legs
    ctx.fillStyle = '#795548';
    ctx.fillRect(x - 9, y - 18 + bob * 0, 7, 18);
    ctx.fillRect(x + 2, y - 18, 7, 18);
    // dress / shirt
    ctx.fillStyle = '#40a34a';
    rr(ctx, x - 12, y - 40 + bob, 24, 24, 7); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(x - 12, y - 28 + bob, 24, 6);
    // arm + tool in hand
    var tool = window.PK.player.toolOf(p);
    ctx.strokeStyle = '#f4a261'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + (p.dir > 0 ? 10 : -10), y - 34 + bob);
    ctx.lineTo(x + p.dir * 22, y - 26 + bob); ctx.stroke();
    var hx = x + p.dir * 24, hy = y - 24 + bob;
    if (tool.id === 'can') {
      // blue watering can, clearly in hand
      ctx.fillStyle = '#4dabf7';
      rr(ctx, hx - 8, hy - 8, 20, 15, 4); ctx.fill();
      ctx.strokeStyle = '#1971c2'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(hx + 12, hy - 4); ctx.lineTo(hx + 24, hy + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx - 8, hy - 8); ctx.quadraticCurveTo(hx - 16, hy - 14, hx - 8, hy - 16); ctx.stroke();
      circle(ctx, hx + 25, hy + 3, 3, '#a5d8ff');
    } else if (tool.id === 'hoe') {
      ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(hx, hy - 14); ctx.lineTo(hx + 4, hy + 8); ctx.stroke();
      ctx.fillStyle = '#adb5bd';
      ctx.beginPath(); ctx.moveTo(hx - 2, hy + 8); ctx.lineTo(hx + 10, hy + 12); ctx.lineTo(hx + 8, hy + 18); ctx.lineTo(hx - 4, hy + 14); ctx.closePath(); ctx.fill();
    } else if (tool.id === 'basket') {
      ctx.fillStyle = '#c08552';
      rr(ctx, hx - 6, hy - 6, 18, 12, 3); ctx.fill();
      ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(hx + 3, hy - 6, 8, Math.PI, 0); ctx.stroke();
    } else {
      // seed pouch
      ctx.fillStyle = '#9775fa';
      circle(ctx, hx, hy - 2, 8, '#9775fa');
      circle(ctx, hx - 3, hy - 6, 3, '#d0bfff');
    }
    // head + straw hat
    circle(ctx, x, y - 48 + bob, 11, '#ffd9b3');
    ctx.fillStyle = '#ffd43b';
    ellipse(ctx, x, y - 55 + bob, 17, 5, '#ffd43b');
    ctx.fillStyle = '#e9a319';
    rr(ctx, x - 9, y - 62 + bob, 18, 8, 3); ctx.fill();
    // watering arc
    if (p.watering > 0) {
      ctx.fillStyle = '#74c0fc';
      for (var i = 0; i < 9; i++) {
        var px = hx + p.dir * (26 + i * 10);
        var py = hy + 6 + i * i * 1.0 - Math.sin(p.watering * 6 + i) * 2;
        circle(ctx, px, py, 4, i % 2 ? '#a5d8ff' : '#4dabf7');
      }
      ellipse(ctx, hx + p.dir * 108, hy + 88, 16, 5, 'rgba(116,192,252,0.5)');
    }
  }

  function drawVisitor(ctx, v, x, y, t) {
    var bob = Math.sin(t * 3 + v.x) * 1.5;
    ellipse(ctx, x, y + 2, 12, 4, 'rgba(0,0,0,0.15)');
    ctx.fillStyle = v.color;
    rr(ctx, x - 8, y - 26 + bob, 16, 24, 6); ctx.fill();
    circle(ctx, x, y - 32 + bob, 8, '#ffd9b3');
    ctx.fillStyle = v.hat;
    ellipse(ctx, x, y - 38 + bob, 11, 3.5, v.hat);
    // name on a pill so it stays readable over the beds
    var nw = v.name.length * 7 + 12;
    ctx.fillStyle = 'rgba(255,248,231,0.92)';
    rr(ctx, x - nw / 2, y - 58 + bob, nw, 16, 8); ctx.fill();
    text(ctx, v.name, x, y - 46 + bob, 11, DARK, 'bold', 'center');
  }

  // ---------- main draw ----------
  function draw(ctx, G, t) {
    var S = window.PK.seasons, F = window.PK.flowers;
    var season = S.seasonForDay(G.day);
    var eco = G.eco, beds = G.beds;

    // sky + grass
    ctx.fillStyle = season.sky;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = season.grass;
    ctx.fillRect(0, 64, W, H - 64);

    // sun / moon + clouds
    if (season.id === 'winter') { circle(ctx, 1160, 40, 18, '#fff'); circle(ctx, 1152, 36, 14, '#f1f3f5'); }
    else { circle(ctx, 1160, 40, 20, '#ffd43b'); circle(ctx, 1160, 40, 13, '#fff3bf'); }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ellipse(ctx, 300, 30, 46, 12, 'rgba(255,255,255,0.85)');
    ellipse(ctx, 700, 22, 56, 13, 'rgba(255,255,255,0.8)');

    drawHeader(ctx, G, season);
    drawLeftPanel(ctx, G);
    drawGarden(ctx, G, season, t);
    drawRightPanel(ctx, G);
    drawFooter(ctx, G);
    drawParticles(ctx, G, season, t);
    if (G.state === 'menu') drawMenu(ctx, G);
    else if (G.state === 'paused') drawPaused(ctx, G);
    else if (G.state === 'shop') drawShop(ctx, G);
    else if (G.state === 'won') drawWon(ctx, G);
  }

  function drawHeader(ctx, G, season) {
    var S = window.PK.seasons;
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, W, 64);
    ctx.fillStyle = '#f3d9a4';
    ctx.fillRect(0, 62, W, 2);
    text(ctx, '🌸 PETAL KINGDOM', 16, 38, 26, '#7b2f6b', 'bold');
    // coins
    circle(ctx, 296, 32, 14, GOLD);
    text(ctx, '🪙', 296, 37, 13, '#fff', 'bold', 'center');
    text(ctx, String(G.eco.coins), 316, 40, 26, '#8a5a00', 'bold');
    // level + xp
    text(ctx, 'Lv ' + G.eco.level, 398, 40, 22, '#2b7a3d', 'bold');
    var xpNeed = window.PK.economy.xpForLevel(G.eco.level);
    ctx.fillStyle = '#e9ecef'; rr(ctx, 446, 22, 100, 16, 8); ctx.fill();
    ctx.fillStyle = '#69db7c'; rr(ctx, 446, 22, Math.max(10, 100 * G.eco.xp / xpNeed), 16, 8); ctx.fill();
    // target
    text(ctx, 'Target 500 🪙', 562, 24, 14, INK, 'bold');
    var tp = window.PK.economy.targetProgress(G.eco);
    ctx.fillStyle = '#e9ecef'; rr(ctx, 562, 30, 138, 14, 7); ctx.fill();
    ctx.fillStyle = '#ffa94d'; rr(ctx, 562, 30, Math.max(8, 138 * tp), 14, 7); ctx.fill();
    text(ctx, Math.round(tp * 100) + '%', 706, 42, 13, INK, 'bold');
    // season pills
    var x = 760;
    S.SEASONS.forEach(function (s, i) {
      var active = s.id === season.id;
      ctx.fillStyle = active ? '#ffd43b' : '#f1f3f5';
      ctx.strokeStyle = active ? '#e9a319' : '#ced4da'; ctx.lineWidth = 2;
      rr(ctx, x, 8, 96, 26, 13); ctx.fill(); ctx.stroke();
      text(ctx, s.icon + ' ' + s.name, x + 48, 26, 13, active ? '#5b3a29' : '#868e96', active ? 'bold' : '', 'center');
      x += 102;
    });
    text(ctx, 'Day ' + G.day + '/28 · ' + season.name + ' day ' + S.dayInSeason(G.day) + '/7', 1272, 52, 13, MUTED, '', 'right');
  }

  function drawLeftPanel(ctx, G) {
    var F = window.PK.flowers;
    var x = 8, w = 190;
    // tools
    ctx.fillStyle = PANEL; rr(ctx, x, 72, w, 168, 12); ctx.fill();
    ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 2; rr(ctx, x, 72, w, 168, 12); ctx.stroke();
    text(ctx, '🛠️ TOOLS  (1–4)', x + 12, 96, 14, '#7b2f6b', 'bold');
    window.PK.player.TOOLS.forEach(function (tool, i) {
      var y = 104 + i * 32;
      var active = G.player.tool === tool.id;
      ctx.fillStyle = active ? '#ffd43b' : '#f8f0dc';
      rr(ctx, x + 8, y, w - 16, 28, 8); ctx.fill();
      if (active) { ctx.strokeStyle = '#e9a319'; ctx.lineWidth = 2; rr(ctx, x + 8, y, w - 16, 28, 8); ctx.stroke(); }
      text(ctx, '[' + tool.key + '] ' + tool.icon + ' ' + tool.name, x + 14, y + 19, 13, INK, active ? 'bold' : '');
    });
    // seed bag
    var sy = 248;
    ctx.fillStyle = PANEL; rr(ctx, x, sy, w, 232, 12); ctx.fill();
    ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 2; rr(ctx, x, sy, w, 232, 12); ctx.stroke();
    text(ctx, '🌱 SEED BAG  (Q/E)', x + 12, sy + 24, 14, '#7b2f6b', 'bold');
    F.SEED_ORDER.forEach(function (kind, i) {
      var f = F.flowerOf(kind);
      var y = sy + 32 + i * 24;
      var sel = G.player.seedIndex === i;
      if (sel) { ctx.fillStyle = '#fff3bf'; rr(ctx, x + 6, y - 2, w - 12, 22, 6); ctx.fill(); }
      text(ctx, f.icon + ' ' + f.name, x + 12, y + 14, 13, INK, sel ? 'bold' : '');
      text(ctx, '×' + (G.seeds[kind] || 0), x + w - 14, y + 14, 13, INK, 'bold', 'right');
    });
    // rare seeds
    var ry = sy + 32 + 7 * 24 + 4;
    F.rareKinds().forEach(function (kind) {
      var n = G.seeds[kind] || 0;
      if (n > 0) {
        var f = F.flowerOf(kind);
        text(ctx, '✨ ' + f.name, x + 12, ry + 12, 12, '#7048e8', 'bold');
        text(ctx, '×' + n, x + w - 14, ry + 12, 12, '#7048e8', 'bold', 'right');
        ry += 18;
      }
    });
    // harvest
    var hy = 488;
    ctx.fillStyle = PANEL; rr(ctx, x, hy, w, 144, 12); ctx.fill();
    ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 2; rr(ctx, x, hy, w, 144, 12); ctx.stroke();
    text(ctx, '🧺 HARVEST', x + 12, hy + 24, 14, '#7b2f6b', 'bold');
    var keys = Object.keys(G.harvest).filter(function (k) { return G.harvest[k] > 0; });
    if (keys.length === 0) {
      text(ctx, 'Nothing yet —', x + 12, hy + 52, 13, MUTED);
      text(ctx, 'harvest a bloom!', x + 12, hy + 70, 13, MUTED);
    } else {
      keys.slice(0, 4).forEach(function (kind, i) {
        var f = F.flowerOf(kind);
        text(ctx, f.icon + ' ' + f.name, x + 12, hy + 52 + i * 22, 13, INK);
        text(ctx, '×' + G.harvest[kind], x + w - 14, hy + 52 + i * 22, 13, INK, 'bold', 'right');
      });
    }
    text(ctx, 'Beauty ' + G.eco.beauty + '  ✿', x + 12, hy + 130, 13, '#7048e8', 'bold');
  }

  function drawGarden(ctx, G, season, t) {
    var B = window.PK.beds, F = window.PK.flowers;
    var gx = 206, gy = 72, gw = 870, gh = 560;
    // garden lawn with fence on top and stone path at the bottom
    ctx.fillStyle = season.grass;
    rr(ctx, gx, gy, gw, gh, 14); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    rr(ctx, gx + 2, gy + 2, gw - 4, gh - 4, 12); ctx.stroke();
    // picket fence strip
    ctx.fillStyle = '#fff8e7';
    ctx.fillRect(gx + 10, gy + 8, gw - 20, 18);
    for (var fx = gx + 18; fx < gx + gw - 20; fx += 26) {
      ctx.fillStyle = '#e9c46a';
      ctx.fillRect(fx, gy + 6, 12, 22);
      ctx.beginPath(); ctx.moveTo(fx, gy + 6); ctx.lineTo(fx + 6, gy - 2); ctx.lineTo(fx + 12, gy + 6); ctx.closePath(); ctx.fill();
    }
    // fountain decor
    if (G.eco.decor.fountain) {
      var fcx = gx + gw - 60, fcy = gy + 560 - 46;
      ctx.fillStyle = '#dee2e6'; ellipse(ctx, fcx, fcy, 30, 12, '#dee2e6');
      ctx.fillStyle = '#74c0fc'; ellipse(ctx, fcx, fcy - 2, 24, 8, '#74c0fc');
      ctx.fillStyle = '#adb5bd'; ctx.fillRect(fcx - 3, fcy - 26, 6, 22);
      circle(ctx, fcx, fcy - 28, 6, '#74c0fc');
    }
    // beds
    for (var r = 0; r < B.ROWS; r++) {
      for (var c = 0; c < B.COLS; c++) {
        var i = r * B.COLS + c;
        drawBed(ctx, G, i, B.bedRect(c, r), season, t);
      }
    }
    // stone path at the bottom of the garden
    ctx.fillStyle = '#e9dcc3';
    ctx.fillRect(gx + 10, gy + gh - 34, gw - 20, 26);
    ctx.fillStyle = '#d9c9a3';
    for (var px = gx + 24; px < gx + gw - 30; px += 46) ctx.fillRect(px, gy + gh - 30, 34, 18);
    // visitors stroll on the path
    G.visitors.forEach(function (v, vi) {
      drawVisitor(ctx, v, v.x, gy + gh - 8, t);
    });
    // gardener on top
    drawGardener(ctx, G.player, t);
    // floating texts
    G.floaters.forEach(function (fl) {
      ctx.globalAlpha = Math.max(0, fl.life);
      text(ctx, fl.text, fl.x, fl.y, 18, fl.color || '#2b7a3d', 'bold', 'center');
      ctx.globalAlpha = 1;
    });
  }

  function drawBed(ctx, G, i, rect, season, t) {
    var B = window.PK.beds, F = window.PK.flowers;
    var b = G.beds[i];
    var cx = rect.x + rect.w / 2;
    var baseY = rect.y + rect.h - 26;
    if (!b.tilled) {
      // untilled grass plot
      ctx.fillStyle = '#7cc46a';
      rr(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.fill();
      ctx.strokeStyle = '#5aa64f'; ctx.lineWidth = 2; rr(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.stroke();
      ctx.fillStyle = '#5aa64f';
      for (var g = 0; g < 5; g++) {
        var gx = rect.x + 24 + g * 36;
        ctx.beginPath(); ctx.moveTo(gx, baseY + 8); ctx.lineTo(gx + 4, baseY - 8); ctx.lineTo(gx + 8, baseY + 8); ctx.closePath(); ctx.fill();
      }
      text(ctx, 'Till me! ⛏️', cx, rect.y + 30, 14, '#2b7a3d', 'bold', 'center');
      return;
    }
    // tilled soil: warm brown, darker + damp when watered
    var moist = b.water >= 50;
    ctx.fillStyle = moist ? '#6b4423' : '#8a5a33';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.fill();
    ctx.strokeStyle = '#5d3a1a'; ctx.lineWidth = 3; rr(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.stroke();
    // furrows
    ctx.strokeStyle = moist ? '#54331a' : '#74492a'; ctx.lineWidth = 3;
    for (var f = 0; f < 3; f++) {
      var fy = rect.y + 46 + f * 26;
      ctx.beginPath(); ctx.moveTo(rect.x + 14, fy); ctx.lineTo(rect.x + rect.w - 14, fy); ctx.stroke();
    }
    // water droplets on damp soil
    if (moist) {
      ctx.fillStyle = '#74c0fc';
      circle(ctx, rect.x + 24, rect.y + rect.h - 14, 3, '#74c0fc');
      circle(ctx, rect.x + rect.w - 24, rect.y + 30, 3, '#74c0fc');
      circle(ctx, rect.x + 44, rect.y + 34, 2.5, '#a5d8ff');
    }
    if (b.kind) {
      var fl = F.flowerOf(b.kind);
      var hasBadge = b.wilted || (b.water < 30 && b.stage < 3);
      var hasSeason = fl.season === season.id;
      // flower name: shrink and shift so it never collides with the badges
      var nameX = cx, nameSize = 14;
      if (hasBadge && hasSeason) { nameSize = 11; nameX = cx + 14; }
      else if (hasBadge) { nameSize = 11.5; nameX = cx + 38; }
      else if (hasSeason) { nameSize = 12; nameX = cx - 16; }
      text(ctx, fl.name + (fl.rare ? ' ✨' : ''), nameX, rect.y + 22, nameSize, '#fff8e7', 'bold', 'center');
      // in-season badge
      if (hasSeason) {
        ctx.fillStyle = '#ffd43b';
        rr(ctx, rect.x + rect.w - 52, rect.y + 8, 44, 18, 9); ctx.fill();
        text(ctx, '1.5× ☀', rect.x + rect.w - 30, rect.y + 21, 11, '#5b3a29', 'bold', 'center');
      }
      var sway = t * 1.4 + i * 0.9;
      drawFlower(ctx, b.kind, b.stage, cx, baseY, sway, b.wilted, b.sparkle > 0);
      // stage label, right-aligned so it never touches the Ready badge
      var stageName = ['Seed', 'Sprout', 'Bud', 'Bloom'][b.stage];
      text(ctx, stageName, rect.x + rect.w - 10, rect.y + rect.h - 8, 13, b.stage === 3 ? '#ffd43b' : '#e9dcc3', 'bold', 'right');
      // thirsty / wilted badges
      if (b.wilted) {
        ctx.fillStyle = '#fff3bf'; rr(ctx, rect.x + 8, rect.y + 8, 72, 20, 10); ctx.fill();
        text(ctx, '🥀 wilted!', rect.x + 44, rect.y + 23, 12, '#a61e1e', 'bold', 'center');
      } else if (b.water < 30 && b.stage < 3) {
        ctx.fillStyle = '#d0ebff'; rr(ctx, rect.x + 8, rect.y + 8, 72, 20, 10); ctx.fill();
        text(ctx, '💧 thirsty', rect.x + 44, rect.y + 23, 12, '#1971c2', 'bold', 'center');
      }
      if (b.stage === 3) {
        ctx.fillStyle = '#ffd43b';
        rr(ctx, rect.x + 8, rect.y + rect.h - 30, 62, 20, 10); ctx.fill();
        text(ctx, '✿ Ready!', rect.x + 39, rect.y + rect.h - 16, 11, '#5b3a29', 'bold', 'center');
      }
    } else {
      text(ctx, 'Empty soil', cx, rect.y + 22, 13, '#e9dcc3', '', 'center');
      text(ctx, 'plant a seed 🌱', cx, baseY, 13, '#ffe8cc', '', 'center');
    }
  }

  function drawRightPanel(ctx, G) {
    var F = window.PK.flowers, O = window.PK.orders;
    var x = 1084, w = 188;
    // orders
    ctx.fillStyle = PANEL; rr(ctx, x, 72, w, 300, 12); ctx.fill();
    ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 2; rr(ctx, x, 72, w, 300, 12); ctx.stroke();
    text(ctx, '💐 ORDERS', x + 12, 96, 14, '#7b2f6b', 'bold');
    G.orders.forEach(function (order, i) {
      var y = 104 + i * 88;
      var ready = O.orderReady(order, G.harvest);
      ctx.fillStyle = order.done ? '#d3f9d8' : ready ? '#fff3bf' : '#f8f0dc';
      rr(ctx, x + 8, y, w - 16, 80, 9); ctx.fill();
      if (ready && !order.done) { ctx.strokeStyle = '#e9a319'; ctx.lineWidth = 2; rr(ctx, x + 8, y, w - 16, 80, 9); ctx.stroke(); }
      var needText = Object.keys(order.need).map(function (k) {
        return order.need[k] + '× ' + F.flowerOf(k).name;
      }).join(' + ');
      text(ctx, needText.length > 24 ? needText.slice(0, 23) + '…' : needText, x + 14, y + 20, 12.5, INK, 'bold');
      text(ctx, '🪙 ' + order.coins + ' coins  +' + order.xp + ' XP', x + 14, y + 40, 12.5, '#8a5a00', 'bold');
      if (order.done) text(ctx, '✓ Done!', x + 14, y + 60, 12.5, '#2b7a3d', 'bold');
      else if (ready) text(ctx, '✓ Ready — click!', x + 14, y + 60, 12.5, '#2b7a3d', 'bold');
      else text(ctx, 'Need flowers…', x + 14, y + 60, 12.5, MUTED);
    });
    // visitors
    var vy = 380;
    ctx.fillStyle = PANEL; rr(ctx, x, vy, w, 96, 12); ctx.fill();
    ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 2; rr(ctx, x, vy, w, 96, 12); ctx.stroke();
    text(ctx, '🚶 VISITORS', x + 12, vy + 24, 14, '#7b2f6b', 'bold');
    G.visitors.forEach(function (v, i) {
      text(ctx, '● ' + v.name + ' — tips ' + v.tip + ' 🪙', x + 12, vy + 50 + i * 22, 13, INK);
    });
    text(ctx, 'Tips grow with beauty ✿', x + 12, vy + 88, 11, MUTED);
    // missions
    var my = 484;
    ctx.fillStyle = PANEL; rr(ctx, x, my, w, 148, 12); ctx.fill();
    ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 2; rr(ctx, x, my, w, 148, 12); ctx.stroke();
    text(ctx, '🎯 MISSIONS', x + 12, my + 24, 14, '#7b2f6b', 'bold');
    G.eco.missions.slice(0, 4).forEach(function (m, i) {
      var y = my + 32 + i * 26;
      text(ctx, (m.done ? '✓ ' : '○ ') + m.text, x + 12, y + 14, 12, m.done ? '#2b7a3d' : INK, m.done ? 'bold' : '');
      ctx.fillStyle = '#e9ecef'; rr(ctx, x + 12, y + 18, w - 24, 5, 2.5); ctx.fill();
      ctx.fillStyle = '#69db7c'; rr(ctx, x + 12, y + 18, (w - 24) * Math.min(1, m.progress / m.goal), 5, 2.5); ctx.fill();
    });
  }

  function drawFooter(ctx, G) {
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 640, W, 80);
    ctx.fillStyle = '#f3d9a4';
    ctx.fillRect(0, 640, W, 2);
    // toast: its own line, never overlapping the garden
    text(ctx, G.toast, W / 2, 662, 15, '#5b3a29', '', 'center');
    // buttons
    var buttons = [
      { id: 'endday', label: '🌙 End Day', x: 180 },
      { id: 'shop', label: '🛒 Shop', x: 310 },
      { id: 'pause', label: '⏸ Pause', x: 440 },
      { id: 'sound', label: G.muted ? '🔇 Sound' : '🔊 Sound', x: 570 }
    ];
    buttons.forEach(function (b) {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#7b2f6b'; ctx.lineWidth = 2;
      rr(ctx, b.x, 672, 105, 36, 18); ctx.fill(); ctx.stroke();
      text(ctx, b.label, b.x + 52, 696, 14, '#7b2f6b', 'bold', 'center');
    });
    text(ctx, 'Score ' + G.eco.score + '  ·  Day ' + G.day + '/28  ·  WASD move · Click bed · 1–4 tools · Q/E seeds · B shop', 1272, 694, 12.5, MUTED, '', 'right');
  }

  function drawParticles(ctx, G, season, t) {
    // drifting petals / leaves / snow across the garden
    G.particles.forEach(function (p) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      ctx.restore();
    });
    ctx.globalAlpha = 1;
    // butterflies
    G.butterflies.forEach(function (b) {
      var bx = b.x + Math.sin(t * 1.2 + b.phase) * 30;
      var by = b.y + Math.cos(t * 0.9 + b.phase) * 12;
      var flap = Math.sin(t * 10 + b.phase) * 0.6;
      ctx.fillStyle = b.color;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(flap * 0.3);
      ellipse(ctx, -5, 0, 6, 4, b.color);
      ellipse(ctx, 5, 0, 6, 4, b.color);
      ctx.restore();
      circle(ctx, bx, by, 2, '#5b3a29');
    });
  }

  function drawMenu(ctx, G) {
    ctx.fillStyle = 'rgba(43,29,58,0.45)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff8e7';
    rr(ctx, 330, 120, 620, 440, 20); ctx.fill();
    ctx.strokeStyle = '#e9a319'; ctx.lineWidth = 3; rr(ctx, 330, 120, 620, 440, 20); ctx.stroke();
    text(ctx, '🌸 PETAL KINGDOM 🌸', 640, 190, 44, '#7b2f6b', 'bold', 'center');
    text(ctx, 'Grow a kingdom of flowers, one petal at a time', 640, 228, 19, '#8a6d5a', '', 'center');
    text(ctx, 'Till soil · Plant seeds · Water · Harvest · Crossbreed rare blooms', 640, 272, 16, INK, 'bold', 'center');
    text(ctx, 'Fill bouquet orders · Welcome visitors · Beat the 500-coin target', 640, 298, 16, INK, 'bold', 'center');
    ctx.fillStyle = '#f8f0dc'; rr(ctx, 430, 322, 420, 110, 12); ctx.fill();
    text(ctx, 'WASD / Arrows — walk the garden', 640, 352, 15, INK, '', 'center');
    text(ctx, 'Mouse click — till, plant, water, harvest', 640, 378, 15, INK, '', 'center');
    text(ctx, '1–4 tools · Q/E choose seeds · B shop · P pause', 640, 404, 15, INK, '', 'center');
    text(ctx, 'In-season flowers grow 1.5× faster and sell for +25%', 640, 448, 14, '#7048e8', 'bold', 'center');
    ctx.fillStyle = '#ff6b6b'; rr(ctx, 490, 478, 300, 52, 26); ctx.fill();
    text(ctx, '▶  CLICK TO START', 640, 512, 22, '#fff', 'bold', 'center');
    text(ctx, 'A free gardening game · 4 seasons · 28 days', 640, 548, 13, MUTED, '', 'center');
  }

  function drawPaused(ctx, G) {
    ctx.fillStyle = 'rgba(43,29,58,0.55)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, '⏸  PAUSED', 640, 330, 44, '#fff', 'bold', 'center');
    text(ctx, 'Press P or click Pause to keep gardening', 640, 372, 18, '#fff8e7', '', 'center');
  }

  function drawShop(ctx, G) {
    var F = window.PK.flowers, E = window.PK.economy;
    ctx.fillStyle = 'rgba(43,29,58,0.5)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff8e7';
    rr(ctx, 340, 90, 600, 520, 18); ctx.fill();
    ctx.strokeStyle = '#e9a319'; ctx.lineWidth = 3; rr(ctx, 340, 90, 600, 520, 18); ctx.stroke();
    text(ctx, '🛒 GARDEN SHOP', 640, 134, 30, '#7b2f6b', 'bold', 'center');
    text(ctx, 'Coins: ' + G.eco.coins + ' 🪙', 640, 162, 16, '#8a5a00', 'bold', 'center');
    E.SHOP_ITEMS.forEach(function (item, i) {
      var y = 182 + i * 40;
      var owned = item.kind === 'decor' && G.eco.decor[item.id];
      ctx.fillStyle = i % 2 ? '#fff3d6' : '#fdf6e3';
      rr(ctx, 360, y, 560, 34, 8); ctx.fill();
      var label = item.kind === 'seed'
        ? F.flowerOf(item.flower).icon + ' ' + F.flowerOf(item.flower).name + ' seed'
        : '✿ ' + item.name + ' — ' + item.desc;
      text(ctx, label, 372, y + 22, 14, INK, 'bold');
      text(ctx, owned ? 'Owned ✓' : item.price + ' 🪙', 908, y + 22, 14, owned ? '#2b7a3d' : '#8a5a00', 'bold', 'right');
    });
    ctx.fillStyle = '#7b2f6b'; rr(ctx, 560, 566, 160, 34, 17); ctx.fill();
    text(ctx, 'Close (B)', 640, 589, 15, '#fff', 'bold', 'center');
  }

  function drawWon(ctx, G) {
    ctx.fillStyle = 'rgba(43,29,58,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff8e7';
    rr(ctx, 380, 150, 520, 400, 20); ctx.fill();
    ctx.strokeStyle = '#e9a319'; ctx.lineWidth = 3; rr(ctx, 380, 150, 520, 400, 20); ctx.stroke();
    text(ctx, '🌸 THE KINGDOM BLOOMS! 🌸', 640, 210, 30, '#7b2f6b', 'bold', 'center');
    text(ctx, '28 days of gardening, complete', 640, 244, 16, MUTED, '', 'center');
    var rows = [
      ['Total harvest', G.eco.harvestTotal + ' blooms'],
      ['Coins earned', G.eco.coinsEarned + ' 🪙'],
      ['Orders filled', G.eco.ordersDone + ' bouquets'],
      ['Rare blooms grown', G.eco.rareGrown + ' ✨'],
      ['Final score', String(G.eco.score)]
    ];
    rows.forEach(function (row, i) {
      var y = 292 + i * 40;
      text(ctx, row[0], 440, y, 18, INK);
      text(ctx, row[1], 840, y, 18, '#7b2f6b', 'bold', 'right');
    });
    text(ctx, G.eco.coinsEarned >= 500 ? '🏆 Target beaten — the kingdom is famous!' : 'Target 500: ' + G.eco.coinsEarned + '/500 — so close!', 640, 510, 16, '#2b7a3d', 'bold', 'center');
    text(ctx, 'Click to play again', 640, 540, 14, MUTED, '', 'center');
  }

  window.PK = window.PK || {};
  window.PK.render = { draw: draw, drawFlower: drawFlower, drawGardener: drawGardener, W: W, H: H };
})();
