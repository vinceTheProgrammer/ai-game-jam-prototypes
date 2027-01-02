// Enemy framework + common enemy types.
import * as THREE from 'three';
import { G, clamp, damp, dampAngle, angDiff, rand, pick, hitstop, slowmo } from './state.js';
import { Rig, makeMannequin, dressMannequin, dressMech, flashMats, rotateBoneWorld, UP } from './character.js';
import { cloneModel } from './assets.js';
import { groundAt, resolveCircle, los, navField, navStep, cellOf, heightAt } from './level.js';
import { Combat } from './combat.js';
import { FX } from './fx.js';
import { Audio } from './audio.js';

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _u = new THREE.Vector3();
const WHITE = new THREE.Color(1, 1, 1), RED = new THREE.Color(1, 0.15, 0.05), GOLD = new THREE.Color(1, 0.8, 0.3);

// Perilous warning glyph texture
let perilTex = null, dbTex = null;
function glyphTex(draw) { const c = document.createElement('canvas'); c.width = c.height = 128; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function getPerilTex() { return perilTex ||= glyphTex((x) => { x.fillStyle = 'rgba(255,60,20,0.95)'; x.beginPath(); x.moveTo(64, 6); x.lineTo(122, 112); x.lineTo(6, 112); x.closePath(); x.fill(); x.fillStyle = '#1a0500'; x.font = 'bold 78px serif'; x.textAlign = 'center'; x.fillText('!', 64, 100); }); }
function getDbTex() { return dbTex ||= glyphTex((x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 60); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,40,20,1)'); g.addColorStop(0.6, 'rgba(160,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); }); }

export function buildSmallGun(color = 0x2a2b30, glowC = 0x30ffd0) {
  const g = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color, metalness: 0.8, roughness: 0.4 });
  const glow = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: glowC, emissiveIntensity: 2 });
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); };
  add(new THREE.BoxGeometry(0.05, 0.3, 0.09), dark, 0, 0.1, 0.03);
  add(new THREE.BoxGeometry(0.04, 0.06, 0.13), dark, 0, -0.03, -0.05);
  add(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 8), dark, 0, 0.3, 0.05);
  add(new THREE.BoxGeometry(0.052, 0.12, 0.02), glow, 0, 0.12, 0.08);
  const muzzle = new THREE.Object3D(); muzzle.position.set(0, 0.42, 0.05); g.add(muzzle);
  g.userData = { muzzle, glow };
  return g;
}
function buildBlade(color = 0xff3018) {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x6a6e78, metalness: 0.95, roughness: 0.2 });
  const glow = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: 2.5 });
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.9, 0.07), steel); a.position.set(0, 0.55, 0); a.castShadow = true; g.add(a);
  const e = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.86, 0.012), glow); e.position.set(0, 0.55, 0.04); g.add(e);
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.05), steel); h.position.set(0, 0.03, 0); g.add(h);
  g.userData = { glow };
  return g;
}

// ============================================================================ base
export class Enemy {
  constructor(sp, def) {
    this.def = def; this.kind = def.kind;
    this.spawn = sp; this.home = new THREE.Vector3(sp.x, sp.y, sp.z);
    this.pos = this.home.clone(); this.vel = new THREE.Vector3();
    this.baseYaw = def.yaw ?? ((sp.i * 7 + sp.j * 13) % 4 === 0 ? Math.PI : ((sp.i * 31 + sp.j * 17) % 10 - 5) * 0.12); // most face south (the player's approach); some face away for stealth
    this.yaw = this.baseYaw;
    this.radius = def.radius ?? 0.45; this.height = def.height ?? 1.8; this.bodyR = def.bodyR ?? 0.35;
    this.maxHp = def.hp; this.maxPosture = def.posture;
    this.shards = def.shards ?? 50; this.sight = def.sight ?? 24;
    this.canStealth = def.stealth ?? true; this.deathblowRange = def.dbRange ?? 2.6;
    this.active = true; this.state = 'idle'; this.stateT = 0;
    this.peril = new THREE.Sprite(new THREE.SpriteMaterial({ map: getPerilTex(), depthTest: false, transparent: true }));
    this.peril.scale.setScalar(0.7); this.peril.visible = false; this.peril.renderOrder = 10;
    this.dbMark = new THREE.Sprite(new THREE.SpriteMaterial({ map: getDbTex(), depthTest: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.dbMark.scale.setScalar(0.55); this.dbMark.visible = false; this.dbMark.renderOrder = 10;
    G.scene.add(this.peril, this.dbMark);
    this.resetState();
  }
  resetState() {
    this.pos.copy(this.home); this.vel.set(0, 0, 0); this.yaw = this.baseYaw;
    this.hp = this.maxHp; this.posture = 0; this.postureCd = 0; this.broken = 0;
    this.dead = false; this.aware = false; this.state = 'idle'; this.stateT = 0; this.atk = null;
    this.cd = rand(0.6, 1.4); this.flash = 0; this.lostT = 0; this.deathT = 0;
    if (this.root) { this.root.visible = true; this.root.position.copy(this.pos); }
  }
  // ---- geometry
  weakPos(out) { return out.set(this.pos.x, this.pos.y + this.height - 0.15, this.pos.z); }
  aimPoint(weak) { return weak ? this.weakPos(_u).clone() : new THREE.Vector3(this.pos.x, this.pos.y + this.height * 0.58, this.pos.z); }
  hitTest(p, r) {
    this.weakPos(_v); const wr = this.weakR ?? 0.2;
    if (p.distanceToSquared(_v) < (wr + r) ** 2) return 'weak';
    const dy = p.y - this.pos.y; if (dy < 0 || dy > this.height) return null;
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z; return dx * dx + dz * dz < (this.bodyR + r) ** 2 ? 'body' : null;
  }
  rayTest(o, d, maxT, w = 0) {
    // weak sphere
    this.weakPos(_v); const wr = (this.weakR ?? 0.2) + w;
    let best = null;
    _w.subVectors(_v, o); const tc = _w.dot(d);
    if (tc > 0 && tc < maxT) { const d2 = _w.lengthSq() - tc * tc; if (d2 < wr * wr) best = { t: tc - Math.sqrt(wr * wr - d2), weak: true }; }
    // body: vertical capsule approximated by closest approach in xz then height check
    const ox = o.x - this.pos.x, oz = o.z - this.pos.z; const a = d.x * d.x + d.z * d.z;
    if (a > 1e-6) {
      const t = -(ox * d.x + oz * d.z) / a; const cx = ox + d.x * t, cz = oz + d.z * t; const r = this.bodyR + w;
      const dd = cx * cx + cz * cz;
      if (dd < r * r && t > 0 && t < maxT) {
        const t0 = t - Math.sqrt((r * r - dd) / a); const y = o.y + d.y * t0 - this.pos.y;
        if (y > 0 && y < this.height && (!best || t0 < best.t - 0.05)) best = { t: t0, weak: false };
      }
    }
    return best;
  }
  // ---- damage
  takeHit(h) {
    if (this.dead) return;
    const P = G.player;
    if (!this.aware) { this.alert(); }
    let dmg = h.dmg, post = h.posture;
    if (h.weak) { dmg *= this.weakMul ?? 1.7; post *= 1.3; }
    if (this.broken > 0) { dmg *= 1.5; }
    if (this.gunArmor && !h.reflected && h.kind !== 'melee' && h.kind !== 'overdrive') dmg *= this.gunArmor;
    const blocked = this.blocks?.(h);
    if (blocked) { dmg *= 0.05; post *= blocked === 'shield' ? 0.5 : 0.35; FX.sparks(h.pos, h.dir.clone().multiplyScalar(-1), 6, [0.9, 0.9, 1], 5); Audio.play('metal', { pos: this.pos, vol: 0.45, rate: 1.5 }); }
    this.hp -= dmg; this.postureCd = 1.8;
    if (this.broken <= 0) this.posture += post;
    this.flash = 0.08;
    if (!blocked) {
      FX.sparks(h.pos, h.dir ? h.dir.clone().multiplyScalar(-0.6) : null, h.kind === 'melee' ? 12 : 4, this.mech ? [1, 0.7, 0.3] : [1, 0.35, 0.25], 5, 0.8, 0.1);
      if (h.weak) FX.sprite(h.pos, { color: 0xffffff, size: 0.5, life: 0.06 });
      if (h.kind === 'melee' || h.reflected) Audio.play(this.mech ? 'metal' : 'hit2', { pos: this.pos, vol: 0.7 });
      G.ui?.hitmarker(h.weak);
    }
    if (h.reflected) { FX.sprite(h.pos, { color: 0xffe080, size: 1.2, life: 0.12 }); Audio.play('clang2', { pos: this.pos, vol: 0.6, rate: 0.8 }); }
    if (this.hp <= 0) {
      if (this.lives > 1 || this.mustDeathblow) { this.hp = Math.max(1, this.hp); if (this.broken <= 0) this.breakPosture(); }
      else { this.die(h); }
      return;
    }
    if (this.posture >= this.maxPosture && this.broken <= 0) this.breakPosture();
    else this.onHurt?.(h);
  }
  onDeflected(hit) {
    this.posture += hit.pdeflect ?? 20; this.postureCd = 2.0;
    FX.sparks(this.weaponPos(_v), null, 10, [1, 0.8, 0.4], 6);
    if (this.posture >= this.maxPosture) { this.breakPosture(); return; }
    this.recoil = 0.25;
  }
  weaponPos(out) { return out.set(this.pos.x + Math.sin(this.yaw) * 0.8, this.pos.y + 1.2, this.pos.z + Math.cos(this.yaw) * 0.8); }
  breakPosture() {
    this.broken = this.brokenDur ?? 2.8; this.posture = this.maxPosture; this.atk = null; this.setPeril(false);
    this.state = 'broken'; this.stateT = 0;
    this.onBroken?.();
    Audio.play('clang3', { pos: this.pos, vol: 1, rate: 0.6 }); Audio.play('gong', { pos: this.pos, vol: 0.35, rate: 1.6 });
    FX.sparks(this.aimPoint(false), null, 24, [1, 0.5, 0.2], 8); FX.shake(0.2); hitstop(0.06);
    G.ui?.banner?.('', 0);
  }
  deathblow(player) {
    Audio.play('gong', { vol: 0.9 }); Audio.play('hit1', { vol: 1, rate: 0.7 });
    const p = this.aimPoint(false);
    FX.sparks(p, null, 50, [1, 0.25, 0.1], 11, 0.9, 0.16); FX.sprite(p, { color: 0xff3010, size: 3, size1: 0.5, life: 0.25, tex: 'glow' });
    FX.light(p, 0xff3010, 60, 0.4); FX.shake(0.45); hitstop(0.12); slowmo(0.5, 0.25);
    G.ui?.deathblow();
    player.focus = Math.min(3, player.focus + 1);
    if (this.lives > 1) { this.lives--; this.onPhase?.(); return; }
    this.hp = 0; this.die({ deathblow: true, dir: new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw)) });
  }
  die(h) {
    this.dead = true; this.state = 'dead'; this.stateT = 0; this.broken = 0; this.setPeril(false); this.dbMark.visible = false;
    G.stats.kills++;
    if (!this.noRespawnOnRest) G.game.killed.add(this);
    this.onDie?.(h);
    G.world.dropShards(this.aimPoint(false), this.shards);
    if (G.lock === this) G.lock = null;
  }
  alert() {
    if (this.aware || this.dead) return;
    this.aware = true; this.cd = Math.max(this.cd, 0.5);
    Audio.play('beep', { pos: this.pos, vol: 0.25, rate: 0.8 });
    for (const e of G.enemies) if (e !== this && !e.dead && !e.aware && !e.isBoss && e.pos.distanceTo(this.pos) < 12 && Math.abs(e.pos.y - this.pos.y) < 3) { e.aware = true; e.cd = Math.max(e.cd, 0.9); }
  }
  setPeril(on) { this.peril.visible = on; if (on) { Audio.play('ui', { pos: this.pos, vol: 0.5, rate: 2.2 }); Audio.tone(1400, 0.12, 0.06, 'square', 0.7); } }
  // ---- perception & movement
  perceive(dt) {
    const P = G.player; if (P.dead) { this.aware = false; return; }
    const d = P.pos.distanceTo(this.pos);
    if (!this.aware) {
      if (d < this.sight && Math.abs(P.pos.y - this.pos.y) < 6) {
        const dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z;
        const facing = (Math.sin(this.yaw) * dx + Math.cos(this.yaw) * dz) / (d || 1);
        const noisy = P.combatT > 0.5 && d < this.sight * 0.7;
        if ((facing > -0.2 || d < 4.5 || noisy) && los(this.eye(), P.aimPoint())) { this.alertT = (this.alertT || 0) + dt * (d < 8 ? 4 : 1.6); if (this.alertT > 0.45) this.alert(); }
        else this.alertT = Math.max(0, (this.alertT || 0) - dt);
      }
    } else {
      const far = this.pos.distanceTo(this.home) > (this.leash ?? 38) || d > 50;
      const seen = los(this.eye(), P.aimPoint());
      this.seen = seen;
      this.lostT = seen ? 0 : this.lostT + dt;
      if (far || this.lostT > 9) { this.aware = false; this.state = 'return'; this.lostT = 0; }
    }
  }
  eye() { return _w.set(this.pos.x, this.pos.y + this.height * 0.9, this.pos.z).clone(); }
  faceTo(x, z, rate, dt) { const a = Math.atan2(x - this.pos.x, z - this.pos.z); this.yaw = dampAngle(this.yaw, a, rate, dt); return Math.abs(angDiff(this.yaw, a)); }
  distP() { return Math.hypot(G.player.pos.x - this.pos.x, G.player.pos.z - this.pos.z); }
  // steer toward a point (uses nav flow field when no straight path)
  steer(tx, tz, speed, dt, rate = 10) {
    let gx = tx, gz = tz;
    const direct = this.straightPath(tx, tz);
    if (!direct) { const n = navStep(this.pos.x, this.pos.z); if (n) { gx = n[0]; gz = n[1]; } }
    const dx = gx - this.pos.x, dz = gz - this.pos.z; const l = Math.hypot(dx, dz);
    if (l > 0.05) { this.vel.x = damp(this.vel.x, dx / l * speed, 8, dt); this.vel.z = damp(this.vel.z, dz / l * speed, 8, dt); this.yaw = dampAngle(this.yaw, Math.atan2(dx, dz), rate, dt); }
    return l;
  }
  straightPath(tx, tz) {
    const dx = tx - this.pos.x, dz = tz - this.pos.z; const l = Math.hypot(dx, dz); const n = Math.ceil(l / 1.5);
    for (let k = 1; k <= n; k++) { const x = this.pos.x + dx * k / n, z = this.pos.z + dz * k / n; const h = heightAt(x, z); if (h === Infinity || h === -Infinity || Math.abs(h - this.pos.y) > 0.7) return false; }
    return true;
  }
  stop(dt, k = 10) { this.vel.x = damp(this.vel.x, 0, k, dt); this.vel.z = damp(this.vel.z, 0, k, dt); }
  integrate(dt) {
    const ox = this.pos.x, oz = this.pos.z;
    this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt;
    // don't walk off ledges/pits
    const g = groundAt(this.pos.x, this.pos.z, 0.3);
    if (!this.flying && (g === -Infinity || g < this.pos.y - 0.8) && !this.falling) { this.pos.x = ox; this.pos.z = oz; this.vel.x *= -0.2; this.vel.z *= -0.2; }
    for (const e of G.enemies) {
      if (e === this || e.dead || !e.active || e.noCollide) continue;
      const dx = this.pos.x - e.pos.x, dz = this.pos.z - e.pos.z, r = this.radius + e.radius, d2 = dx * dx + dz * dz;
      if (d2 < r * r && d2 > 1e-6) { const d = Math.sqrt(d2), push = (r - d) * (this.mass && e.mass ? e.mass / (this.mass + e.mass) : 0.5); this.pos.x += dx / d * push; this.pos.z += dz / d * push; }
    }
    const P = G.player; if (P && !P.dead) { const dx = this.pos.x - P.pos.x, dz = this.pos.z - P.pos.z, r = this.radius + P.radius, d2 = dx * dx + dz * dz; if (d2 < r * r && d2 > 1e-6) { const d = Math.sqrt(d2); this.pos.x += dx / d * (r - d) * 0.3; this.pos.z += dz / d * (r - d) * 0.3; } }
    resolveCircle(this.pos, this.radius, 0.6);
    if (!this.flying) { const gh = groundAt(this.pos.x, this.pos.z, 0.2); if (isFinite(gh)) this.pos.y = damp(this.pos.y, gh, 20, dt); }
  }
  // ---- attack timeline
  // atk: {clip, speed, dur, hits:[{t, range, arc, dmg, posture, deflectable, perilous, pdeflect, done}], lunge:[t0,t1,spd], events:[{t, fn}], track}
  startAttack(a) {
    this.atk = Object.assign({ t: 0 }, a); this.atk.hits = (a.hits || []).map((h) => ({ ...h, done: false })); this.atk.events = (a.events || []).map((e) => ({ ...e, done: false }));
    this.state = 'attack'; this.stateT = 0;
    if (a.clip) this.rig.play(a.clip, { loop: false, speed: a.speed || 1, restart: true, fade: a.fade ?? 0.1 });
    if (a.perilous) { this.setPeril(true); this.perilT = 0.7; }
  }
  updateAttack(dt) {
    const a = this.atk; a.t += dt;
    const P = G.player;
    if (a.track && a.t < (a.trackUntil ?? 0.4)) this.faceTo(P.pos.x, P.pos.z, a.track, dt);
    if (a.lunge && a.t > a.lunge[0] && a.t < a.lunge[1]) {
      let sp = a.lunge[2];
      if (a.stopNear) { const d = this.distP() - this.radius - P.radius; if (d < a.stopNear) sp = 0; }
      this.vel.x = Math.sin(this.yaw) * sp; this.vel.z = Math.cos(this.yaw) * sp;
    } else this.stop(dt, 12);
    for (const e of a.events) if (!e.done && a.t >= e.t) { e.done = true; e.fn.call(this); }
    for (const h of a.hits) {
      if (h.done || a.t < h.t) continue;
      if (a.t > h.t + (h.win ?? 0.12)) { h.done = true; continue; }
      if (this.meleeCheck(h)) h.done = true;
    }
    if (a.t >= a.dur) { this.atk = null; this.state = 'chase'; this.stateT = 0; this.setPeril(false); this.cd = a.cd ?? rand(0.8, 1.6); }
  }
  meleeCheck(h) {
    const P = G.player; if (P.dead) return true;
    const dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z; const d = Math.hypot(dx, dz) - P.radius;
    if (d > h.range) return false;
    if (Math.abs(P.pos.y - this.pos.y) > (h.vert ?? 1.6)) return false;
    const f = (Math.sin(this.yaw) * dx + Math.cos(this.yaw) * dz) / (d + P.radius || 1);
    if (f < Math.cos((h.arc ?? 90) * Math.PI / 360)) return false;
    if (h.perilous === 'sweep') { const gh = groundAt(P.pos.x, P.pos.z); if (P.pos.y - gh > 0.45) return false; }
    const res = P.receiveHit({ dmg: h.dmg, posture: h.posture ?? 20, deflectable: !h.perilous && h.deflectable !== false, kind: h.perilous || 'melee', source: this, pos: this.pos.clone() });
    if (res === 'deflect') this.onDeflected(h);
    if (res === 'dodge') return false;
    return true;
  }
  // ---- per frame
  update(dt) {
    const P = G.player;
    const dP = this.pos.distanceTo(P.pos);
    const near = dP < (this.activeRange ?? 60);
    if (this.root) this.root.visible = near && (!this.dead || this.deathT < 4);
    if (!near) return;
    this.stateT += dt;
    if (this.dead) { this.deathT += dt; this.updateDead(dt); this.rig?.update(dt); this.place(dt); this.dbMark.visible = false; return; }
    this.perilT = (this.perilT || 0) - dt; if (this.perilT <= 0 && this.peril.visible) this.peril.visible = false;
    // posture regen
    this.postureCd -= dt;
    if (this.postureCd <= 0 && this.broken <= 0) this.posture = Math.max(0, this.posture - this.maxPosture * 0.16 * (0.35 + 0.65 * this.hp / this.maxHp) * dt);
    if (this.broken > 0) {
      this.broken -= dt; this.stop(dt, 8);
      if (this.broken <= 0) { this.posture = this.maxPosture * 0.45; this.state = 'chase'; this.onRecover?.(); }
    } else {
      this.perceive(dt);
      this.think(dt);
    }
    this.integrate(dt);
    this.rig?.update(dt);
    this.place(dt);
    // markers
    const top = this.height + 0.45;
    this.peril.position.set(this.pos.x, this.pos.y + top, this.pos.z);
    this.dbMark.visible = this.broken > 0 || (this.canStealth && !this.aware && P.behind?.(this) && dP < this.deathblowRange + 0.6);
    if (this.dbMark.visible) { this.aimPoint(false); this.dbMark.position.set(this.pos.x, this.pos.y + this.height * 0.62, this.pos.z); this.dbMark.scale.setScalar(0.5 + Math.sin(G.time * 12) * 0.06); }
    if (this.flash > 0) { this.flash -= dt; flashMats(this.mats, this.broken > 0 ? RED : WHITE, this.flash > 0 ? 1.4 : 0); }
  }
  place(dt) {
    if (!this.root) return;
    this.root.position.copy(this.pos); this.root.rotation.y = this.yaw + (this.yawOffset || 0);
  }
  updateDead(dt) { this.stop(dt, 4); if (this.deathT > 2.5 && this.root) this.root.position.y = this.pos.y - (this.deathT - 2.5) * 0.6; }
  think(dt) {}
  // generic idle/return behaviour
  idleOrReturn(dt, walkClip, idleClip) {
    if (this.state === 'return') {
      const l = this.steer(this.home.x, this.home.z, 2.2, dt);
      this.rig.play(walkClip, { fade: 0.25 });
      if (l < 0.6) { this.state = 'idle'; this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.5); }
    } else { this.stop(dt); this.rig.play(idleClip, { fade: 0.3 }); }
  }
}

// ============================================================================ mannequin-based enemies
class HumanEnemy extends Enemy {
  constructor(sp, def, style) {
    super(sp, def);
    this.root = makeMannequin(); this.mats = dressMannequin(this.root, style);
    if (def.scale) this.root.scale.setScalar(def.scale);
    G.scene.add(this.root);
    this.rig = new Rig(this.root, 'mannequin', true); this.b = this.rig.bones;
    this.root.position.copy(this.pos);
  }
  weakPos(out) { if (this.b?.Head) { this.b.Head.getWorldPosition(out); out.y += 0.08 * (this.def.scale || 1); return out; } return super.weakPos(out); }
  weaponPos(out) { return this.b.hand_r.getWorldPosition(out); }
  onHurt(h) { if ((h.kind === 'melee' || h.reflected) && this.state !== 'attack') { this.rig.play('Hit_Chest', { loop: false, speed: 1.6, restart: true, fade: 0.05 }); this.hurtT = 0.3; } }
  onBroken() { this.rig.play('Idle_Shield_Break', { loop: false, speed: 0.9, restart: true, fade: 0.08 }); }
  onDie(h) { this.rig.play('Death01', { loop: false, speed: h?.deathblow ? 0.8 : 1.2, restart: true, fade: 0.1 }); Audio.play('squish', { pos: this.pos, vol: 0.4, rate: 0.7 }); }
}

const HUSK = { body: { color: 0x7d776c, rough: 0.9, metal: 0.1 }, joints: { color: 0x001510, emissive: 0x2dffc0, ei: 1.2 } };

export class Rifleman extends HumanEnemy {
  constructor(sp) {
    super(sp, { kind: 'rifleman', hp: 70, posture: 70, shards: 40, sight: 26 }, HUSK);
    this.gun = buildSmallGun(0x2a2b30, 0x30ffd0); this.b.hand_r.add(this.gun); this.gun.position.set(0, 0.05, 0.02);
    this.strafeDir = Math.random() < 0.5 ? 1 : -1;
  }
  think(dt) {
    const P = G.player; this.cd -= dt;
    if (this.state === 'attack') return this.updateAttack(dt);
    if (!this.aware) return this.idleOrReturn(dt, 'Walk_Loop', 'Pistol_Idle_Loop');
    const d = this.distP();
    // keep a fighting distance, strafe
    const want = d < 6 ? -1 : d > 15 || !this.seen ? 1 : 0;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    this.faceTo(P.pos.x, P.pos.z, 8, dt);
    let mx = 0, mz = 0, sp = 2.6;
    if (want === 1) { const n = this.straightPath(P.pos.x, P.pos.z) ? [P.pos.x, P.pos.z] : navStep(this.pos.x, this.pos.z); if (n) { const dx = n[0] - this.pos.x, dz = n[1] - this.pos.z, l = Math.hypot(dx, dz) || 1; mx = dx / l; mz = dz / l; sp = 3.6; } }
    else if (want === -1) { mx = -fx; mz = -fz; sp = 2.4; }
    else { this.strafeT = (this.strafeT || 0) - dt; if (this.strafeT <= 0) { this.strafeT = rand(1.2, 2.5); this.strafeDir *= -1; } mx = fz * this.strafeDir; mz = -fx * this.strafeDir; sp = 1.8; }
    this.vel.x = damp(this.vel.x, mx * sp, 6, dt); this.vel.z = damp(this.vel.z, mz * sp, 6, dt);
    const hs = Math.hypot(this.vel.x, this.vel.z);
    // lower body: walk, twist legs toward movement
    const mvYaw = Math.atan2(this.vel.x, this.vel.z); let rel = angDiff(this.yaw, mvYaw); let spd = hs / 2.2;
    if (Math.abs(rel) > 1.9) { rel = angDiff(0, rel + Math.PI); spd = -spd; }
    this.twist = damp(this.twist || 0, hs > 0.3 ? clamp(rel, -1.3, 1.3) : 0, 8, dt);
    this.rig.playLower(hs > 0.3 ? 'Walk_Loop' : 'Pistol_Idle_Loop', { speed: hs > 0.3 ? spd : 1, fade: 0.2 });
    this.rig.U.blend({ Pistol_Aim_Neutral: 1 }, 0.2);
    if (d < 2.2 && this.cd <= 0) {
      this.startAttack({ clip: 'Punch_Jab', speed: 1.1, dur: 0.85, track: 12, hits: [{ t: 0.32, range: 1.3, arc: 90, dmg: 12, posture: 15, pdeflect: 40 }], cd: 1.2 });
    } else if (this.cd <= 0 && this.seen && d < 30) {
      // telegraphed 3-round burst
      this.startAttack({ dur: 1.35, track: 10, trackUntil: 0.5, events: [
        { t: 0.0, fn() { this.charging = 0.5; Audio.play('beep', { pos: this.pos, vol: 0.35, rate: 1.4 }); } },
        { t: 0.5, fn() { this.shoot(); } }, { t: 0.68, fn() { this.shoot(); } }, { t: 0.86, fn() { this.shoot(); } }], cd: rand(1.6, 2.6) });
      this.rig.playLower('Pistol_Idle_Loop', { fade: 0.2 });
    }
  }
  shoot() {
    const P = G.player; const m = this.gun.userData.muzzle.getWorldPosition(new THREE.Vector3());
    const t = P.aimPoint().clone().add(new THREE.Vector3(P.vel.x * 0.15, 0, P.vel.z * 0.15));
    const d = t.sub(m).normalize(); d.x += rand(-0.02, 0.02); d.y += rand(-0.01, 0.01); d.normalize();
    Combat.fire({ pos: m, vel: d.multiplyScalar(24), team: 'enemy', kind: 'bolt', dmg: 11, posture: 12, r: 0.13, owner: this, life: 2.5 });
    FX.sprite(m, { color: 0xff5040, size: 0.5, life: 0.05 }); FX.light(m, 0xff4030, 10, 0.05);
    Audio.play('eshot', { pos: m, vol: 0.55, rate: 0.9 });
    this.kick = 1;
  }
  place(dt) {
    super.place(dt);
    if (this.dead || this.broken > 0) return;
    this.root.updateMatrixWorld(true);
    const tw = this.twist || 0;
    if (Math.abs(tw) > 0.01) { rotateBoneWorld(this.b.pelvis, UP, tw); rotateBoneWorld(this.b.spine_01, UP, -tw * 0.5); rotateBoneWorld(this.b.spine_02, UP, -tw * 0.5); }
    // charging glow on the gun
    if (this.charging > 0) { this.charging -= dt; this.gun.userData.glow.emissiveIntensity = 2 + (0.5 - this.charging) * 16; this.gun.userData.glow.emissive.setRGB(1, 0.2, 0.1); }
    else { this.gun.userData.glow.emissiveIntensity = 1.5; this.gun.userData.glow.emissive.setRGB(0.2, 1, 0.8); }
    this.kick = Math.max(0, (this.kick || 0) - dt * 8);
    if (this.kick > 0) rotateBoneWorld(this.b.upperarm_r, new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), -this.kick * 0.25);
  }
}

const CUTTER = { body: { color: 0x3a1e1c, rough: 0.6, metal: 0.5 }, joints: { color: 0x200000, emissive: 0xff2a10, ei: 1.8 } };
export class Cutter extends HumanEnemy {
  constructor(sp) {
    super(sp, { kind: 'cutter', hp: 110, posture: 90, shards: 60, sight: 22 }, CUTTER);
    this.blade = buildBlade(0xff3018); this.b.hand_r.add(this.blade); this.blade.position.set(0, 0.05, 0); this.blade.rotation.set(0, 0, 0);
  }
  think(dt) {
    const P = G.player; this.cd -= dt;
    if (this.state === 'attack') return this.updateAttack(dt);
    if (!this.aware) return this.idleOrReturn(dt, 'Walk_Loop', 'Sword_Idle');
    navField(...cellOf(P.pos.x, P.pos.z));
    const d = this.distP();
    if (d > 3.2) {
      const fast = d > 7;
      this.steer(P.pos.x, P.pos.z, fast ? 6.8 : 4.2, dt, 10);
      this.rig.play(fast ? 'Sprint_Loop' : 'Jog_Fwd_Loop', { speed: fast ? 1 : 0.9, fade: 0.2 });
      if (d < 8.5 && d > 5 && this.cd <= 0 && Math.random() < 0.02) this.thrust();
    } else {
      this.faceTo(P.pos.x, P.pos.z, 10, dt);
      // circle a little while waiting
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
      this.vel.x = damp(this.vel.x, fz * 1.2, 4, dt); this.vel.z = damp(this.vel.z, -fx * 1.2, 4, dt);
      this.rig.play('Sword_Idle', { fade: 0.25 });
      if (this.cd <= 0) { if (Math.random() < 0.28) this.thrust(); else this.combo(); }
    }
  }
  combo() {
    const hit = (t, dmg = 14) => ({ t, range: 2.0, arc: 110, dmg, posture: 18, pdeflect: 28 });
    this.startAttack({ clip: 'Sword_Regular_Combo', speed: 1.15, dur: 2.7, track: 9, trackUntil: 2.2, lunge: [0.2, 0.5, 3.2], stopNear: 0.6, hits: [hit(0.42), hit(1.0), hit(1.75, 18)], cd: rand(0.9, 1.6) });
  }
  thrust() {
    this.startAttack({ clip: 'Sword_Dash_RM', speed: 1.25, dur: 1.35, perilous: true, track: 14, trackUntil: 0.45, lunge: [0.5, 0.85, 13], hits: [{ t: 0.55, win: 0.3, range: 1.7, arc: 60, dmg: 32, posture: 40, perilous: 'thrust' }], cd: rand(1.2, 2) });
  }
}

const BULWARK = { body: { color: 0x5a4630, rough: 0.5, metal: 0.7 }, joints: { color: 0x200800, emissive: 0xff8a20, ei: 1.5 } };
export class Bulwark extends HumanEnemy {
  constructor(sp) {
    super(sp, { kind: 'bulwark', hp: 150, posture: 110, shards: 80, sight: 22, scale: 1.12, radius: 0.55 }, BULWARK);
    this.height = 2.0; this.bodyR = 0.42; this.mass = 2;
    const sm = new THREE.MeshStandardMaterial({ color: 0x3b3a40, metalness: 0.9, roughness: 0.35 });
    const shield = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.15, 0.08), sm); plate.castShadow = true; shield.add(plate);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.1), new THREE.MeshStandardMaterial({ color: 0, emissive: 0xff8a20, emissiveIntensity: 2 })); strip.position.z = 0.03; shield.add(strip);
    this.shield = shield; this.b.lowerarm_l.add(shield); shield.position.set(0.05, 0.15, 0.12); shield.rotation.set(Math.PI / 2, 0, 0);
    this.shieldUp = true;
  }
  blocks(h) {
    if (!this.shieldUp || this.broken > 0 || h.kind === 'grenade' || h.kind === 'overdrive') return false;
    if (h.kind === 'melee' && this.state === 'attack') return false;
    const dx = -h.dir.x, dz = -h.dir.z; const f = Math.sin(this.yaw) * dx + Math.cos(this.yaw) * dz;
    return f > 0.35 ? 'shield' : false;
  }
  think(dt) {
    const P = G.player; this.cd -= dt;
    if (this.state === 'attack') return this.updateAttack(dt);
    if (!this.aware) return this.idleOrReturn(dt, 'Walk_Loop', 'Idle_Shield_Loop');
    navField(...cellOf(P.pos.x, P.pos.z));
    const d = this.distP();
    this.shieldUp = true;
    if (d > 2.4) { this.steer(P.pos.x, P.pos.z, 2.6, dt, 6); this.rig.playLower('Walk_Loop', { speed: 1.1, fade: 0.2 }); this.rig.playUpper('Idle_Shield_Loop', { fade: 0.2 }); }
    else { this.faceTo(P.pos.x, P.pos.z, 6, dt); this.stop(dt); this.rig.play('Idle_Shield_Loop', { fade: 0.2 }); }
    if (this.cd <= 0 && d < 2.6) this.startAttack({ clip: 'Shield_OneShot', speed: 0.9, dur: 1.15, track: 8, trackUntil: 0.45, lunge: [0.35, 0.55, 4], stopNear: 0.5, hits: [{ t: 0.55, range: 1.7, arc: 100, dmg: 20, posture: 35, pdeflect: 70 }], cd: rand(1.4, 2.2) });
    else if (this.cd <= 0 && d < 9 && d > 5 && Math.random() < 0.015) this.startAttack({ clip: 'Shield_Dash_RM', speed: 1, dur: 1.3, track: 10, trackUntil: 0.5, lunge: [0.35, 0.8, 9], stopNear: 0.3, hits: [{ t: 0.45, win: 0.35, range: 1.6, arc: 90, dmg: 26, posture: 45, pdeflect: 90 }], cd: 2 });
  }
  onBroken() { super.onBroken(); this.shieldUp = false; }
  onDeflected(hit) { super.onDeflected(hit); if (this.broken <= 0) { this.rig.play('Hit_Knockback', { loop: false, speed: 1.2, restart: true, fade: 0.05 }); this.atk = null; this.state = 'stagger'; this.stateT = 0; this.shieldUp = false; this.cd = 1.4; } }
  update(dt) { if (this.state === 'stagger') { this.stateT += dt; if (this.stateT > 1.1) { this.state = 'chase'; } } super.update(dt); }
}

// ============================================================================ turret pod (alien)
export class Turret extends Enemy {
  constructor(sp) {
    super(sp, { kind: 'turret', hp: 150, posture: 9999, shards: 50, sight: 24, radius: 0.9, stealth: false });
    const which = sp.variant || (Math.random() < 0.5 ? 'alien_cyclop' : 'alien_oculichrysalis');
    this.root = cloneModel(which); this.root.scale.setScalar(1.5);
    this.mats = [];
    this.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.material = o.material.clone(); if (/Eyes/.test(o.material.name)) { o.material.emissive = new THREE.Color(1, 0.2, 0.1); o.material.emissiveIntensity = 3; this.eyeMat = o.material; } o.material.userData.baseEmissive = o.material.emissive.clone(); o.material.userData.baseEI = o.material.emissiveIntensity; this.mats.push(o.material); } });
    G.scene.add(this.root);
    this.rig = new Rig(this.root, which, false); this.rig.play('Alien_Idle', { speed: 1.4 });
    this.height = 2.4; this.bodyR = 0.8; this.weakR = 0.35; this.noCollide = false; this.mass = 100; this.activeRange = 45;
    this.vol = 0; this.baseY = 1.6;
  }
  weakPos(out) { return out.set(this.pos.x + Math.sin(this.yaw) * 0.5, this.pos.y + this.baseY + 0.3, this.pos.z + Math.cos(this.yaw) * 0.5); }
  aimPoint(weak) { return weak ? this.weakPos(_u).clone() : new THREE.Vector3(this.pos.x, this.pos.y + this.baseY, this.pos.z); }
  hitTest(p, r) { this.weakPos(_v); if (p.distanceToSquared(_v) < (this.weakR + r) ** 2) return 'weak'; _w.set(this.pos.x, this.pos.y + this.baseY, this.pos.z); return p.distanceToSquared(_w) < (1.0 + r) ** 2 ? 'body' : null; }
  rayTest(o, d, maxT, w = 0) {
    const test = (c, r) => { _w.subVectors(c, o); const tc = _w.dot(d); if (tc < 0 || tc > maxT) return null; const d2 = _w.lengthSq() - tc * tc; return d2 < r * r ? tc - Math.sqrt(r * r - d2) : null; };
    const tw = test(this.weakPos(_v).clone(), this.weakR + w); const tb = test(new THREE.Vector3(this.pos.x, this.pos.y + this.baseY, this.pos.z), 1.0 + w);
    if (tw != null && (tb == null || tw <= tb + 0.3)) return { t: tw, weak: true }; if (tb != null) return { t: tb, weak: false }; return null;
  }
  think(dt) {
    const P = G.player; this.cd -= dt; this.vel.set(0, 0, 0);
    if (!this.aware) return;
    this.faceTo(P.pos.x, P.pos.z, 3, dt);
    if (this.cd <= 0 && this.seen && this.distP() < 26) {
      this.vol = (this.vol + 1) % 3;
      this.state = 'charge'; this.stateT = 0; this.cd = 2.5;
      Audio.play('fog', { pos: this.pos, vol: 0.6, rate: 1.6 });
    }
    if (this.state === 'charge') {
      const s = 1.5 + Math.sin(this.stateT * 30) * 0.05 + this.stateT * 0.25; this.root.scale.setScalar(s);
      if (this.eyeMat) this.eyeMat.emissiveIntensity = 3 + this.stateT * 14;
      if (this.stateT > 0.6) { this.state = 'idle'; this.root.scale.setScalar(1.5); if (this.eyeMat) this.eyeMat.emissiveIntensity = 3; this.volley(); }
    }
  }
  volley() {
    const c = new THREE.Vector3(this.pos.x, this.pos.y + this.baseY, this.pos.z);
    const P = G.player; const base = Math.atan2(P.pos.x - c.x, P.pos.z - c.z);
    if (this.vol === 2) {
      for (let k = 0; k < 5; k++) { const a = base + (k - 2) * 0.35; Combat.fire({ pos: c, vel: new THREE.Vector3(Math.sin(a), -0.02, Math.cos(a)).multiplyScalar(9), team: 'enemy', kind: 'orb', dmg: 26, posture: 20, r: 0.35, owner: this, life: 4 }); }
      Audio.play('orb', { pos: c, vol: 0.7, rate: 0.7 });
    } else {
      const n = 14; const off = this.vol * 0.2;
      for (let k = 0; k < n; k++) { const a = base + off + (k / n) * Math.PI * 2; const dy = (P.aimPoint().y - c.y) / Math.max(4, this.distP()); Combat.fire({ pos: c, vel: new THREE.Vector3(Math.sin(a), dy, Math.cos(a)).normalize().multiplyScalar(13), team: 'enemy', kind: 'bolt', dmg: 10, posture: 10, r: 0.16, owner: this, life: 3.5 }); }
      Audio.play('eshot', { pos: c, vol: 0.7, rate: 0.6 });
    }
    FX.sprite(c, { color: 0xff6040, size: 2, life: 0.1, tex: 'glow' });
  }
  onDie() { FX.explosion(this.aimPoint(false), 1.2, 0xff6030); Audio.play('boom1', { pos: this.pos, vol: 0.9 }); this.root.visible = false; this.deathT = 10; }
  place(dt) { if (!this.root) return; this.root.position.set(this.pos.x, this.pos.y + this.baseY, this.pos.z); this.root.rotation.y = this.yaw; }
  integrate() {}
}

// ============================================================================ mechs
class MechEnemy extends Enemy {
  constructor(sp, def, model, scale) {
    super(sp, def);
    this.mech = true; this.canStealth = false;
    this.root = cloneModel(model); this.root.scale.setScalar(scale); this.mats = dressMech(this.root);
    G.scene.add(this.root);
    this.rig = new Rig(this.root, model, false); this.rig.play('Idle');
  }
  onHurt(h) { if (h.kind === 'melee' || h.reflected || h.kind === 'lance') { if (this.state !== 'attack') this.rig.play('HitRecieve_1', { loop: false, speed: 1.4, restart: true, fade: 0.05 }); } }
  onBroken() { this.rig.play('HitRecieve_2', { loop: false, speed: 0.6, restart: true, fade: 0.08 }); FX.puff(this.aimPoint(false), 6, [0.2, 0.2, 0.2], 1, 1.5); }
  onDie(h) {
    this.rig.play('Death', { loop: false, speed: 0.9, restart: true, fade: 0.1 });
    const p = this.aimPoint(false); FX.explosion(p, 1.3, 0xff7030); Audio.play('boomBig', { pos: p, vol: 1 });
    setTimeout(() => { if (this.dead) { FX.explosion(p.clone().add(new THREE.Vector3(0.5, 0.5, 0)), 0.8); Audio.play('boom1', { pos: p, vol: 0.8 }); } }, 350);
  }
  updateDead(dt) { super.updateDead(dt); if (this.deathT < 2 && Math.random() < 0.3) FX.puff(this.aimPoint(false), 1, [0.15, 0.14, 0.13], 0.9, 1.5, 1.2); }
}

export class GunMech extends MechEnemy {
  constructor(sp) {
    super(sp, { kind: 'gunmech', hp: 300, posture: 200, shards: 160, sight: 30, radius: 0.95, dbRange: 3.2 }, 'stan', 0.36);
    this.height = 2.4; this.bodyR = 0.7; this.weakR = 0.32; this.mass = 5; this.weakMul = 2; this.leash = 30;
  }
  weakPos(out) { return out.set(this.pos.x, this.pos.y + 2.05, this.pos.z); }
  think(dt) {
    const P = G.player; this.cd -= dt;
    if (this.state === 'attack') return this.updateAttack(dt);
    if (!this.aware) return this.idleOrReturn(dt, 'Walk', 'Idle');
    navField(...cellOf(P.pos.x, P.pos.z));
    const d = this.distP();
    if (d > 12 || !this.seen) { this.steer(P.pos.x, P.pos.z, 2.2, dt, 4); this.rig.play('Walk', { fade: 0.25 }); }
    else { this.faceTo(P.pos.x, P.pos.z, 5, dt); this.stop(dt); this.rig.play('Idle', { fade: 0.3 }); }
    if (this.cd > 0) return;
    if (d < 3) this.startAttack({ clip: 'Kick', speed: 0.75, dur: 1.2, track: 6, trackUntil: 0.45, hits: [{ t: 0.55, range: 2.4, arc: 100, dmg: 24, posture: 35, pdeflect: 55 }], cd: 1.2 });
    else if (this.seen && Math.random() < 0.5) this.startAttack({ clip: 'Shoot', speed: 0.5, dur: 1.6, track: 6, trackUntil: 0.9, events: [{ t: 0, fn() { this.chargeFx(0xb050ff); } }, { t: 0.95, fn() { this.fireOrb(); } }], cd: rand(1.4, 2.2) });
    else if (this.seen) this.startAttack({ clip: 'Shoot', speed: 0.6, dur: 1.9, track: 6, trackUntil: 1.6, events: [{ t: 0, fn() { this.chargeFx(0xff4030); } }, ...[0.7, 0.9, 1.1, 1.3, 1.5].map((t) => ({ t, fn() { this.spray(); } }))], cd: rand(1.6, 2.4) });
  }
  muzzle() { return new THREE.Vector3(this.pos.x + Math.sin(this.yaw) * 0.9 + Math.cos(this.yaw) * 0.45, this.pos.y + 1.55, this.pos.z + Math.cos(this.yaw) * 0.9 - Math.sin(this.yaw) * 0.45); }
  chargeFx(c) { FX.sprite(this.muzzle(), { color: c, size: 0.4, size1: 1.6, life: 0.8, tex: 'glow' }); Audio.play('fog', { pos: this.pos, vol: 0.5, rate: 1.3 }); }
  fireOrb() {
    const m = this.muzzle(); const d = G.player.aimPoint().clone().sub(m).normalize();
    Combat.fire({ pos: m, vel: d.multiplyScalar(10), team: 'enemy', kind: 'orb', dmg: 34, posture: 25, r: 0.45, owner: this, life: 4 });
    Audio.play('orb', { pos: m, vol: 0.8, rate: 0.6 }); FX.light(m, 0xb050ff, 20, 0.15);
  }
  spray() {
    const m = this.muzzle(); const P = G.player; const base = Math.atan2(P.pos.x - m.x, P.pos.z - m.z);
    for (let k = -1; k <= 1; k++) { const a = base + k * 0.12 + rand(-0.03, 0.03); const dy = (P.aimPoint().y - m.y) / Math.max(3, this.distP()); Combat.fire({ pos: m, vel: new THREE.Vector3(Math.sin(a), dy, Math.cos(a)).normalize().multiplyScalar(22), team: 'enemy', kind: 'bolt', dmg: 10, posture: 10, r: 0.14, owner: this, life: 2.5 }); }
    Audio.play('eshot', { pos: m, vol: 0.6 }); FX.sprite(m, { color: 0xff5040, size: 0.6, life: 0.05 });
  }
}

export class BladeMech extends MechEnemy {
  constructor(sp) {
    super(sp, { kind: 'blademech', hp: 240, posture: 170, shards: 140, sight: 26, radius: 0.8, dbRange: 3 }, 'leela', 0.46);
    this.height = 2.4; this.bodyR = 0.6; this.weakR = 0.3; this.mass = 4;
  }
  weakPos(out) { return out.set(this.pos.x, this.pos.y + 2.15, this.pos.z); }
  think(dt) {
    const P = G.player; this.cd -= dt;
    if (this.state === 'attack') return this.updateAttack(dt);
    if (!this.aware) return this.idleOrReturn(dt, 'Walk', 'Idle');
    navField(...cellOf(P.pos.x, P.pos.z));
    const d = this.distP();
    if (d > 8 || !this.seen) { this.steer(P.pos.x, P.pos.z, 5, dt, 8); this.rig.play('Run', { fade: 0.2 }); }
    else { this.faceTo(P.pos.x, P.pos.z, 8, dt); this.stop(dt); this.rig.play('Idle', { fade: 0.25 }); }
    if (this.cd > 0 || d > 9.5) return;
    if (d < 3.5 && Math.random() < 0.35) this.spin();
    else this.lunge(Math.random() < 0.6 ? 2 : 1);
  }
  lunge(chain) {
    const self = this;
    this.startAttack({ clip: 'SwordSlash', speed: 0.8, dur: 1.15, track: 12, trackUntil: 0.5, lunge: [0.5, 0.72, 16], stopNear: 0.8,
      events: [{ t: 0.0, fn() { FX.sprite(this.aimPoint(false), { color: 0xffffff, size: 0.3, size1: 1.2, life: 0.25 }); Audio.play('ui', { pos: this.pos, vol: 0.4, rate: 1.8 }); } }],
      hits: [{ t: 0.6, win: 0.2, range: 2.4, arc: 100, dmg: 20, posture: 25, pdeflect: 38 }], cd: chain > 1 ? 0.05 : rand(1.2, 2) });
    if (chain > 1) { const a = this.atk; const end = a.dur; a.events.push({ t: end - 0.02, fn() { self.lunge(chain - 1); } }); }
  }
  spin() {
    this.startAttack({ clip: 'Kick', speed: 0.7, dur: 1.4, perilous: true, track: 4, hits: [{ t: 0.75, win: 0.25, range: 3.2, arc: 360, dmg: 28, posture: 30, perilous: 'sweep' }], events: [{ t: 0.75, fn() { FX.ring(this.pos, { color: 0xff7a2a, r0: 0.5, r1: 3.4, life: 0.3 }); Audio.whoosh(0.4, 300, 1500, 0.3); } }], cd: rand(1.2, 1.8) });
  }
}

export const ENEMY_TYPES = { r: Rifleman, c: Cutter, b: Bulwark, t: Turret, m: GunMech, l: BladeMech };
