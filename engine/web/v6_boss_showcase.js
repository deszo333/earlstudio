import * as THREE from './vendor/three.module.js';
import { buildChronoweftBoss } from './props/chronoweft_boss.js';
import { buildR6V4 } from './archetypes/r6_v4.js';

const canvas = document.getElementById('gl');
const labelEl = document.getElementById('label');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1200, 780, false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x161830);
scene.fog = new THREE.Fog(0x161830, 16, 48);

const camera = new THREE.PerspectiveCamera(48, 1200 / 780, 0.2, 120);

const hemi = new THREE.HemisphereLight(0xa4b8f0, 0x3b2c38, 1.0);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xffe8c2, 1.15);
key.position.set(6, 14, 14);
key.castShadow = true;
scene.add(key);

// Ornate grand hall pedestal & pillars (moody @Chronoweft atmosphere!)
const floor = new THREE.Mesh(
  new THREE.BoxGeometry(36, 0.4, 24),
  new THREE.MeshStandardMaterial({ color: 0x24263b, roughness: 0.72, metalness: 0.15 }),
);
floor.position.set(0, -0.2, -2);
floor.receiveShadow = true;
scene.add(floor);

// Curved gold-trimmed stage lip + candles
const trimBand = new THREE.Mesh(
  new THREE.BoxGeometry(24, 0.25, 0.4),
  new THREE.MeshStandardMaterial({ color: 0xd9b35a, roughness: 0.4, metalness: 0.45 }),
);
trimBand.position.set(0, 0.12, 3.2);
scene.add(trimBand);

for (let cx = -8.5; cx <= 8.5; cx += 1.7) {
  const candle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.55, 8),
    new THREE.MeshStandardMaterial({ color: 0xfff0d0, roughness: 0.8 }),
  );
  candle.position.set(cx, 0.45, 3.05);
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.07, 0.24, 6),
    new THREE.MeshBasicMaterial({ color: 0xffc64a }),
  );
  flame.position.set(cx, 0.82, 3.05);
  scene.add(candle, flame);
}

// Grand background pillars & stained-glass-inspired glowing rose discs
const pillarMat = new THREE.MeshStandardMaterial({ color: 0x35314d, roughness: 0.65, metalness: 0.2 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4ae5a, roughness: 0.4, metalness: 0.45 });
[-9.5, -4.8, 0, 4.8, 9.5].forEach((px) => {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 14, 12), pillarMat);
  p.position.set(px, 6.8, -6.5);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.52, 0.6, 12), goldMat);
  cap.position.set(px, 12.6, -6.5);
  scene.add(p, cap);
});

[[-6.8, 0x3d82d6], [0, 0xe8b546], [6.8, 0xc9424f]].forEach(([rx, col]) => {
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(2.1, 24),
    new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55 }),
  );
  disc.position.set(rx, 8.8, -7.8);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.14, 8, 24), goldMat);
  ring.position.set(rx, 8.8, -7.75);
  scene.add(disc, ring);
});

// 3 Armored @Chronoweft-style Bosses!
const fiend = buildChronoweftBoss('crimson_fiend');
fiend.position.set(-4.8, 0, -1.2);
fiend.rotation.y = 0.28;

const solar = buildChronoweftBoss('solar_king');
solar.position.set(0, 0, -1.8);

const storm = buildChronoweftBoss('storm_titan');
storm.position.set(4.8, 0, -1.2);
storm.rotation.y = -0.28;

// Tiny locked human hero at front-left for epic scale comparison!
const hero = buildR6V4('human', 'shocked', { t: 0.5 });
hero.position.set(-2.2, 0, 2.3);
hero.rotation.y = 2.7;

scene.add(fiend, solar, storm, hero);

camera.position.set(0, 3.2, 11.4);
camera.lookAt(0, 3.0, -1.8);
labelEl.textContent = 'V6 BOSS & MONSTER STANDARD · @CHRONOWEFT-INSPIRED ARMOR';
renderer.render(scene, camera);
window.__DONE__ = true;
