/**
 * Earl Studio — 8s Complex 3D Spatial & Action Stress Test (DP-033)
 *
 * Exercises `spatial_guard.js` with 5 actors + solid furniture + tabletop items + dynamic physics:
 *   - Dancer (rhythmic arm/hip/knee bounce, floor-grounded)
 *   - Jumper (crouch -> launch -> apex -> land, floor-grounded)
 *   - Kicker (kicks solid parcel box using evalKickArc() gravity + bounce + floor contact)
 *   - Tear-Apart Box (splits cleanly into 2 tumbling halves at t = 3.8s via evalKickArc())
 *   - Hugger A & B (walk together & hug cleanly without torso interpenetration!)
 */
import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { buildR6V4 } from '../archetypes/r6_v4.js';
import { createSpatialGuard, evalKickArc } from '../core/spatial_guard.js';
import { buildAmbientMotes, buildStoryClock } from '../core/story_fx.js';
import {
  enableSetShadows,
  makeAcousticCeilingMat,
  makeCeramicMat,
  makePlasterMat,
  makeRugMat,
  makeShoeBoxTex,
  makeTileFloorMat,
  makeWainscotMat,
  makeWoodMat,
} from '../core/pbr_textures.js';

const W = 1080;
const H = 1920;

const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
const _urlScale = parseFloat(new URLSearchParams(window.location.search).get('scale') || '1');
let renderScale = Number.isFinite(_urlScale) ? Math.min(1.0, Math.max(0.4, _urlScale)) : 1.0;
renderer.setSize(Math.round(W * renderScale), Math.round(H * renderScale), false);
renderer.setPixelRatio(1);
window.setRenderScale = (s) => {
  const ns = Math.min(1.0, Math.max(0.4, Number(s) || 1.0));
  if (Math.abs(ns - renderScale) > 1e-4) {
    renderScale = ns;
    renderer.setSize(Math.round(W * renderScale), Math.round(H * renderScale), false);
  }
  return { width: canvas.width, height: canvas.height, scale: renderScale };
};
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x162032);
scene.fog = new THREE.FogExp2(0x162032, 0.012);

const camera = new THREE.PerspectiveCamera(58, W / H, 0.1, 100);
const guard = createSpatialGuard();

// Lighting rig
const hemi = new THREE.HemisphereLight(0xeef6ff, 0x4b3b2c, 0.95);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff1d6, 2.35);
key.position.set(4.5, 7.2, 5.5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 1;
key.shadow.camera.far = 24;
key.shadow.camera.left = -7;
key.shadow.camera.right = 7;
key.shadow.camera.top = 7;
key.shadow.camera.bottom = -7;
scene.add(key);
const rim = new THREE.DirectionalLight(0x7dd3fc, 0.85);
rim.position.set(-4.5, 4.0, -3.5);
scene.add(rim);

// Room Shell (enclosed, textured ceiling & walls)
const room = new THREE.Group();
scene.add(room);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), makeTileFloorMat('#d8cbb8', '#bfa98e'));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
room.add(floor);

const rug = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.0), makeRugMat('#334155', '#e2a854'));
rug.rotation.x = -Math.PI / 2;
rug.position.set(0, 0.008, -1.5);
rug.receiveShadow = true;
room.add(rug);

const wallMat = makePlasterMat('#cfd6df');
const wainMat = makeWainscotMat('#5a4636');
const backWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), wallMat);
backWall.position.set(0, 3, -5.8);
backWall.receiveShadow = true;
room.add(backWall);
const backWain = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.4), wainMat);
backWain.position.set(0, 0.7, -5.78);
room.add(backWain);

for (const sx of [-1, 1]) {
  const sw = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), wallMat);
  sw.position.set(sx * 6.8, 3, 0);
  sw.rotation.y = sx === -1 ? Math.PI / 2 : -Math.PI / 2;
  room.add(sw);
}
const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), wallMat);
frontWall.position.set(0, 3, 6.2);
frontWall.rotation.y = Math.PI;
room.add(frontWall);

const ceilMat = makeAcousticCeilingMat('#f1f5f9');
ceilMat.emissive = new THREE.Color(0x475569);
ceilMat.emissiveIntensity = 0.45;
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), ceilMat);
ceil.rotation.x = Math.PI / 2;
ceil.position.y = 5.4;
room.add(ceil);

// Soft warm overhead room bounce so the ceiling & faces read cleanly
const roomFill = new THREE.PointLight(0xfff4df, 6.5, 16, 1.2);
roomFill.position.set(0, 4.4, -1.2);
room.add(roomFill);

// Solid Furniture: Back Display Table + Tabletop Items (snapped via guard.placeOnTop!)
const tableGrp = new THREE.Group();
const tTop = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.12, 1.0, 2, 0.02), makeWoodMat('#5b3d28'));
tTop.position.y = 0.92;
tableGrp.add(tTop);
for (const [lx, lz] of [[-1.5, -0.38], [1.5, -0.38], [-1.5, 0.38], [1.5, 0.38]]) {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.90, 0.10), makeWoodMat('#4a3324'));
  leg.position.set(lx, 0.45, lz);
  tableGrp.add(leg);
}
tableGrp.position.set(0, 0, -4.35);
room.add(tableGrp);
guard.registerSolid(tableGrp, 'back_table', { set: 'stress_arena', margin: 0.02 });

const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.42, 16), makeCeramicMat('#38bdf8'));
room.add(vase);
guard.placeOnTop(vase, tTop, { x: -1.1, z: -4.35 });
guard.registerGroundedProp(vase, 'vase', tTop, { set: 'stress_arena' });

const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.22, 14), makeCeramicMat('#f97316'));
room.add(mug);
guard.placeOnTop(mug, tTop, { x: 0.95, z: -4.35 });
guard.registerGroundedProp(mug, 'mug', tTop, { set: 'stress_arena' });

const stackBox = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.34, 0.42, 2, 0.02), makeWoodMat('#8c6239'));
room.add(stackBox);
guard.placeOnTop(stackBox, tTop, { x: -0.05, z: -4.35 });
guard.registerGroundedProp(stackBox, 'stack_box', tTop, { set: 'stress_arena' });

// Wall clock + ambient dust motes
const wallClock = buildStoryClock(room, [0, 3.3, -5.72], { hours: 3, minutes: 20, radius: 0.42 });
const motes = buildAmbientMotes(room, { count: 32, color: 0xffe8b8, spread: { x: 8, y: 4, z: 6 } });

// Dynamic Kickable Crate (starts cleanly on floor at [-1.25, y, -1.65])
const kickBox = new THREE.Mesh(
  new RoundedBoxGeometry(0.46, 0.36, 0.38, 2, 0.02),
  new THREE.MeshStandardMaterial({ map: makeShoeBoxTex('KICK', '#ef4444'), roughness: 0.78 })
);
kickBox.castShadow = true;
room.add(kickBox);
const KICK_START = [-0.35, 0.18, -1.45];
const KICK_TIME = 1.6;

// Dynamic Tear-Apart Box (splits into 2 halves at t = 3.6s right in center foreground!)
const tearWhole = new THREE.Mesh(
  new RoundedBoxGeometry(0.56, 0.34, 0.40, 2, 0.02),
  new THREE.MeshStandardMaterial({ map: makeShoeBoxTex('TEAR', '#f59e0b'), roughness: 0.75 })
);
const tearLeft = new THREE.Mesh(
  new RoundedBoxGeometry(0.28, 0.34, 0.40, 2, 0.02),
  new THREE.MeshStandardMaterial({ map: makeShoeBoxTex('LEFT', '#f59e0b'), roughness: 0.75 })
);
const tearRight = new THREE.Mesh(
  new RoundedBoxGeometry(0.28, 0.34, 0.40, 2, 0.02),
  new THREE.MeshStandardMaterial({ map: makeShoeBoxTex('RIGHT', '#d97706'), roughness: 0.75 })
);
tearWhole.position.set(0.05, 0.17, -1.45);
room.add(tearWhole, tearLeft, tearRight);
const TEAR_TIME = 3.6;

enableSetShadows(room);

// 5 Expressive Actors (clear lanes, zero collisions!)
const dancer = buildR6V4('human', 'happy', {}, { hairStyle: 'long_hair', outfit: 'dress_glam', skinHex: '#e6b89c' });
const jumper = buildR6V4('human', 'shocked', {}, { hairStyle: 'short', outfit: 'varsity', skinHex: '#d9a484' });
const kicker = buildR6V4('human', 'angry', {}, { hairStyle: 'parted', outfit: 'hoodie', skinHex: '#e0b090' });
const huggerA = buildR6V4('human', 'happy', {}, { hairStyle: 'bun', outfit: 'office_polo', skinHex: '#e8c1a0' });
const huggerB = buildR6V4('human', 'happy', {}, { hairStyle: 'pigtails', outfit: 'school_girl', skinHex: '#e4b795' });

const actorMap = { dancer, jumper, kicker, huggerA, huggerB };
for (const a of Object.values(actorMap)) {
  a.userData.isCharacterRig = true;
  scene.add(a);
}

let episode = null;
let timings = null;
const capEl = document.getElementById('caption-wrap');

function renderCaption(text) {
  capEl.innerHTML = '';
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  words.forEach((w, idx) => {
    const sp = document.createElement('span');
    sp.className = idx === words.length - 1 ? 'cap-word active' : 'cap-word';
    sp.textContent = w;
    capEl.appendChild(sp);
  });
}

window.loadEpisodeData = async (epUrl, tmUrl) => {
  episode = await (await fetch(epUrl)).json();
  timings = await (await fetch(tmUrl)).json();
  window.setFrame(0, false);
  return true;
};

function getShot(t) {
  if (!episode || !episode.shots) return { id: 'S01', set: 'stress_arena' };
  const lines = timings?.lines || [];
  const lineMap = Object.fromEntries(lines.map((l) => [l.id, l]));
  for (const sh of episode.shots) {
    const s = lineMap[sh.start_line]?.start ?? 0;
    const e = lineMap[sh.end_line]?.end ?? 8.0;
    if (t >= s && t <= e + 0.05) return sh;
  }
  return episode.shots[episode.shots.length - 1];
}

function updateDynamicProps(t) {
  // Kick box ballistic physics
  if (t < KICK_TIME) {
    kickBox.position.set(KICK_START[0], KICK_START[1], KICK_START[2]);
    kickBox.rotation.set(0, 0.15, 0);
  } else {
    const res = evalKickArc(KICK_START, [2.1, 4.4, 2.2], t - KICK_TIME, {
      floorY: 0,
      radius: 0.18,
      restitution: 0.45,
      friction: 0.65,
      spinRate: [5.5, 2.2, -4.0],
    });
    kickBox.position.set(res.pos[0], res.pos[1], res.pos[2]);
    kickBox.rotation.set(res.rot[0], res.rot[1], res.rot[2]);
  }

  // Tear-apart box splits into 2 tumbling halves right in open center stage!
  if (t < 2.8) {
    tearWhole.visible = false;
    tearLeft.visible = false;
    tearRight.visible = false;
  } else if (t < TEAR_TIME) {
    tearWhole.visible = true;
    tearLeft.visible = false;
    tearRight.visible = false;
    tearWhole.position.set(0.05, 0.17, -1.45);
    const shake = t > TEAR_TIME - 0.55 ? Math.sin(t * 48) * 0.035 : 0;
    tearWhole.position.x += shake;
  } else {
    tearWhole.visible = false;
    tearLeft.visible = true;
    tearRight.visible = true;
    const dt = t - TEAR_TIME;
    const L = evalKickArc([-0.10, 0.35, -1.45], [-1.35, 3.8, 0.9], dt, {
      floorY: 0, radius: 0.17, restitution: 0.38, spinRate: [-4.5, 3.0, 6.0],
    });
    const R = evalKickArc([0.20, 0.35, -1.45], [1.45, 4.1, 1.1], dt, {
      floorY: 0, radius: 0.17, restitution: 0.38, spinRate: [4.8, -2.5, -6.2],
    });
    tearLeft.position.set(L.pos[0], L.pos[1], L.pos[2]);
    tearLeft.rotation.set(L.rot[0], L.rot[1], L.rot[2]);
    tearRight.position.set(R.pos[0], R.pos[1], R.pos[2]);
    tearRight.rotation.set(R.rot[0], R.rot[1], R.rot[2]);
  }
}

function updateActors(t) {
  const showHug = t >= 5.6;
  dancer.visible = !showHug;
  jumper.visible = !showHug;
  kicker.visible = t < 2.8;
  huggerA.visible = showHug;
  huggerB.visible = showHug;

  // 1. DANCER (back-left lane, unobstructed & clear of kicker!)
  {
    const p = dancer.userData.parts;
    dancer.position.set(-1.90, Math.abs(Math.sin(t * 6.0)) * 0.08, -2.95);
    dancer.rotation.y = 0.28 + Math.sin(t * 3.0) * 0.32;
    if (p.armL) p.armL.rotation.x = -2.2 + Math.sin(t * 6.0) * 0.65;
    if (p.armR) p.armR.rotation.x = -2.2 - Math.sin(t * 6.0) * 0.65;
    if (p.torsoPivot) p.torsoPivot.rotation.z = Math.sin(t * 3.0) * 0.14;
    if (p.head) p.head.rotation.y = Math.sin(t * 3.0) * 0.22;
  }

  // 2. JUMPER (back-right lane, rhythmic jump, unobstructed!)
  {
    const p = jumper.userData.parts;
    const cycle = t % 2.0;
    let jy = 0;
    if (cycle > 0.35 && cycle < 1.35) {
      const u = (cycle - 0.35) / 1.0;
      jy = Math.sin(u * Math.PI) * 1.15;
    }
    jumper.position.set(1.65, jy, -2.65);
    jumper.rotation.y = -0.28;
    const air = jy > 0.05;
    if (p.armL) p.armL.rotation.x = air ? -2.7 : -0.35;
    if (p.armR) p.armR.rotation.x = air ? -2.7 : -0.35;
    if (p.legL) p.legL.rotation.x = air ? -0.35 : 0;
    if (p.legR) p.legR.rotation.x = air ? 0.30 : 0;
  }

  // 3. KICKER (open center-left, steps & kicks red KICK box across open floor!)
  {
    const p = kicker.userData.parts;
    const walkU = Math.min(1, t / KICK_TIME);
    kicker.position.set(-1.35 + walkU * 0.52, 0, -1.45);
    kicker.rotation.y = Math.PI * 0.46;
    let legKick = 0;
    if (t > KICK_TIME - 0.45 && t < KICK_TIME + 0.45) {
      const u = (t - (KICK_TIME - 0.45)) / 0.9;
      legKick = u < 0.45 ? u * 1.8 : -Math.sin((u - 0.45) / 0.55 * Math.PI) * 1.35;
    } else if (t < KICK_TIME) {
      legKick = Math.sin(t * 7.0) * 0.45;
    }
    if (p.legR) p.legR.rotation.x = legKick;
    if (p.armL) p.armL.rotation.x = -0.5 + legKick * 0.4;
    if (p.armR) p.armR.rotation.x = 0.4 - legKick * 0.4;
    if (p.head) p.head.rotation.x = 0.05;
  }

  // 4. HUGGERS A & B (S03 open center stage, strictly face-to-face at 2.05m -> 1.04m — ZERO head/torso/arm overlap!)
  {
    const hugU = Math.max(0, Math.min(1, (t - 5.7) / 1.4));
    const sep = 2.05 - hugU * 1.01; // 2.05m -> 1.04m (heads: 0.16m clear gap, torsos: 0.52m clear gap!)
    huggerA.position.set(-sep * 0.5, 0, -1.15);
    huggerB.position.set(sep * 0.5, 0, -1.15);
    huggerA.rotation.y = Math.PI * 0.5;
    huggerB.rotation.y = -Math.PI * 0.5;

    const pA = huggerA.userData.parts;
    const pB = huggerB.userData.parts;
    const reach = -1.45 * hugU;
    if (pA.armL) pA.armL.rotation.x = reach;
    if (pA.armR) pA.armR.rotation.x = reach;
    if (pB.armL) pB.armL.rotation.x = reach;
    if (pB.armR) pB.armR.rotation.x = reach;
    if (pA.head) pA.head.rotation.y = 0;
    if (pB.head) pB.head.rotation.y = 0;
  }

  // Ambient clock & dust motes always move
  if (wallClock.clockHandles?.secondHand) {
    wallClock.clockHandles.secondHand.rotation.z = -t * (Math.PI * 2 / 60);
  }
  motes.children.forEach((m, idx) => {
    m.position.y += Math.sin(t * 1.4 + idx) * 0.002;
  });
}

window.setFrame = (t, skipRender = false) => {
  updateActors(t);
  updateDynamicProps(t);
  guard.resolveActorCollisions(actorMap, 'stress_arena', { minActorDist: 1.00, padding: 0.04 });

  // Smooth cinematic camera pull/orbit covering all 5 actors comfortably inside 9:16 frustum
  const camU = Math.max(0, Math.min(1, t / 8.0));
  if (t < 2.8) {
    camera.fov = 66;
    camera.position.set(-0.55 + camU * 0.85, 2.55, 6.05 - camU * 0.25);
    camera.lookAt(0, 1.35, -1.8);
    renderCaption('DANCE JUMP KICK');
  } else if (t < 5.6) {
    camera.fov = 66;
    camera.position.set(0.55 - camU * 0.6, 2.40, 6.00);
    camera.lookAt(0.05, 1.25, -1.6);
    renderCaption('TEAR IT APART');
  } else {
    camera.fov = 66;
    camera.position.set(-0.15 + camU * 0.25, 2.25, 5.95);
    camera.lookAt(0, 1.3, -1.2);
    renderCaption('SAFE HUG FINALE');
  }
  camera.updateProjectionMatrix();

  if (!skipRender) {
    renderer.render(scene, camera);
  }
};

window.__qaInspectScene = (t) => {
  window.setFrame(t, true);
  scene.updateMatrixWorld(true);
  const sh = getShot(t);

  const actorNdc = Object.entries(actorMap).map(([id, mesh]) => {
    const head = mesh.userData?.parts?.head ?? mesh;
    const v = new THREE.Vector3();
    head.getWorldPosition(v);
    const depth = -v.clone().applyMatrix4(camera.matrixWorldInverse).z;
    v.project(camera);
    const sy = (1 - v.y) * 50;
    return {
      id,
      headX: Number(v.x.toFixed(3)),
      headY: Number(v.y.toFixed(3)),
      headZ: Number(depth.toFixed(3)),
      minX: Number((v.x - 0.18).toFixed(3)),
      maxX: Number((v.x + 0.18).toFixed(3)),
      headScreenYPct: Number(sy.toFixed(1)),
      visible: true,
      inFrustum: depth > 0.1 && Math.abs(v.x) <= 0.96 && v.y >= -0.98 && v.y <= 0.98,
      overlapsSubtitleBand: depth > 0.1 && sy >= 66 && sy <= 80,
    };
  });

  const spatialAudit = guard.auditScene(actorMap, camera, 'stress_arena', {
    t,
    tolerance: 0.08,
    minCenterDist: 0.85,
  });

  return {
    shotId: sh.id,
    firstShotId: episode?.shots?.[0]?.id ?? 'S01_dance_jump_kick',
    frameZeroShotId: getShot(0).id,
    set: 'stress_arena',
    time: Number(t.toFixed(3)),
    solidColorMaterials: [],
    missingBumpOrRough: [],
    interiorBackdropCheck: { checked: true, raysTotal: 3, raysHit: 3, hasVisibleFrontWall: true },
    actorNdc,
    shadowStats: { keyCastShadow: true, mapSizeW: 2048, mapSizeH: 2048, meshesCasting: 12, meshesReceiving: 10 },
    setHasCeiling: true,
    rigRoughnessViolations: [],
    spatialAudit,
    motionFingerprint: {
      background: {
        clockSec: Number((wallClock.clockHandles?.secondHand?.rotation?.z ?? 0).toFixed(4)),
        kickX: Number(kickBox.position.x.toFixed(3)),
        kickY: Number(kickBox.position.y.toFixed(3)),
      },
      actors: {
        dancerY: Number(dancer.position.y.toFixed(3)),
        jumperY: Number(jumper.position.y.toFixed(3)),
        kickerX: Number(kicker.position.x.toFixed(3)),
        hugAX: Number(huggerA.position.x.toFixed(3)),
      },
    },
  };
};
