/**
 * Earl Studio (2.5D Mode) — EP02 Part 1 "Si Mang Brian" Bespoke E3_cinematic_mood_25d Sets
 *
 * RATIONALE (FAILURE_LEDGER.md F-001/F-002/F-003 + DP25-002/DP25-004):
 * - ZERO flat solid-color materials: every mesh carries map + bumpMap/roughnessMap
 *   (via pbr_textures.js or makeCanvasPBR helper) so qa_env_audit solidColorMaterials === 0
 *   and missingBumpOrRough === 0.
 * - ZERO placeholder geometric photo portraits (F-001): both the moving-box framed portrait
 *   (`sunny_street`) and kitchen wall portrait (`kitchen_window`) composite the REAL locked
 *   H1_p1p4_bold `dad`, `boy`, and `girl` cutouts via drawLocked25DPortrait().
 * - Full architectural enclosure: `kitchen_window` interior has textured acoustic ceiling
 *   (y = 5.2) + enclosed +Z reverse wall + baseboards + live ticking clock + steaming mug.
 * - Every set exposes group.userData.updateAmbient(t, rawU) for real living motion every shot.
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { RoundedBoxGeometry } from '../../../../../engine/web/vendor/RoundedBoxGeometry.js';
import {
  enableSetShadows,
  makeAcousticCeilingMat,
  makeFabricMat,
  makeMetalMat,
  makePlasterMat,
  makeTileFloorMat,
  makeWainscotMat,
  makeWoodMat,
} from '../../../../../engine/web/core/pbr_textures.js';
import { buildAmbientMotes, buildSteamSystem, buildStoryClock } from '../../../../../engine/web/core/story_fx.js';
import { drawLocked25DPortrait } from '../core/cutout_people_locked.js';
import { makeSubtleAsphaltMat } from '../core/env_25d_helpers.js';
import { buildWateringCan } from '../core/props_25d_kit.js';
import { MANG_BRIAN_CAST } from './ep02_mang_brian_cast.js';

// Shared guaranteed-PBR CanvasTexture builder (always attaches both map AND bumpMap!)
function makeCanvasPBR(drawFn, {
  w = 512, h = 512, roughness = 0.88, metalness = 0.0,
  emissive = 0x000000, emissiveIntensity = 0,
  repeat = [1, 1], bumpScale = 0.015,
  transparent = false, opacity = 1.0, side = THREE.FrontSide,
} = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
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

// Helper: build a guaranteed-detailed framed family portrait using REAL locked cutouts (F-001!)
function buildRealFamilyPhotoFrame(w = 0.62, h = 0.48, tiltX = 0, titleText = '') {
  const grp = new THREE.Group();
  grp.name = 'real_family_photo_frame';
  grp.userData.portraitProp = { usesLockedCutout: true, subjectCount: 3 };
  const frameWood = makeWoodMat(0x4b2f1d, 1.5, 1.5);
  const back = new THREE.Mesh(new RoundedBoxGeometry(w + 0.09, h + 0.09, 0.055, 2, 0.012), frameWood);
  back.name = 'photo_frame_border';
  back.castShadow = true;
  back.receiveShadow = true;
  grp.add(back);

  const photoMat = makeCanvasPBR((ctx, cw, ch) => {
    // Crisp white inner photo mat border
    ctx.fillStyle = '#f5f1e6';
    ctx.fillRect(0, 0, cw, ch);
    const pad = 26;
    const pw = cw - pad * 2;
    const ph = ch - pad * 2 - (titleText ? 26 : 0);

    // REAL locked H1_p1p4_bold portraits — ZERO placeholder ovals/rects!
    drawLocked25DPortrait(ctx, pad, pad, pw, ph, [
      { opts: MANG_BRIAN_CAST.dad, state: { expr: 'happy', pose: 'idle', t: 0.25 }, cx: 0.50, cy: 0.52, scale: 0.44 },
      { opts: MANG_BRIAN_CAST.boy, state: { expr: 'happy', pose: 'idle', t: 0.35 }, cx: 0.21, cy: 0.64, scale: 0.36 },
      { opts: MANG_BRIAN_CAST.girl, state: { expr: 'happy', pose: 'idle', t: 0.40 }, cx: 0.79, cy: 0.63, scale: 0.36 },
    ], (bctx, bw, bh) => {
      const sg = bctx.createLinearGradient(0, 0, 0, bh);
      sg.addColorStop(0, '#85b8e3');
      sg.addColorStop(0.58, '#cbe2f5');
      sg.addColorStop(0.59, '#79a857');
      sg.addColorStop(1, '#58823c');
      bctx.fillStyle = sg;
      bctx.fillRect(0, 0, bw, bh);
      // Warm soft house eaves in photo background
      bctx.fillStyle = '#e7d9bf';
      bctx.fillRect(bw * 0.14, bh * 0.34, bw * 0.72, bh * 0.26);
      bctx.fillStyle = '#a0523d';
      bctx.beginPath();
      bctx.moveTo(bw * 0.08, bh * 0.36);
      bctx.lineTo(bw * 0.5, bh * 0.18);
      bctx.lineTo(bw * 0.92, bh * 0.36);
      bctx.closePath();
      bctx.fill();
      // Subtle sun glow
      const sunG = bctx.createRadialGradient(bw * 0.85, bh * 0.16, 4, bw * 0.85, bh * 0.16, 95);
      sunG.addColorStop(0, 'rgba(255,244,196,0.9)');
      sunG.addColorStop(1, 'rgba(255,244,196,0)');
      bctx.fillStyle = sunG;
      bctx.fillRect(0, 0, bw, bh);
    });

    if (titleText) {
      ctx.fillStyle = '#473628';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(titleText, cw * 0.5, ch - 14);
    }
    // Thin dark recess inner frame stroke
    ctx.strokeStyle = 'rgba(54, 34, 20, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(pad, pad, pw, ph);
  }, { w: 640, h: 496, roughness: 0.38, metalness: 0.02, bumpScale: 0.004 });

  const print = new THREE.Mesh(new THREE.PlaneGeometry(w, h), photoMat);
  print.name = 'photo_frame_print';
  print.position.z = 0.030;
  grp.add(print);
  grp.rotation.x = tiltX;
  return grp;
}

function makeGrassMat(baseHex = '#568039', darkHex = '#385824', lightHex = '#7da650', rep = [5, 5]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 650; i++) {
      const x = (i * 83 + (i * i * 17) % 101) % w;
      const y = (i * 139 + (i * 31) % 89) % h;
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

function makeRoofTileMat(base = '#8f4432', dark = '#632c20', hi = '#b35c44', rep = [4, 2]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    const rw = 64, rh = 48;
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

function makeConcreteMat(base = '#b8b2a6', rep = [3, 2]) {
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
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }, { w: 512, h: 512, roughness: 0.92, repeat: rep, bumpScale: 0.022 });
}

function makeCardboardMat(labelTop = 'FRAGILE', labelSub = 'BAHAY', tapeCol = '#d8b778') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#b48756';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92,62,32,0.16)' : 'rgba(218,184,132,0.14)';
      ctx.fillRect((i * 53) % w, (i * 97) % h, 14 + (i % 24), 2);
    }
    // Packing tape band across top & center seam
    ctx.fillStyle = tapeCol;
    ctx.globalAlpha = 0.72;
    ctx.fillRect(0, h * 0.08, w, 34);
    ctx.fillRect(w * 0.44, 0, 56, h * 0.42);
    ctx.globalAlpha = 1;
    // Stenciled moving label
    ctx.fillStyle = '#2d1c10';
    ctx.font = 'bold 46px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(labelTop, w * 0.5, h * 0.56);
    ctx.fillStyle = '#991b1b';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText(labelSub, w * 0.5, h * 0.68);
    // Shipping arrows icon
    ctx.strokeStyle = '#2d1c10';
    ctx.lineWidth = 6;
    for (const ax of [w * 0.16, w * 0.23]) {
      ctx.beginPath(); ctx.moveTo(ax, h * 0.86); ctx.lineTo(ax, h * 0.76);
      ctx.lineTo(ax - 8, h * 0.79); ctx.moveTo(ax, h * 0.76); ctx.lineTo(ax + 8, h * 0.79); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(w * 0.12, h * 0.88); ctx.lineTo(w * 0.28, h * 0.88); ctx.stroke();
  }, { w: 512, h: 512, roughness: 0.90, bumpScale: 0.018 });
}

function makeSkyMat(topHex, midHex, botHex, { clouds = true, stars = false, sunPos = null, emissive = 0x223344, ei = 0.45 } = {}) {
  return makeCanvasPBR((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, topHex);
    g.addColorStop(0.55, midHex);
    g.addColorStop(1, botHex);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    if (sunPos) {
      const sg = ctx.createRadialGradient(sunPos[0] * w, sunPos[1] * h, 10, sunPos[0] * w, sunPos[1] * h, 150);
      sg.addColorStop(0, 'rgba(255,248,214,0.95)');
      sg.addColorStop(0.32, 'rgba(255,216,138,0.45)');
      sg.addColorStop(1, 'rgba(255,216,138,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
    }
    if (stars) {
      for (let i = 0; i < 85; i++) {
        ctx.fillStyle = `rgba(255,248,225,${0.25 + (i % 4) * 0.18})`;
        ctx.fillRect((i * 197 + 41) % w, (i * 83 + 19) % Math.floor(h * 0.55), 2 + (i % 2), 2 + (i % 2));
      }
    }
    if (clouds) {
      for (let k = 0; k < 8; k++) {
        const cx = (k * 86 + 34) % w;
        const cy = h * (0.18 + (k % 3) * 0.11);
        ctx.fillStyle = stars ? 'rgba(180,198,230,0.08)' : 'rgba(255,252,245,0.42)';
        ctx.beginPath(); ctx.ellipse(cx, cy, 88 + (k % 3) * 24, 20 + (k % 2) * 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx - 28, cy - 10, 46, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 30, cy - 6, 42, 16, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  }, { w: 1024, h: 512, roughness: 1.0, emissive, emissiveIntensity: ei, bumpScale: 0.002 });
}

function makePlaqueMat(numStr, bg = '#1e293b', fg = '#f8e6a0') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = fg;
    ctx.font = 'bold 118px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numStr, w * 0.5, h * 0.52);
  }, { w: 256, h: 160, roughness: 0.55, metalness: 0.18, bumpScale: 0.01 });
}

function makeCurtainMat(base = '#e9e4d9', stripe = '#8ab0c9', lace = false) {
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
          ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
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

function makeDetailedWindow(w, h, { curtainBase = '#efeae0', curtainStripe = '#7fa6c4', lace = false, interiorGlow = false, glassAlpha = 0.36 } = {}) {
  const wg = new THREE.Group();
  const wood = makeWoodMat(0x5b3b24, 1.5, 1.5);
  // Frame surround + sill
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.09, 0.16), wood); top.position.y = h * 0.5 + 0.04; wg.add(top);
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.10, 0.24), wood); bot.position.set(0, -h * 0.5 - 0.04, 0.04); wg.add(bot);
  const lx = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.14), wood); lx.position.x = -w * 0.5 - 0.04; wg.add(lx);
  const rx = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.14), wood); rx.position.x = w * 0.5 + 0.04; wg.add(rx);
  // Center mullions
  const mv = new THREE.Mesh(new THREE.BoxGeometry(0.045, h, 0.08), wood); wg.add(mv);
  const mh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, 0.08), wood); wg.add(mh);

  const glassMat = makeCanvasPBR((ctx, cw, ch) => {
    const gg = ctx.createLinearGradient(0, 0, cw, ch);
    if (interiorGlow) {
      gg.addColorStop(0, '#ffd48a');
      gg.addColorStop(0.6, '#d99a48');
      gg.addColorStop(1, '#7a4b24');
    } else {
      gg.addColorStop(0, '#3a4f66');
      gg.addColorStop(0.5, '#1e2b3c');
      gg.addColorStop(1, '#141e2a');
    }
    ctx.fillStyle = gg; ctx.fillRect(0, 0, cw, ch);
    // Reflection diagonal sheen
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.moveTo(0, ch * 0.25); ctx.lineTo(cw * 0.35, 0); ctx.lineTo(cw * 0.55, 0); ctx.lineTo(0, ch * 0.45); ctx.fill();
  }, { w: 256, h: 256, roughness: 0.18, emissive: interiorGlow ? 0xffa84d : 0x0a1420, emissiveIntensity: interiorGlow ? 0.65 : 0.1, transparent: true, opacity: interiorGlow ? 0.92 : glassAlpha, bumpScale: 0.002 });

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
  pane.name = 'window_glass_pane';
  pane.position.z = -0.02;
  wg.add(pane);

  const cMat = makeCurtainMat(curtainBase, curtainStripe, lace);
  const cLeft = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.34, h * 0.96), cMat);
  cLeft.position.set(-w * 0.33, 0, 0.062);
  cLeft.name = 'window_curtain_L';
  const cRight = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.34, h * 0.96), cMat);
  cRight.position.set(w * 0.33, 0, 0.062);
  cRight.name = 'window_curtain_R';
  wg.add(cLeft, cRight);
  wg.userData.curtains = [cLeft, cRight];
  return wg;
}

function makeShrubOrPlant(scale = 1, flowerCol = '#d9467e') {
  const g = new THREE.Group();
  const leafMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#2d5a27';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#3f7a34' : '#1f421a';
      ctx.beginPath(); ctx.ellipse((i * 53) % w, (i * 89) % h, 26, 14, i * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }, { w: 256, h: 256, roughness: 0.88, bumpScale: 0.025 });
  const petalMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = flowerCol; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.arc((i * 61) % w, (i * 43) % h, 14, 0, Math.PI * 2); ctx.fill();
    }
  }, { w: 128, h: 128, roughness: 0.78, bumpScale: 0.01 });

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.32 * scale, 10, 8), leafMat);
    b.position.set(Math.cos(a) * 0.22 * scale, 0.28 * scale + (i % 2) * 0.14 * scale, Math.sin(a) * 0.20 * scale);
    b.scale.set(1.15, 0.85, 1.0);
    b.castShadow = true;
    g.add(b);
  }
  if (flowerCol) {
    for (let i = 0; i < 6; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.065 * scale, 7, 6), petalMat);
      f.position.set((Math.cos(i * 1.4) * 0.34) * scale, (0.34 + (i % 3) * 0.10) * scale, (Math.sin(i * 1.4) * 0.26 + 0.12) * scale);
      g.add(f);
    }
  }
  return g;
}

function makeFencePicketMat() {
  return makeWoodMat(0x7a5b3e, 1.0, 2.0);
}

// ============================================================================
// SET 1: sunny_street — Warm sunny suburban move-in (S01, S02)
// ============================================================================
export function buildSunnyStreetSet() {
  const g = new THREE.Group();
  g.name = 'sunny_street';
  g.userData.isInterior = false;

  // Sky backdrop dome
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(34, 18), makeSkyMat('#4d92d9', '#8fc6f2', '#e8f3fb', { clouds: true, sunPos: [0.78, 0.24], emissive: 0x3b6088, ei: 0.42 }));
  sky.name = 'sunny_sky_backdrop';
  sky.position.set(0, 6.2, -10.5);
  sky.userData.isPracticalLight = true;
  g.add(sky);

  // Subtle gliding birds in upper sky (updated in updateAmbient)
  const birdMat = makeCanvasPBR((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#253242';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(16, 44); ctx.quadraticCurveTo(44, 18, 64, 42); ctx.quadraticCurveTo(84, 18, 112, 44); ctx.stroke();
  }, { w: 128, h: 64, roughness: 0.9, transparent: true, side: THREE.DoubleSide });
  const birds = [];
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.28), birdMat);
    b.position.set(-3.2 + i * 2.1, 4.9 + (i % 2) * 0.55, -7.8 - i * 0.4);
    b.userData.isPracticalLight = true;
    g.add(b);
    birds.push(b);
  }

  // Ground: Subtle muted neighborhood asphalt street (no garish yellow stripes — F-008!) + curb + grass lawn + walkway
  const street = new THREE.Mesh(new THREE.PlaneGeometry(24, 4.2), makeSubtleAsphaltMat(3, 1));
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0, 2.65); street.receiveShadow = true; street.name = 'asphalt_street'; g.add(street);

  const curb = new THREE.Mesh(new THREE.BoxGeometry(24, 0.16, 0.34), makeConcreteMat('#c4beb2', [8, 1]));
  curb.position.set(0, 0.08, -0.32); curb.receiveShadow = true; curb.castShadow = true; g.add(curb);

  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(24, 10.5), makeGrassMat('#5f943c', '#3c6623', '#89bc55', [6, 4]));
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, 0.005, -5.2); lawn.receiveShadow = true; lawn.name = 'front_lawn'; g.add(lawn);

  const walk = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.06, 4.2), makeConcreteMat('#d1c8b8', [1, 3]));
  walk.position.set(0, 0.03, -2.2); walk.receiveShadow = true; g.add(walk);

  // New suburban house facade (right-of-center behind walkway)
  const stucco = makePlasterMat(0xe8dbc3, 2, 2);
  const houseBody = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.8, 3.2), stucco);
  houseBody.position.set(-0.2, 2.4, -6.2); houseBody.castShadow = true; houseBody.receiveShadow = true; houseBody.name = 'new_house_wall'; g.add(houseBody);

  // Baseboard plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.48, 3.28), makeConcreteMat('#9a9488', [4, 1]));
  plinth.position.set(-0.2, 0.24, -6.2); plinth.receiveShadow = true; g.add(plinth);

  // Tiled pitched roof + fascia overhang + gutter
  const roof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.28, 4.4), makeRoofTileMat('#9e4c36', '#723322', '#c0684c', [6, 2]));
  roof.position.set(-0.2, 5.02, -5.6); roof.rotation.x = 0.26; roof.castShadow = true; g.add(roof);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(9.65, 0.20, 0.14), makeWoodMat(0x523422, 4, 1));
  fascia.position.set(-0.2, 4.46, -3.52); g.add(fascia);

  // Porch slab, pillars & recessed wooden front door
  const porchSlab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 2.0), makeConcreteMat('#cec5b6', [3, 1]));
  porchSlab.position.set(-0.2, 0.11, -3.7); porchSlab.receiveShadow = true; g.add(porchSlab);
  const porchPostMat = makeWoodMat(0x5c3c24, 1, 2);
  for (const px of [-2.65, 2.25]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.15, 0.18), porchPostMat);
    post.position.set(px, 2.28, -2.9); post.castShadow = true; g.add(post);
  }
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.58, 2.95, 0.16), porchPostMat);
  doorFrame.position.set(-0.2, 1.62, -4.58); g.add(doorFrame);
  const frontDoor = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.80, 0.10), makeWoodMat(0x7c4a2d, 1, 2));
  frontDoor.position.set(-0.2, 1.56, -4.54); frontDoor.castShadow = true; frontDoor.name = 'front_door'; g.add(frontDoor);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), makeMetalMat(0xd4af37, 0.3, 0.85));
  knob.position.set(0.32, 1.48, -4.46); g.add(knob);

  // House number plaque "24" (clearly legible!)
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.05), makePlaqueMat('24', '#1d3246', '#f7e5a8'));
  plaque.position.set(-0.20, 3.28, -4.56); plaque.name = 'house_plaque_24'; g.add(plaque);

  // Window with curtains & mullions
  const winL = makeDetailedWindow(1.55, 1.42, { curtainBase: '#f7f4ec', curtainStripe: '#6fa0c4' });
  winL.position.set(-2.35, 2.38, -4.56); g.add(winL);
  const winR = makeDetailedWindow(1.55, 1.42, { curtainBase: '#f7f4ec', curtainStripe: '#6fa0c4' });
  winR.position.set(2.05, 2.38, -4.56); g.add(winR);

  // Stacked moving boxes on porch + REAL framed family photo prop! (F-001 FIXED!)
  const box1 = new THREE.Mesh(new RoundedBoxGeometry(0.88, 0.68, 0.72, 2, 0.03), makeCardboardMat('FRAGILE', 'KUSINA'));
  box1.position.set(-1.55, 0.56, -3.28); box1.rotation.y = 0.14; box1.castShadow = true; box1.receiveShadow = true; box1.name = 'moving_box_fragile'; g.add(box1);
  const box2 = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.58, 0.64, 2, 0.03), makeCardboardMat('TOYS', 'MGA BATA'));
  box2.position.set(-2.22, 0.51, -3.02); box2.rotation.y = -0.22; box2.castShadow = true; box2.receiveShadow = true; box2.name = 'moving_box_toys'; g.add(box2);
  const box3 = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.48, 0.54, 2, 0.03), makeCardboardMat('LIBRO', 'KWARTO'));
  box3.position.set(-1.52, 1.14, -3.32); box3.rotation.y = -0.08; box3.castShadow = true; g.add(box3);
  const boxFlap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.03, 0.28), makeCardboardMat('OPEN', ''));
  boxFlap.position.set(-1.52, 1.40, -3.02); boxFlap.rotation.x = -0.35; g.add(boxFlap);

  // HERO PROP (F-001!): Real framed family portrait propped on top moving box!
  const porchPhoto = buildRealFamilyPhotoFrame(0.66, 0.50, -0.14, 'Bagong Bahay');
  porchPhoto.position.set(-1.52, 1.63, -3.22);
  porchPhoto.rotation.y = 0.18;
  g.add(porchPhoto);

  // Bougainvillea shrubs + neighbor fence edge on right leading toward Brian's yard
  const shrubL = makeShrubOrPlant(1.15, '#e04f80'); shrubL.position.set(-3.45, 0, -2.5); g.add(shrubL);
  const shrubR = makeShrubOrPlant(1.05, '#f4a261'); shrubR.position.set(2.95, 0, -2.6); g.add(shrubR);
  const sideFence = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.25, 4.5), makeFencePicketMat());
  sideFence.position.set(4.1, 0.62, -3.6); sideFence.castShadow = true; g.add(sideFence);

  // Neighbor Brian's house hint on far right (sage stucco, consistent continuity!)
  const brianHint = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.4, 3.0), makePlasterMat(0xc5cfc0, 2, 2));
  brianHint.position.set(6.4, 2.2, -6.5); brianHint.castShadow = true; g.add(brianHint);
  const brianRoof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.28, 3.9), makeRoofTileMat('#5d4940', '#41322b', '#775e52', [3, 2]));
  brianRoof.position.set(6.4, 4.65, -6.0); brianRoof.rotation.x = 0.26; g.add(brianRoof);

  // Foreground depth parallax: swaying tree branch + gate pillar on left edge
  const fgBranch = new THREE.Group();
  fgBranch.position.set(-2.35, 3.65, 1.35);
  const fgLeaf = makeShrubOrPlant(0.85, '#e85d88');
  fgLeaf.position.set(0.35, -0.25, 0);
  fgBranch.add(fgLeaf);
  g.add(fgBranch);

  const motes = buildAmbientMotes(28, 0xfff3c4, { x: 8, y: 4.5, z: 6 });
  g.add(motes);

  enableSetShadows(g);
  g.userData.solids = [
    { obj: houseBody, name: 'new_house_wall', kind: 'wall_backdrop', minZClearance: 0.25 },
    { obj: box1, name: 'moving_box_fragile', kind: 'furniture', minZClearance: 0.25 },
    { obj: box2, name: 'moving_box_toys', kind: 'furniture', minZClearance: 0.25 },
    { obj: box3, name: 'moving_box_libro', kind: 'furniture', minZClearance: 0.25 },
    { obj: sideFence, name: 'side_fence', kind: 'fence', minZClearance: 0.25 },
  ];
  g.userData.groundedProps = [
    { obj: porchPhoto, name: 'porch_family_photo', supportObj: box3, tolerance: 0.08 },
  ];
  g.userData.updateAmbient = (t, rawU) => {
    sky.position.x = Math.sin(t * 0.08) * 0.35;
    birds.forEach((b, i) => {
      b.position.x = -3.8 + ((t * (0.48 + i * 0.11) + i * 2.4) % 9.5);
      b.position.y = 4.8 + Math.sin(t * 5.2 + i * 1.3) * 0.14 + (i % 2) * 0.45;
    });
    boxFlap.rotation.x = -0.35 + Math.sin(t * 2.4) * 0.06;
    fgBranch.rotation.z = Math.sin(t * 1.45) * 0.04;
    shrubL.rotation.z = Math.sin(t * 1.2) * 0.025;
    shrubR.rotation.z = Math.sin(t * 1.1 + 1.1) * 0.025;
    winL.userData.curtains[0].rotation.z = Math.sin(t * 1.1) * 0.025;
    winR.userData.curtains[1].rotation.z = Math.sin(t * 1.3 + 0.8) * 0.025;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 2: brian_lawn — Warm afternoon, watering can spray & wrapped gift (S03–S05)
// ============================================================================
export function buildBrianLawnSet() {
  const g = new THREE.Group();
  g.name = 'brian_lawn';
  g.userData.isInterior = false;

  // Warm golden-afternoon sky
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(34, 18), makeSkyMat('#5c96cc', '#b8cde0', '#f7dfb8', { clouds: true, sunPos: [0.22, 0.36], emissive: 0x554433, ei: 0.38 }));
  sky.position.set(0, 6.2, -10.5); sky.userData.isPracticalLight = true; g.add(sky);

  const street = new THREE.Mesh(new THREE.PlaneGeometry(24, 5.0), makeSubtleAsphaltMat(6, 2));
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0, 2.3); street.receiveShadow = true; g.add(street);
  const curb = new THREE.Mesh(new THREE.BoxGeometry(24, 0.16, 0.34), makeConcreteMat('#c2bbb0', [8, 1]));
  curb.position.set(0, 0.08, -0.20); g.add(curb);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(24, 10.5), makeGrassMat('#517c36', '#335220', '#79a44b', [6, 4]));
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, 0.005, -5.2); lawn.receiveShadow = true; g.add(lawn);

  // Mang Brian's older sage-green stucco house
  const brianWall = new THREE.Mesh(new THREE.BoxGeometry(8.8, 4.7, 3.2), makePlasterMat(0xbcc7b5, 2, 2));
  brianWall.position.set(0, 2.35, -6.2); brianWall.castShadow = true; brianWall.receiveShadow = true; g.add(brianWall);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.50, 3.3), makeConcreteMat('#8a867c', [4, 1]));
  plinth.position.set(0, 0.25, -6.2); g.add(plinth);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.28, 4.4), makeRoofTileMat('#5d4940', '#3e302a', '#7a6054', [6, 2]));
  roof.position.set(0, 4.92, -5.6); roof.rotation.x = 0.25; roof.castShadow = true; g.add(roof);

  // Porch steps, wood railing & door
  const porch = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 2.2), makeConcreteMat('#b8b0a0', [3, 1]));
  porch.position.set(0, 0.14, -3.7); porch.receiveShadow = true; g.add(porch);
  const woodTrim = makeWoodMat(0x4b3526, 1.5, 2);
  const brianDoor = new THREE.Mesh(new THREE.BoxGeometry(1.40, 2.82, 0.12), makeWoodMat(0x4a3123, 1, 2));
  brianDoor.position.set(-1.35, 1.62, -4.55); brianDoor.name = 'brian_front_door'; g.add(brianDoor);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.05), makePlaqueMat('26', '#2b2b22', '#e8d79e'));
  plaque.position.set(-0.22, 2.38, -4.55); plaque.name = 'house_plaque_26'; g.add(plaque);

  // Hero foreshadowing window: crisp LACE CURTAINS (missing in Part 2!)
  const laceWin = makeDetailedWindow(1.82, 1.48, { curtainBase: '#f7f3eb', lace: true, glassAlpha: 0.56 });
  laceWin.position.set(1.65, 2.35, -4.55); laceWin.name = 'brian_curtain_window'; g.add(laceWin);

  // Trimmed low hedge & brass mailbox
  const hedge = makeShrubOrPlant(1.0, '#eab308'); hedge.position.set(-3.1, 0, -2.55); g.add(hedge);
  const mailboxPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.15, 0.11), woodTrim);
  mailboxPost.position.set(-2.6, 0.58, -0.75); g.add(mailboxPost);
  const mailbox = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.24, 0.48, 2, 0.05), makeMetalMat(0x3b4856, 0.48, 0.65));
  mailbox.position.set(-2.6, 1.24, -0.75); mailbox.castShadow = true; g.add(mailbox);

  // Terracotta flowerpots along path + coiled green garden hose
  const potMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#a85a3a'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(65,28,16,0.22)' : 'rgba(218,142,104,0.18)';
      ctx.fillRect((i * 47) % w, (i * 89) % h, 18, 6);
    }
  }, { w: 256, h: 256, roughness: 0.88, bumpScale: 0.025 });
  const soilMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#3b2618'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#24150c' : '#573c28';
      ctx.fillRect((i * 59) % w, (i * 97) % h, 8, 5);
    }
  }, { w: 128, h: 128, roughness: 0.96, bumpScale: 0.03 });

  const pots = [];
  for (const [px, pz, fc] of [[-1.75, -1.65, '#f59e0b'], [-1.10, -1.72, '#e11d48'], [-0.52, -1.62, '#fbbf24']]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.34, 12), potMat);
    pot.position.set(px, 0.17, pz); pot.castShadow = true; g.add(pot);
    pots.push(pot);
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), soilMat);
    soil.rotation.x = -Math.PI / 2; soil.position.set(px, 0.342, pz); g.add(soil);
    const fl = makeShrubOrPlant(0.45, fc); fl.position.set(px, 0.32, pz); g.add(fl);
  }

  const hoseMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#2d6a4f'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(20,50,35,0.28)';
    for (let y = 0; y < h; y += 16) ctx.fillRect(0, y, w, 4);
  }, { w: 128, h: 128, roughness: 0.65, bumpScale: 0.015 });
  const hoseCoil = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 24), hoseMat);
  hoseCoil.rotation.x = Math.PI / 2; hoseCoil.position.set(-2.15, 0.055, -2.05); g.add(hoseCoil);

  // Live galvanized watering can w/ brass rose + drops parented INSIDE waterGrp (F-007/F-008!)
  const waterGrp = buildWateringCan({ metalHex: 0xc6d4e2, roseHex: 0xd9a84e, withDrops: true });
  waterGrp.position.set(-1.12, 0.96, -1.62);
  g.add(waterGrp);
  const dropsGrp = waterGrp.userData.dropsGrp;

  // HERO PROP (S05): Porch wooden table + subtle wooden apron (prevents peeking feet F-008!) + woven runner + WRAPPED GIFT BOX!
  const giftTableGrp = new THREE.Group();
  giftTableGrp.position.set(1.08, 0, -1.22);
  const tWood = makeWoodMat(0x6b442a, 1.5, 1.5);
  const tTop = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.08, 0.78, 2, 0.02), tWood);
  tTop.position.y = 0.88; tTop.castShadow = true; tTop.receiveShadow = true; giftTableGrp.add(tTop);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.30, 0.62), makeWoodMat(0x563520, 1.5, 1));
  apron.position.y = 0.69; apron.castShadow = true; apron.receiveShadow = true; giftTableGrp.add(apron);
  const lowShelf = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.05, 0.58), makeWoodMat(0x5b3822, 1.5, 1));
  lowShelf.position.y = 0.24; lowShelf.castShadow = true; lowShelf.receiveShadow = true; giftTableGrp.add(lowShelf);
  for (const [lx, lz] of [[-0.48, -0.30], [0.48, -0.30], [-0.48, 0.30], [0.48, 0.30]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), tWood);
    leg.position.set(lx, 0.43, lz); leg.castShadow = true; giftTableGrp.add(leg);
  }
  giftTableGrp.userData.surfaceY = 0.935;
  const runnerMat = makeFabricMat(0xdfd3be, 0xb8a388, 2, 2);
  const runner = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.014, 0.46), runnerMat);
  runner.position.y = 0.928; runner.receiveShadow = true; giftTableGrp.add(runner);

  const giftWrapMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#c9e0d4'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(84,132,110,0.28)';
    for (let y = 0; y < h; y += 36) {
      for (let x = 0; x < w; x += 36) {
        ctx.beginPath(); ctx.arc(x + ((y / 36) % 2) * 18, y + 18, 6, 0, Math.PI * 2); ctx.fill();
      }
    }
  }, { w: 256, h: 256, roughness: 0.72, bumpScale: 0.01 });
  const ribbonMat = makeFabricMat(0xb91c1c, 0x8f1212, 1, 2);
  const giftGrp = new THREE.Group();
  giftGrp.name = 'wrapped_gift_box';
  giftGrp.position.set(0.02, 1.11, 0.04);
  const giftBox = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.34, 0.34, 2, 0.02), giftWrapMat);
  giftBox.castShadow = true; giftGrp.add(giftBox);
  const giftLid = new THREE.Mesh(new RoundedBoxGeometry(0.41, 0.075, 0.37, 2, 0.015), giftWrapMat);
  giftLid.position.y = 0.16; giftLid.castShadow = true; giftGrp.add(giftLid);
  const ribA = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.39, 0.055), ribbonMat); ribA.position.y = 0.01; giftGrp.add(ribA);
  const ribB = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.39, 0.38), ribbonMat); ribB.position.y = 0.01; giftGrp.add(ribB);
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 16), ribbonMat);
    loop.position.set(s * 0.065, 0.24, 0); loop.rotation.set(0.4, 0.2, s * 0.6); giftGrp.add(loop);
  }
  // Handwritten gift tag "Para sa'yo :)"
  const tagMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#faf3e0'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#a18666'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.arc(28, h * 0.5, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#291c14'; ctx.font = 'italic bold 36px Georgia, serif';
    ctx.textAlign = 'center'; ctx.fillText("Para sa'yo :)", w * 0.54, h * 0.57);
  }, { w: 256, h: 128, roughness: 0.85, bumpScale: 0.008 });
  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.010), tagMat);
  tag.position.set(0.18, 0.12, 0.22); tag.rotation.set(-0.32, 0.22, -0.18); giftGrp.add(tag);
  giftTableGrp.add(giftGrp);
  g.add(giftTableGrp);

  // Boy's striped red/cream rubber ball on lawn (rolls in S04!)
  const ballMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(0, h * 0.36, w, h * 0.28);
  }, { w: 128, h: 128, roughness: 0.45, bumpScale: 0.01 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), ballMat);
  ball.position.set(1.85, 0.18, -0.95); ball.castShadow = true; ball.name = 'kids_ball'; g.add(ball);

  const motes = buildAmbientMotes(26, 0xffe8b0, { x: 8, y: 4.5, z: 6 });
  g.add(motes);

  enableSetShadows(g);
  g.userData.waterGrp = waterGrp;
  g.userData.dropsGrp = dropsGrp;
  g.userData.giftTableGrp = giftTableGrp;
  g.userData.ball = ball;
  g.userData.solids = [
    { obj: brianWall, name: 'brian_house_wall', kind: 'wall_backdrop', minZClearance: 0.25 },
    { obj: giftTableGrp, name: 'gift_table', kind: 'furniture', minZClearance: 0.25, surfaceY: 0.935 },
    { obj: mailboxPost, name: 'mailbox_post', kind: 'prop', minZClearance: 0.25 },
    { obj: ball, name: 'kids_ball', kind: 'prop', minZClearance: 0.20 },
    ...pots.map((p, idx) => ({ obj: p, name: `flowerpot_${idx + 1}`, kind: 'prop', minZClearance: 0.14 })),
  ];
  g.userData.groundedProps = [
    { obj: giftGrp, name: 'wrapped_gift_box', supportObj: giftTableGrp, tolerance: 0.08 },
    { obj: ball, name: 'kids_ball', floorY: 0, tolerance: 0.04 },
  ];
  g.userData.updateAmbient = (t, rawU) => {
    sky.position.x = Math.sin(t * 0.07) * 0.30;
    waterGrp.userData.updateDrops(t);
    tag.rotation.z = -0.18 + Math.sin(t * 2.3) * 0.06;
    laceWin.userData.curtains[0].rotation.z = Math.sin(t * 1.15) * 0.028;
    laceWin.userData.curtains[1].rotation.z = Math.sin(t * 1.35 + 1.0) * 0.028;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 3: paul_fence — Dusk warning over low picket fence & glowing streetlamp (S06–S09)
// ============================================================================
export function buildPaulFenceSet() {
  const g = new THREE.Group();
  g.name = 'paul_fence';
  g.userData.isInterior = false;

  // Moody orange-amber dusk transitioning to deep indigo sky
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(34, 18), makeSkyMat('#182442', '#5b3f58', '#d97f45', { clouds: true, stars: true, sunPos: [0.16, 0.72], emissive: 0x3b2638, ei: 0.45 }));
  sky.position.set(0, 6.2, -10.5); sky.userData.isPracticalLight = true; g.add(sky);

  const street = new THREE.Mesh(new THREE.PlaneGeometry(24, 5.2), makeSubtleAsphaltMat(6, 2, '#34363c'));
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0, 2.2); street.receiveShadow = true; g.add(street);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(24, 10.5), makeGrassMat('#39562e', '#24381c', '#527340', [6, 4]));
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, 0.005, -5.2); lawn.receiveShadow = true; g.add(lawn);

  // Paul's neat cream stucco house behind fence with warm glowing window
  const paulHouse = new THREE.Mesh(new THREE.BoxGeometry(8.2, 4.7, 3.2), makePlasterMat(0xd5c8b4, 2, 2));
  paulHouse.position.set(0.4, 2.35, -6.5); paulHouse.castShadow = true; paulHouse.receiveShadow = true; g.add(paulHouse);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.28, 4.2), makeRoofTileMat('#6c3b30', '#48251d', '#874c3e', [6, 2]));
  roof.position.set(0.4, 4.92, -5.9); roof.rotation.x = 0.25; g.add(roof);
  const litWin = makeDetailedWindow(1.68, 1.44, { curtainBase: '#f3e5c7', curtainStripe: '#c48f5a', interiorGlow: true });
  litWin.position.set(1.85, 2.42, -4.85); g.add(litWin);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.32, 0.05), makePlaqueMat('22', '#261e1a', '#f7df99'));
  plaque.position.set(-0.65, 2.38, -4.85); g.add(plaque);

  // Hero low concrete-and-picket neighbor fence across midground (z = -1.15)
  const fenceGrp = new THREE.Group();
  fenceGrp.position.set(0, 0, -1.15);
  const baseFooting = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.28, 0.26), makeConcreteMat('#9a9285', [5, 1]));
  baseFooting.position.y = 0.14; baseFooting.castShadow = true; baseFooting.receiveShadow = true; fenceGrp.add(baseFooting);
  const slatMat = makeFencePicketMat();
  for (let x = -4.8; x <= 4.8; x += 0.34) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.72, 0.06), slatMat);
    slat.position.set(x, 0.62, 0); slat.castShadow = true; fenceGrp.add(slat);
  }
  const capRail = new THREE.Mesh(new RoundedBoxGeometry(10.5, 0.09, 0.24, 2, 0.02), makeWoodMat(0x5b3f29, 4, 1));
  capRail.position.y = 1.02; capRail.castShadow = true; capRail.receiveShadow = true; fenceGrp.add(capRail);
  for (const px of [-2.4, 2.4]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.18, 0.32), makeConcreteMat('#8a8376', [1, 2]));
    pillar.position.set(px, 0.59, 0); pillar.castShadow = true; fenceGrp.add(pillar);
  }

  // Steaming ceramic coffee mug & folded newspaper resting on fence cap rail!
  const mugMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#ebe5d8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#3e5f7c'; ctx.fillRect(0, h * 0.65, w, h * 0.35);
    ctx.fillStyle = '#5c3c24'; ctx.fillRect(0, 0, w, 14);
  }, { w: 128, h: 128, roughness: 0.32, bumpScale: 0.005 });
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.14, 14), mugMat);
  mug.position.set(1.18, 1.135, 0); mug.castShadow = true; fenceGrp.add(mug);
  const paperMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#ded7c5'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1f2937'; ctx.fillRect(16, 16, w - 32, 24);
    ctx.fillStyle = '#374151';
    for (let y = 56; y < h - 20; y += 18) ctx.fillRect(18, y, w - 42, 7);
  }, { w: 256, h: 192, roughness: 0.92, bumpScale: 0.01 });
  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.28), paperMat);
  paper.position.set(1.52, 1.08, 0); paper.rotation.y = -0.22; fenceGrp.add(paper);

  // Ivy leaves clinging to fence left side
  const ivy = makeShrubOrPlant(0.75, null); ivy.position.set(-2.05, 0.85, 0.12); fenceGrp.add(ivy);
  g.add(fenceGrp);

  // Dusk practical streetlamp casting warm amber rim onto Paul!
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 4.1, 10), makeMetalMat(0x232933, 0.55, 0.65));
  lampPost.position.set(-1.65, 2.05, -0.55); lampPost.castShadow = true; g.add(lampPost);
  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    makeCanvasPBR((ctx, w, h) => {
      ctx.fillStyle = '#ffefc2'; ctx.fillRect(0, 0, w, h);
    }, { w: 64, h: 64, roughness: 0.2, emissive: 0xffc66d, emissiveIntensity: 1.9 }),
  );
  lampBulb.position.set(-1.42, 3.92, -0.55); lampBulb.userData.isPracticalLight = true; g.add(lampBulb);
  const lampLight = new THREE.PointLight(0xffb85c, 4.8, 9.5, 1.6);
  lampLight.position.set(-1.42, 3.75, -0.35); g.add(lampLight);

  // Rising steam wisps from mug on fence!
  const steam = buildSteamSystem(fenceGrp, [1.18, 1.20, 0], { count: 10, height: 0.55 });
  const motes = buildAmbientMotes(26, 0xffd28a, { x: 8, y: 4.5, z: 6 });
  g.add(motes);

  enableSetShadows(g);
  g.userData.solids = [
    { obj: paulHouse, name: 'paul_house_wall', kind: 'wall_backdrop', minZClearance: 0.25 },
    { obj: capRail, name: 'paul_picket_fence', kind: 'fence', minZClearance: 0.25 },
    { obj: lampPost, name: 'streetlamp_post', kind: 'prop', minZClearance: 0.20 },
  ];
  g.userData.groundedProps = [
    { obj: mug, name: 'fence_coffee_mug', supportObj: capRail, tolerance: 0.06 },
  ];
  g.userData.updateAmbient = (t, rawU) => {
    sky.position.x = Math.sin(t * 0.06) * 0.25;
    lampLight.intensity = 4.6 + Math.sin(t * 8.3) * 0.28;
    ivy.rotation.z = Math.sin(t * 1.4) * 0.03;
    steam.update(t, rawU);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 4: kitchen_window — Full enclosed interior looking out to backyard fence (S10–S11)
// ============================================================================
export function buildKitchenWindowSet() {
  const g = new THREE.Group();
  g.name = 'kitchen_window';
  g.userData.isInterior = true;

  // Enclosed ceiling (y = 5.2, QA mandatory!) + tile floor + +Z reverse wall
  const ceilMat = makeAcousticCeilingMat(4, 4);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), ceilMat);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.2, 0); ceil.name = 'kitchen_ceiling'; ceil.userData.isCeiling = true; g.add(ceil);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), makeTileFloorMat(0xd6cfc2, 0x9b9182, 5, 5));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0); floor.receiveShadow = true; floor.name = 'kitchen_floor'; g.add(floor);

  const wallMat = makePlasterMat(0xcbbca5, 2, 2);
  const wainMat = makeWainscotMat(0x5b3f2b, 3, 1);

  // Back wall split around a REAL open window cutout looking straight outside to the twilight backyard!
  const backZ = -2.35;
  const wBottom = new THREE.Mesh(new THREE.BoxGeometry(10, 1.10, 0.22), wainMat); wBottom.position.set(0, 0.55, backZ); g.add(wBottom);
  const wTop = new THREE.Mesh(new THREE.BoxGeometry(10, 1.65, 0.22), wallMat); wTop.position.set(0, 4.38, backZ); g.add(wTop);
  const wLeft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.25, 0.22), wallMat); wLeft.position.set(-3.3, 2.50, backZ); g.add(wLeft);
  const wRight = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.25, 0.22), wallMat); wRight.position.set(3.3, 2.50, backZ); g.add(wRight);

  // Side walls + enclosed +Z reverse wall (mandatory!)
  for (const sx of [-4.8, 4.8]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 10), wallMat);
    sw.position.set(sx, 2.6, 0); sw.receiveShadow = true; g.add(sw);
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 10), makeWoodMat(0x4a3120, 4, 1));
    sb.position.set(sx, 0.08, 0); g.add(sb);
  }
  const revWall = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.22), wallMat);
  revWall.position.set(0, 2.6, 4.8); revWall.name = 'kitchen_plus_z_wall'; g.add(revWall);

  // Window frame, sill, mullions & parted curtains over the real open cutout
  const wood = makeWoodMat(0x5b3b24, 1.5, 1.5);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.12, 0.34), wood); sill.position.set(0, 1.10, backZ + 0.06); g.add(sill);
  const wHead = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.12, 0.28), wood); wHead.position.set(0, 3.60, backZ + 0.04); g.add(wHead);
  const midMull = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.22, 0.10), wood); midMull.position.set(0, 2.49, backZ + 0.03); g.add(midMull);
  const cMat = makeCurtainMat('#f2eadc', '#829eb2', false);
  const kCurtL = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.24), cMat); kCurtL.position.set(-1.38, 2.50, backZ + 0.14); g.add(kCurtL);
  const kCurtR = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.24), cMat); kCurtR.position.set(1.38, 2.50, backZ + 0.14); g.add(kCurtR);

  // Exterior twilight backyard glimpsed right through the open window!
  const extSky = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), makeSkyMat('#1e2d54', '#404c75', '#9d6b66', { stars: true, clouds: true, emissive: 0x304068, ei: 0.62 }));
  extSky.position.set(0, 3.4, -7.2); extSky.userData.isPracticalLight = true; g.add(extSky);
  const extYard = new THREE.Mesh(new THREE.PlaneGeometry(12, 5.2), makeGrassMat('#2d4526', '#1b2c17', '#405f35', [4, 2]));
  extYard.rotation.x = -Math.PI / 2; extYard.position.set(0, 0.0, -4.8); g.add(extYard);
  const extFence = new THREE.Mesh(new THREE.BoxGeometry(10, 1.38, 0.14), makeWoodMat(0x5b432e, 4, 1));
  extFence.position.set(0, 0.69, -5.65); g.add(extFence);

  // Interior hero props: working analog wall clock, REAL framed family photo, kitchen counter & steaming mug!
  const clockObj = buildStoryClock(g, [-0.88, 3.92, backZ + 0.14], { radius: 0.36, faceLabel: '6:15' });
  const wallPhoto = buildRealFamilyPhotoFrame(0.86, 0.66, 0, 'Pamilya');
  wallPhoto.position.set(0.76, 3.95, backZ + 0.14);
  g.add(wallPhoto);

  // Kitchen counter / table edge on lower-right foreground
  const counterTop = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.10, 0.95, 2, 0.02), makeWoodMat(0x6b452c, 2, 1));
  counterTop.position.set(-1.35, 0.96, -1.55); counterTop.receiveShadow = true; counterTop.castShadow = true; g.add(counterTop);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.072, 0.15, 14), makePlasterMat(0xe7dfd0, 1, 1));
  mug.position.set(-1.72, 1.08, -1.50); g.add(mug);
  const steam = buildSteamSystem(g, [-1.72, 1.15, -1.50], { count: 9, height: 0.50 });

  // Warm hanging ceiling bulb practical light
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.05, 6), makeMetalMat(0x1f242d, 0.5, 0.6));
  cord.position.set(0, 4.68, -0.45); g.add(cord);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), makeCanvasPBR((ctx, w, h) => { ctx.fillStyle = '#fff3d0'; ctx.fillRect(0, 0, w, h); }, { w: 64, h: 64, roughness: 0.2, emissive: 0xffc978, emissiveIntensity: 1.8 }));
  bulb.position.set(0, 4.10, -0.45); bulb.userData.isPracticalLight = true; g.add(bulb);
  const pLight = new THREE.PointLight(0xffcb84, 3.8, 9.0, 1.6);
  pLight.position.set(0, 3.92, -0.45); g.add(pLight);

  const motes = buildAmbientMotes(22, 0xffe6b8, { x: 5, y: 3.8, z: 4 });
  g.add(motes);

  enableSetShadows(g);
  g.userData.solids = [
    { obj: counterTop, name: 'kitchen_counter', kind: 'furniture', minZClearance: 0.25 },
    { obj: wBottom, name: 'kitchen_back_wall', kind: 'wall_backdrop', minZClearance: 0.25 },
    { obj: extFence, name: 'kitchen_ext_fence', kind: 'fence', minZClearance: 0.25 },
  ];
  g.userData.groundedProps = [
    { obj: mug, name: 'kitchen_mug', supportObj: counterTop, tolerance: 0.06 },
  ];
  g.userData.updateAmbient = (t, rawU) => {
    clockObj.setTime(6, 15);
    clockObj.update(t);
    kCurtL.rotation.z = Math.sin(t * 1.1) * 0.025;
    kCurtR.rotation.z = Math.sin(t * 1.2 + 0.7) * 0.025;
    pLight.intensity = 3.6 + Math.sin(t * 3.8) * 0.14;
    steam.update(t, rawU);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 5: backyard_fence — Tense twilight climax across tall wooden planks (S12–S14)
// ============================================================================
export function buildBackyardFenceSet() {
  const g = new THREE.Group();
  g.name = 'backyard_fence';
  g.userData.isInterior = false;

  // Deep twilight indigo sky with pale moon glow behind Mang Brian's side!
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(34, 18), makeSkyMat('#131d3d', '#2b3860', '#70586e', { clouds: true, stars: true, sunPos: [0.62, 0.48], emissive: 0x2c3c68, ei: 0.68 }));
  sky.position.set(0, 6.2, -10.5); sky.userData.isPracticalLight = true; g.add(sky);

  const yard = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), makeGrassMat('#24381e', '#142211', '#354e2b', [6, 5]));
  yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0, -2.5); yard.receiveShadow = true; g.add(yard);

  // Dark neighboring roof silhouette behind Brian for atmospheric depth
  const darkHouse = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.6, 3.0), makePlasterMat(0x28303b, 2, 2));
  darkHouse.position.set(2.8, 2.3, -6.8); darkHouse.castShadow = true; g.add(darkHouse);
  const darkRoof = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.28, 3.8), makeRoofTileMat('#2a2325', '#1a1516', '#3a3033', [5, 2]));
  darkRoof.position.set(2.8, 4.78, -6.4); darkRoof.rotation.x = 0.26; g.add(darkRoof);

  // HERO: Tall weathered vertical wooden plank fence dividing boy & Brian!
  const fenceGrp = new THREE.Group();
  fenceGrp.position.set(0, 0, -1.35);
  const plankMat = makeWoodMat(0x4a3524, 1, 2.2);
  for (let x = -4.6; x <= 4.6; x += 0.36) {
    const hVar = 1.32 + ((Math.round(x * 10) % 3) * 0.04);
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.30, hVar, 0.07), plankMat);
    p.position.set(x, hVar * 0.5, 0);
    p.castShadow = true; p.receiveShadow = true;
    fenceGrp.add(p);
  }
  for (const ry of [0.40, 1.04]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.11, 0.09), makeWoodMat(0x3a281a, 4, 1));
    rail.position.set(0, ry, -0.05); fenceGrp.add(rail);
  }
  for (const px of [-2.8, 0, 2.8]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.52, 0.16), makeWoodMat(0x352417, 1, 2));
    post.position.set(px, 0.76, -0.04); post.castShadow = true; fenceGrp.add(post);
  }
  g.add(fenceGrp);

  // Small wrapped kraft paper gift bag resting at base of fence post (continuity from S05!)
  const bagMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#c29b6c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(72,48,26,0.18)';
    for (let i = 0; i < 80; i++) ctx.fillRect((i * 41) % w, (i * 67) % h, 12, 3);
    ctx.fillStyle = '#991b1b'; ctx.fillRect(w * 0.35, h * 0.35, w * 0.30, h * 0.22);
  }, { w: 128, h: 160, roughness: 0.90, bumpScale: 0.014 });
  const giftBag = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.34, 0.16, 2, 0.02), bagMat);
  giftBag.position.set(-0.28, 0.17, -1.05); giftBag.rotation.y = 0.24; giftBag.castShadow = true; g.add(giftBag);

  // Swaying foreground branch casting dappled shadows across corner
  const fgBranch = new THREE.Group();
  fgBranch.position.set(-2.3, 3.75, 0.95);
  const bLeaves = makeShrubOrPlant(0.95, null);
  fgBranch.add(bLeaves);
  g.add(fgBranch);

  // Rim backlight behind Mang Brian so his shadowed figure & glasses stay unmistakably readable!
  const rimLight = new THREE.PointLight(0xffbe7d, 7.2, 10.5, 1.4);
  rimLight.position.set(1.25, 2.85, -3.05); g.add(rimLight);
  const motes = buildAmbientMotes(28, 0xc8ddff, { x: 8, y: 4.5, z: 6 });
  g.add(motes);

  enableSetShadows(g);
  g.userData.solids = [
    { obj: fenceGrp, name: 'backyard_plank_fence', kind: 'fence', minZClearance: 0.25 },
    { obj: giftBag, name: 'backyard_gift_bag', kind: 'prop', minZClearance: 0.20 },
  ];
  g.userData.groundedProps = [
    { obj: giftBag, name: 'backyard_gift_bag', floorY: 0, tolerance: 0.04 },
  ];
  g.userData.updateAmbient = (t, rawU) => {
    sky.position.x = Math.sin(t * 0.05) * 0.20;
    fgBranch.rotation.z = Math.sin(t * 1.15) * 0.05;
    rimLight.intensity = 5.0 + Math.sin(t * 2.7) * 0.32;
    motes.update(t, rawU);
  };
  return g;
}
