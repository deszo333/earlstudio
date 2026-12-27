/**
 * Earl Studio (2.5D Mode) — EP03 Part 1 "Ang Mantsa sa Kisame" Scene Director & Runtime (Engine v4.1)
 *
 * Fully wired to Engine v4.1:
 *   - `spatial_guard_25d.js`: real `solidGuardActive: true`, `snapActorToSupport()`, `attachToActorHand()`
 *   - `cutout_people_locked.js`: locked `H1_p1p4_bold` + pure-`t` `computeWalkState()`
 *   - `env_25d_helpers.js`: `applyE3LightingPreset()`, `applyEndCardScrim()`, `computeCanvasLuminanceStats()`
 *   - `camera_25d.js`: `applyCameraMotion()`, `checkHeadClearance()`
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { buildLocked25DPerson, computeWalkState } from '../core/cutout_people_locked.js';
import { createSpatialGuard25D } from '../core/spatial_guard_25d.js';
import { applyCameraMotion, checkHeadClearance } from '../core/camera_25d.js';
import { applyE3LightingPreset, applyEndCardScrim, computeCanvasLuminanceStats } from '../core/env_25d_helpers.js';
import { KISAME_CAST } from './ep03_kisame_cast.js';
import {
  buildAncestralLivingRoomSet,
  buildHallwayTableRevealSet,
  buildHiddenAtticRoomSet,
  buildNightBedroomPovSet,
  buildSketchMacroTableSet,
  buildUpstairsHallwaySet,
} from './ep03_kisame_pt1_sets.js';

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
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.localClippingEnabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x141720);
const camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 80);

const hemi = new THREE.HemisphereLight(0xc8d4e8, 0x3b2d22, 0.85);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xffd29a, 1.9);
keyLight.position.set(-3.8, 6.4, 4.6);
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

const spatialGuard = createSpatialGuard25D();

const sets = {
  ancestral_living_room: buildAncestralLivingRoomSet(spatialGuard),
  upstairs_hallway: buildUpstairsHallwaySet(spatialGuard),
  hidden_attic_room: buildHiddenAtticRoomSet(spatialGuard),
  hallway_table_reveal: buildHallwayTableRevealSet(spatialGuard),
  sketch_macro_table: buildSketchMacroTableSet(spatialGuard),
  night_bedroom_pov: buildNightBedroomPovSet(spatialGuard),
};
for (const s of Object.values(sets)) {
  s.visible = false;
  scene.add(s);
}

const actors = {
  narrator: buildLocked25DPerson(KISAME_CAST.narrator),
  ate_bea: buildLocked25DPerson(KISAME_CAST.ate_bea),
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
  ancestral_living_room: 'warm_interior',
  upstairs_hallway: 'warm_interior',
  hidden_attic_room: 'moonlit_night',
  hallway_table_reveal: 'warm_interior',
  sketch_macro_table: 'warm_interior',
  night_bedroom_pov: 'moonlit_night',
};

const DANGER_WORDS = new Set([
  'mamatay', 'tatay', 'mantsa', 'kisame', 'nakatagong', 'kwarto', 'dilim',
  'flashlight', 'lumang', 'napahinto', 'drawing', 'natutulog', 'kinilabutan',
  'gumuhit', 'pababa', 'nanginig', 'palinaw', 'palapit', 'guhit',
]);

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
  if (!shotWindows.length) return [];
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
  applyE3LightingPreset(scene, hemi, keyLight, SET_LIGHT_PRESET[sh.set] || 'warm_interior', {
    halationEl, gradeEl, moodShift: sh.moodShift || 0,
  });

  // Set-specific interactive props & storytelling choreography
  if (sh.set === 'upstairs_hallway') {
    if (activeSet.userData.ladder) activeSet.userData.ladder.visible = Boolean(sh.showLadder);
    if (activeSet.userData.hatch) {
      const [h0, h1] = sh.hatchAngle || [0, 0];
      activeSet.userData.hatch.userData.setOpenAngle(lerp(h0, h1, u));
    }
  }

  if (sh.set === 'hidden_attic_room') {
    const ud = activeSet.userData;
    if (ud.hatchFrameGrp) ud.hatchFrameGrp.visible = Boolean(sh.showHatchBorder);
    if (ud.paperStack) ud.paperStack.visible = Boolean(sh.showPaperStack);
    if (ud.povFlashlight) {
      const showPov = Boolean(sh.povFlashlight);
      ud.povFlashlight.visible = showPov;
      ud.povFlashlight.userData.setOn(showPov, 1.0);
      if (showPov) {
        const [yaw0, yaw1] = sh.beamYaw || [0.18, -0.06];
        const [pit0, pit1] = sh.beamPitch || [-0.36, -0.44];
        ud.povFlashlight.rotation.set(lerp(pit0, pit1, u), lerp(yaw0, yaw1, u), 0);
      }
    }
    if (ud.stackPool) ud.stackPool.visible = Boolean(sh.highlightStack);
    if (ud.stackAccent) ud.stackAccent.intensity = sh.highlightStack ? 4.4 : 1.4;
  }

  if (sh.set === 'sketch_macro_table') {
    const ud = activeSet.userData;
    const mode = sh.sketchMode || 'kids';
    ud.kidsSketch.visible = (mode === 'kids');
    ud.tataySketch.visible = (mode === 'tatay');
    for (let i = 0; i < ud.flipPivots.length; i++) {
      const pv = ud.flipPivots[i];
      pv.visible = (mode === 'flip');
      if (mode === 'flip') {
        // Staggered rapid page-flip turn around left spine!
        const pageStart = i * 0.28;
        const pageU = clamp01((rawU - pageStart) / 0.34);
        const turnAngle = i < ud.flipPivots.length - 1 ? -smooth(pageU) * 1.48 : 0;
        pv.rotation.y = turnAngle;
      }
    }
    if (mode === 'tatay') {
      // Subtle trembling dread paper motion
      const amp = sh.trembleAmp ?? 0.008;
      ud.tataySketch.position.x = Math.sin(t * 26) * amp;
      ud.tataySketch.position.y = 2.16 + Math.cos(t * 21) * (amp * 0.7);
      ud.tataySketch.rotation.z = Math.sin(t * 17) * 0.006;
    } else if (mode === 'kids') {
      ud.kidsSketch.rotation.z = -0.02 + Math.sin(t * 1.4) * 0.004;
    }
  }

  if (sh.set === 'night_bedroom_pov' && activeSet.userData.crackGrp) {
    activeSet.userData.crackGrp.visible = sh.showCrack !== false;
  }

  if (activeSet?.userData?.updateAmbient) {
    activeSet.userData.updateAmbient(t, rawU);
  }

  applyCameraMotion(camera, sh, rawU, u, t, { maxYawDeg: 28 });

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
    if (!cfg.noSnap) {
      spatialGuard.snapActorToSupport(a, sh.set, { defaultY: py, swayY });
    }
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
      cardMat.color.setRGB(shade, shade, shade * (shade < 0.85 ? 1.05 : 1.0));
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

  // Hand-attached hero props via spatialGuard.attachToActorHand() (F-008 compliant!)
  if (sh.set === 'ancestral_living_room' && activeSet.userData.heldBox) {
    const box = activeSet.userData.heldBox;
    const show = Boolean(sh.holdBox && actors.narrator?.visible);
    box.visible = show;
    if (show) {
      spatialGuard.attachToActorHand(actors.narrator, 'right', box, [-0.14, 0.10, 0.24], [0, 0.18, 0]);
    }
  }
  if (sh.set === 'upstairs_hallway' && activeSet.userData.heldPhoto) {
    const photo = activeSet.userData.heldPhoto;
    const show = Boolean(sh.holdPhoto && actors.narrator?.visible);
    photo.visible = show;
    if (show) {
      spatialGuard.attachToActorHand(actors.narrator, 'right', photo, [-0.08, 0.14, 0.26], [0.06, -0.14, Math.sin(t * 1.6) * 0.03]);
    }
  }
  if (sh.set === 'hidden_attic_room' && activeSet.userData.handFlashlight) {
    const fl = activeSet.userData.handFlashlight;
    const show = Boolean(sh.holdFlashlight && actors.narrator?.visible);
    fl.visible = show;
    if (show) {
      const clickAt = sh.flashlightClickU ?? 0.0;
      const isOn = rawU >= clickAt;
      fl.userData.setOn(isOn, 1.0);
      const sweepYaw = sh.beamSweep ? lerp(sh.beamSweep[0], sh.beamSweep[1], u) : -0.35;
      const sweepPitch = sh.beamPitch ? lerp(sh.beamPitch[0], sh.beamPitch[1], u) : -0.16;
      spatialGuard.attachToActorHand(actors.narrator, 'right', fl, [0.06, 0.06, 0.24], [sweepPitch, sweepYaw, 0]);
    }
  }

  partPillEl.style.opacity = sh.partPill ? String(smooth(clamp01(1 - Math.max(0, rawU - 0.72) / 0.28))) : '0';
  if (sh.finalCard) {
    applyEndCardScrim(finalCardEl, rawU, { scrimStart: 0.0, scrimEnd: 0.35, textStart: 0.16, textEnd: 0.56, maxScrimOpacity: 0.92 });
  } else {
    finalCardEl.style.opacity = '0';
  }

  renderCaptions(t, Boolean(sh.finalCard));
  grainCtx.putImageData(GRAIN_FRAMES[Math.floor(t * 24) % GRAIN_FRAMES.length], 0, 0);

  if (!skipRender) {
    renderer.render(scene, camera);
  }
  return movingActorIds;
};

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
