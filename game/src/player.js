// player.js — the gardener: walking, tools, and the watering can in hand.
// One job: the character you control and what her hands are doing.
(function () {
  'use strict';

  var TOOLS = [
    { id: 'hoe', name: 'Hoe — till', key: '1', icon: '⛏️' },
    { id: 'seeds', name: 'Seeds — plant', key: '2', icon: '🌱' },
    { id: 'can', name: 'Can — water', key: '3', icon: '💧' },
    { id: 'basket', name: 'Basket — pick', key: '4', icon: '🧺' }
  ];

  function newPlayer() {
    return {
      x: 640, y: 560, // garden path, bottom of the garden
      speed: 260, dir: 1, moving: false,
      tool: 'can', seedIndex: 0,
      watering: 0, // animation timer when watering
      bob: 0
    };
  }
  function toolOf(player) {
    for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === player.tool) return TOOLS[i];
    return TOOLS[2];
  }
  function setTool(player, id) {
    for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === id) { player.tool = id; return true; }
    return false;
  }

  // WASD / arrows: walk inside the garden, staying on the grass and path.
  function movePlayer(player, keys, dt) {
    var dx = 0, dy = 0;
    if (keys['arrowleft'] || keys['a']) dx -= 1;
    if (keys['arrowright'] || keys['d']) dx += 1;
    if (keys['arrowup'] || keys['w']) dy -= 1;
    if (keys['arrowdown'] || keys['s']) dy += 1;
    player.moving = (dx !== 0 || dy !== 0);
    if (player.moving) {
      var len = Math.sqrt(dx * dx + dy * dy);
      player.x += (dx / len) * player.speed * dt;
      player.y += (dy / len) * player.speed * dt;
      if (dx !== 0) player.dir = dx > 0 ? 1 : -1;
      player.bob += dt * 10;
    }
    if (player.x < 230) player.x = 230;
    if (player.x > 1052) player.x = 1052;
    if (player.y < 130) player.y = 130;
    if (player.y > 622) player.y = 622;
  }

  window.PK = window.PK || {};
  window.PK.player = {
    TOOLS: TOOLS, newPlayer: newPlayer, toolOf: toolOf, setTool: setTool, movePlayer: movePlayer
  };
})();
