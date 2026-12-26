import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

/**
 * Earl Studio — Reusable Cinematic Story FX Module (v4 Masterpiece):
 *  1) Textured Flying Clothes & Duffel Bag Arc System (knit, denim, plaid, jacket, canvas duffel
 *     with map + bumpMap + roughnessMap, motion streaks, bounce-settle <= 0.88, & pileGroup!)
 *  2) Shared CLOTHES_THROW_SCHEDULE exported so animator.js syncs rage_throw to the millisecond!
 *  3) buildDustBurstSystem(group, events) — soft textured landing/stomp dust puffs
 *  4) buildRainSystem(group, opts) — subtle night drizzle streaks + expanding puddle ripples
 *  5) buildMothsSystem(group, anchorPos, opts) — tiny warm-glow moths orbiting porch lantern
 *  6) Decaying Impact Camera Punch getImpactShake(kindOrT, localTOrStr, dur) — ZERO idle shake!
 *  7) Subtle Ambient Floating Dust Motes / Warm Bokeh Depth Particles
 */

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// Single source of truth for flying clothes launch & landing timing (all settle <= 0.88!)
export const CLOTHES_THROW_SCHEDULE = [
  { index: 0, kind: 'knit',   hex: '#2563eb', accent: '#93c5fd', delay: 0.020, flightDur: 0.285, bounceDur: 0.070, hand: 'R' },
  { index: 1, kind: 'plaid',  hex: '#dc2626', accent: '#fca5a5', delay: 0.070, flightDur: 0.295, bounceDur: 0.070, hand: 'L' },
  { index: 2, kind: 'denim',  hex: '#334155', accent: '#94a3b8', delay: 0.120, flightDur: 0.305, bounceDur: 0.072, hand: 'R' },
  { index: 3, kind: 'knit',   hex: '#e2e8f0', accent: '#cbd5e1', delay: 0.170, flightDur: 0.285, bounceDur: 0.070, hand: 'L' },
  { index: 4, kind: 'oxford', hex: '#16a34a', accent: '#bbf7d0', delay: 0.220, flightDur: 0.300, bounceDur: 0.072, hand: 'R' },
  { index: 5, kind: 'knit',   hex: '#f59e0b', accent: '#fde68a', delay: 0.270, flightDur: 0.290, bounceDur: 0.070, hand: 'L' },
  { index: 6, kind: 'denim',  hex: '#1e3a5f', accent: '#93c5fd', delay: 0.320, flightDur: 0.305, bounceDur: 0.072, hand: 'R' },
  { index: 7, kind: 'plaid',  hex: '#7c3aed', accent: '#ddd6fe', delay: 0.370, flightDur: 0.295, bounceDur: 0.072, hand: 'L' },
  { index: 8, kind: 'oxford', hex: '#0284c7', accent: '#bae6fd', delay: 0.420, flightDur: 0.300, bounceDur: 0.074, hand: 'R' },
  // Heavy duffel bag finale: launches at 0.48, hits ground at 0.79, bounce settles at 0.875 <= 0.88!
  { index: 9, kind: 'duffel', hex: '#283548', accent: '#0f172a', delay: 0.480, flightDur: 0.310, bounceDur: 0.085, hand: 'B' },
];

// =========================================================================
// Procedural Canvas2D Fabric Texture Cache (map + bumpMap + roughnessMap)
// =========================================================================
const _texCache = new Map();

function makeTexFromCanvas(canvas, isSRGB, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

function makeFabricMat(kind, hex, accent = '#cbd5e1', opts = {}) {
  const key = `${kind}|${hex}|${accent}|${opts.role || 'body'}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const w = 256;
  const h = 256;
  const cMap = document.createElement('canvas'); cMap.width = w; cMap.height = h;
  const cBump = document.createElement('canvas'); cBump.width = w; cBump.height = h;
  const cRough = document.createElement('canvas'); cRough.width = w; cRough.height = h;

  const gm = cMap.getContext('2d');
  const gb = cBump.getContext('2d');
  const gr = cRough.getContext('2d');

  // Base fill
  gm.fillStyle = hex;
  gm.fillRect(0, 0, w, h);
  gb.fillStyle = '#808080';
  gb.fillRect(0, 0, w, h);
  gr.fillStyle = '#dcdcdc'; // ~0.86..0.94 matte cloth roughness range
  gr.fillRect(0, 0, w, h);

  if (kind === 'denim') {
    // Diagonal denim twill weave + faded creases + contrast double-stitch
    for (let i = -h; i < w + h; i += 4) {
      const dark = (i & 4) === 0;
      gm.strokeStyle = dark ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.08)';
      gm.lineWidth = 2;
      gm.beginPath(); gm.moveTo(i, 0); gm.lineTo(i + h, h); gm.stroke();
      gb.strokeStyle = dark ? '#6c6c6c' : '#9c9c9c';
      gb.beginPath(); gb.moveTo(i, 0); gb.lineTo(i + h, h); gb.stroke();
      gr.strokeStyle = dark ? '#e8e8e8' : '#c8c8c8';
      gr.beginPath(); gr.moveTo(i, 0); gr.lineTo(i + h, h); gr.stroke();
    }
    // Fold creases & whiskering
    gm.fillStyle = 'rgba(255,255,255,0.08)';
    gm.fillRect(0, h * 0.44, w, 12);
    gm.fillStyle = 'rgba(0,0,0,0.16)';
    gm.fillRect(0, h * 0.49, w, 10);
    // Contrast gold/slate stitch border
    gm.strokeStyle = '#d4a359';
    gm.lineWidth = 4;
    gm.setLineDash([10, 7]);
    gm.strokeRect(12, 12, w - 24, h - 24);
    gm.setLineDash([]);
    // Belt loops / pocket edge detail
    if (opts.role !== 'sleeve') {
      gm.fillStyle = 'rgba(0,0,0,0.22)';
      gm.fillRect(28, 12, 12, 34);
      gm.fillRect(w - 40, 12, 12, 34);
      gm.strokeStyle = '#d4a359';
      gm.strokeRect(w * 0.16, h * 0.56, w * 0.28, h * 0.26);
    }
  } else if (kind === 'plaid') {
    // Rich woven flannel plaid stripes
    const s = 64;
    for (let x = 0; x < w; x += s) {
      gm.fillStyle = 'rgba(15, 23, 42, 0.36)';
      gm.fillRect(x, 0, 20, h);
      gm.fillStyle = accent;
      gm.globalAlpha = 0.42;
      gm.fillRect(x + 26, 0, 8, h);
      gm.globalAlpha = 1.0;
    }
    for (let y = 0; y < h; y += s) {
      gm.fillStyle = 'rgba(15, 23, 42, 0.32)';
      gm.fillRect(0, y, w, 18);
      gm.fillStyle = accent;
      gm.globalAlpha = 0.38;
      gm.fillRect(0, y + 26, w, 8);
      gm.globalAlpha = 1.0;
    }
    // Fine weave micro-texture
    for (let y = 0; y < h; y += 6) {
      gb.fillStyle = y % 12 === 0 ? '#727272' : '#949494';
      gb.fillRect(0, y, w, 3);
      gr.fillStyle = y % 12 === 0 ? '#e6e6e6' : '#cfcfcf';
      gr.fillRect(0, y, w, 3);
    }
    if (opts.role !== 'sleeve') {
      gm.fillStyle = 'rgba(0,0,0,0.20)';
      gm.fillRect(w * 0.47, 0, 14, h);
      gm.fillStyle = '#f8fafc';
      for (let by = 28; by < h; by += 56) {
        gm.beginPath(); gm.arc(w * 0.50, by, 5, 0, Math.PI * 2); gm.fill();
      }
    }
  } else if (kind === 'oxford') {
    // Crisp folded jacket/button-down weave with center seam & rib cuff
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 8) {
        const alt = ((x / 8 + y / 4) | 0) % 2;
        gm.fillStyle = alt ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
        gm.fillRect(x, y, 4, 4);
        gb.fillStyle = alt ? '#969696' : '#6f6f6f';
        gb.fillRect(x, y, 4, 4);
      }
    }
    // Folded crease + subtle lapel/collar/pocket
    gm.fillStyle = 'rgba(0,0,0,0.14)';
    gm.fillRect(0, h * 0.48, w, 8);
    if (opts.role !== 'sleeve') {
      gm.fillStyle = accent;
      gm.globalAlpha = 0.28;
      gm.fillRect(w * 0.34, 0, w * 0.32, 30);
      gm.globalAlpha = 1.0;
      gm.strokeStyle = 'rgba(255,255,255,0.34)';
      gm.lineWidth = 3;
      gm.setLineDash([8, 6]);
      gm.strokeRect(18, 18, w - 36, h - 36);
      gm.setLineDash([]);
    }
  } else if (kind === 'duffel') {
    // Heavy ripstop canvas weave + stitched webbing + center zipper track!
    for (let y = 0; y < h; y += 8) {
      gb.fillStyle = y % 16 === 0 ? '#686868' : '#9c9c9c';
      gb.fillRect(0, y, w, 2);
      gm.fillStyle = 'rgba(0,0,0,0.07)';
      gm.fillRect(0, y, w, 2);
    }
    for (let x = 0; x < w; x += 8) {
      gb.fillStyle = x % 16 === 0 ? '#686868' : '#9c9c9c';
      gb.fillRect(x, 0, 2, h);
      gm.fillStyle = 'rgba(255,255,255,0.04)';
      gm.fillRect(x, 0, 2, h);
    }
    if (opts.role === 'strap') {
      // Heavy ribbed nylon webbing strap
      gm.fillStyle = '#111827';
      gm.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 12) {
        gm.fillStyle = 'rgba(255,255,255,0.10)';
        gm.fillRect(x, 0, 4, h);
        gb.fillStyle = '#b0b0b0';
        gb.fillRect(x, 0, 4, h);
      }
      gm.strokeStyle = '#64748b';
      gm.lineWidth = 4;
      gm.setLineDash([12, 8]);
      gm.beginPath(); gm.moveTo(0, 24); gm.lineTo(w, 24); gm.moveTo(0, h - 24); gm.lineTo(w, h - 24); gm.stroke();
      gm.setLineDash([]);
    } else if (opts.role === 'zipper') {
      gm.fillStyle = '#0f172a';
      gm.fillRect(0, 0, w, h);
      for (let x = 6; x < w - 6; x += 12) {
        gm.fillStyle = '#cbd5e1';
        gm.fillRect(x, h * 0.25, 6, h * 0.50);
        gb.fillStyle = '#d8d8d8';
        gb.fillRect(x, h * 0.25, 6, h * 0.50);
        gr.fillStyle = '#808080';
        gr.fillRect(x, h * 0.25, 6, h * 0.50);
      }
    } else if (opts.role === 'pocket') {
      gm.fillStyle = 'rgba(0,0,0,0.22)';
      gm.fillRect(0, 0, w, h * 0.14);
      gm.strokeStyle = '#94a3b8';
      gm.lineWidth = 5;
      gm.setLineDash([10, 8]);
      gm.strokeRect(14, 16, w - 28, h - 28);
      gm.setLineDash([]);
      // Pocket zipper bar
      gm.fillStyle = '#0f172a';
      gm.fillRect(20, 32, w - 40, 16);
      gm.fillStyle = '#cbd5e1';
      for (let x = 24; x < w - 26; x += 10) gm.fillRect(x, 35, 5, 10);
    } else {
      // Main duffel canvas panel with stitched seam + reinforcement stripes
      gm.fillStyle = 'rgba(15, 23, 42, 0.45)';
      gm.fillRect(w * 0.22, 0, 26, h);
      gm.fillRect(w * 0.78 - 26, 0, 26, h);
      gm.strokeStyle = '#94a3b8';
      gm.lineWidth = 4;
      gm.setLineDash([10, 7]);
      gm.strokeRect(w * 0.22, 0, 26, h);
      gm.strokeRect(w * 0.78 - 26, 0, 26, h);
      gm.setLineDash([]);
      // Top seam crease
      gm.fillStyle = 'rgba(255,255,255,0.08)';
      gm.fillRect(0, h * 0.48, w, 6);
    }
  } else {
    // Jersey knit weave (t-shirts!) with heather grain + collar rib & hem stitch
    for (let y = 0; y < h; y += 6) {
      for (let x = 0; x < w; x += 6) {
        const n = hash2(x * 0.3, y * 0.3);
        gm.fillStyle = n > 0.5 ? `rgba(255,255,255,${(0.03 + n * 0.05).toFixed(3)})` : `rgba(0,0,0,${(0.04 + n * 0.05).toFixed(3)})`;
        gm.fillRect(x, y, 5, 5);
        const bv = Math.floor(110 + n * 38);
        gb.fillStyle = `rgb(${bv},${bv},${bv})`;
        gb.fillRect(x, y, 5, 5);
        const rv = Math.floor(206 + n * 36);
        gr.fillStyle = `rgb(${rv},${rv},${rv})`;
        gr.fillRect(x, y, 5, 5);
      }
    }
    if (opts.role !== 'sleeve') {
      // Soft rib neckline arc + hem stitch
      gm.strokeStyle = accent;
      gm.lineWidth = 14;
      gm.beginPath(); gm.arc(w / 2, 16, 46, 0.08 * Math.PI, 0.92 * Math.PI); gm.stroke();
      gm.strokeStyle = 'rgba(0,0,0,0.22)';
      gm.lineWidth = 4;
      gm.setLineDash([8, 6]);
      gm.beginPath(); gm.moveTo(12, h - 18); gm.lineTo(w - 12, h - 18); gm.stroke();
      gm.setLineDash([]);
    }
  }

  const mat = new THREE.MeshStandardMaterial({
    map: makeTexFromCanvas(cMap, true),
    bumpMap: makeTexFromCanvas(cBump, false),
    bumpScale: kind === 'duffel' ? 0.024 : 0.014,
    roughnessMap: makeTexFromCanvas(cRough, false),
    roughness: kind === 'duffel' ? 0.90 : 0.94,
    metalness: 0.0,
  });
  _texCache.set(key, mat);
  return mat;
}

function makeSoftDiscTex(innerAlpha = 0.85, mode = 'puff') {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  if (mode === 'ring') {
    const g = ctx.createRadialGradient(64, 64, 34, 64, 64, 60);
    g.addColorStop(0.0, 'rgba(200,225,255,0)');
    g.addColorStop(0.55, `rgba(210,232,255,${innerAlpha})`);
    g.addColorStop(0.85, 'rgba(200,225,255,0.25)');
    g.addColorStop(1.0, 'rgba(200,225,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  } else if (mode === 'streak') {
    const g = ctx.createLinearGradient(0, 0, 128, 0);
    g.addColorStop(0.0, 'rgba(255,255,255,0)');
    g.addColorStop(0.55, `rgba(255,248,236,${innerAlpha})`);
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 42, 128, 44);
  } else if (mode === 'rain') {
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0.0, 'rgba(186,230,253,0)');
    g.addColorStop(0.35, `rgba(200,235,255,${innerAlpha})`);
    g.addColorStop(0.85, `rgba(224,242,254,${innerAlpha})`);
    g.addColorStop(1.0, 'rgba(186,230,253,0)');
    ctx.fillStyle = g;
    ctx.fillRect(58, 0, 12, 128);
  } else {
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    g.addColorStop(0.0, `rgba(235,224,208,${innerAlpha})`);
    g.addColorStop(0.45, `rgba(210,198,180,${innerAlpha * 0.55})`);
    g.addColorStop(1.0, 'rgba(190,180,165,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds an animated flying-clothes system where shirts, plaid flannels, folded denim pants,
 * jackets, and a stitched canvas duffel bag launch in clean low parabolic arcs that NEVER
 * block actor faces, squash-bounce on impact, and ALL settle cleanly by u <= 0.88!
 *
 * Compatible with BOTH call styles:
 *   const fc = buildFlyingClothesSystem(); parent.add(fc); fc.userData.update(u, true);
 *   const { update, items, pileGroup } = buildFlyingClothesSystem(parent);
 */
export function buildFlyingClothesSystem(parentGroup = null) {
  const grp = new THREE.Group();
  const pileGroup = new THREE.Group();
  pileGroup.name = 'flying_clothes_pile';
  grp.add(pileGroup);

  const puffTex = makeSoftDiscTex(0.52, 'puff');
  const streakTex = makeSoftDiscTex(0.32, 'streak');
  const streakGeo = new THREE.PlaneGeometry(0.95, 0.24);
  const puffGeo = new THREE.PlaneGeometry(0.65, 0.65);

  const items = [];
  const impactPuffs = [];
  const streakMeshes = [];

  for (let i = 0; i < CLOTHES_THROW_SCHEDULE.length; i++) {
    const cfg = CLOTHES_THROW_SCHEDULE[i];
    const item = new THREE.Group();
    item.name = `thrown_item_${i}_${cfg.kind}`;
    const isBag = cfg.kind === 'duffel';

    const deformClothGeo = (geo, ampY = 0.016, ampZ = 0.010, phase = 0) => {
      const pos = geo.attributes.position;
      for (let vi = 0; vi < pos.count; vi++) {
        const vx = pos.getX(vi);
        const vy = pos.getY(vi);
        const vz = pos.getZ(vi);
        const fold = Math.sin(vx * 9.5 + phase) * Math.cos(vz * 7.2 - phase * 0.6);
        const edgeDroop = (vx * vx + vz * vz) * 0.055;
        pos.setY(vi, vy + fold * ampY - edgeDroop);
        pos.setZ(vi, vz + Math.sin(vx * 6.0 + phase * 1.3) * ampZ);
      }
      geo.computeVertexNormals();
      return geo;
    };

    if (isBag) {
      const bagMat = makeFabricMat('duffel', cfg.hex, cfg.accent, { role: 'body' });
      const strapMat = makeFabricMat('duffel', '#111827', '#64748b', { role: 'strap' });
      const zipMat = makeFabricMat('duffel', '#0f172a', '#cbd5e1', { role: 'zipper' });
      const pocketMat = makeFabricMat('duffel', '#1f2b3c', '#94a3b8', { role: 'pocket' });

      const bag = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.50, 0.42, 2, 0.08), bagMat);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.075, 0.14), strapMat);
      strap.position.y = 0.265;
      // Dual carry handles arching neatly
      const handleL = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 14, Math.PI), strapMat);
      handleL.position.set(-0.18, 0.26, 0);
      handleL.rotation.y = Math.PI / 2;
      const handleR = handleL.clone();
      handleR.position.x = 0.18;
      // Top zipper track + side pocket flap
      const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.032, 0.07), zipMat);
      zipper.position.set(0, 0.252, 0);
      const pocket = new THREE.Mesh(new RoundedBoxGeometry(0.40, 0.28, 0.07, 2, 0.02), pocketMat);
      pocket.position.set(0, -0.02, 0.215);
      const endCapL = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.40, 0.34, 2, 0.025), pocketMat);
      endCapL.position.set(-0.43, 0, 0);
      const endCapR = endCapL.clone();
      endCapR.position.x = 0.43;

      item.add(bag, strap, handleL, handleR, zipper, pocket, endCapL, endCapR);
    } else if (cfg.kind === 'denim') {
      // Folded denim jeans with two softly draped legs + belt waistband!
      const mainMat = makeFabricMat('denim', cfg.hex, cfg.accent, { role: 'body' });
      const legMat = makeFabricMat('denim', cfg.hex, cfg.accent, { role: 'sleeve' });
      const waist = new THREE.Mesh(deformClothGeo(new RoundedBoxGeometry(0.56, 0.13, 0.22, 3, 0.045), 0.012, 0.006, i), mainMat);
      waist.position.set(0, 0, -0.18);
      const legL = new THREE.Mesh(deformClothGeo(new RoundedBoxGeometry(0.24, 0.115, 0.44, 3, 0.045), 0.014, 0.008, i + 1.1), legMat);
      legL.position.set(-0.14, -0.005, 0.11);
      legL.rotation.y = 0.10;
      const legR = new THREE.Mesh(deformClothGeo(new RoundedBoxGeometry(0.24, 0.115, 0.44, 3, 0.045), 0.014, 0.008, i + 2.3), legMat);
      legR.position.set(0.14, -0.005, 0.11);
      legR.rotation.y = -0.12;
      item.add(waist, legL, legR);
    } else {
      // Softly draped knit tee, plaid flannel, or folded oxford jacket with slim natural neckline collar!
      const bodyMat = makeFabricMat(cfg.kind, cfg.hex, cfg.accent, { role: 'body' });
      const sleeveMat = makeFabricMat(cfg.kind, cfg.hex, cfg.accent, { role: 'sleeve' });
      const body = new THREE.Mesh(deformClothGeo(new RoundedBoxGeometry(0.66, 0.125, 0.55, 4, 0.052), 0.018, 0.010, i * 1.4), bodyMat);
      const slL = new THREE.Mesh(deformClothGeo(new RoundedBoxGeometry(0.25, 0.105, 0.22, 3, 0.045), 0.012, 0.006, i + 0.7), sleeveMat);
      slL.position.set(-0.38, -0.008, -0.10);
      slL.rotation.set(0.05, 0.40, 0.12);
      const slR = new THREE.Mesh(deformClothGeo(new RoundedBoxGeometry(0.25, 0.105, 0.22, 3, 0.045), 0.012, 0.006, i + 2.1), sleeveMat);
      slR.position.set(0.38, -0.008, -0.10);
      slR.rotation.set(0.05, -0.40, -0.12);
      // Natural slim neckline collar (replaces thick donut ring!)
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.015, 8, 18), sleeveMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.058, -0.17);
      item.add(body, slL, slR, collar);
    }

    item.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    pileGroup.add(item);

    // Subtle motion-streak ribbon behind flying garment (visible only mid-flight)
    const stMat = new THREE.MeshBasicMaterial({
      map: streakTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const stMesh = new THREE.Mesh(streakGeo, stMat);
    stMesh.visible = false;
    stMesh.userData.allowEmissiveSolid = true;
    grp.add(stMesh);
    streakMeshes.push(stMesh);

    // Built-in landing dust puff for each item (pure function of u!)
    const pMat = new THREE.MeshBasicMaterial({
      map: puffTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const pMesh = new THREE.Mesh(puffGeo, pMat);
    pMesh.rotation.x = -Math.PI / 2;
    pMesh.visible = false;
    pMesh.userData.allowEmissiveSolid = true;
    grp.add(pMesh);
    impactPuffs.push(pMesh);

    // Launch cleanly from Tatay's side/waist toward porch/foreground ground — clear of head line!
    const spreadX = (i % 2 === 0 ? -1 : 1) * (0.62 + (i % 4) * 0.36);
    const distZ = 1.95 + (i % 4) * 0.58;
    const endY = isBag ? 0.25 : 0.075 + (i % 3) * 0.015;
    items.push({
      mesh: item,
      isBag,
      kind: cfg.kind,
      startPos: new THREE.Vector3(cfg.hand === 'L' ? -0.45 : cfg.hand === 'B' ? 0.0 : 0.82, 1.32, -3.55),
      endPos: new THREE.Vector3(isBag ? 0.25 : spreadX, endY, -3.0 + distZ),
      delay: cfg.delay,
      flightDur: cfg.flightDur,
      bounceDur: cfg.bounceDur,
      landU: cfg.delay + cfg.flightDur,
      settleU: cfg.delay + cfg.flightDur + cfg.bounceDur,
      spin: new THREE.Vector3((i % 2 ? 1 : -1) * (isBag ? 2.4 : 4.2), isBag ? 1.8 : 3.2, (i % 3 - 1) * 3.4),
      endRotY: (i * 1.17) % (Math.PI * 2),
      peakH: isBag ? 0.68 : 0.54 + (i % 3) * 0.18, // Low punchy arc so clothes stay below faces!
      localMin: isBag ? [-0.47, -0.25, -0.25] : [-0.48, -0.09, -0.32],
      localMax: isBag ? [0.47, 0.392, 0.25] : [0.48, 0.09, 0.32],
    });
  }

  const _tmpVel = new THREE.Vector3();
  const _tmpCorner = new THREE.Vector3();
  const _tmpQuat = new THREE.Quaternion();
  const _clampAboveGround = (it, minFloorY = 0.025) => {
    const sx = it.mesh.scale.x;
    const sy = it.mesh.scale.y;
    const sz = it.mesh.scale.z;
    _tmpQuat.setFromEuler(it.mesh.rotation);
    let minDY = Infinity;
    for (let xi = 0; xi < 2; xi++) {
      const lx = (xi ? it.localMax[0] : it.localMin[0]) * sx;
      for (let yi = 0; yi < 2; yi++) {
        const ly = (yi ? it.localMax[1] : it.localMin[1]) * sy;
        for (let zi = 0; zi < 2; zi++) {
          const lz = (zi ? it.localMax[2] : it.localMin[2]) * sz;
          _tmpCorner.set(lx, ly, lz).applyQuaternion(_tmpQuat);
          if (_tmpCorner.y < minDY) minDY = _tmpCorner.y;
        }
      }
    }
    const minCenterY = minFloorY - minDY;
    if (it.mesh.position.y < minCenterY) it.mesh.position.y = minCenterY;
  };

  const update = (u, animateThrow = true) => {
    const cu = clamp01(u ?? 0);
    const settledAll = !animateThrow || cu >= 1.0;

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const st = streakMeshes[i];
      const pf = impactPuffs[i];

      if (settledAll || cu >= it.settleU) {
        it.mesh.visible = true;
        it.mesh.position.copy(it.endPos);
        it.mesh.rotation.set(0, it.endRotY, 0);
        it.mesh.scale.set(1, 1, 1);
        _clampAboveGround(it, 0.025);
        st.visible = false;

        // Soft fading dust puff right after landing (still clears by end of shot!)
        if (!settledAll) {
          const dtPuff = (cu - it.landU) / 0.13;
          if (dtPuff >= 0 && dtPuff <= 1) {
            pf.visible = true;
            pf.position.set(it.endPos.x, 0.04, it.endPos.z);
            const s = (it.isBag ? 1.45 : 0.88) * (0.45 + dtPuff * 1.25);
            pf.scale.set(s, s, 1);
            pf.material.opacity = (1 - dtPuff) * (it.isBag ? 0.65 : 0.42);
          } else {
            pf.visible = false;
          }
        } else {
          pf.visible = false;
        }
        continue;
      }

      const local = (cu - it.delay) / it.flightDur;
      if (local <= 0) {
        it.mesh.visible = false;
        st.visible = false;
        pf.visible = false;
      } else if (local < 1) {
        // Primary parabolic flight!
        it.mesh.visible = true;
        it.mesh.position.lerpVectors(it.startPos, it.endPos, local);
        const arc = 4 * it.peakH * local * (1 - local);
        it.mesh.position.y += arc;
        it.mesh.rotation.set(it.spin.x * local, it.spin.y * local, it.spin.z * local);
        // Subtle aerodynamic stretch mid-flight
        const str = Math.sin(local * Math.PI) * (it.isBag ? 0.07 : 0.10);
        it.mesh.scale.set(1 - str * 0.4, 1 + str * 0.5, 1 + str * 0.4);
        // Guarantee ZERO road clipping even at late-flight tilt (e.g. duffel u=0.78!)
        _clampAboveGround(it, 0.025);

        // Motion-streak ribbon trailing behind item
        if (local > 0.08 && local < 0.90) {
          st.visible = true;
          _tmpVel.subVectors(it.endPos, it.startPos);
          const dy = 4 * it.peakH * (1 - 2 * local);
          _tmpVel.y += dy;
          st.position.copy(it.mesh.position).addScaledVector(_tmpVel.normalize(), -0.45);
          st.lookAt(it.mesh.position.x + _tmpVel.x, it.mesh.position.y + _tmpVel.y, it.mesh.position.z + _tmpVel.z);
          st.rotateY(Math.PI / 2);
          st.material.opacity = Math.sin(local * Math.PI) * 0.36;
        } else {
          st.visible = false;
        }
        pf.visible = false;
      } else {
        // Realistic damped squash-and-bounce settling on ground!
        const bu = clamp01((cu - it.landU) / it.bounceDur);
        const bounceH = Math.sin(bu * Math.PI) * (it.isBag ? 0.14 : 0.08) * (1 - bu * 0.35);
        const squash = Math.exp(-bu * 6.5) * Math.cos(bu * Math.PI * 2.2) * (it.isBag ? 0.22 : 0.16);
        it.mesh.visible = true;
        it.mesh.position.copy(it.endPos);
        it.mesh.position.y += bounceH;
        // Slight slide forward along Z during bounce
        it.mesh.position.z += (bu * 0.10 - 0.10) * (it.isBag ? 0.8 : 0.4);
        it.mesh.rotation.set((1 - bu) * 0.22 * (i % 2 ? 1 : -1), it.endRotY, (1 - bu) * 0.16);
        it.mesh.scale.set(1 + squash * 0.55, Math.max(0.76, 1 - squash), 1 + squash * 0.45);
        // Lift center by exact rotated/scaled half-height so bottom NEVER dips below road y=0!
        _clampAboveGround(it, 0.025);
        st.visible = false;

        // Dust puff burst blooming at impact!
        const dtPuff = (cu - it.landU) / 0.13;
        if (dtPuff >= 0 && dtPuff <= 1) {
          pf.visible = true;
          pf.position.set(it.endPos.x, 0.04, it.endPos.z);
          const s = (it.isBag ? 1.45 : 0.88) * (0.45 + dtPuff * 1.25);
          pf.scale.set(s, s, 1);
          pf.material.opacity = (1 - dtPuff) * (it.isBag ? 0.65 : 0.42);
        } else {
          pf.visible = false;
        }
      }
    }
  };

  grp.userData.update = update;
  grp.update = update;
  grp.items = items;
  grp.pileGroup = pileGroup;
  grp.schedule = CLOTHES_THROW_SCHEDULE;
  if (parentGroup && parentGroup.isObject3D) parentGroup.add(grp);
  return grp;
}

/**
 * Reusable Dust Puff Burst System for footsteps, stomps, bag drops & impacts.
 * 100% pure deterministic function of u (normalized shot progress) or t!
 *
 * @param {THREE.Object3D} group
 * @param {Array<{ u:number, pos:[number,number,number], scale?:number, dur?:number }>} events
 */
export function buildDustBurstSystem(group = null, events = []) {
  const grp = new THREE.Group();
  grp.name = 'dust_burst_system';
  const puffTex = makeSoftDiscTex(0.58, 'puff');
  const geo = new THREE.PlaneGeometry(0.58, 0.58);

  const slots = (events.length ? events : [
    { u: 0.18, pos: [-0.8, 0.04, -1.8], scale: 0.85, dur: 0.22 },
    { u: 0.50, pos: [0.6, 0.04, -1.4], scale: 1.0, dur: 0.24 },
    { u: 0.79, pos: [0.25, 0.05, -0.9], scale: 1.55, dur: 0.26 },
  ]).map((ev, i) => {
    const puffs = [];
    for (let p = 0; p < 3; p++) {
      const mat = new THREE.MeshBasicMaterial({
        map: puffTex,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const m = new THREE.Mesh(geo, mat);
      m.visible = false;
      m.userData.allowEmissiveSolid = true;
      grp.add(m);
      const ang = (p / 3) * Math.PI * 2 + i * 0.9;
      puffs.push({ mesh: m, dx: Math.cos(ang) * 0.36, dz: Math.sin(ang) * 0.32 });
    }
    return {
      u: ev.u ?? 0,
      dur: ev.dur ?? 0.22,
      pos: ev.pos ?? [0, 0.04, 0],
      scale: ev.scale ?? 1.0,
      puffs,
    };
  });

  const update = (u) => {
    for (const s of slots) {
      const lu = (u - s.u) / Math.max(0.05, s.dur);
      if (lu < 0 || lu > 1) {
        for (const p of s.puffs) p.mesh.visible = false;
        continue;
      }
      const ease = 1 - Math.pow(1 - lu, 2.2);
      const fade = (1 - lu) * (1 - lu * 0.45);
      for (const p of s.puffs) {
        p.mesh.visible = true;
        p.mesh.position.set(
          s.pos[0] + p.dx * ease * s.scale,
          s.pos[1] + 0.08 + ease * 0.28 * s.scale,
          s.pos[2] + p.dz * ease * s.scale,
        );
        const sc = s.scale * (0.55 + ease * 1.15);
        p.mesh.scale.set(sc, sc, 1);
        p.mesh.rotation.set(-0.85, 0, lu * 1.2);
        p.mesh.material.opacity = 0.56 * fade;
      }
    }
  };

  grp.userData.update = update;
  grp.update = update;
  if (group && group.isObject3D) group.add(grp);
  return grp;
}

/**
 * Subtle Light Night Drizzle Streaks + Expanding Puddle Ripple Rings (pure function of t!).
 */
export function buildRainSystem(group = null, opts = {}) {
  const grp = new THREE.Group();
  grp.name = 'rain_drizzle_system';

  const dropCount = opts.count ?? 68;
  const rippleCount = opts.ripples ?? 12;
  const spreadX = opts.spreadX ?? 12;
  const spreadZ = opts.spreadZ ?? 12;
  const height = opts.height ?? 7.5;
  const centerZ = opts.centerZ ?? -1.5;

  const rainTex = makeSoftDiscTex(opts.opacity ?? 0.34, 'rain');
  const rainMat = new THREE.MeshBasicMaterial({
    map: rainTex,
    transparent: true,
    opacity: opts.opacity ?? 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const dropGeo = new THREE.PlaneGeometry(0.055, 0.72);
  const drops = [];
  for (let i = 0; i < dropCount; i++) {
    const m = new THREE.Mesh(dropGeo, rainMat);
    m.rotation.z = -0.10; // Gentle night breeze slant
    m.userData.allowEmissiveSolid = true;
    grp.add(m);
    drops.push({
      mesh: m,
      bx: (hash2(i, 1.3) - 0.5) * spreadX,
      bz: centerZ + (hash2(i, 4.7) - 0.5) * spreadZ,
      speed: 7.5 + hash2(i, 9.1) * 3.8,
      phase: hash2(i, 2.9) * height,
    });
  }

  const ringTex = makeSoftDiscTex(0.45, 'ring');
  const ringGeo = new THREE.PlaneGeometry(0.55, 0.55);
  const ripples = [];
  for (let i = 0; i < rippleCount; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(ringGeo, mat);
    m.rotation.x = -Math.PI / 2;
    m.userData.allowEmissiveSolid = true;
    grp.add(m);
    ripples.push({
      mesh: m,
      bx: (hash2(i + 40, 3.1) - 0.5) * (spreadX * 0.65),
      bz: centerZ + (hash2(i + 40, 7.7) - 0.5) * (spreadZ * 0.65),
      period: 0.85 + hash2(i + 40, 5.2) * 0.65,
      phase: hash2(i + 40, 1.9),
    });
  }

  const update = (t = 0) => {
    for (const d of drops) {
      const y = height - (((t * d.speed) + d.phase) % height);
      const driftX = (height - y) * 0.09;
      d.mesh.position.set(d.bx + driftX, y, d.bz);
    }
    for (const r of ripples) {
      const p = ((t / r.period) + r.phase) % 1.0;
      const sc = 0.25 + p * 1.45;
      r.mesh.position.set(r.bx, 0.025, r.bz);
      r.mesh.scale.set(sc, sc, 1);
      r.mesh.material.opacity = (1 - p) * 0.42;
    }
  };

  grp.userData.update = update;
  grp.update = update;
  if (group && group.isObject3D) group.add(grp);
  return grp;
}

/**
 * Tiny warm-glow moths fluttering & orbiting a porch lantern (allowEmissiveSolid = true, <= 0.18).
 */
export function buildMothsSystem(group = null, anchorPos = [0, 2.8, -3.6], opts = {}) {
  const grp = new THREE.Group();
  grp.name = 'porch_moths_system';
  const count = opts.count ?? 6;
  const ax = Array.isArray(anchorPos) ? anchorPos[0] : (anchorPos.x ?? 0);
  const ay = Array.isArray(anchorPos) ? anchorPos[1] : (anchorPos.y ?? 2.8);
  const az = Array.isArray(anchorPos) ? anchorPos[2] : (anchorPos.z ?? -3.6);

  const wingMat = new THREE.MeshBasicMaterial({
    color: opts.color ?? 0xfff0c8,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const bodyMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  const wingGeo = new THREE.PlaneGeometry(0.055, 0.036);
  const bodyGeo = new THREE.SphereGeometry(0.015, 6, 6);

  const moths = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Group();
    const b = new THREE.Mesh(bodyGeo, bodyMat);
    b.userData.allowEmissiveSolid = true;
    const wL = new THREE.Mesh(wingGeo, wingMat);
    wL.position.x = -0.028;
    wL.userData.allowEmissiveSolid = true;
    const wR = new THREE.Mesh(wingGeo, wingMat);
    wR.position.x = 0.028;
    wR.userData.allowEmissiveSolid = true;
    m.add(b, wL, wR);
    grp.add(m);
    moths.push({
      mesh: m,
      wL,
      wR,
      rX: 0.22 + hash2(i, 2.1) * 0.36,
      rY: 0.10 + hash2(i, 5.4) * 0.18,
      rZ: 0.20 + hash2(i, 8.7) * 0.32,
      spd: 2.2 + hash2(i, 4.3) * 1.9,
      ph: i * 1.73,
      flapSpd: 26 + (i % 3) * 6,
    });
  }

  const update = (t = 0) => {
    for (const o of moths) {
      const a = t * o.spd + o.ph;
      const nx = ax + Math.cos(a) * o.rX;
      const ny = ay + Math.sin(a * 1.6) * o.rY;
      const nz = az + Math.sin(a * 0.85) * o.rZ;
      o.mesh.position.set(nx, ny, nz);
      o.mesh.rotation.y = a + Math.PI / 2;
      const flap = Math.sin(t * o.flapSpd + o.ph) * 0.85;
      o.wL.rotation.z = flap;
      o.wR.rotation.z = -flap;
    }
  };

  grp.userData.update = update;
  grp.update = update;
  if (group && group.isObject3D) group.add(grp);
  return grp;
}

const IMPACT_STRENGTHS = {
  slam: 0.042,
  door_slam: 0.044,
  rage: 0.038,
  boom: 0.036,
  stomp: 0.028,
  bag_drop: 0.026,
  hit: 0.032,
  gasp: 0.018,
  none: 0,
};

/**
 * Decaying cinematic impact punch ONLY (returns {x:0, y:0} outside <= 0.35s so video NEVER vibrates!).
 * Supports BOTH signatures:
 *   - Legacy: getImpactShake(localT, strength = 0)
 *   - New:    getImpactShake(kind, localT, dur = 0.28)
 */
export function getImpactShake(kindOrLocalT, localTOrStrength = 0, dur = 0.30) {
  let localT = 0;
  let strength = 0;
  let maxDur = 0.35;

  if (typeof kindOrLocalT === 'string') {
    strength = IMPACT_STRENGTHS[kindOrLocalT] ?? 0;
    localT = localTOrStrength ?? -1;
    maxDur = Math.min(0.35, Math.max(0.05, dur ?? 0.30));
  } else {
    localT = kindOrLocalT ?? -1;
    strength = localTOrStrength ?? 0;
    maxDur = 0.35;
  }

  if (strength <= 0 || localT < 0 || localT > maxDur) return { x: 0, y: 0 };
  const decay = Math.exp(-localT * 11.5);
  return {
    x: Math.sin(localT * 46.0) * strength * decay,
    y: Math.cos(localT * 52.0) * strength * decay * 0.75,
  };
}

/**
 * Subtle floating atmospheric dust motes / warm bokeh spheres for filmic depth.
 * Supports BOTH signatures:
 *   - Legacy: buildAmbientMotes(count = 28, colorHex = 0xffe8b8, spread = { x:7, y:4.5, z:7 })
 *   - New:    buildAmbientMotes(group, opts)
 */
export function buildAmbientMotes(arg0 = 28, colorHex = 0xffe8b8, spread = { x: 7, y: 4.5, z: 7 }) {
  let parentGroup = null;
  let count = 28;
  let col = colorHex;
  let sp = spread;

  if (arg0 && typeof arg0 === 'object' && arg0.isObject3D) {
    parentGroup = arg0;
    const opts = (colorHex && typeof colorHex === 'object') ? colorHex : {};
    count = opts.count ?? 28;
    col = opts.color ?? opts.colorHex ?? 0xffe8b8;
    sp = opts.spread ?? { x: 7, y: 4.5, z: 7 };
  } else {
    count = arg0 ?? 28;
  }

  const grp = new THREE.Group();
  grp.name = 'ambient_motes';
  const moteTex = makeSoftDiscTex(0.75, 'puff');
  const mat = new THREE.MeshBasicMaterial({
    color: col,
    map: moteTex,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const geo = new THREE.PlaneGeometry(0.085, 0.085);
  const motes = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    const bx = ((i * 37) % 100 / 100 - 0.5) * sp.x;
    const by = 0.6 + ((i * 53) % 100 / 100) * sp.y;
    const bz = -5.5 + ((i * 71) % 100 / 100) * sp.z;
    m.position.set(bx, by, bz);
    m.userData.allowEmissiveSolid = true;
    grp.add(m);
    motes.push({ mesh: m, bx, by, bz, ph: i * 1.37 });
  }
  const update = (t = 0) => {
    for (const o of motes) {
      o.mesh.position.x = o.bx + Math.sin(t * 0.55 + o.ph) * 0.22;
      o.mesh.position.y = o.by + Math.cos(t * 0.42 + o.ph) * 0.18;
    }
  };
  grp.userData.update = update;
  grp.update = update;
  if (parentGroup) parentGroup.add(grp);
  return grp;
}

/**
 * Reusable Triggered Light Sweep (passing vehicle headlights through a window, flashlight beam,
 * lightning flash, searchlight, police strobe, or door-opening light spill).
 *
 * Pure deterministic update(progressOrU): sweeps smoothly from `fromPos` -> `toPos` across [triggerU, triggerU + spanU].
 */
export function buildLightSweepSystem(parentGroup = null, opts = {}) {
  const color = opts.color ?? 0xfff3d1;
  const maxIntensity = opts.maxIntensity ?? 18.0;
  const distance = opts.distance ?? 16.0;
  const fromPos = opts.fromPos ?? [-3.6, 2.2, -3.4];
  const toPos = opts.toPos ?? [3.2, 1.9, 1.2];
  const targetFrom = opts.targetFrom ?? [-1.5, 1.4, -1.2];
  const targetTo = opts.targetTo ?? [1.2, 1.5, 0.8];
  const triggerU = opts.triggerU ?? 0.25;
  const spanU = Math.max(0.08, opts.spanU ?? 0.34);
  const showBeam = opts.showBeam !== false;

  const grp = new THREE.Group();
  grp.name = opts.name || 'light_sweep_fx';

  const spot = new THREE.SpotLight(color, 0, distance, opts.angle ?? 0.52, 0.65, 1.2);
  spot.position.set(fromPos[0], fromPos[1], fromPos[2]);
  const targetObj = new THREE.Object3D();
  targetObj.position.set(targetFrom[0], targetFrom[1], targetFrom[2]);
  grp.add(targetObj);
  spot.target = targetObj;
  grp.add(spot);

  // Soft facial fill flash that sweeps right alongside the beam
  const fill = new THREE.PointLight(color, 0, distance * 0.75, 1.4);
  fill.position.set(targetFrom[0], targetFrom[1] + 0.35, targetFrom[2] + 0.5);
  grp.add(fill);

  // Optional soft translucent volumetric light shaft
  let beamMesh = null;
  let beamMat = null;
  if (showBeam) {
    const beamGeo = new THREE.ConeGeometry(opts.beamRadius ?? 1.25, opts.beamLen ?? 5.8, 18, 1, true);
    beamGeo.translate(0, -(opts.beamLen ?? 5.8) * 0.5, 0);
    beamGeo.rotateX(Math.PI * 0.5);
    beamMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.copy(spot.position);
    beamMesh.userData.allowEmissiveSolid = true;
    grp.add(beamMesh);
  }

  const update = (u = 0, active = true) => {
    if (!active) {
      spot.intensity = 0;
      fill.intensity = 0;
      if (beamMat) beamMat.opacity = 0;
      return;
    }
    const p = clamp01((u - triggerU) / spanU);
    if (p <= 0 || p >= 1) {
      spot.intensity = 0;
      fill.intensity = 0;
      if (beamMat) beamMat.opacity = 0;
      return;
    }
    const env = Math.sin(p * Math.PI); // smooth rise & decay
    const e = env * env * (3 - 2 * env);
    spot.position.set(
      fromPos[0] + (toPos[0] - fromPos[0]) * p,
      fromPos[1] + (toPos[1] - fromPos[1]) * p,
      fromPos[2] + (toPos[2] - fromPos[2]) * p,
    );
    targetObj.position.set(
      targetFrom[0] + (targetTo[0] - targetFrom[0]) * p,
      targetFrom[1] + (targetTo[1] - targetFrom[1]) * p,
      targetFrom[2] + (targetTo[2] - targetFrom[2]) * p,
    );
    fill.position.set(targetObj.position.x, targetObj.position.y + 0.35, targetObj.position.z + 0.45);
    spot.intensity = maxIntensity * e;
    fill.intensity = maxIntensity * 0.32 * e;
    if (beamMesh && beamMat) {
      beamMesh.position.copy(spot.position);
      beamMesh.lookAt(targetObj.position);
      beamMat.opacity = (opts.beamOpacity ?? 0.22) * e;
    }
  };

  grp.userData.update = update;
  grp.update = update;
  grp.spot = spot;
  grp.fill = fill;
  if (parentGroup) parentGroup.add(grp);
  return grp;
}

/**
 * Reusable Rising Steam / Smoke / Cold-Breath Wisps (hot food, coffee mug, kettle, chimney, cauldron).
 * Pure t-driven, zero solid-color violations (`allowEmissiveSolid = true`).
 */
export function buildSteamSystem(parentGroup = null, anchorPos = [0, 1.0, 0], opts = {}) {
  const count = opts.count ?? 14;
  const radius = opts.radius ?? 0.24;
  const height = opts.height ?? 1.15;
  const speed = opts.speed ?? 0.42;
  const maxOpacity = opts.opacity ?? 0.30;
  const baseScale = opts.scale ?? 0.28;
  const color = opts.color ?? 0xfff8ef;

  const grp = new THREE.Group();
  grp.name = opts.name || 'steam_fx';
  grp.position.set(anchorPos[0], anchorPos[1], anchorPos[2]);

  const puffTex = makeSoftDiscTex(0.65, 'puff');
  const geo = new THREE.PlaneGeometry(1, 1);
  const wisps = [];
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      map: puffTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat);
    m.userData.allowEmissiveSolid = true;
    grp.add(m);
    const angle = (i / count) * Math.PI * 2 + hash2(i, 3) * 1.4;
    const rad = radius * (0.25 + 0.75 * hash2(i, 7));
    wisps.push({
      mesh: m,
      mat,
      ox: Math.cos(angle) * rad,
      oz: Math.sin(angle) * rad,
      phase: i / count,
      drift: 0.08 + 0.10 * hash2(i, 11),
      freq: 1.4 + hash2(i, 17) * 1.2,
    });
  }

  const update = (t = 0, intensity = 1.0) => {
    for (const w of wisps) {
      const life = ((t * speed) + w.phase) % 1.0;
      const env = Math.sin(life * Math.PI);
      w.mesh.position.set(
        w.ox + Math.sin(t * w.freq + w.phase * 9.0) * w.drift * (0.4 + life),
        life * height,
        w.oz + Math.cos(t * w.freq * 0.8 + w.phase * 7.0) * w.drift * 0.6,
      );
      const sc = baseScale * (0.55 + life * 1.25);
      w.mesh.scale.set(sc, sc * 1.15, sc);
      w.mat.opacity = maxOpacity * env * clamp01(intensity);
    }
  };

  grp.userData.update = update;
  grp.update = update;
  if (parentGroup) parentGroup.add(grp);
  return grp;
}

/**
 * Reusable Warm Flickering Candle / Lantern / Fireplace / Torch Light with optional soft glow sprite.
 */
export function buildCandleFlickerLight(parentGroup = null, pos = [0, 1.2, 0], opts = {}) {
  const color = opts.color ?? 0xffb35c;
  const baseIntensity = opts.intensity ?? 2.4;
  const distance = opts.distance ?? 6.5;
  const flickerAmp = opts.flickerAmp ?? 0.24;
  const seed = opts.seed ?? 0;

  const grp = new THREE.Group();
  grp.name = opts.name || 'candle_flicker_fx';
  grp.position.set(pos[0], pos[1], pos[2]);

  const light = new THREE.PointLight(color, baseIntensity, distance, 1.6);
  grp.add(light);

  let halo = null;
  let haloMat = null;
  if (opts.halo !== false) {
    const tex = makeSoftDiscTex(0.85, 'puff');
    haloMat = new THREE.MeshBasicMaterial({
      color,
      map: tex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const r = opts.haloSize ?? 0.34;
    halo = new THREE.Mesh(new THREE.PlaneGeometry(r, r), haloMat);
    halo.userData.allowEmissiveSolid = true;
    grp.add(halo);
  }

  const update = (t = 0) => {
    const wave =
      Math.sin(t * 9.3 + seed) * 0.45 +
      Math.sin(t * 17.1 + seed * 1.7) * 0.35 +
      Math.cos(t * 26.4 + seed * 0.6) * 0.20;
    const mult = 1 + wave * flickerAmp;
    light.intensity = Math.max(0.2, baseIntensity * mult);
    if (halo && haloMat) {
      halo.scale.setScalar(0.92 + wave * 0.14);
      haloMat.opacity = clamp01(0.46 + wave * 0.16);
    }
  };

  grp.userData.update = update;
  grp.update = update;
  grp.light = light;
  if (parentGroup) parentGroup.add(grp);
  return grp;
}

/**
 * Reusable PBR-Textured Story Wall Clock whose time can be advanced across cuts (`setTime(hours, minutes)`)
 * to visually communicate passing hours (e.g., 8:00 -> 9:00 -> 11:30) while ticking live every frame!
 */
export function buildStoryClock(parentGroup = null, pos = [0, 2.7, -3.8], opts = {}) {
  const radius = opts.radius ?? 0.30;
  const rimHex = opts.rimHex ?? '#6b3f23';
  const faceHex = opts.faceHex ?? '#f8f2e3';
  const grp = new THREE.Group();
  grp.name = opts.name || 'story_wall_clock';
  grp.position.set(pos[0], pos[1], pos[2]);

  // Procedural dial texture (12 ticks + numbers + soft warm paper grain)
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = faceHex;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#332920';
  g.lineWidth = 6;
  g.beginPath(); g.arc(128, 128, 114, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#1f1b18';
  g.font = 'bold 24px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    g.fillText(String(h), 128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
    g.lineWidth = h % 3 === 0 ? 5 : 2.5;
    g.beginPath();
    g.moveTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102);
    g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112);
    g.stroke();
  }
  const dialTex = makeTexFromCanvas(c, true, 1, 1);

  const cb = document.createElement('canvas');
  cb.width = 64; cb.height = 64;
  const gb = cb.getContext('2d');
  gb.fillStyle = '#808080'; gb.fillRect(0, 0, 64, 64);
  const flatBump = makeTexFromCanvas(cb, false, 1, 1);

  const cr = document.createElement('canvas');
  cr.width = 64; cr.height = 64;
  const gr = cr.getContext('2d');
  gr.fillStyle = '#d4d4d4'; gr.fillRect(0, 0, 64, 64);
  const flatRough = makeTexFromCanvas(cr, false, 1, 1);

  const rimMat = makeFabricMat('oxford', rimHex, '#9a6842', { role: 'body' });
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    bumpMap: flatBump,
    bumpScale: 0.004,
    roughnessMap: flatRough,
    roughness: 0.85,
    metalness: 0.0,
  });
  const handMat = makeFabricMat('duffel', '#18181b', '#3f3f46', { role: 'strap' });
  const secMat = makeFabricMat('knit', '#dc2626', '#ef4444', { role: 'sleeve' });

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.03, 0.06, 28), rimMat);
  rim.rotation.x = Math.PI * 0.5;
  rim.castShadow = true;
  rim.receiveShadow = true;
  grp.add(rim);

  const face = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.88, 28), dialMat);
  face.position.z = 0.032;
  grp.add(face);

  const hourPivot = new THREE.Group(); hourPivot.position.z = 0.038; grp.add(hourPivot);
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.022, radius * 0.46, 0.008), handMat);
  hourHand.position.y = radius * 0.21;
  hourPivot.add(hourHand);

  const minPivot = new THREE.Group(); minPivot.position.z = 0.043; grp.add(minPivot);
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.016, radius * 0.66, 0.008), handMat);
  minHand.position.y = radius * 0.30;
  minPivot.add(minHand);

  const secPivot = new THREE.Group(); secPivot.position.z = 0.048; grp.add(secPivot);
  const secHand = new THREE.Mesh(new THREE.BoxGeometry(0.008, radius * 0.72, 0.006), secMat);
  secHand.position.y = radius * 0.32;
  secPivot.add(secHand);

  let baseHours = opts.hours ?? 8;
  let baseMinutes = opts.minutes ?? 0;

  const setTime = (h, m = 0) => {
    baseHours = h;
    baseMinutes = m;
    hourPivot.rotation.z = -(((h % 12) + m / 60) / 12) * Math.PI * 2;
    minPivot.rotation.z = -(m / 60) * Math.PI * 2;
  };
  setTime(baseHours, baseMinutes);

  const update = (t = 0) => {
    secPivot.rotation.z = -((t % 60) / 60) * Math.PI * 2;
    minPivot.rotation.z = -(((baseMinutes + t / 60) % 60) / 60) * Math.PI * 2;
  };

  grp.clockHandles = { hourHand: hourPivot, minuteHand: minPivot, secondHand: secPivot };
  grp.setTime = setTime;
  grp.update = update;
  grp.userData.update = update;
  if (parentGroup) parentGroup.add(grp);
  return grp;
}

