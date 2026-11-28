// Turkey Run — tuning constants. All speeds are in world pixels per second,
// all distances in world pixels. The turkey runs to the right; the world
// scrolls left. One "metre" of escape is 10 world pixels.
export const CONFIG = {
  // Canvas (fixed internal resolution; CSS scales it to the window).
  width: 1280,
  height: 800,
  groundY: 660,

  // The turkey.
  turkeyX: 300,          // fixed screen x of the turkey
  turkeyW: 96,
  turkeyH: 84,
  jumpVelocity: 1250,   // px/s upward at jump start
  gravity: 2600,         // px/s^2 pulling the turkey down
  maxFall: 1400,
  slideTime: 0.6,       // seconds a slide lasts

  // The run.
  startSpeed: 320,       // world scroll speed at the start
  maxSpeed: 780,         // world scroll speed at the far end
  speedRamp: 0.55,       // px/s gained per metre of distance
  escapeDistance: 1000,  // metres to the woods: reach it and you are free
  startLives: 3,

  // Obstacles and pickups.
  obstacleGapMin: 480,   // px between obstacle groups, at start speed
  obstacleGapMax: 950,
  cornGapMin: 260,
  cornGapMax: 620,
  cornScore: 100,
  featherScore: 250,
  metreScore: 1,         // points per metre run

  // The farmer. He starts behind the turkey and closes in on every stumble.
  farmerStartGap: 210,   // px behind the turkey at the start
  farmerCatchGap: 26,    // px: closer than this and the turkey is caught
  farmerGainOnHit: 70,   // px the farmer gains when the turkey stumbles
  farmerDriftBack: 14,   // px/s the farmer falls back while the turkey runs clean

  // Mercy window after a hit, during which the turkey cannot be hit again.
  invulnerableTime: 1.2,

  // Screenshot staging (used only with ?shot=...).
  shotSeed: 1,
};
