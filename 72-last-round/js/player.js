// The Revenant: third-person gunner with soulslike verbs.
import * as THREE from 'three';
import { G, clamp, lerp, damp, dampAngle, angDiff, rand, hitstop, slowmo } from './state.js';
import { Input } from './input.js';
import { Rig, makeMannequin, dressMannequin, rotateBoneWorld, UP, flashMats } from './character.js';
import { groundAt, resolveCircle } from './level.js';
import { Combat } from './combat.js';
import { FX } from './fx.js';
import { Audio } from './audio.js';

export const WEAPONS = {
  carbine: { id: 'carbine', name: 'PULSE CARBINE', rate: 9, dmg: 6, posture: 3, heat: 4.2, spread: 0.01, speed: 80, sfx: 'shot1' },
  spread: { id: 'spread', name: 'SPREAD GUN', rate: 3.6, dmg: 6, posture: 4, heat: 10, pellets: 5, fan: 0.15, speed: 62, sfx: 'spread' },
  lance: { id: 'lance', name: 'LASER LANCE', charge: 0.55, dmg: 60, posture: 50, heat: 36, sfx: 'lance' },
};

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Vector3();
const RIGHT = new THREE.Vector3();
const HURT_C = new THREE.Color(1, 0.1, 0.05);

function buildGun(big = true) {
  const g = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x1d1f24, metalness: 0.85, roughness: 0.32 });
  const mid = new THREE.MeshStandardMaterial({ color: 0x4a4d55, metalness: 0.9, roughness: 0.25 });
  const glow = new THREE.MeshStandardMaterial({ color: 0x220800, emissive: 0xff5a18, emissiveIntensity: 2.5 });
  const s = big ? 1 : 0.8;
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x * s, y * s, z * s); m.scale.setScalar(s); m.castShadow = true; g.add(m); return m; };
  add(new THREE.BoxGeometry(0.06, 0.34, 0.1), dark, 0, 0.1, 0.035);           // frame (forward = +Y, up = +Z)
  add(new THREE.BoxGeometry(0.045, 0.07, 0.15), dark, 0, -0.03, -0.05);       // grip
  const bar = add(new THREE.CylinderGeometry(0.03, 0.034, 0.26, 10), mid, 0, 0.33, 0.06); // barrel (cylinder axis = Y)
  add(new THREE.BoxGeometry(0.066, 0.2, 0.025), glow, 0, 0.12, 0.09);        // heat strip top
  const v1 = add(new THREE.BoxGeometry(0.068, 0.05, 0.05), glow, 0, 0.2, 0.02); // vent
  add(new THREE.BoxGeometry(0.012, 0.38, 0.035), mid, 0, 0.36, -0.02);       // under-blade
  const edge = add(new THREE.BoxGeometry(0.014, 0.38, 0.008), glow, 0, 0.36, -0.04);
  const muzzle = new THREE.Object3D(); muzzle.position.set(0, 0.48 * s, 0.06 * s); g.add(muzzle);
  g.userData = { muzzle, glow, edge };
  return g;
}

export class Player {
  constructor(scene) {
    this.root = makeMannequin();
    this.mats = dressMannequin(this.root, {
      body: { color: 0x2a2d33, metal: 0.75, rough: 0.38 },
      joints: { color: 0x150500, emissive: 0xff4a12, ei: 2.2, metal: 0.2, rough: 0.6 },
    });
    scene.add(this.root);
    this.rig = new Rig(this.root, 'mannequin', true);
    this.b = this.rig.bones;
    this.gun = buildGun(true);
    this.b.hand_r.add(this.gun);
    this.gun.position.set(0.0, 0.05, 0.02);
    this.gun.rotation.set(0, 0, 0);
    this.muzzle = this.gun.userData.muzzle;
    // visor strip on the head
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.025, 0.03), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff7a30, emissiveIntensity: 4 }));
    this.b.Head.add(visor); visor.position.set(0, 0.1, 0.1);
    this.buildScarf(scene);
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.yaw = 0; this.lowerTwist = 0; this.lean = 0; this.recoil = 0; this.flip = 0;
    this.radius = 0.38;
    this.resetStats(true);
    this.reset(new THREE.Vector3(0, 0, 0), 0);
  }

  resetStats(full) {
    this.lv = { vigor: 0, endurance: 0, firepower: 0 };
    this.stimMax = 3; this.grenMax = 3; this.shards = 0;
    this.weapons = ['carbine']; this.wi = 0; this.heat = { carbine: 0, spread: 0, lance: 0 }; this.vent = 0;
  }
  get hpMax() { return 100 + this.lv.vigor * 14; }
  get stMax() { return 100 + this.lv.endurance * 14; }
  get dmgMul() { return 1 + this.lv.firepower * 0.12; }
  get weapon() { return WEAPONS[this.weapons[this.wi]]; }

  reset(p, yaw) {
    this.pos.copy(p); this.vel.set(0, 0, 0); this.yaw = yaw;
    this.hp = this.hpMax; this.st = this.stMax; this.posture = 0; this.focus = this.focus ?? 0;
    this.stims = this.stimMax; this.grenades = Math.max(this.grenades ?? 2, 2);
    this.dead = false; this.state = 'move'; this.stateT = 0; this.air = false; this.iframe = 0;
    this.combatT = 0; this.deflectT = 0; this.guard = false; this.stRegen = 0; this.postureRegen = 0;
    this.fireCd = 0; this.charge = 0; this.comboStep = 0; this.comboQueued = false; this.crouch = false;
    for (const k in this.heat) this.heat[k] = 0; this.vent = 0;
    this.root.visible = true; this.root.rotation.set(0, yaw, 0);
    this.rig.play('Idle_Loop', { instant: true });
    this.scarfReset = true;
  }

  // ---------------------------------------------------------------- scarf (verlet ribbon)
  buildScarf(scene) {
    this.scarfN = 12;
    this.scarfP = []; this.scarfO = [];
    for (let i = 0; i < this.scarfN; i++) { this.scarfP.push(new THREE.Vector3()); this.scarfO.push(new THREE.Vector3()); }
    const geo = new THREE.BufferGeometry();
    this.scarfPos = new Float32Array(this.scarfN * 2 * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(this.scarfPos, 3));
    const idx = []; for (let i = 0; i < this.scarfN - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    geo.setIndex(idx);
    const mat = new THREE.MeshStandardMaterial({ color: 0xa5140f, roughness: 0.85, metalness: 0, side: THREE.DoubleSide, emissive: 0x3a0300, emissiveIntensity: 0.6 });
    this.scarf = new THREE.Mesh(geo, mat); this.scarf.frustumCulled = false; this.scarf.castShadow = true;
    scene.add(this.scarf);
    // neck wrap
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.035, 6, 14), mat);
    this.b.neck_01.add(wrap); wrap.rotation.x = Math.PI / 2; wrap.position.set(0, 0.03, 0);
  }
  updateScarf(dt) {
    const neck = this.b.neck_01; neck.getWorldPosition(_v);
    const back = _w.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const anchor = _m.copy(_v).addScaledVector(back, 0.1).add(new THREE.Vector3(0, -0.02, 0));
    const seg = 0.085;
    if (this.scarfP[1].distanceTo(anchor) > 2) this.scarfReset = true;
    if (this.scarfReset) { this.scarfReset = false; for (let i = 0; i < this.scarfN; i++) { this.scarfP[i].copy(anchor).addScaledVector(back, i * seg); this.scarfO[i].copy(this.scarfP[i]); } }
    const d = Math.min(dt, 1 / 30);
    const wind = new THREE.Vector3(Math.sin(G.time * 1.3) * 0.8 + 0.6, 0.5 * Math.sin(G.time * 3.1), Math.cos(G.time * 0.9) * 0.8);
    this.scarfP[0].copy(anchor); this.scarfO[0].copy(anchor);
    for (let i = 1; i < this.scarfN; i++) {
      const p = this.scarfP[i], o = this.scarfO[i];
      const vx = (p.x - o.x) * 0.93, vy = (p.y - o.y) * 0.93, vz = (p.z - o.z) * 0.93;
      o.copy(p);
      p.x += vx + (wind.x - this.vel.x * 0.15) * d * d * 3; p.y += vy - 9.8 * d * d * 0.55 + wind.y * d * d; p.z += vz + (wind.z - this.vel.z * 0.15) * d * d * 3;
    }
    for (let it = 0; it < 4; it++) {
      for (let i = 1; i < this.scarfN; i++) {
        const a = this.scarfP[i - 1], b = this.scarfP[i]; _v.subVectors(b, a); const l = _v.length() || 1e-4;
        const k = (l - seg) / l; if (i === 1) b.addScaledVector(_v, -k); else { a.addScaledVector(_v, k * 0.5); b.addScaledVector(_v, -k * 0.5); }
      }
      // keep out of the torso
      this.b.spine_03.getWorldPosition(_w);
      for (let i = 2; i < this.scarfN; i++) { const p = this.scarfP[i]; _v.subVectors(p, _w); const l = _v.length(); if (l < 0.24) p.addScaledVector(_v, (0.24 - l) / (l || 1)); const fl = this.pos.y + 0.05; if (p.y < fl) p.y = fl; }
    }
    const side = RIGHT.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    for (let i = 0; i < this.scarfN; i++) {
      const w = 0.045 * (1 - i / this.scarfN * 0.5); const p = this.scarfP[i];
      this.scarfPos.set([p.x - side.x * w, p.y, p.z - side.z * w, p.x + side.x * w, p.y - 0.01, p.z + side.z * w], i * 6);
    }
    this.scarf.geometry.attributes.position.needsUpdate = true; this.scarf.geometry.computeVertexNormals();
  }

  // ---------------------------------------------------------------- helpers
  setState(s) { this.state = s; this.stateT = 0; }
  inCombat() { return this.combatT > 0 || this.guard || !!G.lock || this.charge > 0; }
  canAct() { return ['move'].includes(this.state) || (this.state === 'jump'); }
  aimPoint() { return _v.set(this.pos.x, this.pos.y + 1.1, this.pos.z); }
  muzzlePos(out) { this.muzzle.getWorldPosition(out); return out; }
  spendSt(n) { if (this.st <= 0) return false; this.st -= n; this.stRegen = 0.55; return true; }

  moveInput() {
    const f = (Input.down('KeyW') ? 1 : 0) - (Input.down('KeyS') ? 1 : 0);
    const r = (Input.down('KeyD') ? 1 : 0) - (Input.down('KeyA') ? 1 : 0);
    const y = G.cam.yaw;
    const fx = -Math.sin(y), fz = -Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y);
    const v = new THREE.Vector2(fx * f + rx * r, fz * f + rz * r);
    if (v.lengthSq() > 1) v.normalize();
    return v;
  }
  aimYaw() {
    if (G.lock && !G.lock.dead) { const t = G.lock.pos; return Math.atan2(t.x - this.pos.x, t.z - this.pos.z); }
    const d = G.aim.dir; return Math.atan2(d.x, d.z);
  }

  // ---------------------------------------------------------------- main update
  update(dt) {
    this.stateT += dt;
    this.combatT = Math.max(0, this.combatT - dt);
    this.iframe = Math.max(0, this.iframe - dt);
    this.deflectT = Math.max(0, this.deflectT - dt);
    this.fireCd -= dt; this.recoil = Math.max(0, this.recoil - dt * 7);
    this.hurtFlash = Math.max(0, (this.hurtFlash || 0) - dt * 3);
    if (this.hurtFlash > 0) { flashMats(this.mats, HURT_C, this.hurtFlash * 1.5); this.flashOn = true; } else if (this.flashOn) { flashMats(this.mats, HURT_C, 0); this.flashOn = false; }
    // stamina / posture regen
    this.stRegen -= dt; if (this.stRegen <= 0 && this.state !== 'sprint') this.st = Math.min(this.stMax, this.st + 42 * dt);
    this.postureRegen -= dt; if (this.postureRegen <= 0) this.posture = Math.max(0, this.posture - (this.guard ? 14 : 26) * dt);
    // heat
    const w = this.weapon;
    for (const k in this.heat) { if (this.vent > 0 && k === w.id) continue; if (this.fireCd < -0.3 || k !== w.id) this.heat[k] = Math.max(0, this.heat[k] - 48 * dt); }
    if (this.vent > 0) { this.vent -= dt; this.heat[w.id] = Math.max(0, this.heat[w.id] - 75 * dt); if (Math.random() < 0.4) { this.muzzlePos(_v); FX.puff(_v, 1, [0.5, 0.5, 0.5], 0.25, 0.5, 0.6, 0.05); } }
    this.gun.userData.glow.emissiveIntensity = 1.2 + (this.heat[w.id] / 100) * 6 + (this.charge > 0 ? 6 * Math.min(1, this.charge / WEAPONS.lance.charge) : 0);

    if (this.dead) { this.updateDead(dt); this.animate(dt); return; }
    if (G.state === 'play') this.handleInput(dt);
    this.physics(dt);
    this.animate(dt);
  }

  handleInput(dt) {
    const mv = this.moveInput();
    const st = this.state;
    const free = st === 'move' || st === 'sprint';
    // weapon swap
    if (free && (Input.pressed('Digit1') || Input.pressed('Digit2') || Input.mouse.wheel)) {
      const before = this.wi;
      if (Input.pressed('Digit1')) this.wi = 0; else if (Input.pressed('Digit2')) this.wi = Math.min(1, this.weapons.length - 1); else this.wi = (this.wi + 1) % this.weapons.length;
      if (this.wi !== before) { Audio.play('click', { vol: 0.5 }); this.vent = 0; this.charge = 0; G.ui?.flashWeapon(); }
    }
    // guard / deflect
    const rmb = Input.down('Mouse2');
    if (Input.pressed('Mouse2') && (free || st === 'melee' && this.stateT > 0.2)) {
      const now = G.realTime; this.defPresses = (this.defPresses || []).filter((t) => now - t < 0.9); this.defPresses.push(now);
      this.deflectT = Math.max(0.085, 0.2 - 0.04 * (this.defPresses.length - 1));
      if (st === 'melee') this.setState('move');
      this.rig.playUpper('Sword_Block', { loop: false, speed: 2.2, restart: true, fade: 0.05 });
      Audio.whoosh(0.15, 900, 2600, 0.12);
    }
    this.guard = rmb && free;
    if (this.guard) this.combatT = Math.max(this.combatT, 0.3);

    // dodge (tap) / sprint (hold)
    if (Input.pressed('ShiftLeft') || Input.pressed('ShiftRight')) this.shiftT = 0;
    if (Input.down('ShiftLeft') || Input.down('ShiftRight')) this.shiftT = (this.shiftT ?? 0) + dt;
    const shiftUp = Input.released('ShiftLeft') || Input.released('ShiftRight');
    if (shiftUp && this.shiftT < 0.22 && (free || this.dodgeCancel()) && !this.air) this.startDodge(mv);
    if (this.dodgeBuffered && (free || this.dodgeCancel()) && !this.air) { this.dodgeBuffered = false; this.startDodge(mv); }
    if (shiftUp && this.shiftT < 0.22 && !free && !this.dodgeCancel()) this.dodgeBuffered = this.state === 'dodge' || this.state === 'melee';
    const wantSprint = (Input.down('ShiftLeft') || Input.down('ShiftRight')) && this.shiftT >= 0.22 && mv.lengthSq() > 0.1 && this.st > 1 && !this.guard;
    if (this.state === 'move' || this.state === 'sprint') this.setStateSoft(wantSprint ? 'sprint' : 'move');

    // jump
    if (Input.pressed('Space')) this.jumpBuf = 0.15;
    this.jumpBuf = Math.max(0, (this.jumpBuf || 0) - dt);
    if (this.jumpBuf > 0 && (free || this.dodgeCancel()) && (!this.air || this.coyote > 0)) { this.jumpBuf = 0; this.startJump(mv); }

    // fire
    const canShoot = free || (st === 'jump');
    if (canShoot && this.vent <= 0) this.handleFire(dt);
    else this.charge = 0;

    // melee / deathblow
    if (Input.pressed('KeyF')) {
      const db = this.findDeathblow();
      if (db && (free || st === 'melee' || st === 'jump')) this.startDeathblow(db);
      else if (free && this.st > 0) this.startMelee(0);
      else if (st === 'melee') this.comboQueued = true;
    }
    // stim
    if (Input.pressed('KeyR') && free && this.stims > 0 && this.hp < this.hpMax) { this.setState('drink'); this.healed = false; this.rig.playUpper('Consume', { loop: false, speed: 1.35, restart: true, fade: 0.1 }); Audio.play('glass', { vol: 0.4, rate: 1.4 }); }
    // grenade
    if (Input.pressed('KeyG') && free && this.grenades > 0) { this.setState('throw'); this.thrown = false; this.rig.playUpper('OverhandThrow', { loop: false, speed: 1.7, restart: true, fade: 0.08 }); }
    // overdrive
    if (Input.pressed('KeyQ') && free && this.focus >= 1) this.startOverdrive();
    // interact
    if (Input.pressed('KeyE') && free) G.world.interact(this);
  }
  setStateSoft(s) { if (this.state !== s) { this.state = s; } }
  dodgeCancel() { return (this.state === 'melee' && this.stateT > 0.18) || (this.state === 'hit' && this.stateT > 0.25) || (this.state === 'drink' && !this.healed) || (this.state === 'dodge' && this.stateT > 0.5); }

  handleFire(dt) {
    const w = this.weapon; const lmb = Input.down('Mouse0');
    if (w.id === 'lance') {
      if (lmb) { this.charge += dt; this.combatT = 0.8; if (this.charge > 0.05 && ((this.charge * 20) | 0) % 3 === 0) { this.muzzlePos(_v); FX.embers(_v, 1, [1, 0.5, 0.2], 0.05, 0.2, 0.08, 0.2); } if (Math.abs(this.charge - w.charge) < dt) Audio.play('beep', { vol: 0.4, rate: 1.6 }); }
      else if (this.charge > 0) { this.fireLance(Math.min(1, this.charge / w.charge)); this.charge = 0; }
      return;
    }
    if (lmb && this.fireCd <= 0) {
      this.fireCd = 1 / w.rate; this.combatT = 0.9;
      if (this.combatAimReady()) this.fireBullet(w);
      else this.fireCd = 0.02; // wait for the body to face the aim
    }
  }
  combatAimReady() { return Math.abs(angDiff(this.yaw, this.aimYaw())) < 0.6 || this.state === 'jump'; }
  fireBullet(w) {
    this.muzzlePos(_v);
    const target = G.aim.point;
    const dir = _w.subVectors(target, _v);
    if (dir.length() < 1.5 || dir.dot(G.aim.dir) < 0) dir.copy(G.aim.dir);
    dir.normalize();
    const n = w.pellets || 1;
    for (let k = 0; k < n; k++) {
      const d = dir.clone();
      if (n > 1) { const a = (k - (n - 1) / 2) * w.fan; d.applyAxisAngle(UP, a); }
      d.x += rand(-w.spread || 0, w.spread || 0); d.y += rand(-w.spread || 0, w.spread || 0); d.normalize();
      Combat.fire({ pos: _v, vel: d.multiplyScalar(w.speed), team: 'player', kind: w.id === 'spread' ? 'spread' : 'bolt', dmg: w.dmg * this.dmgMul, posture: w.posture, r: w.id === 'spread' ? 0.09 : 0.07, life: 1.6, len: 5 });
    }
    this.heat[w.id] += w.heat; if (this.heat[w.id] >= 100) { this.heat[w.id] = 100; this.vent = 1.4; Audio.play('shield', { vol: 0.5, rate: 0.7 }); G.ui?.banner('OVERHEAT', 0.8, 'small'); }
    this.recoil = Math.min(1, this.recoil + (w.id === 'spread' ? 1 : 0.55));
    FX.sprite(_v, { color: 0xffc080, size: w.id === 'spread' ? 0.7 : 0.45, size1: 0.2, life: 0.05 });
    FX.light(_v, 0xffa050, w.id === 'spread' ? 14 : 8, 0.05, 8);
    Audio.play(w.sfx, { vol: w.id === 'spread' ? 0.5 : 0.32, rate: w.id === 'spread' ? 1 : 1.05 });
    G.cam.kick(w.id === 'spread' ? 0.012 : 0.004);
  }
  fireLance(power) {
    const w = WEAPONS.lance; this.combatT = 1;
    this.muzzlePos(_v); const from = _v.clone();
    const dir = _w.subVectors(G.aim.point, from); if (dir.length() < 1.5 || dir.dot(G.aim.dir) < 0) dir.copy(G.aim.dir); dir.normalize();
    const full = power >= 0.99;
    const dmg = (full ? w.dmg : 14) * this.dmgMul, post = full ? w.posture : 6;
    const end = Combat.rayHit(from, dir, 70, full ? 0.35 : 0.15, (e, weak) => {
      e.takeHit({ dmg, posture: post, weak, dir: dir.clone(), pos: e.aimPoint(weak).clone(), kind: 'lance' });
    }, full);
    const to = from.clone().addScaledVector(dir, end);
    Combat.beam(from, to, full ? 0xff8a30 : 0xffc070, full ? 0.12 : 0.04, full ? 0.35 : 0.1);
    FX.sparks(to, dir.clone().multiplyScalar(-0.6), full ? 18 : 5, [1, 0.6, 0.3], 7);
    FX.sprite(from, { color: 0xffa050, size: full ? 1.2 : 0.4, life: 0.1 });
    FX.light(from, 0xff9040, full ? 40 : 8, 0.12);
    if (full) { Audio.play('lance', { vol: 0.8 }); G.cam.kick(0.03); FX.shake(0.15); this.recoil = 1; } else Audio.play('shot2', { vol: 0.3, rate: 1.4 });
    this.heat.lance += full ? w.heat : 6; if (this.heat.lance >= 100) { this.heat.lance = 100; this.vent = 1.4; G.ui?.banner('OVERHEAT', 0.8, 'small'); }
  }

  startDodge(mv) {
    if (this.st < 1) { G.ui?.noStamina(); return; }
    this.spendSt(22);
    let dir;
    if (mv.lengthSq() > 0.05) dir = new THREE.Vector2(mv.x, mv.y).normalize();
    else { dir = new THREE.Vector2(-Math.sin(this.yaw), -Math.cos(this.yaw)); }
    this.dodgeDir = dir; this.yaw = Math.atan2(dir.x, dir.y);
    this.setState('dodge'); this.dodgeStart = G.time;
    this.rig.play('Roll', { loop: false, speed: 1.75, restart: true, fade: 0.06 });
    this.guard = false; this.charge = 0;
    Audio.whoosh(0.28, 400, 1800, 0.28); Audio.play('dash', { vol: 0.25, rate: 1.6 });
    this.ghostT = 0;
  }
  startJump(mv) {
    this.vel.y = 8.2; this.air = true; this.coyote = 0;
    this.flipping = mv.lengthSq() > 0.2; this.flip = 0;
    this.setState('jump');
    this.rig.play(this.flipping ? 'NinjaJump_Idle_Loop' : 'Jump_Start', { loop: this.flipping, speed: this.flipping ? 1.2 : 1.6, restart: true, fade: 0.08 });
    Audio.whoosh(0.18, 300, 1200, 0.2);
    if (this.flipping) { const d = mv.clone().normalize(); this.vel.x = d.x * 7.2; this.vel.z = d.y * 7.2; }
  }
  startMelee(step) {
    this.spendSt(12);
    this.setState('melee'); this.comboStep = step; this.comboQueued = false; this.meleeHit = new Set();
    const clip = ['Sword_Regular_A', 'Sword_Regular_B', 'Sword_Regular_C'][step];
    this.meleeClip = clip;
    this.rig.play(clip, { loop: false, speed: step === 2 ? 1.5 : 1.35, restart: true, fade: 0.06 });
    // face lock target or aim
    this.yaw = G.lock && !G.lock.dead ? this.aimYaw() : (this.moveInput().lengthSq() > 0.1 ? Math.atan2(this.moveInput().x, this.moveInput().y) : this.aimYaw());
    Audio.whoosh(0.32, 500, 2600, 0.2);
  }
  meleeWindow() { const p = this.rig.progress(this.meleeClip); return this.comboStep === 2 ? p > 0.3 && p < 0.55 : p > 0.35 && p < 0.75; }
  findDeathblow() {
    let best = null, bd = 1e9;
    for (const e of G.enemies) {
      if (e.dead || !e.active) continue;
      const d = e.pos.distanceTo(this.pos) - e.radius;
      const can = e.broken > 0 || (e.canStealth && !e.aware && this.behind(e));
      if (can && d < (e.deathblowRange || 2.6) && d < bd) { best = e; bd = d; }
    }
    return best;
  }
  behind(e) { const fx = Math.sin(e.yaw), fz = Math.cos(e.yaw); const dx = this.pos.x - e.pos.x, dz = this.pos.z - e.pos.z; return (fx * dx + fz * dz) < -0.3 * Math.hypot(dx, dz); }
  startDeathblow(e) {
    this.setState('deathblow'); this.dbTarget = e; this.iframe = 1.6;
    const a = Math.atan2(e.pos.x - this.pos.x, e.pos.z - this.pos.z); this.yaw = a;
    const stand = e.radius + 0.9;
    this.dbFrom = this.pos.clone(); this.dbTo = new THREE.Vector3(e.pos.x - Math.sin(a) * stand, this.pos.y, e.pos.z - Math.cos(a) * stand);
    this.rig.play('Sword_Dash_RM', { loop: false, speed: 1.6, restart: true, fade: 0.05 });
    e.onDeathblowStart?.(this);
    slowmo(0.55, 0.35); Audio.whoosh(0.4, 300, 3000, 0.3);
  }
  startOverdrive() {
    this.setState('overdrive'); this.odPips = Math.floor(this.focus); this.focus -= this.odPips; this.odFired = false;
    this.rig.play('Spell_Simple_Shoot', { loop: false, speed: 1.1, restart: true, fade: 0.08 });
    slowmo(0.35, 0.45); Audio.play('shield', { vol: 0.7, rate: 0.5 }); Audio.tone(110, 0.5, 0.2, 'sawtooth', 3);
    this.iframe = 0.6;
  }
  fireOverdrive() {
    const n = this.odPips; this.muzzlePos(_v); const from = _v.clone();
    const dir = _w.subVectors(G.aim.point, from); if (dir.length() < 2) dir.copy(G.aim.dir); dir.normalize();
    const width = 0.5 + n * 0.45;
    const end = Combat.rayHit(from, dir, 70, width, (e, weak) => e.takeHit({ dmg: 55 * n * this.dmgMul, posture: 70 * n, weak, dir: dir.clone(), pos: e.aimPoint(weak).clone(), kind: 'overdrive' }), true);
    const to = from.clone().addScaledVector(dir, end);
    Combat.beam(from, to, 0xff7020, width * 0.5, 0.6); Combat.beam(from, to, 0xffe0a0, width * 0.2, 0.45);
    for (let d = 0; d < end; d += 1.5) FX.embers(_w.copy(from).addScaledVector(dir, d), 2, [1, 0.5, 0.15], 0.3 * n, 1.5, 0.2, 0.8);
    FX.sparks(to, dir.clone().multiplyScalar(-0.5), 30, [1, 0.6, 0.2], 10);
    FX.light(from, 0xff8030, 120, 0.5, 30); FX.shake(0.5); hitstop(0.05);
    // clear bolts in the path
    for (const q of Combat.list) if (q.team === 'enemy') { _m.subVectors(q.pos, from); const t = _m.dot(dir); if (t > 0 && t < end && _m.addScaledVector(dir, -t).length() < width + 0.5) { q.life = 0; } }
    Audio.play('boomBig', { vol: 0.9, rate: 1.3 }); Audio.play('lance', { vol: 1, rate: 0.6 });
    G.cam.kick(0.06);
  }

  // ---------------------------------------------------------------- damage
  receiveHit(h) {
    if (this.dead || G.state !== 'play') return 'dodge';
    if (this.state === 'deathblow' || this.state === 'rest') return 'dodge';
    // dodge i-frames
    if (this.state === 'dodge' && this.stateT > 0.02 && this.stateT < 0.42) {
      if (G.time - this.dodgeStart < 0.22 && !this.perfectUsed) this.perfectDodge();
      return 'dodge';
    }
    if (this.iframe > 0) return 'dodge';
    const front = h.pos ? this.facing(h.pos) : true;
    if (h.deflectable && front && this.deflectT > 0 && this.canGuardState()) {
      this.deflectT = 0; // one deflect per press... but allow bursts within window
      this.deflectT = Math.max(0, this.defPresses?.length > 2 ? 0 : 0.06);
      this.posture = Math.min(99, this.posture + h.posture * 0.15); this.postureRegen = 0.6;
      this.focus = Math.min(3, this.focus + 0.25);
      G.stats.deflects++;
      this.rig.playUpper('Sword_Block', { loop: false, speed: 2.6, restart: true, fade: 0.03 });
      const mp = this.muzzlePos(_v).clone();
      FX.sparks(mp, h.dir ? h.dir.clone().multiplyScalar(-1) : null, 16, [1, 0.85, 0.4], 9, 0.7, 0.13);
      FX.sprite(mp, { color: 0xffe0a0, size: 1.1, size1: 0.3, life: 0.1 });
      FX.light(mp, 0xffd080, 25, 0.1);
      Audio.play(['clang1', 'clang2', 'clang3'][(Math.random() * 3) | 0], { vol: 0.8, rate: 1.1 });
      hitstop(h.kind === 'melee' ? 0.07 : 0.035);
      G.cam.kick(0.01);
      G.ui?.deflectFlash();
      return 'deflect';
    }
    if (h.deflectable && front && this.guard && this.canGuardState()) {
      this.posture += h.posture; this.postureRegen = 1.0;
      const mp = this.muzzlePos(_v).clone();
      FX.sparks(mp, null, 7, [1, 0.6, 0.3], 5);
      Audio.play('metal', { vol: 0.5, rate: 1.2 });
      this.rig.playUpper('Sword_Block', { loop: false, speed: 3, restart: true, fade: 0.03, startAt: 0.2 });
      if (this.posture >= 100) { this.guardBreak(); }
      return 'guard';
    }
    // take damage
    this.hp -= h.dmg; this.posture = Math.min(100, this.posture + h.posture * 0.4); this.postureRegen = 1.2;
    this.hurtFlash = 1; G.ui?.hurt(h.dmg);
    Audio.play(Math.random() < 0.5 ? 'hit1' : 'hit2', { vol: 0.7 });
    FX.sparks(_v.set(this.pos.x, this.pos.y + 1.2, this.pos.z), null, 10, [1, 0.2, 0.1], 5);
    FX.shake(Math.min(0.5, 0.15 + h.dmg / 80)); hitstop(0.04);
    this.charge = 0; this.guard = false;
    if (this.hp <= 0) { this.die(); return 'hit'; }
    const heavy = h.dmg >= 28 || h.kind === 'blast' || h.kind === 'ring' || h.kind === 'beam' || h.kind === 'thrust';
    if (heavy) {
      this.setState('down'); this.iframe = 0.9;
      if (h.pos) { const a = Math.atan2(h.pos.x - this.pos.x, h.pos.z - this.pos.z); this.yaw = a; this.vel.x = -Math.sin(a) * 6; this.vel.z = -Math.cos(a) * 6; }
      this.rig.play('Hit_Knockback', { loop: false, speed: 1.2, restart: true, fade: 0.05 });
    } else {
      this.setState('hit'); this.iframe = 0.3;
      this.rig.play(Math.random() < 0.5 ? 'Hit_Chest' : 'Hit_Head', { loop: false, speed: 1.3, restart: true, fade: 0.05 });
    }
    return 'hit';
  }
  canGuardState() { return this.state === 'move' || this.state === 'sprint' || this.state === 'melee'; }
  facing(p) { const dx = p.x - this.pos.x, dz = p.z - this.pos.z; const l = Math.hypot(dx, dz) || 1; return (Math.sin(this.yaw) * dx + Math.cos(this.yaw) * dz) / l > -0.35; }
  guardBreak() {
    this.posture = 40; this.setState('broken'); this.iframe = 0; this.guard = false;
    this.rig.play('Idle_Shield_Break', { loop: false, speed: 1.1, restart: true, fade: 0.05 });
    Audio.play('clang3', { vol: 1, rate: 0.7 }); FX.shake(0.3); G.ui?.banner('GUARD BROKEN', 0.9, 'small');
  }
  perfectDodge() {
    this.perfectUsed = true;
    this.focus = Math.min(3, this.focus + 1); G.stats.perfect++;
    slowmo(0.45, 0.28);
    FX.ghost(this.rig, 0x60d0ff, 0.6);
    Audio.play('warp', { vol: 0.6, rate: 1.5 }); Audio.tone(880, 0.25, 0.08, 'sine', 0.5);
    G.ui?.perfect();
  }
  die() {
    this.dead = true; this.setState('dead'); this.hp = 0;
    this.rig.play('Death01', { loop: false, speed: 1, restart: true, fade: 0.1 });
    slowmo(1.2, 0.35); Audio.play('boom2', { vol: 0.5, rate: 0.6 });
    G.game.onPlayerDeath();
  }
  updateDead(dt) { this.vel.x = damp(this.vel.x, 0, 6, dt); this.vel.z = damp(this.vel.z, 0, 6, dt); this.physics(dt); }

  // ---------------------------------------------------------------- physics & state timing
  physics(dt) {
    const s = this.state; const mv = this.dead || G.state !== 'play' ? new THREE.Vector2() : this.moveInput();
    let speed = 0, accel = 45, face = null;
    const combat = this.inCombat();
    if (s === 'move' || s === 'sprint') {
      speed = s === 'sprint' ? 8.6 : combat ? 4.6 : 6.2;
      if (this.guard) speed = 3.0;
      if (s === 'sprint') { this.st -= 15 * dt; this.stRegen = 0.5; if (this.st <= 0) { this.st = 0; this.state = 'move'; } }
      if (combat) face = this.aimYaw(); else if (mv.lengthSq() > 0.01) face = Math.atan2(mv.x, mv.y);
    } else if (s === 'dodge') {
      const t = this.stateT; const sp = t < 0.36 ? 13 * (1 - t / 0.5) + 3 : 2.5;
      this.vel.x = this.dodgeDir.x * sp; this.vel.z = this.dodgeDir.y * sp; accel = 0;
      this.ghostT = (this.ghostT || 0) - dt; if (this.ghostT <= 0 && t < 0.35) { this.ghostT = 0.08; FX.ghost(this.rig, 0xff6a2a, 0.3); }
      if (t > 0.62) { this.state = 'move'; this.perfectUsed = false; }
    } else if (s === 'jump') {
      speed = this.flipping ? 0 : 5; accel = 10;
      if (combat) face = this.aimYaw(); else if (mv.lengthSq() > 0.01 && !this.flipping) face = Math.atan2(mv.x, mv.y);
      if (this.flipping) { face = Math.atan2(this.vel.x, this.vel.z); if (mv.lengthSq() > 0.01) { this.vel.x += mv.x * 8 * dt; this.vel.z += mv.y * 8 * dt; } }
    } else if (s === 'melee') {
      const p = this.rig.progress(this.meleeClip);
      const lunge = p > 0.2 && p < 0.5 ? 5.5 : 0;
      this.vel.x = Math.sin(this.yaw) * lunge; this.vel.z = Math.cos(this.yaw) * lunge; accel = 0;
      if (G.lock && !G.lock.dead) { const d = G.lock.pos.distanceTo(this.pos) - G.lock.radius; if (d < 1.4) { this.vel.x = 0; this.vel.z = 0; } face = this.aimYaw(); }
      if (this.meleeWindow()) this.meleeHitCheck();
      if (p > 0.62 && this.comboQueued && this.comboStep < 2 && this.st > 0) this.startMelee(this.comboStep + 1);
      else if (p >= 0.98) this.setState('move');
    } else if (s === 'deathblow') {
      const t = Math.min(1, this.stateT / 0.35);
      if (this.dbTo) { this.pos.x = lerp(this.dbFrom.x, this.dbTo.x, t); this.pos.z = lerp(this.dbFrom.z, this.dbTo.z, t); }
      this.vel.set(0, this.vel.y, 0); accel = 0;
      if (this.stateT > 0.33 && !this.dbDone) { this.dbDone = true; this.dbTarget.deathblow(this); }
      if (this.rig.progress('Sword_Dash_RM') > 0.92 || this.stateT > 1.1) { this.dbDone = false; this.setState('move'); }
    } else if (s === 'drink') {
      speed = 1.6; if (mv.lengthSq() > 0.01) face = Math.atan2(mv.x, mv.y);
      const p = this.rig.progress('Consume', true);
      if (!this.healed && p > 0.55) { this.healed = true; this.stims--; this.hp = Math.min(this.hpMax, this.hp + 55); Audio.play('pickup', { vol: 0.5, rate: 0.8 }); FX.embers(this.aimPoint(), 14, [1, 0.6, 0.2], 0.4, 2, 0.12, 0.8); G.ui?.healFlash(); }
      if (p > 0.95) this.setState('move');
    } else if (s === 'throw') {
      speed = 2.5; face = this.aimYaw();
      const p = this.rig.progress('OverhandThrow', true);
      if (!this.thrown && p > 0.42) { this.thrown = true; this.throwGrenade(); }
      if (p > 0.9) this.setState('move');
    } else if (s === 'overdrive') {
      face = this.aimYaw(); accel = 30;
      if (!this.odFired && this.stateT > 0.32) { this.odFired = true; this.fireOverdrive(); }
      if (this.stateT > 0.85) this.setState('move');
    } else if (s === 'hit') { accel = 10; if (this.stateT > 0.38) this.setState('move'); }
    else if (s === 'down') { accel = 6; if (this.stateT > 0.7 && this.rig.full !== 'LayToIdle') this.rig.play('LayToIdle', { loop: false, speed: 1.6, restart: true, fade: 0.15 }); if (this.stateT > 1.5) this.setState('move'); }
    else if (s === 'broken') { accel = 10; if (this.stateT > 1.1) this.setState('move'); }
    else if (s === 'interact') { accel = 20; if (this.stateT > (this.interactDur || 1)) { this.setState('move'); this.onInteractDone?.(); this.onInteractDone = null; } }
    else if (s === 'rest' || s === 'dead' || s === 'cine') { accel = 12; }

    if (accel > 0) {
      const tx = mv.x * speed, tz = mv.y * speed;
      const k = 1 - Math.exp(-accel * dt / 4);
      this.vel.x += (tx - this.vel.x) * k; this.vel.z += (tz - this.vel.z) * k;
    }
    if (face != null) { const prev = this.yaw; this.yaw = dampAngle(this.yaw, face, combat ? 22 : 13, dt); this.turnRate = angDiff(prev, this.yaw) / Math.max(dt, 1e-4); } else this.turnRate = 0;

    // integrate
    this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt;
    resolveCircle(this.pos, this.radius, 0.6);
    for (const e of G.enemies) {
      if (e.dead || !e.active || e.noCollide) continue;
      const dx = this.pos.x - e.pos.x, dz = this.pos.z - e.pos.z, r = this.radius + e.radius, d2 = dx * dx + dz * dz;
      if (d2 < r * r && d2 > 1e-6 && Math.abs(this.pos.y - e.pos.y) < 2) { const d = Math.sqrt(d2); this.pos.x += dx / d * (r - d); this.pos.z += dz / d * (r - d); }
    }
    resolveCircle(this.pos, this.radius, 0.6);
    const gh = groundAt(this.pos.x, this.pos.z, 0.2);
    if (!this.air) {
      if (gh < this.pos.y - 0.6 || gh === -Infinity) { this.air = true; this.coyote = 0.1; this.vel.y = 0; if (s !== 'dodge' && s !== 'jump') { this.setState('jump'); this.flipping = false; this.rig.play('Jump_Loop', { loop: true, fade: 0.2 }); } }
      else if (isFinite(gh)) this.pos.y = damp(this.pos.y, gh, 30, dt);
    }
    if (this.air) {
      this.coyote = Math.max(0, (this.coyote || 0) - dt);
      this.vel.y -= 24 * dt; this.pos.y += this.vel.y * dt;
      if (this.flipping) this.flip = Math.min(Math.PI * 2, this.flip + dt * 12.5);
      if (isFinite(gh) && this.pos.y <= gh && this.vel.y <= 0) {
        this.pos.y = gh; this.air = false; this.vel.y = 0; this.flip = 0;
        if (this.state === 'jump') { this.setState('move'); this.rig.play('Jump_Land', { loop: false, speed: 2.2, restart: true, fade: 0.06 }); this.landT = 0.18; }
        Audio.play('metal', { vol: 0.25, rate: 0.7 });
        FX.puff(this.pos, 3, [0.3, 0.27, 0.25], 0.6, 0.6, 0.3, 0.3);
      }
      if (this.pos.y < -30 && !this.dead) { this.hp = 0; this.die(); G.ui?.banner('', 0); }
    }
    this.landT = Math.max(0, (this.landT || 0) - dt);
    if (!isFinite(this.pos.x + this.pos.y + this.pos.z) && G.game?.lastSafe) { this.pos.copy(G.game.lastSafe); this.vel.set(0, 0, 0); this.air = false; } // safety net
  }

  meleeHitCheck() {
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    for (const e of G.enemies) {
      if (e.dead || !e.active || this.meleeHit.has(e)) continue;
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z; const d = Math.hypot(dx, dz);
      if (d - e.radius > 2.3 || Math.abs(e.pos.y - this.pos.y) > 2.5) continue;
      if ((dx * fx + dz * fz) / (d || 1) < 0.35 && d > e.radius + 0.5) continue;
      this.meleeHit.add(e);
      const heavy = this.comboStep === 2;
      e.takeHit({ dmg: (heavy ? 30 : 20) * this.dmgMul, posture: heavy ? 35 : 20, dir: new THREE.Vector3(fx, 0, fz), pos: e.aimPoint(false).clone(), kind: 'melee' });
      this.focus = Math.min(3, this.focus + 0.08);
      hitstop(heavy ? 0.08 : 0.05);
      FX.shake(0.12);
    }
  }
  throwGrenade() {
    this.grenades--;
    this.b.hand_l.getWorldPosition(_v);
    const target = G.aim.point.clone(); const d = _w.subVectors(target, _v); const flat = Math.min(18, Math.hypot(d.x, d.z));
    const yaw = Math.atan2(d.x, d.z); const t = 0.55 + flat / 30; const vy = (d.y + 0.5 * 22 * t * t) / t;
    const vel = new THREE.Vector3(Math.sin(yaw) * flat / t, Math.min(14, vy), Math.cos(yaw) * flat / t);
    Combat.fire({ pos: _v, vel, team: 'player', kind: 'grenade', dmg: 0, posture: 0, r: 0.14, life: 1.8, deflectable: false });
    Audio.whoosh(0.25, 300, 900, 0.3);
  }

  // ---------------------------------------------------------------- animation
  animate(dt) {
    const s = this.state; const rig = this.rig;
    const hs = Math.hypot(this.vel.x, this.vel.z);
    const combat = this.inCombat() && (s === 'move' || s === 'sprint' || s === 'jump' || s === 'drink' || s === 'throw');
    let twistTarget = 0;
    if (s === 'move' || s === 'sprint') {
      let clip = 'Idle_Loop', sp = 1;
      if (hs > 7.5) { clip = 'Sprint_Loop'; sp = hs / 8.6; }
      else if (hs > 4.0) { clip = 'Jog_Fwd_Loop'; sp = hs / 6.0; }
      else if (hs > 0.4) { clip = combat ? 'Jog_Fwd_Loop' : 'Walk_Loop'; sp = combat ? hs / 5.2 : hs / 2.2; }
      else if (combat) clip = 'Pistol_Idle_Loop';
      if (this.landT > 0) clip = null;
      if (combat && hs > 0.4) {
        // strafe: legs face the movement, torso faces aim
        const mvYaw = Math.atan2(this.vel.x, this.vel.z);
        let rel = angDiff(this.yaw, mvYaw);
        if (Math.abs(rel) > 1.95) { rel = angDiff(0, rel + Math.PI); sp = -Math.abs(sp); }
        twistTarget = clamp(rel, -1.35, 1.35);
      }
      if (clip) rig.playLower(clip, { speed: sp, fade: 0.18 });
      if (combat) {
        const p = clamp(G.aim.pitch / 1.0, -1, 1);
        if (!this.upperBusy()) rig.U.blend({ Pistol_Aim_Neutral: 1 - Math.abs(p), Pistol_Aim_Up: Math.max(0, p), Pistol_Aim_Down: Math.max(0, -p) }, 0.1);
      } else if (!this.upperBusy() && clip) rig.playUpper(clip, { speed: sp, fade: 0.25 });
    } else if (s === 'jump') {
      if (!this.flipping && this.vel.y < 2 && rig.full === 'Jump_Start') rig.play('Jump_Loop', { loop: true, fade: 0.25 });
      if (combat && !this.flipping && !this.upperBusy()) { const p = clamp(G.aim.pitch, -1, 1); rig.U.blend({ Pistol_Aim_Neutral: 1 - Math.abs(p), Pistol_Aim_Up: Math.max(0, p), Pistol_Aim_Down: Math.max(0, -p) }, 0.08); }
    } else if (s === 'drink' || s === 'throw') {
      rig.playLower(hs > 0.4 ? 'Walk_Loop' : 'Idle_Loop', { speed: Math.max(0.6, hs / 2.2), fade: 0.2 });
    }
    this.lowerTwist = damp(this.lowerTwist, twistTarget, 12, dt);
    // guard pose hold
    if (this.guard && !this.upperBusyDeflect()) rig.playUpper('Sword_Block', { loop: false, speed: 0, fade: 0.08, startAt: 0.32 });
    rig.update(dt);

    // root transform
    this.root.position.copy(this.pos);
    const leanT = clamp(-(this.turnRate || 0) * 0.035 * Math.min(1, hs / 6), -0.22, 0.22);
    this.lean = damp(this.lean, s === 'move' || s === 'sprint' ? leanT : 0, 8, dt);
    this.root.rotation.set(0, this.yaw, 0);
    this.root.updateMatrixWorld(true);
    const b = this.b;
    // lean (roll around forward) applied to pelvis in world space
    if (Math.abs(this.lean) > 0.001) rotateBoneWorld(b.pelvis, _v.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)), this.lean);
    // somersault flip
    if (this.flip > 0 && this.flip < Math.PI * 2) {
      const right = _v.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      rotateBoneWorld(b.pelvis, right, this.flip);
    }
    // strafe twist
    if (Math.abs(this.lowerTwist) > 0.001) {
      rotateBoneWorld(b.pelvis, UP, this.lowerTwist);
      rotateBoneWorld(b.spine_01, UP, -this.lowerTwist * 0.45);
      rotateBoneWorld(b.spine_02, UP, -this.lowerTwist * 0.3);
      rotateBoneWorld(b.spine_03, UP, -this.lowerTwist * 0.25);
    }
    // aim correction: rotate spine so the barrel points at the aim point
    if (combat && !this.upperBusy() && this.flip === 0) this.aimIK();
    // recoil
    if (this.recoil > 0.01) {
      const right = _v.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      rotateBoneWorld(b.upperarm_r, right, -this.recoil * 0.22); rotateBoneWorld(b.upperarm_l, right, -this.recoil * 0.18);
      rotateBoneWorld(b.spine_03, right, -this.recoil * 0.05);
    }
    this.updateScarf(dt);
  }
  upperBusy() { return this.upperBusyDeflect() || this.state === 'drink' || this.state === 'throw'; }
  upperBusyDeflect() { const a = this.rig.action('Sword_Block', 'U'); return a && a.isRunning() && a.timeScale > 0 && a.time < a.getClip().duration * 0.75; }
  aimIK() {
    const b = this.b; this.root.updateMatrixWorld(true);
    const hand = b.hand_r; hand.getWorldQuaternion(_q);
    const barrel = _v.set(0, 1, 0).applyQuaternion(_q).normalize();
    this.muzzlePos(_m);
    const want = _w.subVectors(G.aim.point, _m); if (want.lengthSq() < 4 || want.dot(G.aim.dir) < 0) want.copy(G.aim.dir); want.normalize();
    const ang = barrel.angleTo(want); if (ang < 0.01) return;
    const axis = new THREE.Vector3().crossVectors(barrel, want).normalize();
    const a = Math.min(ang, 0.9);
    rotateBoneWorld(b.spine_02, axis, a * 0.45);
    rotateBoneWorld(b.spine_03, axis, a * 0.45);
  }
}
