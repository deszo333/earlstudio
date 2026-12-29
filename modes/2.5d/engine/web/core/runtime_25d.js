/**
 * Earl Studio (2.5D Mode) — Shared Engine v5 Episode Runtime Harness (`runtime_25d.js`)
 *
 * Eliminates ~250 lines of copy-pasted Engine v5 plumbing across episodes so EVERY new story
 * (EP04+) automatically inherits all 21 hard forensic QA gates, motivated dark-room lighting,
 * inverse-square actor emitter shading, world-vector deictic IK (`pointTarget` -> `pointingChecks`),
 * persistent scene-state ledger auditing, punctuation-safe `earl_bold_gold_pop` captions,
 * sanitized theatrical end cards, 14.7% top badge telemetry, diegetic date safe-zone projection,
 * and `sampleActorHeadRimContrast()` with zero copy-paste!
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { buildLocked25DPerson, computeWalkState } from './cutout_people_locked.js';
import { createSpatialGuard25D } from './spatial_guard_25d.js';
import {
  applyCameraMotion,
  checkHeadClearance,
  projectObjectScreenRect,
} from './camera_25d.js';
import {
  applyE3LightingPreset,
  computeCanvasLuminanceStats,
} from './env_25d_helpers.js';
import {
  sampleActorHeadRimContrast,
  updateActorMotivatedShading,
} from './lighting_engine_25d.js';
import {
  applyCleanEndCard,
  renderSafeCaptionChunk,
} from './captions_25d.js';

const W = 1080;
const H = 1920;

const lerp = (a, b, u) => a + (b - a) * u;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (u) => u * u * (3 - 2 * u);

export function isVisibleInTree(obj) {
  let cur = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

/**
 * Bootstrap a complete Engine v5 2.5D episode runtime on `stage_25d.html` (or legacy HTML shell).
 *
 * @param {object} config
 * @param {string} [config.title] - Document title
 * @param {string} [config.partPillHtml] - Inner HTML for `#part-pill` (e.g. `<span>PART 1</span> · Title`)
 * @param {(guard: ReturnType<typeof createSpatialGuard25D>) => Record<string, THREE.Object3D>} config.buildSets
 * @param {Record<string, object>} config.castSpecs - Map of actorId -> `H1_p1p4_bold` preset config
 * @param {Record<string, string>} [config.setLightPresets] - Map of setId -> `SKY_PRESETS` key
 * @param {object|null} [config.sceneLedger] - Optional `createSceneStateLedger(...)` instance
 * @param {Iterable<string>} [config.dangerWords] - Lowercase words highlighted red in active captions
 * @param {object} [config.endCard] - `{ kicker, quote, credit }` rendered via `applyCleanEndCard()`
 * @param {number} [config.exposure=1.12]
 * @param {number} [config.maxYawDeg=28]
 * @param {number} [config.minDarkTint=0.42]
 * @param {Function} [config.getActiveEmitters] - `(ctx) => Array<EmitterSpec>`
 * @param {Function} [config.onFrameBeforeActors] - `(ctx) => void` (interactive set props before actor loop)
 * @param {Function} [config.getActorPoseOverride] - `(aId, cfg, ctx) => string|null`
 * @param {Function} [config.onFrameAfterActors] - `(ctx) => void` (hand-attached props, window clips, doorway exits)
 * @param {Function} [config.getTrackedProps] - `(sets) => Record<string, THREE.Object3D>` for `sceneLedger.auditFrameState`
 */
export function createEpisodeRuntime25D(config = {}) {
  const {
    title = 'Earl Studio — 2.5D Stage',
    partPillHtml = '',
    buildSets,
    castSpecs = {},
    setLightPresets = {},
    sceneLedger = null,
    dangerWords = [],
    endCard = null,
    exposure = 1.12,
    maxYawDeg = 28,
    minDarkTint = 0.42,
    getActiveEmitters = null,
    onFrameBeforeActors = null,
    getActorPoseOverride = null,
    onFrameAfterActors = null,
    getTrackedProps = null,
  } = config;

  if (title) document.title = title;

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
  renderer.toneMappingExposure = exposure;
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
  keyLight.shadow.mapSize.set(1024, 1024);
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
  const grainCtx = grainCanvas ? grainCanvas.getContext('2d') : null;

  if (partPillEl && partPillHtml) {
    partPillEl.innerHTML = partPillHtml;
  }

  const GRAIN_FRAMES = [];
  if (grainCanvas && grainCtx) {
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
  }

  const spatialGuard = createSpatialGuard25D();
  const sets = typeof buildSets === 'function' ? buildSets(spatialGuard) : {};
  for (const s of Object.values(sets)) {
    s.visible = false;
    scene.add(s);
  }

  const actors = {};
  for (const [k, spec] of Object.entries(castSpecs)) {
    const a = buildLocked25DPerson(spec);
    a.name = k;
    a.visible = false;
    scene.add(a);
    actors[k] = a;
  }

  const dangerSet = new Set(Array.from(dangerWords || [], (w) => String(w).toLowerCase()));

  let epData = null;
  let tmData = null;
  let shotWindows = [];
  let allWords = [];
  let lastPoseState = {};
  let lastCaptionAudit = { text: '', hasMergedSentence: false, rect: null };
  let lastEndCardAudit = { text: '', hasInternalCode: false };
  let lastLightingState = null;
  let lastPointingChecks = [];

  window.__setCaptionsHidden = (hidden) => {
    captionsHiddenOverride = Boolean(hidden);
  };

  window.loadEpisodeData = async (epUrl, tmUrl) => {
    const [epRes, tmRes] = await Promise.all([fetch(epUrl), fetch(tmUrl)]);
    epData = await epRes.json();
    tmData = await tmRes.json();
    const lineMap = {};
    allWords = [];
    for (const ln of (tmData.lines || [])) {
      lineMap[ln.id] = ln;
      for (const w of (ln.words || [])) {
        // Preserve line_id so buildSafeCaptionChunks enforces hard line & sentence breaks (D16!)
        allWords.push({ ...w, line_id: ln.id });
      }
    }
    shotWindows = (epData.shots || []).map((sh) => {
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

    const frameCtx = {
      t, win, sh, dur, shotElapsedSec, rawU, u,
      scene, camera, sets, activeSet, actors, spatialGuard, sceneLedger,
      lerp, clamp01, smooth,
    };

    // 1. Collect motivated emitters + apply E3 preset with AUTOMATIC dark-room fill-cap enforcement!
    const activeEmitters = typeof getActiveEmitters === 'function' ? (getActiveEmitters(frameCtx) || []) : [];
    const presetName = sh.lightingPreset || setLightPresets[sh.set] || 'warm_interior';
    lastLightingState = applyE3LightingPreset(scene, hemi, keyLight, presetName, {
      halationEl,
      gradeEl,
      moodShift: sh.moodShift || 0,
      darkRoom: Boolean(sh.darkRoom),
      ambientCap: sh.ambientCap ?? 0.10,
      emitters: activeEmitters,
    });

    // 2. Episode-specific interactive set choreography (doors, hatches, ladders, macro sheets)
    if (typeof onFrameBeforeActors === 'function') {
      onFrameBeforeActors(frameCtx);
    }
    if (activeSet?.userData?.updateAmbient) {
      activeSet.userData.updateAmbient(t, rawU);
    }

    // 3. Camera Motion (Max Yaw <= 28deg + <=0.35s Impact Punch)
    applyCameraMotion(camera, sh, rawU, u, t, { maxYawDeg });

    // 4. Actors Placement, 3/4 Directional Walks, Deictic World-Vector IK & Motivated Shading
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

      const overriddenPose = typeof getActorPoseOverride === 'function' ? getActorPoseOverride(aId, cfg, frameCtx) : null;
      const poseName = overriddenPose || cfg.pose || 'idle';
      const isMoving = Math.hypot(pt[0] - pf[0], pt[2] - pf[2]) > 0.15;
      if (isMoving) movingActorIds.push(aId);
      const walkState = (poseName === 'walk' || poseName === 'WALK_3Q' || poseName === 'DOOR_OPEN_STEP' || poseName === 'run' || poseName === 'walk_carry' || poseName === 'walk_sneak')
        ? computeWalkState(pf, pt, rawU, dur, { isRun: poseName === 'run', flipX: cfg.flipX, t })
        : null;
      const effectiveFlipX = walkState ? walkState.flipX : Boolean(cfg.flipX);
      a.scale.set(effectiveFlipX ? -sc : sc, sc, sc);
      a.updateMatrixWorld(true);

      // Motivated lighting tint (couples dark-room actors cleanly to active scene emitters — D15!)
      if (sh.darkRoom) {
        updateActorMotivatedShading(a, {
          darkRoom: true,
          emitters: activeEmitters,
          minDarkTint,
          maxTint: 0.96,
        });
      } else if (cfg.shade !== undefined) {
        const s = cfg.shade;
        a.userData.card?.material?.color.setRGB(s, s, s * (s < 0.85 ? 1.05 : 1.0));
      } else {
        a.userData.setLightTint(0xffffff);
      }

      const expr = (cfg.exprTo && rawU > 0.50) ? cfg.exprTo : (cfg.expr || 'worried');
      const blinkCycle = (t * 0.9 + aId.length * 0.75) % 3.5;
      const blink = (blinkCycle > 3.35 && expr !== 'shocked' && expr !== 'scared') ? 0.92 : 0;
      const speakerNorm = String(sh.speaker_id || '').trim().toUpperCase();
      const actorCanSpeak = !speakerNorm || (speakerNorm !== 'NARRATOR_VO' && speakerNorm === String(aId).toUpperCase());
      const talk = (actorCanSpeak && cfg.talk) ? (0.28 + 0.48 * Math.abs(Math.sin(t * 13.5))) : 0;
      const lookX = cfg.lookX ?? Math.sin(t * 1.15 + aId.length) * 0.28;
      const lookY = cfg.lookY ?? 0;

      // World-Vector Deictic Target IK (D11 / D24 guard!)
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
        orientation: cfg.orientation || (poseName === 'WALK_3Q' ? 'THREE_QUARTER' : 'FRONT'),
        handL: cfg.handL,
        handR: cfg.handR,
        talk,
        talking: actorCanSpeak ? Boolean(cfg.talking) : false,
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

    // 5. Post-actor hooks (hand-attached props, window clips, doorway exits)
    if (typeof onFrameAfterActors === 'function') {
      onFrameAfterActors(frameCtx);
    }

    // 5b. HARD Studio v7 Speaker Lip-Sync Guard: NEVER allow character mouth motion on NARRATOR_VO!
    if (sh.speaker_id) {
      const spk = String(sh.speaker_id).trim().toUpperCase();
      for (const [aId, a] of Object.entries(actors)) {
        if (!a || !a.visible) continue;
        if (spk === 'NARRATOR_VO' || spk !== String(aId).toUpperCase()) {
          if (a.userData?.lastPoseState?.talking) {
            a.userData.patchPoseState?.({ talking: false, talk: 0 });
          }
        }
      }
    }

    // 6. Safe-Zone Title Badge, Sanitized End Card & Sentence-Safe Captions (D01, D16, D28!)
    if (partPillEl) {
      const partPillOpacity = sh.partPill ? smooth(clamp01(1 - Math.max(0, rawU - 0.72) / 0.28)) : 0;
      partPillEl.style.opacity = String(partPillOpacity);
    }

    if (finalCardEl) {
      if (sh.cutToBlackAtU !== undefined && rawU >= sh.cutToBlackAtU) {
        finalCardEl.innerHTML = '';
        finalCardEl.style.background = '#000';
        finalCardEl.style.opacity = '1';
        lastEndCardAudit = { leakedTokens: [], hasText: false, cutToBlack: true };
      } else if (sh.finalCard && endCard) {
        const cardOp = smooth(clamp01(rawU / 0.42));
        const ec = typeof endCard === 'function' ? endCard(frameCtx) : endCard;
        lastEndCardAudit = applyCleanEndCard(finalCardEl, { ...ec, opacity: cardOp });
      } else {
        lastEndCardAudit = applyCleanEndCard(finalCardEl, { kicker: '', quote: '', credit: '', opacity: 0 });
      }
    }

    lastCaptionAudit = renderSafeCaptionChunk(capWrap, allWords, t, {
      dangerWords: dangerSet,
      suppress: Boolean(sh.finalCard && endCard) || Boolean(sh.cutToBlackAtU !== undefined && rawU >= sh.cutToBlackAtU) || captionsHiddenOverride,
      maxWords: 2,
      maxChars: 14,
    });

    if (grainCtx && GRAIN_FRAMES.length) {
      grainCtx.putImageData(GRAIN_FRAMES[Math.floor(t * 24) % GRAIN_FRAMES.length], 0, 0);
    }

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
          // Project any visible diegetic date/label box on macro/illustration sheets into 9:16 screen coords!
          if (dbn && (sh.requiredIllustrationPerspective || sh.checkDiegeticText)) {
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

    let sceneStateAudit = null;
    if (sceneLedger) {
      const trackedProps = typeof getTrackedProps === 'function' ? (getTrackedProps(sets) || {}) : {};
      sceneStateAudit = sceneLedger.auditFrameState(t, sh.set, trackedProps);
    }

    let topBadgeTopPct = null;
    if (partPillEl && parseFloat(partPillEl.style.opacity || '0') > 0.05) {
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

  // Engine v6 (M2): Unique-ID Color-Mask Occlusion & FX-Bleed Render Hook (antialias: false, NoToneMapping, linear!)
  let _idRenderer = null;
  function _getIdRenderer() {
    if (_idRenderer) return _idRenderer;
    const offC = document.createElement('canvas');
    offC.width = Math.round(W * renderScale);
    offC.height = Math.round(H * renderScale);
    _idRenderer = new THREE.WebGLRenderer({ canvas: offC, antialias: false, preserveDrawingBuffer: true });
    _idRenderer.setPixelRatio(1);
    _idRenderer.setSize(offC.width, offC.height, false);
    _idRenderer.toneMapping = THREE.NoToneMapping;
    _idRenderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    _idRenderer.shadowMap.enabled = false;
    return _idRenderer;
  }

  function _encodeIdRgb(idx) {
    // Deterministic high-separation unique RGB IDs (never pure black 0,0,0 and never magenta 255,0,255!)
    const r = ((idx * 53 + 23) % 230) + 10;
    const g = ((idx * 97 + 41) % 230) + 10;
    const b = ((idx * 149 + 67) % 230) + 10;
    return [r, g, b];
  }

  window.__qaRenderMaskPass = (t, actorId, mode = 'actor_solo') => {
    window.setFrame(t, true);
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);

    const targetActor = actorId ? actors[actorId] : null;
    if (mode !== 'scene_id' && (!targetActor || !targetActor.visible)) {
      return { ok: false, reason: `actor '${actorId}' not visible at t=${t}` };
    }

    if (mode === 'no_fx' || mode === 'with_fx') {
      const savedVis = [];
      if (mode === 'no_fx') {
        scene.traverse((obj) => {
          const isFx = Boolean(obj.userData?.isFxLayer || obj.isPoints || obj.isSprite || /dust|mote|fog|smoke|haze|puff/i.test(obj.name || ''));
          if (isFx && obj.visible) {
            savedVis.push(obj);
            obj.visible = false;
          }
        });
      }
      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL('image/png');
      for (const obj of savedVis) obj.visible = true;
      return { ok: true, mode, actorId, dataUrl };
    }

    const idRen = _getIdRenderer();
    const idW = Math.round(W * renderScale);
    const idH = Math.round(H * renderScale);
    if (idRen.domElement.width !== idW || idRen.domElement.height !== idH) {
      idRen.setSize(idW, idH, false);
    }

    const savedBg = scene.background;
    const savedMats = [];
    const savedVis = [];
    const idToName = {};
    let nextIdx = 1;

    scene.background = new THREE.Color(0x000000);
    const actorCard = targetActor?.userData?.card || null;

    scene.traverse((obj) => {
      if (obj === scene || obj === camera) return;
      if (obj.isLight) return;
      const isFx = Boolean(obj.userData?.isFxLayer || obj.isPoints || obj.isSprite || /dust|mote|fog|smoke|haze|puff|contact_ao|light_pool/i.test(obj.name || ''));
      if (isFx && obj.visible) {
        savedVis.push([obj, true]);
        obj.visible = false;
        return;
      }
      if (!obj.isMesh) return;
      if (obj === actorCard) {
        savedMats.push([obj, obj.material]);
        obj.material = new THREE.MeshBasicMaterial({
          color: 0xff00ff,
          map: obj.material?.map || null,
          alphaTest: 0.45,
          transparent: false,
          side: THREE.DoubleSide,
        });
        // Preserve pure magenta by using alphaMap instead of tinted map!
        obj.material.map = null;
        obj.material.alphaMap = savedMats[savedMats.length - 1][1]?.map || null;
        return;
      }
      if (mode === 'actor_solo') {
        if (obj.visible) {
          savedVis.push([obj, true]);
          obj.visible = false;
        }
        return;
      }
      // mode === 'scene_id': assign every visible opaque solid/prop a unique flat RGB ID color
      if (isVisibleInTree(obj)) {
        const origMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        // Skip transparent glass panes (windows/storefront doors) so actors visible through glass aren't flagged as occluded!
        if (origMat?.transparent && origMat.opacity < 0.45 && !(origMat.alphaTest > 0)) {
          savedVis.push([obj, true]);
          obj.visible = false;
          return;
        }
        const [r, g, b] = _encodeIdRgb(nextIdx++);
        const key = `${r},${g},${b}`;
        const chain = [];
        for (let p = obj; p && p !== scene; p = p.parent) {
          if (p.name) chain.push(p.name);
        }
        const label = chain.length ? chain.join('/') : `mesh_${nextIdx}`;
        idToName[key] = label;
        savedMats.push([obj, obj.material]);
        const idMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(r / 255, g / 255, b / 255),
          depthWrite: true,
          side: origMat?.side ?? THREE.FrontSide,
        });
        if (origMat?.alphaTest && origMat.alphaTest > 0 && origMat.map) {
          idMat.alphaTest = origMat.alphaTest;
          idMat.alphaMap = origMat.map;
        }
        obj.material = idMat;
      }
    });

    idRen.render(scene, camera);
    const dataUrl = idRen.domElement.toDataURL('image/png');

    // Restore scene cleanly
    for (const [obj, mat] of savedMats) {
      if (obj.material && obj.material !== mat) obj.material.dispose?.();
      obj.material = mat;
    }
    for (const [obj, v] of savedVis) obj.visible = v;
    scene.background = savedBg;

    return { ok: true, mode, actorId, idToName, dataUrl };
  };

  window.__qaSampleMotionFrames = (times = []) => {
    const out = [];
    for (const ts of times) {
      window.setFrame(ts, true);
      const win = shotWindows.find((w, idx) => ts >= w.start && (ts < w.end || idx === shotWindows.length - 1)) || shotWindows[0];
      const frameActors = {};
      for (const [aid, a] of Object.entries(actors)) {
        if (!a.visible) continue;
        frameActors[aid] = {
          pos: [Number(a.position.x.toFixed(4)), Number(a.position.y.toFixed(4)), Number(a.position.z.toFixed(4))],
          pose: a.userData.lastPose || 'idle',
          supports: a.userData.lastAnchors?.supports || [],
        };
      }
      out.push({ t: Number(ts.toFixed(4)), shotId: win?.sh?.id || '', actors: frameActors });
    }
    return out;
  };

  // Passive bridge for interactive Inspector Mode (`inspector_25d.html` — 100% inert in headless renders!)
  window.__earlInspectorBridge = {
    title,
    renderer,
    scene,
    camera,
    hemi,
    keyLight,
    spatialGuard,
    sets,
    actors,
    getShotWindows: () => shotWindows,
    getDuration: () => (shotWindows.length ? shotWindows[shotWindows.length - 1].end : 60),
    setFrame: (t, skipRender = false) => window.setFrame(t, skipRender),
    renderOnly: () => renderer.render(scene, camera),
    inspectAt: (t) => (typeof window.__qaInspectScene === 'function' ? window.__qaInspectScene(t) : null),
    setDebugOverlayVisible: (v) => spatialGuard.setDebugOverlayVisible(scene, Boolean(v)),
    getTeleports: () => config.inspectorTeleports || [
      { id: 'cafe', label: 'Cafe', pos: [0.35, 1.62, -0.8], yaw: 0 },
      { id: 'street', label: 'Street', pos: [1.45, 1.62, 5.2], yaw: 0 },
      { id: 'tapsilog', label: 'Tapsilogan', pos: [0.0, 1.62, 7.6], yaw: Math.PI },
    ],
    setManualDoorOpen: (isOpen) => {
      if (typeof config.onInspectorDoorToggle === 'function') {
        return config.onInspectorDoorToggle(Boolean(isOpen));
      }
      return isOpen ? 82 : 0;
    },
    getDoorAngle: () => (typeof config.getInspectorDoorAngle === 'function' ? config.getInspectorDoorAngle() : 0),
    setHighlightsEnabled: (on) => {
      if (typeof config.onInspectorHighlightsToggle === 'function') {
        config.onInspectorHighlightsToggle(Boolean(on));
      }
    },
  };

  return {
    renderer,
    scene,
    camera,
    hemi,
    keyLight,
    spatialGuard,
    sets,
    actors,
    sceneLedger,
  };
}
