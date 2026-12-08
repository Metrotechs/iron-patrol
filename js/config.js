'use strict';
/* IRON PATROL — config.js */
// ---------------- world constants ----------------
const ARENA = 55;              // half-size of playable area
const TANK_R = 1.35;           // collision radius

// ---------------- game state ----------------
const state = {
  mode: 'menu',                // menu | play | over
  paused: false,
  wave: 0,
  score: 0,
  kills: 0,
  spawnQueue: 0,
  spawnTimer: 0,
  waveClearTimer: 0,
  shake: 0,
  time: 0,
  loadout: [],                 // weapon systems unlocked (level-up firepower)
  apTier: 0,                   // endless AP-round tiers past the armory ladder
  dying: 0                     // countdown once the tank is destroyed -> game over
};

const obstacles = [];   // { kind, x, z, hw, hd, h, mesh, block, barrel, alive }
const enemies = [];
const bullets = [];
const pickups = [];
const particles = [];
