/**
 * Earl Studio (EP06: 'Yung Hindi Nag-Pagpag — Scene Director)
 * Two-Lot Pipeline: WAKE_EXT (S01–S03) -> HOME_INT (S04–S10)
 * Driven strictly by voiceover anchors from timeline_beats.json + PRODUCTION_SPEC.md!
 * Round-2 Visual QA Polish:
 *   - D1: Wired doorCrackBlocker + NormalBlending under_door_spill + dark slipper shadow on top
 *   - D2: Full mattress sink (162.6-164.1s) so S10b midpoint shows unmistakable -0.185m concave sag
 *   - D3: Door wide open +88deg on S04a/S05e, actor strictly x=-0.14 (zero clipping), jacket+sneakers toss arc
 *   - D4/D15: Large 1.45x glowing double-sided Bahay GC smartphone prop held cleanly in S07 & S09a
 *   - D5: Exact wet barefoot timestamps [143.0, 143.6, 148.2, 150.0, 152.3] (2 -> 3 -> 5 prints!)
 *   - D7: S03 tricycle departs cleanly 32.5-38.8s visible behind Cousin
 *   - D8: Boosted curling smell_wisps (0.44 -> 0.65) across S05
 *   - D9: Reclined lying-down angle in S04b/early S05a + upright sit-up transition in S05c
 *   - D12: Smooth 0->54deg door swing over 125.2-126.95s matching S08b, S08d, and S09b seamlessly
 *   - D13: Moonlit jalousie slat floor light + brighter readable faces at 30% mobile brightness
 *   - D14: Delicate wispy horizontal cold-breath plumes trailing behind ear (zero forehead blob)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { createEpisodeRuntime25D } from '../core/runtime_25d.js';
import { createSceneStateLedger } from '../core/scene_state_ledger_25d.js';
import { makeCanvasPBR } from '../core/env_25d_helpers.js';
import { buildEP06CastSpecs, EP06_ACTING } from './ep06_pagpag_cast.js';
import { preloadAndBuildEP06Sets, EP06_SET_LIGHT_PRESETS } from './ep06_pagpag_sets.js';

const clamp01 = (v) => Math.max(0, Math.min(1, Number(v) || 0));
const smoothstep = (a, b, x) => {
  const k = clamp01((x - a) / Math.max(0.001, b - a));
  return k * k * (3 - 2 * k);
};

const sceneLedger = createSceneStateLedger({
  sets: {
    WAKE_EXT: { isInterior: false, floorType: 'damp_porch_tile', windowSide: 'none', windowType: 'none' },
    HOME_INT: { isInterior: true, floorType: 'matte_hardwood_plank', windowSide: 'left', windowType: 'jalousie' },
  },
  propTimeline: {
    tossedWetBundle: { revealAt: 72.10, removedAt: 999.0 },
  },
});

let builtSets = null;
let ep6Lights = null;
let chatOverlayEl = null;
let blackoutOverlayEl = null;
let phoneProp = null;
let wetBundleHandProp = null;

function ensureOverlays() {
  const stage = document.getElementById('stage') || document.body;
  if (!chatOverlayEl) {
    chatOverlayEl = document.createElement('div');
    chatOverlayEl.id = 'ep06-chat-overlay';
    chatOverlayEl.style.cssText = [
      'position:absolute',
      'left:9%',
      'right:9%',
      'top:8%',
      'z-index:25',
      'display:none',
      'pointer-events:none',
      'font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif',
    ].join(';');
    chatOverlayEl.innerHTML = `
      <div style="background:rgba(17,22,32,0.92);border:1.5px solid rgba(130,174,230,0.34);border-radius:26px;padding:22px 26px;box-shadow:0 16px 42px rgba(0,0,0,0.65);backdrop-filter:blur(8px);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;border-bottom:1px solid rgba(255,255,255,0.10);padding-bottom:10px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:36px;height:36px;border-radius:50%;background:#2b4162;color:#dbeafe;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;">B</div>
            <div>
              <div style="color:#f1f5f9;font-size:25px;font-weight:700;letter-spacing:0.2px;">Bahay GC</div>
              <div style="color:#94a3b8;font-size:16px;">Tatay, Nanay, Ikaw</div>
            </div>
          </div>
          <div style="color:#64748b;font-size:18px;font-weight:600;">11:46 PM</div>
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <div id="ep06-chat-bubble" style="background:#2563eb;color:#ffffff;font-size:26px;line-height:1.32;padding:16px 22px;border-radius:24px 24px 6px 24px;max-width:88%;font-weight:500;box-shadow:0 6px 18px rgba(37,99,235,0.35);">
            Tay, gising ka pa? Ikaw ba 'yang nasa labas ng kwarto ko?
          </div>
        </div>
        <div id="ep06-chat-status" style="text-align:right;margin-top:8px;color:#94a3b8;font-size:20px;font-weight:600;letter-spacing:0.4px;opacity:0;">
          Delivered
        </div>
      </div>
    `;
    stage.appendChild(chatOverlayEl);
  }
  if (!blackoutOverlayEl) {
    blackoutOverlayEl = document.createElement('div');
    blackoutOverlayEl.id = 'ep06-blackout';
    blackoutOverlayEl.style.cssText = 'position:absolute;inset:0;background:#000000;z-index:45;display:none;pointer-events:none;';
    stage.appendChild(blackoutOverlayEl);
  }
}

// D4 & D15 FIX: Unmistakable bright glowing smartphone prop with mini Bahay GC UI + soft cyan-blue screen halo!
function buildSmartphoneProp() {
  const grp = new THREE.Group();
  grp.name = 'hero_smartphone';

  const bezelMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#1b2230';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6285b5';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
  }, { w: 64, h: 128, roughness: 0.35, metalness: 0.4, clamp: true });

  // Self-lit glowing blue screen texture (MeshBasicMaterial so it NEVER turns into an unlit black rectangle!)
  const scCanvas = document.createElement('canvas');
  scCanvas.width = 128;
  scCanvas.height = 256;
  const sctx = scCanvas.getContext('2d');
  const g = sctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#dff2ff');
  g.addColorStop(0.5, '#a8d5ff');
  g.addColorStop(1, '#79b8ff');
  sctx.fillStyle = g;
  sctx.fillRect(0, 0, 128, 256);
  // Header bar + chat bubble miniature
  sctx.fillStyle = '#1d3557';
  sctx.fillRect(6, 8, 116, 26);
  sctx.fillStyle = '#ffffff';
  sctx.fillRect(14, 16, 54, 9);
  sctx.fillStyle = '#2563eb';
  sctx.fillRect(36, 54, 82, 44);
  sctx.fillStyle = '#e0f2fe';
  sctx.fillRect(44, 64, 62, 7);
  sctx.fillRect(44, 78, 52, 7);
  sctx.fillStyle = '#ffffff';
  sctx.fillRect(10, 224, 108, 18);
  const scTex = new THREE.CanvasTexture(scCanvas);
  scTex.colorSpace = THREE.SRGBColorSpace;

  const screenMat = new THREE.MeshBasicMaterial({ map: scTex, side: THREE.DoubleSide });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.218, 0.018), bezelMat);
  grp.add(body);

  // Put glowing screen face on BOTH sides (+Z and -Z) so whichever angle camera views it, screen glow is unmistakable!
  const screenF = new THREE.Mesh(new THREE.PlaneGeometry(0.104, 0.198), screenMat);
  screenF.position.set(0, 0, 0.011);
  grp.add(screenF);
  const screenB = new THREE.Mesh(new THREE.PlaneGeometry(0.104, 0.198), screenMat);
  screenB.position.set(0, 0, -0.011);
  screenB.rotation.y = Math.PI;
  grp.add(screenB);

  // Soft additive screen glow halo around phone
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 128;
  haloCanvas.height = 128;
  const hctx = haloCanvas.getContext('2d');
  const hg = hctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  hg.addColorStop(0, 'rgba(175,220,255,0.68)');
  hg.addColorStop(0.55, 'rgba(130,190,255,0.22)');
  hg.addColorStop(1, 'rgba(130,190,255,0)');
  hctx.fillStyle = hg;
  hctx.fillRect(0, 0, 128, 128);
  const haloTex = new THREE.CanvasTexture(haloCanvas);
  haloTex.colorSpace = THREE.SRGBColorSpace;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: haloTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  halo.scale.set(0.46, 0.46, 1);
  halo.position.set(0, 0, 0.02);
  grp.add(halo);

  grp.visible = false;
  return grp;
}

// Sculpted draped wet navy jacket (soft cloth roll + dangling sleeves + collar) + pair of wet sneakers with white soles (ZERO stiff flat box!)
function buildWetBundleHandProp() {
  const grp = new THREE.Group();
  grp.name = 'carried_wet_jacket_bundle';

  const jacketMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#203658';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      ctx.fillStyle = y % 32 === 0 ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.06)';
      ctx.fillRect(0, y, w, 6);
    }
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect((i * 37) % w, (i * 23) % h, 5, 3);
    }
  }, { w: 128, h: 128, roughness: 0.78 });

  // Softly crumpled draped cloth roll (CylinderGeometry + soft shoulder folds — reads as bundled clothing!)
  const clothRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.34, 14), jacketMat);
  clothRoll.rotation.z = Math.PI * 0.44;
  clothRoll.scale.set(1.0, 1.0, 0.85);
  clothRoll.position.set(0, 0.06, 0);
  grp.add(clothRoll);

  // Two draped hanging sleeves
  for (const sx of [-0.14, 0.15]) {
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.28, 10), jacketMat);
    sleeve.position.set(sx, -0.05, 0.02);
    sleeve.rotation.z = sx * 1.4;
    grp.add(sleeve);
  }

  // Pair of unmistakable sneakers with white rubber soles & toe-caps dangling below!
  const shoeUpperMat = makeMicroMat('#1e2430', 0.52);
  const shoeSoleMat = makeMicroMat('#e2e6ee', 0.62);
  for (const sx of [-0.075, 0.075]) {
    const shoeGrp = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.068, 0.21), shoeUpperMat);
    upper.position.set(0, 0.036, 0);
    shoeGrp.add(upper);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.026, 0.222), shoeSoleMat);
    sole.position.set(0, 0.0, 0);
    shoeGrp.add(sole);
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), shoeSoleMat);
    toe.scale.set(1.0, 0.68, 0.85);
    toe.position.set(0, 0.022, 0.095);
    shoeGrp.add(toe);
    shoeGrp.position.set(sx, -0.18, 0.04);
    shoeGrp.rotation.set(0.26, sx * 2.0, sx * 1.2);
    grp.add(shoeGrp);
  }

  grp.visible = false;
  return grp;
}

function makeMicroMat(hex, roughness = 0.7) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect((i * 29) % w, (i * 19) % h, 4, 4);
    }
  }, { w: 64, h: 64, roughness });
}

function applyShotLighting(scene, sh, t) {
  if (!ep6Lights || !builtSets) return;
  const { hemi, keyLight, camFill } = ep6Lights;
  const sKey = String(sh?.id || '').slice(0, 3);
  const isLotA = sh.set === 'WAKE_EXT';
  const isS4LampOn = (sKey === 'S04' && t >= 45.00) || (sKey === 'S05' && t < 50.60);
  const isS10 = sKey === 'S10';

  // Deterministic 2-frame Lightning Controller (S3 @ 35.52s, S8 @ 126.75s)
  let flash = 0;
  if (sKey === 'S03' && t >= 35.52 && t < 35.80) {
    const dt = t - 35.52;
    flash = dt < 0.09 ? 1.0 : Math.max(0, 1.0 - (dt - 0.09) / 0.19);
  } else if (sKey === 'S08' && t >= 126.75 && t < 127.02) {
    const dt = t - 126.75;
    flash = dt < 0.09 ? 0.85 : Math.max(0, 0.85 * (1.0 - (dt - 0.09) / 0.18));
  }

  if (isLotA) {
    scene.background = new THREE.Color(0x0c1322);
    scene.fog = new THREE.FogExp2(0x0d1524, 0.036);
    if (hemi) {
      hemi.color.setHex(0x4b658f);
      hemi.groundColor.setHex(0x1b212d);
      hemi.intensity = 0.92 + flash * 1.1;
    }
    if (keyLight) {
      keyLight.color.setHex(flash > 0.1 ? 0xe8f4ff : 0xa8ccf4);
      keyLight.intensity = 1.08 + flash * 3.6;
      keyLight.position.set(-2.5, 4.8, 2.2);
    }
    camFill.color.setHex(0xa8d0f8);
    camFill.intensity = 0.62 + flash * 0.55;

    const flickWave = Math.sin(t * 23.0) * Math.sin(t * 7.3);
    const flicker = (flickWave > 0.82) ? 1.15 : 1.72;
    builtSets.lotA.porchFluoLight.intensity = flicker + flash * 1.8;
    builtSets.lotA.fluoTubeMat.color.setHex(flickWave > 0.82 ? 0xa4c2dc : 0xe4f5ff);
  } else {
    // D13 FIX: Readable moonlit indigo — bright enough on faces at 30% mobile screen brightness!
    scene.background = new THREE.Color(isS10 ? 0x0b1222 : 0x10182b);
    scene.fog = new THREE.FogExp2(isS10 ? 0x0b1222 : 0x0e1628, isS4LampOn ? 0.018 : (isS10 ? 0.028 : 0.024));
    if (hemi) {
      hemi.color.setHex(isS4LampOn ? 0x7a6852 : (isS10 ? 0x5677ae : 0x6282b8));
      hemi.groundColor.setHex(0x232c40);
      hemi.intensity = isS4LampOn ? 1.08 : (isS10 ? 1.02 : 1.08);
    }
    if (keyLight) {
      keyLight.color.setHex(flash > 0.1 ? 0xe8f4ff : (isS4LampOn ? 0xffdf9e : 0xa4c8ff));
      keyLight.intensity = (isS4LampOn ? 1.45 : (isS10 ? 1.55 : 1.65)) + flash * 3.4;
      keyLight.position.set(-4.2, 3.2, 2.2);
    }
    camFill.color.setHex(isS4LampOn ? 0xffd89c : 0xa8ccff);
    camFill.intensity = isS4LampOn ? 0.84 : (isS10 ? 0.78 : 0.84);

    builtSets.lotB.bedsideLampLight.intensity = isS4LampOn ? 2.60 : 0.0;
    builtSets.lotB.lampShadeMat.emissiveIntensity = isS4LampOn ? 0.95 : 0.0;
    builtSets.lotB.hallNightlight.intensity = 1.68 + flash * 1.4;
    builtSets.lotB.moonShaft.visible = !isS4LampOn;
    if (builtSets.lotB.moonSlatFloor) {
      builtSets.lotB.moonSlatFloor.visible = !isS4LampOn;
    }
  }
}

createEpisodeRuntime25D({
  title: "'YUNG HINDI NAG-PAGPAG",
  partPillHtml: '',
  castSpecs: buildEP06CastSpecs(),
  sceneLedger,
  setLightPresets: EP06_SET_LIGHT_PRESETS,
  dangerWords: ['pagpag', 'lamay', 'kabaong', 'kandila', 'tsinelas', 'doorknob', 'lumubog', 'umuwi'],
  endCard: null,

  buildSets: (guard) => {
    ensureOverlays();
    builtSets = preloadAndBuildEP06Sets(guard);

    phoneProp = buildSmartphoneProp();
    builtSets.lotB.group.add(phoneProp);

    wetBundleHandProp = buildWetBundleHandProp();
    builtSets.lotB.group.add(wetBundleHandProp);

    if (guard?.registerWalkableSurface) {
      const pf = builtSets.lotA.group.getObjectByName('wake_porch_floor');
      if (pf) guard.registerWalkableSurface(pf, 'wake_porch_floor', { set: 'WAKE_EXT', topY: 0.0 });
      const hf = builtSets.lotB.group.getObjectByName('home_int_floor');
      if (hf) guard.registerWalkableSurface(hf, 'home_int_floor', { set: 'HOME_INT', topY: 0.0 });
    }
    return builtSets.setGroups;
  },

  inspectorTeleports: [
    { id: 'porch', label: 'Lamay Porch', pos: [0.22, 1.38, 2.55], yaw: 0 },
    { id: 'bedroom', label: 'Bedroom', pos: [-0.85, 1.45, 3.45], yaw: 0.15 },
    { id: 'hallway', label: 'Hallway', pos: [0.0, 1.45, -2.20], yaw: Math.PI },
  ],
  onInspectorDoorToggle: (isOpen) => {
    const deg = isOpen ? 85 : 0;
    builtSets?.setDoorOpenDeg(deg);
    return deg;
  },
  getInspectorDoorAngle: () => builtSets?.getDoorOpenDeg?.() ?? 0,
  onInspectorHighlightsToggle: (on) => {
    window.__earlHighlightsEnabled = Boolean(on);
  },

  getActiveEmitters: () => [],

  onFrameBeforeActors: (ctx) => {
    if (!ep6Lights) {
      const camFill = new THREE.PointLight(0x9ec4f5, 0.72, 8.5, 1.3);
      camFill.castShadow = false;
      ctx.scene.add(camFill);
      ep6Lights = { camFill, hemi: null, keyLight: null };
      ctx.scene.traverse((o) => {
        if (o.isHemisphereLight && !ep6Lights.hemi) ep6Lights.hemi = o;
        if (o.isDirectionalLight && !ep6Lights.keyLight) ep6Lights.keyLight = o;
      });
    }
    if (chatOverlayEl) chatOverlayEl.style.display = 'none';
    if (blackoutOverlayEl) blackoutOverlayEl.style.display = 'none';
    if (phoneProp) phoneProp.visible = false;
    if (wetBundleHandProp) wetBundleHandProp.visible = false;
    applyShotLighting(ctx.scene, ctx.sh, ctx.t);
  },

  getActorPoseOverride: EP06_ACTING.getActorPoseOverride,

  onFrameAfterActors: (frameCtx) => {
    const { sh, t, actors, scene, camera } = frameCtx;
    const sKey = String(sh?.id || '').slice(0, 3);
    EP06_ACTING.applyFrameActing(frameCtx);
    applyShotLighting(scene, sh, t);

    if (ep6Lights?.camFill) {
      ep6Lights.camFill.position.copy(camera.position).add(new THREE.Vector3(0.2, 0.4, 0.1));
    }

    const nar = actors.narrator;
    const cou = actors.cousin;

    // Reset any reclined pitch before applying per-shot posture
    if (nar) nar.rotation.x = 0;
    if (cou) cou.rotation.x = 0;

    // ---- LOT A: WAKE_EXT ANIMATIONS (S01 – S03) ----
    if (sh.set === 'WAKE_EXT') {
      builtSets.lotA.updateRain(t);
      builtSets.lotA.skyDome.userData.update(t);

      if (sKey === 'S03') {
        builtSets.lotA.tricycle.userData.setPassengerVisible(true);
        // D7 FIX: Tricycle visibly departs across the rainy barrio street during S03a->S03b!
        const depU = smoothstep(32.50, 38.80, t);
        const tx = 0.50 - depU * 8.40;
        builtSets.lotA.tricycle.position.set(tx, -0.06, -4.20);
        builtSets.lotA.tricycle.userData.setWheelSpin(0.50 - tx);
      } else {
        builtSets.lotA.tricycle.userData.setPassengerVisible(false);
        builtSets.lotA.tricycle.position.set(0.50, -0.06, -4.20);
        builtSets.lotA.tricycle.userData.setWheelSpin(0);
      }

      if (sKey === 'S02' && cou?.visible) {
        const walkK = smoothstep(12.10, 13.75, t);
        // Step directly beside Narrator (-0.35 -> +0.04, 0.39m apart) so Cousin's gripping hand physically contacts Narrator's shoulder/arm!
        cou.position.set(0.84 + (0.04 - 0.84) * walkK, 0.0, -0.42);
        cou.rotation.y = walkK < 1.0 ? -0.40 : -0.34;
      }
      if (sKey === 'S02' && nar?.visible) {
        nar.position.set(-0.35, 0.0, -0.45);
        nar.rotation.y = 0.18;
      }
      if (sKey === 'S01' && nar?.visible) {
        nar.position.set(-0.35, 0.0, -0.45);
        nar.rotation.y = 0.22;
      }
      if (sKey === 'S03' && cou?.visible) {
        cou.position.set(0.85, 0.0, -1.35);
        cou.rotation.y = -0.25;
      }
      return;
    }

    // ---- LOT B: HOME_INT ANIMATIONS (S04 – S10) ----
    builtSets.lotB.skyDome.userData.update(t);
    const {
      doorPivot,
      knobPivot,
      underDoorSpill,
      doorCrackLine,
      doorShadowSlide,
      shadowMat,
      doorCrackBlocker,
      doorCrackBlockerMat,
      laundryBasket,
      floorWetBundle,
      bed,
      smellGrp,
      smellWisps,
      phoneFaceLight,
      phoneFloorSpot,
      phoneFloorPoolMat,
      wetFootprints,
      coldBreathGrp,
      coldBreathSprites,
    } = builtSets.lotB;

    let doorDeg = 0;
    let knobDeg = 0;
    let smellOp = 0;
    let sink01 = 0;
    let yank01 = 0;
    phoneFaceLight.intensity = 0;
    phoneFloorSpot.intensity = 0;
    phoneFloorPoolMat.opacity = 0;
    shadowMat.opacity = 0;
    if (doorCrackBlockerMat) doorCrackBlockerMat.opacity = 0;
    coldBreathGrp.visible = false;
    for (const f of wetFootprints) f.material.opacity = 0;
    if (chatOverlayEl) chatOverlayEl.style.display = 'none';
    if (blackoutOverlayEl) blackoutOverlayEl.style.display = 'none';
    if (phoneProp) phoneProp.visible = false;
    if (wetBundleHandProp) wetBundleHandProp.visible = false;

    const bundlePickedUp = t >= 66.20;
    const bundleInBasket = t >= 72.10;
    floorWetBundle.visible = !bundlePickedUp;
    laundryBasket.userData.setTossedVisible(bundleInBasket);

    // ---- S04: Enter Dark Hallway -> Warm Lamp ON -> Recline on Bed ----
    if (sKey === 'S04') {
      // D3 FIX: Door wide open +88deg; walk strictly along x = -0.14 clear of door leaf (+0.41) & knob!
      doorDeg = 88;
      if (nar?.visible) {
        if (t < 44.50) {
          const wk = smoothstep(39.60, 44.20, t);
          nar.position.set(-0.14, 0.0, -2.05 + wk * 3.25); // -2.05 -> +1.20 strictly through open gap!
          nar.rotation.y = 0.08;
        } else if (t < 46.40) {
          const bk = smoothstep(44.50, 46.20, t);
          nar.position.set(-0.14 + bk * 0.66, 0.0, 1.20 + bk * 0.72);
          nar.rotation.y = -0.22;
        } else {
          // D9 FIX: Natural reclined lying posture nestled against pillow behind curved blanket!
          const lk = smoothstep(46.40, 47.10, t);
          nar.position.set(0.52 + lk * 0.04, 0.06 + lk * 0.04, 1.92 + lk * 0.74);
          nar.rotation.y = -0.32;
          nar.rotation.x = -0.34 * lk;
        }
      }
    }

    // ---- S05: Lamp OFF -> Smell Wisps -> Sit Up -> Stand & Grab -> Hallway Toss -> Return & Latch ----
    if (sKey === 'S05') {
      // D3 FIX: Open door FIRST (68.50->69.20s to +88deg) BEFORE Narrator crosses z=0, close AFTER z>1.10!
      if (t >= 68.50 && t < 75.50) {
        const openK = smoothstep(68.50, 69.20, t);
        const closeK = smoothstep(74.45, 75.30, t);
        doorDeg = 88 * openK * (1 - closeK);
      } else {
        doorDeg = 0;
      }

      // D5 FIX: Clearly readable curling candle-wax mist in open indigo air beside bed (starting S05b @ 54.6s, thickening S05g @ 75.2s — zero face washout!)
      if (t >= 54.20) {
        const earlyMist = smoothstep(54.20, 56.00, t) * 0.56;
        const thickMist = smoothstep(75.20, 78.20, t) * 0.24;
        smellOp = earlyMist + thickMist;
      }

      if (nar?.visible) {
        if (t < 59.80) {
          // Lying in bed as lamp clicks OFF (S05a) -> lifts head slightly smelling candle/flower odor (S05b)
          const sniffLift = smoothstep(54.60, 56.20, t);
          nar.position.set(0.56, 0.10 + sniffLift * 0.08, 2.66 - sniffLift * 0.04);
          nar.rotation.y = -0.32 - sniffLift * 0.12;
          nar.rotation.x = -0.32 * (1 - sniffLift * 0.55);
        } else if (t < 64.50) {
          // D9 FIX: Visibly sits UP from reclined position onto bed edge!
          const sk = smoothstep(60.10, 61.30, t);
          nar.position.set(0.56 - sk * 0.02, 0.18 + sk * 0.06, 2.62 - sk * 0.06);
          nar.rotation.y = -0.32;
          nar.rotation.x = -0.14 * (1 - sk);
        } else if (t < 69.20) {
          // Stands up in gray sleep tee holding the damp navy jacket + sneakers he just removed cleanly at right hip!
          const standK = smoothstep(64.80, 66.20, t);
          nar.position.set(0.54 - standK * 0.56, 0.24 * (1 - standK), 2.56 - standK * 0.96);
          nar.rotation.y = -0.36;
          if (t >= 66.20 && wetBundleHandProp) {
            wetBundleHandProp.visible = true;
            wetBundleHandProp.position.set(nar.position.x + 0.26, 0.66, nar.position.z + 0.10);
            wetBundleHandProp.rotation.set(0.06, -0.30, -0.12);
          }
        } else if (t < 72.50) {
          // D3 FIX: Walks cleanly into hallway (x = +0.02, z = -0.65) right beside visible woven laundry_basket_slot (-0.34, 0, -1.55) and tosses jacket+sneakers straight in!
          const wk = smoothstep(69.20, 71.00, t);
          const nx = 0.02 - wk * 0.04;
          const nz = 0.85 - wk * 1.55; // +0.85 -> -0.70 (100% clear of +0.41 open door!)
          nar.position.set(nx, 0.0, nz);
          nar.rotation.y = -0.35;
          if (wetBundleHandProp && t < 72.25) {
            wetBundleHandProp.visible = true;
            if (t < 71.10) {
              wetBundleHandProp.position.set(nx - 0.22, 0.72, nz - 0.14);
              wetBundleHandProp.rotation.set(0.08, -0.38, 0.10);
            } else {
              // Visible unobstructed toss arc right into visible hallway woven hamper (-0.34, 0.52, -1.55)!
              const tossK = smoothstep(71.10, 72.10, t);
              const bx = (nx - 0.22) + (-0.34 - (nx - 0.22)) * tossK;
              const bz = (nz - 0.14) + (-1.55 - (nz - 0.14)) * tossK;
              const by = 0.72 + (0.52 - 0.72) * tossK + Math.sin(tossK * Math.PI) * 0.20;
              wetBundleHandProp.position.set(bx, by, bz);
              wetBundleHandProp.rotation.set(tossK * 1.2, -0.35, tossK * 0.8);
            }
          }
        } else if (t < 77.50) {
          // Walks back inside bedroom clear of doorway before door closes at 74.45s, then returns toward bed!
          const rk = smoothstep(72.55, 74.35, t);
          const backToBed = smoothstep(74.40, 76.80, t);
          const nx = -0.02 - rk * 0.10 + backToBed * 0.68;
          const nz = -0.70 + rk * 1.98 + backToBed * 1.28;
          const ny = backToBed * 0.22;
          nar.position.set(nx, ny, nz);
          nar.rotation.y = rk < 1.0 ? 0.22 : -0.32;
        } else {
          nar.position.set(0.56, 0.22, 2.56);
          nar.rotation.y = -0.32;
        }
      }
    }

    // ---- S06: Dragging Slippers Outside Door -> Stops Dead-Center ----
    if (sKey === 'S06') {
      doorDeg = 0;
      smellOp = 0.26;
      if (nar?.visible) {
        nar.position.set(0.56, 0.20, 2.56);
        nar.rotation.y = -0.32;
      }
      // D1 FIX: Unmistakable dark shadow gliding L->C across amber floor spill AND breaking door crack light!
      if (t >= 86.50) {
        const fadeIn = smoothstep(86.50, 87.50, t);
        const slideK = smoothstep(87.00, 100.80, t);
        const sx = -0.42 + slideK * 0.42; // glides left (-0.42) -> dead-center (0.00) and freezes!
        shadowMat.opacity = fadeIn * 0.96;
        doorShadowSlide.position.set(sx, 0.009, 0.42);
        if (doorCrackBlocker && doorCrackBlockerMat) {
          doorCrackBlockerMat.opacity = fadeIn * 0.96;
          doorCrackBlocker.position.set(sx, 0.020, 0.056);
        }
      }
    }

    // ---- S07: Group Chat "Delivered" (Visible Glowing Smartphone in Hands!) ----
    if (sKey === 'S07') {
      doorDeg = 0;
      if (nar?.visible) {
        nar.position.set(0.58, 0.22, 2.56);
        nar.rotation.y = -0.30;
      }
      const phoneOn = t >= 108.10;
      if (phoneOn) {
        phoneFaceLight.intensity = 1.95;
        phoneFaceLight.position.set(0.32, 1.24, 2.18);
        if (phoneProp && nar?.visible) {
          // Glowing smartphone cleanly held between raised chest-level hands (100% below face AND 100% clear ABOVE subtitles!)
          phoneProp.visible = true;
          phoneProp.scale.set(0.80, 0.80, 0.80);
          phoneProp.position.set(0.45, 0.98, 2.30);
          phoneProp.rotation.set(-0.24, -0.32, 0.02);
        }
      }
      if (chatOverlayEl && t >= 111.20) {
        chatOverlayEl.style.display = 'block';
        const stEl = document.getElementById('ep06-chat-status');
        if (stEl) stEl.style.opacity = t >= 117.56 ? '1' : '0';
      }
    }

    // ---- S08: Doorknob Turning & Half-Open Empty Hallway (+54 deg!) ----
    if (sKey === 'S08') {
      // D12 FIX: Smooth knob turn (121.8-124.6s) + full 0->54deg swing (125.2-126.95s) so S08b & S08d clearly reveal empty amber hallway!
      knobDeg = smoothstep(121.80, 124.60, t) * 45.0;
      doorDeg = smoothstep(125.20, 126.95, t) * 54.0;
      if (nar?.visible) {
        nar.position.set(0.56, 0.22, 2.56);
        nar.rotation.y = -0.32;
      }
    }

    // ---- S09: Phone Floor Beam + 5 Realistic Dark Glossy Wet Barefoot Prints ----
    if (sKey === 'S09') {
      doorDeg = 54.0;
      if (nar?.visible) {
        const recoil = smoothstep(144.00, 154.00, t);
        nar.position.set(0.58 + recoil * 0.10, 0.22, 2.54 + recoil * 0.14);
        nar.rotation.y = -0.35;
      }
      const spotOn = smoothstep(138.30, 139.00, t);
      phoneFloorSpot.intensity = spotOn * 3.6;
      phoneFloorPoolMat.opacity = spotOn * 0.62;
      if (phoneProp && nar?.visible && spotOn > 0.1) {
        // D15 FIX: Visible bright glowing smartphone held cleanly in Narrator's extended right hand pointing toward floor!
        phoneProp.visible = true;
        phoneProp.scale.set(0.84, 0.84, 0.84);
        phoneProp.position.set(0.36, 0.88, 2.26);
        phoneProp.rotation.set(0.58, -0.45, 0.12);
      }

      // D5 FIX: Exact timestamps matching VO ("dalawang basang bakas" -> 2 prints in S09b, 3 in S09c, all 5 in S09d!)
      const stepTimes = [143.00, 143.60, 148.20, 150.00, 152.30];
      for (let i = 0; i < wetFootprints.length; i++) {
        wetFootprints[i].material.opacity = smoothstep(stepTimes[i], stepTimes[i] + 0.14, t) * 0.96;
      }
    }

    // ---- S10: Yank Blanket + Deep Sinking Mattress + Delicate Cold Breath + Final Whisper ----
    if (sKey === 'S10') {
      doorDeg = 54.0;
      yank01 = smoothstep(157.10, 158.00, t);
      // D2 FIX: Complete full -0.185m sink by 164.10s so S10b midpoint (164.40s) and action strip show unmistakable concave depression!
      sink01 = smoothstep(162.60, 164.10, t);
      if (nar?.visible) {
        const microShake = (t >= 159.50 && t < 167.50) ? Math.sin(t * 42.0) * 0.005 : 0;
        nar.position.set(0.54 + microShake, 0.18, 2.58);
        nar.rotation.y = -0.32;
      }
      // D14 FIX: Delicate wispy horizontal cold-breath plumes emerging cleanly behind Narrator's ear (NEVER a white blob on forehead!)
      if (t >= 169.86) {
        coldBreathGrp.visible = true;
        const fade = smoothstep(169.86, 171.20, t);
        for (const cb of coldBreathSprites) {
          const cycle = ((t - 169.86) * 0.48 + cb.phase) % 1.0;
          cb.sp.position.set(
            0.90 - cycle * 0.30,
            1.02 + Math.sin(cycle * Math.PI) * 0.03 + (cb.phase - 0.33) * 0.06,
            2.62 - cycle * 0.10,
          );
          const sc = 0.22 + cycle * 0.14;
          cb.sp.scale.set(sc * 1.55, sc * 0.44, 1);
          cb.sp.material.opacity = fade * Math.sin(cycle * Math.PI) * 0.35;
        }
      }
      if (blackoutOverlayEl && t >= 181.54) {
        blackoutOverlayEl.style.display = 'block';
      }
    }

    doorPivot.rotation.y = THREE.MathUtils.degToRad(doorDeg);
    knobPivot.rotation.z = -THREE.MathUtils.degToRad(knobDeg);
    const closedVis = doorDeg < 4.0;
    underDoorSpill.visible = closedVis;
    doorCrackLine.visible = closedVis;
    if (!closedVis) {
      shadowMat.opacity = 0;
      if (doorCrackBlockerMat) doorCrackBlockerMat.opacity = 0;
    }

    bed.userData.setMattressSink(sink01);
    bed.userData.setBlanketYank(yank01);

    smellGrp.visible = smellOp > 0.01;
    if (smellGrp.visible) {
      for (const w of smellWisps) {
        w.sp.position.x = w.bx + Math.sin(t * 0.45 + w.phase) * 0.26;
        w.sp.position.y = w.by + Math.cos(t * 0.35 + w.phase) * 0.14;
        w.sp.material.opacity = smellOp;
      }
    }
  },
});
