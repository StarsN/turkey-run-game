// Turkey Run — the world. The turkey runs to the right forever; the world is
// generated ahead of the camera as it scrolls and dropped behind it. Every
// placement comes from a seeded rng, so a fixed seed replays the same farm.
//
// Entities live in world coordinates (x grows to the right). The camera sits
// at distance * 10 pixels; screenX = entity.x - cameraX.
//
// Obstacles:
//   fence  — a low farm fence, jumped over.
//   hay    — a round hay bale, jumped over.
//   oven   — the farmhouse oven, tall and wide, jumped over (appears later).
//   knife  — a carving knife swinging from a branch at head height, slid under.
//   branch — a low branch, slid under.
// Pickups:
//   corn    — a cob worth 100, often in arcs over obstacles.
//   feather — a golden feather worth 250, floating high, needs a good jump.
import { CONFIG } from './config.js';
import { mulberry32, pick, range } from './random.js';

const OBSTACLE_TYPES = ['fence', 'hay', 'fence', 'hay', 'branch', 'knife'];

export function createWorld(seed) {
  const rng = mulberry32(seed);
  return {
    rng,
    seed,
    nextSpawnX: 900,       // world x where the next group appears
    nextCornX: 1200,
    obstacles: [],
    pickups: [],
    clouds: [],
    trees: [],
    // The barn stands at the start of the run; the woods wait at the end.
    barnX: 60,
    woodsX: CONFIG.escapeDistance * 10 + 1400,
  };
}

// Distance in metres the turkey has run.
function distanceMetres(cameraX) {
  return cameraX / 10;
}

function spawnObstacleGroup(world, cameraX, distance) {
  const rng = world.rng;
  const x = world.nextSpawnX;
  const kind = distance < 120 ? pick(rng, ['fence', 'hay'])
    : distance < 260 ? pick(rng, OBSTACLE_TYPES)
    : pick(rng, [...OBSTACLE_TYPES, 'oven', 'oven']);
  const groundY = CONFIG.groundY;
  if (kind === 'fence') {
    world.obstacles.push({ kind, x, y: groundY - 64, w: 74, h: 64 });
  } else if (kind === 'hay') {
    world.obstacles.push({ kind, x, y: groundY - 88, w: 96, h: 88 });
  } else if (kind === 'oven') {
    world.obstacles.push({ kind, x, y: groundY - 116, w: 128, h: 116 });
  } else if (kind === 'knife') {
    // Swings from a branch: the blade hangs at head height, slide under it.
    world.obstacles.push({ kind, x, y: groundY - 168, w: 26, h: 92, phase: rng() * Math.PI * 2 });
  } else if (kind === 'branch') {
    world.obstacles.push({ kind, x, y: groundY - 150, w: 120, h: 26 });
  }
  // Sometimes a corn arc floats over the obstacle, rewarding the jump.
  if ((kind === 'fence' || kind === 'hay' || kind === 'oven') && rng() < 0.65) {
    const n = 3 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      world.pickups.push({
        kind: 'corn',
        x: x + 10 + i * 34,
        y: groundY - 190 - Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 60,
        w: 30, h: 30, taken: false,
      });
    }
  }
  // A golden feather floats high now and then, for a well-timed jump.
  if (rng() < 0.22) {
    world.pickups.push({
      kind: 'feather', x: x + 220, y: groundY - 300, w: 34, h: 34, taken: false,
    });
  }
  const gap = range(rng, CONFIG.obstacleGapMin, CONFIG.obstacleGapMax)
    * (1 - Math.min(0.35, distance / 3000));
  world.nextSpawnX = x + Math.max(300, gap);
}

function spawnCornRun(world, cameraX) {
  const rng = world.rng;
  const x = world.nextCornX;
  const n = 4 + Math.floor(rng() * 3);
  const low = rng() < 0.5;
  for (let i = 0; i < n; i++) {
    world.pickups.push({
      kind: 'corn',
      x: x + i * 36,
      y: low ? CONFIG.groundY - 46 : CONFIG.groundY - 180,
      w: 30, h: 30, taken: false,
    });
  }
  world.nextCornX = x + n * 36 + range(rng, CONFIG.cornGapMin, CONFIG.cornGapMax);
}

function spawnScenery(world, cameraX) {
  const rng = world.rng;
  // Clouds drift far ahead of the camera.
  while (world.clouds.length < 9) {
    const lastX = world.clouds.length ? world.clouds[world.clouds.length - 1].x : cameraX;
    world.clouds.push({
      x: lastX + range(rng, 200, 520),
      y: range(rng, 50, 240),
      scale: range(rng, 0.7, 1.6),
      speed: range(rng, 6, 16),
    });
  }
  // Trees and fence posts line the field ahead.
  while (world.trees.length < 14) {
    const lastX = world.trees.length ? world.trees[world.trees.length - 1].x : cameraX;
    world.trees.push({
      x: lastX + range(rng, 160, 420),
      kind: pick(rng, ['oak', 'pine', 'oak', 'post']),
      scale: range(rng, 0.8, 1.4),
    });
  }
}

// Advance the world: spawn ahead of the camera, drop what fell behind.
export function updateWorld(world, cameraX, distance, dt) {
  const ahead = cameraX + CONFIG.width + 600;
  while (world.nextSpawnX < ahead) spawnObstacleGroup(world, cameraX, distance);
  while (world.nextCornX < ahead) spawnCornRun(world, cameraX);
  spawnScenery(world, cameraX);
  const behind = cameraX - 400;
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > behind);
  world.pickups = world.pickups.filter((p) => !p.taken && p.x + p.w > behind);
  world.clouds = world.clouds.filter((c) => c.x > behind);
  world.trees = world.trees.filter((t) => t.x > behind - 200);
  // Clouds drift slowly on their own.
  for (const cloud of world.clouds) cloud.x += cloud.speed * dt;
}

// Axis-aligned overlap test between the turkey box and an entity box.
export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export { distanceMetres };
