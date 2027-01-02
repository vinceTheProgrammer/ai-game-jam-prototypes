// Game flow: spawning, beacons (rest / level / travel), death + shard cache, bosses, ending.
import * as THREE from 'three';
import { G } from './state.js';
import { Input } from './input.js';
import { scanEntities, groundAt } from './level.js';
import { ENEMY_TYPES } from './enemies.js';
import { Gatewarden, Colossus } from './bosses.js';
import { World } from './world.js';
import { Combat } from './combat.js';
import { Audio } from './audio.js';
import { FX } from './fx.js';

const STAT_INFO = {
  vigor: ['VIGOR', 'Max health +14'],
  endurance: ['ENDURANCE', 'Max stamina +14'],
  firepower: ['FIREPOWER', 'All damage +12%'],
};

export const Game = {
  killed: new Set(),
  init(ents) {
    this.ents = ents;
    for (const e of ents) {
      const T = ENEMY_TYPES[e.ch];
      if (T) { G.enemies.push(new T(e)); continue; }
      if (e.ch === 'G') { this.warden = new Gatewarden(e); G.enemies.push(this.warden); }
      if (e.ch === 'X') { this.colossus = new Colossus(e); G.enemies.push(this.colossus); }
      if (e.ch === 'P') this.start = e;
    }
    this.startBeacon = World.beacons.find((b) => b.key === '13,53');
    this.spawnAt = { pos: new THREE.Vector3(this.start.x, this.start.y, this.start.z), yaw: Math.PI };
    this.lastSafe = this.spawnAt.pos.clone();
  },
  begin() {
    const P = G.player; P.reset(this.spawnAt.pos, this.spawnAt.yaw); G.cam.snapBehind(this.spawnAt.yaw);
    G.state = 'play'; G.stats.start = performance.now();
    G.ui.areaTitle('THE RELIQUARY OF THE LAST ROUND');
  },
  level() { const l = G.player.lv; return l.vigor + l.endurance + l.firepower; },
  cost() { return 180 + this.level() * 110; },
  // ------------------------------------------------------------------ beacons
  rest(b) {
    const P = G.player;
    this.spawnAt = { pos: new THREE.Vector3(b.x, b.y, b.z + (b.key === '14,13' ? 2.2 : -2.2)), yaw: b.key === '14,13' ? Math.PI : 0, beacon: b };
    const sp = this.spawnAt.pos; sp.y = groundAt(sp.x, sp.z);
    P.setState('rest'); P.vel.set(0, 0, 0); P.yaw = Math.atan2(b.x - P.pos.x, b.z - P.pos.z);
    P.rig.play('Sitting_Enter', { loop: false, speed: 1.2, restart: true, fade: 0.15 });
    setTimeout(() => { if (P.state === 'rest') P.rig.play('Sitting_Idle_Loop', { fade: 0.3 }); }, 900);
    G.state = 'rest'; G.lock = null;
    P.hp = P.hpMax; P.st = P.stMax; P.stims = P.stimMax; P.grenades = P.grenMax; P.posture = 0;
    this.respawnEnemies();
    Audio.play('warp', { vol: 0.4, rate: 0.7 });
    Input.unlock();
    this.beaconMenu(b);
  },
  beaconMenu(b, tab = 'main') {
    const P = G.player; const lit = World.beacons.filter((q) => q.lit && q !== b && !q.hidden);
    const c = this.cost();
    let h = `<h2>${b.name}</h2><div class="sub">Health, stims and charges restored. The Reliquary's dead rise again.</div>`;
    if (tab === 'main') {
      h += `<button data-a="tab" data-v="level">Attune (level up)</button>`;
      h += `<button data-a="tab" data-v="travel" ${lit.length ? '' : 'disabled'}>Travel</button>`;
      h += `<button data-a="leave">Rise</button>`;
    } else if (tab === 'level') {
      h += `<div class="sub">Shards <b>${P.shards}</b> · Level <b>${this.level()}</b> · Next costs <b>${c}</b></div>`;
      for (const k in STAT_INFO) h += `<button data-a="up" data-v="${k}" ${P.shards >= c ? '' : 'disabled'}>${STAT_INFO[k][0]} <b>${P.lv[k]}</b><small>${STAT_INFO[k][1]}</small></button>`;
      h += `<button data-a="tab" data-v="main">Back</button>`;
    } else if (tab === 'travel') {
      for (const q of lit) h += `<button data-a="go" data-v="${q.key}">${q.name}</button>`;
      h += `<button data-a="tab" data-v="main">Back</button>`;
    }
    G.ui.menu(h, {
      tab: (v) => { Audio.play('ui', { vol: 0.4 }); this.beaconMenu(b, v); },
      up: (k) => { if (P.shards < this.cost()) return; P.shards -= this.cost(); P.lv[k]++; P.hp = P.hpMax; P.st = P.stMax; Audio.play('gong', { vol: 0.5, rate: 1.5 }); FX.embers(P.aimPoint(), 20, [1, 0.6, 0.2], 0.5, 2); this.beaconMenu(b, 'level'); },
      go: (key) => { const q = World.beacons.find((x) => x.key === key); G.ui.closeMenu(); Audio.play('warp', { vol: 0.7 }); G.ui.flash('#000', 1); P.pos.set(q.x, q.y, q.z - 2.2); P.pos.y = groundAt(P.pos.x, P.pos.z); G.cam.pivot.set(0, 0, 0); this.rest(q); },
      leave: () => this.leaveRest(),
    });
  },
  leaveRest() {
    const P = G.player; G.ui.closeMenu(); Audio.play('ui', { vol: 0.4, rate: 0.8 });
    P.rig.play('Sitting_Exit', { loop: false, speed: 1.3, restart: true, fade: 0.15 });
    P.setState('interact'); P.interactDur = 0.9; P.onInteractDone = null;
    G.state = 'play'; Input.lock();
  },
  respawnEnemies() {
    Combat.clear();
    for (const e of G.enemies) {
      if (e.isBoss) { if (!e.dead) { e.resetState(); } continue; }
      if (e.dead || e.aware || e.state === 'return' || e.hp < e.maxHp) e.resetState();
    }
    this.killed.clear();
  },
  // ------------------------------------------------------------------ death
  onPlayerDeath() {
    if (G.state === 'dead') return;
    const P = G.player; G.stats.deaths++; G.state = 'dead'; G.lock = null;
    // the shards you carried wait where you fell (or at the last solid ground)
    const g = groundAt(P.pos.x, P.pos.z);
    const spot = isFinite(g) && P.pos.y > -5 ? new THREE.Vector3(P.pos.x, g, P.pos.z) : this.lastSafe.clone();
    World.placeCache(spot, P.shards); P.shards = 0;
    Audio.stopMusic(1.5);
    setTimeout(() => { G.ui.deathScreen(true); Audio.play('gong', { vol: 0.8, rate: 0.5 }); }, 900);
    setTimeout(() => this.respawn(), 4200);
  },
  respawn() {
    const P = G.player; G.ui.deathScreen(false);
    if (G.boss && !G.boss.dead) { G.boss.resetState(); G.boss = null; }
    this.respawnEnemies();
    P.reset(this.spawnAt.pos, this.spawnAt.yaw); G.cam.snapBehind(this.spawnAt.yaw); G.cam.pivot.set(0, 0, 0);
    G.state = 'play';
    G.ui.flash('#000', 1);
    if (this.spawnAt.beacon) G.ui.banner('', 0);
  },
  // ------------------------------------------------------------------ bosses
  startBoss(which) {
    const B = which === 'warden' ? this.warden : this.colossus;
    if (!B || B.dead) return;
    G.boss = B; B.resetState(); B.awaken();
    Audio.playMusic(which === 'warden' ? 'warden' : 'boss', 0.5);
    G.ui.banner(`<span class="bossT">${B.name}</span>`, 2.6);
  },
  bossDefeated(B) {
    Audio.stopMusic(4);
    G.boss = null;
    if (B.kind === 'warden') {
      G.flags.warden = true; World.fogGone('warden');
      setTimeout(() => { G.ui.banner('<span class="felled">WARDEN FELLED</span>', 4); Audio.play('gong', { vol: 0.9, rate: 0.7 }); }, 1500);
      setTimeout(() => World.showBeacon('10,33'), 3500);
    } else {
      G.flags.colossus = true; World.fogGone('colossus');
      setTimeout(() => { G.ui.banner('<span class="felled">THE FORGE IS SILENT</span>', 5); Audio.play('gong', { vol: 1, rate: 0.5 }); }, 3200);
      setTimeout(() => { G.state = 'end'; Input.unlock(); G.ui.ending(G.stats); }, 8500);
    }
  },
  update(dt) {
    const P = G.player;
    if (!P.dead && !P.air && isFinite(groundAt(P.pos.x, P.pos.z)) && G.state === 'play') this.lastSafe.copy(P.pos);
  },
};
