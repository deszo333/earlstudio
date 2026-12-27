/**
 * Earl Studio (2.5D Mode) — EP03 Part 1 "Ang Mantsa sa Kisame" Scene Director & Runtime (Engine v5)
 *
 * Fully wired to ALL Engine v5 Forensic Systems:
 *   - `spatial_guard_25d.js`: real `solidGuardActive: true`, `attachToActorHand()`, `attachToActorTwoHands()`,
 *     `snapActorToSupport()`, + 21 hard forensic checks (`heldPropDetached`, `hatchNoCavity`,
 *     `unreachablePortals`, `flashlightMismatches`, `happyBlinkViolations`, `gogglesPoseViolations`,
 *     `missingContactAO`, `misdirectedPointing`, `narrowDoors`, etc.)
 *   - `lighting_engine_25d.js`: `applyMotivatedDarkRoomLighting()`, `updateActorMotivatedShading()`,
 *     `sampleActorHeadRimContrast()`
 *   - `scene_state_ledger_25d.js`: deterministic cross-cut prop & location state continuity (`isPropMountedAt`,
 *     `isPropRevealedAt`, `isPropEquippedAt`, `isEmitterOnAt`, `auditFrameState`)
 *   - `captions_25d.js`: sentence-boundary-safe `renderSafeCaptionChunk()` & sanitized `applyCleanEndCard()`
 *   - `camera_25d.js`: `applyCameraMotion()`, `checkHeadClearance()`, `projectObjectScreenRect()`
 *   - `cutout_people_locked.js`: locked `H1_p1p4_bold` + 3/4 walk profile + world-vector IK + emotion-gated blinks
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { buildLocked25DPerson, computeWalkState } from '../core/cutout_people_locked.js';
import { createSpatialGuard25D } from '../core/spatial_guard_25d.js';
import {
  applyCameraMotion,
  checkHeadClearance,
  projectObjectScreenRect,
} from '../core/camera_25d.js';
import {
  applyE3LightingPreset,
  computeCanvasLuminanceStats,
} from '../core/env_25d_helpers.js';
import {
  applyMotivatedDarkRoomLighting,
  sampleActorHeadRimContrast,
  updateActorMotivatedShading,
} from '../core/lighting_engine_25d.js';
import { createSceneStateLedger } from '../core/scene_state_ledger_25d.js';
import {
  applyCleanEndCard,
  renderSafeCaptionChunk,
} from '../core/captions_25d.js';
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
let captionsHiddenOverride = params.get('nocaptions') === '1';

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

// Persistent Deterministic Scene-Graph State Ledger (Engine v5 — fixes D08, D19, D20, D25!)
const sceneLedger = createSceneStateLedger({
  locations: {
    ancestral_living_room: { isInterior: true, floorType: 'machuca_tile', windowSide: 'left', windowType: 'jalousie' },
    upstairs_hallway: { isInterior: true, floorType: 'narra_wood_plank', windowSide: 'right', windowType: 'jalousie' },
    hidden_attic_room: { isInterior: true, floorType: 'attic_timber', windowSide: 'none', windowType: 'none', darkRoom: true },
    hallway_table_reveal: { isInterior: true, floorType: 'machuca_tile', windowSide: 'none', windowType: 'none' },
    sketch_macro_table: { isInterior: true, floorType: 'wood', windowSide: 'none', windowType: 'none' },
    night_bedroom_pov: { isInterior: true, floorType: 'narra_wood_plank', windowSide: 'right', windowType: 'jalousie_night' },
  },
  propTimeline: {
    // Wall mourning portrait removed from living room wall at S03 (6.25s) and NEVER teleports back!
    familyWallPortrait: { removedAt: 6.25 },
    // Handheld flashlight NOT equipped until L11 "kaya kumuha agad ako ng flashlight" (30.37s)!
    handFlashlight: { equippedAt: 30.37, unequippedAt: 33.60, onAt: 30.82 },
    // Face-up revealed drawing on hallway table strictly hidden until S16 page flip (44.60s)!
    topOpenSketch: { revealAt: 44.60 },
  },
  beatLocationLocks: [
    { start: 0.00, end: 10.19, expectedSet: 'ancestral_living_room', beat: 'Downstairs sala mourning & selling' },
    { start: 10.19, end: 22.19, expectedSet: 'upstairs_hallway', beat: 'Upstairs hallway water stain & hatch' },
    { start: 22.19, end: 39.07, expectedSet: 'hidden_attic_room', beat: 'Pitch-dark hidden attic discovery' },
  ],
});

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
let lastCaptionAudit = { text: '', hasMergedSentence: false, rect: null };
let lastEndCardAudit = { text: '', hasInternalCode: false };
let lastLightingState = null;
let lastPointingChecks = [];

const lerp = (a, b, u) => a + (b - a) * u;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (u) => u * u * (3 - 2 * u);

function isVisibleInTree(obj) {
  let cur = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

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

window.__setCaptionsHidden = (hidden) => {
  captionsHiddenOverride = Boolean(hidden);
};

window.loadEpisodeData = async (epUrl, tmUrl) => {
  const [epRes, tmRes] = await Promise.all([fetch(epUrl), fetch(tmUrl)]);
  epData = await epRes.json();
  tmData = await tmRes.json();
  const lineMap = {};
  allWords = [];
  for (const ln of tmData.lines) {
    lineMap[ln.id] = ln;
    for (const w of (ln.words || [])) {
      // Preserve line_id so buildSafeCaptionChunks enforces hard line/sentence breaks (fixes D16!)
      allWords.push({ ...w, line_id: ln.id });
    }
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
  const shotElapsedSec = Math.max(0, t - win.start);
  const rawU = clamp01(shotElapsedSec / dur);
  const u = smooth(rawU);

  for (const [k, s] of Object.entries(sets)) s.visible = (k === sh.set);
  const activeSet = sets[sh.set];

  // 1. Base E3 Atmosphere + Motivated Dark-Room Lighting Discipline (D02, D15!)
  applyE3LightingPreset(scene, hemi, keyLight, SET_LIGHT_PRESET[sh.set] || 'warm_interior', {
    halationEl, gradeEl, moodShift: sh.moodShift || 0,
  });

  // Collect motivated scene emitters for active dark-room shading & QA telemetry
  const activeEmitters = [];
  if (sh.set === 'hidden_attic_room') {
    const ud = activeSet.userData;
    const isFlashlightEquipped = Boolean(sh.holdFlashlight) && sceneLedger.isPropEquippedAt('handFlashlight', t);
    const isFlashlightOn = isFlashlightEquipped && (rawU >= (sh.flashlightClickU ?? 0.14));
    const isPovOn = Boolean(sh.povFlashlight);

    // Motivated warm hallway up-spill through open floor hatch (ALWAYS physically motivated!)
    if (ud.hatchUpLight) {
      ud.hatchUpLight.intensity = isPovOn ? 2.4 : 5.4;
      activeEmitters.push({
        name: 'attic_floor_hatch_spill',
        type: 'point',
        pos: [-0.88, 1.05, 0.12],
        color: 0xffcb80,
        intensity: isPovOn ? 1.8 : 3.4,
        range: 6.2,
        on: true,
      });
    }
    if (ud.paperStack) ud.paperStack.visible = Boolean(sh.showPaperStack);
    if (ud.beamFloorPool) ud.beamFloorPool.visible = false;

    if (ud.povFlashlight) {
      ud.povFlashlight.visible = isPovOn;
      ud.povFlashlight.userData.setOn(isPovOn, 1.0);
      if (isPovOn) {
        const bf = sh.beamTargetFrom || [-0.45, 0.14, -2.80];
        const bt = sh.beamTargetTo || [0.45, 0.14, -2.95];
        const aimX = lerp(bf[0], bt[0], u) + Math.sin(t * 2.1) * 0.03;
        const aimY = lerp(bf[1], bt[1], u);
        const aimZ = lerp(bf[2], bt[2], u);
        ud.povFlashlight.userData.aimAt([aimX, aimY, aimZ]);
        if (ud.beamFloorPool) {
          ud.beamFloorPool.visible = true;
          ud.beamFloorPool.position.set(aimX, 0.015, aimZ);
        }
        activeEmitters.push({
          name: 'pov_flashlight',
          type: 'spot',
          pos: [-0.45, 1.75, 1.45],
          dir: [aimX + 0.45, aimY - 1.75, aimZ - 1.45],
          color: 0xffefcc,
          intensity: 8.5,
          range: 9.0,
          on: true,
        });
      }
    }

    if (isFlashlightOn) {
      activeEmitters.push({
        name: 'hand_flashlight_bounce',
        type: 'point',
        pos: [0.0, 1.4, -1.2],
        color: 0xffefcc,
        intensity: 4.2,
        range: 6.5,
        holderBounce: true,
        on: true,
      });
    }
  }

  lastLightingState = applyMotivatedDarkRoomLighting(scene, hemi, keyLight, {
    darkRoom: Boolean(sh.darkRoom),
    ambientCap: sh.ambientCap ?? 0.10,
    emitters: activeEmitters,
    halationEl,
    gradeEl,
  });

  // 2. Set-Specific Persistent Prop & Story Choreography
  if (sh.set === 'ancestral_living_room') {
    const ud = activeSet.userData;
    // Persistent State Ledger: wall portrait permanently removed once Narrator takes it down at S03 (6.25s)!
    if (ud.familyWallPortrait) {
      ud.familyWallPortrait.visible = sceneLedger.isPropMountedAt('familyWallPortrait', t);
    }
  }

  if (sh.set === 'upstairs_hallway') {
    const ud = activeSet.userData;
    if (ud.ladder) ud.ladder.visible = Boolean(sh.showLadder);
    if (ud.hatch) {
      const [h0, h1] = sh.hatchAngle || [0, 0];
      ud.hatch.userData.setOpenAngle(lerp(h0, h1, u));
    }
  }

  if (sh.set === 'hallway_table_reveal') {
    const ud = activeSet.userData;
    // S14 arrival: Narrator carries stack in two hands until t=40.35s, then sets it on the table!
    const stackOnTable = (sh.id !== 'S14') || (t >= 40.35);
    if (ud.tableStack) ud.tableStack.visible = stackOnTable;
    if (ud.carriedStack) ud.carriedStack.visible = !stackOnTable;
    // Persistent State Ledger: revealed drawing strictly hidden until S16 page flip (t >= 44.60s)!
    if (ud.topOpenSketch) {
      ud.topOpenSketch.visible = sceneLedger.isPropRevealedAt('topOpenSketch', t);
    }
  }

  if (sh.set === 'sketch_macro_table') {
    const ud = activeSet.userData;
    const mode = sh.sketchMode || 'stage1_1998';
    // Reset all sketch stages first
    ud.sketchKids1998.visible = false;
    ud.sketchTatay2005Feb.visible = false;
    ud.flipStage1Pivot.visible = false;
    for (const pv of ud.flipPivots) {
      pv.visible = false;
      pv.rotation.y = 0;
    }

    if (mode === 'stage1_1998') {
      ud.sketchKids1998.visible = true;
      ud.sketchKids1998.rotation.z = -0.014 + Math.sin(t * 1.4) * 0.004;
    } else if (mode === 'flip_progression') {
      // Multi-stage progression (S25):
      //   0.00-0.22: Stage 1 (Peb. 1998) flips away ->
      //   0.22-0.78: Stage 2 (Abr. 2004, 6-YEAR AGED KIDS!) holds crisply for 2.0+ seconds! ->
      //   0.78-1.00: Stage 2 flips away to reveal Stage 3 (Ene. 2005 Tatay overhead)!
      ud.flipStage1Pivot.visible = rawU < 0.30;
      ud.flipPivots[0].visible = true; // Stage 2 (Abr. 2004 aged kids)
      ud.flipPivots[1].visible = true; // Stage 3 (Ene. 2005 Tatay)
      const flip1U = clamp01(rawU / 0.22);
      ud.flipStage1Pivot.rotation.y = -smooth(flip1U) * 1.54;
      const flip2U = clamp01((rawU - 0.78) / 0.22);
      ud.flipPivots[0].rotation.y = -smooth(flip2U) * 1.54;
    } else if (mode === 'stage3_tatay_2005_jan') {
      ud.flipPivots[1].visible = true;
      ud.flipPivots[1].rotation.y = 0;
      const amp = sh.trembleAmp ?? 0.006;
      ud.flipPivots[1].position.y = 2.12 + Math.cos(t * 21) * amp;
    } else if (mode === 'stage4_tatay_2005_feb') {
      ud.sketchTatay2005Feb.visible = true;
      const amp = sh.trembleAmp ?? 0.008;
      ud.sketchTatay2005Feb.position.x = Math.sin(t * 24) * amp;
      ud.sketchTatay2005Feb.position.y = 2.12 + Math.cos(t * 19) * (amp * 0.7);
      ud.sketchTatay2005Feb.rotation.z = Math.sin(t * 15) * 0.005;
    }
  }

  if (sh.set === 'night_bedroom_pov' && activeSet.userData.crackGrp) {
    activeSet.userData.crackGrp.visible = sh.showCrack !== false;
  }

  if (activeSet?.userData?.updateAmbient) {
    activeSet.userData.updateAmbient(t, rawU);
  }

  // 3. Camera Motion (Max Yaw <= 28deg + <=0.35s Impact Punch)
  applyCameraMotion(camera, sh, rawU, u, t, { maxYawDeg: 28 });

  // 4. Actors Placement, 3/4 Directional Walks, Deictic Target IK & Motivated Shading
  for (const a of Object.values(actors)) {
    a.visible = false;
    if (a.userData.card?.material) a.userData.card.material.clippingPlanes = [];
  }
  lastPoseState = {};
  lastPointingChecks = [];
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
    const swayY = cfg.noSnap ? 0 : Math.sin(t * 2.1 + aId.length) * 0.010;
    a.position.set(px, py + swayY, pz);
    if (!cfg.noSnap) {
      spatialGuard.snapActorToSupport(a, sh.set, { defaultY: py, swayY });
    }
    a.rotation.y = cfg.yaw !== undefined ? cfg.yaw : 0;
    const sc = cfg.scale || 1.0;

    let poseName = cfg.pose || 'idle';
    // S14 arrival: switch from walk_carry to lean once Narrator sets the stack onto the table!
    if (sh.id === 'S14' && aId === 'narrator' && t >= 40.35) {
      poseName = 'lean';
    }
    const isMoving = Math.hypot(pt[0] - pf[0], pt[2] - pf[2]) > 0.15;
    if (isMoving) movingActorIds.push(aId);
    const walkState = (poseName === 'walk' || poseName === 'run' || poseName === 'walk_carry' || poseName === 'walk_sneak')
      ? computeWalkState(pf, pt, rawU, dur, { isRun: poseName === 'run', flipX: cfg.flipX, t })
      : null;
    const effectiveFlipX = walkState ? walkState.flipX : Boolean(cfg.flipX);
    a.scale.set(effectiveFlipX ? -sc : sc, sc, sc);
    a.updateMatrixWorld(true);

    // Motivated lighting tint (couples dark-room actors cleanly to real emitters — fixes D15!)
    if (sh.darkRoom) {
      updateActorMotivatedShading(a, {
        darkRoom: true,
        emitters: activeEmitters,
        minDarkTint: 0.42,
        maxTint: 0.96,
      });
    } else {
      a.userData.setLightTint(0xffffff);
    }

    // Emotion-gated deterministic blinking (cutout rig forbids ^ ^ arcs in sad/worried/scared/shocked!)
    const blinkCycle = (t * 0.9 + aId.length * 0.75) % 3.5;
    const blink = (blinkCycle > 3.35 && cfg.expr !== 'shocked') ? 0.92 : 0;
    const expr = (cfg.exprTo && rawU > 0.50) ? cfg.exprTo : (cfg.expr || 'worried');
    const talk = cfg.talk ? (0.28 + 0.48 * Math.abs(Math.sin(t * 13.5))) : 0;
    const lookX = cfg.lookX ?? Math.sin(t * 1.15 + aId.length) * 0.28;
    const lookY = cfg.lookY ?? 0;

    // World-Vector Deictic Target IK (fixes D11 & D24 sideways pointing!)
    let pointVec = null;
    if (cfg.pointTarget) {
      pointVec = a.userData.computeAimVectorToTarget(cfg.pointTarget, 'right');
      lastPointingChecks.push({
        actorId: aId,
        side: 'right',
        targetWorld: cfg.pointTarget,
        targetLabel: cfg.targetLabel || 'target',
        allowAccuseActor: Boolean(cfg.allowAccuseActor),
      });
    }

    a.userData.setPose({
      expr,
      pose: poseName,
      handL: cfg.handL,
      handR: cfg.handR,
      talk,
      blink,
      lookX,
      lookY,
      pointVec,
      shotElapsedSec,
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
      lookY: +lookY.toFixed(2),
      t: +(t % 10).toFixed(2),
    };
  }

  // 5. Hand-Socket & Two-Hand Attached Props (ZERO floating/detached props — fixes D05, D07, D16!)
  if (sh.set === 'ancestral_living_room') {
    const ud = activeSet.userData;
    if (ud.carryBox) {
      const showBox = Boolean(sh.holdBox && actors.narrator?.visible);
      ud.carryBox.visible = showBox;
      if (showBox) {
        spatialGuard.attachToActorTwoHands(actors.narrator, ud.carryBox, [0, -0.02, 0.14], [0, 0.14, 0]);
      }
    }
    if (ud.heldPortrait) {
      const showPort = Boolean(sh.holdPortrait && actors.narrator?.visible);
      ud.heldPortrait.visible = showPort;
      if (showPort) {
        spatialGuard.attachToActorTwoHands(actors.narrator, ud.heldPortrait, [0, 0.02, 0.14], [0.06, -0.10, Math.sin(t * 1.4) * 0.02]);
      }
    }
  }

  if (sh.set === 'hallway_table_reveal' && activeSet.userData.carriedStack) {
    const cs = activeSet.userData.carriedStack;
    if (cs.visible && actors.narrator?.visible) {
      spatialGuard.attachToActorTwoHands(actors.narrator, cs, [0, 0.02, 0.14], [0.05, 0.10, 0]);
    }
  }

  if (sh.set === 'hidden_attic_room' && activeSet.userData.handFlashlight) {
    const fl = activeSet.userData.handFlashlight;
    const equipped = Boolean(sh.holdFlashlight && actors.narrator?.visible) && sceneLedger.isPropEquippedAt('handFlashlight', t);
    fl.visible = equipped;
    if (equipped) {
      const clickAt = sh.flashlightClickU ?? 0.14;
      const isOn = rawU >= clickAt;
      fl.userData.setOn(isOn, 1.0);
      spatialGuard.attachToActorHand(actors.narrator, 'right', fl, [0.02, 0.02, 0.10]);
      const bf = sh.beamTargetFrom || [-0.95, 0.55, -3.55];
      const bt = sh.beamTargetTo || [0.55, 0.22, -2.95];
      const aimX = lerp(bf[0], bt[0], u);
      const aimY = lerp(bf[1], bt[1], u);
      const aimZ = lerp(bf[2], bt[2], u);
      fl.userData.aimAt([aimX, aimY, aimZ]);
      if (activeSet.userData.beamFloorPool) {
        activeSet.userData.beamFloorPool.visible = isOn;
        activeSet.userData.beamFloorPool.position.set(aimX, 0.015, aimZ);
      }
    }
  }

  // 6. Safe-Zone Title Badge, Sanitized End Card & Sentence-Safe Captions (D01, D16, D28!)
  const partPillOpacity = sh.partPill ? smooth(clamp01(1 - Math.max(0, rawU - 0.72) / 0.28)) : 0;
  partPillEl.style.opacity = String(partPillOpacity);

  if (sh.finalCard) {
    const cardOp = smooth(clamp01(rawU / 0.42));
    lastEndCardAudit = applyCleanEndCard(finalCardEl, {
      kicker: 'Abangan · Part 2',
      quote: '“Palinaw nang palinaw… at palapit nang palapit kay Tatay.”',
      credit: 'Ang Mantsa sa Kisame · Earl Studio',
      opacity: cardOp,
    });
  } else {
    lastEndCardAudit = applyCleanEndCard(finalCardEl, { opacity: 0 });
  }

  lastCaptionAudit = renderSafeCaptionChunk(capWrap, allWords, t, {
    dangerWords: DANGER_WORDS,
    suppress: Boolean(sh.finalCard) || captionsHiddenOverride,
    maxWords: 2,
    maxChars: 14,
  });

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
  const diegeticTextBoxes = [];
  let meshesCasting = 0;
  let meshesReceiving = 0;
  let hasCeiling = false;

  if (activeSet) {
    activeSet.traverse((obj) => {
      if (!isVisibleInTree(obj)) return;
      if (obj.userData?.portraitProp) {
        portraitPropAudit.push({ name: obj.name || 'portrait', ...obj.userData.portraitProp });
        const dbn = obj.userData.portraitProp.dateBoxNorm;
        if (dbn && sh.set === 'sketch_macro_table') {
          const rect = projectObjectScreenRect(obj, camera);
          if (rect) {
            const rw = Math.max(0.01, rect.maxX - rect.minX);
            const rh = Math.max(0.01, rect.maxY - rect.minY);
            diegeticTextBoxes.push({
              text: dbn.text,
              minX: Number((rect.minX + dbn.minX * rw).toFixed(3)),
              maxX: Number((rect.minX + dbn.maxX * rw).toFixed(3)),
              minY: Number((rect.minY + dbn.minY * rh).toFixed(3)),
              maxY: Number((rect.minY + dbn.maxY * rh).toFixed(3)),
            });
          }
        }
      }
      if (!obj.isMesh) return;
      if (obj.castShadow) meshesCasting++;
      if (obj.receiveShadow) meshesReceiving++;
      if (obj.userData.isCeiling) hasCeiling = true;
      if (obj.userData.allowEmissiveSolid || obj.userData.isPracticalLight || obj.userData.isContactAO) return;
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

  const spatialAudit = spatialGuard.auditScene(actors, camera, sh.set, {
    t,
    movingActorIds,
    activeSetGroup: activeSet,
    pointingChecks: lastPointingChecks,
  });
  const luminanceCheck = computeCanvasLuminanceStats(renderer);
  const headRimContrast = sampleActorHeadRimContrast(renderer, camera, actors);

  const trackedProps = {
    familyWallPortrait: sets.ancestral_living_room?.userData?.familyWallPortrait,
    handFlashlight: sets.hidden_attic_room?.userData?.handFlashlight,
    topOpenSketch: sets.hallway_table_reveal?.userData?.topOpenSketch,
  };
  const sceneStateAudit = sceneLedger.auditFrameState(t, sh.set, trackedProps);

  let topBadgeTopPct = null;
  if (parseFloat(partPillEl.style.opacity || '0') > 0.05) {
    const pr = partPillEl.getBoundingClientRect();
    topBadgeTopPct = Number(((pr.top / (window.innerHeight || H)) * 100).toFixed(2));
  }
  const uiSafeZoneAudit = {
    topBadgeTopPct,
    captionText: lastCaptionAudit.text,
    captionHasMergedSentence: lastCaptionAudit.hasMergedSentence,
    captionRect: lastCaptionAudit.rect,
    endCardText: lastEndCardAudit.text,
    endCardHasInternalCode: lastEndCardAudit.hasInternalCode,
    diegeticTextBoxes,
  };

  return {
    engineV5Strict: true,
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
    sceneStateAudit,
    lightingState: lastLightingState,
    headRimContrast,
    uiSafeZoneAudit,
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
