import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { buildR6V4 } from '../archetypes/r6_v4.js';
import { buildDetailedCityStreet } from '../environments/detailed_city_kit.js';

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
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.2, 180);

const hemi = new THREE.HemisphereLight(0xa4b8e0, 0x3b3532, 0.9);
const key = new THREE.DirectionalLight(0xffe6cc, 1.05);
key.position.set(10, 16, 12);
key.castShadow = true;
scene.add(hemi, key);

// World groups toggled per shot
const grpDoorPeek = new THREE.Group();
const grpStreet = new THREE.Group();
const grpPawn = new THREE.Group();
const grpStore = new THREE.Group();
scene.add(grpDoorPeek, grpStreet, grpPawn, grpStore);

// --- SET 1: Indoor Door-Crack Peek (Child POV hook) ---
{
  const floor = new THREE.Mesh(new THREE.BoxGeometry(12, 0.2, 12), matte('#7b624d'));
  floor.position.y = -0.1;
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 0.3), matte('#5c706b'));
  wallBack.position.set(0, 2.9, -4.5);
  const doorFrameL = new THREE.Mesh(new THREE.BoxGeometry(3.5, 6, 0.35), matte('#3e4a47'));
  doorFrameL.position.set(-2.4, 2.9, 0.2);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(2.6, 5.2, 0.22), matte('#4f3626'));
  doorPanel.position.set(1.55, 2.6, 0.4);
  doorPanel.rotation.y = -0.35;
  const lamp = new THREE.PointLight(0xffcb80, 2.6, 14, 1.4);
  lamp.position.set(-0.2, 3.8, -2.5);
  grpDoorPeek.add(floor, wallBack, doorFrameL, doorPanel, lamp);
}

// --- SET 2: Detailed City Street + Night Front Door & Thrown Clothes ---
buildDetailedCityStreet(grpStreet);
const thrownClothes = new THREE.Group();
const clothCols = ['#335c88', '#d9e0e8', '#8f3434', '#4d6b53', '#232833', '#d4a644'];
[
  [-0.9, 0.09, -3.2, 0.4], [0.2, 0.08, -2.8, -0.5], [1.1, 0.10, -3.6, 0.9],
  [-0.3, 0.09, -4.2, -0.2], [0.8, 0.09, -4.6, 0.6], [-1.4, 0.08, -4.0, 1.2],
].forEach(([x, y, z, ry], i) => {
  const pile = new THREE.Mesh(new RoundedBoxGeometry(0.75, 0.16, 0.56, 2, 0.05), matte(clothCols[i % clothCols.length]));
  pile.position.set(x, y, z);
  pile.rotation.y = ry;
  thrownClothes.add(pile);
});
grpStreet.add(thrownClothes);

// --- SET 3: Pawnshop Counter + Laptop Prop ---
{
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 10), matte('#5c5f66'));
  floor.position.y = -0.1;
  const back = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 0.3), matte('#6d5848'));
  back.position.set(0, 2.9, -4.0);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.65, 1.5), matte('#3e2c22'));
  counter.position.set(0, 0.82, -1.6);
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 2.0, 0.08),
    new THREE.MeshStandardMaterial({ color: '#9ab0c4', transparent: true, opacity: 0.22, roughness: 0.4 }),
  );
  glass.position.set(0, 2.65, -1.6);
  // Laptop prop on counter (user's choice C!)
  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.82), matte('#282e38', { roughness: 0.55 }));
  lapBase.position.set(0.0, 1.70, -1.45);
  const lapScreen = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.74, 0.06), matte('#1e232c', { roughness: 0.45 }));
  lapScreen.position.set(0.0, 2.06, -1.82);
  lapScreen.rotation.x = -0.18;
  const screenGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.62), new THREE.MeshBasicMaterial({ color: 0x62a8ff }));
  screenGlow.position.set(0.0, 2.06, -1.78);
  screenGlow.rotation.x = -0.18;
  const pLight = new THREE.PointLight(0xffd394, 2.8, 12, 1.4);
  pLight.position.set(0, 3.8, -0.5);
  grpPawn.add(floor, back, counter, glass, lapBase, lapScreen, screenGlow, pLight);
}

// --- SET 4: Warm Store (Sahod night treat) ---
{
  const floor = new THREE.Mesh(new THREE.BoxGeometry(12, 0.2, 12), matte('#c9c1b5'));
  floor.position.y = -0.1;
  const back = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 0.3), matte('#e0cfa8'));
  back.position.set(0, 2.9, -4.5);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.2, 0.8), matte('#7a5942'));
  shelf.position.set(0, 1.6, -4.0);
  const sLight = new THREE.PointLight(0xffe0a8, 3.0, 14, 1.3);
  sLight.position.set(0, 4.2, -1.2);
  grpStore.add(floor, back, shelf, sLight);
}

// --- CAST (all derived from locked r6_v4!) ---
const anakAdult = buildR6V4('human', 'neutral');
const anakYoung = buildR6V4('baby', 'shocked');
anakYoung.scale.setScalar(0.76); // child ratio per CHARACTER_ARCHETYPE_GUIDE.md
const tatay = buildR6V4('human', 'angry');
tatay.scale.setScalar(1.06);
const babae = buildR6V4('human', 'neutral');
babae.scale.setScalar(0.95);

// Reusable props attached to characters
const phoneGlow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.38, 0.05), new THREE.MeshBasicMaterial({ color: 0x70c5ff }));
phoneGlow.position.set(0.55, 1.68, 0.48);
const phoneLight = new THREE.PointLight(0x64bfff, 2.0, 5);
phoneLight.position.copy(phoneGlow.position);

const shoppingBag = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.62, 0.28, 2, 0.04), matte('#e06c4e'));
shoppingBag.position.set(0.78, 1.25, 0.36);

[anakAdult, anakYoung, tatay, babae].forEach((c) => { c.visible = false; scene.add(c); });
scene.add(phoneGlow, phoneLight, shoppingBag);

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
    end: Math.min(i + 1 < out.length ? out[i + 1][0].start : items[items.length - 1].end + 0.4, items[items.length - 1].end + 0.45),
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
  const u = easeInOut((t - active.start) / Math.max(0.05, active.end - active.start));

  // Toggle set visibility
  grpDoorPeek.visible = active.set === 'door_peek';
  grpStreet.visible = active.set === 'street';
  grpPawn.visible = active.set === 'pawn';
  grpStore.visible = active.set === 'store';
  thrownClothes.visible = Boolean(active.show_clothes);
  phoneGlow.visible = Boolean(active.show_phone);
  phoneLight.visible = Boolean(active.show_phone);
  shoppingBag.visible = Boolean(active.show_bag);

  // Mood lighting
  if (active.mood === 'night') {
    scene.background = new THREE.Color(0x111626);
    scene.fog = new THREE.Fog(0x111626, 12, 56);
    hemi.color.set(0x6e85b8); hemi.intensity = 0.72;
    key.color.set(0xffcda0); key.intensity = 0.72;
  } else if (active.mood === 'warm') {
    scene.background = new THREE.Color(0x3a2d28);
    scene.fog = new THREE.Fog(0x3a2d28, 14, 52);
    hemi.color.set(0xffe0c0); hemi.intensity = 0.95;
    key.color.set(0xffe4b8); key.intensity = 1.05;
  } else {
    scene.background = new THREE.Color(0x283548);
    scene.fog = new THREE.Fog(0x283548, 14, 56);
    hemi.color.set(0xc8d8f0); hemi.intensity = 0.9;
    key.color.set(0xfff0d8); key.intensity = 0.98;
  }

  // Camera
  camera.fov = active.fov ?? 48;
  camera.updateProjectionMatrix();
  camera.position.set(
    lerp(active.cam_from.pos[0], active.cam_to.pos[0], u),
    lerp(active.cam_from.pos[1], active.cam_to.pos[1], u),
    lerp(active.cam_from.pos[2], active.cam_to.pos[2], u),
  );
  camera.lookAt(
    lerp(active.cam_from.look[0], active.cam_to.look[0], u),
    lerp(active.cam_from.look[1], active.cam_to.look[1], u),
    lerp(active.cam_from.look[2], active.cam_to.look[2], u),
  );

  // Live blink cycle + lip-sync mouth pulse
  const blinkPhase = (t % 3.1);
  const blink = blinkPhase > 2.94 ? Math.sin(((blinkPhase - 2.94) / 0.16) * Math.PI) : 0;
  const talk = isSpeaking(t) ? 0.35 + 0.5 * Math.abs(Math.sin(t * 22)) : 0;

  const actorMap = { anak_adult: anakAdult, anak_young: anakYoung, tatay, babae };
  for (const [id, mesh] of Object.entries(actorMap)) {
    const spec = active.actors?.[id];
    if (!spec) { mesh.visible = false; continue; }
    mesh.visible = true;
    const x = spec.to ? lerp(spec.pos[0], spec.to[0], u) : spec.pos[0];
    const z = spec.to ? lerp(spec.pos[2], spec.to[2], u) : spec.pos[2];
    mesh.position.set(x, spec.pos[1] ?? 0, z);
    mesh.rotation.y = spec.rot_y ?? 0;
    mesh.userData.setFaceState(spec.face ?? 'neutral', {
      t,
      blink,
      talk: spec.speak ? talk : 0,
      eyeX: spec.eyeX ?? 0,
      tremble: spec.tremble ?? 0,
    });
  }

  // Opening badge
  const badge = document.getElementById('part-badge');
  badge.style.opacity = t < 2.6 ? String(Math.min(1, (2.6 - t) * 2.5)) : '0';

  // Ending smash-cut blackout
  const blk = document.getElementById('blackout');
  blk.style.opacity = active.blackout ? String(Math.max(0, Math.min(1, (t - (active.end - 0.35)) / 0.28))) : '0';

  updateCaptions(t, episode.keywords ?? []);
  renderer.render(scene, camera);
};
