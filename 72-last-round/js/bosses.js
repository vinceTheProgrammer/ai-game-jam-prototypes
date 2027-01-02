// Bosses: the Gatewarden (duelist) and the Forge Colossus (giant mech).
import * as THREE from 'three';
import { G, clamp, damp, dampAngle, angDiff, rand, pick, hitstop, slowmo } from './state.js';
import { Enemy } from './enemies.js';
import { Rig, makeMannequin, dressMannequin, dressMech, flashMats } from './character.js';
import { cloneModel } from './assets.js';
import { groundAt, navField, cellOf } from './level.js';
import { Combat } from './combat.js';
import { FX } from './fx.js';
import { Audio } from './audio.js';

const _v = new THREE.Vector3();

function buildGunblade() {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xb8a070, metalness: 1, roughness: 0.22 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a1a1f, metalness: 0.8, roughness: 0.4 });
  const glow = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xfff0c0, emissiveIntensity: 3 });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.25, 0.1), steel); blade.position.y = 0.75; blade.castShadow = true; g.add(blade);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.034, 1.2, 0.015), glow); edge.position.set(0, 0.75, 0.055); g.add(edge);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), dark); barrel.position.set(0, 0.35, -0.06); g.add(barrel);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.3), dark); guard.position.y = 0.1; g.add(guard);
  const tip = new THREE.Object3D(); tip.position.set(0, 1.3, 0); g.add(tip);
  g.userData = { tip, glow };
  return g;
}

// ============================================================================ GATEWARDEN
export class Gatewarden extends Enemy {
  constructor(sp) {
    super(sp, { kind: 'warden', hp: 820, posture: 340, shards: 1400, sight: 0, radius: 0.6, stealth: false, dbRange: 3.2, yaw: Math.PI / 2 });
    this.isBoss = true; this.name = 'THE GATEWARDEN'; this.lives = 2; this.maxLives = 2; this.noRespawnOnRest = true; this.mass = 6;
    this.root = makeMannequin(); this.mats = dressMannequin(this.root, { body: { color: 0x9a7a3a, metal: 0.95, rough: 0.28 }, joints: { color: 0x201000, emissive: 0xffb860, ei: 1.3 } });
    this.scale = 1.4; this.root.scale.setScalar(this.scale); G.scene.add(this.root);
    this.rig = new Rig(this.root, 'mannequin', true); this.b = this.rig.bones;
    this.blade = buildGunblade(); this.b.hand_r.add(this.blade); this.blade.position.set(0, 0.05, 0);
    // horned crest
    const hm = new THREE.MeshStandardMaterial({ color: 0x2a2015, metalness: 0.9, roughness: 0.3, emissive: 0x301800 });
    for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.3, 6), hm); h.position.set(s * 0.08, 0.2, 0.02); h.rotation.z = -s * 0.5; this.b.Head.add(h); }
    this.height = 1.8 * this.scale; this.bodyR = 0.45; this.weakR = 0.22; this.brokenDur = 3.2; this.gunArmor = 0.6;
    this.phase = 1; this.dormant = true; this.rig.play('Sword_Idle');
  }
  resetState() { super.resetState(); this.lives = this.maxLives || 2; this.phase = 1; this.dormant = true; this.hp = this.maxHp; if (this.mats) this.setHeat(0); }
  weakPos(out) { if (this.b?.Head) { this.b.Head.getWorldPosition(out); out.y += 0.1; return out; } return super.weakPos(out); }
  weaponPos(out) { return this.blade.userData.tip.getWorldPosition(out); }
  awaken() { this.dormant = false; this.aware = true; this.cd = 1.2; this.startAttack({ clip: 'Yes', speed: 1.2, dur: 1.2, track: 6 }); Audio.play('gong', { vol: 0.8, rate: 0.6 }); }
  perceive() {}
  setHeat(k) { for (const m of this.mats) { if (m.userData.baseEI >= 1.2) { m.emissive.setRGB(1, 0.72 - k * 0.45, 0.38 - k * 0.3); m.userData.baseEmissive.copy(m.emissive); m.emissiveIntensity = 1.3 + k * 1.5; m.userData.baseEI = m.emissiveIntensity; } } }
  onPhase() {
    this.phase = 2; this.hp = this.maxHp; this.posture = 0; this.broken = 0; this.state = 'attack';
    this.setHeat(1);
    this.startAttack({ clip: 'Yes', speed: 0.8, dur: 1.6 });
    this.iframe = 1.6;
    FX.explosion(this.aimPoint(false), 1.2, 0xfff0c0); Audio.play('boomBig', { vol: 0.8, rate: 1.2 });
    G.ui?.banner('THE GATEWARDEN BURNS', 2.2);
  }
  takeHit(h) { if (this.dormant || (this.iframe > 0)) return; super.takeHit(h); }
  speedMul() { return this.phase === 2 ? 1.2 : 1; }
  think(dt) {
    const P = G.player; this.iframe = Math.max(0, (this.iframe || 0) - dt);
    if (this.dormant) { this.stop(dt); this.rig.play('Sword_Idle', { fade: 0.3 }); return; }
    if (this.phase === 2 && Math.random() < 0.3) FX.embers(this.aimPoint(false), 1, [1, 0.8, 0.5], 0.5, 1.5, 0.12, 0.8);
    this.cd -= dt;
    if (this.state === 'attack') return this.updateAttack(dt);
    if (this.state === 'leap') return this.updateLeap(dt);
    navField(...cellOf(P.pos.x, P.pos.z));
    const d = this.distP(); const sm = this.speedMul();
    if (d > 4.5) { this.steer(P.pos.x, P.pos.z, (d > 10 ? 6 : 3.4) * sm, dt, 8); this.rig.play(d > 10 ? 'Jog_Fwd_Loop' : 'Walk_Loop', { fade: 0.25, speed: d > 10 ? 1 : 1.3 }); }
    else { this.faceTo(P.pos.x, P.pos.z, 8, dt); const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw); this.vel.x = damp(this.vel.x, fz * 1.4, 4, dt); this.vel.z = damp(this.vel.z, -fx * 1.4, 4, dt); this.rig.play('Sword_Idle', { fade: 0.25 }); }
    if (this.cd > 0) return;
    const opts = [];
    if (d < 4.2) opts.push('combo', 'combo', 'overhead', ...(this.phase === 2 ? ['sweep', 'sweep'] : []));
    if (d > 3 && d < 11) opts.push('thrust', 'fan');
    if (d > 7) opts.push('leap', 'fan', 'leap');
    if (d > 11) opts.push('leap');
    const m = pick(opts.length ? opts : ['fan']);
    this[m]();
  }
  combo() {
    const sm = this.speedMul(); const hit = (t, dmg = 18) => ({ t: t / sm, range: 2.6, arc: 120, dmg, posture: 22, pdeflect: 30 });
    const a = { clip: 'Sword_Regular_Combo', speed: 1.05 * sm, dur: 2.9 / sm, track: 10, trackUntil: 2.2 / sm, lunge: [0.15 / sm, 0.45 / sm, 4.5], stopNear: 0.9, hits: [hit(0.42), hit(1.0), hit(1.75, 24)], cd: rand(0.5, 1.1) };
    if (this.phase === 2) a.events = [{ t: 2.4 / sm, fn() { this.fanShot(5, 0.13); } }];
    this.startAttack(a);
  }
  overhead() {
    const sm = this.speedMul();
    this.startAttack({ clip: 'Sword_Attack', speed: 0.9 * sm, dur: 1.7 / sm, track: 9, trackUntil: 0.7 / sm, lunge: [0.55 / sm, 0.8 / sm, 5], stopNear: 0.8, hits: [{ t: 0.85 / sm, range: 2.8, arc: 80, dmg: 30, posture: 40, pdeflect: 65 }], events: [{ t: 0.85 / sm, fn() { FX.sparks(this.weaponPos(_v), null, 10, [1, 0.9, 0.6], 6); Audio.play('slam2', { pos: this.pos, vol: 0.6 }); FX.shake(0.15); } }], cd: rand(0.6, 1.2) });
  }
  thrust() {
    const sm = this.speedMul();
    this.startAttack({ clip: 'Sword_Dash_RM', speed: 1.15 * sm, dur: 1.45 / sm, perilous: true, track: 14, trackUntil: 0.5 / sm, lunge: [0.55 / sm, 0.95 / sm, 15], hits: [{ t: 0.6 / sm, win: 0.35, range: 2.2, arc: 60, dmg: 36, posture: 40, perilous: 'thrust' }], cd: rand(0.6, 1.2) });
  }
  sweep() {
    this.startAttack({ clip: 'Melee_Hook', speed: 0.55, dur: 1.35, perilous: true, track: 10, trackUntil: 0.35, hits: [{ t: 0.55, win: 0.2, range: 3.4, arc: 220, dmg: 30, posture: 35, perilous: 'sweep' }], events: [{ t: 0.55, fn() { FX.ring(this.pos, { color: 0xffd080, r0: 0.6, r1: 3.6, life: 0.25 }); Audio.whoosh(0.5, 200, 1400, 0.3); } }], cd: rand(0.5, 1) });
  }
  fan() {
    const sm = this.speedMul();
    const ev = [{ t: 0.0, fn() { FX.sprite(this.weaponPos(_v), { color: 0xff6040, size: 0.3, size1: 1.4, life: 0.5, tex: 'glow' }); Audio.play('beep', { pos: this.pos, vol: 0.5, rate: 1.2 }); } }, { t: 0.5 / sm, fn() { this.fanShot(7, 0.12); } }];
    if (this.phase === 2) ev.push({ t: 0.95 / sm, fn() { this.fanShot(8, 0.1, 0.06); } });
    this.startAttack({ clip: 'Spell_Simple_Shoot', speed: 0.75 * sm, dur: (this.phase === 2 ? 1.4 : 1.1) / sm, track: 8, trackUntil: 0.5 / sm, events: ev, cd: rand(0.7, 1.3) });
  }
  fanShot(n, spread, off = 0) {
    const P = G.player; const m = this.weaponPos(new THREE.Vector3()); m.y = Math.max(m.y, this.pos.y + 1.2);
    const base = Math.atan2(P.pos.x - m.x, P.pos.z - m.z) + off;
    const dy = (P.aimPoint().y - m.y) / Math.max(3, this.distP());
    for (let k = 0; k < n; k++) { const a = base + (k - (n - 1) / 2) * spread; Combat.fire({ pos: m, vel: new THREE.Vector3(Math.sin(a), dy, Math.cos(a)).normalize().multiplyScalar(20), team: 'enemy', kind: 'bolt', dmg: 12, posture: 14, r: 0.15, owner: this, life: 3 }); }
    Audio.play('eshot', { pos: m, vol: 0.8, rate: 0.75 }); FX.light(m, 0xff5030, 20, 0.1);
  }
  leap() {
    this.state = 'leap'; this.stateT = 0; this.leapFrom = this.pos.clone(); this.leapDone = false;
    this.rig.play('NinjaJump_Start', { loop: false, speed: 1.1, restart: true, fade: 0.08 });
    this.setPeril(true); this.perilT = 1.2;
  }
  updateLeap(dt) {
    const P = G.player; const t = this.stateT;
    if (t < 0.45) { this.faceTo(P.pos.x, P.pos.z, 10, dt); this.stop(dt); this.leapTo = P.pos.clone(); return; }
    const u = Math.min(1, (t - 0.45) / 0.75);
    if (u < 1) {
      this.flying = true;
      if (!this.leapTele) { this.leapTele = FX.ring(this.leapTo, { color: 0xffa040, r0: 3.5, r1: 3.5, life: 0.75, disc: true, opacity: 0.3 }); this.rig.play('NinjaJump_Idle_Loop', { fade: 0.1 }); }
      this.pos.x = this.leapFrom.x + (this.leapTo.x - this.leapFrom.x) * u; this.pos.z = this.leapFrom.z + (this.leapTo.z - this.leapFrom.z) * u;
      this.pos.y = this.leapFrom.y + Math.sin(u * Math.PI) * 5;
      this.vel.set(0, 0, 0);
    } else if (!this.leapDone) {
      this.leapDone = true; this.flying = false; this.leapTele = null;
      this.pos.y = groundAt(this.pos.x, this.pos.z);
      this.rig.play('NinjaJump_Land', { loop: false, speed: 1.2, restart: true, fade: 0.05 });
      Combat.shockRing(this.pos, { speed: 13, maxR: 13, dmg: 24, posture: 30, color: 0xffc070, owner: this });
      FX.explosion(_v.copy(this.pos).setY(this.pos.y + 0.3), 0.9, 0xffc070); Audio.play('slam', { pos: this.pos, vol: 1 });
      const P2 = G.player; if (P2.pos.distanceTo(this.pos) < 2.4) P2.receiveHit({ dmg: 30, posture: 40, deflectable: false, kind: 'blast', source: this, pos: this.pos.clone() });
    } else if (t > 1.2 + 0.9) { this.state = 'chase'; this.cd = rand(0.4, 0.9); }
  }
  onBroken() { this.rig.play('Idle_Shield_Break', { loop: false, speed: 0.8, restart: true, fade: 0.08 }); this.flying = false; if (this.state === 'leap') this.pos.y = groundAt(this.pos.x, this.pos.z); }
  onHurt(h) { if (h.kind === 'melee' && this.state !== 'attack' && this.state !== 'leap' && Math.random() < 0.5) { this.rig.play('Sword_Block', { loop: false, speed: 2, restart: true, fade: 0.05 }); } }
  blocks(h) { return !this.dormant && this.state !== 'attack' && this.state !== 'leap' && this.broken <= 0 && h.kind !== 'grenade' && h.kind !== 'overdrive' && Math.random() < (this.phase === 2 ? 0.45 : 0.3) && this.facingDir(h.dir) ? 'parry' : false; }
  facingDir(dir) { return Math.sin(this.yaw) * -dir.x + Math.cos(this.yaw) * -dir.z > 0.4; }
  onDie() {
    this.rig.play('Death01', { loop: false, speed: 0.6, restart: true, fade: 0.1 });
    FX.explosion(this.aimPoint(false), 1.5, 0xfff0c0); Audio.play('boomBig', { vol: 1 });
    G.game.bossDefeated(this);
  }
}

// ============================================================================ FORGE COLOSSUS
export class Colossus extends Enemy {
  constructor(sp) {
    super(sp, { kind: 'colossus', hp: 1500, posture: 620, shards: 0, sight: 0, radius: 2.6, stealth: false, dbRange: 6, yaw: 0 });
    this.isBoss = true; this.name = 'THE FORGE COLOSSUS'; this.lives = 2; this.maxLives = 2; this.noRespawnOnRest = true; this.mech = true; this.mass = 50;
    this.root = cloneModel('george'); this.scale = 1.3; this.root.scale.setScalar(this.scale); this.mats = dressMech(this.root);
    G.scene.add(this.root);
    this.rig = new Rig(this.root, 'george', false); this.rig.play('Idle');
    this.height = 8.2; this.bodyR = 2.0; this.weakR = 0.85; this.weakMul = 1.8; this.gunArmor = 0.5; this.brokenDur = 3.6; this.activeRange = 90;
    // glowing chest core
    this.core = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), new THREE.MeshStandardMaterial({ color: 0x100000, emissive: 0xff5a10, emissiveIntensity: 4 }));
    G.scene.add(this.core);
    this.coreLight = new THREE.PointLight(0xff5a10, 30, 16, 1.6); G.scene.add(this.coreLight);
    this.phase = 1; this.dormant = true; this.stepT = 0;
  }
  resetState() { super.resetState(); this.lives = this.maxLives || 2; this.phase = 1; this.dormant = true; this.hp = this.maxHp; if (this.mats) this.mats.forEach((m) => { m.emissive.setRGB(0, 0, 0); m.userData.baseEmissive.setRGB(0, 0, 0); }); }
  weakPos(out) { if (this.rig?.bones.Chest && !this.dead) { this.rig.bones.Chest.getWorldPosition(out); out.x += Math.sin(this.yaw) * 1.2; out.z += Math.cos(this.yaw) * 1.2; return out; } return out.set(this.pos.x + Math.sin(this.yaw) * 1.2, this.pos.y + 5.3, this.pos.z + Math.cos(this.yaw) * 1.2); }
  aimPoint(weak) { return weak ? this.weakPos(new THREE.Vector3()) : new THREE.Vector3(this.pos.x, this.pos.y + 4.8, this.pos.z); }
  beamOrigin() { return this.weakPos(new THREE.Vector3()); }
  hitTest(p, r) { this.weakPos(_v); if (p.distanceToSquared(_v) < (this.weakR + r) ** 2) return 'weak'; const dy = p.y - this.pos.y; if (dy < 0 || dy > this.height) return null; const dx = p.x - this.pos.x, dz = p.z - this.pos.z; const br = dy < 3.2 ? 1.3 : 2.2; return dx * dx + dz * dz < (br + r) ** 2 ? 'body' : null; }
  awaken() { this.dormant = false; this.aware = true; this.cd = 2.0; this.startAttack({ clip: 'Hello', speed: 0.6, dur: 2.4 }); Audio.play('boomBig', { vol: 0.7, rate: 0.5 }); FX.shake(0.4); }
  perceive() {}
  takeHit(h) {
    if (this.dormant || this.iframe > 0) return;
    if (h.reflected) { h.posture *= 1.4; }
    super.takeHit(h);
  }
  onPhase() {
    this.phase = 2; this.hp = this.maxHp; this.posture = 0; this.broken = 0;
    this.mats.forEach((m) => { m.emissive.setRGB(0.5, 0.08, 0.02); m.userData.baseEmissive.copy(m.emissive); m.emissiveIntensity = 1; m.userData.baseEI = 1; });
    this.core.material.emissive.setRGB(1, 0.15, 0.05); this.core.material.emissiveIntensity = 7;
    this.iframe = 2.4; this.startAttack({ clip: 'No', speed: 0.6, dur: 2.4 });
    for (let k = 0; k < 4; k++) setTimeout(() => { FX.explosion(this.aimPoint(false).add(new THREE.Vector3(rand(-1.5, 1.5), rand(-1, 1.5), rand(-1.5, 1.5))), 1, 0xff5020); Audio.play('boom1', { vol: 0.8 }); }, k * 280);
    Audio.play('boomBig', { vol: 1, rate: 0.7 }); FX.shake(0.6);
    G.ui?.banner('THE FORGE IGNITES', 2.4);
  }
  think(dt) {
    const P = G.player; this.iframe = Math.max(0, (this.iframe || 0) - dt);
    if (this.dormant) { this.stop(dt); this.rig.play('Idle', { fade: 0.3, speed: 0.6 }); return; }
    if (this.phase === 2 && Math.random() < 0.5) FX.embers(this.aimPoint(false).add(new THREE.Vector3(rand(-1.5, 1.5), rand(-2, 2), rand(-1.5, 1.5))), 1, [1, 0.4, 0.1], 0.3, 2, 0.18, 1.2);
    this.cd -= dt;
    if (this.state === 'attack') return this.updateAttack(dt);
    if (this.state === 'leap') return this.updateLeap(dt);
    const d = this.distP();
    const turn = this.faceTo(P.pos.x, P.pos.z, this.phase === 2 ? 2.6 : 1.9, dt);
    if (d > 10) { const sp = this.phase === 2 ? 3.4 : 2.7; this.vel.x = damp(this.vel.x, Math.sin(this.yaw) * sp, 3, dt); this.vel.z = damp(this.vel.z, Math.cos(this.yaw) * sp, 3, dt); this.rig.play('Walk', { fade: 0.3, speed: 0.6 }); this.footsteps(dt); }
    else { this.stop(dt, 3); this.rig.play('Idle', { fade: 0.3, speed: 0.8 }); }
    if (this.cd > 0) return;
    const opts = [];
    if (d < 8.5) opts.push('stomp', 'sweep', 'sweep');
    if (d < 14) opts.push('slam', 'fan');
    if (d >= 7) opts.push('fan', 'fan', 'leap');
    if (this.phase === 2) { opts.push('laser'); if (d > 6) opts.push('rockets', 'laser'); }
    this[pick(opts)]();
  }
  footsteps(dt) { this.stepT -= dt; if (this.stepT <= 0) { this.stepT = 0.72; Audio.play('slam2', { pos: this.pos, vol: 0.5, rate: 0.6 }); FX.shake(0.08); FX.puff(this.pos, 2, [0.25, 0.2, 0.18], 1.2, 1, 0.5, 1); } }
  stomp() {
    const n = this.phase === 2 ? 2 : 1; const ev = [];
    for (let k = 0; k < n; k++) ev.push({ t: 0.8 + k * 0.55, fn() { const f = new THREE.Vector3(this.pos.x + Math.sin(this.yaw) * 2.4, this.pos.y, this.pos.z + Math.cos(this.yaw) * 2.4); Combat.shockRing(f, { speed: 12, maxR: 22, dmg: 26, posture: 30, owner: this, width: 1.1 }); FX.explosion(_v.copy(f).setY(f.y + 0.3), 1, 0xff8a30); Audio.play('slam', { pos: f, vol: 1 }); FX.shake(0.4); if (k < n - 1) this.rig.play('Kick', { loop: false, speed: 0.9, restart: true, fade: 0.05 }); } });
    this.startAttack({ clip: 'Kick', speed: 0.45, dur: 1.4 + (n - 1) * 0.55, track: 2, events: ev, cd: rand(0.9, 1.6) });
  }
  sweep() {
    this.startAttack({ clip: 'SwordSlash', speed: 0.42, dur: 1.9, perilous: true, track: 3, trackUntil: 0.8, hits: [{ t: 1.0, win: 0.25, range: 8.6, arc: 230, dmg: 34, posture: 40, perilous: 'sweep', vert: 2.5 }],
      events: [{ t: 1.0, fn() { FX.ring(this.pos, { color: 0xff6020, r0: 1, r1: 9, life: 0.3, width: 2 }); Audio.whoosh(0.7, 150, 900, 0.4); FX.shake(0.25); } }], cd: rand(1, 1.6) });
  }
  slam() {
    const P = G.player; const target = P.pos.clone();
    this.startAttack({ clip: 'Punch', speed: 0.45, dur: 1.6, track: 3, events: [{ t: 0.05, fn() { Combat.blast(target, { delay: 1.05, radius: 3.2, dmg: 38, posture: 40, owner: this }); } }], cd: rand(0.6, 1.2) });
    if (this.phase === 2) setTimeout(() => { if (!this.dead && this.state === 'attack') Combat.blast(G.player.pos.clone(), { delay: 0.9, radius: 2.6, dmg: 30, owner: this }); }, 500);
  }
  fan() {
    const volleys = this.phase === 2 ? 4 : 3; const ev = [{ t: 0, fn() { FX.sprite(this.weakPos(_v), { color: 0xff4020, size: 1, size1: 3, life: 0.6, tex: 'glow' }); Audio.play('fog', { pos: this.pos, vol: 0.8, rate: 0.8 }); } }];
    for (let k = 0; k < volleys; k++) ev.push({ t: 0.65 + k * 0.4, fn() { this.boltFan(9 + (this.phase === 2 ? 2 : 0), k % 2 ? 0.045 : 0); } });
    this.startAttack({ clip: 'Shoot', speed: 0.42, dur: 0.9 + volleys * 0.4, track: 3, trackUntil: 2, events: ev, cd: rand(0.9, 1.5) });
  }
  boltFan(n, off) {
    const P = G.player; const m = this.weakPos(new THREE.Vector3());
    const base = Math.atan2(P.pos.x - m.x, P.pos.z - m.z) + off;
    const dy = (P.aimPoint().y - m.y) / Math.max(4, this.distP());
    for (let k = 0; k < n; k++) { const a = base + (k - (n - 1) / 2) * 0.11; Combat.fire({ pos: m, vel: new THREE.Vector3(Math.sin(a), dy, Math.cos(a)).normalize().multiplyScalar(17), team: 'enemy', kind: 'bolt', dmg: 13, posture: 14, r: 0.2, owner: this, life: 4 }); }
    Audio.play('eshot', { pos: m, vol: 0.9, rate: 0.6 }); FX.light(m, 0xff4020, 30, 0.1);
  }
  leap() {
    this.state = 'leap'; this.stateT = 0; this.leapFrom = this.pos.clone(); this.leapDone = false; this.leapTele = null;
    this.rig.play('Jump', { loop: false, speed: 0.5, restart: true, fade: 0.1 });
    this.setPeril(true); this.perilT = 1.6;
  }
  updateLeap(dt) {
    const P = G.player; const t = this.stateT;
    if (t < 0.7) { this.stop(dt); this.faceTo(P.pos.x, P.pos.z, 4, dt); this.leapTo = P.pos.clone(); return; }
    const u = Math.min(1, (t - 0.7) / 1.0);
    if (u < 1) {
      this.flying = true; this.noCollide = true;
      if (!this.leapTele) this.leapTele = FX.ring(this.leapTo, { color: 0xff4020, r0: 4.5, r1: 4.5, life: 1.0, disc: true, opacity: 0.3 });
      this.pos.x = this.leapFrom.x + (this.leapTo.x - this.leapFrom.x) * u; this.pos.z = this.leapFrom.z + (this.leapTo.z - this.leapFrom.z) * u;
      this.pos.y = this.leapFrom.y + Math.sin(u * Math.PI) * 9; this.vel.set(0, 0, 0);
    } else if (!this.leapDone) {
      this.leapDone = true; this.flying = false; this.noCollide = false;
      this.pos.y = groundAt(this.pos.x, this.pos.z);
      Combat.shockRing(this.pos, { speed: 14, maxR: 24, dmg: 28, posture: 35, owner: this, width: 1.2 });
      FX.explosion(_v.copy(this.pos).setY(this.pos.y + 0.5), 2, 0xff7030); Audio.play('boomBig', { pos: this.pos, vol: 1 }); Audio.play('slam', { pos: this.pos, vol: 1 }); FX.shake(0.8);
      const P2 = G.player; if (Math.hypot(P2.pos.x - this.pos.x, P2.pos.z - this.pos.z) < 4.5) P2.receiveHit({ dmg: 40, posture: 50, deflectable: false, kind: 'blast', source: this, pos: this.pos.clone() });
    } else if (t > 1.7 + 1.0) { this.state = 'chase'; this.cd = rand(0.5, 1); }
  }
  laser() {
    const P = G.player; const base = Math.atan2(P.pos.x - this.pos.x, P.pos.z - this.pos.z);
    const dir = Math.random() < 0.5 ? 1 : -1;
    this.startAttack({ clip: 'Shoot', speed: 0.22, dur: 3.2, perilous: true, track: 2, trackUntil: 0.6, events: [
      { t: 0, fn() { FX.sprite(this.weakPos(_v), { color: 0xffffff, size: 0.5, size1: 4, life: 0.9, tex: 'glow' }); Audio.play('fog', { pos: this.pos, vol: 1, rate: 0.5 }); Audio.tone(80, 1, 0.2, 'sawtooth', 4); } },
      { t: 0.9, fn() { Combat.sweepBeam(this, { a0: base - dir * 1.9, a1: base + dir * 1.9, dur: 2.0, len: 34, height: 0.75, dmg: 32 }); Audio.play('lance', { pos: this.pos, vol: 1, rate: 0.4 }); } }], cd: rand(1, 1.6) });
  }
  rockets() {
    const ev = [];
    for (let k = 0; k < 6; k++) ev.push({ t: 0.6 + k * 0.12, fn() { const m = this.aimPoint(false); m.y += 1.5; const a = this.yaw + (k - 2.5) * 0.45; const v = new THREE.Vector3(Math.sin(a) * 6, 9, Math.cos(a) * 6); const r = Combat.fire({ pos: m, vel: v, team: 'enemy', kind: 'rocket', dmg: 22, posture: 20, r: 0.2, owner: this, life: 5, homing: 1.6, target: { aimPoint: () => G.player.aimPoint().clone(), pos: G.player.pos } }); Audio.play('rocket', { pos: m, vol: 0.6 }); } });
    this.startAttack({ clip: 'Punch', speed: 0.5, dur: 1.9, track: 3, events: ev, cd: rand(1, 1.5) });
  }
  onBroken() { this.rig.play('HitRecieve_2', { loop: false, speed: 0.4, restart: true, fade: 0.08 }); this.flying = false; this.noCollide = false; if (this.state === 'leap') this.pos.y = groundAt(this.pos.x, this.pos.z); FX.puff(this.aimPoint(false), 10, [0.2, 0.2, 0.2], 2, 2); }
  onHurt(h) { if (h.weak) { this.core.material.emissiveIntensity = 12; } }
  place(dt) {
    super.place(dt);
    // kneel when broken
    if (this.broken > 0 && this.root) this.root.position.y = this.pos.y - Math.min(1, (this.brokenDur - this.broken) * 3) * 1.3;
    const w = this.weakPos(_v); this.core.position.copy(w); this.coreLight.position.copy(w);
    this.core.visible = !this.dead; this.coreLight.intensity = this.dead ? 0 : 25 + Math.sin(G.time * 6) * 8;
    const base = this.phase === 2 ? 7 : 4; this.core.material.emissiveIntensity = damp(this.core.material.emissiveIntensity, base + Math.sin(G.time * 5) * 1.5, 8, dt);
  }
  onDie() {
    this.rig.play('Death', { loop: false, speed: 0.5, restart: true, fade: 0.1 });
    for (let k = 0; k < 9; k++) setTimeout(() => { FX.explosion(this.aimPoint(false).add(new THREE.Vector3(rand(-2, 2), rand(-2.5, 2), rand(-2, 2))), rand(0.8, 1.6), 0xff6020); Audio.play(k % 2 ? 'boom1' : 'boomBig', { vol: 0.9 }); }, k * 260);
    setTimeout(() => { FX.explosion(this.aimPoint(false), 3.5, 0xffa040); Audio.play('boomBig', { vol: 1.2, rate: 0.6 }); }, 2600);
    G.game.bossDefeated(this);
  }
}
