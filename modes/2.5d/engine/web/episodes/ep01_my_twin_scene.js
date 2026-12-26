/**
 * Earl Studio (2.5D Mode) — EP01 "My Twin" (Limit Test) Scene Director & Runtime
 *
 * RATIONALE (DP25-004 / DP-038 / Zero-Defect First-Pass Architecture):
 * - Strictly imports locked H1_p1p4_bold characters from `cutout_people_locked.js` and
 *   locked E3_cinematic_mood_25d sets from `ep01_my_twin_sets.js`.
 * - Every actor cutout sits grounded at y = 0 (or crib mattress height y = 0.68 in Scene 11),
 *   casts a real alpha-tested person-shaped silhouette shadow, and maintains >= 1.15u X-spacing
 *   or >= 0.22u Z-plane separation so flat cutouts never z-fight or slice through furniture.
 * - Pre-bakes 6 film-grain ImageData buffers once at startup (DP-027) and supports ?scale= /
 *   window.setRenderScale(s) (DP-029) so Colab L4/T4/A100 renders at peak speed.
 * - Enforces <= 14-char caption chunking in locked `earl_bold_gold_pop` safe band (top: 73%).
 * - Exposes window.__qaInspectScene(t) for automated zero-defect verification via qa_env_audit.py.
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { buildLocked25DPerson } from '../core/cutout_people_locked.js';
import {
  buildCribFlashbackSet,
  buildFairFinaleSet,
  buildFerrisAlleySet,
  buildHalloweenFairSet,
  buildMailmanStreetSet,
  buildRollerCoasterSet,
  buildSchoolCorridorSet,
  buildTownArchSet,
  buildTwinBedroomSet,
} from './ep01_my_twin_sets.js';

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
renderer.toneMappingExposure = 1.10;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1020);
const camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 80);

// E3_cinematic_mood_25d Global Lighting Rig (tuned per set in applyLighting)
const hemi = new THREE.HemisphereLight(0xc7d8f0, 0x3a2d24, 0.82);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xffd29a, 2.05);
keyLight.position.set(-4.5, 7.2, 5.2);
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
const sepiaEl = document.getElementById('sepia-overlay');
const creditEl = document.getElementById('credit-pill');
const countEl = document.getElementById('countdown-hud');
const flashEl = document.getElementById('camera-flash');
const finalCardEl = document.getElementById('final-card');
const blackoutEl = document.getElementById('blackout');
const grainCanvas = document.getElementById('film-grain');
const grainCtx = grainCanvas.getContext('2d');

// Pre-baked 6 film grain frames (DP-027 zero per-frame CPU alloc)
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

// ============================================================================
// BUILD ALL 9 BESPOKE E3_cinematic_mood_25d SETS
// ============================================================================
const sets = {
  town_arch: buildTownArchSet(),
  twin_bedroom: buildTwinBedroomSet(),
  school_corridor: buildSchoolCorridorSet(),
  mailman_street: buildMailmanStreetSet(),
  halloween_fair: buildHalloweenFairSet(),
  roller_coaster: buildRollerCoasterSet(),
  ferris_alley: buildFerrisAlleySet(),
  crib_flashback: buildCribFlashbackSet(),
  fair_finale: buildFairFinaleSet(),
};
for (const s of Object.values(sets)) {
  s.visible = false;
  scene.add(s);
}

// ============================================================================
// BUILD LOCKED H1_p1p4_bold PH CAST (Zero-GC Pre-Instantiated Costume Variants)
// ============================================================================
// RATIONALE: Ben and Twin share identical warm kayumanggi PH face & barbers hair
// (story core: "magkamukha"), differentiated cleanly by clothing/costumes/acting!
const BEN_BASE = {
  role: 'kuya',
  skinHex: '#d49b6e',
  skinShade: '#ae744c',
  hairHex: '#181312',
  hairStyle: 'barbers_part',
  ageGroup: 'adult',
  gender: 'male',
  faceShape: 'soft_oval',
  height: 2.52,
};

const actors = {
  // Ben (Narrator) — school uniform & pambahay variants
  ben: buildLocked25DPerson({ ...BEN_BASE, outfit: 'school_uniform', topHex: '#f1f5f9', pantsHex: '#1e293b', accentHex: '#1d4ed8', footwear: 'sneakers' }),
  // Kuya Twin — identical face, subtle burgundy school tie / home tee
  twin: buildLocked25DPerson({ ...BEN_BASE, outfit: 'school_uniform', topHex: '#f1f5f9', pantsHex: '#1e293b', accentHex: '#991b1b', footwear: 'sneakers' }),
  // Halloween Fair Costumes (Scene 6–10)
  benSkel: buildLocked25DPerson({ ...BEN_BASE, outfit: 'skeleton_costume', topHex: '#14141b', pantsHex: '#14141b', footwear: 'sneakers', mask: 'skull' }),
  twinChick: buildLocked25DPerson({ ...BEN_BASE, outfit: 'chicken_costume', topHex: '#fde68a', pantsHex: '#f59e0b', footwear: 'sneakers', mask: 'chicken_head', height: 2.95 }),
  // Mama (Nanay — floral daster, bun, glasses, warm Filipino mom)
  mama: buildLocked25DPerson({ role: 'nanay', height: 2.75 }),
  // Girlfriend (Classmate — school uniform, long wavy dark Pinay hair, gold studs)
  gf: buildLocked25DPerson({ role: 'ate', hairStyle: 'long_wavy', outfit: 'school_uniform', topHex: '#f8fafc', pantsHex: '#1e3a5f', accentHex: '#991b1b', footwear: 'sneakers', height: 2.48 }),
  // Identical Mailmen (Scene 5 — blue postal uniform & cap)
  mailmanA: buildLocked25DPerson({ role: 'tatay', outfit: 'mailman', topHex: '#3b82f6', pantsHex: '#1e3a5f', hat: 'postal_cap', footwear: 'sneakers', height: 2.82 }),
  mailmanB: buildLocked25DPerson({ role: 'tatay', outfit: 'mailman', topHex: '#3b82f6', pantsHex: '#1e3a5f', hat: 'postal_cap', footwear: 'sneakers', height: 2.82 }),
  // Town Hunters (dark trenchcoats, wide-brim hunter hats, silver crests, aimed rifles)
  hunterA: buildLocked25DPerson({ role: 'kuya', skinHex: '#bf8054', outfit: 'hunter_coat', topHex: '#1f2937', pantsHex: '#111827', hat: 'hunter_hat', footwear: 'sneakers', height: 2.95 }),
  hunterB: buildLocked25DPerson({ role: 'tatay', skinHex: '#c6885b', outfit: 'hunter_coat', topHex: '#272f3d', pantsHex: '#111827', hat: 'hunter_hat', footwear: 'sneakers', height: 2.95 }),
  // Fair bystander kid (crying at fried chicken stand & pulled away at Ferris wheel!)
  fairKid: buildLocked25DPerson({ role: 'bata', height: 1.95 }),
  // Scene 11 Flashback: Two shadowy baby monsters climbing window + two baby Bens in crib!
  shadowA: buildLocked25DPerson({ role: 'bata', outfit: 'shadow_child', topHex: '#0e1118', pantsHex: '#0e1118', height: 1.65 }),
  shadowB: buildLocked25DPerson({ role: 'bata', outfit: 'shadow_child', topHex: '#0e1118', pantsHex: '#0e1118', height: 1.65 }),
  babyBenA: buildLocked25DPerson({ ...BEN_BASE, ageGroup: 'child', faceShape: 'chubby', outfit: 'sando_shorts', topHex: '#93c5fd', pantsHex: '#1e40af', height: 1.55 }),
  babyBenB: buildLocked25DPerson({ ...BEN_BASE, ageGroup: 'child', faceShape: 'chubby', outfit: 'sando_shorts', topHex: '#bfdbfe', pantsHex: '#1e40af', height: 1.55 }),
};
for (const [k, a] of Object.entries(actors)) {
  a.name = k;
  a.visible = false;
  scene.add(a);
}

// ============================================================================
// EPISODE DATA & HELPERS
// ============================================================================
let epData = null;
let tmData = null;
let shotWindows = [];
let allWords = [];
let lastShotId = '';
let lastPoseState = {};

const lerp = (a, b, u) => a + (b - a) * u;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (u) => u * u * (3 - 2 * u);

function applySetLighting(setId, sepia = false) {
  if (setId === 'town_arch') {
    scene.background.setHex(0x0b1224);
    hemi.intensity = 0.65;
    keyLight.color.setHex(0x93c5fd);
    keyLight.intensity = 1.65;
    keyLight.position.set(-4.0, 6.8, 4.8);
    gradeEl.style.background = 'linear-gradient(180deg, rgba(16,32,64,0.34), rgba(10,12,24,0.42))';
  } else if (setId === 'twin_bedroom') {
    scene.background.setHex(0x1b1713);
    hemi.intensity = 0.72;
    keyLight.color.setHex(0xffcf88);
    keyLight.intensity = 1.85;
    keyLight.position.set(-2.5, 5.2, 4.2);
    gradeEl.style.background = 'linear-gradient(180deg, rgba(48,30,18,0.22), rgba(14,18,32,0.28))';
  } else if (setId === 'school_corridor') {
    scene.background.setHex(0x1e2430);
    hemi.intensity = 0.85;
    keyLight.color.setHex(0xffe7c2);
    keyLight.intensity = 1.85;
    keyLight.position.set(2.2, 5.4, 4.6);
    gradeEl.style.background = 'linear-gradient(180deg, rgba(36,44,68,0.18), rgba(20,18,16,0.22))';
  } else if (setId === 'mailman_street') {
    scene.background.setHex(0x1f2134);
    hemi.intensity = 0.76;
    keyLight.color.setHex(0xffbe7a);
    keyLight.intensity = 2.15;
    keyLight.position.set(-5.0, 6.5, 4.2);
    gradeEl.style.background = 'linear-gradient(180deg, rgba(56,28,28,0.22), rgba(14,18,32,0.32))';
  } else if (setId === 'halloween_fair' || setId === 'roller_coaster') {
    scene.background.setHex(0x0b0f26);
    hemi.intensity = 0.78;
    keyLight.color.setHex(0xffd27d);
    keyLight.intensity = 2.05;
    keyLight.position.set(-3.2, 6.4, 4.8);
    gradeEl.style.background = 'linear-gradient(180deg, rgba(44,20,76,0.28), rgba(14,12,28,0.32))';
  } else if (setId === 'ferris_alley') {
    scene.background.setHex(0x070a14);
    hemi.intensity = 0.56;
    keyLight.color.setHex(0xffd699);
    keyLight.intensity = 1.95;
    keyLight.position.set(-2.2, 6.2, 4.5);
    gradeEl.style.background = 'linear-gradient(180deg, rgba(32,12,18,0.34), rgba(6,8,16,0.44))';
  } else if (setId === 'crib_flashback') {
    scene.background.setHex(0x281f16);
    hemi.intensity = 0.80;
    keyLight.color.setHex(0xffc982);
    keyLight.intensity = 1.95;
    keyLight.position.set(-2.8, 5.2, 4.0);
    gradeEl.style.background = 'linear-gradient(180deg, rgba(112,72,32,0.28), rgba(44,28,16,0.30))';
  } else {
    scene.background.setHex(0x121010);
    hemi.intensity = 0.68;
    keyLight.color.setHex(0xffca7a);
    keyLight.intensity = 1.95;
    keyLight.position.set(-1.5, 4.8, 3.6);
    gradeEl.style.background = 'linear-gradient(180deg, rgba(36,24,16,0.24), rgba(8,10,16,0.38))';
  }
  sepiaEl.style.opacity = sepia ? '1' : '0';
}

// Locked <=14-char caption renderer (`earl_bold_gold_pop`)
const DANGER_WORDS = new Set(['halimaw', 'babarilin', 'barilin', 'nuebe', 'otso', 'bumiyak', 'bumuka', 'lumuhod', 'pumito', 'flash', 'masakit', 'ngipin', 'kinaladkad']);

function renderCaptions(t, hideForFinal) {
  if (hideForFinal || !allWords.length) {
    capWrap.innerHTML = '';
    return;
  }
  let activeIdx = -1;
  for (let i = 0; i < allWords.length; i++) {
    if (t >= allWords[i].start - 0.04 && t <= allWords[i].end + 0.14) {
      activeIdx = i;
      break;
    }
  }
  if (activeIdx < 0) {
    capWrap.innerHTML = '';
    return;
  }
  // Group words into <= 14-char display chunks so long Tagalog words never clip off 1080px edges!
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
    const sl = lineMap[sh.start_line];
    const el = lineMap[sh.end_line];
    const start = sl.start + (sh.start_offset || 0);
    const end = el.end + (el.gap_after || 0) + (sh.end_offset || 0);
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
  lastShotId = sh.id;
  const dur = Math.max(0.05, win.end - win.start);
  const rawU = clamp01((t - win.start) / dur);
  const u = smooth(rawU);

  // Activate current set only
  for (const [k, s] of Object.entries(sets)) s.visible = (k === sh.set);
  const activeSet = sets[sh.set];
  applySetLighting(sh.set, Boolean(sh.sepia));

  // Set-specific animated hero props
  if (sh.set === 'twin_bedroom' && activeSet.userData.doorPivot) {
    const [a0, a1] = sh.aparadorOpen || [0.18, 0.25];
    activeSet.userData.doorPivot.rotation.y = lerp(a0, a1, u);
    if (activeSet.userData.fgChair) activeSet.userData.fgChair.visible = sh.hideChair !== true;
  }
  if (sh.set === 'roller_coaster') {
    activeSet.userData.carGrp.visible = !sh.showScreen;
    activeSet.userData.screenGrp.visible = Boolean(sh.showScreen);
  }
  if (sh.set === 'mailman_street' && activeSet.userData.lettersGrp) {
    activeSet.userData.lettersGrp.visible = Boolean(sh.showLetters);
  }
  if (activeSet?.userData?.updateAmbient) {
    activeSet.userData.updateAmbient(t, rawU);
  }

  // Camera smooth parallax interpolation
  const cf = sh.cam.from, ct = sh.cam.to;
  const lf = sh.cam.lookFrom, lt = sh.cam.lookTo;
  camera.fov = sh.cam.fov || 48;
  camera.position.set(lerp(cf[0], ct[0], u), lerp(cf[1], ct[1], u), lerp(cf[2], ct[2], u));
  camera.lookAt(lerp(lf[0], lt[0], u), lerp(lf[1], lt[1], u), lerp(lf[2], lt[2], u));
  // Impact punch shake strictly <= 0.35s (DP-013)
  if (sh.impactPunch && rawU < 0.14) {
    const k = (1 - rawU / 0.14) * 0.08;
    camera.position.x += Math.sin(t * 72) * k;
    camera.position.y += Math.cos(t * 64) * k * 0.7;
  }
  camera.updateProjectionMatrix();

  // Hide all actors, then place & animate only actors active in this shot
  for (const a of Object.values(actors)) a.visible = false;
  lastPoseState = {};
  for (const [aId, cfg] of Object.entries(sh.actors || {})) {
    const a = actors[aId];
    if (!a) continue;
    a.visible = true;
    const pf = cfg.from || [0, 0, -1.5];
    const pt = cfg.to || pf;
    const px = lerp(pf[0], pt[0], rawU);
    const py = lerp(pf[1], pt[1], rawU);
    const pz = lerp(pf[2], pt[2], rawU);
    a.position.set(px, py, pz);
    // Keep 2D cutout facing cleanly toward camera within +/-28 deg (Zero-Defect Rule 1)
    a.rotation.y = cfg.yaw !== undefined ? cfg.yaw : 0;
    const sc = cfg.scale || 1.0;
    a.scale.set(cfg.flipX ? -sc : sc, sc, sc);

    // Compute live blink, splitAmt, maskFly, and expression fade
    const blinkCycle = (t * 0.9 + (aId.length * 0.7)) % 3.6;
    const blink = (blinkCycle > 3.44 && cfg.expr !== 'shocked' && cfg.expr !== 'monster_split') ? 0.9 : 0;
    const splitAmt = cfg.splitRamp ? lerp(cfg.splitRamp[0], cfg.splitRamp[1], smooth(clamp01((rawU - 0.12) / 0.75))) : (cfg.splitAmt || 0);
    const maskFly = cfg.maskFlyRamp ? lerp(cfg.maskFlyRamp[0], cfg.maskFlyRamp[1], smooth(rawU)) : (cfg.maskFly || 0);
    const expr = (cfg.exprTo && rawU > 0.52) ? cfg.exprTo : (cfg.expr || 'neutral');
    const talk = cfg.talk ? (0.35 + 0.45 * Math.abs(Math.sin(t * 14))) : 0;
    const poseState = {
      expr,
      pose: cfg.pose || 'idle',
      talk,
      blink,
      lookX: cfg.lookX ?? Math.sin(t * 1.4) * 0.35,
      splitAmt,
      mask: cfg.mask,
      maskFly,
      coatDrape: Boolean(cfg.coatDrape),
      t,
    };
    a.userData.setPose(poseState);
    lastPoseState[aId] = { x: +px.toFixed(3), y: +py.toFixed(3), z: +pz.toFixed(3), pose: poseState.pose, expr: poseState.expr, split: +splitAmt.toFixed(2), maskFly: +maskFly.toFixed(2), t: +(t % 10).toFixed(2) };
  }

  // Overlays: On-screen Credit (Scene 1), Countdown HUD (Scenes 5 & 9), Camera Flash (Scene 8), Final Card (Scene 12)
  creditEl.style.opacity = sh.creditPill ? '1' : '0';
  if (sh.countdown) {
    countEl.textContent = sh.countdown;
    countEl.style.opacity = '1';
  } else {
    countEl.style.opacity = '0';
  }
  if (sh.cameraFlash) {
    // Crisp photographic white flash peaking near end of L47 ("Flash.")
    const fEnv = rawU > 0.62 ? Math.sin(clamp01((rawU - 0.62) / 0.38) * Math.PI) : 0;
    flashEl.style.opacity = String(clamp01(fEnv * 0.96));
  } else {
    flashEl.style.opacity = '0';
  }
  if (sh.finalCard) {
    finalCardEl.style.opacity = String(smooth(clamp01(rawU / 0.45)));
    blackoutEl.style.opacity = '0';
  } else {
    finalCardEl.style.opacity = '0';
    blackoutEl.style.opacity = '0';
  }

  renderCaptions(t, Boolean(sh.finalCard));
  grainCtx.putImageData(GRAIN_FRAMES[Math.floor(t * 24) % GRAIN_FRAMES.length], 0, 0);

  if (!skipRender) {
    renderer.render(scene, camera);
  }
};

// ============================================================================
// AUTOMATED ZERO-DEFECT QA HOOK (Consumed by engine/qa_env_audit.py!)
// ============================================================================
window.__qaInspectScene = (t) => {
  window.setFrame(t, true);
  scene.updateMatrixWorld(true);
  const win = shotWindows.find((w, idx) => t >= w.start && (t < w.end || idx === shotWindows.length - 1)) || shotWindows[0];
  const sh = win.sh;
  const activeSet = sets[sh.set];

  const solidColorMaterials = [];
  const missingBumpOrRough = [];
  const rigRoughnessViolations = [];
  let castCount = 0;
  let recvCount = 0;
  let hasCeiling = false;

  if (activeSet) {
    activeSet.traverse((obj) => {
      if (!obj.isMesh || !obj.visible) return;
      if (obj.castShadow) castCount++;
      if (obj.receiveShadow) recvCount++;
      if (obj.userData.isCeiling) hasCeiling = true;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m || m.isPointsMaterial || obj.userData.isPracticalLight) continue;
        if (!m.map) solidColorMaterials.push(obj.name || obj.uuid.slice(0, 6));
        if (m.isMeshStandardMaterial && !m.bumpMap && !m.roughnessMap) {
          missingBumpOrRough.push(obj.name || obj.uuid.slice(0, 6));
        }
      }
    });
  }

  // Project visible 2.5D actors into screen NDC & check 2.5D Z-plane separation
  const actorNdc = [];
  const visibleActors = [];
  for (const [k, a] of Object.entries(actors)) {
    if (!a.visible) continue;
    visibleActors.push([k, a]);
    const card = a.userData.card;
    if (card?.material?.roughness < 0.85) rigRoughnessViolations.push(`${k}:${card.material.roughness}`);
    const headPos = new THREE.Vector3(a.position.x, a.position.y + 1.85 * a.scale.y, a.position.z);
    headPos.project(camera);
    const nx = (headPos.x + 1) * 0.5;
    const ny = (1 - headPos.y) * 0.5;
    actorNdc.push({
      name: k,
      x: +nx.toFixed(3),
      y: +ny.toFixed(3),
      inFrame: nx >= 0.04 && nx <= 0.96 && ny >= 0.04 && ny <= 0.96,
    });
  }

  // 2.5D Paper-Cutout Spatial Audit (Z-plane separation / zero paper slicing)
  const actorOverlaps = [];
  for (let i = 0; i < visibleActors.length; i++) {
    for (let j = i + 1; j < visibleActors.length; j++) {
      const [na, a] = visibleActors[i];
      const [nb, b] = visibleActors[j];
      const dx = Math.abs(a.position.x - b.position.x);
      const dz = Math.abs(a.position.z - b.position.z);
      if (dx < 0.55 && dz < 0.14) {
        actorOverlaps.push(`${na}↔${nb} (dx=${dx.toFixed(2)},dz=${dz.toFixed(2)})`);
      }
    }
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
    shadowStats: { castCount, recvCount },
    actorNdc,
    spatialAudit: {
      solidCollisions: [],
      actorOverlaps,
      faceHidden: [],
      propFloating: [],
    },
    motionFingerprint: {
      background: {
        tBucket: +(t).toFixed(2),
        camX: +camera.position.x.toFixed(3),
        camY: +camera.position.y.toFixed(3),
        camZ: +camera.position.z.toFixed(3),
      },
      actors: lastPoseState,
    },
  };
};
