import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

export const BOSS_PRESETS = {
  solar_king: {
    name: 'SOLAR KING',
    primary: '#5d6475',
    trim: '#e0be6e',
    dark: '#222630',
    glow: '#ffe47a',
    helm: 'crown_halo',
    emblem: 'sun',
    scale: 1.55,
  },
  crimson_fiend: {
    name: 'CRIMSON FIEND',
    primary: '#4d2b2e',
    trim: '#c95d46',
    dark: '#1c1214',
    glow: '#ff5a2b',
    helm: 'bull_horns',
    emblem: 'cross',
    scale: 1.42,
  },
  storm_titan: {
    name: 'STORM TITAN',
    primary: '#3a4b66',
    trim: '#a8c7e8',
    dark: '#161e2b',
    glow: '#4ce8ff',
    helm: 'winged_ice',
    emblem: 'bolt',
    scale: 1.44,
  },
};

function makeArmorPlateTex(primary, trim, dark, emblem, glow) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 512, 512);

  // Dark vertical armor recesses
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, 0, 54, 512);
  ctx.fillRect(458, 0, 54, 512);

  // Crisp metallic trim border frame
  ctx.strokeStyle = trim;
  ctx.lineWidth = 22;
  ctx.strokeRect(20, 20, 472, 472);

  // Layered V-shaped chestplate panel lines (iconic @Chronoweft silhouette!)
  ctx.strokeStyle = dark;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(40, 120); ctx.lineTo(256, 260); ctx.lineTo(472, 120);
  ctx.moveTo(64, 240); ctx.lineTo(256, 360); ctx.lineTo(448, 240);
  ctx.moveTo(78, 356); ctx.lineTo(256, 456); ctx.lineTo(434, 356);
  ctx.stroke();

  // Inner metallic edge highlights along V-plates
  ctx.strokeStyle = trim;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(48, 128); ctx.lineTo(256, 268); ctx.lineTo(464, 128);
  ctx.moveTo(70, 248); ctx.lineTo(256, 368); ctx.lineTo(442, 248);
  ctx.stroke();

  // Heavy corner rivets
  ctx.fillStyle = trim;
  [[62, 62], [450, 62], [62, 450], [450, 450]].forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 14, 0, Math.PI * 2);
    ctx.fill();
  });

  // Center glowing medallion emblem
  if (emblem) {
    ctx.fillStyle = dark;
    ctx.strokeStyle = trim;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 210, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = glow;
    ctx.shadowColor = glow;
    ctx.shadowBlur = 24;
    if (emblem === 'sun') {
      ctx.beginPath();
      ctx.arc(256, 210, 38, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(256 + Math.cos(a) * 44, 210 + Math.sin(a) * 44);
        ctx.lineTo(256 + Math.cos(a) * 70, 210 + Math.sin(a) * 70);
        ctx.strokeStyle = glow;
        ctx.lineWidth = 14;
        ctx.stroke();
      }
    } else if (emblem === 'cross') {
      ctx.fillRect(240, 152, 32, 116);
      ctx.fillRect(198, 194, 116, 32);
    } else if (emblem === 'bolt') {
      ctx.beginPath();
      ctx.moveTo(278, 142);
      ctx.lineTo(214, 222);
      ctx.lineTo(254, 222);
      ctx.lineTo(234, 282);
      ctx.lineTo(298, 198);
      ctx.lineTo(258, 198);
      ctx.closePath();
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLegArmorTex(primary, trim, dark) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 228, 484);
  ctx.fillStyle = dark;
  ctx.fillRect(24, 180, 208, 42);
  ctx.fillStyle = trim;
  ctx.fillRect(46, 192, 164, 18);
  for (let y = 260; y < 440; y += 54) {
    ctx.strokeStyle = dark;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(30, y); ctx.lineTo(128, y + 26); ctx.lineTo(226, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addHelmetCrest(headGrp, preset, trimMat, darkMat, glowMat) {
  if (preset.helm === 'crown_halo') {
    // Spiked royal crown
    for (let i = -2; i <= 2; i++) {
      const sp = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, i === 0 ? 0.56 : 0.42 - Math.abs(i) * 0.04, 4),
        trimMat,
      );
      sp.position.set(i * 0.19, 0.72, 0.16);
      sp.rotation.z = -i * 0.12;
      headGrp.add(sp);
    }
    // Iconic floating golden radial halo ring behind the Solar King!
    const halo = new THREE.Group();
    halo.position.set(0, 0.35, -0.58);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.055, 8, 32), trimMat);
    halo.add(ring);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      const ray = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 4), glowMat);
      ray.position.set(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0);
      ray.rotation.z = a - Math.PI / 2;
      halo.add(ray);
    }
    headGrp.add(halo);
  } else if (preset.helm === 'bull_horns') {
    // Swept crimson demon horns + center crest
    [-0.56, 0.56].forEach((hx, idx) => {
      const sign = idx === 0 ? -1 : 1;
      const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.78, 6), trimMat);
      h1.position.set(hx, 0.68, 0.08);
      h1.rotation.z = -sign * 0.52;
      h1.rotation.x = 0.22;
      headGrp.add(h1);
    });
    const center = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 4), darkMat);
    center.position.set(0, 0.76, 0.22);
    headGrp.add(center);
  } else if (preset.helm === 'winged_ice') {
    // Sharp winged storm/ice valkyrie crest
    [-0.64, 0.64].forEach((wx, idx) => {
      const sign = idx === 0 ? -1 : 1;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.12), trimMat);
      wing.position.set(wx, 0.44, -0.02);
      wing.rotation.z = sign * 0.46;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 4), glowMat);
      tip.position.set(wx + sign * 0.22, 0.68, -0.02);
      tip.rotation.z = -sign * 0.45;
      headGrp.add(wing, tip);
    });
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), glowMat);
    shard.position.set(0, 0.80, 0.18);
    headGrp.add(shard);
  }
}

export function buildChronoweftBoss(presetKey = 'solar_king') {
  const preset = BOSS_PRESETS[presetKey] || BOSS_PRESETS.solar_king;
  const root = new THREE.Group();

  const baseMat = new THREE.MeshStandardMaterial({ color: preset.primary, roughness: 0.68, metalness: 0.18 });
  const trimMat = new THREE.MeshStandardMaterial({ color: preset.trim, roughness: 0.36, metalness: 0.48 });
  const darkMat = new THREE.MeshStandardMaterial({ color: preset.dark, roughness: 0.72, metalness: 0.12 });
  const glowMat = new THREE.MeshBasicMaterial({ color: preset.glow });

  const chestFront = new THREE.MeshStandardMaterial({
    map: makeArmorPlateTex(preset.primary, preset.trim, preset.dark, preset.emblem, preset.glow),
    roughness: 0.56,
    metalness: 0.24,
  });
  const legFront = new THREE.MeshStandardMaterial({
    map: makeLegArmorTex(preset.primary, preset.trim, preset.dark),
    roughness: 0.62,
    metalness: 0.2,
  });

  // Heavy Armored Legs (shin greaves + knee plates)
  const legGeo = new RoundedBoxGeometry(0.68, 1.38, 0.68, 2, 0.04);
  const legMats = [baseMat, baseMat, baseMat, darkMat, legFront, baseMat];
  [-0.38, 0.38].forEach((lx) => {
    const leg = new THREE.Mesh(legGeo, legMats);
    leg.position.set(lx, 0.69, 0);
    leg.castShadow = true;
    const knee = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.18), trimMat);
    knee.position.set(lx, 0.86, 0.34);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.28, 0.84), darkMat);
    boot.position.set(lx, 0.14, 0.08);
    root.add(leg, knee, boot);
  });

  // Layered Armored Torso + Glowing Emblem Core
  const torso = new THREE.Mesh(new RoundedBoxGeometry(1.52, 1.50, 0.88, 2, 0.05), [
    baseMat, baseMat, baseMat, baseMat, chestFront, baseMat,
  ]);
  torso.position.y = 2.13;
  torso.castShadow = true;
  root.add(torso);

  // Heavy Waist Belt + Glowing Buckle
  const belt = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.28, 0.96), darkMat);
  belt.position.y = 1.46;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.16), trimMat);
  buckle.position.set(0, 1.46, 0.48);
  root.add(belt, buckle);

  // Massive Layered Pauldrons (Shoulders) + Gauntlet Arms
  [-1.08, 1.08].forEach((ax, idx) => {
    const sign = idx === 0 ? -1 : 1;
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.58, 1.38, 0.62, 2, 0.04), baseMat);
    arm.position.set(ax, 2.16, 0);
    arm.castShadow = true;
    const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.54, 0.72), trimMat);
    gauntlet.position.set(ax, 1.72, 0.02);
    const pauldron = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.56, 0.92, 2, 0.05), trimMat);
    pauldron.position.set(ax + sign * 0.1, 2.76, 0);
    pauldron.rotation.z = -sign * 0.22;
    const pSpike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 4), baseMat);
    pSpike.position.set(ax + sign * 0.28, 3.16, 0);
    pSpike.rotation.z = -sign * 0.35;
    root.add(arm, gauntlet, pauldron, pSpike);
  });

  // Recessed Dark Visor Helmet + Sharp Glowing Slit Eyes + Crest/Crown/Halo!
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 3.32, 0);

  const helmBox = new THREE.Mesh(new RoundedBoxGeometry(1.06, 0.98, 1.02, 3, 0.09), baseMat);
  helmBox.castShadow = true;
  const visorSlot = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.36, 0.14), darkMat);
  visorSlot.position.set(0, 0.04, 0.48);

  // Sharp angled glowing visor-slit eyes
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.08), glowMat);
  eyeL.position.set(-0.20, 0.06, 0.54);
  eyeL.rotation.z = -0.18;
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.08), glowMat);
  eyeR.position.set(0.20, 0.06, 0.54);
  eyeR.rotation.z = 0.18;

  // Chin guard trim
  const chin = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.20, 0.16), trimMat);
  chin.position.set(0, -0.32, 0.47);

  headGrp.add(helmBox, visorSlot, eyeL, eyeR, chin);
  addHelmetCrest(headGrp, preset, trimMat, darkMat, glowMat);
  root.add(headGrp);

  // Chest core uplight matching boss element
  const coreLight = new THREE.PointLight(preset.glow, 2.2, 10, 1.5);
  coreLight.position.set(0, 2.25, 1.25);
  root.add(coreLight);

  root.scale.setScalar(preset.scale);
  return root;
}
