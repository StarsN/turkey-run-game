// Turkey Run — rendering. Everything is drawn with canvas paths: the farm,
// the barn, the woods, the turkey, the farmer and the obstacles. No images,
// no fonts from the network; the only font is the platform's default stack.
import { CONFIG } from './config.js';

const SKY_TOP = '#7ec8f7';
const SKY_BOTTOM = '#d8f0ff';
const HILL_FAR = '#8fbf6f';
const HILL_NEAR = '#6aa84f';
const GRASS = '#79b657';
const DIRT = '#b98a52';
const DIRT_DARK = '#a1763f';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function drawSky(ctx, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  grad.addColorStop(0, SKY_TOP);
  grad.addColorStop(0.62, SKY_BOTTOM);
  grad.addColorStop(0.621, HILL_FAR);
  grad.addColorStop(1, HILL_NEAR);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  // A low autumn sun.
  const sunX = 1080;
  const sunY = 110;
  ctx.fillStyle = '#ffd94d';
  ellipse(ctx, sunX, sunY, 52, 52);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 77, 0.25)';
  ellipse(ctx, sunX, sunY, 78, 78);
  ctx.fill();
  void time;
}

function drawCloud(ctx, x, y, scale) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ellipse(ctx, x, y, 46 * scale, 22 * scale);
  ellipse(ctx, x - 34 * scale, y + 8 * scale, 30 * scale, 16 * scale);
  ellipse(ctx, x + 36 * scale, y + 8 * scale, 32 * scale, 17 * scale);
  ctx.fill();
}

function drawHills(ctx, cameraX) {
  ctx.fillStyle = HILL_FAR;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.groundY - 40);
  for (let x = 0; x <= CONFIG.width; x += 40) {
    const wx = x + cameraX * 0.4;
    ctx.lineTo(x, CONFIG.groundY - 40 - Math.sin(wx * 0.004) * 34 - Math.sin(wx * 0.0013) * 26);
  }
  ctx.lineTo(CONFIG.width, CONFIG.groundY);
  ctx.lineTo(0, CONFIG.groundY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = HILL_NEAR;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.groundY - 6);
  for (let x = 0; x <= CONFIG.width; x += 40) {
    const wx = x + cameraX * 0.7;
    ctx.lineTo(x, CONFIG.groundY - 6 - Math.sin(wx * 0.006 + 2) * 20);
  }
  ctx.lineTo(CONFIG.width, CONFIG.groundY);
  ctx.lineTo(0, CONFIG.groundY);
  ctx.closePath();
  ctx.fill();
}

function drawBarn(ctx, screenX) {
  if (screenX < -260 || screenX > CONFIG.width + 40) return;
  const x = screenX;
  const y = CONFIG.groundY;
  // Walls.
  ctx.fillStyle = '#b3402e';
  ctx.fillRect(x, y - 190, 220, 190);
  // Roof.
  ctx.fillStyle = '#7d2a1e';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 190);
  ctx.lineTo(x + 110, y - 268);
  ctx.lineTo(x + 234, y - 190);
  ctx.closePath();
  ctx.fill();
  // Door with a cross brace.
  ctx.fillStyle = '#5e1f14';
  ctx.fillRect(x + 82, y - 110, 56, 110);
  ctx.strokeStyle = '#d8c49a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 82, y - 110); ctx.lineTo(x + 138, y);
  ctx.moveTo(x + 138, y - 110); ctx.lineTo(x + 82, y);
  ctx.stroke();
  // Hayloft window.
  ctx.fillStyle = '#ffe9a8';
  ellipse(ctx, x + 110, y - 216, 18, 18);
  ctx.fill();
  // A few roof shingles.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 10 + i * 50, y - 214 + i * 6);
    ctx.lineTo(x + 60 + i * 50, y - 214 + i * 6);
    ctx.stroke();
  }
}

function drawTree(ctx, screenX, kind, scale) {
  if (screenX < -160 || screenX > CONFIG.width + 40) return;
  const y = CONFIG.groundY;
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(screenX - 7 * scale, y - 92 * scale, 14 * scale, 92 * scale);
  if (kind === 'pine') {
    ctx.fillStyle = '#2e6b34';
    for (let i = 0; i < 3; i++) {
      const w = (86 - i * 22) * scale;
      const top = y - 90 * scale - i * 52 * scale;
      ctx.beginPath();
      ctx.moveTo(screenX - w / 2, top + 56 * scale);
      ctx.lineTo(screenX, top);
      ctx.lineTo(screenX + w / 2, top + 56 * scale);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'oak') {
    ctx.fillStyle = '#c97b2d';
    ellipse(ctx, screenX - 34 * scale, y - 118 * scale, 40 * scale, 34 * scale);
    ellipse(ctx, screenX + 34 * scale, y - 118 * scale, 40 * scale, 34 * scale);
    ellipse(ctx, screenX, y - 148 * scale, 46 * scale, 38 * scale);
    ctx.fill();
    ctx.fillStyle = '#d99a3d';
    ellipse(ctx, screenX - 12 * scale, y - 128 * scale, 26 * scale, 20 * scale);
    ctx.fill();
  } else {
    // A fence post with a rail.
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(screenX - 5 * scale, y - 62 * scale, 10 * scale, 62 * scale);
    ctx.fillRect(screenX - 46 * scale, y - 58 * scale, 92 * scale, 8 * scale);
    ctx.fillRect(screenX - 46 * scale, y - 34 * scale, 92 * scale, 8 * scale);
  }
}

function drawGround(ctx, cameraX, time) {
  const y = CONFIG.groundY;
  // Grass strip.
  ctx.fillStyle = GRASS;
  ctx.fillRect(0, y, CONFIG.width, 16);
  // Dirt path with scrolling tufts and pebbles.
  ctx.fillStyle = DIRT;
  ctx.fillRect(0, y + 16, CONFIG.width, CONFIG.height - y - 16);
  ctx.fillStyle = DIRT_DARK;
  for (let i = 0; i < 26; i++) {
    const wx = Math.floor(cameraX / 60 + i) * 60;
    const sx = wx - cameraX;
    if (sx < -30 || sx > CONFIG.width + 30) continue;
    ellipse(ctx, sx + ((i * 37) % 40), y + 40 + ((i * 53) % 90), 10, 4);
    ctx.fill();
  }
  void time;
}

// The turkey. runPhase drives the leg cycle; sliding squashes the body;
// invulnerable flashes the bird while it recovers from a stumble.
function drawTurkey(ctx, x, y, w, h, runPhase, sliding, invulnerable, time) {
  if (invulnerable && Math.floor(time * 12) % 2 === 0) return; // blink
  ctx.save();
  ctx.translate(x, y);
  const legSwing = Math.sin(runPhase) * 14;
  const legSwing2 = Math.sin(runPhase + Math.PI) * 14;
  // Tail feathers: a fan of five.
  const tailColors = ['#8a5a2b', '#a06a32', '#c07f3d', '#a06a32', '#8a5a2b'];
  for (let i = 0; i < 5; i++) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(-w * 0.32, -h * 0.28);
    ctx.rotate(angle);
    ctx.fillStyle = tailColors[i];
    ellipse(ctx, 0, -26, 10, 30);
    ctx.fill();
    ctx.strokeStyle = '#5e3d1c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, -48);
    ctx.stroke();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e08a1e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, h * 0.42);
  ctx.lineTo(-6 + legSwing, h * 0.5);
  ctx.moveTo(10, h * 0.42);
  ctx.lineTo(10 + legSwing2, h * 0.5);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#7a4a22';
  ellipse(ctx, 0, 0, w * 0.5, h * (sliding ? 0.34 : 0.46));
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#5e3a1a';
  ellipse(ctx, -4, -2, w * 0.26, h * 0.2);
  ctx.fill();
  // Neck and head.
  const headX = w * 0.36;
  const headY = sliding ? -h * 0.28 : -h * 0.52;
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(headX - 8, headY, 16, h * 0.3);
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, headX + 6, headY - 4, 20, 17);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f59a1b';
  ctx.beginPath();
  ctx.moveTo(headX + 22, headY - 8);
  ctx.lineTo(headX + 40, headY - 1);
  ctx.lineTo(headX + 22, headY + 4);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d23b2e';
  ellipse(ctx, headX + 20, headY + 12, 5, 9);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#fff';
  ellipse(ctx, headX + 10, headY - 10, 6, 6);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, headX + 12, headY - 10, 3, 3);
  ctx.fill();
  ctx.restore();
}

// The farmer, chasing from the left with a butterfly net.
function drawFarmer(ctx, x, groundY, runPhase, time) {
  ctx.save();
  ctx.translate(x, groundY);
  const swing = Math.sin(runPhase * 1.15) * 12;
  // Legs (running).
  ctx.strokeStyle = '#3d4a6b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52); ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(6, -52); ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = '#4a6fa5';
  roundRect(ctx, -16, -108, 34, 58, 8);
  ctx.fill();
  // Shirt.
  ctx.fillStyle = '#c94f3d';
  ctx.fillRect(-16, -132, 34, 28);
  // Head with straw hat.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, 2, -146, 15, 15);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ellipse(ctx, 2, -156, 26, 7);
  ctx.fill();
  ellipse(ctx, 2, -160, 13, 8);
  ctx.fill();
  // Moustache.
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-8, -140, 20, 4);
  // Arm + net, reaching forward.
  ctx.strokeStyle = '#c94f3d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(12, -122);
  ctx.lineTo(44, -108);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(44, -108);
  ctx.lineTo(74, -96);
  ctx.stroke();
  ctx.strokeStyle = '#dfe8ee';
  ctx.lineWidth = 3;
  ellipse(ctx, 88, -90, 20, 16);
  ctx.stroke();
  ctx.restore();
  void time;
}

function drawObstacle(ctx, o, time) {
  const { kind, x, y, w, h } = o;
  if (kind === 'fence') {
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(x, y + 6, 8, h - 6);
    ctx.fillRect(x + w - 8, y + 6, 8, h - 6);
    ctx.fillRect(x, y + 10, w, 9);
    ctx.fillRect(x, y + 34, w, 9);
    ctx.fillStyle = '#a67c4e';
    ctx.fillRect(x, y, w, 8);
  } else if (kind === 'hay') {
    ctx.fillStyle = '#d9a83c';
    ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2);
    ctx.fill();
    ctx.strokeStyle = '#a87c22';
    ctx.lineWidth = 3;
    ellipse(ctx, x + w / 2, y + h / 2, w / 2 - 8, h / 2 - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, y + h / 2);
    ctx.lineTo(x + w - 8, y + h / 2);
    ctx.stroke();
  } else if (kind === 'oven') {
    // The farmhouse oven: black iron box, glowing door, chimney.
    ctx.fillStyle = '#2b2b2e';
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.fillStyle = '#44444a';
    ctx.fillRect(x + 10, y - 26, 26, 26);
    ctx.fillStyle = '#ff7a1a';
    ellipse(ctx, x + w / 2, y + h - 26, 26, 20);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ellipse(ctx, x + w / 2, y + h - 26, 14, 11);
    ctx.fill();
    ctx.fillStyle = '#1a1a1e';
    ctx.fillRect(x + 12, y + 12, w - 24, 10);
    ctx.fillStyle = '#888';
    ellipse(ctx, x + w - 22, y + 16, 6, 6);
    ctx.fill();
    // Heat shimmer lines.
    ctx.strokeStyle = 'rgba(255, 122, 26, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 20, y - 34);
    ctx.lineTo(x + 26, y - 52);
    ctx.moveTo(x + w - 24, y - 34);
    ctx.lineTo(x + w - 18, y - 50);
    ctx.stroke();
  } else if (kind === 'knife') {
    // A carving knife swinging from a branch line.
    const swing = Math.sin(time * 2.4 + (o.phase || 0)) * 0.35;
    ctx.save();
    ctx.translate(x + w / 2, y - 6);
    ctx.rotate(swing);
    ctx.strokeStyle = '#6b4a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(0, 0);
    ctx.stroke();
    // Blade.
    ctx.fillStyle = '#dfe6ec';
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.lineTo(7, 0);
    ctx.lineTo(4, 62);
    ctx.lineTo(0, 74);
    ctx.lineTo(-4, 62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9aa5ad';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, 66);
    ctx.stroke();
    // Handle.
    ctx.fillStyle = '#5a3a1a';
    roundRect(ctx, -8, -22, 16, 24, 4);
    ctx.fill();
    ctx.restore();
  } else if (kind === 'branch') {
    ctx.fillStyle = '#6b4a2b';
    ctx.fillRect(x, y, w, 12);
    ctx.fillStyle = '#4a7a2e';
    for (let i = 0; i < 5; i++) {
      ellipse(ctx, x + 12 + i * 22, y + 6, 14, 9);
      ctx.fill();
    }
    ctx.fillStyle = '#c94f3d';
    ellipse(ctx, x + 30, y - 4, 7, 7);
    ellipse(ctx, x + 84, y - 2, 7, 7);
    ctx.fill();
  }
}

function drawPickup(ctx, p, time) {
  if (p.kind === 'corn') {
    const bob = Math.sin(time * 3 + p.x * 0.02) * 3;
    ctx.save();
    ctx.translate(p.x + p.w / 2, p.y + p.h / 2 + bob);
    ctx.rotate(-0.4);
    ctx.fillStyle = '#f7c948';
    ellipse(ctx, 0, 0, 11, 15);
    ctx.fill();
    ctx.strokeStyle = '#c98f1b';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 6, -12);
      ctx.lineTo(i * 6, 12);
      ctx.stroke();
    }
    ctx.fillStyle = '#5a9a3a';
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(0, 24);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // Golden feather, slowly spinning.
    const spin = Math.sin(time * 2 + p.x * 0.01) * 0.3;
    ctx.save();
    ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
    ctx.rotate(spin);
    ctx.fillStyle = '#ffd94d';
    ellipse(ctx, 0, 0, 8, 16);
    ctx.fill();
    ctx.strokeStyle = '#c98f1b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.restore();
  }
}

function drawWoods(ctx, screenX) {
  // The safe woods at the end of the run: dense green pines.
  ctx.fillStyle = '#1f4d24';
  for (let i = 0; i < 10; i++) {
    const x = screenX + i * 130;
    if (x < -160 || x > CONFIG.width + 160) continue;
    for (let j = 0; j < 3; j++) {
      const w = (120 - j * 28);
      const top = CONFIG.groundY - 180 - j * 70;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, top + 80);
      ctx.lineTo(x, top);
      ctx.lineTo(x + w / 2, top + 80);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawHud(ctx, game) {
  const { score, distance, corn, lives, speed } = game;
  ctx.fillStyle = 'rgba(20, 30, 20, 0.55)';
  roundRect(ctx, 18, 16, 330, 92, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(score)}`, 34, 50);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`DIST ${Math.floor(distance)} m / ${CONFIG.escapeDistance} m`, 34, 80);
  ctx.fillText(`CORN ${corn}`, 34, 104);
  // Hearts for lives.
  for (let i = 0; i < CONFIG.startLives; i++) {
    const hx = 250 + i * 30;
    const hy = 34;
    ctx.fillStyle = i < lives ? '#ff5a5a' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 6);
    ctx.bezierCurveTo(hx - 10, hy - 4, hx - 2, hy - 12, hx, hy - 4);
    ctx.bezierCurveTo(hx + 2, hy - 12, hx + 10, hy - 4, hx, hy + 6);
    ctx.fill();
  }
  // Speed level bar (top right).
  const level = Math.min(1, (speed - CONFIG.startSpeed) / (CONFIG.maxSpeed - CONFIG.startSpeed));
  ctx.fillStyle = 'rgba(20, 30, 20, 0.55)';
  roundRect(ctx, CONFIG.width - 268, 16, 250, 46, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('SPEED', CONFIG.width - 252, 46);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(CONFIG.width - 190, 32, 150 * level, 12);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(CONFIG.width - 190, 32, 150, 12);
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.45)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.fillText('TURKEY RUN', CONFIG.width / 2, 240);
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('Escape Thanksgiving!', CONFIG.width / 2, 300);
  ctx.fillStyle = '#fff';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('The farmer is coming for dinner. Run 1000 m to the woods.', CONFIG.width / 2, 380);
  ctx.fillText('SPACE / CLICK — jump      DOWN / SWIPE — slide', CONFIG.width / 2, 430);
  ctx.fillText('Grab corn for points. Dodge fences, hay bales, the oven and the knife.', CONFIG.width / 2, 470);
  const blink = Math.floor(game.time * 2) % 2 === 0;
  if (blink) {
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillStyle = '#ffd94d';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN', CONFIG.width / 2, 560);
  }
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('A free game by an AI agent, built for make.fun', CONFIG.width / 2, 640);
}

function drawEnd(ctx, game) {
  ctx.fillStyle = game.won ? 'rgba(20, 60, 25, 0.55)' : 'rgba(60, 15, 10, 0.55)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText(game.won ? 'ESCAPED!' : 'CAUGHT!', CONFIG.width / 2, 280);
  ctx.font = '30px system-ui, sans-serif';
  ctx.fillText(
    game.won
      ? 'Giblet made it to the woods. Thanksgiving is cancelled!'
      : 'The farmer got his turkey. Better luck next run!',
    CONFIG.width / 2, 350,
  );
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffd94d';
  const finalScore = Math.floor(game.score);
  ctx.fillText(`SCORE ${finalScore}   •   ${Math.floor(game.distance)} m   •   ${game.corn} CORN`, CONFIG.width / 2, 430);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  const best = Math.max(finalScore, Math.floor(game.best || 0));
  ctx.fillText(`BEST ${best}`, CONFIG.width / 2, 480);
  const blink = Math.floor(game.time * 2) % 2 === 0;
  if (blink) {
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN AGAIN', CONFIG.width / 2, 560);
  }
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 30, 20, 0.55)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.fillText('PAUSED', CONFIG.width / 2, 380);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Press P to keep running', CONFIG.width / 2, 430);
}

// The one entry point the loop calls. `game` carries the whole state.
export function drawGame(ctx, game) {
  const cameraX = game.cameraX;
  drawSky(ctx, game.time);
  for (const cloud of game.world.clouds) {
    drawCloud(ctx, cloud.x - cameraX * 0.3, cloud.y, cloud.scale);
  }
  drawHills(ctx, cameraX);
  drawBarn(ctx, game.world.barnX - cameraX);
  drawWoods(ctx, game.world.woodsX - cameraX);
  for (const tree of game.world.trees) {
    drawTree(ctx, tree.x - cameraX * 0.85, tree.kind, tree.scale);
  }
  drawGround(ctx, cameraX, game.time);
  for (const o of game.world.obstacles) {
    drawObstacle(ctx, { ...o, x: o.x - cameraX, y: o.y }, game.time);
  }
  for (const p of game.world.pickups) {
    drawPickup(ctx, { ...p, x: p.x - cameraX, y: p.y }, game.time);
  }
  // The farmer trails the turkey from the left.
  const farmerX = CONFIG.turkeyX - game.farmerGap;
  drawFarmer(ctx, farmerX, CONFIG.groundY, game.runPhase, game.time);
  // The turkey.
  const turkeyBox = game.turkeyBox;
  drawTurkey(
    ctx,
    turkeyBox.x + turkeyBox.w / 2 - cameraX * 0 + 0,
    turkeyBox.y + turkeyBox.h / 2,
    turkeyBox.w,
    turkeyBox.h,
    game.runPhase,
    game.sliding,
    game.invulnerable > 0,
    game.time,
  );
  drawHud(ctx, game);
  if (game.state === 'title') drawTitle(ctx, game);
  else if (game.state === 'over') drawEnd(ctx, game);
  else if (game.state === 'paused') drawPaused(ctx);
}
