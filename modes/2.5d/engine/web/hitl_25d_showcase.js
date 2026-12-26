/**
 * Earl Studio (2.5D Mode) — HITL Design Comparison Controller (DP25-001)
 */
import * as THREE from '../../../../engine/web/vendor/three.module.js';
import { buildCutoutPerson } from './core/cutout_people_candidates.js';
import { buildPHCutoutPerson } from './core/cutout_people_v2_ph.js';
import { build25DEnvironment } from './core/env_25d_candidates.js';

const W = 540;
const H = 960;

const canvas = document.getElementById('gl');
const moodEl = document.getElementById('mood-grade');
const capEl = document.getElementById('sample-cap');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdbe8f6);
const camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 100);

const hemi = new THREE.HemisphereLight(0xf0f7ff, 0x5c4d3e, 1.05);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4df, 2.2);
sun.position.set(-4.2, 7.5, 4.8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 28;
sun.shadow.camera.left = -7;
sun.shadow.camera.right = 7;
sun.shadow.camera.top = 7;
sun.shadow.camera.bottom = -7;
sun.shadow.bias = -0.0005;
scene.add(sun);

const stageRoot = new THREE.Group();
scene.add(stageRoot);

function clearStage() {
  while (stageRoot.children.length > 0) {
    stageRoot.remove(stageRoot.children[0]);
  }
}

window.renderPeopleCard = (styleId, opts = {}) => {
  clearStage();
  scene.background = new THREE.Color(0xeef4fa);
  moodEl.style.opacity = '0';
  capEl.style.opacity = '0';

  hemi.intensity = 1.15;
  sun.intensity = 1.9;
  sun.position.set(-3.2, 6.5, 5.2);

  // Soft studio backdrop floor + studio cyc plane (subtle gradient, never harsh solid)
  const bgC = document.createElement('canvas');
  bgC.width = 256; bgC.height = 512;
  const bctx = bgC.getContext('2d');
  const g = bctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#c9d9ec');
  g.addColorStop(0.65, '#edf3fa');
  g.addColorStop(1, '#d9cbb8');
  bctx.fillStyle = g;
  bctx.fillRect(0, 0, 256, 512);
  const bgTex = new THREE.CanvasTexture(bgC);
  bgTex.colorSpace = THREE.SRGBColorSpace;
  const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(14, 18), new THREE.MeshBasicMaterial({ map: bgTex }));
  bgPlane.position.set(0, 3.2, -3.5);
  stageRoot.add(bgPlane);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshStandardMaterial({ color: 0xe6ddd0, roughness: 0.94 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  stageRoot.add(floor);

  const actor = buildCutoutPerson(styleId, opts);
  actor.position.set(0, 0, 0);
  actor.userData.setPose(opts.state || { expr: 'happy', pose: 'wave', talk: 0.4, t: 0.35 });
  stageRoot.add(actor);

  camera.fov = 44;
  camera.position.set(0, 1.62, 5.15);
  camera.lookAt(0, 1.48, 0);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  return true;
};

window.renderEnvShot = (locationId, envStyle, peopleStyle = 'P1_storyahe_bold') => {
  clearStage();
  const isMood = envStyle === 'E3_cinematic_mood_25d';
  moodEl.style.opacity = isMood ? '0.92' : '0';

  const env = build25DEnvironment(locationId, envStyle);
  stageRoot.add(env);

  const personOpts =
    peopleStyle === 'P2_chibi_anime_cel'
      ? { hairStyle: 'long_hair', outfit: 'office_polo', topHex: '#2f6f4e', pantsHex: '#1e293b' }
      : peopleStyle === 'P3_webtoon_drama'
        ? { hairStyle: 'long_hair', outfit: 'office_polo', topHex: '#334155', pantsHex: '#0f172a' }
        : { hairStyle: 'bun', outfit: 'apron_dress', topHex: '#7c3aed', accentHex: '#f5eedc', bandHex: '#e9d5ff' };

  const actor = buildCutoutPerson(peopleStyle, personOpts);
  stageRoot.add(actor);

  if (locationId === 'barrio_road') {
    scene.background = new THREE.Color(isMood ? 0x1d2b4f : 0x7ba5d8);
    hemi.intensity = isMood ? 0.62 : 1.05;
    sun.color.setHex(isMood ? 0xffb870 : 0xfff5e0);
    sun.intensity = isMood ? 2.5 : 2.35;
    sun.position.set(-5.2, 6.2, 3.6);

    actor.position.set(0.12, 0, -1.35);
    actor.userData.setPose({ expr: 'happy', pose: 'idle', talk: 0.5, t: 0.4 });

    camera.fov = 52;
    camera.position.set(-0.25, 1.72, 3.35);
    camera.lookAt(0.15, 1.42, -1.35);
    capEl.innerHTML = 'KAPITBAHAY <span class="gold">MO</span>';
    capEl.style.opacity = '1';
  } else if (locationId === 'indoor_table') {
    scene.background = new THREE.Color(0x28241d);
    hemi.intensity = isMood ? 0.48 : 0.92;
    sun.color.setHex(0xffe6ba);
    sun.intensity = isMood ? 1.45 : 1.65;
    sun.position.set(-3.0, 4.8, 2.5);

    // Placed cleanly BEHIND the dining table (z=-0.15) & chair backrest (z=-0.82) for true 2.5D occlusion!
    actor.position.set(0.32, 0, -1.32);
    actor.userData.setPose({ expr: 'happy', pose: 'arms_out', talk: 0.7, t: 0.5 });

    camera.fov = 52;
    camera.position.set(-0.18, 1.98, 2.35);
    camera.lookAt(0.18, 1.62, -1.25);
    capEl.innerHTML = 'HANDA <span class="gold">KA</span> NA?';
    capEl.style.opacity = '1';
  } else if (locationId === 'front_gate_door') {
    scene.background = new THREE.Color(isMood ? 0x141b28 : 0x455861);
    hemi.intensity = isMood ? 0.38 : 0.78;
    sun.color.setHex(isMood ? 0x93c5fd : 0xfff0d4);
    sun.intensity = isMood ? 1.15 : 1.55;
    sun.position.set(2.5, 5.2, 4.0);

    // Standing on porch BEHIND the foreground black iron gate (z = +0.55)!
    actor.position.set(0.0, 0, -1.25);
    actor.userData.setPose({ expr: 'happy', pose: 'arms_out', blink: 0.85, t: 0.6 });

    camera.fov = 52;
    camera.position.set(0.0, 1.95, 3.65);
    camera.lookAt(0.0, 1.72, -1.25);
    capEl.innerHTML = '<span class="gold">BINUKSAN</span> NIYA';
    capEl.style.opacity = '1';
  }

  if (env.userData?.updateAmbient) env.userData.updateAmbient(0.8);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  return true;
};

window.renderPHCard = (styleId, opts = {}, closeUp = false) => {
  clearStage();
  scene.background = new THREE.Color(0xeef4fa);
  moodEl.style.opacity = '0';
  capEl.style.opacity = '0';

  hemi.intensity = 1.18;
  sun.color.setHex(0xfff4df);
  sun.intensity = 1.95;
  sun.position.set(-3.2, 6.5, 5.2);

  const bgC = document.createElement('canvas');
  bgC.width = 256; bgC.height = 512;
  const bctx = bgC.getContext('2d');
  const g = bctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#c8d6e8');
  g.addColorStop(0.65, '#f0ece4');
  g.addColorStop(1, '#d8c5b0');
  bctx.fillStyle = g;
  bctx.fillRect(0, 0, 256, 512);
  const bgTex = new THREE.CanvasTexture(bgC);
  bgTex.colorSpace = THREE.SRGBColorSpace;
  const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(14, 18), new THREE.MeshBasicMaterial({ map: bgTex }));
  bgPlane.position.set(0, 3.2, -3.5);
  stageRoot.add(bgPlane);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshStandardMaterial({ color: 0xe2d6c5, roughness: 0.94 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  stageRoot.add(floor);

  const actor = buildPHCutoutPerson(styleId, opts);
  actor.position.set(0, 0, 0);
  actor.userData.setPose(opts.state || { expr: 'happy', pose: 'wave', talk: 0.35, t: 0.3 });
  stageRoot.add(actor);

  if (closeUp) {
    const faceYMap = {
      P1_storyahe_ph: 1.56,
      P2_pinoy_chibi_cel: 1.72,
      P3_komiks_drama: 2.22,
      P4_soft_storybook_ph: 1.92,
      P5_bold_graphic_ph: 1.98,
      H1_p1p4_bold: 1.62,
      H2_p1p4_dualweight: 1.66,
      H3_p1p4_cinematic_rim: 1.66,
    };
    const faceY = faceYMap[styleId] ?? 1.88;
    camera.fov = 34;
    camera.position.set(0, faceY, 2.38);
    camera.lookAt(0, faceY - 0.04, 0);
  } else {
    camera.fov = 44;
    camera.position.set(0, 1.56, 5.10);
    camera.lookAt(0, 1.44, 0);
  }
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  return true;
};

window.renderPHInE3 = (locationId, styleId, opts = {}) => {
  clearStage();
  moodEl.style.opacity = '0.92';

  const env = build25DEnvironment(locationId, 'E3_cinematic_mood_25d');
  stageRoot.add(env);

  const actor = buildPHCutoutPerson(styleId, opts);
  stageRoot.add(actor);

  if (locationId === 'barrio_road') {
    scene.background = new THREE.Color(0x1d2b4f);
    hemi.intensity = 0.72;
    sun.color.setHex(0xffbe7a);
    sun.intensity = 2.45;
    sun.position.set(-5.2, 6.2, 3.6);

    actor.position.set(0.10, 0, -1.35);
    actor.userData.setPose(opts.state || { expr: 'happy', pose: 'wave', talk: 0.4, t: 0.4 });
    camera.fov = 52;
    camera.position.set(-0.22, 1.68, 3.35);
    camera.lookAt(0.12, 1.44, -1.35);
    capEl.innerHTML = 'SA DULO NG <span class="gold">BARYO</span>';
    capEl.style.opacity = '1';
  } else if (locationId === 'indoor_table') {
    scene.background = new THREE.Color(0x28241d);
    hemi.intensity = 0.56;
    sun.color.setHex(0xffe6ba);
    sun.intensity = 1.55;
    sun.position.set(-3.0, 4.8, 2.5);

    actor.position.set(0.32, 0, -1.32);
    actor.userData.setPose(opts.state || { expr: 'heartbroken', pose: 'idle', talk: 0.0, t: 0.5 });
    camera.fov = 52;
    camera.position.set(-0.18, 1.98, 2.35);
    camera.lookAt(0.18, 1.64, -1.25);
    capEl.innerHTML = 'HINDI KO NA <span class="gold">KAYA</span>';
    capEl.style.opacity = '1';
  }

  if (env.userData?.updateAmbient) env.userData.updateAmbient(0.8);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  return true;
};
