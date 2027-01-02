// Shared game state and small math helpers.
import * as THREE from 'three';

export const G = {
  time: 0,          // scaled game time
  realTime: 0,
  dt: 0,
  timeScale: 1,
  hitstop: 0,       // seconds of frozen time left (real time)
  slowmo: 0,        // seconds of slow motion left (real time)
  slowmoScale: 1,
  enemies: [],
  interactables: [],
  flags: {},        // progress flags: warden, colossus, beacons lit, items taken...
  stats: { deaths: 0, deflects: 0, perfect: 0, kills: 0, start: 0 },
  state: 'title',   // title | play | dead | rest | end | paused
  debug: {},
};
window.G = G;

export const TILE = 4;
export const GRAV = 24;

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[(Math.random() * arr.length) | 0];
export function angDiff(a, b) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
export function dampAngle(a, b, k, dt) { return a + angDiff(a, b) * (1 - Math.exp(-k * dt)); }
export function yawTo(dx, dz) { return Math.atan2(dx, dz); } // model faces +Z
export function dist2(a, b) { const dx = a.x - b.x, dz = a.z - b.z; return Math.sqrt(dx * dx + dz * dz); }

export function hitstop(s) { G.hitstop = Math.max(G.hitstop, s); }
export function slowmo(s, scale = 0.3) { G.slowmo = Math.max(G.slowmo, s); G.slowmoScale = Math.min(G.slowmoScale === 1 ? scale : G.slowmoScale, scale); }
