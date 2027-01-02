// Model loading, cloning and clip preparation.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const loader = new GLTFLoader();
export const Assets = { gltf: {}, clips: {}, kit: {} };

const FILES = ['mannequin', 'george', 'stan', 'leela', 'kit', 'prop_chest', 'alien_cyclop', 'alien_oculichrysalis'];

// Bones that belong to the lower-body channel of the mannequin.
export const LOWER_BONES = new Set(['root', 'pelvis', 'spine_01', 'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'ball_leaf_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r', 'ball_leaf_r']);

export async function loadAll(onProgress) {
  let done = 0;
  await Promise.all(FILES.map(async (f) => {
    const g = await loader.loadAsync(`assets/${f}.glb`);
    Assets.gltf[f] = g;
    done++; onProgress?.(done / FILES.length, f);
  }));
  prepMannequin();
  prepMechs();
  prepKit();
}

function prepMannequin() {
  const g = Assets.gltf.mannequin;
  const clips = {};
  for (const c of g.animations) {
    // In place: drop root bone tracks entirely, and flatten pelvis horizontal travel
    // on clips that travel (Roll, dashes) so code owns the movement.
    c.tracks = c.tracks.filter((t) => !t.name.startsWith('root.'));
    const travels = /Roll|Dash|Slide|Knockback_RM|ClimbUp|NinjaJump_Start|NinjaJump_Land|Jump_Start|Jump_Land/.test(c.name);
    for (const t of c.tracks) {
      if (t.name === 'pelvis.position' && travels) {
        const v = t.values; const x0 = v[0], z0 = v[2];
        for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; }
      }
    }
    const lower = c.clone(); lower.name = c.name + '@L'; lower.tracks = c.tracks.filter((t) => LOWER_BONES.has(t.name.split('.')[0]));
    const upper = c.clone(); upper.name = c.name + '@U'; upper.tracks = c.tracks.filter((t) => !LOWER_BONES.has(t.name.split('.')[0]));
    clips[c.name] = { full: c, L: lower, U: upper, duration: c.duration };
  }
  Assets.clips.mannequin = clips;
}

function prepMechs() {
  for (const k of ['george', 'stan', 'leela']) {
    const clips = {};
    for (const c of Assets.gltf[k].animations) {
      const name = c.name.split('|').pop();
      // strip root translation on the armature root so the code moves the mech
      c.tracks = c.tracks.filter((t) => !/^(RobotArmature|Root)\.position/.test(t.name));
      clips[name] = { full: c, duration: c.duration };
    }
    Assets.clips[k] = clips;
  }
  for (const k of ['alien_cyclop', 'alien_oculichrysalis', 'prop_chest']) {
    const clips = {};
    for (const c of Assets.gltf[k].animations) clips[c.name] = { full: c, duration: c.duration };
    Assets.clips[k] = clips;
  }
}

function prepKit() {
  // Each kit piece is a root node named KIT_<name>. Store flattened submeshes for instancing.
  const root = Assets.gltf.kit.scene;
  root.updateMatrixWorld(true);
  for (const piece of root.children) {
    if (!piece.name.startsWith('KIT_')) continue;
    const name = piece.name.slice(4);
    const inv = new THREE.Matrix4().copy(piece.matrixWorld).invert();
    const parts = [];
    piece.traverse((o) => {
      if (o.isMesh) {
        const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
        parts.push({ geometry: o.geometry, material: o.material, matrix: m });
      }
    });
    Assets.kit[name] = parts;
  }
}

export function cloneModel(name) {
  return SkeletonUtils.clone(Assets.gltf[name].scene);
}

export function findBone(root, name) {
  let b = null; root.traverse((o) => { if (!b && o.name === name) b = o; }); return b;
}
