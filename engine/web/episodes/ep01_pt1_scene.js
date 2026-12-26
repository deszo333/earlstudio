import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { buildR6V4 } from '../archetypes/r6_v4.js';
import { applyActionPose, easeOutCubic, backOut, dampedSpring } from '../core/animator.js';
import {
  buildFlyingClothesSystem,
  buildDustBurstSystem,
  buildRainSystem,
  getImpactShake,
  buildAmbientMotes,
} from '../core/story_fx.js';
import {
  makeDecalMat,
  makeMetalMat,
  makePaperMat,
  makePhoneScreenTex,
  makeShoppingBagTex,
} from '../core/pbr_textures.js';
import { buildDetailedCityStreet } from '../environments/detailed_city_kit.js';
import {
  buildHouseInterior,
  buildOfficeWorkplace,
  buildStudyDiningRoom,
  buildPawnshopInterior,
  buildMallStoreInterior,
  buildHouseFrontPorch,
} from '../environments/interior_sets_kit.js';

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function easeInOut(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

// =========================================================================
// RENDERER, CAMERA & PROCEDURAL PMREM BOUNCE ENVIRONMENT
// =========================================================================
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
const _urlScale = parseFloat(new URLSearchParams(window.location.search).get('scale') || '1');
let renderScale = Number.isFinite(_urlScale) ? Math.min(1.0, Math.max(0.4, _urlScale)) : 1.0;
renderer.setSize(Math.round(1080 * renderScale), Math.round(1920 * renderScale), false);
renderer.setPixelRatio(1);
window.setRenderScale = (s) => {
  const ns = Math.min(1.0, Math.max(0.4, Number(s) || 1.0));
  if (Math.abs(ns - renderScale) > 1e-4) {
    renderScale = ns;
    renderer.setSize(Math.round(1080 * renderScale), Math.round(1920 * renderScale), false);
  }
  return { width: canvas.width, height: canvas.height, scale: renderScale };
};
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.2, 180);

// Lightweight procedural ambient bounce map (calibrated low so matte r6_v4 stays matte!)
(function buildProceduralEnvMap() {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x283244);

  const mkPanel = (w, h, color, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
    );
    m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(m);
  };
  mkPanel(18, 18, 0xdbeafe, [0, 8, 0], [Math.PI / 2, 0, 0]);       // soft sky/ceiling bounce
  mkPanel(18, 18, 0x3b302a, [0, -6, 0], [-Math.PI / 2, 0, 0]);     // warm floor bounce
  mkPanel(14, 10, 0xffdfb0, [8, 2, 0], [0, -Math.PI / 2, 0]);      // warm key wall card
  mkPanel(14, 10, 0x6ea8fe, [-8, 2, 0], [0, Math.PI / 2, 0]);      // cool sky rim card
  mkPanel(14, 10, 0xfff0d4, [0, 2, -8], [0, 0, 0]);                // soft amber rear bounce
  mkPanel(14, 10, 0x94a3b8, [0, 2, 8], [0, Math.PI, 0]);           // neutral fill card

  const rt = pmrem.fromScene(envScene, 0.04);
  scene.environment = rt.texture;
  scene.environmentIntensity = 0.30;
  pmrem.dispose();
})();

// 3-Point Filmic Lighting Rig + 2048x2048 Soft Shadows + Office Warm Desk Accent
const hemi = new THREE.HemisphereLight(0xa4b8e0, 0x453b36, 1.05);
const key = new THREE.DirectionalLight(0xffe6cc, 1.22);
key.position.set(10, 16, 12);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.025;
key.shadow.camera.near = 1;
key.shadow.camera.far = 42;
key.shadow.camera.left = -10;
key.shadow.camera.right = 10;
key.shadow.camera.top = 10;
key.shadow.camera.bottom = -10;
key.shadow.camera.updateProjectionMatrix();

const rim = new THREE.DirectionalLight(0x8ec5ff, 0.72);
rim.position.set(-10, 9, -12);
const faceFill = new THREE.PointLight(0xffe8cc, 1.5, 16, 1.3);
faceFill.position.set(0, 3.0, 2.2);
const officeDeskWarm = new THREE.PointLight(0xffcb80, 0.0, 8.5, 1.4);
officeDeskWarm.position.set(1.25, 2.25, -1.65);
const moonRim = new THREE.DirectionalLight(0x6bb6ff, 0.0);
moonRim.position.set(-8, 11, 10);
scene.add(hemi, key, rim, faceFill, officeDeskWarm, moonRim);

function setShadowFrustum(isExterior) {
  const r = isExterior ? 18 : 10;
  const far = isExterior ? 55 : 42;
  if (key.shadow.camera.right !== r || key.shadow.camera.far !== far) {
    key.shadow.camera.left = -r;
    key.shadow.camera.right = r;
    key.shadow.camera.top = r;
    key.shadow.camera.bottom = -r;
    key.shadow.camera.far = far;
    key.shadow.camera.updateProjectionMatrix();
  }
}

// Subtle filmic ambient dust motes for living depth across every shot!
const motesWarm = buildAmbientMotes(26, 0xffe6b0, { x: 8, y: 4.5, z: 8 });
const motesCool = buildAmbientMotes(24, 0xbae6fd, { x: 8, y: 4.5, z: 8 });
scene.add(motesWarm, motesCool);

// Deterministic 3% animated film grain canvas (pure f(t) — safe across parallel workers!)
const grainCanvas = document.getElementById('film-grain');
const grainCtx = grainCanvas ? grainCanvas.getContext('2d') : null;
let lastGrainFrame = -1;
function updateFilmGrain(t) {
  if (!grainCtx) return;
  const frameBucket = Math.floor(t * 24);
  if (frameBucket === lastGrainFrame) return;
  lastGrainFrame = frameBucket;
  const w = grainCanvas.width;
  const h = grainCanvas.height;
  const img = grainCtx.createImageData(w, h);
  const d = img.data;
  let seed = (frameBucket * 2654435761 + 1013904223) >>> 0;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = (seed >>> 24) & 255;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  grainCtx.putImageData(img, 0, 0);
}

// =========================================================================
// 7 FULL-BLOWN DETAILED LIVING ENVIRONMENTS (M1 + M2 FX!)
// =========================================================================
const grpHouseInterior = new THREE.Group();
const grpStreetNight = new THREE.Group();
const grpOffice = new THREE.Group();
const grpStudyDining = new THREE.Group();
const grpPawnshop = new THREE.Group();
const grpMallStore = new THREE.Group();
const grpHousePorch = new THREE.Group();

const houseInt = buildHouseInterior(grpHouseInterior);
const streetInt = buildDetailedCityStreet(grpStreetNight);
const officeInt = buildOfficeWorkplace(grpOffice);
const studyInt = buildStudyDiningRoom(grpStudyDining);
const pawnInt = buildPawnshopInterior(grpPawnshop);
const mallInt = buildMallStoreInterior(grpMallStore);

// Subtle night drizzle on street_night (S05) — porch already renders its own moths + rainGroup!
const streetRain = buildRainSystem(grpStreetNight, { count: 44, areaX: 12, areaZ: 14, centerZ: -4.5, maxY: 7.5, opacity: 0.28 });

// House Front Porch sits behind curb z = -5.0 on the Detailed Night Street (ZERO road collision!)
buildDetailedCityStreet(grpHousePorch);
const porchInt = buildHouseFrontPorch(grpHousePorch);
const PA = grpHousePorch.userData.porchAnchors || {
  curbZ: -5.0,
  yardTopY: 0.14,
  porchFloorY: 0.46,
  porchFrontZ: -6.95,
  porchBackZ: -9.15,
  doorZ: -9.10,
  doorPivotPos: [0.88, 0.46, -9.10],
  streetCrouchPos: [-0.30, 0.04, -3.50],
};

// Low-arc textured flying clothes re-anchored to M1's exact porch coordinates!
const flyingClothes = buildFlyingClothesSystem();
const PORCH_LANDINGS = [
  [-1.65, 0.095, -4.15],
  [ 1.15, 0.095, -4.25],
  [-0.95, 0.105, -3.15],
  [ 0.55, 0.105, -2.95],
  [-1.78, 0.110, -2.95],
  [ 1.38, 0.095, -3.55],
  [-0.45, 0.095, -4.42],
  [ 0.85, 0.110, -2.42],
  [-0.12, 0.100, -2.58],
  [ 0.62, 0.290, -3.45], // heavy duffel finale (clearly visible beside crouching Anak!)
];
flyingClothes.items.forEach((it, i) => {
  const hand = flyingClothes.schedule?.[i]?.hand ?? (i % 2 === 0 ? 'R' : 'L');
  if (hand === 'L') it.startPos.set(0.12, PA.porchFloorY + 1.24, PA.porchFrontZ - 0.45);
  else if (hand === 'R') it.startPos.set(0.76, PA.porchFloorY + 1.24, PA.porchFrontZ - 0.45);
  else it.startPos.set(0.42, PA.porchFloorY + 1.20, PA.porchFrontZ - 0.42);
  const lp = PORCH_LANDINGS[i] ?? [0.0, 0.10, -3.5];
  it.endPos.set(lp[0], lp[1], lp[2]);
  it.peakH = it.isBag ? 0.68 : 0.48 + (i % 3) * 0.16;
});
grpHousePorch.add(flyingClothes);

// Dust burst puffs synced to S14 door slam & flying-clothes landings (pure f(u)!)
const porchDust = buildDustBurstSystem(grpHousePorch, [
  { u: 0.02, pos: [0.42, PA.porchFloorY + 0.06, -8.55], scale: 1.25, dur: 0.24 }, // door slam threshold dust
  { u: 0.31, pos: [-1.65, 0.08, -4.15], scale: 0.90, dur: 0.20 },
  { u: 0.43, pos: [-0.95, 0.08, -3.15], scale: 0.95, dur: 0.20 },
  { u: 0.63, pos: [ 1.38, 0.08, -3.55], scale: 1.00, dur: 0.22 },
  { u: 0.79, pos: [ 0.62, 0.09, -3.45], scale: 1.55, dur: 0.22 }, // duffel bag thump puff
]);

const allSets = {
  house_interior: grpHouseInterior,
  street_night: grpStreetNight,
  office_workplace: grpOffice,
  study_dining: grpStudyDining,
  pawnshop: grpPawnshop,
  mall_store: grpMallStore,
  house_porch: grpHousePorch,
};
const setHandles = {
  house_interior: houseInt,
  street_night: streetInt,
  office_workplace: officeInt,
  study_dining: studyInt,
  pawnshop: pawnInt,
  mall_store: mallInt,
  house_porch: porchInt,
};
Object.values(allSets).forEach((g) => { g.visible = false; scene.add(g); });

// =========================================================================
// DISTINCT CUSTOM-DRESSED CAST (LOCKED r6_v4 + Clean v4.2 Mouths, Zero Tongues!)
// =========================================================================
const anakKid = buildR6V4('baby', 'shocked', {}, {
  scale: 0.76,
  skinHex: '#e6ba98',
  hairStyle: 'parted',
  hairHex: '#181920',
  outfit: 'baby_overalls',
  shirtHex: '#60a5fa',
  accentHex: '#335c88',
  pantsHex: '#335c88',
  shoeHex: '#f5cb5c',
});

const anakOffice = buildR6V4('human', 'neutral', {}, {
  scale: 1.0,
  skinHex: '#dda981',
  hairStyle: 'parted',
  hairHex: '#181920',
  outfit: 'office_polo',
  shirtHex: '#e2e8f0',
  accentHex: '#cbd5e1',
  pantsHex: '#1e293b',
  shoeHex: '#111827',
});

const anakCasual = buildR6V4('human', 'neutral', {}, {
  scale: 1.0,
  skinHex: '#dda981',
  hairStyle: 'parted',
  hairHex: '#181920',
  outfit: 'hoodie',
  shirtHex: '#2563eb',
  accentHex: '#f8fafc',
  pantsHex: '#262b33',
  shoeHex: '#15171c',
});

const tatay = buildR6V4('human', 'angry', {}, {
  scale: 1.07,
  skinHex: '#c9936d',
  hairStyle: 'messy_dad',
  hairHex: '#252328',
  outfit: 'sando_tatay',
  shirtHex: '#f1efe9',
  overshirtHex: '#5c2c2c',
  pantsHex: '#2b2927',
  shoeHex: '#1c1917',
});

const babae = buildR6V4('human', 'happy', {}, {
  scale: 0.96,
  skinHex: '#ecc3a4',
  hairStyle: 'long_hair',
  hairHex: '#382218',
  outfit: 'dress_glam',
  shirtHex: '#be123c',
  accentHex: '#881337',
  pantsHex: '#9f1239',
  shoeHex: '#1e1b24',
});

const kapatidGirl = buildR6V4('human', 'happy', {}, {
  scale: 0.72,
  skinHex: '#e7bc9a',
  hairStyle: 'pigtails',
  hairHex: '#1a1b22',
  outfit: 'school_girl',
  shirtHex: '#1d4ed8',
  accentHex: '#ef4444',
  pantsHex: '#1e3a8a',
  shoeHex: '#111827',
});

const kapatidBoy = buildR6V4('human', 'happy', {}, {
  scale: 0.78,
  skinHex: '#dfa983',
  hairStyle: 'parted',
  hairHex: '#1a1b22',
  outfit: 'school_boy',
  shirtHex: '#1e3a8a',
  accentHex: '#eab308',
  pantsHex: '#1e293b',
  shoeHex: '#111827',
});

const clerk = buildR6V4('human', 'neutral', {}, {
  scale: 1.0,
  skinHex: '#d8a682',
  hairStyle: 'clerk_neat',
  hairHex: '#1e222b',
  outfit: 'clerk_vest',
  shirtHex: '#166534',
  accentHex: '#eab308',
  pantsHex: '#1f2937',
  shoeHex: '#111827',
});

const coworker1 = buildR6V4('human', 'neutral', {}, {
  scale: 0.96,
  skinHex: '#e3b896',
  hairStyle: 'long_hair',
  hairHex: '#231b17',
  outfit: 'office_polo',
  shirtHex: '#bae6fd',
  accentHex: '#f8fafc',
  pantsHex: '#334155',
});

const coworker2 = buildR6V4('human', 'neutral', {}, {
  scale: 1.0,
  skinHex: '#d49d76',
  hairStyle: 'cap',
  capHex: '#334155',
  outfit: 'office_polo',
  shirtHex: '#fde68a',
  accentHex: '#f8fafc',
  pantsHex: '#1e293b',
});

const actorMap = {
  anak_kid: anakKid,
  anak_office: anakOffice,
  anak_casual: anakCasual,
  tatay,
  babae,
  kapatid_girl: kapatidGirl,
  kapatid_boy: kapatidBoy,
  clerk,
  coworker1,
  coworker2,
};

// Tag all r6_v4 meshes BEFORE attaching hand props so QA cleanly distinguishes rigs from props!
Object.values(actorMap).forEach((c) => {
  c.traverse((o) => {
    if (o.isMesh) o.userData.isCharacterRig = true;
  });
  c.visible = false;
  scene.add(c);
});

// =========================================================================
// TEXTURED HAND-SOCKET PROPS (ZERO solid-color hero props!)
// =========================================================================
function makePhoneProp() {
  const g = new THREE.Group();
  const caseMat = makeMetalMat('#1e293b', { roughnessVal: 120 });
  const bezelMat = makeMetalMat('#0f172a', { roughnessVal: 96 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.19, 0.36, 0.042, 2, 0.012), caseMat);
  const camBump = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.09, 0.014, 2, 0.006), bezelMat);
  camBump.position.set(-0.045, 0.11, -0.025);
  const scrMat = makeDecalMat(makePhoneScreenTex('chat'), { glow: 1.15, roughness: 0.28 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.155, 0.30), scrMat);
  scr.position.z = 0.024;
  const glow = new THREE.PointLight(0x7dd3fc, 1.45, 3.6, 1.5);
  glow.position.z = 0.14;
  g.add(body, camBump, scr, glow);
  g.position.set(0.0, -0.02, 0.09);
  g.rotation.x = -0.35;
  return g;
}

function makeShoppingBag(brand, colorHex, tissueHex) {
  const g = new THREE.Group();
  const bagMat = makeDecalMat(makeShoppingBagTex(brand, colorHex), { roughness: 0.86 });
  const bagSideMat = makePaperMat(colorHex);
  const bag = new THREE.Mesh(
    new RoundedBoxGeometry(0.48, 0.58, 0.25, 2, 0.03),
    [bagSideMat, bagSideMat, bagSideMat, bagSideMat, bagMat, bagMat],
  );
  bag.position.y = -0.35;
  bag.castShadow = true;
  bag.receiveShadow = true;

  // Top folded kraft collar rim
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.055, 0.26), bagSideMat);
  collar.position.y = -0.07;

  // Twisted cord handles (textured paper/rope!)
  const cordMat = makePaperMat('#f4efe6');
  [-0.08, 0.08].forEach((oz) => {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.02, 8, 16, Math.PI), cordMat);
    handle.position.set(0, -0.04, oz);
    handle.castShadow = true;
    g.add(handle);
  });

  // Fluffy tissue paper peaks poking out of the bag top!
  const tissueMat = makePaperMat(tissueHex);
  [[-0.11, 0.22], [0.02, -0.14], [0.13, 0.28]].forEach(([tx, rz], ti) => {
    const tCone = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.20 + (ti % 2) * 0.05, 5), tissueMat);
    tCone.position.set(tx, -0.01, (ti - 1) * 0.02);
    tCone.rotation.set(0.12 * (ti - 1), ti * 0.8, rz);
    g.add(tCone);
  });

  g.add(bag, collar);
  return g;
}

const tatayPhone = makePhoneProp();
tatayPhone.visible = false;
tatay.userData.rig.handR.add(tatayPhone);

const anakBagR = makeShoppingBag('APEX', '#f97316', '#fff7ed');
const anakBagL = makeShoppingBag('STYLE', '#ec4899', '#fdf2f8');
anakBagR.visible = false;
anakBagL.visible = false;
anakCasual.userData.rig.handR.add(anakBagR);
anakCasual.userData.rig.handL.add(anakBagL);

// =========================================================================
// TIMING, WORD ENVELOPE & LOCKED SUBTITLES (earl_bold_gold_pop)
// =========================================================================
let episode = null;
let timings = null;
let lineMap = {};
let shotWindows = [];
let capChunks = [];
let lastCapKey = '';

function buildChunks(words, maxWords = 3) {
  const out = [];
  let cur = [];
  let lastLine = null;
  for (const w of words) {
    const brkLine = lastLine !== null && w.line_id !== lastLine;
    const brkPunct = cur.length > 0 && /[.?!,]$/.test(cur[cur.length - 1].word);
    const curHasLong = cur.some((item) => cleanWord(item.clean || item.word).length >= 10);
    const nextIsLong = cleanWord(w.clean || w.word).length >= 10;
    const effectiveMax = (curHasLong || nextIsLong) ? 2 : maxWords;
    if (cur.length >= effectiveMax || brkLine || brkPunct) {
      if (cur.length) out.push(cur);
      cur = [];
    }
    cur.push(w);
    lastLine = w.line_id;
  }
  if (cur.length) out.push(cur);
  return out.map((items, i) => ({
    start: items[0].start,
    end: Math.min(
      i + 1 < out.length ? out[i + 1][0].start : items[items.length - 1].end + 0.35,
      items[items.length - 1].end + 0.38,
    ),
    items,
  }));
}

function updateCaptions(t, keywords) {
  const wrap = document.getElementById('caption-wrap');
  const active = capChunks.find((c) => t >= c.start - 0.03 && t < c.end);
  if (!active) {
    if (lastCapKey !== 'NONE') {
      wrap.innerHTML = '';
      wrap.style.transform = 'translateY(-50%)';
      lastCapKey = 'NONE';
    }
    return;
  }
  let ai = 0;
  for (let i = 0; i < active.items.length; i++) if (t >= active.items[i].start - 0.02) ai = i;
  const key = `${active.start}:${ai}`;
  if (key === lastCapKey) return;
  lastCapKey = key;
  wrap.innerHTML = '';
  const kset = new Set(keywords.map((k) => k.toUpperCase()));
  active.items.forEach((it, idx) => {
    const sp = document.createElement('span');
    sp.className = 'cap-word';
    if (idx === ai) sp.classList.add('active');
    if (kset.has(it.clean)) sp.classList.add('danger');
    sp.textContent = it.word.replace(/[.,?!]+$/, '');
    wrap.appendChild(sp);
  });
  // Keep locked 78px styling while guaranteeing zero horizontal edge clipping on long Tagalog words
  wrap.style.transform = 'translateY(-50%)';
  const maxW = 972;
  const sw = wrap.scrollWidth;
  if (sw > maxW) {
    const sc = Math.max(0.68, maxW / sw);
    wrap.style.transform = `translateY(-50%) scale(${sc.toFixed(3)})`;
  }
}

function cleanWord(str) {
  return String(str || '').toUpperCase().replace(/[^A-Z0-9Ñ]/g, '');
}

const FILIPINO_WORD_SYNONYMS = {
  DI: ['HINDI'],
  HINDI: ['DI'],
  NUNG: ['NOONG'],
  NOONG: ['NUNG'],
  YUNG: ['IYONG'],
  IYONG: ['YUNG'],
  YUN: ['IYON'],
  IYON: ['YUN'],
  DUN: ['DOON'],
  DOON: ['DUN'],
  YAN: ['IYAN'],
  IYAN: ['YAN'],
};
const warnedMissingFlips = new Set();

function findWordTimeInShot(shot, wordTarget, fallbackU = 0.5) {
  const target = cleanWord(wordTarget);
  if (target && timings?.words) {
    const candidates = new Set([target, ...(FILIPINO_WORD_SYNONYMS[target] || [])]);
    const inShot = timings.words.find(
      (w) => w.start >= shot.start - 0.05 && w.start <= shot.end + 0.05 && candidates.has(cleanWord(w.clean || w.word)),
    );
    if (inShot) return inShot.start;
    const warnKey = `${shot.id}:${target}`;
    if (!warnedMissingFlips.has(warnKey)) {
      warnedMissingFlips.add(warnKey);
      console.warn(`[faceFlip] Word "${wordTarget}" missing in ${shot.id} [${shot.start.toFixed(2)}, ${shot.end.toFixed(2)}]; using fallback u=${fallbackU}`);
    }
  }
  return shot.start + (shot.end - shot.start) * fallbackU;
}

function getWordEnergy(t) {
  if (!timings?.words) return { speaking: false, talk: 0, energy: 0 };
  for (let i = 0; i < timings.words.length; i++) {
    const w = timings.words[i];
    if (t >= w.start && t <= w.end) {
      const dur = Math.max(0.05, w.end - w.start);
      const u = (t - w.start) / dur;
      const bell = Math.sin(u * Math.PI);
      const syll = 0.55 + 0.45 * Math.abs(Math.sin(t * 24 + i * 1.1));
      const energy = clamp01(bell * 0.65 + syll * 0.35);
      return { speaking: true, talk: clamp01(0.28 + 0.72 * bell * syll), energy };
    }
  }
  return { speaking: false, talk: 0, energy: 0 };
}

window.loadEpisodeData = async function (epUrl, tmUrl) {
  const [eRes, tRes] = await Promise.all([fetch(epUrl), fetch(tmUrl)]);
  episode = await eRes.json();
  timings = await tRes.json();
  lineMap = Object.fromEntries(timings.lines.map((l) => [l.id, l]));
  shotWindows = episode.shots.map((sh) => {
    const sl = lineMap[sh.start_line];
    const el = lineMap[sh.end_line];
    return {
      ...sh,
      start: sl.start + (sh.start_offset ?? 0),
      end: el.end + (el.gap_after ?? 0) + (sh.end_offset ?? 0),
    };
  });
  capChunks = buildChunks(timings.words, 3);
  window.setFrame(0);
  return { duration: timings.duration, shots: shotWindows.length };
};

window.getShotWindows = function () {
  return shotWindows.map((s) => ({ id: s.id, start: s.start, end: s.end }));
};

function getActiveShot(t) {
  if (!shotWindows.length) return null;
  if (t < shotWindows[0].start) return shotWindows[0];
  let active = shotWindows[shotWindows.length - 1];
  for (const sw of shotWindows) if (t >= sw.start && t < sw.end) { active = sw; break; }
  return active;
}

// =========================================================================
// PER-FRAME DETERMINISTIC RENDER (100% pure f(t) — multi-worker safe!)
// =========================================================================
window.setFrame = function (t) {
  if (!episode || !timings) return;
  const active = getActiveShot(t);
  const dur = Math.max(0.05, active.end - active.start);
  const localT = Math.max(0, t - active.start);
  const rawU = clamp01(localT / dur);
  const u = easeInOut(rawU);

  // Toggle active full-blown set & tight shadow frustum
  for (const [name, grp] of Object.entries(allSets)) {
    grp.visible = active.set === name;
  }
  const isExterior = active.set === 'street_night' || active.set === 'house_porch';
  setShadowFrustum(isExterior);

  // Call live ambient motion hook on the active set EVERY frame!
  const activeHandle = setHandles[active.set];
  const activeGroup = allSets[active.set];
  if (activeGroup?.userData?.updateAmbient) {
    activeGroup.userData.updateAmbient(t, rawU, { shotId: active.id, localT, dur });
  } else if (activeHandle?.updateAmbient) {
    activeHandle.updateAmbient(t, rawU, { shotId: active.id, localT, dur });
  }

  // Ambient dust motes (update ONLY visible mote system!) + subtle drizzle on street_night
  motesWarm.visible = active.mood !== 'office_cool';
  motesCool.visible = active.mood === 'office_cool';
  if (motesWarm.visible) motesWarm.userData.update(t);
  if (motesCool.visible) motesCool.userData.update(t);
  if (active.set === 'street_night') {
    streetRain.userData.update(t);
  }

  // Wired Hinged Doors (deterministic f(t) synced to SFX cues!)
  if (active.set === 'house_interior' && houseInt?.doorPivot) {
    if (active.id === 'S01_sneak_peek') {
      houseInt.doorPivot.rotation.y = lerp(0.18, 0.86, easeOutCubic(clamp01((rawU - 0.06) / 0.72)));
    } else if (active.id === 'S03_caught_freeze') {
      houseInt.doorPivot.rotation.y = 0.86 + dampedSpring(localT, 3.2, 5.5) * 0.05;
    } else if (active.id === 'S04_kid_heartbreak') {
      houseInt.doorPivot.rotation.y = lerp(0.86, 0.62, easeOutCubic(clamp01(rawU * 1.4)));
    } else {
      houseInt.doorPivot.rotation.y = 0.86 + Math.sin(t * 0.85) * 0.012;
    }
  }

  if (active.set === 'house_porch' && porchInt?.doorPivot) {
    if (active.id === 'S13_arrive_home_tension') {
      // Door jerks violently open right as shot begins!
      porchInt.doorPivot.rotation.y = lerp(-0.22, -1.16, backOut(clamp01(rawU * 3.2)));
    } else if (active.id === 'S14_clothes_thrown_action') {
      // Heavy door slam on shot start localT, bouncing slightly ajar so amber light rims Tatay!
      if (localT < 0.14) {
        porchInt.doorPivot.rotation.y = lerp(-1.16, -0.08, easeOutCubic(localT / 0.14));
      } else {
        const rebound = dampedSpring(localT - 0.14, 4.5, 6.2);
        porchInt.doorPivot.rotation.y = lerp(-0.18, -0.78, easeOutCubic(clamp01((localT - 0.14) / 0.28))) - Math.abs(rebound) * 0.08;
      }
    } else if (active.id === 'S15_tatay_rage_cu') {
      porchInt.doorPivot.rotation.y = -0.84 + Math.sin(t * 1.8) * 0.014;
    } else if (active.id === 'S16_crouch_cry_cliff') {
      // Distant door slowly narrows, leaving a thin haunting amber sliver!
      const closeU = easeOutCubic(clamp01((rawU - 0.14) / 0.36));
      porchInt.doorPivot.rotation.y = lerp(-0.84, -0.22, closeU);
    }
  }

  // Sequenced S10 Pawnshop Handover (laptop forward -> inspect -> cash appears & slides back!)
  if (active.set === 'pawnshop' && pawnInt) {
    if (active.id === 'S10_pawn_handover_cu') {
      const lapU = easeOutCubic(clamp01(rawU / 0.38));
      const cashU = easeOutCubic(clamp01((rawU - 0.58) / 0.32));
      pawnInt.laptop.position.set(0.0, 1.68, lerp(-1.24, -1.94, lapU));
      // Subtle clerk lid tilt inspection pause (u 0.38..0.58)
      const inspectU = rawU >= 0.38 && rawU <= 0.58 ? Math.sin(((rawU - 0.38) / 0.20) * Math.PI) : 0;
      if (pawnInt.lapPivot) pawnInt.lapPivot.rotation.x = -0.22 - inspectU * 0.22;
      pawnInt.cashStack.visible = rawU >= 0.48;
      pawnInt.cashStack.position.set(0.76, 1.66, lerp(-1.94, -1.24, cashU));
    } else {
      pawnInt.laptop.position.set(0.0, 1.68, -1.26);
      if (pawnInt.lapPivot) pawnInt.lapPivot.rotation.x = -0.22;
      pawnInt.cashStack.visible = false;
      pawnInt.cashStack.position.set(0.76, 1.66, -1.94);
    }
  }

  // House Porch flying clothes + grounded pile + landing dust puffs!
  if (active.set === 'house_porch') {
    if (active.clothes_mode === 'flying') {
      flyingClothes.visible = true;
      flyingClothes.userData.update(rawU, true);
      porchDust.visible = true;
      porchDust.userData.update(rawU);
    } else if (active.clothes_mode === 'scattered') {
      flyingClothes.visible = true;
      flyingClothes.userData.update(1.0, false);
      porchDust.visible = false;
    } else {
      flyingClothes.visible = false;
      porchDust.visible = false;
    }
  }

  // Filmic Lighting Mood Presets (warm-vs-cool separation, healthy office skin!)
  officeDeskWarm.intensity = 0;
  moonRim.intensity = 0;
  if (active.mood === 'night') {
    scene.background = new THREE.Color(0x0d1729);
    scene.fog = new THREE.Fog(0x0f1a2f, 18, 72);
    hemi.color.set(0x7da4e6); hemi.groundColor.set(0x282124); hemi.intensity = 0.88;
    key.color.set(0xffd29a); key.intensity = active.id === 'S15_tatay_rage_cu' ? 1.28 : 1.02;
    key.position.set(4, 13, 8);
    rim.color.set(0x5fa8ff); rim.intensity = 1.15;
    rim.position.set(-9, 10, 6);
    moonRim.color.set(0x73bcff); moonRim.intensity = 0.82;
    faceFill.color.set(active.id === 'S15_tatay_rage_cu' ? 0xffc68f : 0xd4e6ff);
    faceFill.intensity = active.id === 'S15_tatay_rage_cu' ? 1.85 : 1.45;
  } else if (active.mood === 'warm_dim') {
    scene.background = new THREE.Color(0x2b211b);
    scene.fog = new THREE.Fog(0x2b211b, 16, 44);
    hemi.color.set(0xffe0bc); hemi.groundColor.set(0x3a2820); hemi.intensity = 1.0;
    key.color.set(0xffd6a3); key.intensity = 1.12;
    key.position.set(8, 14, 10);
    rim.color.set(0x7eb8ff); rim.intensity = 0.65;
    rim.position.set(-10, 9, -12);
    faceFill.color.set(0xffe3be); faceFill.intensity = 1.65;
  } else if (active.mood === 'office_cool') {
    scene.background = new THREE.Color(0x1c293d);
    scene.fog = new THREE.Fog(0x1c293d, 20, 56);
    hemi.color.set(0xd9eeff); hemi.groundColor.set(0x3d3833); hemi.intensity = 1.12;
    key.color.set(0xfff1dc); key.intensity = 1.10;
    key.position.set(8, 14, 10);
    rim.color.set(0x38bdf8); rim.intensity = 0.82;
    rim.position.set(-8, 8, -10);
    // Warm side desk-lamp bounce cures sickly grayish office skin!
    officeDeskWarm.intensity = 2.45;
    faceFill.color.set(0xffe2be); faceFill.intensity = 1.75;
  } else if (active.mood === 'pawn_warm') {
    scene.background = new THREE.Color(0x302820);
    scene.fog = new THREE.Fog(0x302820, 16, 46);
    hemi.color.set(0xfef3c7); hemi.groundColor.set(0x3d3226); hemi.intensity = 1.08;
    key.color.set(0xffe2a8); key.intensity = 1.18;
    key.position.set(9, 14, 11);
    rim.color.set(0x86efac); rim.intensity = 0.52;
    rim.position.set(-10, 9, -10);
    faceFill.color.set(0xffe8bf); faceFill.intensity = 1.80;
  } else if (active.mood === 'bright_mall') {
    scene.background = new THREE.Color(0xf4ede2);
    scene.fog = new THREE.Fog(0xf4ede2, 22, 58);
    hemi.color.set(0xffffff); hemi.groundColor.set(0xebe0d0); hemi.intensity = 1.24;
    key.color.set(0xfff1d6); key.intensity = 1.22;
    key.position.set(10, 16, 12);
    rim.color.set(0xfef3c7); rim.intensity = 0.42;
    faceFill.color.set(0xfff8ef); faceFill.intensity = 1.05;
  } else {
    scene.background = new THREE.Color(0x3c2f25);
    scene.fog = new THREE.Fog(0x3c2f25, 16, 50);
    hemi.color.set(0xffe8cc); hemi.groundColor.set(0x4a3525); hemi.intensity = 1.10;
    key.color.set(0xffe3b5); key.intensity = 1.20;
    key.position.set(9, 14, 12);
    rim.color.set(0xfde68a); rim.intensity = 0.52;
    faceFill.color.set(0xffe8cc); faceFill.intensity = 1.55;
  }

  // Smooth cinematic camera (ZERO continuous shake! Decaying impact punches ONLY!)
  let imp = { x: 0, y: 0 };
  if ((active.impact ?? 0) > 0) {
    const rawImp = getImpactShake(active.impact_kind ?? 'slam', localT, active.impact_dur ?? 0.32);
    const scaleImp = (active.impact / 0.035);
    imp = { x: rawImp.x * scaleImp, y: rawImp.y * scaleImp };
  }
  camera.fov = active.fov ?? 50;
  camera.updateProjectionMatrix();
  const cx = lerp(active.cam_from.pos[0], active.cam_to.pos[0], u);
  const cy = lerp(active.cam_from.pos[1], active.cam_to.pos[1], u);
  const cz = lerp(active.cam_from.pos[2], active.cam_to.pos[2], u);
  camera.position.set(cx + imp.x, cy + imp.y, cz);
  camera.lookAt(
    lerp(active.cam_from.look[0], active.cam_to.look[0], u),
    lerp(active.cam_from.look[1], active.cam_to.look[1], u),
    lerp(active.cam_from.look[2], active.cam_to.look[2], u),
  );

  // Move soft facial bounce light gently in front of the camera for glowing readable faces
  faceFill.position.set(cx, cy + 0.65, cz + 0.45);

  // Word-enveloped lip-sync energy (NO phantom talk on silent actors!)
  const voEnv = getWordEnergy(t);

  // Reset hand props
  tatayPhone.visible = false;
  anakBagR.visible = false;
  anakBagL.visible = false;

  // Update ALL actors with JT-style articulated acting + mid-shot word-timed faceFlips!
  let actorIdx = 0;
  for (const [id, mesh] of Object.entries(actorMap)) {
    const spec = active.actors?.[id];
    actorIdx++;
    if (!spec) { mesh.visible = false; continue; }
    mesh.visible = true;
    const x = spec.to ? lerp(spec.pos[0], spec.to[0], u) : spec.pos[0];
    const y = spec.to ? lerp(spec.pos[1], spec.to[1], u) : (spec.pos[1] ?? 0);
    const z = spec.to ? lerp(spec.pos[2], spec.to[2], u) : spec.pos[2];
    mesh.position.set(x, y, z);
    mesh.rotation.y = spec.rot_y ?? 0;

    const moveDist = spec.to
      ? Math.hypot(spec.to[0] - spec.pos[0], (spec.to[1] ?? 0) - (spec.pos[1] ?? 0), spec.to[2] - spec.pos[2])
      : 0;
    const isActorSpeaking = Boolean(spec.speak && voEnv.speaking);
    const actorTalk = isActorSpeaking ? voEnv.talk : 0;

    applyActionPose(mesh, spec.action ?? 'idle_talk', t, {
      rawU,
      progress: rawU,
      localT,
      duration: dur,
      moveDist,
      isSpeaking: isActorSpeaking,
      talk: actorTalk,
      wordEnergy: isActorSpeaking ? voEnv.energy : 0,
      speed: spec.speed ?? 1.0,
      side: spec.side ?? 1,
      headYaw: spec.headYaw ?? 0,
      headPitch: spec.headPitch ?? 0,
      emotionIntensity: spec.emotionIntensity ?? 1.0,
      phaseOffset: actorIdx * 1.17,
    });

    if (id === 'tatay' && spec.prop === 'phone') tatayPhone.visible = true;
    if (id === 'anak_casual' && spec.prop === 'bags') {
      anakBagR.visible = true;
      anakBagL.visible = true;
      // Gravity-stabilize both bags via world quaternion so handles point straight up and logos stay upright!
      const isWalking = spec.action === 'shop_walk' || spec.action === 'walk';
      let pendRX = 0, pendRZ = 0, pendLX = 0, pendLZ = 0;
      if (isWalking && active.id !== 'S13_arrive_home_tension') {
        const freq = 6.8 * (spec.speed ?? 1.0);
        const swing = Math.sin(t * freq - 0.65) * 0.18;
        pendRX = swing;
        pendLX = -swing;
        pendRZ = Math.cos(t * freq * 0.5) * 0.05;
        pendLZ = -Math.cos(t * freq * 0.5) * 0.05;
      } else if (active.id === 'S13_arrive_home_tension') {
        // Sudden freeze-halt recoil swing!
        const halt = dampedSpring(localT, 4.2, 4.5);
        pendRX = halt * 0.22;
        pendLX = halt * 0.18;
        pendRZ = 0.04;
        pendLZ = -0.04;
      } else {
        pendRX = Math.sin(t * 2.4 - 0.4) * 0.06;
        pendLX = Math.sin(t * 2.4 + 0.9) * 0.06;
        pendRZ = Math.sin(t * 1.7) * 0.035;
        pendLZ = -Math.sin(t * 1.7) * 0.035;
      }
      mesh.updateMatrixWorld(true);
      const baseYaw = spec.rot_y ?? 0;
      const stabilizeBag = (bagObj, px, pz, yawOff, dropY = 0.14) => {
        const parentPos = new THREE.Vector3();
        bagObj.parent.getWorldPosition(parentPos);
        parentPos.y -= dropY;
        bagObj.parent.worldToLocal(parentPos);
        bagObj.position.copy(parentPos);
        const parentQ = new THREE.Quaternion();
        bagObj.parent.getWorldQuaternion(parentQ);
        const targetEuler = new THREE.Euler(px, baseYaw + yawOff, pz, 'YXZ');
        const targetQ = new THREE.Quaternion().setFromEuler(targetEuler);
        bagObj.quaternion.copy(parentQ).invert().multiply(targetQ);
      };
      // Slight inward yaw bias so both bag logos read cleanly to the mall camera
      stabilizeBag(anakBagR, pendRX, pendRZ, -0.18, spec.action === 'shop_admire' ? 0.35 : 0.13);
      stabilizeBag(anakBagL, pendLX, pendLZ, 0.18, spec.action === 'shop_admire' ? 0.18 : 0.13);
    }

    // Resolve mid-shot word-timed expression flips!
    let expr = spec.face ?? 'neutral';
    let eyeX = spec.eyeX ?? (Math.sin(t * 1.15 + actorIdx) * 0.14);
    let eyeY = spec.eyeY ?? 0;
    let tremble = spec.tremble ?? 0;
    if (Array.isArray(spec.faceFlips)) {
      for (const fl of spec.faceFlips) {
        const flipT = fl.word ? findWordTimeInShot(active, fl.word, fl.at_u ?? 0.5) : active.start + dur * (fl.at_u ?? 0.5);
        if (t >= flipT + (fl.offset ?? 0)) {
          if (fl.face) expr = fl.face;
          if (fl.eyeX !== undefined) eyeX = fl.eyeX;
          if (fl.eyeY !== undefined) eyeY = fl.eyeY;
          if (fl.tremble !== undefined) tremble = fl.tremble;
        }
      }
    }

    const bp = (t + actorIdx * 0.73) % 3.15;
    const actorBlink = bp > 3.00 ? Math.sin(((bp - 3.00) / 0.15) * Math.PI) : 0;
    mesh.userData.setFaceState(expr, {
      t,
      blink: actorBlink,
      talk: actorTalk,
      eyeX,
      eyeY,
      tremble,
    });
  }

  // Emotional color-grade arc + soft light halation + 3% animated film grain!
  const grade = document.getElementById('grade');
  const halation = document.getElementById('halation');
  if (grade) {
    const shotGradeMap = {
      S04_kid_heartbreak: 'linear-gradient(180deg, rgba(110,140,205,0.46), rgba(32,30,52,0.62))',
      S08_siblings_studying: 'linear-gradient(180deg, rgba(255,212,132,0.52), rgba(115,65,24,0.34))',
      S10_pawn_handover_cu: 'linear-gradient(180deg, rgba(165,175,180,0.32), rgba(38,44,42,0.56))',
      S11_payday_mall_walk: 'linear-gradient(180deg, rgba(255,240,198,0.42), rgba(255,198,140,0.30))',
      S12_payday_admire: 'linear-gradient(180deg, rgba(255,232,182,0.42), rgba(145,95,60,0.32))',
      S14_clothes_thrown_action: 'linear-gradient(180deg, rgba(235,88,68,0.42), rgba(28,16,32,0.64))',
      S15_tatay_rage_cu: 'linear-gradient(180deg, rgba(255,95,60,0.48), rgba(45,14,18,0.66))',
      S16_crouch_cry_cliff: 'linear-gradient(180deg, rgba(64,118,215,0.54), rgba(8,14,34,0.72))',
    };
    const moodGradeMap = {
      warm_dim: 'linear-gradient(180deg, rgba(255,190,120,0.45), rgba(65,30,15,0.55))',
      night: 'linear-gradient(180deg, rgba(72,126,225,0.50), rgba(12,24,52,0.62))',
      office_cool: 'linear-gradient(180deg, rgba(125,195,255,0.36), rgba(22,38,64,0.48))',
      pawn_warm: 'linear-gradient(180deg, rgba(255,215,130,0.40), rgba(56,40,20,0.46))',
      bright_mall: 'linear-gradient(180deg, rgba(255,244,214,0.35), rgba(255,210,165,0.28))',
      warm: 'linear-gradient(180deg, rgba(255,210,145,0.40), rgba(100,60,25,0.35))',
    };
    grade.style.background = shotGradeMap[active.id] ?? moodGradeMap[active.mood] ?? 'transparent';
  }
  if (halation) {
    const halMap = {
      night: ['radial-gradient(circle at 54% 34%, rgba(255,190,110,0.48) 0%, rgba(110,165,255,0.16) 36%, rgba(0,0,0,0) 70%)', '0.20'],
      bright_mall: ['radial-gradient(circle at 50% 24%, rgba(255,248,220,0.55) 0%, rgba(255,220,170,0.18) 38%, rgba(0,0,0,0) 72%)', '0.22'],
      warm_dim: ['radial-gradient(circle at 50% 34%, rgba(255,204,132,0.45) 0%, rgba(255,165,90,0.12) 34%, rgba(0,0,0,0) 68%)', '0.16'],
      office_cool: ['radial-gradient(circle at 50% 28%, rgba(210,235,255,0.42) 0%, rgba(255,205,140,0.14) 36%, rgba(0,0,0,0) 70%)', '0.15'],
      pawn_warm: ['radial-gradient(circle at 50% 30%, rgba(255,224,150,0.42) 0%, rgba(134,239,172,0.10) 38%, rgba(0,0,0,0) 70%)', '0.16'],
    };
    const [bg, op] = halMap[active.mood] ?? ['radial-gradient(circle at 50% 34%, rgba(255,214,150,0.42) 0%, rgba(0,0,0,0) 68%)', '0.15'];
    halation.style.background = bg;
    halation.style.opacity = active.id === 'S15_tatay_rage_cu' ? '0.24' : op;
  }
  updateFilmGrain(t);

  // Subtle fast cut-dip transition on major location/time jumps
  const flash = document.getElementById('cut-flash');
  if (flash) {
    const isJump = ['S05_growup_street', 'S06_office_wide', 'S09_pawn_arrive', 'S11_payday_mall_walk', 'S13_arrive_home_tension'].includes(active.id);
    flash.style.opacity = isJump && localT < 0.085 ? String(Math.max(0, (1 - localT / 0.085) * 0.55)) : '0';
  }

  // Opening badge
  const badge = document.getElementById('part-badge');
  badge.style.opacity = t < 2.2 ? String(Math.min(1, (2.2 - t) * 2.5)) : '0';

  // Ending smash-cut blackout
  const blk = document.getElementById('blackout');
  blk.style.opacity = active.blackout ? String(Math.max(0, Math.min(1, (t - (active.end - 0.30)) / 0.24))) : '0';

  updateCaptions(t, episode.keywords ?? []);
  renderer.render(scene, camera);
};

// =========================================================================
// STRICT AUTOMATED SCENE, MATERIAL, FRUSTUM & MOTION QA HOOK (PROJECT.md §5)
// =========================================================================
function isVisibleInTree(obj) {
  let cur = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

window.__qaInspectScene = function (t) {
  window.setFrame(t);
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);

  const active = getActiveShot(t);
  const activeGrp = allSets[active.set];
  const isExterior = active.set === 'street_night' || active.set === 'house_porch';

  const solidColorMaterials = [];
  const missingBumpOrRough = [];
  const rigRoughnessViolations = [];
  let meshesCasting = 0;
  let meshesReceiving = 0;
  let hasCeiling = isExterior;

  const box = new THREE.Box3();
  const sz = new THREE.Vector3();

  scene.traverse((obj) => {
    if (!obj.isMesh || !isVisibleInTree(obj)) return;
    if (obj.castShadow) meshesCasting++;
    if (obj.receiveShadow) meshesReceiving++;

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const isChar = Boolean(obj.userData?.isCharacterRig);

    if (isChar) {
      mats.forEach((m) => {
        if (!m || !m.isMeshStandardMaterial) return;
        if (m.roughness < 0.88 - 1e-4 || m.metalness > 0.01 + 1e-4) {
          rigRoughnessViolations.push({
            name: obj.name || obj.parent?.name || 'rig_mesh',
            roughness: Number(m.roughness.toFixed(3)),
            metalness: Number(m.metalness.toFixed(3)),
          });
        }
      });
      return;
    }

    // Ceiling check for interior sets (large horizontal mesh overhead y >= 4.8)
    if (!isExterior && !hasCeiling) {
      box.setFromObject(obj);
      box.getSize(sz);
      if (box.min.y >= 4.6 && sz.x >= 8 && sz.z >= 8) {
        hasCeiling = true;
      }
    }

    const objAllowed = Boolean(obj.userData?.allowEmissiveSolid);
    mats.forEach((m) => {
      if (!m) return;
      const isStdOrBasic = m.isMeshStandardMaterial || m.isMeshBasicMaterial;
      if (!isStdOrBasic) return;
      const allowed = objAllowed || Boolean(m.userData?.allowEmissiveSolid);
      if (!allowed && !m.map) {
        box.setFromObject(obj);
        box.getSize(sz);
        solidColorMaterials.push({
          name: obj.name || obj.geometry?.type || 'mesh',
          matType: m.type,
          color: m.color ? '#' + m.color.getHexString() : '',
          maxDim: Number(Math.max(sz.x, sz.y, sz.z).toFixed(3)),
        });
      }
      // Strict PBR detail-map check for ALL visible opaque non-emissive meshes maxDim >= 0.4m
      if (
        m.isMeshStandardMaterial &&
        !allowed &&
        !m.transparent &&
        !m.emissiveMap &&
        (!m.bumpMap || !m.roughnessMap)
      ) {
        box.setFromObject(obj);
        box.getSize(sz);
        if (Math.max(sz.x, sz.y, sz.z) >= 0.4) {
          missingBumpOrRough.push({
            name: obj.name || obj.geometry?.type || 'mesh',
            maxDim: Number(Math.max(sz.x, sz.y, sz.z).toFixed(3)),
            hasBump: Boolean(m.bumpMap),
            hasRough: Boolean(m.roughnessMap),
          });
        }
      }
    });
  });

  // Interior upper-center backdrop raycast check (prevents bare void reverse shots like old S07!)
  const interiorBackdropCheck = { checked: !isExterior, raysTotal: 3, raysHit: 3, hasVisibleFrontWall: true, hits: [] };
  if (!isExterior && activeGrp) {
    const rayTargets = [];
    activeGrp.traverse((obj) => {
      if (!obj.isMesh || !isVisibleInTree(obj)) return;
      if (obj.userData?.isCharacterRig || obj.userData?.isSkyDome) return;
      const ms = Array.isArray(obj.material) ? obj.material : [obj.material];
      if (ms.some((m) => m && !m.transparent)) rayTargets.push(obj);
    });
    const rc = new THREE.Raycaster();
    const probes = [
      new THREE.Vector2(0.0, 0.36),
      new THREE.Vector2(-0.28, 0.40),
      new THREE.Vector2(0.28, 0.40),
    ];
    let hitCnt = 0;
    const hitInfo = [];
    for (const ndc of probes) {
      rc.setFromCamera(ndc, camera);
      const hits = rc.intersectObjects(rayTargets, false);
      if (hits.length > 0) {
        hitCnt++;
        hitInfo.push({ ndc: [ndc.x, ndc.y], dist: Number(hits[0].distance.toFixed(2)), obj: hits[0].object.name || hits[0].object.geometry?.type || 'mesh' });
      } else {
        hitInfo.push({ ndc: [ndc.x, ndc.y], dist: null, obj: 'VOID' });
      }
    }
    interiorBackdropCheck.raysHit = hitCnt;
    interiorBackdropCheck.hasVisibleFrontWall = hitCnt >= 2;
    interiorBackdropCheck.hits = hitInfo;
  }

  // Actor NDC & subtitle-band checks
  const actorNdc = [];
  const v = new THREE.Vector3();
  const abox = new THREE.Box3();
  const corners = Array.from({ length: 8 }, () => new THREE.Vector3());

  for (const [id, mesh] of Object.entries(actorMap)) {
    if (!mesh.visible) continue;
    abox.setFromObject(mesh);
    const { min, max } = abox;
    corners[0].set(min.x, min.y, min.z);
    corners[1].set(min.x, min.y, max.z);
    corners[2].set(min.x, max.y, min.z);
    corners[3].set(min.x, max.y, max.z);
    corners[4].set(max.x, min.y, min.z);
    corners[5].set(max.x, min.y, max.z);
    corners[6].set(max.x, max.y, min.z);
    corners[7].set(max.x, max.y, max.z);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const c of corners) {
      c.project(camera);
      minX = Math.min(minX, c.x);
      maxX = Math.max(maxX, c.x);
      minY = Math.min(minY, c.y);
      maxY = Math.max(maxY, c.y);
    }
    const headObj = mesh.userData?.parts?.head ?? mesh;
    headObj.getWorldPosition(v);
    const camSpaceZ = v.clone().applyMatrix4(camera.matrixWorldInverse).z;
    const headDepth = -camSpaceZ; // > 0 means in front of camera
    v.project(camera);
    const headScreenYPct = (1 - v.y) * 50; // 0 = top, 73 = subtitle band center, 100 = bottom
    const inFrustum = headDepth > 0.1 && Math.abs(v.x) <= 0.96 && v.y >= -0.98 && v.y <= 0.98;
    const overlapsSubtitleBand = headDepth > 0.1 && headScreenYPct >= 66 && headScreenYPct <= 80;
    actorNdc.push({
      id,
      minX: Number(minX.toFixed(3)),
      maxX: Number(maxX.toFixed(3)),
      minY: Number(minY.toFixed(3)),
      maxY: Number(maxY.toFixed(3)),
      headX: Number(v.x.toFixed(3)),
      headY: Number(v.y.toFixed(3)),
      headZ: Number(headDepth.toFixed(3)),
      headScreenYPct: Number(headScreenYPct.toFixed(1)),
      visible: true,
      inFrustum,
      overlapsSubtitleBand,
    });
  }

  // Motion fingerprint across actors (incl. secondary joints!) AND strictly VISIBLE ambient props/lights!
  const r = (n) => (typeof n === 'number' && Number.isFinite(n) ? Number(n.toFixed(4)) : 0);
  const bg = {};
  const h = setHandles[active.set] ?? {};
  if (h.doorPivot && isVisibleInTree(h.doorPivot)) bg.doorY = r(h.doorPivot.rotation.y);
  if (h.clockHandles?.secondHand && isVisibleInTree(h.clockHandles.secondHand)) bg.clockSec = r(h.clockHandles.secondHand.rotation.z);
  if (h.clockHandles?.minuteHand && isVisibleInTree(h.clockHandles.minuteHand)) bg.clockMin = r(h.clockHandles.minuteHand.rotation.z);
  if (h.frontClockHandles?.secondHand && isVisibleInTree(h.frontClockHandles.secondHand)) bg.frontClockSec = r(h.frontClockHandles.secondHand.rotation.z);
  if (h.frontClockHandles?.minuteHand && isVisibleInTree(h.frontClockHandles.minuteHand)) bg.frontClockMin = r(h.frontClockHandles.minuteHand.rotation.z);
  if (h.lampLight && isVisibleInTree(h.lampLight)) bg.lampI = r(h.lampLight.intensity);
  if (h.tvGlow && isVisibleInTree(h.tvGlow)) bg.tvI = r(h.tvGlow.intensity);
  if (h.flickerLight && isVisibleInTree(h.flickerLight)) bg.flickerI = r(h.flickerLight.intensity);
  if (h.monitors?.[0]) bg.monitor0I = r(h.monitors[0].emissiveIntensity);
  if (h.trafficStreaks?.[0]?.mesh && isVisibleInTree(h.trafficStreaks[0].mesh)) bg.officeTraffic0X = r(h.trafficStreaks[0].mesh.position.x);
  if (h.coolerBubbles?.[0]?.mesh && isVisibleInTree(h.coolerBubbles[0].mesh)) bg.coolerBub0Y = r(h.coolerBubbles[0].mesh.position.y);
  if (h.fanBlades && isVisibleInTree(h.fanBlades)) bg.fanBladeZ = r(h.fanBlades.rotation.z);
  if (h.fanHead && isVisibleInTree(h.fanHead)) bg.fanHeadY = r(h.fanHead.rotation.y);
  if (h.lampPivot && isVisibleInTree(h.lampPivot)) bg.lampPivotZ = r(h.lampPivot.rotation.z);
  if (h.ceilingFan && isVisibleInTree(h.ceilingFan)) bg.ceilFanY = r(h.ceilingFan.rotation.y);
  if (h.laptop && isVisibleInTree(h.laptop)) bg.laptopZ = r(h.laptop.position.z);
  if (h.cashStack && isVisibleInTree(h.cashStack)) bg.cashZ = r(h.cashStack.position.z);
  if (h.cctvLed) bg.cctvLedI = r(h.cctvLed.emissiveIntensity);
  if (h.lanternLight && isVisibleInTree(h.lanternLight)) bg.lanternI = r(h.lanternLight.intensity);
  if (h.moths?.[0]?.mesh && isVisibleInTree(h.moths[0].mesh)) bg.moth0 = [r(h.moths[0].mesh.position.x), r(h.moths[0].mesh.position.y), r(h.moths[0].mesh.position.z)];
  if (h.puddles?.[0]?.ripple && isVisibleInTree(h.puddles[0].ripple)) bg.puddle0 = r(h.puddles[0].ripple.scale.x);
  if (h.beacons?.[0]) bg.beacon0 = r(h.beacons[0].emissiveIntensity);
  if (h.traffic?.[0]?.grp && isVisibleInTree(h.traffic[0].grp)) bg.traffic0Z = r(h.traffic[0].grp.position.z);
  if (h.pennants?.[0] && isVisibleInTree(h.pennants[0])) bg.pennant0 = r(h.pennants[0].rotation.x);
  if (h.racks?.[0]?.userData?.hangers?.[0] && isVisibleInTree(h.racks[0].userData.hangers[0])) bg.hanger0 = r(h.racks[0].userData.hangers[0].rotation.z);
  if (h.plants?.[0]?.userData?.leafGroup && isVisibleInTree(h.plants[0].userData.leafGroup)) bg.plant0 = r(h.plants[0].userData.leafGroup.rotation.z);
  if (h.plant?.userData?.leafGroup && isVisibleInTree(h.plant.userData.leafGroup)) bg.plantLeafZ = r(h.plant.userData.leafGroup.rotation.z);
  if (h.rainGroup?.children?.[0] && isVisibleInTree(h.rainGroup)) bg.rain0Y = r(h.rainGroup.children[0].position.y);
  if (h.mugSteam?.children?.[0] && isVisibleInTree(h.mugSteam)) bg.mugSteam0Y = r(h.mugSteam.children[0].position.y);
  if (h.riceSteam?.children?.[0] && isVisibleInTree(h.riceSteam)) bg.riceSteam0Y = r(h.riceSteam.children[0].position.y);
  if (h.curtain && isVisibleInTree(h.curtain)) bg.curtainZ = r(h.curtain.rotation.z);
  if (h.curtains?.left && isVisibleInTree(h.curtains.left)) bg.curtainLZ = r(h.curtains.left.rotation.z);
  if (active.set === 'house_porch' && flyingClothes?.visible && flyingClothes?.items?.[0]?.mesh) {
    bg.cloth0 = [
      r(flyingClothes.items[0].mesh.position.x),
      r(flyingClothes.items[0].mesh.position.y),
      r(flyingClothes.items[0].mesh.position.z),
    ];
  }
  if (motesWarm?.visible && motesWarm?.children?.[0]) bg.mote0Y = r(motesWarm.children[0].position.y);
  if (motesCool?.visible && motesCool?.children?.[0]) bg.moteCool0Y = r(motesCool.children[0].position.y);

  const actorsFp = {};
  for (const [id, mesh] of Object.entries(actorMap)) {
    if (!mesh.visible) continue;
    const pts = mesh.userData?.parts ?? {};
    actorsFp[id] = {
      pos: [r(mesh.position.x), r(mesh.position.y), r(mesh.position.z)],
      armR: r(pts.armR?.rotation?.x ?? 0),
      armL: r(pts.armL?.rotation?.x ?? 0),
      elbowR: r(pts.elbowR?.rotation?.x ?? 0),
      elbowL: r(pts.elbowL?.rotation?.x ?? 0),
      wristR: r(pts.wristR?.rotation?.x ?? 0),
      wristL: r(pts.wristL?.rotation?.x ?? 0),
      kneeR: r(pts.kneeR?.rotation?.x ?? 0),
      kneeL: r(pts.kneeL?.rotation?.x ?? 0),
      ankleR: r(pts.ankleR?.rotation?.x ?? 0),
      ankleL: r(pts.ankleL?.rotation?.x ?? 0),
      headY: r(pts.head?.rotation?.y ?? 0),
      hairZ: r(pts.hairPivot?.rotation?.z ?? 0),
      torsoX: r(pts.torsoPivot?.rotation?.x ?? 0),
    };
  }

  return {
    shotId: active.id,
    firstShotId: shotWindows[0]?.id ?? '',
    frameZeroShotId: shotWindows[0] ? getActiveShot(0)?.id ?? '' : '',
    set: active.set,
    time: Number(t.toFixed(3)),
    solidColorMaterials,
    missingBumpOrRough,
    interiorBackdropCheck,
    actorNdc,
    shadowStats: {
      keyCastShadow: Boolean(key.castShadow),
      mapSizeW: key.shadow.mapSize.x,
      mapSizeH: key.shadow.mapSize.y,
      meshesCasting,
      meshesReceiving,
    },
    setHasCeiling: hasCeiling,
    rigRoughnessViolations,
    motionFingerprint: { background: bg, actors: actorsFp },
  };
};
