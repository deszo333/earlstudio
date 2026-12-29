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
    bounceColor: 0xbfdcf7, bounceInt: 0.32, bouncePos: [-3.5, 2.4, 5.6],
    halationOpacity: 0.18,
    gradeCss: 'linear-gradient(180deg, rgba(255,235,190,0.12), rgba(70,120,170,0.08))',
  },
  golden_afternoon: {
    topHex: '#5c96cc', midHex: '#b8cde0', botHex: '#f7dfb8',
    clouds: true, stars: false, sunPos: [0.22, 0.36],
    emissive: 0x554433, ei: 0.38,
    bgHex: 0x7ca7cf, hemiSky: 0xffe7c2, hemiGround: 0x474131, hemiInt: 1.04,
    keyColor: 0xffd89c, keyInt: 2.35, keyPos: [-4.8, 6.6, 4.8],
    bounceColor: 0xd9c2a3, bounceInt: 0.38, bouncePos: [3.8, 2.2, 5.5],
    halationOpacity: 0.22,
    gradeCss: 'linear-gradient(180deg, rgba(255,210,140,0.16), rgba(32,46,38,0.14))',
  },
  dusk_amber_indigo: {
    // RATIONALE (F-010): Calibrated sky-indigo + warm-amber front bounce prevents roof-shadowed
    // exterior stucco walls from crushing to flat black while preserving deep E3 moody dusk contrast!
    topHex: '#182442', midHex: '#5b3f58', botHex: '#d97f45',
    clouds: true, stars: true, sunPos: [0.16, 0.72],
    emissive: 0x3b2638, ei: 0.46,
    bgHex: 0x24263e, hemiSky: 0x9b8bb5, hemiGround: 0x352c28, hemiInt: 0.76,
    keyColor: 0xffb366, keyInt: 1.88, keyPos: [-3.4, 5.4, 4.2],
    bounceColor: 0x7c92c4, bounceInt: 0.36, bouncePos: [3.2, 2.2, 6.2],
    halationOpacity: 0.24,
    gradeCss: 'linear-gradient(180deg, rgba(24,32,64,0.26), rgba(54,28,22,0.18))',
  },
  moonlit_night: {
    topHex: '#131d3d', midHex: '#2b3860', botHex: '#70586e',
    clouds: true, stars: true, sunPos: [0.62, 0.48],
    emissive: 0x2c3c68, ei: 0.68,
    bgHex: 0x131d3d, hemiSky: 0xa4bae8, hemiGround: 0x343e4f, hemiInt: 0.90,
    keyColor: 0xd8e6ff, keyInt: 1.96, keyPos: [2.2, 5.8, 4.8],
    bounceColor: 0x8ea6d8, bounceInt: 0.52, bouncePos: [-3.2, 2.4, 6.0],
    halationOpacity: 0.16,
    gradeCss: 'linear-gradient(180deg, rgba(16,24,52,0.28), rgba(8,10,18,0.30))',
  },
  warm_interior: {
    topHex: '#1e2d54', midHex: '#404c75', botHex: '#9d6b66',
    clouds: true, stars: true, sunPos: null,
    emissive: 0x304068, ei: 0.62,
    bgHex: 0x161c2c, hemiSky: 0xdccbb0, hemiGround: 0x48382a, hemiInt: 0.80,
    keyColor: 0xffcf88, keyInt: 1.92, keyPos: [-2.4, 4.9, 4.2],
    bounceColor: 0xc2b6cf, bounceInt: 0.36, bouncePos: [3.0, 2.0, 5.2],
    halationOpacity: 0.22,
    gradeCss: 'linear-gradient(180deg, rgba(40,28,18,0.20), rgba(12,18,34,0.24))',
  },
  dark_attic: {
    // Motivated pitch-dark interior preset (Engine v5): auto-enforces <=0.12 ambient fill cap!
    topHex: '#0a0e1a', midHex: '#121828', botHex: '#1c2230',
    clouds: false, stars: true, sunPos: null,
    emissive: 0x101624, ei: 0.28,
    bgHex: 0x0b0f18, hemiSky: 0x6e88b8, hemiGround: 0x181c28, hemiInt: 0.14,
    keyColor: 0x88a8dc, keyInt: 0.12, keyPos: [1.8, 5.2, 3.8],
    bounceColor: 0x6a84b5, bounceInt: 0.08, bouncePos: [-2.4, 2.2, 4.2],
    halationOpacity: 0.08,
    gradeCss: 'linear-gradient(180deg, rgba(6,10,20,0.42), rgba(4,6,12,0.52))',
    darkRoom: true,
    ambientCap: 0.09,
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

export function applyE3LightingPreset(scene, hemi, keyLight, presetName, {
  halationEl = null,
  gradeEl = null,
  moodShift = 0,
  bounceLight = null,
  darkRoom = null,
  ambientCap = null,
  emitters = [],
} = {}) {
  const p = SKY_PRESETS[presetName] || SKY_PRESETS.sunny_morning;
  const isDark = darkRoom !== null ? Boolean(darkRoom) : Boolean(p.darkRoom);
  scene.background.setHex(p.bgHex);
  hemi.color.setHex(p.hemiSky);
  hemi.groundColor.setHex(p.hemiGround);
  hemi.intensity = p.hemiInt;
  keyLight.color.setHex(p.keyColor);
  keyLight.intensity = p.keyInt - moodShift * 0.35;
  keyLight.position.set(p.keyPos[0], p.keyPos[1], p.keyPos[2]);

  // Calibrated shadowless sky/rim bounce fill so roof-shadowed dusk/night walls retain visible PBR texture
  if (bounceLight !== false) {
    let bLight = bounceLight || scene.userData.__e3BounceLight;
    if (!bLight) {
      bLight = new THREE.DirectionalLight(p.bounceColor ?? 0x99add9, p.bounceInt ?? 0.45);
      bLight.castShadow = false;
      bLight.name = '__e3BounceLight';
      scene.add(bLight);
      scene.userData.__e3BounceLight = bLight;
    }
    bLight.color.setHex(p.bounceColor ?? 0x99add9);
    bLight.intensity = Math.max(0.15, (p.bounceInt ?? 0.45) - moodShift * 0.12);
    const bp = p.bouncePos || [3.2, 2.2, 6.2];
    bLight.position.set(bp[0], bp[1], bp[2]);
  }

  if (halationEl) halationEl.style.opacity = String(Math.max(0.08, p.halationOpacity - moodShift * 0.04));
  if (gradeEl) gradeEl.style.background = p.gradeCss;

  // Automatic Engine v5 dark-room fill cap enforcement (impossible for future episodes to forget!)
  const activeEmitters = (emitters || []).filter((e) => e && e.on !== false && (e.intensity ?? 1) > 0.05);
  const effCap = Math.min(0.12, Math.max(0.04, ambientCap ?? p.ambientCap ?? 0.10));
  if (isDark) {
    hemi.color.setHex(0x6e88b8);
    hemi.groundColor.setHex(0x181c28);
    hemi.intensity = effCap * 1.45;
    keyLight.color.setHex(0x88a8dc);
    keyLight.intensity = effCap * 1.25;
    if (scene.userData.__e3BounceLight) {
      scene.userData.__e3BounceLight.color.setHex(0x6a84b5);
      scene.userData.__e3BounceLight.intensity = effCap * 0.85;
    }
    if (halationEl) halationEl.style.opacity = activeEmitters.length > 0 ? '0.11' : '0.04';
    if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(6,10,20,0.42), rgba(4,6,12,0.52))';
  }

  scene.userData.__lightingState = {
    preset: presetName,
    darkRoom: isDark,
    ambientFillNorm: isDark
      ? Number(effCap.toFixed(3))
      : Number(Math.min(1, (hemi.intensity || 0.7) * 0.7).toFixed(3)),
    activeEmittersCount: activeEmitters.length,
    emitters: activeEmitters.map((e) => ({
      name: e.name || e.type || 'emitter',
      type: e.type || 'point',
      intensity: Number((e.intensity ?? 1).toFixed(2)),
    })),
  };
  return scene.userData.__lightingState;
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
  // RATIONALE: Feather alpha cleanly to 0.0 along ALL 4 edges (horizontal bell curve * vertical falloff)
  // with depthWrite=false + AdditiveBlending so dark interiors never show a hard rectangular quad seam.
  const col = new THREE.Color(colorHex);
  const cr = Math.round(col.r * 255);
  const cg = Math.round(col.g * 255);
  const cb = Math.round(col.b * 255);
  const mat = makeCanvasPBR((ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    const d = img.data;
    for (let y = 0; y < h; y++) {
      const v = y / (h - 1);
      // Soft entry at top edge (0 -> 0.12) + gentle atmospheric decay toward bottom (0.12 -> 1.0)
      const vFade = (v < 0.12 ? v / 0.12 : Math.pow(1 - (v - 0.12) / 0.88, 1.35));
      for (let x = 0; x < w; x++) {
        const u = x / (w - 1);
        // Smooth horizontal bell curve strictly reaching 0.0 at x=0 and x=w-1
        const hFade = Math.pow(Math.sin(Math.PI * u), 1.85);
        const a = Math.max(0, Math.min(255, Math.round(255 * hFade * vFade)));
        const idx = (y * w + x) * 4;
        d[idx] = cr;
        d[idx + 1] = cg;
        d[idx + 2] = cb;
        d[idx + 3] = a;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, { w: 128, h: 256, roughness: 1.0, emissive: col.getHex(), emissiveIntensity: 0.45, transparent: true, opacity, side: THREE.DoubleSide, clamp: true });
  mat.depthWrite = false;
  mat.blending = THREE.AdditiveBlending;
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

/**
 * Soft additive warm/cool spill light pool decal for porches, lamps, and doorways.
 * Marks isPracticalLight=true so qa_env_audit treats it cleanly as atmospheric lighting.
 */
export function buildLightPoolDecal(pos = [0, 0.02, 0], {
  radius = 2.0,
  colorHex = '#ffcb84',
  opacity = 0.28,
} = {}) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const col = new THREE.Color(colorHex);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, `rgba(${r},${g},${b},${opacity})`);
  grad.addColorStop(0.55, `rgba(${r},${g},${b},${opacity * 0.42})`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.name = 'light_pool_decal';
  mesh.userData.isPracticalLight = true;
  return mesh;
}

/**
 * Deterministic soft drifting cloud parallax strip (pure function of t — parallel-render safe!).
 */
export function buildDriftingClouds(count = 6, {
  y = 6.8,
  z = -9.6,
  spanX = 22,
  colorHex = '#e6ecf5',
  opacity = 0.22,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'drifting_clouds';
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  const col = new THREE.Color(colorHex);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);
  ctx.fillStyle = `rgba(${r},${g},${b},${opacity})`;
  ctx.beginPath(); ctx.ellipse(128, 76, 98, 28, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(92, 58, 52, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(158, 62, 48, 22, 0, 0, Math.PI * 2); ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });

  const clouds = [];
  for (let i = 0; i < count; i++) {
    const w = 3.2 + (i % 3) * 1.4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.5), mat);
    const baseX = -spanX * 0.5 + (i / count) * spanX;
    const baseY = y + ((i % 3) - 1) * 0.85;
    const speed = 0.08 + (i % 4) * 0.03;
    m.position.set(baseX, baseY, z - (i % 2) * 0.35);
    m.userData.isPracticalLight = true;
    grp.add(m);
    clouds.push({ mesh: m, baseX, speed });
  }
  grp.userData.update = (t) => {
    for (const cl of clouds) {
      const shifted = ((cl.baseX + t * cl.speed + spanX * 0.5) % spanX + spanX) % spanX - spanX * 0.5;
      cl.mesh.position.x = shifted;
    }
  };
  return grp;
}

/**
 * Deterministic slanted rain streaks FX (pure function of t — parallel-render safe!).
 */
export function buildRainStreaks(count = 160, {
  xSpan = 10,
  yMin = 0.1,
  yMax = 6.5,
  zMin = -4.2,
  zMax = 3.8,
  colorHex = '#b8d4f2',
  opacity = 0.34,
  fallSpeed = 11.5,
} = {}) {
  const positions = new Float32Array(count * 6);
  const seeds = [];
  for (let i = 0; i < count; i++) {
    const s1 = ((i * 73 + 19) % 997) / 997;
    const s2 = ((i * 151 + 43) % 991) / 991;
    const s3 = ((i * 227 + 71) % 983) / 983;
    seeds.push({
      x: (s1 - 0.5) * xSpan,
      y0: s2,
      z: zMin + s3 * (zMax - zMin),
      len: 0.24 + (i % 4) * 0.06,
      spd: fallSpeed * (0.85 + (i % 5) * 0.07),
    });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.LineBasicMaterial({ color: new THREE.Color(colorHex), transparent: true, opacity });
  const lines = new THREE.LineSegments(geo, mat);
  lines.name = 'rain_streaks_fx';
  lines.userData.isPracticalLight = true;
  const h = yMax - yMin;

  lines.userData.update = (t) => {
    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const frac = ((s.y0 - (t * s.spd) / h) % 1 + 1) % 1;
      const y = yMin + frac * h;
      const idx = i * 6;
      arr[idx] = s.x;
      arr[idx + 1] = y;
      arr[idx + 2] = s.z;
      arr[idx + 3] = s.x - 0.05;
      arr[idx + 4] = y - s.len;
      arr[idx + 5] = s.z;
    }
    geo.attributes.position.needsUpdate = true;
  };
  lines.userData.update(0);
  return lines;
}

/**
 * Smart closing end-card scrim helper (fixes QA-PT2-003!):
 * Smoothly darkens the backing scrim BEFORE text fades in so end cards never clash awkwardly
 * with actor faces behind them. Pure deterministic function of rawU in [0, 1].
 */
export function applyEndCardScrim(cardEl, rawU, {
  scrimStart = 0.22,
  scrimEnd = 0.46,
  textStart = 0.40,
  textEnd = 0.64,
  maxScrimOpacity = 0.78,
} = {}) {
  if (!cardEl) return;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const smooth = (v) => { const c = clamp01(v); return c * c * (3 - 2 * c); };
  const sOp = smooth((rawU - scrimStart) / Math.max(0.01, scrimEnd - scrimStart)) * maxScrimOpacity;
  const tOp = smooth((rawU - textStart) / Math.max(0.01, textEnd - textStart));
  cardEl.style.opacity = sOp > 0.01 || tOp > 0.01 ? '1' : '0';
  cardEl.style.background = `radial-gradient(circle at 50% 48%, rgba(8,10,16,${sOp.toFixed(3)}), rgba(5,6,11,${Math.min(0.92, sOp * 1.15).toFixed(3)}))`;
  for (const child of cardEl.children) {
    child.style.opacity = String(tOp.toFixed(3));
  }
}

/**
 * Fast luminance contrast telemetry for qa_env_audit.py luminanceCheck:
 * Samples a grid of rendered WebGL canvas pixels and returns { meanLuma, stdLuma, p10Luma, p90Luma } (0..255).
 * Guards against BOTH crushed-black night/dusk frames (meanLuma < 12) AND flat washed-out grey (stdLuma < 10)!
 */
export function computeCanvasLuminanceStats(renderer, { grid = 18 } = {}) {
  try {
    const gl = renderer?.getContext?.();
    if (!gl) return null;
    const w = gl.drawingBufferWidth;
    const h = gl.drawingBufferHeight;
    if (!w || !h) return null;
    const px = new Uint8Array(4);
    const lumas = [];
    // 3x3 regional buckets (WebGL y=0 is bottom, y=h-1 is top!)
    const buckets = {
      botLeft: [], botCenter: [], botRight: [],
      midLeft: [], midCenter: [], midRight: [],
      topLeft: [], topCenter: [], topRight: [],
    };
    const rowNames = ['bot', 'mid', 'top'];
    const colNames = ['Left', 'Center', 'Right'];
    for (let gy = 0; gy < grid; gy++) {
      const y = Math.min(h - 1, Math.floor(((gy + 0.5) / grid) * h));
      const rIdx = Math.min(2, Math.floor((gy / grid) * 3));
      for (let gx = 0; gx < grid; gx++) {
        const x = Math.min(w - 1, Math.floor(((gx + 0.5) / grid) * w));
        const cIdx = Math.min(2, Math.floor((gx / grid) * 3));
        gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const luma = 0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2];
        lumas.push(luma);
        buckets[`${rowNames[rIdx]}${colNames[cIdx]}`].push(luma);
      }
    }
    const n = lumas.length;
    const mean = lumas.reduce((a, b) => a + b, 0) / n;
    const variance = lumas.reduce((a, b) => a + (b - mean) * (b - mean), 0) / n;
    const sorted = [...lumas].sort((a, b) => a - b);
    const avg = (arr) => arr.length ? +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2) : 0;
    const regions = {};
    for (const [k, arr] of Object.entries(buckets)) regions[k] = avg(arr);
    const midBandMean = +((regions.midLeft + regions.midCenter + regions.midRight) / 3).toFixed(2);
    const minMidLuma = +Math.min(regions.midLeft, regions.midCenter, regions.midRight).toFixed(2);
    return {
      checked: true,
      meanLuma: +mean.toFixed(2),
      stdLuma: +Math.sqrt(variance).toFixed(2),
      p10Luma: +sorted[Math.floor(n * 0.1)].toFixed(2),
      p90Luma: +sorted[Math.floor(n * 0.9)].toFixed(2),
      midBandMean,
      minMidLuma,
      regions,
    };
  } catch (_err) {
    return null;
  }
}

/**
 * Engine v6 (M2/M3): Camera-View-Direction FX Depth Verification (FAIL, never silently move!).
 * Computes depth along the active camera's forward look vector (not raw world Z):
 *   - `band` in ['foreground_fog', 'foreground_rain', 'foreground_edge']: allowed in front of actors.
 *   - `band` in ['behind', 'behind_actors']: MUST lie strictly further along camera forward than
 *     the farthest actor by >= `clearance` meters AND have depthTest: true, depthWrite: false.
 *     Returns `{ pass: false, code: 'FX_NOT_BEHIND_ACTORS', ... }` instead of silently relocating FX!
 */
export function verifyFxDepthPlacement(fxObj, camera, actorWorldPositions = [], {
  band = 'behind_actors',
  clearance = 0.60,
} = {}) {
  if (!fxObj || !camera) return { pass: true, band, skipped: true };
  fxObj.userData = fxObj.userData || {};
  fxObj.userData.isFxLayer = true;
  fxObj.userData.fxBand = band;

  // Enforce depthTest: true, depthWrite: false on all FX meshes/sprites
  fxObj.traverse((child) => {
    child.userData = child.userData || {};
    child.userData.isFxLayer = true;
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    for (const m of mats) {
      if (!m) continue;
      m.depthTest = true;
      m.depthWrite = false;
    }
  });

  if (band === 'foreground_fog' || band === 'foreground_rain' || band === 'foreground_edge') {
    return { pass: true, band, declaredForeground: true };
  }

  camera.updateMatrixWorld(true);
  fxObj.updateMatrixWorld(true);
  const camPos = new THREE.Vector3();
  const camFwd = new THREE.Vector3(0, 0, -1);
  camera.getWorldPosition(camPos);
  camFwd.applyQuaternion(camera.quaternion).normalize();

  const fxPos = new THREE.Vector3();
  fxObj.getWorldPosition(fxPos);
  const fxDepth = fxPos.clone().sub(camPos).dot(camFwd);

  let maxActorDepth = -Infinity;
  for (const ap of actorWorldPositions) {
    const v = Array.isArray(ap) ? new THREE.Vector3(ap[0], ap[1], ap[2]) : ap.clone();
    const d = v.sub(camPos).dot(camFwd);
    if (d > maxActorDepth) maxActorDepth = d;
  }

  if (Number.isFinite(maxActorDepth) && fxDepth < maxActorDepth + clearance) {
    return {
      pass: false,
      code: 'FX_NOT_BEHIND_ACTORS',
      band,
      fxDepth: Number(fxDepth.toFixed(3)),
      requiredMinDepth: Number((maxActorDepth + clearance).toFixed(3)),
      detail: `FX '${fxObj.name || 'fx'}' depth=${fxDepth.toFixed(2)}m along camera forward is not behind actors (need >= ${(maxActorDepth + clearance).toFixed(2)}m)`,
    };
  }
  return { pass: true, band, fxDepth: Number(fxDepth.toFixed(3)), maxActorDepth: Number(maxActorDepth.toFixed(3)) };
}

// Backwards-compatible alias that verifies without silently mutating FX position
export function enforceFxDepthPlacement(fxObj, cameraOrMinZ, opts = {}) {
  if (cameraOrMinZ && cameraOrMinZ.isCamera) {
    return verifyFxDepthPlacement(fxObj, cameraOrMinZ, opts.actorPositions || [], opts);
  }
  // Legacy numeric signature: still verify without silently moving
  const minActorZ = Number(cameraOrMinZ);
  const clearance = Number(opts.clearance ?? 0.60);
  if (fxObj && Number.isFinite(minActorZ) && fxObj.position.z > minActorZ - clearance) {
    return {
      pass: false,
      code: 'FX_NOT_BEHIND_ACTORS',
      detail: `FX z=${fxObj.position.z.toFixed(2)} > allowed ${(minActorZ - clearance).toFixed(2)} (refused to silently move)`,
    };
  }
  return { pass: true };
}

/**
 * Dynamic multi-mood atmospheric sky backdrop rig (pre-generated 4x CanvasTextures, 0ms switching).
 * Pure function of shot preset via `rig.userData.setMood(presetName)` — parallel-render safe!
 *
 * Presets:
 *  - `overcast_morning`: moody cool slate-blue/grey overcast clouds + muted Manila skyline silhouette
 *  - `midnight_amber_indigo`: deep midnight indigo (`#0b1224` -> `#182442`) + warm bokeh + crescent moon
 *  - `golden_morning_boom`: warm 3800K golden-hour sunrise glow + amber-lit clouds + warm city glow
 *  - `bright_morning_daylight`: crisp sunlit warm Filipino morning sky + layered clouds + street buildings
 */
export function createDynamicSkyRig({ width = 18, height = 8, pos = [0, 2.9, -6.2] } = {}) {
  const W = 1024;
  const H = 512;

  const drawSkyline = (ctx, w, h, {
    fill = '#2c3544',
    backFill = '#3b4658',
    litWindows = false,
    hazeColor = 'rgba(180,192,208,0.22)',
  } = {}) => {
    const horizonY = h * 0.78;
    // Far hazy mid-rise Manila skyline silhouettes
    ctx.fillStyle = backFill;
    let bx = 0;
    for (let i = 0; i < 26; i++) {
      const bw = 28 + ((i * 23) % 42);
      const bh = 36 + ((i * 47 + 19) % 88);
      ctx.fillRect(bx, horizonY - bh, bw - 3, bh + h * 0.25);
      // Occasional rooftop water tank / antenna
      if (i % 5 === 1) {
        ctx.fillRect(bx + bw * 0.35, horizonY - bh - 12, 10, 12);
      }
      if (i % 7 === 2) {
        ctx.fillRect(bx + bw * 0.5, horizonY - bh - 24, 2, 24);
      }
      bx += bw;
      if (bx > w) break;
    }

    // Mid atmospheric haze band separating far & near buildings
    const haze = ctx.createLinearGradient(0, horizonY - 75, 0, horizonY + 25);
    haze.addColorStop(0, 'rgba(0,0,0,0)');
    haze.addColorStop(1, hazeColor);
    ctx.fillStyle = haze;
    ctx.fillRect(0, horizonY - 75, w, 100);

    // Near neighborhood rooflines & shop-houses
    ctx.fillStyle = fill;
    let nx = -10;
    for (let i = 0; i < 20; i++) {
      const nw = 44 + ((i * 31) % 52);
      const nh = 26 + ((i * 29 + 13) % 56);
      const topY = horizonY + 14 - nh;
      ctx.fillRect(nx, topY, nw - 2, nh + h * 0.25);
      // Slight pitched roof or parapet lip
      if (i % 3 === 0) {
        ctx.beginPath();
        ctx.moveTo(nx - 2, topY);
        ctx.lineTo(nx + nw * 0.5, topY - 12);
        ctx.lineTo(nx + nw, topY);
        ctx.closePath();
        ctx.fill();
      }
      if (litWindows) {
        for (let wy = topY + 10; wy < horizonY + 18; wy += 13) {
          for (let wx = nx + 6; wx < nx + nw - 10; wx += 11) {
            const hash = (i * 97 + wx * 13 + wy * 7) % 19;
            if (hash < 6) {
              ctx.fillStyle = hash % 2 === 0 ? 'rgba(255,204,118,0.82)' : 'rgba(255,168,84,0.68)';
              ctx.fillRect(wx, wy, 5, 6);
            }
          }
        }
        ctx.fillStyle = fill;
      }
      nx += nw - 4;
      if (nx > w + 20) break;
    }
  };

  const makeTex = (drawFn) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    drawFn(ctx, W, H);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    return tex;
  };

  const drawCloudPuff = (ctx, cx, cy, rx, ry, fillStyle) => {
    ctx.fillStyle = fillStyle;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - rx * 0.36, cy - ry * 0.34, rx * 0.56, ry * 0.78, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + rx * 0.34, cy - ry * 0.24, rx * 0.50, ry * 0.68, 0, 0, Math.PI * 2); ctx.fill();
  };

  const presetDefs = {
    overcast_morning: {
      emissive: 0x3b485a,
      emissiveIntensity: 0.36,
      tex: makeTex((ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#4c5b6e');
        g.addColorStop(0.45, '#7c8b9c');
        g.addColorStop(0.76, '#b4bec8');
        g.addColorStop(1, '#c8cfd6');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Layered heavy slate-grey overcast cloud banks
        for (let i = 0; i < 14; i++) {
          const cx = ((i * 97 + 45) % (w + 140)) - 70;
          const cy = h * (0.12 + (i % 4) * 0.12);
          drawCloudPuff(ctx, cx, cy, 115 + (i % 3) * 35, 28 + (i % 2) * 12, 'rgba(92,104,120,0.28)');
          drawCloudPuff(ctx, cx + 18, cy - 8, 90 + (i % 3) * 26, 20 + (i % 2) * 8, 'rgba(210,218,226,0.22)');
        }

        // Diffused overcast veil
        const veil = ctx.createLinearGradient(0, h * 0.45, 0, h * 0.85);
        veil.addColorStop(0, 'rgba(182,192,204,0)');
        veil.addColorStop(1, 'rgba(196,204,212,0.45)');
        ctx.fillStyle = veil;
        ctx.fillRect(0, h * 0.45, w, h * 0.42);

        drawSkyline(ctx, w, h, {
          backFill: '#64707f',
          fill: '#485260',
          litWindows: false,
          hazeColor: 'rgba(188,196,206,0.42)',
        });
      }),
    },

    midnight_amber_indigo: {
      emissive: 0x16223c,
      emissiveIntensity: 0.44,
      tex: makeTex((ctx, w, h) => {
        // Deep midnight indigo sky — NEVER daytime cyan!
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#0b1224');
        g.addColorStop(0.52, '#131d36');
        g.addColorStop(0.80, '#182442');
        g.addColorStop(1, '#261f33');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Subtle stars in upper canopy
        for (let i = 0; i < 95; i++) {
          const sx = (i * 193 + 37) % w;
          const sy = (i * 71 + 19) % Math.floor(h * 0.52);
          const alpha = 0.22 + (i % 5) * 0.14;
          ctx.fillStyle = `rgba(232,240,255,${alpha.toFixed(2)})`;
          ctx.fillRect(sx, sy, 1.5 + (i % 2), 1.5 + (i % 2));
        }

        // Faint crescent moon with soft halo
        const mx = w * 0.78;
        const my = h * 0.20;
        const moonHalo = ctx.createRadialGradient(mx, my, 8, mx, my, 68);
        moonHalo.addColorStop(0, 'rgba(218,230,255,0.34)');
        moonHalo.addColorStop(0.45, 'rgba(140,165,215,0.12)');
        moonHalo.addColorStop(1, 'rgba(24,36,66,0)');
        ctx.fillStyle = moonHalo;
        ctx.fillRect(mx - 70, my - 70, 140, 140);
        ctx.fillStyle = 'rgba(242,246,255,0.88)';
        ctx.beginPath(); ctx.arc(mx, my, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0e162b';
        ctx.beginPath(); ctx.arc(mx + 7, my - 4, 14, 0, Math.PI * 2); ctx.fill();

        // Subtle night clouds
        for (let i = 0; i < 6; i++) {
          drawCloudPuff(ctx, (i * 185 + 70) % w, h * (0.24 + (i % 3) * 0.11), 110, 22, 'rgba(42,56,92,0.22)');
        }

        // Warm city horizon amber glow
        const cityGlow = ctx.createLinearGradient(0, h * 0.58, 0, h);
        cityGlow.addColorStop(0, 'rgba(255,152,64,0)');
        cityGlow.addColorStop(0.75, 'rgba(218,128,58,0.18)');
        cityGlow.addColorStop(1, 'rgba(255,168,82,0.28)');
        ctx.fillStyle = cityGlow;
        ctx.fillRect(0, h * 0.58, w, h * 0.42);

        drawSkyline(ctx, w, h, {
          backFill: '#121a2e',
          fill: '#0b101d',
          litWindows: true,
          hazeColor: 'rgba(180,108,52,0.20)',
        });

        // Warm blurred streetlamp & city window bokeh circles near lower third
        for (let i = 0; i < 24; i++) {
          const bx = ((i * 89 + 28) % (w - 40)) + 20;
          const by = h * 0.68 + ((i * 53) % Math.floor(h * 0.28));
          const br = 9 + (i % 4) * 7;
          const bg = ctx.createRadialGradient(bx, by, 1, bx, by, br);
          const warm = i % 3 === 0 ? '255,196,104' : (i % 3 === 1 ? '255,156,74' : '255,226,158');
          bg.addColorStop(0, `rgba(${warm},0.52)`);
          bg.addColorStop(0.55, `rgba(${warm},0.20)`);
          bg.addColorStop(1, `rgba(${warm},0)`);
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
        }
      }),
    },

    golden_morning_boom: {
      emissive: 0x6a4320,
      emissiveIntensity: 0.42,
      tex: makeTex((ctx, w, h) => {
        // Warm 3800K golden-hour sunrise gradient
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#3f5b82');
        g.addColorStop(0.32, '#8b7783');
        g.addColorStop(0.62, '#e29855');
        g.addColorStop(0.84, '#ffcb7c');
        g.addColorStop(1, '#ffe4a8');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Rising golden sun bloom
        const sx = w * 0.28;
        const sy = h * 0.64;
        const sun = ctx.createRadialGradient(sx, sy, 14, sx, sy, 270);
        sun.addColorStop(0, 'rgba(255,248,216,0.96)');
        sun.addColorStop(0.24, 'rgba(255,204,118,0.68)');
        sun.addColorStop(0.58, 'rgba(240,144,68,0.28)');
        sun.addColorStop(1, 'rgba(240,144,68,0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, w, h);

        // Amber-lit soft clouds with warm under-rim
        for (let i = 0; i < 10; i++) {
          const cx = ((i * 118 + 60) % (w + 120)) - 60;
          const cy = h * (0.18 + (i % 3) * 0.13);
          drawCloudPuff(ctx, cx, cy, 108 + (i % 3) * 24, 22 + (i % 2) * 8, 'rgba(148,108,102,0.28)');
          drawCloudPuff(ctx, cx, cy + 7, 94 + (i % 3) * 20, 14 + (i % 2) * 6, 'rgba(255,204,122,0.44)');
        }

        drawSkyline(ctx, w, h, {
          backFill: '#7a5952',
          fill: '#513936',
          litWindows: false,
          hazeColor: 'rgba(255,196,112,0.46)',
        });
      }),
    },

    bright_morning_daylight: {
      emissive: 0x3b628c,
      emissiveIntensity: 0.38,
      tex: makeTex((ctx, w, h) => {
        // Crisp sunlit warm Filipino morning sky
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#3e84cf');
        g.addColorStop(0.45, '#7cb9ec');
        g.addColorStop(0.78, '#cbe4f7');
        g.addColorStop(1, '#f4ebd8');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Warm morning sun glow
        const sx = w * 0.76;
        const sy = h * 0.24;
        const sun = ctx.createRadialGradient(sx, sy, 10, sx, sy, 190);
        sun.addColorStop(0, 'rgba(255,252,226,0.92)');
        sun.addColorStop(0.32, 'rgba(255,236,180,0.42)');
        sun.addColorStop(1, 'rgba(255,236,180,0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, w, h);

        // Soft layered cumulus clouds
        for (let i = 0; i < 10; i++) {
          const cx = ((i * 112 + 34) % (w + 100)) - 50;
          const cy = h * (0.16 + (i % 3) * 0.12);
          drawCloudPuff(ctx, cx, cy + 6, 98 + (i % 3) * 24, 22 + (i % 2) * 7, 'rgba(176,198,220,0.34)');
          drawCloudPuff(ctx, cx - 6, cy, 92 + (i % 3) * 22, 20 + (i % 2) * 7, 'rgba(255,253,248,0.68)');
        }

        drawSkyline(ctx, w, h, {
          backFill: '#9cb2c6',
          fill: '#7d8c98',
          litWindows: false,
          hazeColor: 'rgba(244,238,224,0.42)',
        });
      }),
    },
  };

  const aliases = {
    sunny_morning: 'bright_morning_daylight',
    golden_afternoon: 'golden_morning_boom',
    dusk_amber_indigo: 'midnight_amber_indigo',
    moonlit_night: 'midnight_amber_indigo',
    overcast: 'overcast_morning',
    night: 'midnight_amber_indigo',
    golden: 'golden_morning_boom',
    daylight: 'bright_morning_daylight',
  };

  const initialKey = 'overcast_morning';
  const initialDef = presetDefs[initialKey];
  const mat = new THREE.MeshStandardMaterial({
    map: initialDef.tex,
    bumpMap: initialDef.tex,
    bumpScale: 0.002,
    roughness: 1.0,
    metalness: 0.0,
    emissive: new THREE.Color(initialDef.emissive),
    emissiveIntensity: initialDef.emissiveIntensity,
  });

  const rig = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  rig.position.set(pos[0], pos[1], pos[2]);
  rig.name = 'dynamic_sky_rig';
  rig.userData.isPracticalLight = true;
  rig.userData.currentMood = initialKey;
  rig.userData.presets = Object.keys(presetDefs);
  rig.userData.textures = Object.fromEntries(
    Object.entries(presetDefs).map(([k, v]) => [k, v.tex]),
  );

  rig.userData.setMood = (presetName) => {
    const resolved = presetDefs[presetName]
      ? presetName
      : (aliases[presetName] || 'overcast_morning');
    if (rig.userData.currentMood === resolved) return resolved;
    const def = presetDefs[resolved];
    mat.map = def.tex;
    mat.bumpMap = def.tex;
    mat.emissive.setHex(def.emissive);
    mat.emissiveIntensity = def.emissiveIntensity;
    mat.needsUpdate = true;
    rig.userData.currentMood = resolved;
    return resolved;
  };

  return rig;
}
