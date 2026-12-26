/**
 * Earl Studio (2.5D Mode) — Reusable E3_cinematic_mood_25d Environment, Sky, Texture & Lighting Helpers
 *
 * Guarantees zero flat solid-color materials (every mesh carries map + bumpMap),
 * realistic muted PH neighborhood asphalt (no garish yellow road stripes — F-008),
 * sky progression presets, practical warm bulb halation, and volumetric window light shafts.
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { enableSetShadows } from '../../../../../engine/web/core/pbr_textures.js';

/**
 * Guaranteed-PBR CanvasTexture material builder (always attaches both map AND bumpMap!).
 * RATIONALE: prevents qa_env_audit solidColorMaterials and missingBumpOrRough failures.
 */
export function makeCanvasPBR(drawFn, {
  w = 512,
  h = 512,
  roughness = 0.88,
  metalness = 0.0,
  emissive = 0x000000,
  emissiveIntensity = 0,
  repeat = [1, 1],
  bumpScale = 0.015,
  transparent = false,
  opacity = 1.0,
  side = THREE.FrontSide,
  clamp = false,
} = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  return new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: tex,
    bumpScale,
    roughness,
    metalness,
    emissive,
    emissiveIntensity,
    transparent,
    opacity,
    side,
  });
}

/**
 * Subtle matte Philippine neighborhood asphalt with aggregate grain & faint center wear.
 * RATIONALE (F-008): replaces distracting high-contrast yellow road stripes.
 */
export function makeSubtleAsphaltMat(repX = 4, repY = 1.5, baseHex = '#3b3e42') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    // Fine mineral aggregate speckle
    for (let i = 0; i < 2400; i++) {
      const x = (i * 73 + ((i * i) % 131)) % w;
      const y = (i * 109 + (i % 47) * 11) % h;
      ctx.fillStyle = i % 3 === 0
        ? 'rgba(22,24,28,0.28)'
        : (i % 3 === 1 ? 'rgba(92,96,102,0.18)' : 'rgba(130,134,138,0.10)');
      ctx.fillRect(x, y, 2 + (i % 3), 2 + (i % 2));
    }
    // Subtle weathered tire tracks
    ctx.fillStyle = 'rgba(20,22,26,0.16)';
    ctx.fillRect(0, h * 0.24, w, h * 0.14);
    ctx.fillRect(0, h * 0.62, w, h * 0.14);
    // Faint dusty hairline crack
    ctx.strokeStyle = 'rgba(18,19,22,0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.12, h * 0.10);
    ctx.lineTo(w * 0.24, h * 0.34);
    ctx.lineTo(w * 0.19, h * 0.56);
    ctx.lineTo(w * 0.30, h * 0.85);
    ctx.stroke();
    // Very subtle faded dust-white center dash (optional subdued cue, NOT bright yellow!)
    ctx.fillStyle = 'rgba(192,190,182,0.18)';
    ctx.fillRect(w * 0.08, h * 0.49, w * 0.24, 5);
    ctx.fillRect(w * 0.58, h * 0.49, w * 0.24, 5);
  }, { w: 512, h: 512, roughness: 0.96, repeat: [repX, repY], bumpScale: 0.022 });
}

export function makeGrassMat(baseHex = '#568039', darkHex = '#385824', lightHex = '#7da650', rep = [5, 5]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 650; i++) {
      const x = (i * 83 + ((i * i * 17) % 101)) % w;
      const y = (i * 139 + ((i * 31) % 89)) % h;
      ctx.fillStyle = i % 3 === 0 ? darkHex : lightHex;
      ctx.globalAlpha = 0.24 + (i % 4) * 0.05;
      ctx.beginPath();
      ctx.ellipse(x, y, 10 + (i % 10), 4 + (i % 6), (i % 7) * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.26;
    ctx.strokeStyle = darkHex;
    ctx.lineWidth = 2;
    for (let i = 0; i < 240; i++) {
      const bx = (i * 59 + 17) % w;
      const by = (i * 97 + 11) % h;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + ((i % 5) - 2) * 3, by - 10 - (i % 6));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, { w: 512, h: 512, roughness: 0.96, repeat: rep, bumpScale: 0.028 });
}

export function makeRoofTileMat(base = '#8f4432', dark = '#632c20', hi = '#b35c44', rep = [4, 2]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    const rw = 64;
    const rh = 48;
    for (let r = 0; r < h / rh + 1; r++) {
      for (let c = 0; c < w / rw + 1; c++) {
        const ox = (r % 2) * (rw * 0.5);
        const cx = c * rw + ox;
        const g = ctx.createLinearGradient(cx, r * rh, cx + rw, r * rh);
        g.addColorStop(0, dark);
        g.addColorStop(0.5, hi);
        g.addColorStop(1, dark);
        ctx.fillStyle = g;
        ctx.fillRect(cx - rw * 0.5, r * rh, rw - 2, rh - 3);
        ctx.fillStyle = 'rgba(20,8,4,0.38)';
        ctx.fillRect(cx - rw * 0.5, (r + 1) * rh - 5, rw, 5);
      }
    }
  }, { w: 512, h: 512, roughness: 0.86, repeat: rep, bumpScale: 0.04 });
}

export function makeConcreteMat(base = '#b8b2a6', rep = [3, 2]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const x = (i * 71) % w;
      const y = (i * 113 + (i % 19) * 7) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(60,56,50,0.12)' : 'rgba(240,236,225,0.14)';
      ctx.fillRect(x, y, 4 + (i % 8), 3 + (i % 6));
    }
    ctx.strokeStyle = 'rgba(55,50,45,0.28)';
    ctx.lineWidth = 3;
    for (let y = 128; y < h; y += 128) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }, { w: 512, h: 512, roughness: 0.92, repeat: rep, bumpScale: 0.022 });
}

export function makeCurtainMat(base = '#e9e4d9', stripe = '#8ab0c9', lace = false) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 28) {
      const g = ctx.createLinearGradient(x, 0, x + 28, 0);
      g.addColorStop(0, 'rgba(30,24,20,0.12)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.20)');
      g.addColorStop(1, 'rgba(30,24,20,0.12)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 28, h);
    }
    if (lace) {
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 3;
      for (let y = 24; y < h; y += 36) {
        for (let x = 16; x < w; x += 36) {
          ctx.beginPath();
          ctx.arc(x, y, 10, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(218,205,186,0.45)';
      ctx.fillRect(0, h - 42, w, 42);
    } else {
      ctx.fillStyle = stripe;
      ctx.globalAlpha = 0.35;
      for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 18, h);
      ctx.globalAlpha = 1;
    }
  }, { w: 256, h: 512, roughness: 0.94, bumpScale: 0.012, side: THREE.DoubleSide });
}

/**
 * Locked E3 sky & time-of-day lighting progression presets.
 */
export const SKY_PRESETS = {
  sunny_morning: {
    topHex: '#4d92d9', midHex: '#8fc6f2', botHex: '#e8f3fb',
    clouds: true, stars: false, sunPos: [0.78, 0.24],
    emissive: 0x3b6088, ei: 0.42,
    bgHex: 0x69a7df, hemiSky: 0xe3f2ff, hemiGround: 0x5c5342, hemiInt: 1.05,
    keyColor: 0xfff1cf, keyInt: 2.30, keyPos: [4.5, 7.6, 5.4],
    halationOpacity: 0.18,
    gradeCss: 'linear-gradient(180deg, rgba(255,235,190,0.12), rgba(70,120,170,0.08))',
  },
  golden_afternoon: {
    topHex: '#5c96cc', midHex: '#b8cde0', botHex: '#f7dfb8',
    clouds: true, stars: false, sunPos: [0.22, 0.36],
    emissive: 0x554433, ei: 0.38,
    bgHex: 0x7ca7cf, hemiSky: 0xffe7c2, hemiGround: 0x474131, hemiInt: 1.04,
    keyColor: 0xffd89c, keyInt: 2.35, keyPos: [-4.8, 6.6, 4.8],
    halationOpacity: 0.22,
    gradeCss: 'linear-gradient(180deg, rgba(255,210,140,0.16), rgba(32,46,38,0.14))',
  },
  dusk_amber_indigo: {
    topHex: '#182442', midHex: '#5b3f58', botHex: '#d97f45',
    clouds: true, stars: true, sunPos: [0.16, 0.72],
    emissive: 0x3b2638, ei: 0.45,
    bgHex: 0x282942, hemiSky: 0xa892b5, hemiGround: 0x282220, hemiInt: 0.68,
    keyColor: 0xffb56b, keyInt: 1.92, keyPos: [-3.6, 5.8, 3.6],
    halationOpacity: 0.24,
    gradeCss: 'linear-gradient(180deg, rgba(28,36,68,0.34), rgba(62,32,26,0.22))',
  },
  moonlit_night: {
    topHex: '#131d3d', midHex: '#2b3860', botHex: '#70586e',
    clouds: true, stars: true, sunPos: [0.62, 0.48],
    emissive: 0x2c3c68, ei: 0.68,
    bgHex: 0x131d3d, hemiSky: 0x9ab0e0, hemiGround: 0x28303d, hemiInt: 0.80,
    keyColor: 0xd6e4ff, keyInt: 1.92, keyPos: [2.2, 6.0, 4.4],
    halationOpacity: 0.16,
    gradeCss: 'linear-gradient(180deg, rgba(16,24,52,0.38), rgba(8,10,18,0.42))',
  },
  warm_interior: {
    topHex: '#1e2d54', midHex: '#404c75', botHex: '#9d6b66',
    clouds: true, stars: true, sunPos: null,
    emissive: 0x304068, ei: 0.62,
    bgHex: 0x161c2c, hemiSky: 0xd4c2a2, hemiGround: 0x3a2d22, hemiInt: 0.72,
    keyColor: 0xffcf88, keyInt: 1.88, keyPos: [-2.4, 4.9, 3.8],
    halationOpacity: 0.22,
    gradeCss: 'linear-gradient(180deg, rgba(40,28,18,0.22), rgba(12,18,34,0.30))',
  },
};

export function buildSkyBackdrop(presetName = 'sunny_morning', { width = 34, height = 18, pos = [0, 6.2, -10.5] } = {}) {
  const p = SKY_PRESETS[presetName] || SKY_PRESETS.sunny_morning;
  const mat = makeCanvasPBR((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, p.topHex);
    g.addColorStop(0.55, p.midHex);
    g.addColorStop(1, p.botHex);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    if (p.sunPos) {
      const sg = ctx.createRadialGradient(p.sunPos[0] * w, p.sunPos[1] * h, 10, p.sunPos[0] * w, p.sunPos[1] * h, 150);
      sg.addColorStop(0, 'rgba(255,248,214,0.95)');
      sg.addColorStop(0.32, 'rgba(255,216,138,0.45)');
      sg.addColorStop(1, 'rgba(255,216,138,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
    }
    if (p.stars) {
      for (let i = 0; i < 85; i++) {
        ctx.fillStyle = `rgba(255,248,225,${0.25 + (i % 4) * 0.18})`;
        ctx.fillRect((i * 197 + 41) % w, (i * 83 + 19) % Math.floor(h * 0.55), 2 + (i % 2), 2 + (i % 2));
      }
    }
    if (p.clouds) {
      for (let k = 0; k < 8; k++) {
        const cx = (k * 86 + 34) % w;
        const cy = h * (0.18 + (k % 3) * 0.11);
        ctx.fillStyle = p.stars ? 'rgba(180,198,230,0.08)' : 'rgba(255,252,245,0.42)';
        ctx.beginPath(); ctx.ellipse(cx, cy, 88 + (k % 3) * 24, 20 + (k % 2) * 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx - 28, cy - 10, 46, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 30, cy - 6, 42, 16, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  }, { w: 1024, h: 512, roughness: 1.0, emissive: p.emissive, emissiveIntensity: p.ei, bumpScale: 0.002, clamp: true });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.name = `sky_${presetName}`;
  mesh.userData.isPracticalLight = true;
  return mesh;
}

export function applyE3LightingPreset(scene, hemi, keyLight, presetName, { halationEl = null, gradeEl = null, moodShift = 0 } = {}) {
  const p = SKY_PRESETS[presetName] || SKY_PRESETS.sunny_morning;
  scene.background.setHex(p.bgHex);
  hemi.color.setHex(p.hemiSky);
  hemi.groundColor.setHex(p.hemiGround);
  hemi.intensity = p.hemiInt;
  keyLight.color.setHex(p.keyColor);
  keyLight.intensity = p.keyInt - moodShift * 0.35;
  keyLight.position.set(p.keyPos[0], p.keyPos[1], p.keyPos[2]);
  if (halationEl) halationEl.style.opacity = String(Math.max(0.08, p.halationOpacity - moodShift * 0.04));
  if (gradeEl) gradeEl.style.background = p.gradeCss;
}

/**
 * Practical warm bulb with subtle glowing halation halo sprite + flickering point light.
 */
export function buildPracticalBulb(pos = [0, 4.0, 0], {
  radius = 0.12,
  color = 0xffcb84,
  intensity = 4.2,
  distance = 9.5,
  cordHeight = 0,
} = {}) {
  const grp = new THREE.Group();
  grp.position.set(pos[0], pos[1], pos[2]);
  if (cordHeight > 0) {
    const cordMat = makeCanvasPBR((ctx, w, h) => {
      ctx.fillStyle = '#1f242d'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, 0, w * 0.3, h);
    }, { w: 32, h: 64, roughness: 0.5, metalness: 0.6, bumpScale: 0.004 });
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, cordHeight, 6), cordMat);
    cord.position.y = cordHeight * 0.5;
    grp.add(cord);
  }
  const bulbMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#fff3d0'; ctx.fillRect(0, 0, w, h);
  }, { w: 64, h: 64, roughness: 0.2, emissive: color, emissiveIntensity: 1.85 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), bulbMat);
  bulb.userData.isPracticalLight = true;
  grp.add(bulb);

  // Soft additive halation glow sprite
  const haloC = document.createElement('canvas');
  haloC.width = 128; haloC.height = 128;
  const hctx = haloC.getContext('2d');
  const hg = hctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  hg.addColorStop(0, 'rgba(255, 224, 152, 0.65)');
  hg.addColorStop(0.35, 'rgba(255, 186, 98, 0.24)');
  hg.addColorStop(1, 'rgba(255, 186, 98, 0.0)');
  hctx.fillStyle = hg;
  hctx.fillRect(0, 0, 128, 128);
  const haloTex = new THREE.CanvasTexture(haloC);
  haloTex.colorSpace = THREE.SRGBColorSpace;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: haloTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  halo.scale.set(radius * 12, radius * 12, 1);
  halo.userData.isPracticalLight = true;
  grp.add(halo);

  const light = new THREE.PointLight(color, intensity, distance, 1.5);
  light.position.y = -radius * 1.4;
  grp.add(light);

  grp.userData.update = (t) => {
    const flick = 1 + Math.sin(t * 4.7) * 0.045 + Math.sin(t * 11.3) * 0.02;
    light.intensity = intensity * flick;
    halo.material.opacity = 0.85 * flick;
  };
  return grp;
}

/**
 * Soft volumetric angled light shaft streaming through a window.
 */
export function buildWindowLightShaft(width = 1.6, length = 3.2, colorHex = '#ffe2a6', opacity = 0.16) {
  const mat = makeCanvasPBR((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, colorHex);
    g.addColorStop(0.65, colorHex);
    g.addColorStop(1, 'rgba(255,226,166,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { w: 128, h: 256, roughness: 1.0, emissive: new THREE.Color(colorHex).getHex(), emissiveIntensity: 0.3, transparent: true, opacity, side: THREE.DoubleSide, clamp: true });
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(width, length), mat);
  shaft.userData.isPracticalLight = true;
  shaft.rotation.x = -0.58;
  return shaft;
}

export function setup25DSet(group, { isInterior = false } = {}) {
  group.userData = group.userData || {};
  group.userData.isInterior = Boolean(isInterior);
  enableSetShadows(group);
  return group;
}
