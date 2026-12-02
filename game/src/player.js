// player.js — the gardener: movement, tools and drawing (watering can in hand).

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', hint: 'Till soil' },
  { id: 'seed', name: 'Seeds', key: '2', hint: 'Plant seeds' },
  { id: 'water', name: 'Watering Can', key: '3', hint: 'Water plants' },
  { id: 'harvest', name: 'Basket', key: '4', hint: 'Harvest blooms' },
];

export function createPlayer(x, y) {
  return {
    x, y, w: 34, h: 46,
    speed: 240,
    dir: 1,            // facing: 1 right, -1 left
    moving: false,
    walkPhase: 0,
    tool: 'hoe',
    watering: 0,       // watering animation timer
    actionFlash: 0,    // generic action feedback timer
  };
}

// keys: {up,down,left,right} booleans. bounds: {x,y,w,h} walkable garden area.
export function updatePlayer(player, keys, dt, bounds) {
  let vx = 0, vy = 0;
  if (keys.left) vx -= 1;
  if (keys.right) vx += 1;
  if (keys.up) vy -= 1;
  if (keys.down) vy += 1;
  const len = Math.hypot(vx, vy);
  player.moving = len > 0;
  if (len > 0) {
    vx /= len; vy /= len;
    player.x += vx * player.speed * dt;
    player.y += vy * player.speed * dt;
    if (vx !== 0) player.dir = vx > 0 ? 1 : -1;
    player.walkPhase += dt * 10;
  }
  player.x = Math.max(bounds.x, Math.min(bounds.x + bounds.w - player.w, player.x));
  player.y = Math.max(bounds.y, Math.min(bounds.y + bounds.h - player.h, player.y));
  if (player.watering > 0) player.watering -= dt;
  if (player.actionFlash > 0) player.actionFlash -= dt;
}

export function playerCenter(player) {
  return { x: player.x + player.w / 2, y: player.y + player.h / 2 };
}

// Draw the gardener in chunky pixel style, watering can always in hand.
export function drawPlayer(ctx, player, time) {
  const x = player.x, y = player.y;
  const bob = player.moving ? Math.sin(player.walkPhase) * 2 : Math.sin(time * 2) * 1;
  const legSwing = player.moving ? Math.sin(player.walkPhase) * 5 : 0;

  ctx.save();
  ctx.translate(x, y + bob * 0.3);

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(17, 46, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs
  ctx.fillStyle = '#5b3a29';
  ctx.fillRect(10 + legSwing * 0.4, 34, 6, 12);
  ctx.fillRect(18 - legSwing * 0.4, 34, 6, 12);
  // boots
  ctx.fillStyle = '#7b4b1e';
  ctx.fillRect(9 + legSwing * 0.4, 43, 8, 4);
  ctx.fillRect(17 - legSwing * 0.4, 43, 8, 4);

  // body: green apron overalls
  ctx.fillStyle = '#2e7d52';
  ctx.fillRect(7, 16, 20, 20);
  ctx.fillStyle = '#ffd93d';
  ctx.fillRect(7, 16, 20, 4); // collar
  ctx.fillStyle = '#fff6e5';
  ctx.fillRect(12, 22, 10, 8); // apron pocket

  // arm reaching to the watering can (front side)
  const armX = player.dir > 0 ? 26 : 2;
  ctx.fillStyle = '#f2c29b';
  ctx.fillRect(armX - 2, 20, 8, 5);

  // head
  ctx.fillStyle = '#f2c29b';
  ctx.fillRect(9, 2, 16, 14);
  // hair
  ctx.fillStyle = '#7b4b1e';
  ctx.fillRect(9, 0, 16, 5);
  ctx.fillRect(9, 0, 4, 9);
  ctx.fillRect(21, 0, 4, 9);
  // eyes
  ctx.fillStyle = '#2b1d3a';
  ctx.fillRect(player.dir > 0 ? 19 : 13, 8, 2, 3);
  ctx.fillRect(player.dir > 0 ? 14 : 18, 8, 2, 3);
  // straw hat
  ctx.fillStyle = '#ffd93d';
  ctx.fillRect(5, -1, 24, 4);
  ctx.fillRect(10, -6, 14, 6);
  ctx.fillStyle = '#e63946';
  ctx.fillRect(10, -2, 14, 2);

  // watering can in hand (front)
  const canX = player.dir > 0 ? 26 : -6;
  const canY = 26;
  const tilt = player.watering > 0 ? -0.35 : -0.08;
  ctx.save();
  ctx.translate(canX + 6, canY + 4);
  ctx.rotate(tilt * player.dir);
  ctx.fillStyle = '#8ecae6';
  ctx.fillRect(-6, -4, 14, 10);          // can body
  ctx.fillStyle = '#6aa9c9';
  ctx.fillRect(-6, -4, 14, 3);           // can top shade
  ctx.fillStyle = '#5b8fb0';
  ctx.fillRect(-12, -8, 7, 4);           // spout
  ctx.fillStyle = '#8ecae6';
  ctx.fillRect(8, -6, 3, 8);             // handle
  ctx.fillStyle = '#ffd93d';
  ctx.fillRect(-2, -1, 4, 4);            // can badge
  ctx.restore();

  // watering droplets while the can is tipped
  if (player.watering > 0) {
    ctx.fillStyle = 'rgba(120,190,255,0.85)';
    for (let i = 0; i < 5; i++) {
      const dx = player.dir * (18 + i * 6) + Math.sin(time * 9 + i * 2) * 2;
      const dy = 34 + i * 5;
      ctx.fillRect(canX + dx, canY + dy, 3, 5);
    }
  }

  ctx.restore();
}
