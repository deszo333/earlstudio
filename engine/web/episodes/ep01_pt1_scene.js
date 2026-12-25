import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { buildR6V4 } from '../archetypes/r6_v4.js';
import { applyActionPose } from '../core/animator.js';
import { buildMemoryBubble, buildFlyingClothesSystem, getCameraShake } from '../core/story_fx.js';
import { buildDetailedCityStreet } from '../environments/detailed_city_kit.js';
import {
  buildHouseInterior,
  buildOfficeWorkplace,
  buildStudyDiningRoom,
  buildPawnshopInterior,
  buildMallStoreInterior,
  buildHouseFrontPorch,
} from '../environments/interior_sets_kit.js';

function matte(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0.0, ...extra });
}
function lerp(a, b, t) { return a + (b - a) * t; }
function easeInOut(t) {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1080, 1920, false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.2, 180);

const hemi = new THREE.HemisphereLight(0xa4b8e0, 0x3b3532, 0.95);
const key = new THREE.DirectionalLight(0xffe6cc, 1.08);
key.position.set(10, 16, 12);
key.castShadow = true;
scene.add(hemi, key);

// =========================================================================
// 6 FULL-BLOWN DETAILED ENVIRONMENTS
// =========================================================================
const grpHouseInterior = new THREE.Group();
const grpStreetNight = new THREE.Group();
const grpOffice = new THREE.Group();
const grpStudyDining = new THREE.Group();
const grpPawnshop = new THREE.Group();
const grpMallStore = new THREE.Group();
const grpHousePorch = new THREE.Group();

buildHouseInterior(grpHouseInterior);
buildDetailedCityStreet(grpStreetNight);
buildOfficeWorkplace(grpOffice);
const { fanBlades } = buildStudyDiningRoom(grpStudyDining);
const { laptop, cashStack } = buildPawnshopInterior(grpPawnshop);
buildMallStoreInterior(grpMallStore);

// House Front Porch sits directly on the Detailed Night Street + Flying Clothes System!
buildDetailedCityStreet(grpHousePorch);
buildHouseFrontPorch(grpHousePorch);
const flyingClothes = buildFlyingClothesSystem();
grpHousePorch.add(flyingClothes);

const allSets = {
  house_interior: grpHouseInterior,
  street_night: grpStreetNight,
  office_workplace: grpOffice,
  study_dining: grpStudyDining,
  pawnshop: grpPawnshop,
  mall_store: grpMallStore,
  house_porch: grpHousePorch,
};
Object.values(allSets).forEach((g) => { g.visible = false; scene.add(g); });

// =========================================================================
// DISTINCT CUSTOM-DRESSED CAST (ALL DERIVED FROM LOCKED r6_v4!)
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
Object.values(actorMap).forEach((c) => { c.visible = false; scene.add(c); });

// =========================================================================
// HAND-SOCKET PROPS (Attached directly to animated hands!)
// =========================================================================
function makePhoneProp() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.34, 0.04, 2, 0.01), matte('#1e293b'));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.28), new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));
  scr.position.z = 0.024;
  const glow = new THREE.PointLight(0x7dd3fc, 1.5, 3.5);
  glow.position.z = 0.12;
  g.add(body, scr, glow);
  g.position.set(0, -0.05, 0.08);
  g.rotation.x = -0.35;
  return g;
}

function makeShoppingBag(colorHex) {
  const g = new THREE.Group();
  const bag = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.56, 0.24, 2, 0.04), matte(colorHex));
  bag.position.y = -0.32;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 8, 14, Math.PI), matte('#f8fafc'));
  handle.position.y = -0.03;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.10, 0.25), matte('#fde047'));
  stripe.position.y = -0.32;
  g.add(bag, handle, stripe);
  return g;
}

const tatayPhone = makePhoneProp();
tatayPhone.visible = false;
tatay.userData.rig.handR.add(tatayPhone);

const anakBagR = makeShoppingBag('#f97316');
const anakBagL = makeShoppingBag('#ec4899');
anakBagR.visible = false;
anakBagL.visible = false;
anakCasual.userData.rig.handR.add(anakBagR);
anakCasual.userData.rig.handL.add(anakBagL);

// =========================================================================
// 3D THOUGHT / MEMORY BUBBLES
// =========================================================================
const bubbles = {
  affair_heart: buildMemoryBubble('affair_heart'),
  tuition_peso: buildMemoryBubble('tuition_peso'),
  laptop_dream: buildMemoryBubble('laptop_dream'),
};
Object.values(bubbles).forEach((b) => { b.visible = false; scene.add(b); });

// =========================================================================
// TIMING & SUBTITLES (Locked earl_bold_gold_pop)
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
    if (cur.length >= maxWords || brkLine || brkPunct) {
      if (cur.length) out.push(cur);
      cur = [];
    }
    cur.push(w);
    lastLine = w.line_id;
  }
  if (cur.length) out.push(cur);
  return out.map((items, i) => ({
    start: items[0].start,
    end: Math.min(i + 1 < out.length ? out[i + 1][0].start : items[items.length - 1].end + 0.35, items[items.length - 1].end + 0.38),
    items,
  }));
}

function updateCaptions(t, keywords) {
  const wrap = document.getElementById('caption-wrap');
  const active = capChunks.find((c) => t >= c.start - 0.03 && t < c.end);
  if (!active) {
    if (lastCapKey !== 'NONE') { wrap.innerHTML = ''; lastCapKey = 'NONE'; }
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

function isSpeaking(t) {
  return timings.words.some((w) => t >= w.start && t <= w.end);
}

window.setFrame = function (t) {
  if (!episode || !timings) return;
  let active = shotWindows[shotWindows.length - 1];
  for (const sw of shotWindows) if (t >= sw.start && t < sw.end) { active = sw; break; }
  const rawU = Math.max(0, Math.min(1, (t - active.start) / Math.max(0.05, active.end - active.start)));
  const u = easeInOut(rawU);

  // Toggle active full-blown set
  for (const [name, grp] of Object.entries(allSets)) {
    grp.visible = active.set === name;
  }

  // Live background environment motion!
  fanBlades.rotation.z = t * 14.0;
  if (active.set === 'pawnshop') {
    const ls = active.laptop_slide ?? 0;
    const slideAmt = ls > 0 ? easeInOut(rawU) : 0;
    laptop.position.z = lerp(-1.25, -1.78, slideAmt);
    cashStack.position.z = lerp(-1.95, -1.25, active.cash_slide ? easeInOut(rawU) : 0);
  }
  if (active.set === 'house_porch') {
    if (active.clothes_mode === 'flying') {
      flyingClothes.visible = true;
      flyingClothes.userData.update(rawU, true);
    } else if (active.clothes_mode === 'scattered') {
      flyingClothes.visible = true;
      flyingClothes.userData.update(1.0, false);
    } else {
      flyingClothes.visible = false;
    }
  }

  // Lighting mood presets
  if (active.mood === 'night') {
    scene.background = new THREE.Color(0x101626);
    scene.fog = new THREE.Fog(0x101626, 14, 58);
    hemi.color.set(0x748dc2); hemi.intensity = 0.78;
    key.color.set(0xffcda0); key.intensity = 0.75;
  } else if (active.mood === 'warm_dim') {
    scene.background = new THREE.Color(0x28211d);
    scene.fog = new THREE.Fog(0x28211d, 14, 40);
    hemi.color.set(0xffd9b0); hemi.intensity = 0.90;
    key.color.set(0xffcf99); key.intensity = 0.85;
  } else if (active.mood === 'office_cool') {
    scene.background = new THREE.Color(0x1e293b);
    scene.fog = new THREE.Fog(0x1e293b, 16, 48);
    hemi.color.set(0xdbeafe); hemi.intensity = 1.05;
    key.color.set(0xe0f2fe); key.intensity = 0.95;
  } else if (active.mood === 'pawn_warm') {
    scene.background = new THREE.Color(0x2b2620);
    scene.fog = new THREE.Fog(0x2b2620, 14, 42);
    hemi.color.set(0xfef3c7); hemi.intensity = 1.0;
    key.color.set(0xffe0a3); key.intensity = 0.98;
  } else if (active.mood === 'bright_mall') {
    scene.background = new THREE.Color(0xf5efe6);
    scene.fog = new THREE.Fog(0xf5efe6, 18, 52);
    hemi.color.set(0xffffff); hemi.intensity = 1.15;
    key.color.set(0xfff1d6); key.intensity = 1.10;
  } else {
    scene.background = new THREE.Color(0x3a2f26);
    scene.fog = new THREE.Fog(0x3a2f26, 14, 46);
    hemi.color.set(0xffe4c4); hemi.intensity = 1.02;
    key.color.set(0xffe2b5); key.intensity = 1.05;
  }

  // Camera + Handheld Shake!
  const shk = getCameraShake(t, active.shake ?? 0.015);
  camera.fov = active.fov ?? 48;
  camera.updateProjectionMatrix();
  camera.position.set(
    lerp(active.cam_from.pos[0], active.cam_to.pos[0], u) + shk.x,
    lerp(active.cam_from.pos[1], active.cam_to.pos[1], u) + shk.y,
    lerp(active.cam_from.pos[2], active.cam_to.pos[2], u),
  );
  camera.lookAt(
    lerp(active.cam_from.look[0], active.cam_to.look[0], u),
    lerp(active.cam_from.look[1], active.cam_to.look[1], u),
    lerp(active.cam_from.look[2], active.cam_to.look[2], u),
  );

  // Live blink cycle + lip-sync
  const blinkPhase = t % 2.9;
  const blink = blinkPhase > 2.75 ? Math.sin(((blinkPhase - 2.75) / 0.15) * Math.PI) : 0;
  const talk = isSpeaking(t) ? 0.38 + 0.52 * Math.abs(Math.sin(t * 24)) : 0;

  // Reset hand props
  tatayPhone.visible = false;
  anakBagR.visible = false;
  anakBagL.visible = false;

  // Update ALL actors with real skeletal acting!
  for (const [id, mesh] of Object.entries(actorMap)) {
    const spec = active.actors?.[id];
    if (!spec) { mesh.visible = false; continue; }
    mesh.visible = true;
    const x = spec.to ? lerp(spec.pos[0], spec.to[0], u) : spec.pos[0];
    const y = spec.to ? lerp(spec.pos[1], spec.to[1], u) : (spec.pos[1] ?? 0);
    const z = spec.to ? lerp(spec.pos[2], spec.to[2], u) : spec.pos[2];
    mesh.position.set(x, y, z);
    mesh.rotation.y = spec.rot_y ?? 0;

    applyActionPose(mesh, spec.action ?? 'idle_talk', t, {
      progress: rawU,
      talk: spec.speak ? talk : 0.25,
      speed: spec.speed ?? 1.0,
      side: spec.side ?? 1,
    });

    if (id === 'tatay' && spec.prop === 'phone') tatayPhone.visible = true;
    if (id === 'anak_casual' && spec.prop === 'bags') {
      anakBagR.visible = true;
      anakBagL.visible = true;
    }

    mesh.userData.setFaceState(spec.face ?? 'neutral', {
      t,
      blink,
      talk: spec.speak ? talk : 0,
      eyeX: spec.eyeX ?? 0,
      tremble: spec.tremble ?? 0,
    });
  }

  // Update 3D Memory / Thought Bubble!
  for (const [kind, b] of Object.entries(bubbles)) {
    if (active.bubble && active.bubble.kind === kind) {
      b.visible = true;
      b.position.set(active.bubble.pos[0], active.bubble.pos[1], active.bubble.pos[2]);
      b.lookAt(camera.position);
      b.userData.update(t, rawU);
    } else {
      b.visible = false;
    }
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
