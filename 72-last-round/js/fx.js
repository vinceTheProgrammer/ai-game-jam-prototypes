// Visual effects: GPU point particles, additive sprites, light pool, rings, ghosts, decals, shake.
import * as THREE from 'three';
import { G, rand } from './state.js';
import { makeMannequin } from './character.js';

function radialTex(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,200,120,0.5)', size = 128, hard = 0.15) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner); g.addColorStop(hard, inner); g.addColorStop(0.4, mid); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function starTex() {
  const s = 128, c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d');
  const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(255,220,160,0.8)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, s, s);
  x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(255,240,200,0.9)'; x.lineWidth = 3;
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + 0.3; x.beginPath(); x.moveTo(s / 2 - Math.cos(a) * s * 0.48, s / 2 - Math.sin(a) * s * 0.48); x.lineTo(s / 2 + Math.cos(a) * s * 0.48, s / 2 + Math.sin(a) * s * 0.48); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const MAXP = 4000;
class Particles {
  constructor(scene, blending, tex) {
    this.n = 0;
    this.pos = new Float32Array(MAXP * 3); this.col = new Float32Array(MAXP * 3); this.size = new Float32Array(MAXP); this.alpha = new Float32Array(MAXP);
    this.vel = new Float32Array(MAXP * 3); this.life = new Float32Array(MAXP); this.max = new Float32Array(MAXP); this.grav = new Float32Array(MAXP); this.drag = new Float32Array(MAXP); this.grow = new Float32Array(MAXP); this.s0 = new Float32Array(MAXP);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo = geo;
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: tex }, scale: { value: innerHeight / 2 } },
      vertexShader: `attribute float size; attribute float alpha; attribute vec3 color; varying vec3 vC; varying float vA; uniform float scale;
        void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.0); float dz=-mv.z; vA=alpha*smoothstep(0.4,1.6,dz); gl_PointSize=min(size*scale/max(0.1,dz), 0.25*scale); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform sampler2D map; varying vec3 vC; varying float vA; void main(){ vec4 t=texture2D(map,gl_PointCoord); gl_FragColor=vec4(vC*t.rgb, t.a*vA); }`,
      transparent: true, depthWrite: false, blending,
    });
    this.mat = mat;
    this.points = new THREE.Points(geo, mat); this.points.frustumCulled = false; scene.add(this.points);
  }
  spawn(x, y, z, vx, vy, vz, r, g, b, size, life, grav = 0, drag = 0, grow = 0) {
    if (this.n >= MAXP) return; const i = this.n++;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.col[i * 3] = r; this.col[i * 3 + 1] = g; this.col[i * 3 + 2] = b;
    this.size[i] = size; this.s0[i] = size; this.life[i] = life; this.max[i] = life; this.grav[i] = grav; this.drag[i] = drag; this.grow[i] = grow; this.alpha[i] = 1;
  }
  update(dt) {
    let i = 0;
    while (i < this.n) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) { this.kill(i); continue; }
      const k = i * 3, d = Math.max(0, 1 - this.drag[i] * dt);
      this.vel[k] *= d; this.vel[k + 1] = this.vel[k + 1] * d - this.grav[i] * dt; this.vel[k + 2] *= d;
      this.pos[k] += this.vel[k] * dt; this.pos[k + 1] += this.vel[k + 1] * dt; this.pos[k + 2] += this.vel[k + 2] * dt;
      const t = this.life[i] / this.max[i];
      this.alpha[i] = Math.min(1, t * 2.5);
      this.size[i] = this.s0[i] * (1 + this.grow[i] * (1 - t));
      i++;
    }
    this.geo.setDrawRange(0, this.n);
    for (const a of ['position', 'color', 'size', 'alpha']) this.geo.attributes[a].needsUpdate = true;
  }
  kill(i) {
    const j = --this.n; if (i === j) return;
    for (const arr of [this.pos, this.vel, this.col]) { arr[i * 3] = arr[j * 3]; arr[i * 3 + 1] = arr[j * 3 + 1]; arr[i * 3 + 2] = arr[j * 3 + 2]; }
    for (const arr of [this.size, this.alpha, this.life, this.max, this.grav, this.drag, this.grow, this.s0]) arr[i] = arr[j];
  }
}

export const FX = {
  init(scene) {
    this.scene = scene;
    this.glowTex = radialTex('rgba(255,255,255,1)', 'rgba(255,190,110,0.55)', 64, 0.1);
    this.starTex = starTex();
    this.smokeTex = radialTex('rgba(255,255,255,0.55)', 'rgba(255,255,255,0.25)', 64, 0.05);
    this.add = new Particles(scene, THREE.AdditiveBlending, this.glowTex);
    this.smoke = new Particles(scene, THREE.NormalBlending, this.smokeTex);
    // sprite pool
    this.sprites = [];
    for (let i = 0; i < 48; i++) {
      const m = new THREE.SpriteMaterial({ map: this.starTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0xffffff });
      const s = new THREE.Sprite(m); s.visible = false; scene.add(s); this.sprites.push({ s, life: 0, max: 1, s0: 1, s1: 1 });
    }
    // light pool
    this.lights = [];
    for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffaa55, 0, 14, 1.6); scene.add(l); this.lights.push({ l, life: 0, max: 1, i0: 0 }); }
    // rings (shockwaves / telegraph circles)
    this.rings = [];
    this.ringGeo = new THREE.RingGeometry(0.92, 1, 64); this.ringGeo.rotateX(-Math.PI / 2);
    this.discGeo = new THREE.CircleGeometry(1, 48); this.discGeo.rotateX(-Math.PI / 2);
    // decals
    this.decals = [];
    const dm = new THREE.MeshBasicMaterial({ map: radialTex('rgba(0,0,0,0.85)', 'rgba(0,0,0,0.45)', 64, 0.2), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(this.discGeo, dm); d.visible = false; d.renderOrder = 1; scene.add(d); this.decals.push(d); }
    this.decalI = 0;
    // ghosts (afterimages)
    this.ghosts = [];
    for (let i = 0; i < 4; i++) {
      const root = makeMannequin();
      const mat = new THREE.MeshBasicMaterial({ color: 0xff6a2a, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
      root.traverse((o) => { if (o.isMesh) { o.material = mat; o.frustumCulled = false; o.castShadow = false; } });
      const bones = {}; root.traverse((o) => { if (o.isBone) bones[o.name] = o; });
      root.visible = false; scene.add(root); this.ghosts.push({ root, mat, bones, life: 0 });
    }
    this.ghostI = 0;
    G.trauma = 0;
  },
  sprite(pos, { color = 0xffffff, size = 1, size1, life = 0.12, tex, rot } = {}) {
    const sp = this.sprites.find((q) => q.life <= 0) || this.sprites[0];
    sp.s.material.map = tex === 'glow' ? this.glowTex : this.starTex;
    sp.s.material.color.set(color); sp.s.material.opacity = 1; sp.s.material.rotation = rot ?? Math.random() * 6.28;
    sp.s.position.copy(pos); sp.s.scale.setScalar(size); sp.s.visible = true;
    sp.life = life; sp.max = life; sp.s0 = size; sp.s1 = size1 ?? size * 1.4;
  },
  light(pos, color = 0xffaa55, intensity = 30, life = 0.08, dist = 14) {
    let best = this.lights[0];
    for (const q of this.lights) if (q.life <= 0 || q.life / q.max < best.life / best.max) best = q;
    best.l.position.copy(pos); best.l.color.set(color); best.l.intensity = intensity; best.l.distance = dist;
    best.life = life; best.max = life; best.i0 = intensity;
  },
  sparks(pos, dir, n = 12, color = [1, 0.7, 0.3], speed = 9, spread = 0.8, size = 0.12) {
    for (let k = 0; k < n; k++) {
      const vx = (dir ? dir.x : 0) * speed + rand(-1, 1) * speed * spread;
      const vy = (dir ? dir.y : 0) * speed + rand(-0.3, 1) * speed * spread;
      const vz = (dir ? dir.z : 0) * speed + rand(-1, 1) * speed * spread;
      const b = rand(0.7, 1.4);
      this.add.spawn(pos.x, pos.y, pos.z, vx, vy, vz, color[0] * b * 2, color[1] * b * 2, color[2] * b * 2, size * rand(0.6, 1.3), rand(0.15, 0.45), 14, 2);
    }
  },
  embers(pos, n = 1, color = [1, 0.45, 0.12], spread = 0.4, rise = 1.2, size = 0.12, life = 1.4) {
    for (let k = 0; k < n; k++) this.add.spawn(pos.x + rand(-spread, spread), pos.y + rand(-spread, spread) * 0.5, pos.z + rand(-spread, spread), rand(-0.3, 0.3), rand(0.3, rise), rand(-0.3, 0.3), color[0] * 2, color[1] * 2, color[2] * 2, size * rand(0.6, 1.2), rand(life * 0.5, life), -0.2, 0.5);
  },
  puff(pos, n = 4, color = [0.18, 0.16, 0.15], size = 1.2, life = 1.2, rise = 0.8, spread = 0.5) {
    for (let k = 0; k < n; k++) this.smoke.spawn(pos.x + rand(-spread, spread), pos.y + rand(-spread, spread), pos.z + rand(-spread, spread), rand(-0.6, 0.6), rand(0.2, rise), rand(-0.6, 0.6), color[0], color[1], color[2], size * rand(0.7, 1.2), rand(life * 0.6, life), -0.1, 1.2, 1.5);
  },
  explosion(pos, scale = 1, color = 0xff8a3a) {
    this.sprite(pos, { color, size: 2.2 * scale, size1: 5 * scale, life: 0.35, tex: 'glow' });
    this.sprite(pos, { color: 0xffffff, size: 1.6 * scale, size1: 3 * scale, life: 0.15 });
    this.light(pos, color, 80 * scale, 0.35, 18 * scale);
    for (let k = 0; k < 40 * scale; k++) { const d = new THREE.Vector3(rand(-1, 1), rand(-0.2, 1), rand(-1, 1)).normalize(); this.add.spawn(pos.x, pos.y, pos.z, d.x * rand(4, 14) * scale, d.y * rand(4, 14) * scale, d.z * rand(4, 14) * scale, 2, rand(0.7, 1.2), 0.3, rand(0.15, 0.35) * scale, rand(0.3, 0.9), 12, 2); }
    for (let k = 0; k < 14 * scale; k++) this.add.spawn(pos.x + rand(-0.5, 0.5), pos.y + rand(-0.5, 0.5), pos.z + rand(-0.5, 0.5), rand(-3, 3), rand(1, 5), rand(-3, 3), 2.2, 0.9, 0.3, rand(0.6, 1.4) * scale, rand(0.25, 0.5), -2, 3, 1.5);
    this.puff(pos, 8 * scale, [0.12, 0.1, 0.1], 2.2 * scale, 1.8, 1.6, 0.8 * scale);
    this.shake(0.35 * scale);
    this.scorch(pos, 1.6 * scale);
  },
  scorch(pos, r) {
    const h = G.level?.heightAt?.(pos.x, pos.z) ?? 0; if (!isFinite(h) || Math.abs(h - pos.y) > 2.5) return;
    const d = this.decals[this.decalI++ % this.decals.length];
    d.position.set(pos.x, h + 0.03, pos.z); d.scale.setScalar(r); d.visible = true;
  },
  // Expanding flat ring (visual only; gameplay handled by hazards)
  ring(pos, { color = 0xff7a2a, r0 = 0.5, r1 = 10, life = 0.8, width = 1, opacity = 1, disc = false, follow } = {}) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const m = new THREE.Mesh(disc ? this.discGeo : this.ringGeo, mat); m.position.copy(pos); m.position.y += 0.06; m.scale.setScalar(r0);
    this.scene.add(m);
    const r = { m, mat, r0, r1, life, max: life, opacity, width, follow };
    this.rings.push(r); return r;
  },
  ghost(rig, color = 0xff6a2a, life = 0.35) {
    const g = this.ghosts[this.ghostI++ % this.ghosts.length];
    rig.root.updateMatrixWorld(true);
    g.root.position.copy(rig.root.position); g.root.quaternion.copy(rig.root.quaternion); g.root.scale.copy(rig.root.scale);
    for (const n in g.bones) { const b = rig.bones[n]; if (b) { g.bones[n].position.copy(b.position); g.bones[n].quaternion.copy(b.quaternion); } }
    g.mat.color.set(color); g.life = life; g.max = life; g.root.visible = true;
  },
  shake(a) { G.trauma = Math.min(1, (G.trauma || 0) + a); },
  update(dt) {
    this.add.update(dt); this.smoke.update(dt);
    for (const sp of this.sprites) {
      if (sp.life <= 0) continue; sp.life -= dt;
      const t = 1 - Math.max(0, sp.life) / sp.max;
      sp.s.scale.setScalar(sp.s0 + (sp.s1 - sp.s0) * t); sp.s.material.opacity = 1 - t * t;
      if (sp.life <= 0) sp.s.visible = false;
    }
    for (const q of this.lights) { if (q.life <= 0) { q.l.intensity = 0; continue; } q.life -= dt; q.l.intensity = q.i0 * Math.max(0, q.life / q.max); }
    for (let k = this.rings.length - 1; k >= 0; k--) {
      const r = this.rings[k]; r.life -= dt; const t = 1 - r.life / r.max;
      if (r.follow) r.m.position.copy(r.follow.pos ?? r.follow);
      r.m.scale.setScalar(r.r0 + (r.r1 - r.r0) * (r.ease === false ? t : 1 - (1 - t) * (1 - t)));
      r.mat.opacity = r.opacity * Math.min(1, (1 - t) * 2);
      if (r.life <= 0) { this.scene.remove(r.m); r.mat.dispose(); this.rings.splice(k, 1); }
    }
    for (const g of this.ghosts) { if (g.life <= 0) continue; g.life -= dt; g.mat.opacity = 0.45 * Math.max(0, g.life / g.max); if (g.life <= 0) g.root.visible = false; }
    G.trauma = Math.max(0, (G.trauma || 0) - dt * 1.6);
  },
};
