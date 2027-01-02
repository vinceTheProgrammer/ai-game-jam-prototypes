// Interactables: beacons, chests, items, notes, doors, fog gates, shard wisps, death cache.
import * as THREE from 'three';
import { G, TILE, rand, damp } from './state.js';
import { Assets, cloneModel } from './assets.js';
import { Rig } from './character.js';
import { Colliders, NOTES, CHESTS, ITEMS, BEACON_NAMES, tileAt, NavBlock, groundAt } from './level.js';
import { FX } from './fx.js';
import { Audio } from './audio.js';
import { WEAPONS } from './player.js';

const _v = new THREE.Vector3();
export function kitMesh(name) {
  const g = new THREE.Group();
  for (const p of Assets.kit[name] || []) { const m = new THREE.Mesh(p.geometry, p.material); m.applyMatrix4(p.matrix); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  return g;
}
const ITEM_INFO = {
  spread: { name: 'SPREAD GUN', desc: 'Five-way fan. Shreds crowds up close. Press 1/2 or scroll to swap.' },
  lance: { name: 'LASER LANCE', desc: 'Hold LMB to charge, release: piercing beam that breaks posture.' },
  grenades: { name: 'FRAG CHARGES ×2', desc: 'G to throw. The blast erases nearby enemy bolts. (+1 max)' },
  stimcell: { name: 'STIM CELL', desc: 'Your stim capacity grows by one.' },
};

function fogMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, a: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float t; uniform float a; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 p=vUv*vec2(4.0,5.0); float v=n(p+vec2(0.0,-t*0.6))*0.6+n(p*2.3+vec2(t*0.3,-t))*0.4;
        float edge=smoothstep(0.0,0.15,vUv.x)*smoothstep(1.0,0.85,vUv.x)*smoothstep(0.0,0.1,vUv.y)*smoothstep(1.0,0.6,vUv.y);
        vec3 c=mix(vec3(1.0,0.75,0.35),vec3(1.0,1.0,0.9),v); gl_FragColor=vec4(c*0.9, (0.14+0.36*v)*edge*a); }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
}

export const World = {
  beacons: [], chests: [], items: [], notes: [], doors: [], fogs: [], wisps: [], cache: null,
  init(scene, ents) {
    this.scene = scene;
    this.cacheLight = new THREE.PointLight(0xff3010, 0, 6, 2); scene.add(this.cacheLight);
    for (const e of ents) {
      if (e.ch === 'B' || e.ch === 'V') this.addBeacon(e);
      else if (e.ch === 'C' || e.ch === 'K') this.addChest(e);
      else if (e.ch === 'i') this.addItem(e);
      else if (e.ch === '?') this.addNote(e);
      else if ('dDY'.includes(e.ch)) this.addDoor(e);
      else if (e.ch === 'F') this.addFog(e);
      else if (e.ch === 'R') this.addPillar(e);
      else if (e.ch === 'x') this.addCrates(e);
    }
  },
  // ---------------------------------------------------------------- builders
  addBeacon(e) {
    const g = new THREE.Group(); g.position.set(e.x, e.y, e.z);
    const base = kitMesh('Prop_ItemHolder'); base.scale.setScalar(1.6); g.add(base);
    const col = kitMesh('Column_Astra'); col.scale.set(0.9, 0.8, 0.9); col.position.set(0, 0.2, 0.25); g.add(col);
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0x553322, emissiveIntensity: 0.6, metalness: 0.3, roughness: 0.2 }));
    crystal.position.y = 2.9; g.add(crystal);
    const light = new THREE.PointLight(0xff8a3a, 0, 14, 1.5); light.position.y = 2.9; g.add(light);
    this.scene.add(g);
    const b = { ...e, g, crystal, light, lit: false, name: BEACON_NAMES[e.key] || 'Beacon', hidden: e.ch === 'V', r: 2.4 };
    if (b.hidden) g.visible = false;
    Colliders.push({ minx: e.x - 0.45, maxx: e.x + 0.45, minz: e.z - 0.45, maxz: e.z + 0.45, top: e.y + 3, active: !b.hidden, bullet: false, ref: b });
    b.col = Colliders[Colliders.length - 1];
    this.beacons.push(b);
  },
  addChest(e) {
    const root = cloneModel('prop_chest'); root.scale.setScalar(1.3); root.position.set(e.x, e.y, e.z); root.rotation.y = Math.PI;
    root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.scene.add(root);
    const rig = new Rig(root, 'prop_chest', false); rig.play('Chest_Idle_Closed');
    const glow = new THREE.PointLight(0xffb060, 6, 5, 2); glow.position.set(e.x, e.y + 1.2, e.z); this.scene.add(glow);
    Colliders.push({ minx: e.x - 1.0, maxx: e.x + 1.0, minz: e.z - 0.5, maxz: e.z + 0.5, top: e.y + 0.9, active: true });
    this.chests.push({ ...e, root, rig, glow, open: false, item: CHESTS[e.key]?.item, r: 1.9 });
  },
  addItem(e) {
    const g = new THREE.Group(); g.position.set(e.x + 0.5, e.y, e.z + 0.5);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false })); orb.material.color.multiplyScalar(3); orb.position.y = 0.5; g.add(orb);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.2, 3, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.position.y = 1.5; g.add(beam);
    this.scene.add(g);
    this.items.push({ ...e, g, orb, taken: false, item: ITEMS[e.key]?.item, r: 1.6 });
  },
  addNote(e) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.strokeStyle = 'rgba(255,170,80,1)'; x.lineWidth = 4; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.stroke(); x.font = 'bold 56px serif'; x.fillStyle = 'rgba(255,190,110,1)'; x.textAlign = 'center'; x.fillText('✦', 64, 84);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(e.x, e.y + 0.04, e.z); m.material.color.setScalar(2); this.scene.add(m);
    this.notes.push({ ...e, m, text: NOTES[e.key] || '', r: 2.4 });
  },
  addDoor(e) {
    const horiz = tileAt(e.i - 1, e.j) === '#' || tileAt(e.i + 1, e.j) === '#';
    const g = new THREE.Group(); g.position.set(e.x, e.y, e.z); g.rotation.y = horiz ? 0 : Math.PI / 2;
    const frame = kitMesh('Door_Frame_Square'); g.add(frame);
    const L = kitMesh('Door_DarkMetal'); L.position.set(0, 0, 0); g.add(L);
    const R = kitMesh('Door_DarkMetal'); R.scale.x = -1; g.add(R);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.6, 0.22), new THREE.MeshBasicMaterial({ color: e.ch === 'd' ? 0x40ff90 : 0xff4030, toneMapped: false })); glow.material.color.multiplyScalar(2.5); glow.position.set(0, 2, 0); g.add(glow);
    this.scene.add(g);
    const col = horiz ? { minx: e.x - 2, maxx: e.x + 2, minz: e.z - 0.3, maxz: e.z + 0.3 } : { minx: e.x - 0.3, maxx: e.x + 0.3, minz: e.z - 2, maxz: e.z + 2 };
    Object.assign(col, { top: e.y + 5, active: true }); Colliders.push(col);
    NavBlock.add(e.key);
    this.doors.push({ ...e, g, L, R, glow, col, horiz, open: 0, target: 0, r: 2.6 });
  },
  addFog(e) {
    const horiz = tileAt(e.i - 1, e.j) === '#' || tileAt(e.i + 1, e.j) === '#';
    const mat = fogMaterial();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 5), mat); m.position.set(e.x, e.y + 2.5, e.z); m.rotation.y = horiz ? 0 : Math.PI / 2;
    this.scene.add(m);
    const col = horiz ? { minx: e.x - 2, maxx: e.x + 2, minz: e.z - 0.25, maxz: e.z + 0.25 } : { minx: e.x - 0.25, maxx: e.x + 0.25, minz: e.z - 2, maxz: e.z + 2 };
    Object.assign(col, { top: e.y + 5, active: true, bullet: false }); Colliders.push(col);
    // which boss: crown fog is north (j small)
    const boss = e.j < 14 ? 'colossus' : 'warden';
    // outside direction: warden fog outside is east (+x), crown fog outside is south (+z)
    const out = boss === 'warden' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
    NavBlock.add(e.key);
    this.fogs.push({ ...e, m, mat, col, horiz, boss, out, gone: false, r: 2.4 });
  },
  addPillar(e) {
    const g = kitMesh('Column_Large_Straight'); g.position.set(e.x, e.y, e.z); g.scale.set(1.7, 1, 1.7); this.scene.add(g);
    const ring = kitMesh('Platform_Round1'); ring.position.set(e.x, e.y + 0.02, e.z); ring.scale.setScalar(0.55); this.scene.add(ring);
    Colliders.push({ minx: e.x - 1.25, maxx: e.x + 1.25, minz: e.z - 1.25, maxz: e.z + 1.25, top: e.y + 12, active: true });
  },
  addCrates(e) {
    const spots = [[-0.7, 0, -0.4, 'Prop_Crate4'], [0.6, 0, 0.3, 'Prop_Crate4'], [-0.6, 1.12, -0.4, 'Prop_Crate3'], [0.9, 0, -0.9, 'Prop_Barrel_Large']];
    for (const [dx, dy, dz, n] of spots) {
      const g = kitMesh(n); const half = n === 'Prop_Crate4' ? 0.56 : n === 'Prop_Crate3' ? 0.5 : 0.27;
      g.position.set(e.x + dx, e.y + dy + (n === 'Prop_Barrel_Large' ? 0 : half), e.z + dz); g.rotation.y = rand(-0.3, 0.3); this.scene.add(g);
      if (dy === 0) Colliders.push({ minx: e.x + dx - half, maxx: e.x + dx + half, minz: e.z + dz - half, maxz: e.z + dz + half, top: e.y + (n === 'Prop_Crate4' ? 2.2 : 1.1), active: true });
    }
  },
  // ---------------------------------------------------------------- per frame
  update(dt) {
    const P = G.player; const t = G.time;
    if (this.fogWalk) { const fw = this.fogWalk; fw.t += dt; const u = Math.min(1, fw.t / 0.9); P.pos.lerpVectors(fw.from, fw.to, u); P.vel.set(0, 0, 0); if (u >= 1 || P.state !== 'interact') { fw.f.col.active = true; this.fogWalk = null; } }
    for (const b of this.beacons) {
      if (b.hidden) continue;
      b.crystal.rotation.y += dt * (b.lit ? 1.5 : 0.3); b.crystal.position.y = 2.9 + Math.sin(t * 2) * 0.06;
      if (b.lit) { b.light.intensity = 18 + Math.sin(t * 9) * 3 + Math.sin(t * 23) * 2; if (Math.random() < 0.5) FX.embers(_v.set(b.x, b.y + 2.9, b.z), 1, [1, 0.5, 0.15], 0.25, 1.2, 0.14, 1.2); }
    }
    for (const it of this.items) { if (it.taken) continue; it.orb.position.y = 0.5 + Math.sin(t * 3 + it.x) * 0.08; if (Math.random() < 0.1) FX.embers(_v.set(it.g.position.x, it.y + 0.5, it.g.position.z), 1, [1, 0.7, 0.3], 0.1, 0.8, 0.08, 0.8); }
    for (const c of this.chests) c.rig.update(dt);
    for (const d of this.doors) {
      let want = 0;
      if (d.ch === 'd') want = P.pos.distanceTo(_v.set(d.x, d.y, d.z)) < 7 ? 1 : 0;
      if (d.ch === 'D') want = G.flags.shortcut ? 1 : 0;
      if (d.ch === 'Y') want = G.flags.warden ? 1 : 0;
      if (want !== d.target) { d.target = want; Audio.play('door', { pos: _v.set(d.x, d.y + 1, d.z), vol: 0.6 }); }
      d.open = damp(d.open, d.target, 5, dt);
      d.L.position.x = -d.open * 2.0; d.R.position.x = d.open * 2.0;
      d.col.active = d.open < 0.6;
      if (d.open > 0.6) NavBlock.delete(d.key); else NavBlock.add(d.key);
      d.glow.visible = d.open < 0.1;
    }
    for (const f of this.fogs) {
      f.mat.uniforms.t.value = t;
      if (f.gone) { f.mat.uniforms.a.value = Math.max(0, f.mat.uniforms.a.value - dt); if (f.mat.uniforms.a.value <= 0) f.m.visible = false; }
    }
    // notes auto-display
    let note = null;
    for (const n of this.notes) if (Math.hypot(P.pos.x - n.x, P.pos.z - n.z) < n.r && Math.abs(P.pos.y - n.y) < 2) note = n;
    G.ui?.note(note ? note.text : null);
    // wisps (shards flying to the player)
    for (let k = this.wisps.length - 1; k >= 0; k--) {
      const w = this.wisps[k]; w.t += dt;
      if (w.t < 0.35) { w.pos.addScaledVector(w.vel, dt); w.vel.multiplyScalar(0.9); }
      else { const tp = _v.set(P.pos.x, P.pos.y + 1.1, P.pos.z); const d = tp.clone().sub(w.pos); const l = d.length(); if (l < 0.5 || w.t > 4) { P.shards += w.val; this.wisps.splice(k, 1); if (Math.random() < 0.5) Audio.play('pickup', { vol: 0.12, rate: 2 }); G.ui?.shardTick(); continue; } w.vel.lerp(d.normalize().multiplyScalar(14 + w.t * 10), Math.min(1, dt * 6)); w.pos.addScaledVector(w.vel, dt); }
      FX.add.spawn(w.pos.x, w.pos.y, w.pos.z, 0, 0, 0, 2.2, 1.2, 0.4, 0.16, 0.25);
    }
    // death cache
    if (this.cache) {
      const c = this.cache; c.t += dt;
      if (Math.random() < 0.6) FX.embers(c.pos, 1, [0.9, 0.2, 0.1], 0.3, 1.6, 0.16, 1);
      c.light.intensity = 6 + Math.sin(c.t * 5) * 2;
      if (!P.dead && P.pos.distanceTo(c.pos) < 1.5) { P.shards += c.amount; Audio.play('warp', { vol: 0.5 }); FX.sparks(c.pos, null, 20, [1, 0.5, 0.2], 5); G.ui?.banner(`RECOVERED ${c.amount} SHARDS`, 1.6, 'small'); this.clearCache(); }
    }
    const db = !P.dead && G.state === 'play' && (P.state === 'move' || P.state === 'sprint' || P.state === 'jump') ? P.findDeathblow() : null;
    G.ui?.prompt(db ? 'F — DEATHBLOW' : this.nearest(P)?.label || null);
  },
  nearest(P) {
    if (P.dead || (P.state !== 'move' && P.state !== 'sprint')) return null;
    const near = (o) => Math.hypot(P.pos.x - o.x, P.pos.z - o.z) < o.r && Math.abs(P.pos.y - o.y) < 2;
    for (const b of this.beacons) if (!b.hidden && near(b)) return { label: b.lit ? 'E — Rest at ' + b.name : 'E — Kindle the beacon', fn: () => this.useBeacon(b) };
    for (const c of this.chests) if (!c.open && near(c)) return { label: 'E — Open', fn: () => this.openChest(c) };
    for (const it of this.items) if (!it.taken && Math.hypot(P.pos.x - it.g.position.x, P.pos.z - it.g.position.z) < it.r && Math.abs(P.pos.y - it.y) < 2) return { label: 'E — Pick up', fn: () => this.takeItem(it) };
    for (const d of this.doors) if (d.ch === 'D' && !G.flags.shortcut && near(d)) {
      const northSide = P.pos.z < d.z;
      return northSide ? { label: 'E — Open the shortcut', fn: () => this.openShortcut(d) } : { label: 'Locked. It opens from the other side.', fn: () => Audio.play('click', { vol: 0.5 }) };
    }
    for (const d of this.doors) if (d.ch === 'Y' && !G.flags.warden && near(d)) return { label: 'Sealed by the Gatewarden', fn: () => {} };
    for (const f of this.fogs) if (!f.gone && near(f)) {
      const side = (P.pos.x - f.x) * f.out.x + (P.pos.z - f.z) * f.out.z;
      if (side > 0 && !(G.boss && G.boss.active && !G.boss.dormant)) return { label: 'E — Pass through the fog', fn: () => this.passFog(f) };
    }
    return null;
  },
  interact(P) { const n = this.nearest(P); if (n) n.fn(); },
  // ---------------------------------------------------------------- actions
  useBeacon(b) {
    const P = G.player;
    if (!b.lit) {
      b.lit = true; G.flags['beacon_' + b.key] = true;
      b.crystal.material.emissive.setHex(0xff7a2a); b.crystal.material.emissiveIntensity = 4;
      Audio.play('gong', { vol: 0.7, rate: 1.2 }); Audio.play('fog', { vol: 0.5, rate: 0.8 });
      FX.sparks(_v.set(b.x, b.y + 2.9, b.z), null, 30, [1, 0.6, 0.2], 6); FX.light(_v, 0xff8a3a, 60, 0.8, 20);
      G.ui?.banner('BEACON KINDLED', 2.2);
    }
    G.game.rest(b);
  },
  openChest(c) {
    const P = G.player; c.open = true;
    P.setState('interact'); P.interactDur = 1.3; P.yaw = Math.atan2(c.x - P.pos.x, c.z - P.pos.z);
    P.rig.play('Chest_Open', { loop: false, speed: 1.1, restart: true, fade: 0.1 });
    c.rig.play('Chest_Open', { loop: false, speed: 0.8, restart: true });
    Audio.play('door', { pos: _v.set(c.x, c.y, c.z), vol: 0.6, rate: 1.3 });
    P.onInteractDone = () => { c.glow.intensity = 1; this.grant(c.item); };
  },
  takeItem(it) {
    const P = G.player; it.taken = true; it.g.visible = false;
    P.setState('interact'); P.interactDur = 0.75;
    P.rig.play('PickUp_Table', { loop: false, speed: 1.3, restart: true, fade: 0.1 });
    P.onInteractDone = () => this.grant(it.item);
  },
  grant(item) {
    const P = G.player; const info = ITEM_INFO[item]; if (!info) return;
    Audio.play('pickup', { vol: 0.7 }); Audio.play('gong', { vol: 0.25, rate: 2 });
    if (item === 'spread' || item === 'lance') { if (!P.weapons.includes(item)) { if (P.weapons.length < 2) P.weapons.push(item); else P.weapons[1] = item; } P.wi = P.weapons.indexOf(item); }
    if (item === 'grenades') { P.grenMax += 1; P.grenades = Math.min(P.grenMax, P.grenades + 2); }
    if (item === 'stimcell') { P.stimMax += 1; P.stims += 1; }
    G.flags['item_' + item] = true;
    G.ui?.itemPopup(info.name, info.desc);
  },
  openShortcut(d) {
    const P = G.player; P.setState('interact'); P.interactDur = 1.1;
    P.rig.play('Interact', { loop: false, speed: 1.2, restart: true, fade: 0.1 });
    P.onInteractDone = () => { G.flags.shortcut = true; Audio.play('lever', { vol: 0.8 }); G.ui?.banner('SHORTCUT OPENED', 1.8, 'small'); };
  },
  passFog(f) {
    const P = G.player;
    P.setState('interact'); P.interactDur = 1.0;
    P.rig.play('Walk_Loop', { fade: 0.1 });
    const from = P.pos.clone(); const to = new THREE.Vector3(f.x - f.out.x * 1.6, P.pos.y, f.z - f.out.z * 1.6);
    if (f.horiz) to.x = f.x; else to.z = f.z;
    P.yaw = Math.atan2(-f.out.x, -f.out.z);
    Audio.play('fog', { vol: 0.8 });
    f.col.active = false;
    this.fogWalk = { from, to, t: 0, f };
    P.onInteractDone = () => { f.col.active = true; G.game.startBoss(f.boss); };
  },
  fogGone(boss) { for (const f of this.fogs) if (f.boss === boss) { f.gone = true; f.col.active = false; NavBlock.delete(f.key); } },
  showBeacon(key) { const b = this.beacons.find((q) => q.key === key); if (b) { b.hidden = false; b.g.visible = true; b.col.active = true; FX.explosion(_v.set(b.x, b.y + 1.5, b.z), 0.6, 0xff8a3a); } },
  dropShards(pos, n) {
    if (!n) return; const k = Math.min(8, Math.max(3, Math.round(n / 25)));
    for (let i = 0; i < k; i++) this.wisps.push({ pos: pos.clone(), vel: new THREE.Vector3(rand(-3, 3), rand(2, 5), rand(-3, 3)), t: -i * 0.04, val: Math.round(n / k) });
  },
  placeCache(pos, amount) {
    this.clearCache(); if (amount <= 0) return;
    const light = this.cacheLight; light.position.copy(pos).add(new THREE.Vector3(0, 0.8, 0));
    this.cache = { pos: pos.clone().add(new THREE.Vector3(0, 0.6, 0)), amount, light, t: 0 };
  },
  clearCache() { if (this.cache) { this.cacheLight.intensity = 0; this.cache = null; } },
};
