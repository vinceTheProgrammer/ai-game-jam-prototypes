// DOM HUD, screens and menus.
import * as THREE from 'three';
import { G, clamp } from './state.js';
import { WEAPONS } from './player.js';
import { areaAt } from './level.js';

const $ = (id) => document.getElementById(id);
const _v = new THREE.Vector3();

export const UI = {
  init() {
    this.el = {};
    for (const id of ['hud', 'hp', 'hpLag', 'st', 'pPost', 'pPostWrap', 'focus', 'stims', 'grens', 'weapons', 'shards', 'area', 'goal', 'cross', 'lock', 'bars', 'boss', 'bossName', 'bossHp', 'bossHpLag', 'bossPost', 'bossLives', 'prompt', 'banner', 'bannerSmall', 'note', 'item', 'itemName', 'itemDesc', 'flash', 'vignette', 'menu', 'title', 'dead', 'end', 'pause', 'loadBar', 'loadTxt', 'startBtn', 'endStats', 'hitm']) this.el[id] = $(id);
    this.hpLag = 1; this.bossLag = 1; this.bannerT = 0; this.smallT = 0; this.itemT = 0; this.flashA = 0; this.hurtA = 0; this.hitT = 0;
    this.enemyBars = new Map();
    this.lastArea = null;
  },
  show(id, on) { this.el[id].style.display = on ? '' : 'none'; },
  // ------------------------------------------------------------ events
  banner(text, dur = 2, kind) {
    if (kind === 'small') { this.el.bannerSmall.textContent = text; this.smallT = dur; this.el.bannerSmall.style.opacity = text ? 1 : 0; return; }
    this.el.banner.innerHTML = text; this.bannerT = dur; this.el.banner.style.opacity = text ? 1 : 0;
  },
  areaTitle(name) { this.el.banner.innerHTML = `<span class="areaT">${name}</span>`; this.bannerT = 2.6; this.el.banner.style.opacity = 1; },
  flash(color, a) { this.el.flash.style.background = color; this.flashA = Math.max(this.flashA, a); },
  deflectFlash() { this.flash('radial-gradient(circle, rgba(255,240,200,0) 40%, rgba(255,230,170,0.55) 100%)', 0.9); this.pop('DEFLECT', '#ffe6a0'); },
  perfect() { this.flash('radial-gradient(circle, rgba(120,200,255,0) 35%, rgba(120,200,255,0.5) 100%)', 1); this.pop('PERFECT DODGE', '#9fd8ff'); },
  deathblow() { this.flash('radial-gradient(circle, rgba(255,0,0,0) 20%, rgba(200,0,0,0.6) 100%)', 1); this.pop('DEATHBLOW', '#ff5a40', true); },
  hurt(d) { this.hurtA = Math.min(1, this.hurtA + 0.3 + d / 60); },
  healFlash() { this.flash('radial-gradient(circle, rgba(255,160,60,0) 40%, rgba(255,160,60,0.4) 100%)', 0.7); },
  noStamina() { const s = this.el.st.parentElement; s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); },
  flashWeapon() { this.el.weapons.classList.remove('bump'); void this.el.weapons.offsetWidth; this.el.weapons.classList.add('bump'); },
  shardTick() { this.el.shards.classList.remove('bump'); void this.el.shards.offsetWidth; this.el.shards.classList.add('bump'); },
  hitmarker(weak) { this.hitT = 0.12; this.el.hitm.className = weak ? 'weak' : ''; },
  pop(text, color, big) {
    const d = document.createElement('div'); d.className = 'pop' + (big ? ' big' : ''); d.textContent = text; d.style.color = color;
    document.body.appendChild(d); setTimeout(() => d.remove(), 900);
  },
  note(text) {
    if (text === this.noteText) return; this.noteText = text;
    this.el.note.textContent = text || ''; this.el.note.style.opacity = text ? 1 : 0;
  },
  prompt(text) { if (text === this.promptText) return; this.promptText = text; this.el.prompt.textContent = text || ''; this.el.prompt.style.opacity = text ? 1 : 0; },
  itemPopup(name, desc) { this.el.itemName.textContent = name; this.el.itemDesc.textContent = desc; this.itemT = 4.5; this.el.item.style.opacity = 1; },
  // ------------------------------------------------------------ per frame
  update(dt) {
    const P = G.player; if (!P) return;
    const e = this.el;
    // vitals
    const hp = clamp(P.hp / P.hpMax, 0, 1); this.hpLag = hp > this.hpLag ? hp : Math.max(hp, this.hpLag - dt * 0.35);
    e.hp.style.width = hp * 100 + '%'; e.hpLag.style.width = this.hpLag * 100 + '%';
    e.hp.parentElement.style.width = 260 + (P.hpMax - 100) * 1.4 + 'px';
    e.st.style.width = clamp(P.st / P.stMax, 0, 1) * 100 + '%'; e.st.parentElement.style.width = 220 + (P.stMax - 100) * 1.2 + 'px';
    const pp = clamp(P.posture / 100, 0, 1); e.pPost.style.width = pp * 100 + '%'; e.pPostWrap.style.opacity = pp > 0.02 ? 1 : 0;
    e.pPost.style.background = pp > 0.75 ? '#ffb040' : '#e8d9b0';
    let fh = ''; for (let k = 0; k < 3; k++) { const f = clamp(P.focus - k, 0, 1); fh += `<i class="${f >= 1 ? 'full' : ''}" style="--f:${f}"></i>`; } e.focus.innerHTML = fh;
    e.stims.innerHTML = `<b>${P.stims}</b>/${P.stimMax}`; e.grens.innerHTML = `<b>${P.grenades}</b>/${P.grenMax}`;
    e.shards.textContent = P.shards;
    let wh = '';
    P.weapons.forEach((id, k) => { const w = WEAPONS[id]; const h = P.heat[id]; wh += `<div class="w ${k === P.wi ? 'on' : ''} ${P.vent > 0 && k === P.wi ? 'vent' : ''}"><span>${k + 1}</span>${w.name}<em style="width:${h}%"></em></div>`; });
    if (wh !== this.wh) { e.weapons.innerHTML = wh; this.wh = wh; }
    // area + objective
    const a = areaAt(P.pos.x, P.pos.z);
    if (a && a !== this.lastArea) { this.visited ||= new Set(); if (this.lastArea && G.state === 'play' && !this.visited.has(a.name)) this.areaTitle(a.name); this.visited.add(a.name); this.lastArea = a; }
    const goal = G.flags.colossus ? 'The Crown is silent' : a ? (a.goal === 'Defeat the Gatewarden' && G.flags.warden ? 'Climb to the Crown (north)' : a.goal) : '';
    e.area.textContent = a?.name || ''; e.goal.textContent = goal;
    // timers
    if (this.bannerT > 0) { this.bannerT -= dt; if (this.bannerT <= 0) e.banner.style.opacity = 0; }
    if (this.smallT > 0) { this.smallT -= dt; if (this.smallT <= 0) e.bannerSmall.style.opacity = 0; }
    if (this.itemT > 0) { this.itemT -= dt; if (this.itemT <= 0) e.item.style.opacity = 0; }
    this.flashA = Math.max(0, this.flashA - dt * 3); e.flash.style.opacity = this.flashA;
    this.hurtA = Math.max(0, this.hurtA - dt * 1.5); e.vignette.style.opacity = Math.max(this.hurtA, hp < 0.3 ? 0.35 + Math.sin(G.realTime * 6) * 0.15 : 0);
    this.hitT -= dt; e.hitm.style.opacity = this.hitT > 0 ? 1 : 0;
    // crosshair
    const cam = G.camera; const W = innerWidth, H = innerHeight;
    e.cross.className = G.aim?.target ? (G.aim.weak ? 'weak' : 'on') : '';
    e.cross.classList.toggle('charge', P.charge > 0);
    e.cross.style.setProperty('--c', clamp(P.charge / WEAPONS.lance.charge, 0, 1));
    // lock reticle
    if (G.lock && !G.lock.dead) {
      _v.copy(G.lock.aimPoint(false)).project(cam);
      e.lock.style.display = _v.z < 1 ? '' : 'none'; e.lock.style.transform = `translate(${(_v.x * 0.5 + 0.5) * W}px, ${(-_v.y * 0.5 + 0.5) * H}px)`;
    } else e.lock.style.display = 'none';
    // enemy bars
    const seen = new Set();
    for (const en of G.enemies) {
      if (en.isBoss || en.dead || !en.aware || !en.root?.visible) continue;
      const d = en.pos.distanceTo(P.pos); if (d > 28) continue;
      const showHp = en.hp < en.maxHp || en.posture > 1 || G.lock === en; if (!showHp) continue;
      _v.set(en.pos.x, en.pos.y + en.height + 0.35, en.pos.z).project(cam); if (_v.z > 1) continue;
      let b = this.enemyBars.get(en);
      if (!b) { b = document.createElement('div'); b.className = 'ebar'; b.innerHTML = '<div class="eh"><i></i></div><div class="ep"><i></i></div>'; e.bars.appendChild(b); this.enemyBars.set(en, b); }
      seen.add(en);
      b.style.transform = `translate(${(_v.x * 0.5 + 0.5) * W}px, ${(-_v.y * 0.5 + 0.5) * H}px)`;
      b.children[0].firstChild.style.width = clamp(en.hp / en.maxHp, 0, 1) * 100 + '%';
      const pr = clamp(en.posture / en.maxPosture, 0, 1); b.children[1].firstChild.style.width = pr * 100 + '%';
      b.classList.toggle('broken', en.broken > 0);
    }
    for (const [en, b] of this.enemyBars) if (!seen.has(en)) { b.remove(); this.enemyBars.delete(en); }
    // boss bar
    const B = G.boss;
    if (B && !B.dormant && !B.dead && G.state !== 'title') {
      e.boss.style.display = ''; e.bossName.textContent = B.name;
      const bh = clamp(B.hp / B.maxHp, 0, 1); this.bossLag = bh > this.bossLag ? bh : Math.max(bh, this.bossLag - dt * 0.25);
      e.bossHp.style.width = bh * 100 + '%'; e.bossHpLag.style.width = this.bossLag * 100 + '%';
      e.bossPost.style.width = clamp(B.posture / B.maxPosture, 0, 1) * 100 + '%';
      e.bossPost.parentElement.classList.toggle('broken', B.broken > 0);
      let lv = ''; for (let k = 0; k < B.maxLives; k++) lv += `<i class="${k < B.lives ? 'on' : ''}"></i>`; e.bossLives.innerHTML = lv;
    } else e.boss.style.display = 'none';
  },
  // ------------------------------------------------------------ screens
  loading(p, txt) { this.el.loadBar.style.width = p * 100 + '%'; if (txt) this.el.loadTxt.textContent = txt; },
  ready(onStart) { this.el.loadTxt.textContent = ''; this.el.startBtn.style.display = ''; this.el.title.onclick = () => { this.el.title.onclick = null; onStart(); }; },
  menu(html, handlers) {
    const m = this.el.menu; m.innerHTML = html; m.style.display = '';
    m.querySelectorAll('[data-a]').forEach((b) => { b.onclick = (ev) => { ev.stopPropagation(); handlers[b.dataset.a]?.(b.dataset.v); }; });
  },
  closeMenu() { this.el.menu.style.display = 'none'; this.el.menu.innerHTML = ''; },
  deathScreen(on) { this.el.dead.style.opacity = on ? 1 : 0; this.el.dead.style.pointerEvents = 'none'; },
  ending(stats) {
    const t = Math.round((performance.now() - stats.start) / 1000);
    this.el.endStats.innerHTML = `Time <b>${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}</b> · Deaths <b>${stats.deaths}</b> · Deflects <b>${stats.deflects}</b> · Perfect dodges <b>${stats.perfect}</b> · Kills <b>${stats.kills}</b>`;
    this.el.end.style.display = ''; requestAnimationFrame(() => (this.el.end.style.opacity = 1));
  },
};
