// Level: painted tile map, collision, raycasts, navigation and kit-piece rendering.
import * as THREE from 'three';
import { G, TILE } from './state.js';
import { Assets } from './assets.js';

// ---------------------------------------------------------------- map painting
export const W = 26, H = 58;
const M = Array.from({ length: H }, () => Array(W).fill(' '));
const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) M[y][x] = c; };
const room = (x0, y0, x1, y1, f = '.') => { rect(x0, y0, x1, y1, '#'); rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, f); };
const set = (x, y, c) => { M[y][x] = c; };

// Legend: '#' wall, ' ' void, '.' floor 0 m, 'o' floor 2 m, n/s/e/w stairs 0->2 (ascending that way)
// Entities sit on floor: P start, B beacon, V beacon that appears after the warden, C/K chests, i item, ? note,
// r rifleman, c cutter, b bulwark, t turret, m gun mech, l blade mech, G warden, X colossus,
// d auto door, D shortcut door, Y door locked until warden dies, F fog gate, R pillar, x crates.
// Crown Furnace (boss)
room(5, 0, 20, 11, 'o');
set(8, 3, 'R'); set(17, 3, 'R'); set(8, 8, 'R'); set(17, 8, 'R'); set(12, 4, 'X'); set(12, 11, 'F');
// Crown Approach
room(10, 11, 15, 14, 'o'); set(12, 11, 'F'); set(14, 13, 'B'); set(11, 13, '?');
// Alcove west of the cloister (Laser Lance)
room(0, 16, 2, 20, 'o');
// Reactor Cloister
room(2, 14, 17, 24, '.');
rect(3, 15, 16, 15, 'o'); rect(3, 15, 3, 21, 'o'); rect(16, 15, 16, 21, 'o');
set(7, 16, 'n'); set(12, 16, 'n'); set(12, 14, 'o');
set(2, 18, 'o'); set(1, 18, 'K');
set(9, 20, 'R');
set(9, 22, 'l'); set(5, 15, 't'); set(14, 15, 't'); set(3, 18, 'r'); set(16, 18, 'r'); set(12, 21, 'c'); set(6, 19, 'b'); set(16, 15, 'i');
set(10, 23, '?');
// Corridor court -> cloister
room(9, 24, 11, 27, '.'); set(10, 24, '.'); set(10, 27, 'Y');
// Warden's Court
room(5, 27, 16, 35, '.'); set(10, 27, 'Y');
set(7, 29, 'R'); set(14, 29, 'R'); set(7, 33, 'R'); set(14, 33, 'R');
set(10, 30, 'G'); set(10, 33, 'V');
// Antechamber
room(16, 28, 22, 33, '.'); set(16, 30, 'F'); set(22, 30, '.'); set(19, 31, '?'); set(20, 29, 'i');
// Shortcut corridor antechamber -> hall catwalk
room(17, 33, 19, 36, '.'); set(18, 33, '.'); set(18, 34, 's'); set(18, 35, 'o'); set(18, 36, 'D');
// Cargo Hall
room(4, 36, 19, 46, '.'); set(18, 36, 'D');
rect(5, 37, 18, 37, 'o'); rect(5, 37, 5, 45, 'o');
set(6, 44, 'w'); set(17, 38, 'n');
set(15, 37, 'C'); set(11, 37, 't'); set(5, 40, 'r'); set(13, 41, 'r'); set(8, 43, 'r'); set(15, 44, 'c'); set(10, 39, 'b');
set(9, 41, 'x'); set(14, 42, 'x'); set(7, 39, 'x'); set(12, 44, 'x');
set(19, 43, '.'); set(11, 46, 'd'); set(11, 45, '?');
// Abyss Bridge
rect(20, 43, 23, 43, '.'); rect(23, 30, 23, 43, '.'); rect(22, 38, 23, 39, '.'); rect(24, 34, 25, 36, '.');
set(23, 31, 'm'); set(22, 38, 'r'); set(21, 43, 'r'); set(25, 35, 'i'); set(24, 34, 'c'); set(23, 41, '?');
// Gate corridor
room(9, 46, 13, 51, '.'); set(11, 46, 'd'); rect(10, 51, 12, 51, '.');
set(10, 48, 'r'); set(12, 47, 'r'); set(11, 50, '?');
// Landing Pad
rect(8, 52, 14, 56, '.');
set(11, 55, 'P'); set(13, 53, 'B'); set(9, 54, '?'); set(11, 53, '?');

export const MAP = M.map((r) => r.join(''));

export const AREAS = [
  { name: 'Landing Pad', x0: 8, y0: 52, x1: 14, y1: 56, goal: 'Enter the Reliquary' },
  { name: 'Gate Passage', x0: 9, y0: 46, x1: 13, y1: 51, goal: 'Push through the gate' },
  { name: 'Cargo Hall', x0: 4, y0: 36, x1: 19, y1: 46, goal: 'Find the way across the abyss (east)' },
  { name: 'Abyss Bridge', x0: 20, y0: 29, x1: 25, y1: 45, goal: 'Cross the bridge' },
  { name: "Warden's Antechamber", x0: 16, y0: 28, x1: 22, y1: 36, goal: 'Defeat the Gatewarden' },
  { name: "Warden's Court", x0: 5, y0: 27, x1: 15, y1: 35, goal: 'Defeat the Gatewarden' },
  { name: 'Reactor Cloister', x0: 0, y0: 14, x1: 17, y1: 26, goal: 'Climb to the Crown (north)' },
  { name: 'Crown Approach', x0: 10, y0: 11, x1: 15, y1: 13, goal: 'Face what burns above' },
  { name: 'Crown Furnace', x0: 5, y0: 0, x1: 20, y1: 10, goal: 'Destroy the Forge Colossus' },
];

// Per-entity data keyed "x,y"
export const NOTES = {
  '9,54': 'WASD move · Mouse look · SHIFT tap to dodge, hold to sprint · SPACE jump',
  '11,53': 'LMB fire · RMB guard — TAP RMB the instant a RED bolt hits to DEFLECT it back',
  '11,50': 'Red = deflect it. Purple = dodge it. Orange ⚠ = perilous: jump sweeps, dodge thrusts',
  '11,45': 'Fill an enemy\'s POSTURE bar (deflects, heavy hits) — then press F for a DEATHBLOW',
  '23,41': 'Purple orbs cannot be deflected. Dodge through them — a last-instant dodge slows time',
  '19,31': 'Beyond the fog waits the Gatewarden. E at a beacon to rest: heals, refills stims, revives foes',
  '10,23': 'Focus pips fill from deflects and perfect dodges — Q unleashes them as an Overdrive beam',
  '11,13': 'The Colossus\'s chest core takes double damage. Deflected bolts seek it out',
};
export const CHESTS = { '15,37': { item: 'spread' }, '1,18': { item: 'lance' } };
export const ITEMS = { '25,35': { item: 'grenades' }, '16,15': { item: 'stimcell' }, '20,29': { item: 'stimcell' } };
export const BEACON_NAMES = { '13,53': 'Landing Beacon', '10,33': "Warden's Rest", '14,13': 'Crown Beacon' };

// ---------------------------------------------------------------- tile queries
const FLOOR_CH = '.oPBVCKi?rcbtmlGXdDYFRxnsew';
const ENTITY_CH = 'PBVCKi?rcbtmlGXdDYFRx';
export const HEIGHTS = []; // numeric floor height or null (wall) or -Infinity (void)
const STAIR = {};          // "x,y" -> {dx,dy,low}

function baseH(c) { return c === 'o' ? 2 : 0; }
function computeHeights() {
  for (let y = 0; y < H; y++) { HEIGHTS[y] = []; for (let x = 0; x < W; x++) {
    const c = M[y][x];
    HEIGHTS[y][x] = c === '#' ? null : c === ' ' ? -Infinity : baseH(c);
  } }
  // entity cells take the most common height among their floor neighbours
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = M[y][x]; if (!ENTITY_CH.includes(c)) continue;
    const cnt = {};
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = M[y + dy]?.[x + dx]; if (!n || n === '#' || n === ' ' || ENTITY_CH.includes(n) || 'nsew'.includes(n)) continue;
      const h = baseH(n); cnt[h] = (cnt[h] || 0) + 1;
    }
    let best = 0, bc = -1; for (const h in cnt) if (cnt[h] > bc) { bc = cnt[h]; best = +h; }
    HEIGHTS[y][x] = best;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = M[y][x]; if (!'nsew'.includes(c)) continue;
    const d = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[c];
    STAIR[x + ',' + y] = { dx: d[0], dy: d[1], low: HEIGHTS[y - d[1]][x - d[0]] ?? 0 };
    HEIGHTS[y][x] = STAIR[x + ',' + y].low + 1; // mid value for nav/bounds
  }
}
computeHeights();

export const tileAt = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? ' ' : M[j][i]);
export const cellOf = (x, z) => [Math.floor(x / TILE + 0.5), Math.floor(z / TILE + 0.5)];
export const cellCenter = (i, j) => [i * TILE, j * TILE];

// Dynamic colliders: closed doors / fog gates / rails / crates / pillars.
export const Colliders = []; // {minx,maxx,minz,maxz,top,active:true, bullet:true}

export function heightAt(x, z) {
  const [i, j] = cellOf(x, z);
  if (i < 0 || j < 0 || i >= W || j >= H) return -Infinity;
  const h = HEIGHTS[j][i];
  if (h === null) return Infinity;
  const st = STAIR[i + ',' + j];
  if (st) {
    const lx = x - i * TILE, lz = z - j * TILE; // -2..2
    const t = ((st.dx ? lx * st.dx : lz * st.dy) + TILE / 2) / TILE; // 0 at low edge
    return st.low + Math.min(1, Math.max(0, t)) * 2;
  }
  return h;
}

// Ground height under a circle (max over a few samples so edges don't drop you early).
export function groundAt(x, z, r = 0.25) {
  let h = heightAt(x, z);
  if (h === -Infinity) {
    const s = [[r, 0], [-r, 0], [0, r], [0, -r]];
    for (const [a, b] of s) { const q = heightAt(x + a, z + b); if (q !== Infinity && q > h) h = q; }
  }
  return h;
}

// Push a circle out of walls, cliffs and colliders. Mutates pos.
export function resolveCircle(pos, r, stepUp = 0.6) {
  for (let iter = 0; iter < 3; iter++) {
    let moved = false;
    const [ci, cj] = cellOf(pos.x, pos.z);
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
      let solid = false;
      if (i < 0 || j < 0 || i >= W || j >= H) solid = false;
      else {
        const h = HEIGHTS[j][i];
        if (h === null) solid = true;
        else if (!STAIR[i + ',' + j] && h !== -Infinity && h > pos.y + stepUp) solid = true;
        else if (STAIR[i + ',' + j]) {
          // stairs are entered only from their low or high edge; sides act as walls
          const st = STAIR[i + ',' + j];
          const here = heightAt(Math.min(Math.max(pos.x, i * TILE - 1.99), i * TILE + 1.99), Math.min(Math.max(pos.z, j * TILE - 1.99), j * TILE + 1.99));
          if (here > pos.y + stepUp) solid = true;
        }
      }
      if (!solid) continue;
      const minx = i * TILE - TILE / 2, maxx = minx + TILE, minz = j * TILE - TILE / 2, maxz = minz + TILE;
      if (pushOut(pos, r, minx, maxx, minz, maxz)) moved = true;
    }
    for (const c of Colliders) {
      if (!c.active || c.top < pos.y + 0.3) continue;
      if (pos.x < c.minx - r - 1 || pos.x > c.maxx + r + 1 || pos.z < c.minz - r - 1 || pos.z > c.maxz + r + 1) continue;
      if (pushOut(pos, r, c.minx, c.maxx, c.minz, c.maxz)) moved = true;
    }
    if (!moved) break;
  }
}
function pushOut(pos, r, minx, maxx, minz, maxz) {
  const cx = Math.max(minx, Math.min(pos.x, maxx)), cz = Math.max(minz, Math.min(pos.z, maxz));
  let dx = pos.x - cx, dz = pos.z - cz; const d2 = dx * dx + dz * dz;
  if (d2 >= r * r) return false;
  if (d2 < 1e-8) { // center inside rect: push along smallest axis
    const l = pos.x - minx, rr = maxx - pos.x, t = pos.z - minz, b = maxz - pos.z; const m = Math.min(l, rr, t, b);
    if (m === l) pos.x = minx - r; else if (m === rr) pos.x = maxx + r; else if (m === t) pos.z = minz - r; else pos.z = maxz + r;
    return true;
  }
  const d = Math.sqrt(d2), k = (r - d) / d; pos.x += dx * k; pos.z += dz * k; return true;
}

// Point solidity for bullets/LOS/camera.
export function solidPoint(x, y, z) {
  const h = heightAt(x, z);
  if (h === Infinity) return y < 30;
  if (y < h - 0.02) return true;
  for (const c of Colliders) if (c.active && c.bullet !== false && x > c.minx && x < c.maxx && z > c.minz && z < c.maxz && y < c.top && y > (c.bottom ?? -99)) return true;
  return false;
}
const _v = new THREE.Vector3();
// March from a to b; returns fraction t of first hit or -1.
export function raycast(a, b, step = 0.25) {
  const len = a.distanceTo(b); const n = Math.max(1, Math.ceil(len / step));
  for (let k = 1; k <= n; k++) {
    const t = k / n; _v.lerpVectors(a, b, t);
    if (solidPoint(_v.x, _v.y, _v.z)) return (k - 1) / n;
  }
  return -1;
}
export const los = (a, b) => raycast(a, b, 0.4) < 0;

// ---------------------------------------------------------------- navigation (BFS flow field)
let navDist = null, navKey = '';
function edgeH(i, j, dx, dy) { return heightAt(i * TILE + dx * 1.9, j * TILE + dy * 1.9); }
export function passable(i, j, dx, dy) {
  const a = HEIGHTS[j]?.[i], b = HEIGHTS[j + dy]?.[i + dx];
  if (a == null || b == null || a === -Infinity || b === -Infinity) return false;
  const ha = edgeH(i, j, dx, dy), hb = edgeH(i + dx, j + dy, -dx, -dy);
  if (Math.abs(ha - hb) > 0.7) return false;
  if (NavBlock.has((i + dx) + ',' + (j + dy))) return false;
  return true;
}
export const NavBlock = new Set();
export function navField(ti, tj) {
  const key = ti + ',' + tj + ':' + NavBlock.size + ':' + (G.navVersion || 0);
  if (key === navKey) return navDist;
  navKey = key;
  const D = navDist && navDist.length === W * H ? navDist : new Int16Array(W * H);
  D.fill(-1);
  if (ti < 0 || tj < 0 || ti >= W || tj >= H) return (navDist = D);
  const q = [ti + tj * W]; D[q[0]] = 0; let h = 0;
  while (h < q.length) {
    const c = q[h++], i = c % W, j = (c / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + dx, nj = j + dy; if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
      const n = ni + nj * W; if (D[n] >= 0) continue;
      if (!passable(ni, nj, -dx, -dy)) continue; // can move from n to c
      D[n] = D[c] + 1; q.push(n);
    }
  }
  return (navDist = D);
}
// Next waypoint (world xz) from position toward the player using the flow field.
export function navStep(x, z) {
  if (!navDist) return null;
  const [i, j] = cellOf(x, z); const here = navDist[i + j * W];
  if (here < 0) return null;
  let best = null, bd = here;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const ni = i + dx, nj = j + dy; const d = navDist[ni + nj * W];
    if (d >= 0 && d < bd && passable(i, j, dx, dy)) { bd = d; best = [ni, nj]; }
  }
  return best ? [best[0] * TILE, best[1] * TILE] : null;
}

// ---------------------------------------------------------------- entity scan
export function scanEntities() {
  const out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = M[y][x]; if (!ENTITY_CH.includes(c)) continue;
    out.push({ ch: c, i: x, j: y, key: x + ',' + y, x: x * TILE, z: y * TILE, y: HEIGHTS[y][x] });
  }
  return out;
}
export function areaAt(x, z) {
  const [i, j] = cellOf(x, z);
  for (const a of AREAS) if (i >= a.x0 && i <= a.x1 && j >= a.y0 && j <= a.y1) return a;
  return null;
}

// ---------------------------------------------------------------- rendering
class KitBatch {
  constructor() { this.parts = new Map(); }
  add(name, x, y, z, yaw = 0, sx = 1, sy = 1, sz = 1) {
    const parts = Assets.kit[name]; if (!parts) { console.warn('missing kit', name); return; }
    const base = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(sx, sy, sz));
    parts.forEach((p, k) => {
      const key = name + '#' + k;
      if (!this.parts.has(key)) this.parts.set(key, { p, mats: [] });
      this.parts.get(key).mats.push(new THREE.Matrix4().multiplyMatrices(base, p.matrix));
    });
  }
  build(scene, { cast = true } = {}) {
    for (const [, { p, mats }] of this.parts) {
      const im = new THREE.InstancedMesh(p.geometry, p.material, mats.length);
      mats.forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false;
      im.computeBoundingSphere();
      scene.add(im);
    }
  }
}

const THEME = {
  'Landing Pad': { floor: ['Platform_Metal2', 'Platform_Metal2', 'Platform_X'], wall: ['WallAstra_Straight'], top: 'TopCables_Straight' },
  'Gate Passage': { floor: ['Platform_DarkPlates'], wall: ['WallAstra_Straight_Divided', 'WallAstra_Straight'], top: 'TopCables_Straight' },
  'Cargo Hall': { floor: ['Platform_Squares', 'Platform_DarkPlates', 'Platform_Squares'], wall: ['WallAstra_Straight', 'WallAstra_Straight_Window', 'WallBand_Straight', 'WallAstra_Straight_Divided'], top: 'TopCables_Straight', up: 'Platform_Simple2' },
  'Abyss Bridge': { floor: ['Platform_Metal', 'Platform_Window_Wide'], wall: ['WallBand_Straight'], top: 'TopSimple_Straight' },
  "Warden's Antechamber": { floor: ['Platform_CenterPlate'], wall: ['WallWindow_Straight', 'WallBand_Straight'], top: 'TopWindow_Straight', up: 'Platform_Simple2' },
  "Warden's Court": { floor: ['Platform_CenterPlate', 'Platform_3Plates'], wall: ['WallWindow_Straight', 'WallAstra_Straight_Flat_Window', 'WallBand_Straight'], top: 'TopWindow_Straight', tall: true },
  'Reactor Cloister': { floor: ['Platform_3Plates', 'Platform_DarkPlates'], wall: ['WallAstra_Straight', 'WallAstra_Straight_Broken', 'WallWindow_Straight'], top: 'TopPlastic_Straight', up: 'Platform_Simple', tall: true },
  'Crown Approach': { floor: ['Platform_X'], wall: ['WallAstra_Straight_Divided'], top: 'TopAstra_Straight' },
  'Crown Furnace': { floor: ['Platform_Metal', 'Platform_Metal2', 'Platform_CenterPlate'], wall: ['WallAstra_Straight_Broken', 'WallAstra_Straight', 'WallBand_Straight_Broken'], top: 'TopAstra_Straight', tall: true },
};
const DEFAULT_THEME = THEME['Cargo Hall'];
const hash = (i, j) => { let h = (i * 374761393 + j * 668265263) ^ 0x5bf03635; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function buildLevel(scene) {
  const kit = new KitBatch();
  const slabs = [], caps = [];
  const yawFor = { '-1,0': 0, '0,1': Math.PI / 2, '1,0': Math.PI, '0,-1': -Math.PI / 2 };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const h = HEIGHTS[j][i]; if (h === null || h === -Infinity) continue;
    const c = M[j][i]; const x = i * TILE, z = j * TILE;
    const area = areaAt(x, z); const th = (area && THEME[area.name]) || DEFAULT_THEME;
    const st = STAIR[i + ',' + j];
    if (st) {
      // Platform_Stairs_4Wide spans local z 0..4 with its top step at local z=0: anchor at the high edge, facing down-slope
      const yaw = Math.atan2(-st.dx, -st.dy);
      kit.add('Platform_Stairs_4Wide', x + st.dx * 2, st.low, z + st.dy * 2, yaw);
    } else {
      const list = h > 0 && th.up ? [th.up] : th.floor;
      kit.add(list[(hash(i, j) * list.length) | 0], x, h, z, ((hash(j, i) * 4) | 0) * Math.PI / 2);
    }
    slabs.push([x, st ? st.low : h, z]);
    // edges
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const n = tileAt(i + dx, j + dy), nh = HEIGHTS[j + dy]?.[i + dx];
      const yaw = yawFor[dx + ',' + dy];
      const ex = x + dx * 2, ez = z + dy * 2;
      if (n === '#') {
        const baseY = st ? st.low : h;
        const wl = th.wall[(hash(i * 3 + dx, j * 5 + dy) * th.wall.length) | 0];
        kit.add(wl, x, baseY, z, yaw);
        kit.add(th.top, x, baseY, z, yaw);
        if (th.tall) { kit.add('WallBand_Straight', x, baseY + 5, z, yaw); kit.add('TopSimple_Straight', x, baseY + 5, z, yaw); }
      } else if (nh != null && nh !== -Infinity && !STAIR[(i + dx) + ',' + (j + dy)] && !st && nh - h >= 1.5) {
        // cliff face up to neighbour floor
        for (let yy = h; yy < nh - 0.5; yy += 2) kit.add('ShortWall_DarkMetal2_Straight', x, yy, z, yaw);
      } else if (st && nh != null && nh !== -Infinity && !(dx === st.dx && dy === st.dy) && !(dx === -st.dx && dy === -st.dy)) {
        // stair side: fill below upper side with a short wall
        if (nh < st.low + 2) kit.add('ShortWall_Metal2_Straight', x, st.low, z, yaw);
      } else if (n === ' ' && area && (area.name === 'Landing Pad')) {
        kit.add('Prop_Rail_4', ex + (dy ? 2 : 0), h, ez + (dx ? 2 : 0), dx ? 0 : Math.PI / 2);
        Colliders.push({ minx: Math.min(ex, ex) - (dx ? 0.1 : 2), maxx: ex + (dx ? 0.1 : 2), minz: ez - (dy ? 0.1 : 2), maxz: ez + (dy ? 0.1 : 2), top: h + 1, active: true, bullet: false });
      }
    }
  }
  // wall cell caps + corner columns
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (M[j][i] !== '#') continue;
    let maxH = -1, tall = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const nh = HEIGHTS[j + dy]?.[i + dx];
      if (nh != null && nh !== -Infinity) { maxH = Math.max(maxH, nh); const a = areaAt((i + dx) * TILE, (j + dy) * TILE); if (a && THEME[a.name]?.tall) tall = true; }
    }
    if (maxH >= 0) caps.push([i * TILE, maxH + (tall ? 10 : 5), j * TILE]);
  }
  for (let gy = 0; gy <= H; gy++) for (let gx = 0; gx <= W; gx++) {
    const cells = [[gx - 1, gy - 1], [gx, gy - 1], [gx - 1, gy], [gx, gy]];
    const walls = cells.map(([a, b]) => tileAt(a, b) === '#');
    const nw = walls.filter(Boolean).length;
    const floors = cells.filter(([a, b]) => { const hh = HEIGHTS[b]?.[a]; return hh != null && hh !== -Infinity; });
    if (!floors.length) continue;
    const diag = nw === 2 && walls[0] === walls[3];
    if (nw === 1 || nw === 3 || diag) {
      const fh = Math.max(...floors.map(([a, b]) => HEIGHTS[b][a]));
      const tall = floors.some(([a, b]) => THEME[areaAt(a * TILE, b * TILE)?.name]?.tall);
      kit.add('Column_Pipes', gx * TILE - 2, fh, gy * TILE - 2, 0, 1.15, tall ? 2 : 1, 1.15);
      const cx = gx * TILE - 2, cz = gy * TILE - 2;
      Colliders.push({ minx: cx - 0.55, maxx: cx + 0.55, minz: cz - 0.55, maxz: cz + 0.55, top: fh + (tall ? 10 : 5), active: true, column: true });
    }
  }
  kit.build(scene);

  // Slabs under floors (visible over the abyss) and dark caps over wall cells
  const slabGeo = new THREE.BoxGeometry(TILE, 3, TILE);
  const slabMat = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.8, metalness: 0.6 });
  const slabIM = new THREE.InstancedMesh(slabGeo, slabMat, slabs.length);
  const m4 = new THREE.Matrix4();
  slabs.forEach(([x, h, z], k) => { m4.makeTranslation(x, h - 1.52, z); slabIM.setMatrixAt(k, m4); });
  slabIM.receiveShadow = true; scene.add(slabIM);
  const capGeo = new THREE.BoxGeometry(TILE, 1, TILE);
  const capMat = new THREE.MeshStandardMaterial({ color: 0x1b1c21, roughness: 0.7, metalness: 0.5 });
  const capIM = new THREE.InstancedMesh(capGeo, capMat, caps.length);
  caps.forEach(([x, top, z], k) => { m4.compose(new THREE.Vector3(x, top / 2 - 2, z), new THREE.Quaternion(), new THREE.Vector3(1, top + 4, 1)); capIM.setMatrixAt(k, m4); });
  capIM.castShadow = true; capIM.receiveShadow = true; scene.add(capIM);

  tuneKitMaterials();
}

function tuneKitMaterials() {
  const seen = new Set();
  for (const name in Assets.kit) for (const p of Assets.kit[name]) {
    const m = p.material; if (seen.has(m)) continue; seen.add(m);
    if (m.emissiveMap) { m.emissive = new THREE.Color(1.0, 0.42, 0.14); m.emissiveIntensity = 2.6; }
    if (m.name === 'M_Light') { m.color = new THREE.Color(0.2, 0.1, 0.05); m.emissive = new THREE.Color(1, 0.5, 0.22); m.emissiveIntensity = 1.5; }
    if (m.name === 'M_LightFade_Red') { m.emissive = new THREE.Color(1, 0.15, 0.08); m.emissiveIntensity = 2; }
    if (m.name === 'M_Glass') { m.transparent = true; m.opacity = 0.25; m.roughness = 0.05; m.metalness = 0.2; }
    if (m.name === 'MI_Trim_03') { m.color.setRGB(0.32, 0.27, 0.23); m.roughness = 0.55; }
    if (/Floor/i.test(m.name)) { m.metalness = Math.min(m.metalness ?? 1, 0.55); m.roughness = Math.max(m.roughness ?? 0.5, 0.75); m.color.multiplyScalar(0.6); }
    m.envMapIntensity = 0.9;
  }
}

// Debug: print map to console
export function printMap() { console.log(MAP.map((r, j) => String(j).padStart(2) + ' ' + r).join('\n')); }
