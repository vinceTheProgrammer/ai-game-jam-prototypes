// Third-person over-the-shoulder camera with collision, lock-on framing, kick and shake.
import * as THREE from 'three';
import { G, clamp, damp, dampAngle, angDiff } from './state.js';
import { Input } from './input.js';
import { raycast, los, solidPoint, resolveCircle } from './level.js';

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _p = new THREE.Vector3();

export class CameraRig {
  constructor(camera) {
    this.cam = camera; this.yaw = 0; this.pitch = -0.12; this.dist = 4.3; this.curDist = 4.3;
    this.shoulder = 0.62; this.kickV = 0; this.fov = 62; this.pivot = new THREE.Vector3();
    this.sens = 0.0022;
    G.aim = { dir: new THREE.Vector3(0, 0, -1), point: new THREE.Vector3(), pitch: 0, target: null };
    G.camRight = new THREE.Vector3(1, 0, 0);
  }
  kick(a) { this.kickV += a; }
  snapBehind(yaw) { this.yaw = yaw + Math.PI; this.pitch = -0.12; }
  update(dt, realDt) {
    const P = G.player; const lock = G.lock && !G.lock.dead && G.lock.active ? G.lock : null;
    if (!lock) G.lock = null;
    const canLook = G.state === 'play' || G.state === 'dead' || G.state === 'rest';
    if (canLook && Input.mouse.locked) {
      const dx = Input.mouse.dx, dy = Input.mouse.dy;
      if (lock) { this.lockOff = clamp((this.lockOff || 0) - dx * this.sens * 0.35, -0.25, 0.25); this.lockPitch = clamp((this.lockPitch || 0) - dy * this.sens * 0.35, -0.2, 0.25); if (Math.abs(dx) > 40) this.switchTarget(Math.sign(dx)); }
      else { this.yaw -= dx * this.sens; this.pitch = clamp(this.pitch - dy * this.sens, -1.2, 0.85); }
    }
    this.kickV = damp(this.kickV, 0, 14, realDt);
    // pivot follows player smoothly
    const target = _p.set(P.pos.x, P.pos.y + 1.55, P.pos.z);
    if (this.pivot.lengthSq() === 0) this.pivot.copy(target);
    this.pivot.x = damp(this.pivot.x, target.x, 18, realDt); this.pivot.z = damp(this.pivot.z, target.z, 18, realDt);
    this.pivot.y = damp(this.pivot.y, target.y, P.air ? 7 : 14, realDt);
    if (lock) {
      const tp = lock.aimPoint(false);
      const dx = tp.x - this.pivot.x, dz = tp.z - this.pivot.z, dy = tp.y - this.pivot.y;
      const wantYaw = Math.atan2(-dx, -dz) + (this.lockOff || 0);
      const flat = Math.hypot(dx, dz);
      const wantPitch = clamp(Math.atan2(dy, flat) - 0.1 + (this.lockPitch || 0), -0.6, 0.5);
      this.yaw = dampAngle(this.yaw, wantYaw, 10, realDt); this.pitch = damp(this.pitch, wantPitch, 8, realDt);
      if (flat > 40 || !los(this.pivot, tp)) { if ((this.lostT = (this.lostT || 0) + realDt) > 1.2) { G.lock = null; this.lostT = 0; } } else this.lostT = 0;
    } else { this.lockOff = 0; this.lockPitch = 0; }
    const combat = P.inCombat?.() && !P.dead;
    const sprint = P.state === 'sprint';
    const wantDist = G.boss?.active && !G.boss.dead ? 5.6 : combat ? 3.5 : 4.3;
    this.dist = damp(this.dist, wantDist, 4, realDt);
    const fovT = sprint ? 70 : combat ? 58 : 62;
    this.fov = damp(this.fov, fovT + (G.slowmo > 0 ? -4 : 0), 5, realDt);
    if (Math.abs(this.cam.fov - this.fov) > 0.01) { this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); }
    // camera basis
    const pitch = this.pitch + this.kickV;
    const fwd = _v.set(-Math.sin(this.yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(this.yaw) * Math.cos(pitch));
    const right = G.camRight.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const shoulderPt = _w.copy(this.pivot).addScaledVector(right, this.shoulder);
    // collision: pull in along the boom
    const want = new THREE.Vector3().copy(shoulderPt).addScaledVector(fwd, -this.dist);
    let t = raycast(this.pivot, shoulderPt, 0.15); let sp = shoulderPt.clone();
    if (t >= 0) sp.lerpVectors(this.pivot, shoulderPt, Math.max(0, t - 0.1));
    let t2 = raycast(sp, want, 0.15);
    for (const o of [0.35, -0.35]) { const a = sp.clone().addScaledVector(right, o), b = want.clone().addScaledVector(right, o); const tt = raycast(a, b, 0.2); if (tt >= 0 && (t2 < 0 || tt < t2)) t2 = tt; }
    let d = this.dist; if (t2 >= 0) d = Math.max(0.3, this.dist * t2 - 0.45);
    this.curDist = d < this.curDist ? d : damp(this.curDist, d, 5, realDt);
    const camPos = sp.clone().addScaledVector(fwd, -this.curDist);
    resolveCircle(camPos, 0.4, 100); // keep the lens out of wall faces
    // shake
    const tr = (G.trauma || 0) ** 2;
    if (tr > 0) { const n = G.realTime * 40; camPos.x += Math.sin(n * 1.3) * tr * 0.35; camPos.y += Math.sin(n * 1.7 + 1) * tr * 0.3; camPos.z += Math.cos(n * 1.1) * tr * 0.35; }
    this.cam.position.copy(camPos);
    this.cam.lookAt(camPos.clone().add(fwd));
    if (tr > 0) this.cam.rotation.z += Math.sin(G.realTime * 33) * tr * 0.04;
    // aim ray from the camera through the crosshair
    const aimDir = fwd.clone().normalize();
    const far = camPos.clone().addScaledVector(aimDir, 90);
    let hitT = raycast(camPos, far, 0.35); let aimPt = hitT >= 0 ? camPos.clone().lerp(far, hitT) : far;
    // enemies along the crosshair (with a little magnetism for weak points and bodies)
    let best = null, bestT = camPos.distanceTo(aimPt), weak = false;
    for (const e of G.enemies) {
      if (e.dead || !e.active) continue;
      const r = e.rayTest(camPos, aimDir, bestT, 0.08);
      if (r && r.t < bestT && r.t > this.curDist) { bestT = r.t; best = e; weak = r.weak; }
    }
    if (best) aimPt = camPos.clone().addScaledVector(aimDir, bestT);
    if (lock && !best) { aimPt = lock.aimPoint(false).clone(); }
    G.aim.dir.copy(aimDir); G.aim.point.copy(aimPt); G.aim.target = best; G.aim.weak = weak;
    G.aim.pitch = Math.asin(clamp(_w.subVectors(aimPt, _p.set(P.pos.x, P.pos.y + 1.35, P.pos.z)).normalize().y, -1, 1)) / 1.0;
    // lock-on toggle
    if (G.state === 'play' && G.dt > 0 && (Input.pressed('Mouse1') || Input.pressed('Tab'))) this.toggleLock();
  }
  toggleLock() {
    if (G.lock) { G.lock = null; return; }
    G.lock = this.bestTarget(0);
    if (!G.lock) this.snapBehind(G.player.yaw);
  }
  bestTarget(side) {
    let best = null, bs = 1e9; const cam = this.cam.position;
    const fwd = new THREE.Vector3(); this.cam.getWorldDirection(fwd);
    for (const e of G.enemies) {
      if (e.dead || !e.active || e === G.lock) continue;
      const tp = e.aimPoint(false); const d = tp.distanceTo(cam); if (d > 32) continue;
      const dir = tp.clone().sub(cam).normalize(); const dot = dir.dot(fwd); if (dot < 0.5) continue;
      if (side) { const r = dir.dot(G.camRight); if (Math.sign(r) !== side) continue; }
      if (!los(cam, tp)) continue;
      const score = (1 - dot) * 40 + d * 0.3 - (e.isBoss ? 20 : 0);
      if (score < bs) { bs = score; best = e; }
    }
    return best;
  }
  switchTarget(side) { if ((this.switchCd || 0) > G.realTime) return; const t = this.bestTarget(side); if (t) { G.lock = t; this.switchCd = G.realTime + 0.35; } }
}
