/**
 * Earl Studio (2.5D Mode) — EP02 Part 2 "Ang Nawawalang Kurtina" Scene Director & Runtime
 *
 * Strictly built on 2.5D Engine v2:
 *   - Locked H1_p1p4_bold cast from `ep02_mang_brian_cast.js`
 *   - Real `spatial_guard_25d.js` collision detection + `attachToActorHand()` for Mang Brian's note!
 *   - `env_25d_helpers.js` `applyE3LightingPreset()` + `camera_25d.js` `applyCameraMotion()` / `checkHeadClearance()`
 *   - 100% anti-stub `window.__qaInspectScene(t)` returning real `spatialGuard.auditScene()`
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { buildLocked25DPerson, computeWalkState } from '../core/cutout_people_locked.js';
import { createSpatialGuard25D } from '../core/spatial_guard_25d.js';
import { applyCameraMotion, checkHeadClearance } from '../core/camera_25d.js';
import {
  applyE3LightingPreset,
  applyEndCardScrim,
  computeCanvasLuminanceStats,
} from '../core/env_25d_helpers.js';
import { MANG_BRIAN_CAST } from './ep02_mang_brian_cast.js';
import {
  buildBackyardConfrontSet,
  buildBrianNightStreetSet,
  buildBrianPorchSet,
  buildFrontGateNoteSet,
  buildKitchenNightSet,
} from './ep02_mang_brian_pt2_sets.js';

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
renderer.localClippingEnabled = true; // Enables clean hardware doorway aperture clipping (F-010!)
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x182442);
const camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 80);

const hemi = new THREE.HemisphereLight(0xc8d8f0, 0x3a2d24, 0.85);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xffd29a, 2.0);
keyLight.position.set(-4.0, 6.8, 4.8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 26;
keyLight.shadow.camera.left = -8;
keyLight.shadow.camera.right = 8;
keyLight.shadow.camera.top = 8;
keyLight.shadow.camera.bottom = -4;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

// DOM Overlays
const capWrap = document.getElementById('caption-wrap');
const halationEl = document.getElementById('halation');
const gradeEl = document.getElementById('grade');
const partPillEl = document.getElementById('part-pill');
const finalCardEl = document.getElementById('final-card');
const grainCanvas = document.getElementById('film-grain');
const grainCtx = grainCanvas.getContext('2d');

const GRAIN_FRAMES = [];
for (let f = 0; f < 6; f++) {
  const img = grainCtx.createImageData(grainCanvas.width, grainCanvas.height);
  const d = img.data;
  let seed = (f + 1) * 133791;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = seed >>> 24;
    d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = 255;
  }
  GRAIN_FRAMES.push(img);
}

// Shared real 2.5D spatial guard (NO stubs — F-008!)
const spatialGuard = createSpatialGuard25D();

const sets = {
  backyard_confront: buildBackyardConfrontSet(spatialGuard),
  brian_porch: buildBrianPorchSet(spatialGuard),
  kitchen_night: buildKitchenNightSet(spatialGuard),
  brian_night_street: buildBrianNightStreetSet(spatialGuard),
  front_gate_note: buildFrontGateNoteSet(spatialGuard),
};
for (const s of Object.values(sets)) {
  s.visible = false;
  scene.add(s);
}

// Shared canonical cast (100% continuity with Part 1!)
const actors = {
  dad: buildLocked25DPerson(MANG_BRIAN_CAST.dad),
  brian: buildLocked25DPerson(MANG_BRIAN_CAST.brian),
  boy: buildLocked25DPerson(MANG_BRIAN_CAST.boy),
};
for (const [k, a] of Object.entries(actors)) {
  a.name = k;
  a.visible = false;
  scene.add(a);
}

let epData = null;
let tmData = null;
let shotWindows = [];
let allWords = [];
let lastPoseState = {};

const lerp = (a, b, u) => a + (b - a) * u;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (u) => u * u * (3 - 2 * u);

const SET_LIGHT_PRESET = {
  backyard_confront: 'dusk_amber_indigo',
  brian_porch: 'dusk_amber_indigo',
  kitchen_night: 'warm_interior',
  brian_night_street: 'moonlit_night',
  front_gate_note: 'moonlit_night',
};

const DANGER_WORDS = new Set(['brian', 'lumayo', 'tahimik', 'dilim', 'patay', 'nawawala', 'kurtina', 'mensaheng', 'nanlamig', 'gate', 'kinabahan', 'nakonsensya']);

function renderCaptions(t, hideForFinal) {
  if (hideForFinal || !allWords.length) {
    capWrap.innerHTML = '';
    return;
  }
  let activeIdx = -1;
  for (let i = 0; i < allWords.length; i++) {
    if (t >= allWords[i].start - 0.04 && t <= allWords[i].end + 0.16) {
      activeIdx = i;
      break;
    }
  }
  if (activeIdx < 0) {
    capWrap.innerHTML = '';
    return;
  }
  const chunks = [];
  let cur = [];
  let curLen = 0;
  for (let i = 0; i < allWords.length; i++) {
    const wtxt = allWords[i].word.replace(/['"“”]/g, '');
    const addLen = cur.length ? curLen + 1 + wtxt.length : wtxt.length;
    if (cur.length >= 2 || (cur.length > 0 && addLen > 14)) {
      chunks.push(cur);
      cur = [i];
      curLen = wtxt.length;
    } else {
      cur.push(i);
      curLen = addLen;
    }
  }
  if (cur.length) chunks.push(cur);
  const myChunk = chunks.find((ch) => ch.includes(activeIdx)) || [activeIdx];
  capWrap.innerHTML = myChunk.map((wi) => {
    const w = allWords[wi];
    const clean = w.word.replace(/['"“”]/g, '');
    const low = clean.replace(/[^a-z0-9]/gi, '').toLowerCase();
    const isAct = wi === activeIdx;
    const isDanger = DANGER_WORDS.has(low);
    return `<span class="cap-word${isAct ? ' active' : ''}${isDanger ? ' danger' : ''}">${clean}</span>`;
  }).join('');
}

window.loadEpisodeData = async (epUrl, tmUrl) => {
  const [epRes, tmRes] = await Promise.all([fetch(epUrl), fetch(tmUrl)]);
  epData = await epRes.json();
  tmData = await tmRes.json();
  const lineMap = {};
  allWords = [];
  for (const ln of tmData.lines) {
    lineMap[ln.id] = ln;
    for (const w of (ln.words || [])) allWords.push(w);
  }
  shotWindows = epData.shots.map((sh) => {
    const start = sh.start !== undefined ? sh.start : (lineMap[sh.start_line]?.start || 0);
    const end = sh.end !== undefined ? sh.end : (lineMap[sh.end_line]?.end || 0) + (lineMap[sh.end_line]?.gap_after || 0);
    return { sh, start, end };
  });
  return true;
};

window.setRenderScale = (s) => {
  renderScale = Math.max(0.25, Math.min(1.0, Number(s) || 1.0));
  renderer.setSize(Math.round(W * renderScale), Math.round(H * renderScale), false);
};

window.setFrame = (t, skipRender = false) => {
  if (!shotWindows.length) return;
  let win = shotWindows[0];
  for (let i = 0; i < shotWindows.length; i++) {
    if (t >= shotWindows[i].start && (t < shotWindows[i].end || i === shotWindows.length - 1)) {
      win = shotWindows[i];
      break;
    }
  }
  const sh = win.sh;
  const dur = Math.max(0.05, win.end - win.start);
  const rawU = clamp01((t - win.start) / dur);
  const u = smooth(rawU);

  for (const [k, s] of Object.entries(sets)) s.visible = (k === sh.set);
  const activeSet = sets[sh.set];
  applyE3LightingPreset(scene, hemi, keyLight, SET_LIGHT_PRESET[sh.set] || 'moonlit_night', {
    halationEl, gradeEl, moodShift: sh.moodShift || 0,
  });

  // Animated swing door on brian_porch (S08 uses applyDoorwayExit below for synchronized open/clip/shut!)
  if (sh.set === 'brian_porch' && activeSet.userData.frontDoor && !sh.doorwayExit) {
    const [a0, a1] = sh.doorAngle || [0.55, 0.55];
    activeSet.userData.frontDoor.userData.setOpenAngle(lerp(a0, a1, u));
  }

  if (activeSet?.userData?.updateAmbient) {
    activeSet.userData.updateAmbient(t, rawU);
  }

  applyCameraMotion(camera, sh, rawU, u, t, { maxYawDeg: 28 });

  // Reset & position actors (with deterministic walkable-surface support snapping & directional 3/4 walk!)
  for (const a of Object.values(actors)) {
    a.visible = false;
    if (a.userData.card?.material) a.userData.card.material.clippingPlanes = [];
  }
  lastPoseState = {};
  const movingActorIds = [];
  for (const [aId, cfg] of Object.entries(sh.actors || {})) {
    const a = actors[aId];
    if (!a) continue;
    a.visible = true;
    const pf = cfg.pos || [0, 0, -1.5];
    const pt = cfg.to || pf;
    const px = lerp(pf[0], pt[0], rawU);
    const py = lerp(pf[1], pt[1], rawU);
    const pz = lerp(pf[2], pt[2], rawU);
    const swayY = Math.sin(t * 2.1 + aId.length) * 0.010;
    a.position.set(px, py + swayY, pz);
    // Automatic deterministic walkable-surface elevation snapping (fixes sunken porch feet — F-010!)
    spatialGuard.snapActorToSupport(a, sh.set, { defaultY: py, swayY });
    a.rotation.y = cfg.yaw !== undefined ? cfg.yaw : 0;
    const sc = cfg.scale || 1.0;

    const poseName = cfg.pose || 'idle';
    const isMoving = Math.hypot(pt[0] - pf[0], pt[2] - pf[2]) > 0.15;
    if (isMoving) movingActorIds.push(aId);
    const walkState = (poseName === 'walk' || poseName === 'run' || poseName === 'walk_carry' || poseName === 'walk_sneak')
      ? computeWalkState(pf, pt, rawU, dur, { isRun: poseName === 'run', flipX: cfg.flipX, t })
      : null;
    const effectiveFlipX = walkState ? walkState.flipX : Boolean(cfg.flipX);
    a.scale.set(effectiveFlipX ? -sc : sc, sc, sc);

    const cardMat = a.userData.card?.material;
    if (cardMat) {
      const shade = cfg.shade ?? 1.0;
      cardMat.color.setRGB(shade, shade, shade * (shade < 0.8 ? 1.06 : 1.0));
    }

    const blinkCycle = (t * 0.9 + aId.length * 0.75) % 3.5;
    const blink = (blinkCycle > 3.34 && cfg.expr !== 'shocked') ? 0.92 : 0;
    const expr = (cfg.exprTo && rawU > 0.50) ? cfg.exprTo : (cfg.expr || 'worried');
    const talk = cfg.talk ? (0.28 + 0.48 * Math.abs(Math.sin(t * 13.5))) : 0;
    const lookX = cfg.lookX ?? Math.sin(t * 1.15 + aId.length) * 0.30;
    a.userData.setPose({
      expr,
      pose: poseName,
      handL: cfg.handL,
      handR: cfg.handR,
      talk,
      blink,
      lookX,
      walkDir: walkState ? walkState.walkDir : 0,
      walkPhase: walkState ? walkState.walkPhase : undefined,
      speed: walkState ? walkState.speed : 1.0,
      t,
    });

    // S08 Doorway Exit Physics: unobstructed walk into recessed interior + hardware aperture clip + silent shut!
    if (sh.doorwayExit && sh.doorwayExit.actor === aId && activeSet.userData.frontDoor) {
      spatialGuard.applyDoorwayExit(a, activeSet.userData.frontDoor, rawU, {
        startPos: pf,
        set: sh.set,
        openAngle: sh.doorwayExit.openAngle ?? 0.68,
        entryStartU: sh.doorwayExit.entryStartU ?? 0.46,
        shutStartU: sh.doorwayExit.shutStartU ?? 0.74,
        swayY,
        baseShade: cfg.shade ?? 1.0,
      });
    }

    lastPoseState[aId] = {
      x: +a.position.x.toFixed(3),
      y: +a.position.y.toFixed(3),
      z: +a.position.z.toFixed(3),
      pose: poseName,
      expr,
      lookX: +lookX.toFixed(2),
      t: +(t % 10).toFixed(2),
    };
  }

  // Attach Mang Brian's letter directly to Dad's right hand in S21–S22 (tight <=0.24m hand socket lock!)
  if (sh.set === 'front_gate_note' && activeSet.userData.brianNote) {
    const note = activeSet.userData.brianNote;
    if (sh.holdNote && actors.dad?.visible) {
      spatialGuard.attachToActorHand(actors.dad, 'right', note, [-0.04, 0.18, 0.22], [0, 0, Math.sin(t * 12) * 0.04]);
    } else {
      note.userData.attachedToHand = false;
      const rp = activeSet.userData.noteRestPos;
      const rr = activeSet.userData.noteRestRot;
      note.position.set(rp[0], rp[1], rp[2]);
      note.rotation.set(rr[0], rr[1], rr[2]);
    }
  }

  partPillEl.style.opacity = sh.partPill ? String(smooth(clamp01(1 - Math.max(0, rawU - 0.72) / 0.28))) : '0';
  if (sh.finalCard) {
    applyEndCardScrim(finalCardEl, rawU, { scrimStart: 0.20, scrimEnd: 0.44, textStart: 0.40, textEnd: 0.64, maxScrimOpacity: 0.82 });
  } else {
    finalCardEl.style.opacity = '0';
  }

  renderCaptions(t, Boolean(sh.finalCard && rawU > 0.45));
  grainCtx.putImageData(GRAIN_FRAMES[Math.floor(t * 24) % GRAIN_FRAMES.length], 0, 0);

  if (!skipRender) {
    renderer.render(scene, camera);
  }
  return movingActorIds;
};

// ============================================================================
// AUTOMATED ZERO-DEFECT QA HOOK (Real 2.5D spatialGuard — ZERO stubs!)
// ============================================================================
window.__qaInspectScene = (t) => {
  const movingActorIds = window.setFrame(t, false) || [];
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  const win = shotWindows.find((w, idx) => t >= w.start && (t < w.end || idx === shotWindows.length - 1)) || shotWindows[0];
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
      if (obj.userData?.portraitProp) {
        portraitPropAudit.push({ name: obj.name || 'portrait', ...obj.userData.portraitProp });
      }
      if (!obj.isMesh || !obj.visible) return;
      if (obj.castShadow) meshesCasting++;
      if (obj.receiveShadow) meshesReceiving++;
      if (obj.userData.isCeiling) hasCeiling = true;
      if (obj.userData.allowEmissiveSolid || obj.userData.isPracticalLight) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m || m.isPointsMaterial) continue;
        if (!m.map) solidColorMaterials.push({ name: obj.name || obj.uuid.slice(0, 6) });
        if (m.isMeshStandardMaterial && !m.bumpMap && !m.roughnessMap) {
          missingBumpOrRough.push({ name: obj.name || obj.uuid.slice(0, 6) });
        }
      }
    });
  }

  const actorNdc = [];
  for (const [k, a] of Object.entries(actors)) {
    if (!a.visible) continue;
    const card = a.userData.card;
    if (card?.material?.roughness < 0.85) rigRoughnessViolations.push(`${k}:${card.material.roughness}`);
    if (card?.castShadow) meshesCasting++;
    actorNdc.push({ id: k, ...checkHeadClearance(a, camera, { finalCard: Boolean(sh.finalCard) }) });
  }

  const spatialAudit = spatialGuard.auditScene(actors, camera, sh.set, { t, movingActorIds });
  const luminanceCheck = computeCanvasLuminanceStats(renderer);

  return {
    shotId: sh.id,
    frameZeroShotId: shotWindows[0]?.sh?.id || '',
    set: sh.set,
    isInterior: Boolean(activeSet?.userData?.isInterior),
    setHasCeiling: activeSet?.userData?.isInterior ? hasCeiling : true,
    solidColorMaterials,
    missingBumpOrRough,
    rigRoughnessViolations,
    shadowStats: {
      keyCastShadow: Boolean(keyLight.castShadow),
      mapSizeW: keyLight.shadow.mapSize.x,
      meshesCasting,
      meshesReceiving,
    },
    actorNdc,
    portraitPropAudit,
    spatialAudit,
    luminanceCheck,
    motionFingerprint: {
      background: {
        tBucket: +t.toFixed(2),
        camX: +camera.position.x.toFixed(3),
        camY: +camera.position.y.toFixed(3),
        camZ: +camera.position.z.toFixed(3),
        setAmbientT: +(t % 10).toFixed(2),
      },
      actors: lastPoseState,
    },
  };
};
