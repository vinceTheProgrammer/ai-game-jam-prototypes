// Animation rig with lower/upper channels, weighted crossfades and procedural bone helpers.
import * as THREE from 'three';
import { Assets, cloneModel, findBone } from './assets.js';

class Channel {
  constructor(rig, part) { this.rig = rig; this.part = part; this.w = new Map(); this.current = null; this.rate = 8; }
  act(name) { return this.rig.action(name, this.part); }
  play(name, o = {}) {
    const a = this.act(name); if (!a) { console.warn('no clip', name); return null; }
    const fresh = this.current !== name || o.restart;
    if (fresh) {
      if (!this.w.has(a) || o.restart || !a.isRunning()) { a.reset(); a.time = o.startAt || 0; }
      a.setLoop(o.loop === false ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
      a.clampWhenFinished = o.loop === false;
      a.play();
    }
    a.timeScale = o.speed ?? 1;
    this.rate = 1 / Math.max(0.001, o.fade ?? 0.15);
    for (const [k, v] of this.w) v.t = 0;
    const e = this.w.get(a) || { v: this.w.size ? 0 : 1 }; e.t = 1; this.w.set(a, e);
    if (o.instant) { for (const [k, v] of this.w) v.v = v.t; }
    this.current = name; this.blendMode = false;
    return a;
  }
  // Several clips at once with target weights (normalized by the mixer). Used for aim poses.
  blend(weights, fade = 0.12) {
    this.rate = 1 / fade; this.blendMode = true; this.current = null;
    for (const [k, v] of this.w) v.t = 0;
    for (const name in weights) {
      const a = this.act(name); if (!a) continue;
      if (!a.isRunning()) { a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.play(); }
      const e = this.w.get(a) || { v: 0 }; e.t = weights[name]; this.w.set(a, e);
    }
  }
  update(dt) {
    const k = Math.min(1, this.rate * dt);
    for (const [a, e] of this.w) {
      e.v += (e.t - e.v) * (e.t > e.v ? Math.min(1, k * 1.0) : k);
      if (Math.abs(e.t - e.v) < 0.01) e.v = e.t;
      a.setEffectiveWeight(e.v);
      if (e.v <= 0 && e.t <= 0) { a.stop(); this.w.delete(a); }
    }
  }
  time(name) { const a = this.act(name); return a ? a.time : 0; }
}

export class Rig {
  constructor(root, clipSetName, split = true) {
    this.root = root; this.set = clipSetName; this.clips = Assets.clips[clipSetName];
    this.mixer = new THREE.AnimationMixer(root);
    this.split = split; this.cache = {};
    this.L = new Channel(this, split ? 'L' : 'full');
    this.U = split ? new Channel(this, 'U') : null;
    this.bones = {};
    root.traverse((o) => { if (o.isBone) this.bones[o.name] = o; });
  }
  action(name, part) {
    const key = name + '@' + part;
    if (this.cache[key]) return this.cache[key];
    const c = this.clips[name]; if (!c) return null;
    const clip = part === 'full' ? c.full : c[part];
    return (this.cache[key] = this.mixer.clipAction(clip));
  }
  has(name) { return !!this.clips[name]; }
  duration(name) { return this.clips[name]?.duration || 1; }
  // Full-body play on both channels, kept in sync.
  play(name, o = {}) {
    const a = this.L.play(name, o);
    if (this.U) { const b = this.U.play(name, o); if (a && b) b.time = a.time; }
    this.full = name;
    return a;
  }
  playUpper(name, o = {}) { return this.U ? this.U.play(name, o) : this.L.play(name, o); }
  playLower(name, o = {}) { return this.L.play(name, o); }
  // Normalized progress (0..1) of a clip on the lower channel (or upper if specified)
  progress(name, upper = false) { const ch = upper && this.U ? this.U : this.L; const a = this.action(name, ch.part); return a ? a.time / a.getClip().duration : 0; }
  update(dt) { this.L.update(dt); this.U?.update(dt); this.mixer.update(dt); }
}

// ---- procedural bone helpers
const _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _ax = new THREE.Vector3();
export function rotateBoneWorld(bone, axis, angle) {
  if (!bone || !angle) return;
  bone.parent.getWorldQuaternion(_pq);
  _ax.copy(axis).applyQuaternion(_pq.invert()).normalize();
  _q.setFromAxisAngle(_ax, angle);
  bone.quaternion.premultiply(_q);
}
export const UP = new THREE.Vector3(0, 1, 0);

// ---- materials
export function dressMannequin(root, style) {
  const mats = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
    const src = Array.isArray(o.material) ? o.material : [o.material];
    const out = src.map((m) => {
      const joints = /Joint/i.test(m.name);
      const s = joints ? style.joints : style.body;
      const n = new THREE.MeshStandardMaterial({ color: s.color, roughness: s.rough ?? 0.5, metalness: s.metal ?? 0.5, emissive: s.emissive ?? 0x000000, emissiveIntensity: s.ei ?? 1 });
      n.userData.baseEmissive = n.emissive.clone(); n.userData.baseEI = n.emissiveIntensity;
      mats.push(n); return n;
    });
    o.material = Array.isArray(o.material) ? out : out[0];
  });
  return mats;
}
export function dressMech(root) {
  const mats = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
    const m = o.material.clone(); m.roughness = 0.55; m.metalness = 0.45; m.emissive = new THREE.Color(0x000000);
    m.userData.baseEmissive = m.emissive.clone(); m.userData.baseEI = 1;
    o.material = m; mats.push(m);
  });
  return mats;
}
// Brief white/red emissive flash for hit feedback.
export function flashMats(mats, color, amount) {
  for (const m of mats) {
    if (amount > 0) { m.emissive.copy(color); m.emissiveIntensity = amount; }
    else { m.emissive.copy(m.userData.baseEmissive); m.emissiveIntensity = m.userData.baseEI; }
  }
}

export function makeMannequin() {
  const root = cloneModel('mannequin');
  root.traverse((o) => { if (/Icosphere/.test(o.name)) o.visible = false; });
  return root;
}
export { findBone };
