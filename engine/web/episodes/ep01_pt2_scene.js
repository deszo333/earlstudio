import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { buildR6V4 } from '../archetypes/r6_v4.js';
import { applyActionPose, easeOutCubic, backOut, dampedSpring } from '../core/animator.js';
import {
  buildRainSystem,
  getImpactShake,
  buildAmbientMotes,
} from '../core/story_fx.js';
import {
  makeDecalMat,
  makeFabricMat,
  makeGlassMat,
  makeMetalMat,
  makePaperMat,
  makeSignTex,
  makeEmissiveSolidMat,
  enableSetShadows,
} from '../core/pbr_textures.js';
import { buildDetailedCityStreet } from '../environments/detailed_city_kit.js';
import {
  buildHouseInterior,
  buildOfficeWorkplace,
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
  mkPanel(18, 18, 0xdbeafe, [0, 8, 0], [Math.PI / 2, 0, 0]);
  mkPanel(18, 18, 0x3b302a, [0, -6, 0], [-Math.PI / 2, 0, 0]);
  mkPanel(14, 10, 0xffdfb0, [8, 2, 0], [0, -Math.PI / 2, 0]);
  mkPanel(14, 10, 0x6ea8fe, [-8, 2, 0], [0, Math.PI / 2, 0]);
  mkPanel(14, 10, 0xfff0d4, [0, 2, -8], [0, 0, 0]);
  mkPanel(14, 10, 0x94a3b8, [0, 2, 8], [0, Math.PI, 0]);

  const rt = pmrem.fromScene(envScene, 0.04);
  scene.environment = rt.texture;
  scene.environmentIntensity = 0.30;
  pmrem.dispose();
})();

// 3-Point Filmic Lighting Rig + 2048x2048 Soft Shadows + Hazard Corner Accent
const hemi = new THREE.HemisphereLight(0xa4b8e0, 0x453b36, 1.0);
const key = new THREE.DirectionalLight(0xffe6cc, 1.18);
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

const rim = new THREE.DirectionalLight(0x8ec5ff, 0.78);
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

// Filmic ambient dust motes
const motesWarm = buildAmbientMotes(26, 0xffe6b0, { x: 8, y: 4.5, z: 8 });
const motesCool = buildAmbientMotes(24, 0xbae6fd, { x: 8, y: 4.5, z: 8 });
scene.add(motesWarm, motesCool);

// Deterministic 3% animated film grain canvas (pure f(t) — multi-worker safe!)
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
// CUSTOM TEXTURED PBR HERO PROPS (ZERO solid colors!)
// =========================================================================
function buildHazardSedan(parentGroup) {
  const car = new THREE.Group();
  car.name = 'hazard_sedan';

  const bodyMat = makeMetalMat('#283448', { roughnessVal: 132 });
  const trimMat = makeMetalMat('#181f2c', { roughnessVal: 165 });
  const glassMat = makeGlassMat({ tint: '#1b2838', opacity: 0.72 });
  const tireMat = makeFabricMat('#1c1e22', { weave: 'plain' });
  const rimMat = makeMetalMat('#9ca3af', { roughnessVal: 110 });

  // Lower chassis
  const chassis = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.72, 4.45, 2, 0.08), bodyMat);
  chassis.position.set(0, 0.68, 0);
  car.add(chassis);

  // Cabin greenhouse
  const cabin = new THREE.Mesh(new RoundedBoxGeometry(1.88, 0.68, 2.35, 2, 0.10), bodyMat);
  cabin.position.set(0, 1.32, 0.25);
  car.add(cabin);

  // Windshield & rear glass
  const windF = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.56), glassMat);
  windF.position.set(0, 1.30, -0.94);
  windF.rotation.set(-0.22, Math.PI, 0);
  car.add(windF);

  const windB = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.50), glassMat);
  windB.position.set(0, 1.30, 1.44);
  windB.rotation.set(0.22, 0, 0);
  car.add(windB);

  // Side windows
  [-0.95, 0.95].forEach((sx) => {
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 0.44), glassMat);
    sw.position.set(sx, 1.31, 0.22);
    sw.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    car.add(sw);
  });

  // Bumpers & front grille
  const bumpF = new THREE.Mesh(new RoundedBoxGeometry(2.22, 0.22, 0.22, 2, 0.04), trimMat);
  bumpF.position.set(0, 0.42, -2.22);
  const bumpB = new THREE.Mesh(new RoundedBoxGeometry(2.22, 0.22, 0.22, 2, 0.04), trimMat);
  bumpB.position.set(0, 0.42, 2.22);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.24, 0.06), trimMat);
  grille.position.set(0, 0.64, -2.24);
  car.add(bumpF, bumpB, grille);

  // Front license plate (procedural canvas sign!)
  const plateTex = makeSignTex('NQX 482', '', { bg: '#f1f5f9', fg: '#0f172a', border: '#334155', w: 256, h: 128 });
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.26),
    makeDecalMat(plateTex, { roughness: 0.72 }),
  );
  plate.position.set(0, 0.42, -2.345);
  plate.rotation.y = Math.PI;
  car.add(plate);

  // 4 grounded wheels with rims
  const wheelPositions = [
    [-1.08, 0.36, -1.32],
    [ 1.08, 0.36, -1.32],
    [-1.08, 0.36,  1.32],
    [ 1.08, 0.36,  1.32],
  ];
  wheelPositions.forEach(([wx, wy, wz]) => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, wy, wz);
    const rimMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.28, 12), rimMat);
    rimMesh.rotation.z = Math.PI / 2;
    rimMesh.position.set(wx, wy, wz);
    car.add(tire, rimMesh);
  });

  // Glowing headlights (tiny emissive bulbs allowed!) + warm cone lights
  const headMat = makeEmissiveSolidMat(0xfff1c9, 2.2);
  const headMeshes = [];
  [-0.78, 0.78].forEach((hx) => {
    const hm = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.16, 0.08, 2, 0.02), headMat);
    hm.userData.allowEmissiveSolid = true;
    hm.position.set(hx, 0.72, -2.23);
    car.add(hm);
    headMeshes.push(hm);
  });
  const headLightL = new THREE.PointLight(0xffe8b8, 3.4, 12, 1.35);
  headLightL.position.set(-0.65, 0.75, -2.65);
  const headLightR = new THREE.PointLight(0xffe8b8, 3.4, 12, 1.35);
  headLightR.position.set(0.65, 0.75, -2.65);
  car.add(headLightL, headLightR);

  // Pulsing amber hazard blinkers (front corners + rear!)
  const hazMat = makeEmissiveSolidMat(0xff8c1a, 2.4);
  const hazBulbs = [];
  [[-0.98, 0.72, -2.20], [0.98, 0.72, -2.20], [-0.95, 0.78, 2.22], [0.95, 0.78, 2.22]].forEach(([bx, by, bz]) => {
    const bm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.08), hazMat);
    bm.userData.allowEmissiveSolid = true;
    bm.position.set(bx, by, bz);
    car.add(bm);
    hazBulbs.push(bm);
  });

  // Taillights
  const tailMat = makeEmissiveSolidMat(0xff2e2e, 1.9);
  [-0.72, 0.72].forEach((tx) => {
    const tm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.07), tailMat);
    tm.userData.allowEmissiveSolid = true;
    tm.position.set(tx, 0.78, 2.23);
    car.add(tm);
  });

  const hazardGlow = new THREE.PointLight(0xff5e1a, 0.0, 14, 1.35);
  hazardGlow.position.set(-0.2, 1.25, -2.95);
  car.add(hazardGlow);

  car.position.set(1.65, 0.04, -10.55);
  car.rotation.y = 0.56;
  enableSetShadows(car);
  car.visible = false;
  parentGroup.add(car);

  return {
    car,
    hazMat,
    hazBulbs,
    hazardGlow,
    headLightL,
    headLightR,
  };
}

function makeBottleProp() {
  const g = new THREE.Group();
  const glassMat = makeMetalMat('#5c2e12', { roughnessVal: 96 });
  const labelTex = makeSignTex('GIN', '40%', { bg: '#f4efe6', fg: '#7f1d1d', border: '#b45309', w: 128, h: 128 });
  const labelMat = makeDecalMat(labelTex, { roughness: 0.85 });
  const capMat = makeMetalMat('#dc2626', { roughnessVal: 130 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.115, 0.36, 14), glassMat);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.116, 0.15, 14, 1, true), labelMat);
  label.position.y = -0.02;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.095, 0.16, 12), glassMat);
  neck.position.y = 0.25;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.055, 12), capMat);
  cap.position.y = 0.34;

  g.add(body, label, neck, cap);
  g.position.set(0.0, -0.08, 0.12);
  g.rotation.set(0.55, 0, -0.18);
  return g;
}

function makeBackpackProp() {
  const g = new THREE.Group();
  const mainMat = makeFabricMat('#facc15', { weave: 'plain' });
  const pocketMat = makeFabricMat('#ec4899', { weave: 'plain' });
  const strapMat = makeFabricMat('#db2777', { weave: 'plain' });

  const pack = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.78, 0.34, 2, 0.07), mainMat);
  pack.castShadow = true;
  const pocket = new THREE.Mesh(new RoundedBoxGeometry(0.50, 0.36, 0.14, 2, 0.05), pocketMat);
  pocket.position.set(0, -0.14, -0.18);
  const flap = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.16, 0.32, 2, 0.04), strapMat);
  flap.position.set(0, 0.34, -0.02);
  g.add(pack, pocket, flap);
  g.position.set(0, 0.06, -0.44);
  return g;
}

// =========================================================================
// 4 FULL-BLOWN DETAILED LIVING ENVIRONMENTS
// =========================================================================
const grpHousePorch = new THREE.Group();
const grpOffice = new THREE.Group();
const grpStreetNight = new THREE.Group();
const grpHouseInterior = new THREE.Group();

const houseInt = buildHouseInterior(grpHouseInterior);
const streetInt = buildDetailedCityStreet(grpStreetNight);
const officeInt = buildOfficeWorkplace(grpOffice);

// Subtle night drizzle on street_night
const streetRain = buildRainSystem(grpStreetNight, { count: 44, areaX: 12, areaZ: 16, centerZ: -6.5, maxY: 7.5, opacity: 0.28 });

// Stopped hazard sedan for S12-S16 corner reveal
const hazardSedan = buildHazardSedan(grpStreetNight);

// House Front Porch sits behind curb z = -5.0 on the Detailed Night Street
buildDetailedCityStreet(grpHousePorch);
const porchInt = buildHouseFrontPorch(grpHousePorch);

const allSets = {
  house_porch: grpHousePorch,
  office_workplace: grpOffice,
  street_night: grpStreetNight,
  house_interior: grpHouseInterior,
};
const setHandles = {
  house_porch: porchInt,
  office_workplace: officeInt,
  street_night: streetInt,
  house_interior: houseInt,
};
Object.values(allSets).forEach((g) => { g.visible = false; scene.add(g); });

// =========================================================================
// DISTINCT CUSTOM-DRESSED CAST (LOCKED r6_v4 + Clean v4.2 Mouths, Zero Tongues!)
// =========================================================================
const anakCasual = buildR6V4('human', 'scared', {}, {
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

const anakOffice = buildR6V4('human', 'exhausted', {}, {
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

const bunso = buildR6V4('baby', 'happy', {}, {
  scale: 0.68,
  skinHex: '#e8bc9a',
  hairStyle: 'pigtails',
  hairHex: '#1a1b22',
  outfit: 'school_girl',
  shirtHex: '#f472b6',
  accentHex: '#fde047',
  pantsHex: '#be185d',
  shoeHex: '#f5cb5c',
});

const tatay = buildR6V4('human', 'exhausted', {}, {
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

const boss = buildR6V4('human', 'angry', {}, {
  scale: 1.08,
  skinHex: '#d4a37f',
  hairStyle: 'clerk_neat',
  hairHex: '#22262e',
  outfit: 'clerk_vest',
  shirtHex: '#1e293b',
  accentHex: '#dc2626',
  pantsHex: '#0f172a',
  shoeHex: '#0f172a',
});

const neighbor1 = buildR6V4('human', 'sad', {}, {
  scale: 0.96,
  skinHex: '#d8a682',
  hairStyle: 'long_hair',
  hairHex: '#2c221d',
  outfit: 'office_polo',
  shirtHex: '#86efac',
  accentHex: '#f8fafc',
  pantsHex: '#334155',
});

const neighbor2 = buildR6V4('human', 'neutral', {}, {
  scale: 1.02,
  skinHex: '#c8916b',
  hairStyle: 'cap',
  capHex: '#475569',
  outfit: 'sando_tatay',
  shirtHex: '#e2e8f0',
  overshirtHex: '#334155',
  pantsHex: '#1e293b',
});

// Visually DISTINCT other child for the "HINDI SIYA" twist (blue tee + cap, NOT pink pigtails!)
const otherKid = buildR6V4('baby', 'exhausted', {}, {
  scale: 0.70,
  skinHex: '#d49d76',
  hairStyle: 'cap',
  capHex: '#0ea5e9',
  outfit: 'baby_overalls',
  shirtHex: '#38bdf8',
  accentHex: '#1e3a8a',
  pantsHex: '#1e3a8a',
  shoeHex: '#334155',
});

const actorMap = {
  anak_casual: anakCasual,
  anak_office: anakOffice,
  bunso,
  tatay,
  boss,
  neighbor1,
  neighbor2,
  other_kid: otherKid,
};

// Tag all r6_v4 meshes BEFORE attaching hand/back props!
Object.values(actorMap).forEach((c) => {
  c.traverse((o) => {
    if (o.isMesh) o.userData.isCharacterRig = true;
  });
  c.visible = false;
  scene.add(c);
});

const tatayBottle = makeBottleProp();
tatayBottle.visible = false;
tatay.userData.rig.handR.add(tatayBottle);

const bunsoBag = makeBackpackProp();
bunsoBag.visible = false;
(bunso.userData.parts?.torsoPivot || bunso).add(bunsoBag);

// =========================================================================
// TIMING, WORD ENVELOPE & LOCKED SUBTITLES (earl_bold_gold_pop)
// =========================================================================
let episode = null;
let timings = null;
let lineMap = {};
let shotWindows = [];
let capChunks = [];
let lastCapKey = '';

function cleanWord(str) {
  return String(str || '').toUpperCase().replace(/[^A-Z0-9Ñ]/g, '');
}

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
  wrap.style.transform = 'translateY(-50%)';
  const maxW = 972;
  const sw = wrap.scrollWidth;
  if (sw > maxW) {
    const sc = Math.max(0.68, maxW / sw);
    wrap.style.transform = `translateY(-50%) scale(${sc.toFixed(3)})`;
  }
}

const FILIPINO_WORD_SYNONYMS = {
  DI: ['HINDI'],
  HINDI: ['DI'],
  NUNG: ['NOONG'],
  NOONG: ['NUNG'],
  YUNG: ['IYONG'],
  IYONG: ['YUNG'],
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

  for (const [name, grp] of Object.entries(allSets)) {
    grp.visible = active.set === name;
  }
  const isExterior = active.set === 'street_night' || active.set === 'house_porch';
  setShadowFrustum(isExterior);

  // Live ambient motion hook
  const activeHandle = setHandles[active.set];
  const activeGroup = allSets[active.set];
  if (activeGroup?.userData?.updateAmbient) {
    activeGroup.userData.updateAmbient(t, rawU, { shotId: active.id, localT, dur });
  } else if (activeHandle?.updateAmbient) {
    activeHandle.updateAmbient(t, rawU, { shotId: active.id, localT, dur });
  }

  motesWarm.visible = active.mood !== 'office_cool';
  motesCool.visible = active.mood === 'office_cool';
  if (motesWarm.visible) motesWarm.userData.update(t);
  if (motesCool.visible) motesCool.userData.update(t);
  if (active.set === 'street_night') {
    streetRain.userData.update(t);
  }

  // Toggle hazard sedan & pulsing amber hazard blinkers (S12-S16)
  const showHazard = Boolean(active.show_hazard_scene && active.set === 'street_night');
  hazardSedan.car.visible = showHazard;
  if (showHazard) {
    const pulse = Math.sin(t * 7.2) > -0.15 ? 1.0 : 0.12;
    hazardSedan.hazMat.emissiveIntensity = 1.2 + pulse * 4.0;
    hazardSedan.hazardGlow.intensity = 2.4 + pulse * 6.5;
    hazardSedan.headLightL.intensity = 5.2;
    hazardSedan.headLightR.intensity = 5.2;
  } else {
    hazardSedan.hazardGlow.intensity = 0;
  }

  // Hinged Porch Door (wide open dark hook!)
  if (active.set === 'house_porch' && porchInt?.doorPivot) {
    if (active.id === 'S01_open_door_hook') {
      porchInt.doorPivot.rotation.y = -1.08 + Math.sin(t * 1.4) * 0.03;
    } else if (active.id === 'S02_door_ajar_reveal') {
      porchInt.doorPivot.rotation.y = lerp(-1.02, -1.24, easeOutCubic(clamp01(rawU * 1.4)));
    } else {
      porchInt.doorPivot.rotation.y = -0.95 + Math.sin(t * 0.9) * 0.02;
    }
  }

  // Hinged Interior Door (swings wide open as Anak rushes in!)
  if (active.set === 'house_interior' && houseInt?.doorPivot) {
    if (active.id === 'S08_run_inside_empty') {
      houseInt.doorPivot.rotation.y = lerp(0.25, 1.15, backOut(clamp01(rawU * 2.6)));
    } else {
      houseInt.doorPivot.rotation.y = 1.12 + dampedSpring(localT, 3.0, 5.2) * 0.06;
    }
  }

  // Filmic Lighting Mood Presets
  officeDeskWarm.intensity = 0;
  moonRim.intensity = 0;
  if (active.mood === 'night') {
    scene.background = new THREE.Color(0x0b1426);
    scene.fog = new THREE.Fog(0x0d172c, 18, 72);
    hemi.color.set(0x7da4e6); hemi.groundColor.set(0x282124); hemi.intensity = showHazard ? 0.72 : 0.88;
    key.color.set(showHazard ? 0xffc896 : 0xffd29a); key.intensity = showHazard ? 0.88 : 1.02;
    key.position.set(4, 13, 8);
    rim.color.set(0x5fa8ff); rim.intensity = 1.2;
    rim.position.set(-9, 10, 6);
    moonRim.color.set(0x73bcff); moonRim.intensity = 0.85;
    faceFill.color.set(showHazard ? 0xffd2a8 : 0xd4e6ff);
    faceFill.intensity = showHazard ? 1.55 : 1.45;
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
    officeDeskWarm.intensity = 2.45;
    faceFill.color.set(0xffe2be); faceFill.intensity = 1.75;
  }

  // Smooth cinematic camera (ZERO continuous shake! Decaying impact punches ONLY!)
  let imp = { x: 0, y: 0 };
  if ((active.impact ?? 0) > 0) {
    const rawImp = getImpactShake(active.impact_kind ?? 'slam', localT, active.impact_dur ?? 0.28);
    const scaleImp = (active.impact / 0.035);
    imp = { x: rawImp.x * scaleImp, y: rawImp.y * scaleImp };
  }
  camera.fov = active.fov ?? 52;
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
  faceFill.position.set(cx, cy + 0.65, cz + 0.45);

  const voEnv = getWordEnergy(t);

  // Reset attached props
  tatayBottle.visible = false;
  bunsoBag.visible = false;

  // Update ALL actors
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
    mesh.rotation.set(spec.rot_x ?? 0, spec.rot_y ?? 0, spec.rot_z ?? 0);

    const moveDist = spec.to
      ? Math.hypot(spec.to[0] - spec.pos[0], (spec.to[1] ?? 0) - (spec.pos[1] ?? 0), spec.to[2] - spec.pos[2])
      : 0;
    const isActorSpeaking = Boolean(spec.speak && voEnv.speaking);
    const actorTalk = isActorSpeaking ? voEnv.talk : 0;

    if (spec.lying) { mesh.rotation.z = (spec.rot_z ?? 1.52) + Math.sin(t * 2.6) * 0.012; } else {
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
    }

    if (id === 'tatay' && spec.prop === 'bottle') tatayBottle.visible = true;
    if (id === 'bunso' && spec.prop === 'backpack') bunsoBag.visible = true;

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

  // Emotional color-grade arc
  const grade = document.getElementById('grade');
  const halation = document.getElementById('halation');
  if (grade) {
    const shotGradeMap = {
      S03_flashback_office: 'linear-gradient(180deg, rgba(165,195,235,0.40), rgba(55,62,82,0.52))',
      S04_boss_scold: 'linear-gradient(180deg, rgba(155,180,220,0.36), rgba(45,42,60,0.54))',
      S05_no_choice_cu: 'linear-gradient(180deg, rgba(130,158,215,0.42), rgba(30,36,56,0.60))',
      S12_hazard_reveal: 'linear-gradient(180deg, rgba(255,115,65,0.44), rgba(14,18,36,0.68))',
      S13_anak_freeze_shock: 'linear-gradient(180deg, rgba(255,90,55,0.48), rgba(18,12,26,0.70))',
      S14_kneel_tremble: 'linear-gradient(180deg, rgba(235,105,65,0.44), rgba(12,18,36,0.72))',
      S15_twist_not_her: 'linear-gradient(180deg, rgba(95,165,255,0.46), rgba(12,20,42,0.68))',
      S16_sprint_cliff: 'linear-gradient(180deg, rgba(64,118,215,0.54), rgba(8,14,34,0.74))',
    };
    const moodGradeMap = {
      warm_dim: 'linear-gradient(180deg, rgba(255,190,120,0.42), rgba(65,30,15,0.55))',
      night: 'linear-gradient(180deg, rgba(72,126,225,0.50), rgba(12,24,52,0.62))',
      office_cool: 'linear-gradient(180deg, rgba(125,195,255,0.36), rgba(22,38,64,0.48))',
    };
    grade.style.background = shotGradeMap[active.id] ?? moodGradeMap[active.mood] ?? 'transparent';
  }
  if (halation) {
    const [bg, op] = showHazard
      ? ['radial-gradient(circle at 60% 42%, rgba(255,140,60,0.45) 0%, rgba(255,70,40,0.16) 36%, rgba(0,0,0,0) 70%)', '0.24']
      : active.mood === 'night'
        ? ['radial-gradient(circle at 54% 34%, rgba(255,190,110,0.45) 0%, rgba(110,165,255,0.16) 36%, rgba(0,0,0,0) 70%)', '0.20']
        : active.mood === 'office_cool'
          ? ['radial-gradient(circle at 50% 28%, rgba(210,235,255,0.42) 0%, rgba(255,205,140,0.14) 36%, rgba(0,0,0,0) 70%)', '0.15']
          : ['radial-gradient(circle at 50% 34%, rgba(255,204,132,0.45) 0%, rgba(255,165,90,0.12) 34%, rgba(0,0,0,0) 68%)', '0.16'];
    halation.style.background = bg;
    halation.style.opacity = op;
  }
  updateFilmGrain(t);

  // Subtle fast cut-dip on major location jumps
  const flash = document.getElementById('cut-flash');
  if (flash) {
    const isJump = ['S03_flashback_office', 'S06_drunk_dad_street', 'S08_run_inside_empty', 'S10_ask_neighbors', 'S11_sprint_street', 'S12_hazard_reveal'].includes(active.id);
    flash.style.opacity = isJump && localT < 0.085 ? String(Math.max(0, (1 - localT / 0.085) * 0.55)) : '0';
  }

  // Opening badge
  const badge = document.getElementById('part-badge');
  badge.style.opacity = t < 2.1 ? String(Math.min(1, (2.1 - t) * 2.5)) : '0';

  // Ending smash-cut blackout
  const blk = document.getElementById('blackout');
  blk.style.opacity = active.blackout ? String(Math.max(0, Math.min(1, (t - (active.end - 0.30)) / 0.24))) : '0';

  updateCaptions(t, episode.keywords ?? []);
  renderer.render(scene, camera);
};

// =========================================================================
// STRICT AUTOMATED SCENE, MATERIAL, FRUSTUM & MOTION QA HOOK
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
    const headDepth = -camSpaceZ;
    v.project(camera);
    const headScreenYPct = (1 - v.y) * 50;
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
  if (h.lanternLight && isVisibleInTree(h.lanternLight)) bg.lanternI = r(h.lanternLight.intensity);
  if (h.moths?.[0]?.mesh && isVisibleInTree(h.moths[0].mesh)) bg.moth0 = [r(h.moths[0].mesh.position.x), r(h.moths[0].mesh.position.y), r(h.moths[0].mesh.position.z)];
  if (h.puddles?.[0]?.ripple && isVisibleInTree(h.puddles[0].ripple)) bg.puddle0 = r(h.puddles[0].ripple.scale.x);
  if (h.beacons?.[0]) bg.beacon0 = r(h.beacons[0].emissiveIntensity);
  if (h.traffic?.[0]?.grp && isVisibleInTree(h.traffic[0].grp)) bg.traffic0Z = r(h.traffic[0].grp.position.z);
  if (h.plants?.[0]?.userData?.leafGroup && isVisibleInTree(h.plants[0].userData.leafGroup)) bg.plant0 = r(h.plants[0].userData.leafGroup.rotation.z);
  if (h.plant?.userData?.leafGroup && isVisibleInTree(h.plant.userData.leafGroup)) bg.plantLeafZ = r(h.plant.userData.leafGroup.rotation.z);
  if (h.rainGroup?.children?.[0] && isVisibleInTree(h.rainGroup)) bg.rain0Y = r(h.rainGroup.children[0].position.y);
  if (h.mugSteam?.children?.[0] && isVisibleInTree(h.mugSteam)) bg.mugSteam0Y = r(h.mugSteam.children[0].position.y);
  if (h.curtains?.left && isVisibleInTree(h.curtains.left)) bg.curtainLZ = r(h.curtains.left.rotation.z);
  if (hazardSedan.car.visible) bg.hazardI = r(hazardSedan.hazardGlow.intensity);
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
