import * as THREE from './vendor/three.module.js';
import { buildCharacterArchetype } from './archetypes/rig_builder.js';
import { buildClassicCurvedR6 } from './archetypes/classic_r6_curved.js';
import { buildR6V4 } from './archetypes/r6_v4.js';
import { drawFaceCanvas, EXPRESSIONS } from './core/faces.js';
import { drawFaceV4 } from './core/faces_v4.js';
import { buildSuburbanStreetScene, buildWindowInteriorScene } from './environments/modular_scene_kit.js';

const canvas = document.getElementById('gl');
const labelEl = document.getElementById('label');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  preserveDrawingBuffer: true,
});
renderer.setSize(900, 900, false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x232c3d);

const camera = new THREE.PerspectiveCamera(34, 1, 0.2, 50);

// Clean studio pedestal floor
const floor = new THREE.Mesh(
  new THREE.CylinderGeometry(3.4, 3.6, 0.2, 48),
  new THREE.MeshStandardMaterial({ color: 0x313c52, roughness: 0.78, metalness: 0.08 }),
);
floor.position.y = -0.1;
floor.receiveShadow = true;
scene.add(floor);

const ring = new THREE.Mesh(
  new THREE.RingGeometry(2.55, 2.65, 48),
  new THREE.MeshBasicMaterial({ color: 0xffe033, side: THREE.DoubleSide, transparent: true, opacity: 0.35 }),
);
ring.rotation.x = -Math.PI / 2;
ring.position.y = 0.01;
scene.add(ring);

// 3-point studio lighting (key + hemi fill + crisp rim!)
const hemi = new THREE.HemisphereLight(0xd9ecff, 0x524844, 0.95);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.6);
keyLight.position.set(4.5, 6.5, 5.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x8ecaff, 1.15);
rimLight.position.set(-4.5, 4.2, -5.0);
scene.add(rimLight);

const fillLight = new THREE.DirectionalLight(0xffe0c4, 0.55);
fillLight.position.set(-4.0, 2.0, 4.0);
scene.add(fillLight);

let tokens = null;
const contentGroup = new THREE.Group();
scene.add(contentGroup);

function clearContent() {
  while (contentGroup.children.length > 0) {
    contentGroup.remove(contentGroup.children[0]);
  }
}

function buildAny(styleName, archetype, expr, anim = {}) {
  if (styleName === 'r6_v4') return buildR6V4(archetype, expr, anim);
  if (styleName === 'classic_r6_curved') return buildClassicCurvedR6(archetype, expr, anim);
  return buildCharacterArchetype(archetype, styleName, tokens, expr, anim);
}

function applyStudioLights(styleName) {
  floor.visible = true;
  ring.visible = true;
  if (styleName === 'r6_v4') {
    keyLight.color.set(0xfffaf0);
    keyLight.intensity = 1.12;
    rimLight.intensity = 0.22;
    hemi.color.set(0xffffff);
    hemi.groundColor.set(0x7c8085);
    hemi.intensity = 1.2;
    scene.background = new THREE.Color(0x283242);
    return;
  }
  const key = styleName === 'chunky_toy' ? 'chunky_toy' : 'beveled_r6';
  const lt = tokens.styles[key].lighting;
  keyLight.color.set(lt.key_color);
  keyLight.intensity = styleName === 'classic_r6_curved' ? 1.85 : styleName === 'beveled_r6_anime' ? 1.85 : lt.key_intensity;
  rimLight.color.set(lt.rim_color);
  rimLight.intensity = styleName === 'classic_r6_curved' ? 0.85 : lt.rim_intensity;
  hemi.color.set(lt.hemi_sky);
  hemi.groundColor.set(lt.hemi_ground);
  hemi.intensity = styleName === 'classic_r6_curved' ? 1.15 : lt.hemi_intensity;
  scene.background = new THREE.Color(
    styleName === 'chunky_toy' ? 0x2b2635 : styleName === 'beveled_r6_anime' ? 0x252c44 : 0x1f2b3c,
  );
}

window.loadTokens = async function () {
  const res = await fetch('/design-system/tokens.json');
  tokens = await res.json();
  return true;
};

window.showSingle = function (styleName, archetype, rotY = 0.28, expr = 'neutral', label = '', anim = {}) {
  clearContent();
  applyStudioLights(styleName);
  const rig = buildAny(styleName, archetype, expr, anim);
  rig.rotation.y = rotY;
  contentGroup.add(rig);

  if (archetype === 'baby') {
    camera.position.set(0, 1.38, 4.15);
    camera.lookAt(0, 0.92, 0);
  } else {
    camera.position.set(0, 2.12, 6.0);
    camera.lookAt(0, 1.54, 0);
  }
  labelEl.textContent = label || `${styleName} · ${archetype}`;
  renderer.render(scene, camera);
};

window.showLineup = function (styleName, rotY = 0, label = '') {
  clearContent();
  applyStudioLights(styleName);
  const rigWrap = new THREE.Group();
  const adult = buildAny(styleName, 'human', 'neutral');
  adult.position.x = -0.82;
  const baby = buildAny(styleName, 'baby', 'happy');
  baby.position.x = 0.88;
  rigWrap.add(adult, baby);
  rigWrap.rotation.y = rotY;
  contentGroup.add(rigWrap);

  camera.position.set(0, 2.1, 6.8);
  camera.lookAt(0, 1.42, 0);
  labelEl.textContent = label || `${styleName} · Lineup`;
  renderer.render(scene, camera);
};

window.showFaceCloseup = function (styleName, archetype, expr, label = '', anim = {}) {
  clearContent();
  applyStudioLights(styleName);
  const rig = buildAny(styleName, archetype, expr, anim);
  rig.rotation.y = 0.16;
  contentGroup.add(rig);
  if (archetype === 'baby') {
    camera.position.set(0, 1.44, 2.38);
    camera.lookAt(0, 1.32, 0);
  } else {
    camera.position.set(0, 2.46, 2.52);
    camera.lookAt(0, 2.40, 0);
  }
  labelEl.textContent = label;
  renderer.render(scene, camera);
};

window.showSuburbanSceneV4 = function (label = 'V4 SUBURBAN STREET SCENE') {
  clearContent();
  floor.visible = false;
  ring.visible = false;
  scene.background = new THREE.Color(0x6dbfff);
  hemi.color.set(0xeef7ff);
  hemi.groundColor.set(0x5b7c54);
  hemi.intensity = 1.25;
  keyLight.color.set(0xfffaf0);
  keyLight.intensity = 1.15;
  rimLight.intensity = 0.15;

  buildSuburbanStreetScene(contentGroup);
  const dad = buildR6V4('human', 'shocked', { t: 0.4 });
  dad.position.set(-0.95, 0.04, -3.5);
  dad.rotation.y = 0.22;
  const kid = buildR6V4('baby', 'scared', { t: 0.8 });
  kid.position.set(0.92, 0.04, -3.1);
  kid.rotation.y = -0.25;
  contentGroup.add(dad, kid);

  camera.position.set(0.2, 2.65, 2.4);
  camera.lookAt(0, 2.0, -8.5);
  labelEl.textContent = label;
  renderer.render(scene, camera);
};

window.showWindowSceneV4 = function (label = 'V4 WINDOW / INTERIOR SCENE') {
  clearContent();
  floor.visible = false;
  ring.visible = false;
  scene.background = new THREE.Color(0x4b5d73);
  hemi.color.set(0xf5fbff);
  hemi.groundColor.set(0x686e75);
  hemi.intensity = 1.25;
  keyLight.color.set(0xfffaf0);
  keyLight.intensity = 1.1;
  rimLight.intensity = 0.1;

  buildWindowInteriorScene(contentGroup);
  const dad = buildR6V4('human', 'sad', { t: 0.5 });
  dad.position.set(-1.1, 0, -0.9);
  dad.rotation.y = 0.16;
  const kid = buildR6V4('baby', 'crying', { t: 0.9, tremble: 1.0 });
  kid.position.set(1.05, 0, -0.7);
  kid.rotation.y = -0.18;
  contentGroup.add(dad, kid);

  camera.position.set(0, 2.28, 5.2);
  camera.lookAt(0, 2.15, -0.8);
  labelEl.textContent = label;
  renderer.render(scene, camera);
};

window.renderV4FaceSheet = function () {
  const cols = 4;
  const rows = 2;
  const cell = 380;
  const pad = 28;
  const sheet = document.createElement('canvas');
  sheet.width = cols * (cell + pad) + pad;
  sheet.height = rows * (cell + pad + 56) + pad + 84;
  const ctx = sheet.getContext('2d');
  ctx.fillStyle = '#141923';
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.fillStyle = '#ffe033';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EARL STUDIO V4 — BOLD MATTE ANIMATED FACES', sheet.width / 2, 56);
  EXPRESSIONS.forEach((expr, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const x = pad + c * (cell + pad);
    const y = 92 + pad + r * (cell + pad + 56);
    const face = drawFaceV4(expr, { skinHex: '#dda981', anim: { t: 0.7 } });
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, cell, cell, 32);
    ctx.clip();
    ctx.drawImage(face, x, y, cell, cell);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 224, 51, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x, y, cell, cell, 32);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${idx + 1}. ${expr.toUpperCase()}`, x + cell / 2, y + cell + 38);
  });
  return sheet.toDataURL('image/png');
};

window.renderExpressionDataUrl = function (isBaby = false) {
  const cols = 4;
  const rows = 2;
  const cell = 380;
  const pad = 28;
  const sheet = document.createElement('canvas');
  sheet.width = cols * (cell + pad) + pad;
  sheet.height = rows * (cell + pad + 56) + pad + 84;
  const ctx = sheet.getContext('2d');

  ctx.fillStyle = '#141923';
  ctx.fillRect(0, 0, sheet.width, sheet.height);

  ctx.fillStyle = '#ffe033';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EARL STUDIO — UNIVERSAL 2D EXPRESSIONS (1024px DECALS)', sheet.width / 2, 56);

  EXPRESSIONS.forEach((expr, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const x = pad + c * (cell + pad);
    const y = 92 + pad + r * (cell + pad + 56);

    const face = drawFaceCanvas(expr, { skinHex: isBaby ? '#ebbda0' : '#d59c72', isBaby, softVinyl: true });
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, cell, cell, 32);
    ctx.clip();
    ctx.drawImage(face, x, y, cell, cell);
    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 224, 51, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x, y, cell, cell, 32);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${idx + 1}. ${expr.toUpperCase()}`, x + cell / 2, y + cell + 38);
  });

  return sheet.toDataURL('image/png');
};
