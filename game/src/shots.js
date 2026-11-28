// Turkey Run — screenshot staging. The game reads ?shot=<name>&seed=<n> from
// its URL and, instead of starting at the title screen, renders one staged
// moment. This is how the entry's screenshots are taken: the same code, the
// same farm, frozen at a chosen instant so the pictures are reproducible.
//
//   ?shot=start  — the title screen over the farm at dawn.
//   ?shot=play   — mid-run: the turkey jumps a hay bale, corn arc above it.
//   ?shot=duck   — the turkey slides under the swinging carving knife.
//   ?shot=end    — the caught screen after a run.
//
// Staging only sets state; it never changes the rules, and a normal load
// (no ?shot=) always starts at the title screen.
import { CONFIG } from './config.js';

export function parseShot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') || CONFIG.shotSeed) || CONFIG.shotSeed;
  return { name: shot, seed };
}

// Put a freshly created game into the staged state for one screenshot.
export function applyShot(game, shot) {
  const { name, seed } = shot;
  game.seed = seed;
  if (name === 'start') {
    game.state = 'title';
    game.time = 0.6;
    return;
  }
  // The other shots all run the world forward to a fixed distance first,
  // so the farm, the obstacles and the HUD look lived-in. The turkey runs
  // with no input during the fast-forward, so it may stumble: reset the
  // run's health afterwards so the staged frame is a clean mid-run moment.
  const target = name === 'end' ? 240 : name === 'duck' ? 320 : 180;
  game.state = 'playing';
  game.startRun(seed);
  game.advanceTo(target);
  game.state = 'playing';
  game.lives = CONFIG.startLives;
  game.farmerGap = CONFIG.farmerStartGap;
  game.invulnerable = 0;
  if (name === 'play') {
    // Mid-jump over a hay bale, corn arc overhead.
    game.world.obstacles.push({
      kind: 'hay',
      x: game.cameraX + CONFIG.turkeyX - 48,
      y: CONFIG.groundY - 88,
      w: 96, h: 88,
    });
    game.turkey.vy = -CONFIG.jumpVelocity * 0.4;
    game.turkey.y = CONFIG.groundY - CONFIG.turkeyH - 120;
    game.turkey.onGround = false;
    game.runPhase = 1.2;
  } else if (name === 'duck') {
    // Sliding under the knife: hang it right above the turkey.
    game.world.obstacles.push({
      kind: 'knife',
      x: game.cameraX + CONFIG.turkeyX - 13,
      y: CONFIG.groundY - 168,
      w: 26, h: 92, phase: 0.6,
    });
    game.sliding = true;
    game.slideTimer = CONFIG.slideTime;
    game.turkey.y = CONFIG.groundY - 46;
    game.runPhase = 2.1;
  } else if (name === 'end') {
    // The farmer caught the turkey: game over, caught.
    game.state = 'over';
    game.won = false;
    game.farmerGap = CONFIG.farmerCatchGap + 4;
    game.score = 1240;
    game.corn = 9;
    game.distance = 240;
    game.time = 0.6;
  }
  // Freeze the clock where the "press to run" prompt is visible (it blinks
  // on even seconds of game time) and the knife hangs mid-swing.
  game.time = 0.4;
}
