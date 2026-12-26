/**
 * Earl Studio (2.5D Mode) — Reusable Engine v2 Regression Stress Test Scene
 *
 * Tests EVERY upgraded reusable 2.5D module together in one fast 6-shot suite:
 *   - cutout_people_locked.js (H1_p1p4_bold, articulated hands, 2-seg IK, PH_HAIR_CATALOG)
 *   - spatial_guard_25d.js    (registerSolid, attachToActorHand, resolveActorCollisions, auditScene)
 *   - env_25d_helpers.js      (makeSubtleAsphaltMat, buildSkyBackdrop, applyE3LightingPreset, buildPracticalBulb)
 *   - props_25d_kit.js        (buildFramedPortrait, buildDetailedWindow, buildSwingDoor, buildTable,
 *                              buildChair, buildFence, buildWateringCan, buildSteamingMug, buildReadableProp)
 *   - camera_25d.js           (applyCameraMotion, checkHeadClearance)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import {
  makeAcousticCeilingMat,
  makePlasterMat,
  makeTileFloorMat,
  makeWoodMat,
} from '../../../../../engine/web/core/pbr_textures.js';
import { buildAmbientMotes } from '../../../../../engine/web/core/story_fx.js';
import { buildLocked25DPerson, computeWalkState } from '../core/cutout_people_locked.js';
import { createSpatialGuard25D } from '../core/spatial_guard_25d.js';
import { applyCameraMotion, checkHeadClearance } from '../core/camera_25d.js';
import {
  applyE3LightingPreset,
  buildDriftingClouds,
  buildPracticalBulb,
  buildRainStreaks,
  buildSkyBackdrop,
  computeCanvasLuminanceStats,
  makeGrassMat,
  makeSubtleAsphaltMat,
  setup25DSet,
} from '../core/env_25d_helpers.js';
import {
  buildChair,
  buildDetailedWindow,
  buildFence,
  buildFramedPortrait,
  buildMovingBox,
  buildReadableProp,
  buildSteamingMug,
  buildSwingDoor,
  buildTable,
  buildWateringCan,
} from '../core/props_25d_kit.js';
import { loadThemePack } from '../../../themes/_schema/theme_loader.js';

const W = 1080;
const H = 1920;
const params = new URLSearchParams(window.location.search);
let renderScale = Math.max(0.25, Math.min(1.0, parseFloat(params.get('scale') || '1') || 1.0));

const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(Math.round(W * renderScale), Math.round(H * renderScale), false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.10;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x69a7df);
const camera = new THREE.PerspectiveCamera(52, W / H, 0.1, 80);

const hemi = new THREE.HemisphereLight(0xe3f2ff, 0x5c5342, 1.05);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xfff1cf, 2.3);
keyLight.position.set(4.5, 7.6, 5.4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 26;
keyLight.shadow.camera.left = -8;
keyLight.shadow.camera.right = 8;
keyLight.shadow.camera.top = 8;
keyLight.shadow.camera.bottom = -4;
scene.add(keyLight);

const halationEl = document.getElementById('halation');
const gradeEl = document.getElementById('grade');

// Locked H1_p1p4_bold Cast exercising NEW hairstyles & outfits!
const CAST = {
  ate: { role: 'ate', gender: 'female', hairStyle: 'high_ponytail', outfit: 'apron_home', topHex: '#2563eb', accentHex: '#f8fafc', pantsHex: '#334155', height: 2.75 },
  kuya: { role: 'kuya', gender: 'male', hairStyle: 'curly_kulot', outfit: 'raincoat', topHex: '#ca8a04', pantsHex: '#1e293b', height: 2.82 },
  tatay: { role: 'tatay', gender: 'male', hairStyle: 'teen_fade', outfit: 'barong_casual', topHex: '#f1eadc', pantsHex: '#1e293b', height: 2.86 },
  boy: { role: 'bata', gender: 'male', hairStyle: 'boy_crop', outfit: 'sando_shorts', topHex: '#2563eb', pantsHex: '#1e293b', height: 2.0 },
  girl: { role: 'bata', gender: 'female', hairStyle: 'bob_cut', outfit: 'floral_daster', topHex: '#d9778b', height: 2.04 },
};
const actors = {};
for (const [k, cfg] of Object.entries(CAST)) {
  const a = buildLocked25DPerson(cfg);
  a.name = k;
  a.visible = false;
  scene.add(a);
  actors[k] = a;
}

const spatialGuard = createSpatialGuard25D();
const sets = {};

// --- Set 1: outdoor_showcase (T01 hands/hair/portrait + T02 attachToActorHand) ---
const sOut = new THREE.Group();
sOut.name = 'outdoor_showcase';
sOut.add(buildSkyBackdrop('sunny_morning'));
const oLawn = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), makeGrassMat('#568039', '#385824', '#7da650', [6, 4]));
oLawn.rotation.x = -Math.PI / 2; oLawn.position.z = -3; oLawn.receiveShadow = true; sOut.add(oLawn);
const oTable = buildTable({ w: 1.4, h: 0.88, d: 0.78, runner: true, apron: true });
oTable.position.set(0, 0, -2.55); sOut.add(oTable);
const oPortrait = buildFramedPortrait({
  w: 0.76, h: 0.58, tiltX: -0.10, titleText: 'Studio Test',
  subjects: [
    { opts: CAST.tatay, state: { expr: 'happy', t: 0.2 }, cx: 0.35, cy: 0.55, scale: 0.44 },
    { opts: CAST.girl, state: { expr: 'happy', t: 0.3 }, cx: 0.70, cy: 0.62, scale: 0.38 },
  ],
});
sOut.add(oPortrait);
spatialGuard.placeOnTop(oPortrait, oTable, { x: 0, z: -2.52 });
const oCan = buildWateringCan({ withDrops: true }); oCan.visible = false; sOut.add(oCan);
const oMug = buildSteamingMug({ withSteam: true }); oMug.visible = false; sOut.add(oMug);
const oPhone = buildReadableProp({ kind: 'phone', title: 'BABALA', body: '7:45 PM' }); oPhone.visible = false; sOut.add(oPhone);
const oMotes = buildAmbientMotes(22, 0xfff3c4, { x: 8, y: 4, z: 6 }); sOut.add(oMotes);
setup25DSet(sOut, { isInterior: false });
spatialGuard.registerSolid(oTable, 'showcase_table', { set: 'outdoor_showcase', minZClearance: 0.25 });
spatialGuard.registerGroundedProp(oPortrait, 'showcase_portrait', oTable, { set: 'outdoor_showcase', tolerance: 0.06 });
sOut.userData.updateAmbient = (t, rawU) => { oCan.userData.updateDrops(t); oMug.userData.updateSteam(t, rawU); oMotes.update(t, rawU); };
sets.outdoor_showcase = sOut;

// --- Set 2: road_loco (T03 IK walk + run on subtle asphalt) ---
const sRoad = new THREE.Group();
sRoad.name = 'road_loco';
sRoad.add(buildSkyBackdrop('sunny_morning'));
const rRoad = new THREE.Mesh(new THREE.PlaneGeometry(24, 6), makeSubtleAsphaltMat(5, 1.5));
rRoad.rotation.x = -Math.PI / 2; rRoad.position.z = 0.5; rRoad.receiveShadow = true; sRoad.add(rRoad);
const rGrass = new THREE.Mesh(new THREE.PlaneGeometry(24, 10), makeGrassMat('#517c36', '#335220', '#79a44b', [6, 3]));
rGrass.rotation.x = -Math.PI / 2; rGrass.position.z = -5.5; rGrass.receiveShadow = true; sRoad.add(rGrass);
const rFence = buildFence({ length: 12, height: 1.32, style: 'picket', sightlineSafe: true });
rFence.position.set(0, 0, -2.5); sRoad.add(rFence);
const rMotes = buildAmbientMotes(20, 0xfff3c4, { x: 8, y: 4, z: 6 }); sRoad.add(rMotes);
setup25DSet(sRoad, { isInterior: false });
spatialGuard.registerSolid(rFence, 'road_picket_fence', { set: 'road_loco', kind: 'fence', minZClearance: 0.25 });
sRoad.userData.updateAmbient = (t, rawU) => { rMotes.update(t, rawU); };
sets.road_loco = sRoad;

// --- Set 3: yard_acting (T04 sit, kneel, lean, swing door) ---
const sYard = new THREE.Group();
sYard.name = 'yard_acting';
sYard.add(buildSkyBackdrop('golden_afternoon'));
const yGrass = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), makeGrassMat('#4f7a38', '#304e20', '#77a24e', [6, 4]));
yGrass.rotation.x = -Math.PI / 2; yGrass.position.z = -3; yGrass.receiveShadow = true; sYard.add(yGrass);
const yChair = buildChair({ seatH: 0.52 }); yChair.position.set(-0.95, 0, -1.05); sYard.add(yChair);
const yFence = buildFence({ length: 10, height: 1.36, style: 'plank', sightlineSafe: true });
yFence.position.set(0, 0, -2.6); sYard.add(yFence);
const yDoor = buildSwingDoor({ w: 1.36, h: 2.75 }); yDoor.position.set(-0.08, 0, -3.4); sYard.add(yDoor);
const yMotes = buildAmbientMotes(20, 0xffe8b0, { x: 8, y: 4, z: 6 }); sYard.add(yMotes);
setup25DSet(sYard, { isInterior: false });
spatialGuard.registerSolid(yChair, 'yard_chair', { set: 'yard_acting', minZClearance: 0.20 });
spatialGuard.registerSolid(yFence, 'yard_plank_fence', { set: 'yard_acting', kind: 'fence', minZClearance: 0.25 });
spatialGuard.registerSolid(yDoor, 'yard_swing_door', { set: 'yard_acting', kind: 'wall_backdrop', minZClearance: 0.25 });
sYard.userData.updateAmbient = (t, rawU) => { yDoor.userData.setOpenAngle(Math.sin(t * 1.4) * 0.25 + 0.35); yMotes.update(t, rawU); };
sets.yard_acting = sYard;

// --- Set 4: interior_room (T05 ceiling, +Z wall, detailed window z-gap, letter hand_off) ---
const sInt = new THREE.Group();
sInt.name = 'interior_room';
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), makeAcousticCeilingMat(4, 4));
ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.2, 0); ceil.userData.isCeiling = true; ceil.name = 'int_ceiling'; sInt.add(ceil);
const iFloor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), makeTileFloorMat(0xd6cfc2, 0x9b9182, 5, 5));
iFloor.rotation.x = -Math.PI / 2; iFloor.receiveShadow = true; sInt.add(iFloor);
const wallMat = makePlasterMat(0xcbbca5, 2, 2);
const bWall = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.22), wallMat); bWall.position.set(0, 2.6, -2.6); bWall.receiveShadow = true; sInt.add(bWall);
const revWall = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.22), wallMat); revWall.position.set(0, 2.6, 5.2); sInt.add(revWall);
for (const sx of [-4.8, 4.8]) {
  const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 10), wallMat); sw.position.set(sx, 2.6, 0); sInt.add(sw);
}
const iWin = buildDetailedWindow({ w: 1.7, h: 1.45, lace: true, glassAlpha: 0.45 });
iWin.position.set(0, 2.45, -2.42); sInt.add(iWin);
const iTable = buildTable({ w: 1.6, h: 0.88, d: 0.78, runner: true, apron: true });
iTable.position.set(0, 0, -1.65); sInt.add(iTable);
const iBulb = buildPracticalBulb([0, 4.15, -0.5], { cordHeight: 1.05 }); sInt.add(iBulb);
const iLetter = buildReadableProp({ kind: 'letter', title: 'LIHAM', body: 'Para kay Ate' }); iLetter.visible = false; sInt.add(iLetter);
const iMotes = buildAmbientMotes(22, 0xffe6b8, { x: 5, y: 3.8, z: 4 }); sInt.add(iMotes);
setup25DSet(sInt, { isInterior: true });
spatialGuard.registerSolid(bWall, 'int_back_wall', { set: 'interior_room', kind: 'wall_backdrop', minZClearance: 0.25 });
spatialGuard.registerSolid(iTable, 'int_dining_table', { set: 'interior_room', minZClearance: 0.25 });
sInt.userData.updateAmbient = (t, rawU) => {
  iWin.userData.curtains[0].rotation.z = Math.sin(t * 1.1) * 0.025;
  iWin.userData.curtains[1].rotation.z = Math.sin(t * 1.3) * 0.025;
  iBulb.userData.update(t);
  iMotes.update(t, rawU);
};
sets.interior_room = sInt;

// --- Set 5: night_yard (T06 moonlit E3 + bulb + resolveActorCollisions + hold_face) ---
const sNight = new THREE.Group();
sNight.name = 'night_yard';
sNight.add(buildSkyBackdrop('moonlit_night'));
const nGrass = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), makeGrassMat('#24381e', '#142211', '#354e2b', [6, 5]));
nGrass.rotation.x = -Math.PI / 2; nGrass.position.z = -3; nGrass.receiveShadow = true; sNight.add(nGrass);
const nFence = buildFence({ length: 10, height: 1.34, style: 'plank', sightlineSafe: true });
nFence.position.set(0, 0, -1.8); sNight.add(nFence);
const nBulb = buildPracticalBulb([-1.4, 3.6, -1.1], { color: 0xffb85c, intensity: 5.0 }); sNight.add(nBulb);
const nMotes = buildAmbientMotes(26, 0xc8ddff, { x: 8, y: 4.5, z: 6 }); sNight.add(nMotes);
setup25DSet(sNight, { isInterior: false });
spatialGuard.registerSolid(nFence, 'night_fence', { set: 'night_yard', kind: 'fence', minZClearance: 0.25 });
sNight.userData.updateAmbient = (t, rawU) => { nBulb.userData.update(t); nMotes.update(t, rawU); };
sets.night_yard = sNight;

// --- Set 6: theme_suburban_porch (T07: ph_suburban_home Theme Pack + raised porch step-up + doorway exit!) ---
const sSub = new THREE.Group();
sSub.name = 'theme_suburban_porch';
sSub.add(buildSkyBackdrop('dusk_amber_indigo'));
const subTheme = loadThemePack('ph_suburban_home');
sSub.add(subTheme.architecture.buildSuburbanYard({ set: 'theme_suburban_porch', walkwayX: -0.25 }));
const subHouse = subTheme.architecture.buildSuburbanHouse(spatialGuard, {
  set: 'theme_suburban_porch',
  textures: subTheme.textures,
  wallZ: -4.4,
  porchDepth: 2.2,
  porchHeight: 0.22,
  doorOffsetX: -0.35,
  windowOffsetX: 1.75,
  houseNumber: '12',
  plaqueOffsetX: 0.65,
  railingGapX: [-1.15, 0.95],
});
sSub.add(subHouse);
const subBox = buildMovingBox({ w: 0.44, h: 0.34, d: 0.36, label: 'GAMIT' });
sSub.add(subBox);
const subLamp = subTheme.props.buildStreetLamp({ height: 4.5 });
subLamp.position.set(-3.2, 0, 0.2);
sSub.add(subLamp);
const subMotes = buildAmbientMotes(22, 0xffe0aa, { x: 8, y: 4.5, z: 6 });
sSub.add(subMotes);
setup25DSet(sSub, { isInterior: false });
sSub.userData.frontDoor = subHouse.userData.door;
sSub.userData.carryBox = subBox;
sSub.userData.updateAmbient = (t, rawU) => {
  subHouse.userData.bulb?.userData?.update?.(t);
  subLamp.userData.update?.(t);
  subMotes.update(t, rawU);
};
sets.theme_suburban_porch = sSub;

// --- Set 7: theme_barrio_dusk (T08-T09: ph_barrio_dusk Theme Pack + bamboo fence + rain FX + v3 poses!) ---
const sBarrio = new THREE.Group();
sBarrio.name = 'theme_barrio_dusk';
sBarrio.add(buildSkyBackdrop('dusk_amber_indigo'));
const bClouds = buildDriftingClouds(5, { y: 6.4, z: -9.5, opacity: 0.18 });
sBarrio.add(bClouds);
const barrioTheme = loadThemePack('ph_barrio_dusk');
sBarrio.add(barrioTheme.architecture.buildBarrioGround({ set: 'theme_barrio_dusk', walkwayX: -0.30 }));
const barrioHouse = barrioTheme.architecture.buildBarrioHouse(spatialGuard, {
  set: 'theme_barrio_dusk',
  textures: barrioTheme.textures,
  wallZ: -4.4,
  porchDepth: 2.1,
  porchHeight: 0.24,
  doorOffsetX: -0.35,
  windowOffsetX: 1.72,
  railingGapX: [-1.15, 0.95],
});
sBarrio.add(barrioHouse);
const bFence = barrioTheme.architecture.buildBambooFence(spatialGuard, {
  set: 'theme_barrio_dusk',
  textures: barrioTheme.textures,
  z: -0.65,
  length: 8.8,
  height: 1.15,
  gapRange: [-1.1, 0.9],
});
sBarrio.add(bFence);
const bangko = barrioTheme.props.buildWoodenBangko();
bangko.position.set(1.85, 0, -2.95);
sBarrio.add(bangko);
spatialGuard.snapPropToSupport(bangko, 'theme_barrio_dusk', { defaultY: 0 });
spatialGuard.registerSolid(bangko, 'barrio_bangko', { set: 'theme_barrio_dusk', margin: 0.04 });
const banga = barrioTheme.props.buildClayBangaPot();
banga.position.set(-2.35, 0, -2.90);
sBarrio.add(banga);
spatialGuard.snapPropToSupport(banga, 'theme_barrio_dusk', { defaultY: 0 });
const bLamp = barrioTheme.props.buildBarrioLampPost({ height: 3.9 });
bLamp.position.set(-2.95, 0, 0.35);
sBarrio.add(bLamp);
const bRain = buildRainStreaks(140, { opacity: 0.30 });
sBarrio.add(bRain);
setup25DSet(sBarrio, { isInterior: false });
sBarrio.userData.frontDoor = barrioHouse.userData.door;
sBarrio.userData.rain = bRain;
sBarrio.userData.updateAmbient = (t, rawU) => {
  bClouds.userData.update(t);
  barrioHouse.userData.bulb?.userData?.update?.(t);
  bLamp.userData.update?.(t);
  bRain.userData.update(t);
};
sets.theme_barrio_dusk = sBarrio;

for (const s of Object.values(sets)) { s.visible = false; scene.add(s); }

let epData = null;
let shotWindows = [];
let lastPoseState = {};
const lerp = (a, b, u) => a + (b - a) * u;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (u) => u * u * (3 - 2 * u);

window.loadEpisodeData = async (epUrl, tmUrl) => {
  const [epRes, tmRes] = await Promise.all([fetch(epUrl), fetch(tmUrl)]);
  epData = await epRes.json();
  const tmData = await tmRes.json();
  const lineMap = {};
  for (const ln of tmData.lines) lineMap[ln.id] = ln;
  shotWindows = epData.shots.map((sh) => ({
    sh,
    start: sh.start ?? (lineMap[sh.start_line]?.start || 0),
    end: sh.end ?? (lineMap[sh.end_line]?.end || 0),
  }));
  return true;
};

window.setRenderScale = (s) => {
  renderScale = Math.max(0.25, Math.min(1.0, Number(s) || 1.0));
  renderer.setSize(Math.round(W * renderScale), Math.round(H * renderScale), false);
};

window.setFrame = (t, skipRender = false) => {
  if (!shotWindows.length) return;
  const win = shotWindows.find((w, i) => t >= w.start && (t < w.end || i === shotWindows.length - 1)) || shotWindows[0];
  const sh = win.sh;
  const rawU = clamp01((t - win.start) / Math.max(0.05, win.end - win.start));
  const u = smooth(rawU);

  for (const [k, s] of Object.entries(sets)) s.visible = (k === sh.set);
  const activeSet = sets[sh.set];
  applyE3LightingPreset(scene, hemi, keyLight, sh.lighting || 'sunny_morning', { halationEl, gradeEl });
  if (activeSet?.userData?.updateAmbient) activeSet.userData.updateAmbient(t, rawU);
  applyCameraMotion(camera, sh, rawU, u, t, { maxYawDeg: 28 });

  for (const a of Object.values(actors)) {
    a.visible = false;
    if (a.userData.card?.material) a.userData.card.material.clippingPlanes = [];
  }
  lastPoseState = {};
  const dur = Math.max(0.05, win.end - win.start);
  const movingActorIds = [];
  for (const [aid, cfg] of Object.entries(sh.actors || {})) {
    const a = actors[aid];
    if (!a) continue;
    a.visible = true;
    const pf = cfg.pos || [0, 0, -1.2];
    const pt = cfg.to || pf;
    const px = lerp(pf[0], pt[0], rawU);
    const py = lerp(pf[1], pt[1], rawU);
    const pz = lerp(pf[2], pt[2], rawU);
    const swayY = Math.sin(t * 2.1 + aid.length) * 0.01;
    a.position.set(px, py + swayY, pz);
    spatialGuard.snapActorToSupport(a, sh.set, { defaultY: py, swayY });
    const sc = cfg.scale || 1.0;

    const poseName = cfg.pose || 'idle';
    if (Math.hypot(pt[0] - pf[0], pt[2] - pf[2]) > 0.15) movingActorIds.push(aid);
    const walkState = (poseName === 'walk' || poseName === 'run' || poseName === 'walk_carry' || poseName === 'walk_sneak')
      ? computeWalkState(pf, pt, rawU, dur, { isRun: poseName === 'run', flipX: cfg.flipX, t })
      : null;
    const effectiveFlipX = walkState ? walkState.flipX : Boolean(cfg.flipX);
    a.scale.set(effectiveFlipX ? -sc : sc, sc, sc);

    a.userData.setPose({
      pose: poseName,
      expr: cfg.expr || 'happy',
      talk: cfg.talk ? (0.3 + 0.5 * Math.abs(Math.sin(t * 12))) : 0,
      blink: ((t + aid.length) % 3.5 > 3.35) ? 0.9 : 0,
      lookX: cfg.lookX ?? Math.sin(t * 1.1 + aid.length) * 0.35,
      walkDir: walkState ? walkState.walkDir : 0,
      walkPhase: walkState ? walkState.walkPhase : undefined,
      speed: walkState ? walkState.speed : (cfg.speed || 1.0),
      t,
    });
    if (sh.doorwayExit && sh.doorwayExit.actor === aid && activeSet.userData.frontDoor) {
      spatialGuard.applyDoorwayExit(a, activeSet.userData.frontDoor, rawU, {
        startPos: pf,
        set: sh.set,
        openAngle: sh.doorwayExit.openAngle ?? 0.65,
        entryStartU: sh.doorwayExit.entryStartU ?? 0.45,
        shutStartU: sh.doorwayExit.shutStartU ?? 0.75,
        swayY,
      });
    }
    lastPoseState[aid] = { x: +a.position.x.toFixed(3), y: +a.position.y.toFixed(3), z: +a.position.z.toFixed(3), pose: poseName, t: +(t % 10).toFixed(2) };
  }

  // Live resolveActorCollisions demo on T06
  if (sh.resolveDemo) {
    spatialGuard.resolveActorCollisions(actors, sh.set);
  }

  // Live attachToActorHand demo on T02, T05 & T07
  oCan.visible = oMug.visible = oPhone.visible = Boolean(sh.attachDemo);
  if (sh.attachDemo) {
    spatialGuard.attachToActorHand(actors.tatay, 'right', oCan, [0.10, -0.02, 0.12], [0, 0, -0.14]);
    spatialGuard.attachToActorHand(actors.ate, 'right', oMug, [0.02, 0.0, 0.10]);
    spatialGuard.attachToActorHand(actors.kuya, 'right', oPhone, [0.02, 0.02, 0.10]);
  }
  iLetter.visible = (sh.set === 'interior_room');
  if (iLetter.visible && actors.kuya?.visible) {
    spatialGuard.attachToActorHand(actors.kuya, 'right', iLetter, [0.06, 0.02, 0.10]);
  }
  if (sSub.userData.carryBox) {
    sSub.userData.carryBox.visible = (sh.set === 'theme_suburban_porch' && actors.tatay?.visible);
    if (sSub.userData.carryBox.visible) {
      spatialGuard.attachToActorHand(actors.tatay, 'right', sSub.userData.carryBox, [-0.14, 0.08, 0.18]);
    }
  }
  if (sBarrio.userData.rain) {
    sBarrio.userData.rain.visible = Boolean(sh.rain);
  }

  if (!skipRender) renderer.render(scene, camera);
  return movingActorIds;
};

window.__qaInspectScene = (t) => {
  const movingActorIds = window.setFrame(t, false) || [];
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  const win = shotWindows.find((w, i) => t >= w.start && (t < w.end || i === shotWindows.length - 1)) || shotWindows[0];
  const sh = win.sh;
  const activeSet = sets[sh.set];

  const solidColorMaterials = [];
  const missingBumpOrRough = [];
  const rigRoughnessViolations = [];
  const portraitPropAudit = [];
  let meshesCasting = 0;
  let meshesReceiving = 0;
  let hasCeiling = false;

  if (activeSet) {
    activeSet.traverse((obj) => {
      if (obj.userData?.portraitProp) portraitPropAudit.push({ name: obj.name, ...obj.userData.portraitProp });
      if (!obj.isMesh || !obj.visible) return;
      if (obj.castShadow) meshesCasting++;
      if (obj.receiveShadow) meshesReceiving++;
      if (obj.userData.isCeiling) hasCeiling = true;
      if (obj.userData.isPracticalLight) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m || m.isPointsMaterial || m.isSpriteMaterial) continue;
        if (!m.map) solidColorMaterials.push({ name: obj.name || obj.uuid.slice(0, 6) });
        if (m.isMeshStandardMaterial && !m.bumpMap && !m.roughnessMap) missingBumpOrRough.push({ name: obj.name || obj.uuid.slice(0, 6) });
      }
    });
  }

  const actorNdc = [];
  for (const [k, a] of Object.entries(actors)) {
    if (!a.visible) continue;
    const card = a.userData.card;
    if (card?.material?.roughness < 0.85) rigRoughnessViolations.push(`${k}:${card.material.roughness}`);
    if (card?.castShadow) meshesCasting++;
    actorNdc.push({ id: k, ...checkHeadClearance(a, camera) });
  }

  return {
    shotId: sh.id,
    frameZeroShotId: shotWindows[0]?.sh?.id || '',
    set: sh.set,
    isInterior: Boolean(activeSet?.userData?.isInterior),
    setHasCeiling: activeSet?.userData?.isInterior ? hasCeiling : true,
    solidColorMaterials,
    missingBumpOrRough,
    rigRoughnessViolations,
    shadowStats: { keyCastShadow: Boolean(keyLight.castShadow), mapSizeW: keyLight.shadow.mapSize.x, meshesCasting, meshesReceiving },
    actorNdc,
    portraitPropAudit,
    spatialAudit: spatialGuard.auditScene(actors, camera, sh.set, { t, movingActorIds }),
    luminanceCheck: computeCanvasLuminanceStats(renderer),
    motionFingerprint: {
      background: { tBucket: +t.toFixed(2), camX: +camera.position.x.toFixed(3), camY: +camera.position.y.toFixed(3), camZ: +camera.position.z.toFixed(3) },
      actors: lastPoseState,
    },
  };
};

// Expose internals for automated negative testing!
window.__stressTestDebug = { actors, spatialGuard, sets, camera };
