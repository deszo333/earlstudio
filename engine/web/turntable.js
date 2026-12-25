import * as THREE from './vendor/three.module.js';
import { buildCharacterArchetype } from './archetypes/rig_builder.js';
import { drawFaceCanvas, EXPRESSIONS } from './core/faces.js';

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

function applyStudioLights(styleName) {
  const key = styleName === 'beveled_r6_anime' ? 'beveled_r6' : styleName;
  const lt = tokens.styles[key].lighting;
  keyLight.color.set(lt.key_color);
  keyLight.intensity = styleName === 'beveled_r6_anime' ? 1.85 : lt.key_intensity;
  rimLight.color.set(lt.rim_color);
  rimLight.intensity = lt.rim_intensity;
  hemi.color.set(lt.hemi_sky);
  hemi.groundColor.set(lt.hemi_ground);
  hemi.intensity = styleName === 'beveled_r6_anime' ? 1.15 : lt.hemi_intensity;
  scene.background = new THREE.Color(
    styleName === 'chunky_toy' ? 0x2b2635 : styleName === 'beveled_r6_anime' ? 0x252c44 : 0x1f2a3a,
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
  const rig = buildCharacterArchetype(archetype, styleName, tokens, expr, anim);
  rig.rotation.y = rotY;
  contentGroup.add(rig);

  if (archetype === 'baby') {
    camera.position.set(0, 1.42, 4.3);
    camera.lookAt(0, 0.96, 0);
  } else {
    camera.position.set(0, 2.15, 6.2);
    camera.lookAt(0, 1.56, 0);
  }
  labelEl.textContent = label || `${styleName} · ${archetype}`;
  renderer.render(scene, camera);
};

window.showLineup = function (styleName, rotY = 0, label = '') {
  clearContent();
  applyStudioLights(styleName);
  const rigWrap = new THREE.Group();
  const adult = buildCharacterArchetype('human', styleName, tokens, 'neutral');
  adult.position.x = -0.82;
  const baby = buildCharacterArchetype('baby', styleName, tokens, 'happy');
  baby.position.x = 0.88;
  rigWrap.add(adult, baby);
  rigWrap.rotation.y = rotY;
  contentGroup.add(rigWrap);

  camera.position.set(0, 2.1, 6.9);
  camera.lookAt(0, 1.42, 0);
  labelEl.textContent = label || `${styleName} · Lineup`;
  renderer.render(scene, camera);
};

window.showFaceCloseup = function (styleName, archetype, expr, label = '', anim = {}) {
  clearContent();
  applyStudioLights(styleName);
  const rig = buildCharacterArchetype(archetype, styleName, tokens, expr, anim);
  rig.rotation.y = 0.14;
  contentGroup.add(rig);
  if (archetype === 'baby') {
    camera.position.set(0, 1.48, 2.5);
    camera.lookAt(0, 1.38, 0);
  } else {
    camera.position.set(0, 2.46, 2.55);
    camera.lookAt(0, 2.42, 0);
  }
  labelEl.textContent = label;
  renderer.render(scene, camera);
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
