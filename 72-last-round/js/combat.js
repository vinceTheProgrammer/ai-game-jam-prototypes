// Projectiles, hazards (rings, beams, blasts) and hit resolution.
import * as THREE from 'three';
import { G, rand, clamp } from './state.js';
import { FX } from './fx.js';
import { Audio } from './audio.js';
import { solidPoint, heightAt } from './level.js';

const COLORS = {
  enemy: new THREE.Color(3.2, 0.35, 0.25),     // red = deflect
  orb: new THREE.Color(1.6, 0.3, 3.2),         // purple = dodge
  player: new THREE.Color(3.2, 1.6, 0.5),
  spread: new THREE.Color(3.0, 1.0, 0.35),
  reflected: new THREE.Color(3.5, 2.8, 0.8),
  rocket: new THREE.Color(3.2, 0.5, 0.2),
};
const MAXB = 600;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1), _v = new THREE.Vector3(), _w = new THREE.Vector3();

export const Combat = {
  list: [], hazards: [],
  init(scene) {
    this.scene = scene;
    const geo = new THREE.SphereGeometry(1, 10, 8);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    this.im = new THREE.InstancedMesh(geo, mat, MAXB); this.im.frustumCulled = false; this.im.count = 0;
    this.im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXB * 3), 3);
    scene.add(this.im);
    // core glow shells for orbs
    const gmat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    this.glow = new THREE.InstancedMesh(geo, gmat, 200); this.glow.frustumCulled = false; this.glow.count = 0;
    this.glow.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(200 * 3), 3);
    scene.add(this.glow);
    this.beams = [];
    this.beamGeo = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true); this.beamGeo.rotateX(Math.PI / 2); this.beamGeo.translate(0, 0, 0.5);
  },
  clear() { this.list.length = 0; for (const h of this.hazards) h.dispose?.(); this.hazards.length = 0; },

  // o: pos, vel, team, kind, dmg, posture, r, owner, life, homing, deflectable
  fire(o) {
    const p = Object.assign({ r: 0.12, life: 3, dmg: 10, posture: 5, kind: 'bolt', team: 'enemy', deflectable: true, age: 0, len: 3.5 }, o);
    p.pos = o.pos.clone(); p.vel = o.vel.clone(); p.prev = p.pos.clone();
    if (p.kind === 'orb') { p.deflectable = false; p.len = 1; }
    if (p.kind === 'grenade') p.len = 1;
    if (p.kind === 'rocket') p.len = 2;
    this.list.push(p); return p;
  },

  update(dt) {
    const P = G.player;
    for (let k = this.list.length - 1; k >= 0; k--) {
      const p = this.list[k];
      p.age += dt; p.life -= dt;
      if (p.life <= 0) { if (p.kind === 'grenade' || p.kind === 'orb') this.detonate(p); this.list.splice(k, 1); continue; }
      // homing
      if (p.homing && p.target && !p.target.dead) {
        const tp = p.target.aimPoint ? p.target.aimPoint(p.weakSeek) : p.target.pos;
        _v.subVectors(tp, p.pos).normalize(); const sp = p.vel.length();
        p.vel.lerp(_v.multiplyScalar(sp), clamp(p.homing * dt, 0, 1)).setLength(sp);
      }
      if (p.kind === 'grenade') p.vel.y -= 22 * dt;
      if (p.kind === 'rocket' && Math.random() < 0.7) FX.puff(p.pos, 1, [0.25, 0.22, 0.2], 0.5, 0.6, 0.3, 0.05);
      if (p.kind === 'orb' && Math.random() < 0.5) FX.embers(p.pos, 1, [0.7, 0.2, 1.0], 0.3, 0.3, 0.18, 0.4);
      p.prev.copy(p.pos);
      const step = p.vel.length() * dt; const n = Math.max(1, Math.ceil(step / 0.3));
      let dead = false;
      for (let s = 0; s < n && !dead; s++) {
        p.pos.addScaledVector(p.vel, dt / n);
        if (solidPoint(p.pos.x, p.pos.y, p.pos.z)) {
          if (p.kind === 'grenade' && p.bounces < 2) { p.bounces = (p.bounces || 0) + 1; p.pos.addScaledVector(p.vel, -dt / n); const h = heightAt(p.pos.x, p.pos.z); if (p.pos.y < h + 0.3) p.vel.y = Math.abs(p.vel.y) * 0.35; else { p.vel.x *= -0.4; p.vel.z *= -0.4; } p.vel.multiplyScalar(0.6); Audio.play('metal', { pos: p.pos, vol: 0.5, rate: 1.6 }); continue; }
          this.impact(p); dead = true; break;
        }
        if (p.team === 'enemy' && P && !P.dead) {
          const dx = p.pos.x - P.pos.x, dz = p.pos.z - P.pos.z, dy = p.pos.y - (P.pos.y + 0.95);
          const rr = p.r + 0.42;
          if (dx * dx + dz * dz < rr * rr && Math.abs(dy) < 0.95 + p.r) {
            const res = P.receiveHit({ dmg: p.dmg, posture: p.posture, deflectable: p.deflectable, kind: p.kind === 'orb' ? 'orb' : 'bolt', source: p.owner, pos: p.pos.clone(), dir: p.vel.clone().normalize() });
            if (res === 'deflect') { this.reflect(p); break; }
            if (res === 'dodge') continue;
            if (p.kind === 'orb' || p.kind === 'rocket') this.detonate(p); else FX.sparks(p.pos, null, 6, [1, 0.3, 0.2], 4);
            dead = true; break;
          }
        } else if (p.team === 'player') {
          for (const e of G.enemies) {
            if (e.dead || !e.active || p.hitSet?.has(e)) continue;
            const hit = e.hitTest(p.pos, p.r);
            if (hit) {
              if (p.kind === 'grenade') { this.detonate(p); dead = true; break; }
              e.takeHit({ dmg: p.dmg, posture: p.posture, weak: hit === 'weak', dir: p.vel.clone().normalize(), pos: p.pos.clone(), kind: p.reflected ? 'reflect' : p.kind, reflected: p.reflected });
              if (p.kind === 'rocketP') this.detonate(p);
              if (p.pierce) { (p.hitSet ||= new Set()).add(e); continue; }
              dead = true; break;
            }
          }
          // player shots can pop enemy rockets
          if (!dead) for (const q of this.list) {
            if (q.team !== 'enemy' || q.kind !== 'rocket') continue;
            if (q.pos.distanceToSquared(p.pos) < 0.7) { this.detonate(q); q.life = 0; dead = true; break; }
          }
        }
      }
      if (dead) this.list.splice(k, 1);
    }
    this.updateHazards(dt);
    this.render();
    for (let k = this.beams.length - 1; k >= 0; k--) {
      const b = this.beams[k]; b.life -= dt; const t = Math.max(0, b.life / b.max);
      b.mesh.material.opacity = t; b.mesh.scale.x = b.mesh.scale.y = b.w * (0.4 + 0.6 * t);
      if (b.life <= 0) { this.scene.remove(b.mesh); b.mesh.material.dispose(); this.beams.splice(k, 1); }
    }
  },

  reflect(p) {
    p.team = 'player'; p.reflected = true; p.dmg *= 2.2; p.posture *= 3; p.life = 3;
    const sp = Math.max(28, p.vel.length() * 1.4);
    const src = p.owner && !p.owner.dead ? p.owner : null;
    if (src) { p.target = src; p.homing = 9; p.weakSeek = true; _v.subVectors(src.aimPoint(true), p.pos).normalize(); p.vel.copy(_v).multiplyScalar(sp); }
    else p.vel.multiplyScalar(-1.3);
  },
  impact(p) {
    if (p.kind === 'orb' || p.kind === 'rocket' || p.kind === 'grenade' || p.kind === 'rocketP') { this.detonate(p); return; }
    const c = p.team === 'enemy' ? [1, 0.3, 0.2] : [1, 0.7, 0.3];
    FX.sparks(p.pos, p.vel.clone().normalize().multiplyScalar(-0.5), 5, c, 5, 0.9, 0.09);
    if (Math.random() < 0.3) FX.sprite(p.pos, { color: 0xffaa66, size: 0.4, life: 0.06 });
  },
  detonate(p) {
    if (p.done) return; p.done = true;
    if (p.kind === 'grenade') {
      FX.explosion(p.pos, 1.5, 0xffa040); Audio.play('boomBig', { pos: p.pos, vol: 1.1 }); Audio.play('boom1', { pos: p.pos, vol: 0.8 });
      // smart-bomb: clear hostile bullets
      for (const q of this.list) if (q.team === 'enemy' && q.pos.distanceTo(p.pos) < 8) { q.life = 0; q.done = true; FX.sparks(q.pos, null, 4, [1, 0.8, 0.4], 3); }
      for (const e of G.enemies) { if (e.dead || !e.active) continue; const d = e.pos.distanceTo(p.pos); if (d < 5.5 + e.radius) e.takeHit({ dmg: 90 * (1 - d / 8), posture: 80, dir: _w.subVectors(e.pos, p.pos).normalize().clone(), pos: e.pos.clone(), kind: 'grenade', breakShield: true }); }
      return;
    }
    if (p.kind === 'orb') {
      FX.explosion(p.pos, 0.8, 0xb050ff); Audio.play('boom2', { pos: p.pos, vol: 0.7, rate: 1.2 });
      const P = G.player; if (P && !P.dead && P.pos.distanceTo(p.pos) < 2.4) P.receiveHit({ dmg: p.dmg * 0.6, posture: 20, deflectable: false, kind: 'blast', source: p.owner, pos: p.pos.clone() });
      return;
    }
    if (p.kind === 'rocket' || p.kind === 'rocketP') {
      FX.explosion(p.pos, 0.6, 0xff6030); Audio.play('boom1', { pos: p.pos, vol: 0.6 });
      const P = G.player; if (p.team === 'enemy' && P && !P.dead && P.pos.distanceTo(p.pos) < 2) P.receiveHit({ dmg: p.dmg * 0.5, posture: 15, deflectable: false, kind: 'blast', source: p.owner, pos: p.pos.clone() });
    }
  },

  render() {
    let n = 0, g = 0;
    for (const p of this.list) {
      if (n >= MAXB) break;
      const sp = p.vel.length() || 1; _v.copy(p.vel).divideScalar(sp);
      _q.setFromUnitVectors(_z, _v);
      const stretch = p.kind === 'orb' || p.kind === 'grenade' ? 1 : Math.min(p.len, 1 + sp * 0.06);
      _s.set(p.r, p.r, p.r * stretch * (p.kind === 'orb' ? 1 : 2.2));
      _w.copy(p.pos).addScaledVector(_v, -p.r * stretch * 0.8);
      _m.compose(_w, _q, _s); this.im.setMatrixAt(n, _m);
      const col = p.reflected ? COLORS.reflected : p.kind === 'orb' ? COLORS.orb : p.kind === 'rocket' ? COLORS.rocket : p.kind === 'grenade' ? _tmpC.setRGB(0.2, 0.2, 0.2) : p.team === 'enemy' ? COLORS.enemy : p.kind === 'spread' ? COLORS.spread : COLORS.player;
      this.im.setColorAt(n, col); n++;
      if (g < 200 && (p.kind === 'orb' || p.team === 'enemy' || p.reflected)) {
        const gs = p.kind === 'orb' ? p.r * 2.0 : p.r * 1.9;
        _m.compose(p.pos, _q, _s.set(gs, gs, gs * (p.kind === 'orb' ? 1 : 1.6))); this.glow.setMatrixAt(g, _m);
        this.glow.setColorAt(g, p.kind === 'orb' ? COLORS.orb : p.reflected ? COLORS.reflected : COLORS.enemy); g++;
      }
    }
    this.im.count = n; this.im.instanceMatrix.needsUpdate = true; if (this.im.instanceColor) this.im.instanceColor.needsUpdate = true;
    this.glow.count = g; this.glow.instanceMatrix.needsUpdate = true; if (this.glow.instanceColor) this.glow.instanceColor.needsUpdate = true;
  },

  // Visual beam (laser lance, overdrive, boss laser)
  beam(from, to, color = 0xffaa44, width = 0.15, life = 0.2) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    mat.color.multiplyScalar(3);
    const m = new THREE.Mesh(this.beamGeo, mat); m.position.copy(from); m.lookAt(to);
    const len = from.distanceTo(to); m.scale.set(width, width, len); m.frustumCulled = false; this.scene.add(m);
    const b = { mesh: m, life, max: life, w: width }; this.beams.push(b); return b;
  },

  // Player hitscan along a ray; pierce hits all enemies along line within width.
  rayHit(from, dir, range, width, onHit, pierce = true) {
    let end = range;
    // level
    for (let d = 0.5; d < range; d += 0.3) { _v.copy(from).addScaledVector(dir, d); if (solidPoint(_v.x, _v.y, _v.z)) { end = d; break; } }
    const hits = [];
    for (const e of G.enemies) {
      if (e.dead || !e.active) continue;
      const r = e.rayTest(from, dir, end, width);
      if (r) hits.push([r.t, e, r.weak]);
    }
    hits.sort((a, b) => a[0] - b[0]);
    for (const [t, e, weak] of hits) { onHit(e, weak, t); if (!pierce) { end = t; break; } }
    return end;
  },

  // ---- hazards
  addHazard(h) { this.hazards.push(h); return h; },
  // Expanding shockwave ring along the floor. Jump to avoid.
  shockRing(center, { speed = 12, maxR = 14, dmg = 25, posture = 30, color = 0xff7a2a, width = 0.9, owner } = {}) {
    const fx = FX.ring(center, { color, r0: 0.5, r1: maxR, life: maxR / speed, width });
    fx.ease = false;
    return this.addHazard({ type: 'ring', center: center.clone(), r: 0.5, speed, maxR, dmg, posture, width, hit: false, owner, floorY: center.y });
  },
  // Delayed circular blast (telegraphed by a disc)
  blast(center, { delay = 0.8, radius = 2.5, dmg = 35, posture = 40, color = 0xff3020, owner, deflectable = false, onBoom } = {}) {
    const tele = FX.ring(center, { color, r0: radius, r1: radius, life: delay, disc: true, opacity: 0.35 });
    const ring = FX.ring(center, { color, r0: radius, r1: radius * 0.98, life: delay, opacity: 0.9 });
    return this.addHazard({ type: 'blast', center: center.clone(), delay, radius, dmg, posture, owner, deflectable, onBoom });
  },
  // Sweeping laser: origin, start angle, end angle, duration, height above floor
  sweepBeam(owner, { a0, a1, dur = 1.6, len = 30, height = 1.0, dmg = 30, color = 0xff4030, width = 0.35 } = {}) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    mat.color.multiplyScalar(4);
    const m = new THREE.Mesh(this.beamGeo, mat); m.frustumCulled = false; this.scene.add(m);
    return this.addHazard({ type: 'sweep', owner, a0, a1, t: 0, dur, len, height, dmg, width, mesh: m, hit: false, dispose() { G.scene.remove(m); mat.dispose(); } });
  },
  updateHazards(dt) {
    const P = G.player;
    for (let k = this.hazards.length - 1; k >= 0; k--) {
      const h = this.hazards[k]; let done = false;
      if (h.type === 'ring') {
        h.r += h.speed * dt;
        if (P && !P.dead && !h.hit) {
          const d = Math.hypot(P.pos.x - h.center.x, P.pos.z - h.center.z);
          const feet = P.pos.y - h.floorY;
          if (Math.abs(d - h.r) < h.width * 0.6 + 0.3 && feet < 0.55) {
            const res = P.receiveHit({ dmg: h.dmg, posture: h.posture, deflectable: false, kind: 'ring', source: h.owner, pos: P.pos.clone() });
            if (res !== 'dodge') h.hit = true;
          }
        }
        if (h.r >= h.maxR) done = true;
      } else if (h.type === 'blast') {
        h.delay -= dt;
        if (h.delay <= 0) {
          FX.explosion(_v.copy(h.center).setY(h.center.y + 0.6), h.radius / 2.5, 0xff5020); Audio.play('boom2', { pos: h.center, vol: 0.9 }); Audio.play('slam', { pos: h.center, vol: 0.6 });
          if (P && !P.dead && Math.hypot(P.pos.x - h.center.x, P.pos.z - h.center.z) < h.radius + 0.3 && P.pos.y - h.center.y < 2.5)
            P.receiveHit({ dmg: h.dmg, posture: h.posture, deflectable: h.deflectable, kind: 'blast', source: h.owner, pos: h.center.clone() });
          h.onBoom?.();
          done = true;
        }
      } else if (h.type === 'sweep') {
        h.t += dt; const u = Math.min(1, h.t / h.dur);
        const a = h.a0 + (h.a1 - h.a0) * u;
        const o = h.owner.beamOrigin(); const floorY = h.owner.pos.y;
        const end = _w.set(o.x + Math.sin(a) * h.len, floorY + h.height, o.z + Math.cos(a) * h.len);
        h.mesh.position.copy(o); h.mesh.lookAt(end); h.mesh.scale.set(h.width, h.width, o.distanceTo(end));
        if (Math.random() < 0.8) FX.sparks(_v.set(o.x + Math.sin(a) * 18, floorY + 0.1, o.z + Math.cos(a) * 18), null, 2, [1, 0.35, 0.2], 4);
        if (P && !P.dead && !h.hit) {
          // distance from player to beam line in xz, and beam height at that distance
          const px = P.pos.x - o.x, pz = P.pos.z - o.z; const dirx = Math.sin(a), dirz = Math.cos(a);
          const along = px * dirx + pz * dirz; const perp = Math.abs(px * dirz - pz * dirx);
          if (along > 0 && along < h.len && perp < 0.7) {
            const by = o.y + (floorY + h.height - o.y) * (along / o.distanceTo(end)) ;
            const feet = P.pos.y, head = P.pos.y + (P.crouch ? 1.0 : 1.75);
            if (by > feet + 0.35 && by < head) { const res = P.receiveHit({ dmg: h.dmg, posture: 30, deflectable: false, kind: 'beam', source: h.owner, pos: P.pos.clone() }); if (res !== 'dodge') h.hit = true; }
          }
        }
        if (u >= 1) { done = true; h.dispose(); }
      }
      if (done) this.hazards.splice(k, 1);
    }
  },
};
const _tmpC = new THREE.Color();
