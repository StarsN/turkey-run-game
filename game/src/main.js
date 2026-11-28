// Turkey Run — the game itself: state machine, loop, physics, collisions.
// The turkey auto-runs to the right; the player only jumps and slides. The
// farmer trails behind and closes in on every stumble; three stumbles, or
// the farmer reaching the turkey, ends the run. Reach 1000 m and the turkey
// is free in the woods.
import { CONFIG } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, updateWorld, boxesOverlap } from './world.js';
import { drawGame } from './render.js';
import { parseShot, applyShot } from './shots.js';

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const input = createInput(canvas);
  const audio = createAudio();
  const statusEl = document.getElementById('status');

  const game = {
    state: 'title', // title | playing | paused | over
    won: false,
    time: 0,
    runPhase: 0,
    cameraX: 0,
    distance: 0,
    score: 0,
    corn: 0,
    feathers: 0,
    lives: CONFIG.startLives,
    speed: CONFIG.startSpeed,
    farmerGap: CONFIG.farmerStartGap,
    sliding: false,
    slideTimer: 0,
    invulnerable: 0,
    seed: CONFIG.shotSeed,
    best: 0,
    world: createWorld(CONFIG.shotSeed),
    turkey: { y: CONFIG.groundY - CONFIG.turkeyH, vy: 0, onGround: true },
    turkeyBox: { x: 0, y: 0, w: CONFIG.turkeyW, h: CONFIG.turkeyH },
  };

  function turkeyHeight() {
    return game.sliding ? 46 : CONFIG.turkeyH;
  }

  function syncTurkeyBox() {
    // The hitbox is a little narrower than the drawn bird: a forgiving
    // hitbox keeps the game fair when the turkey clips a fence post.
    const h = turkeyHeight();
    game.turkeyBox = {
      x: CONFIG.turkeyX - 40,
      y: game.turkey.y,
      w: 80,
      h,
    };
  }

  function startRun(seed) {
    game.world = createWorld(seed ?? CONFIG.shotSeed);
    game.state = 'playing';
    game.won = false;
    game.cameraX = 0;
    game.distance = 0;
    game.score = 0;
    game.corn = 0;
    game.feathers = 0;
    game.lives = CONFIG.startLives;
    game.speed = CONFIG.startSpeed;
    game.farmerGap = CONFIG.farmerStartGap;
    game.sliding = false;
    game.slideTimer = 0;
    game.invulnerable = 0;
    game.turkey = { y: CONFIG.groundY - CONFIG.turkeyH, vy: 0, onGround: true };
    game.runPhase = 0;
    syncTurkeyBox();
    updateStatus('Running! Jump the fences, slide under the knife, grab the corn.');
  }
  game.startRun = startRun;

  function updateStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function endRun(won) {
    game.state = 'over';
    game.won = won;
    game.best = Math.max(game.best, Math.floor(game.score));
    try {
      const saved = Number(window.localStorage.getItem('turkey-run-best') || 0);
      game.best = Math.max(game.best, saved);
      window.localStorage.setItem('turkey-run-best', String(game.best));
    } catch {
      // Storage may be unavailable; the in-memory best still shows.
    }
    if (won) {
      audio.escape();
      updateStatus(`Escaped! Final score ${Math.floor(game.score)}.`);
    } else {
      audio.caught();
      updateStatus(`Caught by the farmer. Final score ${Math.floor(game.score)}.`);
    }
  }

  function stumble(obstacle) {
    if (game.invulnerable > 0) return;
    game.lives -= 1;
    game.invulnerable = CONFIG.invulnerableTime;
    game.farmerGap = Math.max(0, game.farmerGap - CONFIG.farmerGainOnHit);
    game.speed = Math.max(CONFIG.startSpeed, game.speed - 60);
    audio.stumble();
    updateStatus(`Stumble! ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left — the farmer is closing in.`);
    if (game.lives <= 0 || game.farmerGap <= CONFIG.farmerCatchGap) {
      endRun(false);
    }
    void obstacle;
  }

  function step(dt) {
    const g = game;
    g.time += dt;
    if (g.state === 'title' || g.state === 'over') {
      // The farm idles behind the screens: clouds drift, the turkey paces.
      g.runPhase += dt * 6;
      updateWorld(g.world, g.cameraX, g.distance, dt);
      return;
    }
    if (g.state !== 'playing') return;

    const intent = input.take();
    if (intent.jump) audio.unlock();

    // Slide: a timed crouch that also shortens the turkey.
    if (intent.slide && g.turkey.onGround) {
      g.sliding = true;
      g.slideTimer = CONFIG.slideTime;
    }
    if (g.slideTimer > 0) {
      g.slideTimer -= dt;
      if (g.slideTimer <= 0) g.sliding = false;
    }

    // Jump: only from the ground, and not while sliding. Every jump is the
    // same full arc: a runner lives or dies on timing, not on how long the
    // key is held, so a quick tap clears a fence just like a held press.
    if (intent.jump && g.turkey.onGround && !g.sliding) {
      g.turkey.vy = -CONFIG.jumpVelocity;
      g.turkey.onGround = false;
      audio.jump();
    }

    // Gravity and landing.
    if (!g.turkey.onGround) {
      g.turkey.vy = Math.min(CONFIG.maxFall, g.turkey.vy + CONFIG.gravity * dt);
      g.turkey.y += g.turkey.vy * dt;
      const floor = CONFIG.groundY - turkeyHeight();
      if (g.turkey.y >= floor) {
        g.turkey.y = floor;
        g.turkey.vy = 0;
        g.turkey.onGround = true;
      }
    } else {
      g.turkey.y = CONFIG.groundY - turkeyHeight();
    }

    // Speed ramps with distance; the score ticks up with every metre.
    g.speed = Math.min(
      CONFIG.maxSpeed,
      CONFIG.startSpeed + g.distance * CONFIG.speedRamp,
    );
    g.cameraX += g.speed * dt;
    g.distance = g.cameraX / 10;
    g.score += (g.speed * dt) / 10;
    g.runPhase += dt * (6 + g.speed / 90);

    // The farmer falls back slowly while the turkey runs clean.
    g.farmerGap = Math.min(
      CONFIG.farmerStartGap,
      g.farmerGap + CONFIG.farmerDriftBack * dt,
    );
    if (g.invulnerable > 0) g.invulnerable -= dt;

    updateWorld(g.world, g.cameraX, g.distance, dt);
    syncTurkeyBox();

    // Collisions with obstacles.
    for (const o of g.world.obstacles) {
      const box = { x: o.x - g.cameraX, y: o.y, w: o.w, h: o.h };
      if (box.x + box.w < 0 || box.x > CONFIG.width) continue;
      if (!boxesOverlap(g.turkeyBox, box)) continue;
      // Cleared it if the turkey's feet are above the obstacle's top.
      const feetAboveTop = g.turkeyBox.y + g.turkeyBox.h <= o.y + 14;
      if (feetAboveTop) continue;
      // Knives and branches are cleared by sliding under them.
      if ((o.kind === 'knife' || o.kind === 'branch') && g.sliding) continue;
      stumble(o);
      if (g.state !== 'playing') return;
    }

    // Pickups.
    for (const p of g.world.pickups) {
      if (p.taken) continue;
      const box = { x: p.x - g.cameraX, y: p.y, w: p.w, h: p.h };
      if (box.x + box.w < 0 || box.x > CONFIG.width) continue;
      if (!boxesOverlap(g.turkeyBox, box)) continue;
      p.taken = true;
      if (p.kind === 'corn') {
        g.corn += 1;
        g.score += CONFIG.cornScore;
        audio.corn();
      } else {
        g.feathers += 1;
        g.score += CONFIG.featherScore;
        audio.feather();
      }
    }

    // The woods at last: 1000 m and the turkey is free.
    if (g.distance >= CONFIG.escapeDistance) {
      endRun(true);
    }
  }

  // Simulate forward without rendering (screenshot staging).
  function advanceTo(targetMetres) {
    const dt = 1 / 60;
    let guard = 0;
    while (game.distance < targetMetres && guard < 60 * 120) {
      step(dt);
      guard++;
      if (game.state !== 'playing') break;
    }
  }
  game.advanceTo = advanceTo;

  // Pause and mute keys, handled here so input.js stays about movement.
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyP') {
      if (game.state === 'playing') {
        game.state = 'paused';
        updateStatus('Paused. Press P to keep running.');
      } else if (game.state === 'paused') {
        game.state = 'playing';
      }
    }
    if (event.code === 'KeyM') audio.setEnabled(!audio.isEnabled());
  });

  // Restore the saved best score.
  try {
    game.best = Number(window.localStorage.getItem('turkey-run-best') || 0) || 0;
  } catch {
    game.best = 0;
  }

  // Test hook: with ?debug the game object is reachable from the page, so an
  // automated play-test can read the state and drive the keys. Inert in
  // normal play; it changes nothing about the game itself.
  if (new URLSearchParams(window.location.search).has('debug')) {
    window.__turkeyGame = game;
  }

  // Screenshot staging (?shot=...) renders one frozen moment instead of the
  // title screen. A normal load always starts at the title screen. A staged
  // shot never advances: the loop only redraws the same frozen frame, so a
  // headless capture sees exactly the staged instant.
  const shot = parseShot();
  const frozen = !!shot;
  if (shot) {
    applyShot(game, shot);
  }
  syncTurkeyBox();

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (frozen) {
      drawGame(ctx, game);
      requestAnimationFrame(frame);
      return;
    }
    if (game.state === 'title' || game.state === 'over') {
      const intent = input.take();
      if (intent.start) {
        audio.unlock();
        startRun(CONFIG.shotSeed);
      }
      step(dt);
    } else if (game.state === 'playing') {
      step(dt);
    } else if (game.state === 'paused') {
      game.time += dt;
      input.take();
    }
    drawGame(ctx, game);
    requestAnimationFrame(frame);
  }

  // The staged screenshot states are rendered once, immediately, so a
  // headless capture sees the finished frame without waiting for the loop.
  if (shot) {
    drawGame(ctx, game);
  }
  requestAnimationFrame(frame);
  return game;
}

// Boot: size the canvas to its fixed internal resolution and start.
const canvas = document.getElementById('game');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;
createGame(canvas);
