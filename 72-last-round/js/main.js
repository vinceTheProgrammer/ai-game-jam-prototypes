// Boot: renderer, lighting, post-processing, main loop.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { G } from './state.js';
import { Input } from './input.js';
import { loadAll } from './assets.js';
import { Audio } from './audio.js';
import * as Level from './level.js';
import { Player } from './player.js';
import { CameraRig } from './camera.js';
import { Combat } from './combat.js';
import { FX } from './fx.js';
import { World } from './world.js';
import { Game } from './game.js';
import { UI } from './ui.js';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, params.has('lowres') ? 1 : 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.08, 400);
G.scene = scene; G.camera = camera; G.level = Level; G.renderer = renderer;
G.world = World; G.game = Game; G.ui = UI; G.FX = FX; G.Combat = Combat; G.Audio = Audio;

// ---- sky dome: ash-choked dusk over a burning forge
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { t: { value: 0 } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
  fragmentShader: `uniform float t; varying vec3 vD;
    float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ float y = vD.y; vec3 top = vec3(0.008,0.01,0.018), mid = vec3(0.06,0.025,0.02), low = vec3(0.2,0.055,0.02);
      vec3 c = mix(low, mid, smoothstep(-0.15, 0.12, y)); c = mix(c, top, smoothstep(0.0, 0.35, y));
      // furnace glow to the north (−z)
      float g = pow(max(0.0, dot(vD, normalize(vec3(0.0, 0.05, -1.0)))), 6.0); c += vec3(1.0,0.3,0.06) * g * 0.45;
      vec2 uv = vD.xz / (abs(vD.y) + 0.25); float cl = n(uv*2.0 + vec2(t*0.02, 0.0))*0.6 + n(uv*5.0 - vec2(0.0, t*0.03))*0.4;
      c = mix(c, c*0.45 + vec3(0.06,0.03,0.025), smoothstep(0.45, 0.8, cl) * smoothstep(-0.05, 0.3, y));
      gl_FragColor = vec4(c * 0.45, 1.0); }`,
}));
sky.frustumCulled = false; scene.add(sky);
scene.fog = new THREE.FogExp2(0x1c0e09, 0.019);

// ---- lights
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.32;
const hemi = new THREE.HemisphereLight(0x6f7f9a, 0x3a1a0c, 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffb07a, 1.4);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
const sc = sun.shadow.camera; sc.left = -28; sc.right = 28; sc.top = 28; sc.bottom = -28; sc.near = 1; sc.far = 120;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0x5a8cff, 0.6); rim.position.set(-30, 20, 40); scene.add(rim);

// ---- post
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.6, 0.45, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); });

// ---- boot
UI.init(); Input.init(canvas);
const audioReady = Audio.init().catch((e) => console.warn(e));
await loadAll((p, f) => UI.loading(p * 0.9, 'Loading ' + f));
UI.loading(0.95, 'Building the Reliquary');
Level.buildLevel(scene);
FX.init(scene); Combat.init(scene);
const player = new Player(scene); G.player = player;
const cam = new CameraRig(camera); G.cam = cam;
const ents = Level.scanEntities();
World.init(scene, ents);
Game.init(ents);
window.Game = Game; window.World = World; window.Level = Level;
// warm shaders so the first fight doesn't hitch
player.pos.set(Game.start.x, Game.start.y, Game.start.z); cam.update(0.016, 0.016);
renderer.compile(scene, camera);
UI.loading(1, '');

function startGame() {
  audioReady.then(() => { Audio.resume(); Audio.startAmbient(); });
  UI.show('title', false); UI.show('hud', true);
  Game.begin();
  // dev skips
  if (params.has('at')) { const [x, z] = params.get('at').split(',').map(Number); player.pos.set(x, Level.groundAt(x, z), z); }
  if (params.has('warden')) { G.flags.warden = true; World.fogGone('warden'); Game.warden.dead = true; Game.warden.root.visible = false; World.showBeacon('10,33'); }
  if (params.has('rich')) player.shards = 5000;
  if (params.has('all')) { player.weapons = ['carbine', 'lance']; }
  if (params.has('god')) G.debug.god = true;
  if (!params.has('nolock')) Input.lock();
}
if (params.has('autostart')) startGame(); else UI.ready(startGame);

// pause on pointer-lock loss
canvas.addEventListener('click', () => { if (G.state === 'play' || G.state === 'paused') { Input.lock(); } });
document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === canvas;
  if (!locked && G.state === 'play' && !params.has('nolock')) { G.state = 'paused'; UI.show('pause', true); }
  if (locked && G.state === 'paused') { G.state = 'play'; UI.show('pause', false); }
});
document.getElementById('pause').addEventListener('click', () => Input.lock());
document.getElementById('end').addEventListener('click', () => location.reload());

// ---- loop
let last = performance.now();
function frame() {
  const now = performance.now(); let realDt = Math.min(0.05, (now - last) / 1000); last = now;
  G.realTime += realDt;
  let scale = G.timeScale;
  if (G.slowmo > 0) { G.slowmo -= realDt; scale *= G.slowmoScale; if (G.slowmo <= 0) G.slowmoScale = 1; }
  if (G.hitstop > 0) { G.hitstop -= realDt; scale = 0; }
  if (G.state === 'paused' || G.state === 'title') scale = 0;
  const dt = realDt * scale; G.dt = dt; G.time += dt;
  if (G.state !== 'title') {
    if (G.debug.god) player.hp = player.hpMax;
    if (dt > 0) {
      player.update(dt);
      for (const e of G.enemies) e.update(dt);
      Combat.update(dt);
      World.update(dt);
      Game.update(dt);
    }
    FX.update(dt);
    cam.update(dt, G.state === 'paused' ? 0 : realDt);
    const close = cam.curDist < 0.75; player.root.visible = !close; player.scarf.visible = !close; // camera pinned against cover
    G.trauma = Math.max(0, (G.trauma || 0) - realDt * 1.6);
    UI.update(realDt);
  }
  // shadows follow the player
  sun.position.set(player.pos.x + 10, player.pos.y + 50, player.pos.z + 7); sun.target.position.copy(player.pos); sun.target.updateMatrixWorld();
  sky.position.copy(camera.position); sky.material.uniforms.t.value = G.realTime;
  composer.render();
  if (dt > 0 || G.state !== 'play') Input.endFrame(); else Input.endFrameMouse();
}
G.frame = frame;
G.step = (n = 1, dt = 1 / 60) => { for (let k = 0; k < n; k++) { last = performance.now() - dt * 1000; frame(); } };
if (params.has('timer')) setInterval(frame, 16); else renderer.setAnimationLoop(frame);
