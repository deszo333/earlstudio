import * as THREE from './vendor/three.module.js';
import { buildR6V4 } from './archetypes/r6_v4.js';
import { buildDetailedCityStreet } from './environments/detailed_city_kit.js';
import { buildCityGiant, buildFireSword, buildHorrorMonster } from './props/fantasy_horror_kit.js';

const canvas = document.getElementById('gl');
const labelEl = document.getElementById('label');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(960, 960, false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, 1, 0.2, 240);

const hemi = new THREE.HemisphereLight(0xa4b5d6, 0x3b3532, 0.9);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xffdcb8, 1.05);
key.position.set(12, 18, 14);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
scene.add(key);

const group = new THREE.Group();
scene.add(group);

function clear() {
  while (group.children.length > 0) group.remove(group.children[0]);
}

function makeDuskSky(topHex, midHex, botHex) {
  const skyGeo = new THREE.SphereGeometry(150, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      topColor: { value: new THREE.Color(topHex) },
      midColor: { value: new THREE.Color(midHex) },
      bottomColor: { value: new THREE.Color(botHex) },
    },
    vertexShader: `
      varying vec3 vW;
      void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }
    `,
    fragmentShader: `
      uniform vec3 topColor, midColor, bottomColor;
      varying vec3 vW;
      void main() {
        float h = clamp(normalize(vW).y, 0.0, 1.0);
        vec3 col = h < 0.35 ? mix(bottomColor, midColor, h / 0.35) : mix(midColor, topColor, (h - 0.35) / 0.65);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(skyGeo, skyMat);
}

window.showFireSwordHero = function () {
  clear();
  scene.fog = new THREE.Fog(0x1f1928, 10, 48);
  group.add(makeDuskSky(0x121426, 0x3b2135, 0x6e3128));
  hemi.color.set(0x8896bf);
  hemi.intensity = 0.72;
  key.color.set(0xffb88c);
  key.intensity = 0.85;

  buildDetailedCityStreet(group);

  const hero = buildR6V4('human', 'angry', { t: 0.5 });
  hero.position.set(-0.35, 0.04, -2.5);
  hero.rotation.y = 0.35;

  const sword = buildFireSword();
  sword.position.set(0.86, 1.65, 0.52);
  sword.rotation.set(-0.32, 0.15, -0.34);
  hero.add(sword);
  group.add(hero);

  camera.fov = 44;
  camera.updateProjectionMatrix();
  camera.position.set(0.85, 2.35, 2.05);
  camera.lookAt(0.05, 1.95, -2.5);
  labelEl.textContent = 'V5 FANTASY PROP · FIRE SWORD + HERO';
  renderer.render(scene, camera);
};

window.showFantasyHorrorStreet = function () {
  clear();
  scene.fog = new THREE.Fog(0x231b2b, 14, 72);
  group.add(makeDuskSky(0x0f1326, 0x3f1e2e, 0x7a3426));
  hemi.color.set(0x909fc9);
  hemi.intensity = 0.78;
  key.color.set(0xffbd94);
  key.intensity = 0.92;

  buildDetailedCityStreet(group);

  // Hero raising the Fire Sword facing the Horror Monster!
  const hero = buildR6V4('human', 'angry', { t: 0.8 });
  hero.position.set(-1.3, 0.04, -3.5);
  hero.rotation.y = 2.65;
  const sword = buildFireSword();
  sword.position.set(0.88, 1.85, 0.55);
  sword.rotation.set(-0.52, 0.0, -0.25);
  hero.add(sword);
  group.add(hero);

  const baby = buildR6V4('baby', 'scared', { t: 0.5 });
  baby.position.set(-3.1, 0.04, -2.6);
  baby.rotation.y = 2.4;
  group.add(baby);

  const monster = buildHorrorMonster();
  monster.position.set(1.2, 0.04, -14.8);
  monster.rotation.y = -0.22;
  group.add(monster);

  // Blood moon peeking in upper right
  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 28),
    new THREE.MeshBasicMaterial({ color: 0xff704d }),
  );
  moon.position.set(12, 24, -68);
  group.add(moon);

  camera.fov = 52;
  camera.updateProjectionMatrix();
  camera.position.set(0.4, 2.75, 2.8);
  camera.lookAt(0.0, 2.95, -13.0);
  labelEl.textContent = 'V5 FANTASY + HORROR · DETAILED STREET';
  renderer.render(scene, camera);
};

window.showCityGiantScale = function () {
  clear();
  scene.fog = new THREE.Fog(0x201a2a, 24, 130);
  group.add(makeDuskSky(0x0b0f1f, 0x351c2c, 0x7a3829));
  hemi.color.set(0x8899c4);
  hemi.intensity = 0.85;
  key.color.set(0xffbfa0);
  key.intensity = 1.0;

  buildDetailedCityStreet(group);

  // COLOSSAL GIANT rising FAR ABOVE the entire city skyline!
  const giant = buildCityGiant();
  giant.position.set(0, -1.0, -64);
  giant.rotation.y = 0.06;
  group.add(giant);

  // Tiny hero + baby in foreground looking UP in shock!
  const hero = buildR6V4('human', 'shocked', { t: 0.4 });
  hero.position.set(-1.35, 0.04, -2.8);
  hero.rotation.y = 2.85;
  const sword = buildFireSword();
  sword.position.set(0.86, 1.55, 0.45);
  sword.rotation.set(-0.25, 0, -0.3);
  hero.add(sword);
  const baby = buildR6V4('baby', 'scared', { t: 0.9 });
  baby.position.set(1.25, 0.04, -2.4);
  baby.rotation.y = -2.85;
  group.add(hero, baby);

  camera.fov = 56;
  camera.updateProjectionMatrix();
  camera.position.set(0.2, 2.2, 4.6);
  camera.lookAt(0, 14.5, -45);
  labelEl.textContent = 'V5 SCALE TEST · GIANT BIGGER THAN CITY';
  renderer.render(scene, camera);
};
