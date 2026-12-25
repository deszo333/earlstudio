import * as THREE from '../vendor/three.module.js';

/**
 * Earl Studio — Procedural Canvas2D PBR Texture & Material Library (Masterpiece v4).
 *
 * Pure Three.js + Canvas2D generator with deterministic seeded noise and singleton caching.
 * Color-space policy:
 *  - Albedo `map`: THREE.SRGBColorSpace
 *  - `bumpMap` & `roughnessMap`: linear (THREE.NoColorSpace)
 *  - `anisotropy = 4`, `RepeatWrapping` on tiling textures, `ClampToEdgeWrapping` on decals/sky.
 *
 * Roughness calibration (harmonious with locked matte r6_v4 characters):
 *  - Plaster/wood/fabric/concrete/soil/foliage/ceiling/paper: 0.78–0.95
 *  - Ceramic/tile/terrazzo/painted metal/plastic: 0.45–0.75
 *  - Glass/puddles/bare metal accents: 0.16–0.45
 */

const TEX_CACHE = new Map();
const MAT_CACHE = new Map();

function hashKey(prefix, args) {
  return `${prefix}:${JSON.stringify(args)}`;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function strSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hexToRgb(hex) {
  const c = new THREE.Color(hex);
  return {
    r: Math.round(c.r * 255),
    g: Math.round(c.g * 255),
    b: Math.round(c.b * 255),
  };
}

function rgbStr(r, g, b, a = 1) {
  const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
  if (a < 1) return `rgba(${cl(r)},${cl(g)},${cl(b)},${a})`;
  return `rgb(${cl(r)},${cl(g)},${cl(b)})`;
}

function tint(hex, factor = 1.0, offset = 0) {
  const { r, g, b } = hexToRgb(hex);
  return rgbStr(r * factor + offset, g * factor + offset, b * factor + offset);
}

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

function finalizeTex(canvas, { isColor = true, repeat = [1, 1], clamp = false, anisotropy = 4 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  if (clamp) {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  } else {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  if (repeat && (repeat[0] !== 1 || repeat[1] !== 1)) {
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

function cachedTex(key, builder) {
  if (TEX_CACHE.has(key)) return TEX_CACHE.get(key);
  const t = builder();
  TEX_CACHE.set(key, t);
  return t;
}

function cloneRepeat(tex, repeat, clamp = false) {
  if (!repeat || (repeat[0] === 1 && repeat[1] === 1 && !clamp)) return tex;
  const rx = repeat[0] ?? 1;
  const ry = repeat[1] ?? 1;
  if (!clamp && tex.repeat.x === rx && tex.repeat.y === ry) return tex;
  const k = `${tex.uuid}:${rx}x${ry}:${clamp ? 'c' : 'r'}`;
  return cachedTex(k, () => {
    const c = tex.clone();
    c.needsUpdate = true;
    c.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    c.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    c.repeat.set(rx, ry);
    c.anisotropy = 4;
    return c;
  });
}

function makeTriplet(key, w, h, drawFn, repeat = [1, 1], clamp = false) {
  const base = cachedTex(`trip:${key}`, () => {
    const cMap = createCanvas(w, h);
    const cBump = createCanvas(w, h);
    const cRough = createCanvas(w, h);
    drawFn(cMap.ctx, cBump.ctx, cRough.ctx, w, h, mulberry32(strSeed(key)));
    return {
      map: finalizeTex(cMap.canvas, { isColor: true, repeat: [1, 1], clamp }),
      bumpMap: finalizeTex(cBump.canvas, { isColor: false, repeat: [1, 1], clamp }),
      roughnessMap: finalizeTex(cRough.canvas, { isColor: false, repeat: [1, 1], clamp }),
    };
  });
  return {
    map: cloneRepeat(base.map, repeat, clamp),
    bumpMap: cloneRepeat(base.bumpMap, repeat, clamp),
    roughnessMap: cloneRepeat(base.roughnessMap, repeat, clamp),
  };
}

function buildPbrMat(key, maps, opts = {}) {
  const mk = hashKey('mat:' + key, {
    bs: opts.bumpScale,
    r: opts.roughness,
    m: opts.metalness,
    op: opts.opacity,
    tr: opts.transparent,
    sd: opts.side,
    em: opts.emissive,
    ei: opts.emissiveIntensity,
    rep: opts.repeat,
  });
  if (MAT_CACHE.has(mk)) return MAT_CACHE.get(mk);
  const mat = new THREE.MeshStandardMaterial({
    color: opts.tintColor ?? 0xffffff,
    map: maps.map,
    bumpMap: maps.bumpMap,
    bumpScale: opts.bumpScale ?? 0.025,
    roughnessMap: maps.roughnessMap,
    roughness: opts.roughness ?? 1.0,
    metalness: opts.metalness ?? 0.0,
    ...(opts.transparent ? { transparent: true, opacity: opts.opacity ?? 0.9 } : {}),
    ...(opts.side !== undefined ? { side: opts.side } : {}),
    ...(opts.emissive !== undefined ? { emissive: opts.emissive, emissiveIntensity: opts.emissiveIntensity ?? 0.25 } : {}),
    ...(opts.alphaTest !== undefined ? { alphaTest: opts.alphaTest } : {}),
  });
  if (opts.userData) Object.assign(mat.userData, opts.userData);
  MAT_CACHE.set(mk, mat);
  return mat;
}

function paintSpeckles(ctx, rng, w, h, count, colorA, colorB, minR = 1, maxR = 4) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    const x = rng() * w;
    const y = rng() * h;
    const sz = minR + rng() * (maxR - minR);
    ctx.fillRect(x, y, sz, sz * (0.7 + rng() * 0.6));
  }
}

// =========================================================================
// 1. ARCHITECTURAL & SURFACE PBR MATERIALS
// =========================================================================

export function makePlasterMat(hex = '#d8cbb8', opts = {}) {
  const grime = opts.grime ?? 0.22;
  const repeat = opts.repeat ?? [2, 1];
  const streaks = opts.streaks ?? false;
  const key = `plaster:${hex}:${grime}:${streaks ? 1 : 0}`;
  const maps = makeTriplet(key, 512, 512, (cm, cb, cr, w, h, rng) => {
    const { r, g, b } = hexToRgb(hex);
    cm.fillStyle = hex;
    cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#808080';
    cb.fillRect(0, 0, w, h);
    cr.fillStyle = rgbStr(228, 228, 228); // ~0.89 matte plaster
    cr.fillRect(0, 0, w, h);

    // Soft vertical AO & subtle wall aging
    const grad = cm.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, `rgba(20,16,12,${grime * 0.45})`);
    grad.addColorStop(0.18, 'rgba(255,255,255,0.03)');
    grad.addColorStop(0.8, 'rgba(0,0,0,0.0)');
    grad.addColorStop(1, `rgba(24,18,14,${grime * 0.65})`);
    cm.fillStyle = grad;
    cm.fillRect(0, 0, w, h);

    // Multi-octave feathered trowel mottling (ZERO sharp polka-dot arc edges!)
    const drawSoftBlob = (ctx, x, y, rad, rr, gg, bb, maxAlpha) => {
      const gr = ctx.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0.0, rgbStr(rr, gg, bb, maxAlpha));
      gr.addColorStop(0.42, rgbStr(rr, gg, bb, maxAlpha * 0.55));
      gr.addColorStop(0.75, rgbStr(rr, gg, bb, maxAlpha * 0.16));
      gr.addColorStop(1.0, rgbStr(rr, gg, bb, 0.0));
      ctx.fillStyle = gr;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    };

    // Wrap blobs across tile edges for seamless tiling!
    const tileOffsets = [[0, 0], [-w, 0], [w, 0], [0, -h], [0, h]];
    for (let i = 0; i < 48; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const rad = i < 12 ? (110 + rng() * 90) : (48 + rng() * 68);
      const delta = (rng() - 0.5) * 26;
      const alpha = i < 12 ? 0.042 : 0.032;
      const bv = Math.max(85, Math.min(172, 128 + delta * 1.1));
      const rv = Math.max(214, Math.min(246, 228 + (rng() - 0.5) * 24));
      for (const [ox, oy] of tileOffsets) {
        const bx = x + ox;
        const by = y + oy;
        if (bx + rad < 0 || bx - rad > w || by + rad < 0 || by - rad > h) continue;
        drawSoftBlob(cm, bx, by, rad, r + delta, g + delta, b + delta, alpha);
        drawSoftBlob(cb, bx, by, rad * 0.9, bv, bv, bv, 0.085);
        drawSoftBlob(cr, bx, by, rad, rv, rv, rv, 0.09);
      }
    }

    // Subtle broad trowel sweep wisps
    for (let s = 0; s < 26; s++) {
      const sx = rng() * w;
      const sy = rng() * h;
      const sl = 65 + rng() * 140;
      const sh = 14 + rng() * 28;
      const light = rng() > 0.5;
      const swg = cm.createLinearGradient(sx, sy, sx + sl, sy + sh * 0.4);
      swg.addColorStop(0.0, 'rgba(0,0,0,0)');
      swg.addColorStop(0.45, light ? 'rgba(255,252,245,0.032)' : 'rgba(24,18,14,0.028)');
      swg.addColorStop(1.0, 'rgba(0,0,0,0)');
      cm.fillStyle = swg;
      cm.fillRect(sx, sy, sl, sh);
    }

    // Fine stucco sand micro-grain noise
    paintSpeckles(cm, rng, w, h, 3600, 'rgba(255,255,255,0.045)', 'rgba(0,0,0,0.048)', 1, 2);
    paintSpeckles(cb, rng, w, h, 4000, 'rgba(255,255,255,0.18)', 'rgba(0,0,0,0.18)', 1, 2);
    paintSpeckles(cr, rng, w, h, 1400, 'rgba(245,245,245,0.12)', 'rgba(205,205,205,0.12)', 1, 3);

    // Hairline plaster cracks
    cm.strokeStyle = `rgba(30,24,18,${0.08 + grime * 0.16})`;
    cb.strokeStyle = 'rgba(65,65,65,0.28)';
    for (let c = 0; c < 3; c++) {
      let px = rng() * w;
      let py = rng() * h;
      cm.lineWidth = 0.9;
      cb.lineWidth = 1.2;
      cm.beginPath();
      cb.beginPath();
      cm.moveTo(px, py);
      cb.moveTo(px, py);
      for (let s = 0; s < 5; s++) {
        px += (rng() - 0.5) * 30;
        py += rng() * 24;
        cm.lineTo(px, py);
        cb.lineTo(px, py);
      }
      cm.stroke();
      cb.stroke();
    }

    // Optional exterior weathered rain streaks & faint hollow-block mortar ghosting
    if (streaks) {
      cm.strokeStyle = 'rgba(25,22,18,0.075)';
      cm.lineWidth = 1;
      cb.strokeStyle = 'rgba(85,85,85,0.18)';
      for (let y = 0; y < h; y += 64) {
        cm.beginPath(); cm.moveTo(0, y); cm.lineTo(w, y); cm.stroke();
        cb.beginPath(); cb.moveTo(0, y); cb.lineTo(w, y); cb.stroke();
      }
      for (let i = 0; i < 18; i++) {
        const sx = rng() * w;
        const sw = 14 + rng() * 34;
        const sh = 100 + rng() * 280;
        const sg = cm.createLinearGradient(sx, 0, sx, sh);
        sg.addColorStop(0, `rgba(28,30,26,${0.055 + grime * 0.12})`);
        sg.addColorStop(0.5, `rgba(28,30,26,${0.025 + grime * 0.06})`);
        sg.addColorStop(1, 'rgba(28,30,26,0)');
        cm.fillStyle = sg;
        cm.fillRect(sx - sw / 2, 0, sw, sh);
        const rsg = cr.createLinearGradient(sx, 0, sx, sh);
        rsg.addColorStop(0, 'rgba(195,195,195,0.18)');
        rsg.addColorStop(1, 'rgba(195,195,195,0)');
        cr.fillStyle = rsg;
        cr.fillRect(sx - sw / 2, 0, sw, sh);
      }
    }
  }, repeat, false);
  return buildPbrMat(key, maps, { bumpScale: opts.bumpScale ?? 0.022, ...opts });
}

export function makeWoodMat(hex = '#6d4c36', opts = {}) {
  const planks = opts.planks ?? 6;
  const repeat = opts.repeat ?? [1, 1];
  const vertical = opts.vertical ?? false;
  const key = `wood:${hex}:${planks}:${vertical ? 'v' : 'h'}`;
  const maps = makeTriplet(key, 512, 512, (cm, cb, cr, w, h, rng) => {
    const { r, g, b } = hexToRgb(hex);
    cm.fillStyle = hex;
    cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#808080';
    cb.fillRect(0, 0, w, h);
    cr.fillStyle = rgbStr(212, 212, 212); // ~0.83 satin-matte wood
    cr.fillRect(0, 0, w, h);

    if (vertical) {
      cm.save(); cb.save(); cr.save();
      cm.translate(w, 0); cm.rotate(Math.PI / 2);
      cb.translate(w, 0); cb.rotate(Math.PI / 2);
      cr.translate(w, 0); cr.rotate(Math.PI / 2);
    }

    const ph = h / planks;
    for (let p = 0; p < planks; p++) {
      const y0 = p * ph;
      const pv = (rng() - 0.5) * 26;
      cm.fillStyle = rgbStr(r + pv, g + pv * 0.9, b + pv * 0.78);
      cm.fillRect(0, y0, w, ph);

      const prv = 200 + Math.floor(rng() * 34); // 0.78–0.92
      cr.fillStyle = rgbStr(prv, prv, prv);
      cr.fillRect(0, y0, w, ph);

      // Wood grain sine bands
      for (let i = 0; i < 36; i++) {
        const gy = y0 + (i / 36) * ph;
        const amp = 1.5 + rng() * 3.5;
        const freq = 0.012 + rng() * 0.018;
        const phase = rng() * Math.PI * 2;
        const dark = rng() > 0.45;
        cm.strokeStyle = dark ? 'rgba(20,10,4,0.16)' : 'rgba(255,235,205,0.08)';
        cm.lineWidth = 1 + rng() * 2.2;
        cb.strokeStyle = dark ? 'rgba(85,85,85,0.35)' : 'rgba(175,175,175,0.28)';
        cb.lineWidth = 1.2;
        cm.beginPath(); cb.beginPath();
        for (let x = 0; x <= w; x += 16) {
          const yy = gy + Math.sin(x * freq + phase) * amp;
          if (x === 0) { cm.moveTo(x, yy); cb.moveTo(x, yy); }
          else { cm.lineTo(x, yy); cb.lineTo(x, yy); }
        }
        cm.stroke(); cb.stroke();
      }

      // Knots
      if (rng() > 0.45) {
        const kx = 40 + rng() * (w - 80);
        const ky = y0 + ph * (0.25 + rng() * 0.5);
        for (let kr = 14; kr >= 2; kr -= 3) {
          cm.strokeStyle = `rgba(30,15,6,${0.12 + (14 - kr) * 0.02})`;
          cm.beginPath(); cm.ellipse(kx, ky, kr * 1.9, kr * 0.65, 0, 0, Math.PI * 2); cm.stroke();
          cb.strokeStyle = 'rgba(60,60,60,0.35)';
          cb.beginPath(); cb.ellipse(kx, ky, kr * 1.9, kr * 0.65, 0, 0, Math.PI * 2); cb.stroke();
        }
      }

      // Plank seam
      cm.fillStyle = 'rgba(16,8,3,0.48)';
      cm.fillRect(0, y0, w, 2.5);
      cb.fillStyle = '#252525';
      cb.fillRect(0, y0, w, 3);
      cr.fillStyle = '#ececec';
      cr.fillRect(0, y0, w, 3);
    }

    if (vertical) {
      cm.restore(); cb.restore(); cr.restore();
    }
  }, repeat, false);
  return buildPbrMat(key, maps, { bumpScale: opts.bumpScale ?? 0.024, ...opts });
}

export function makeWainscotMat(hex = '#758c7d', opts = {}) {
  return makeWoodMat(hex, { planks: opts.planks ?? 10, vertical: true, bumpScale: 0.036, ...opts });
}

export function makeTileFloorMat(c1 = '#d9cbb8', c2 = '#ccbba5', grout = '#968877', opts = {}) {
  const n = opts.grid ?? 4;
  const repeat = opts.repeat ?? [4, 4];
  const rBase = opts.polished ? 132 : 168; // 0.52 polished mall terrazzo, 0.66 ceramic home tile
  const key = `tile:${c1}:${c2}:${grout}:${n}:${opts.polished ? 'p' : 'm'}`;
  const maps = makeTriplet(key, 512, 512, (cm, cb, cr, w, h, rng) => {
    cm.fillStyle = grout;
    cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#2c2c2c';
    cb.fillRect(0, 0, w, h);
    cr.fillStyle = rgbStr(238, 238, 238); // rough grout
    cr.fillRect(0, 0, w, h);

    const s = w / n;
    const gW = opts.polished ? 3 : 6;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const x0 = c * s + gW;
        const y0 = r * s + gW;
        const sw = s - gW * 2;
        const baseHex = (r + c) % 2 === 0 ? c1 : c2;
        const rgb = hexToRgb(baseHex);
        const dv = (rng() - 0.5) * 12;
        cm.fillStyle = rgbStr(rgb.r + dv, rgb.g + dv, rgb.b + dv);
        cm.fillRect(x0, y0, sw, sw);

        cb.fillStyle = '#9a9a9a';
        cb.fillRect(x0, y0, sw, sw);
        // Subtle bevel highlight/shadow
        cm.strokeStyle = 'rgba(255,255,255,0.22)';
        cm.lineWidth = 2;
        cm.beginPath(); cm.moveTo(x0, y0 + sw); cm.lineTo(x0, y0); cm.lineTo(x0 + sw, y0); cm.stroke();
        cm.strokeStyle = 'rgba(0,0,0,0.18)';
        cm.beginPath(); cm.moveTo(x0 + sw, y0); cm.lineTo(x0 + sw, y0 + sw); cm.lineTo(x0, y0 + sw); cm.stroke();

        const rv = rBase + Math.floor((rng() - 0.5) * 26);
        cr.fillStyle = rgbStr(rv, rv, rv);
        cr.fillRect(x0, y0, sw, sw);

        // Ceramic mottling / terrazzo stone flecks
        cm.save();
        cm.beginPath(); cm.rect(x0, y0, sw, sw); cm.clip();
        if (opts.polished) {
          for (let f = 0; f < 45; f++) {
            cm.fillStyle = f % 3 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(130,115,98,0.18)';
            cm.fillRect(x0 + rng() * sw, y0 + rng() * sw, 2 + rng() * 6, 2 + rng() * 5);
          }
        } else {
          for (let f = 0; f < 10; f++) {
            cm.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
            cm.beginPath(); cm.arc(x0 + rng() * sw, y0 + rng() * sw, 8 + rng() * 24, 0, Math.PI * 2); cm.fill();
          }
          // Subtle foot-traffic scuffs
          for (let sc = 0; sc < 5; sc++) {
            cm.strokeStyle = 'rgba(60,50,40,0.06)';
            cm.lineWidth = 2;
            cm.beginPath();
            const sx = x0 + rng() * sw; const sy = y0 + rng() * sw;
            cm.moveTo(sx, sy); cm.lineTo(sx + (rng() - 0.5) * 35, sy + (rng() - 0.5) * 35); cm.stroke();
          }
        }
        cm.restore();
      }
    }
  }, repeat, false);
  return buildPbrMat(key, maps, { bumpScale: opts.bumpScale ?? (opts.polished ? 0.012 : 0.025), ...opts });
}

export function makeConcreteMat(hex = '#8a9099', opts = {}) {
  const cracked = opts.cracked ?? true;
  const joints = opts.joints ?? true;
  const repeat = opts.repeat ?? [2, 2];
  const key = `conc:${hex}:${cracked ? 1 : 0}:${joints ? 1 : 0}`;
  const maps = makeTriplet(key, 512, 512, (cm, cb, cr, w, h, rng) => {
    const { r, g, b } = hexToRgb(hex);
    cm.fillStyle = hex; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#808080'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = rgbStr(226, 226, 226); cr.fillRect(0, 0, w, h);

    // Damp patches & weathering mottling
    for (let i = 0; i < 65; i++) {
      const x = rng() * w; const y = rng() * h; const rad = 16 + rng() * 68;
      const d = (rng() - 0.55) * 28;
      cm.fillStyle = rgbStr(r + d, g + d, b + d, 0.16);
      cm.beginPath(); cm.arc(x, y, rad, 0, Math.PI * 2); cm.fill();
      const rv = d < -6 ? 192 : 236;
      cr.fillStyle = rgbStr(rv, rv, rv, 0.25);
      cr.beginPath(); cr.arc(x, y, rad, 0, Math.PI * 2); cr.fill();
    }
    paintSpeckles(cm, rng, w, h, 3000, 'rgba(255,255,255,0.08)', 'rgba(0,0,0,0.09)', 1, 3);
    paintSpeckles(cb, rng, w, h, 3200, 'rgba(255,255,255,0.28)', 'rgba(0,0,0,0.28)', 1, 3);

    if (joints) {
      cm.strokeStyle = 'rgba(20,22,26,0.45)'; cm.lineWidth = 4;
      cb.strokeStyle = '#181818'; cb.lineWidth = 5;
      [256].forEach((p) => {
        cm.beginPath(); cm.moveTo(p, 0); cm.lineTo(p, h); cm.stroke();
        cm.beginPath(); cm.moveTo(0, p); cm.lineTo(w, p); cm.stroke();
        cb.beginPath(); cb.moveTo(p, 0); cb.lineTo(p, h); cb.stroke();
        cb.beginPath(); cb.moveTo(0, p); cb.lineTo(w, p); cb.stroke();
      });
    }
    if (cracked) {
      cm.strokeStyle = 'rgba(18,20,22,0.42)'; cb.strokeStyle = '#1e1e1e';
      for (let c = 0; c < 6; c++) {
        let px = rng() * w; let py = rng() * h;
        cm.lineWidth = 1.2 + rng() * 1.2; cb.lineWidth = 2.0;
        cm.beginPath(); cb.beginPath(); cm.moveTo(px, py); cb.moveTo(px, py);
        for (let s = 0; s < 8; s++) {
          px += (rng() - 0.5) * 44; py += (rng() - 0.5) * 44;
          cm.lineTo(px, py); cb.lineTo(px, py);
        }
        cm.stroke(); cb.stroke();
      }
    }
  }, repeat, false);
  return buildPbrMat(key, maps, { bumpScale: opts.bumpScale ?? 0.04, ...opts });
}

export function makeCorrugatedMat(hex = '#49525e', opts = {}) {
  const repeat = opts.repeat ?? [3, 1];
  const rust = opts.rust ?? 0.25;
  const key = `corr:${hex}:${rust}`;
  const maps = makeTriplet(key, 512, 512, (cm, cb, cr, w, h, rng) => {
    const { r, g, b } = hexToRgb(hex);
    const ribs = 16;
    const rw = w / ribs;
    for (let x = 0; x < w; x++) {
      const ph = ((x % rw) / rw) * Math.PI * 2;
      const wave = Math.sin(ph);
      const shade = 1 + wave * 0.18;
      cm.fillStyle = rgbStr(r * shade, g * shade, b * shade);
      cm.fillRect(x, 0, 1, h);
      const bv = Math.round(128 + wave * 110);
      cb.fillStyle = rgbStr(bv, bv, bv);
      cb.fillRect(x, 0, 1, h);
      const rv = Math.round(160 - wave * 18); // 0.55–0.70 weathered GI
      cr.fillStyle = rgbStr(rv, rv, rv);
      cr.fillRect(x, 0, 1, h);
    }
    // Overlapping sheet seam + rust edge streaks
    cm.fillStyle = 'rgba(15,18,22,0.45)';
    cm.fillRect(0, 250, w, 4);
    for (let i = 0; i < 30; i++) {
      const rx = rng() * w;
      const rh = 40 + rng() * 140;
      const gr = cm.createLinearGradient(rx, 0, rx, rh);
      gr.addColorStop(0, `rgba(128,62,28,${rust * 0.85})`);
      gr.addColorStop(1, 'rgba(128,62,28,0)');
      cm.fillStyle = gr;
      cm.fillRect(rx, 0, 6 + rng() * 14, rh);
      cr.fillStyle = 'rgba(235,235,235,0.65)';
      cr.fillRect(rx, 0, 6 + rng() * 12, rh * 0.7);
    }
    // Fastener nails along seam
    for (let i = 0; i < ribs; i++) {
      const nx = i * rw + rw * 0.25;
      [28, 252, h - 28].forEach((ny) => {
        cm.fillStyle = '#1e242b';
        cm.beginPath(); cm.arc(nx, ny, 3.2, 0, Math.PI * 2); cm.fill();
        cb.fillStyle = '#f0f0f0';
        cb.beginPath(); cb.arc(nx, ny, 3.2, 0, Math.PI * 2); cb.fill();
      });
    }
  }, repeat, false);
  return buildPbrMat(key, maps, { bumpScale: 0.06, metalness: opts.metalness ?? 0.35, ...opts });
}

export function makeBrickMat(hex = '#964033', opts = {}) {
  const mortar = opts.mortar ?? '#bdb5aa';
  const repeat = opts.repeat ?? [3, 2];
  const key = `brick:${hex}:${mortar}`;
  const maps = makeTriplet(key, 512, 512, (cm, cb, cr, w, h, rng) => {
    const base = hexToRgb(hex);
    cm.fillStyle = mortar; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#303030'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#eaeaea'; cr.fillRect(0, 0, w, h);

    const rows = 8; const cols = 4;
    const bh = h / rows; const bw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (bw / 2);
      for (let c = -1; c <= cols; c++) {
        const bx = c * bw + off + 4;
        const by = r * bh + 4;
        const dv = (rng() - 0.5) * 32;
        cm.fillStyle = rgbStr(base.r + dv, base.g + dv * 0.7, base.b + dv * 0.55);
        cm.fillRect(bx, by, bw - 8, bh - 8);
        cb.fillStyle = rgbStr(170 + (rng() - 0.5) * 28, 170, 170);
        cb.fillRect(bx, by, bw - 8, bh - 8);
        cr.fillStyle = rgbStr(220 + (rng() - 0.5) * 20, 220, 220);
        cr.fillRect(bx, by, bw - 8, bh - 8);
        paintSpeckles(cm, rng, w, h, 0, '#000', '#fff');
        for (let sp = 0; sp < 14; sp++) {
          cm.fillStyle = rng() > 0.5 ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.06)';
          cm.fillRect(bx + rng() * (bw - 10), by + rng() * (bh - 10), 4 + rng() * 6, 3 + rng() * 4);
        }
      }
    }
  }, repeat, false);
  return buildPbrMat(key, maps, { bumpScale: 0.05, ...opts });
}

export function makeAsphaltMat(opts = {}) {
  const repeat = opts.repeat ?? [1, 4];
  const markings = opts.markings ?? true;
  const key = `asphalt:${markings ? 1 : 0}`;
  const maps = makeTriplet(key, 512, 1024, (cm, cb, cr, w, h, rng) => {
    cm.fillStyle = '#2b323d'; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#808080'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = rgbStr(215, 215, 215); cr.fillRect(0, 0, w, h);

    // Oil sheen & darker tire-track bands
    [130, 382].forEach((tx) => {
      const g = cm.createLinearGradient(tx - 60, 0, tx + 60, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.5, 'rgba(12,16,22,0.32)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      cm.fillStyle = g;
      cm.fillRect(tx - 60, 0, 120, h);
      cr.fillStyle = 'rgba(155,155,155,0.38)';
      cr.fillRect(tx - 40, 0, 80, h);
    });
    // Aggregate grit
    paintSpeckles(cm, rng, w, h, 8500, 'rgba(210,220,235,0.09)', 'rgba(8,10,14,0.16)', 1, 3);
    paintSpeckles(cb, rng, w, h, 9000, 'rgba(255,255,255,0.32)', 'rgba(0,0,0,0.32)', 1, 3);
    // Tar repair patches & cracks
    for (let i = 0; i < 6; i++) {
      cm.fillStyle = 'rgba(16,20,26,0.34)';
      cm.fillRect(rng() * (w - 80), rng() * (h - 90), 50 + rng() * 90, 40 + rng() * 80);
    }
    if (markings) {
      // Edge stripes
      cm.fillStyle = 'rgba(232,238,245,0.75)';
      cm.fillRect(16, 0, 11, h);
      cm.fillRect(w - 27, 0, 11, h);
      // Double yellow center lines
      cm.fillStyle = '#e5bd42';
      cm.fillRect(w / 2 - 15, 0, 10, h);
      cm.fillRect(w / 2 + 5, 0, 10, h);
      // Weathering chip marks over paint
      paintSpeckles(cm, rng, w, h, 500, 'rgba(43,50,61,0.45)', 'rgba(43,50,61,0.2)', 2, 5);
      // Crosswalk zebra stripes near tile bottom
      cm.fillStyle = 'rgba(232,236,242,0.80)';
      for (let x = 44; x < w - 50; x += 62) {
        cm.fillRect(x, 825, 38, 128);
      }
      cr.fillStyle = 'rgba(200,200,200,0.6)';
      for (let x = 44; x < w - 50; x += 62) {
        cr.fillRect(x, 825, 38, 128);
      }
    }
  }, repeat, false);
  return buildPbrMat(key, maps, { bumpScale: 0.04, ...opts });
}

export function makeFabricMat(hex = '#37516b', opts = {}) {
  const repeat = opts.repeat ?? [3, 3];
  const pattern = opts.pattern ?? 'weave';
  const key = `fab:${hex}:${pattern}`;
  const maps = makeTriplet(key, 256, 256, (cm, cb, cr, w, h, rng) => {
    const { r, g, b } = hexToRgb(hex);
    cm.fillStyle = hex; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#808080'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = rgbStr(236, 236, 236); cr.fillRect(0, 0, w, h); // ~0.92 fabric

    // Basketweave threads
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 4) {
        const alt = ((x + y) / 4) % 2 === 0;
        cm.fillStyle = alt ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
        cm.fillRect(x, y, alt ? 3 : 2, alt ? 2 : 3);
        cb.fillStyle = alt ? '#9c9c9c' : '#646464';
        cb.fillRect(x, y, 3, 2);
      }
    }
    if (pattern === 'curtain') {
      // Vertical soft drapery fold shading
      for (let x = 0; x < w; x++) {
        const fold = Math.sin((x / w) * Math.PI * 10);
        cm.fillStyle = fold > 0 ? `rgba(255,255,255,${fold * 0.12})` : `rgba(0,0,0,${-fold * 0.18})`;
        cm.fillRect(x, 0, 1, h);
        const bv = Math.round(128 + fold * 70);
        cb.fillStyle = rgbStr(bv, bv, bv);
        cb.fillRect(x, 0, 1, h);
      }
    } else if (pattern === 'pleat') {
      for (let x = 0; x < w; x += 24) {
        const gr = cm.createLinearGradient(x, 0, x + 24, 0);
        gr.addColorStop(0, 'rgba(0,0,0,0.2)');
        gr.addColorStop(0.5, 'rgba(255,255,255,0.12)');
        gr.addColorStop(1, 'rgba(0,0,0,0.16)');
        cm.fillStyle = gr; cm.fillRect(x, 0, 24, h);
      }
    } else if (pattern === 'stripe') {
      for (let x = 0; x < w; x += 32) {
        cm.fillStyle = rgbStr(r + 24, g + 24, b + 24, 0.35);
        cm.fillRect(x, 0, 10, h);
      }
    }
    // Subtle fiber variation
    paintSpeckles(cm, rng, w, h, 800, 'rgba(255,255,255,0.04)', 'rgba(0,0,0,0.04)', 1, 2);
  }, repeat, false);
  return buildPbrMat(key, maps, { bumpScale: opts.bumpScale ?? 0.022, ...opts });
}

export function makeAcousticCeilingMat(opts = {}) {
  const repeat = opts.repeat ?? [6, 6];
  const key = 'acoustic_ceil';
  const maps = makeTriplet(key, 512, 512, (cm, cb, cr, w, h, rng) => {
    // T-bar grid frame
    cm.fillStyle = '#aeb6bf'; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#c8c8c8'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#999999'; cr.fillRect(0, 0, w, h);

    const n = 2; const s = w / n;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const x0 = c * s + 10; const y0 = r * s + 10; const sw = s - 20;
        const dv = (rng() - 0.5) * 8;
        cm.fillStyle = rgbStr(228 + dv, 231 + dv, 234 + dv);
        cm.fillRect(x0, y0, sw, sw);
        cb.fillStyle = '#707070'; cb.fillRect(x0, y0, sw, sw);
        cr.fillStyle = '#e8e8e8'; cr.fillRect(x0, y0, sw, sw);
        // Pinholes / acoustic fissures
        for (let i = 0; i < 320; i++) {
          const px = x0 + 6 + rng() * (sw - 12);
          const py = y0 + 6 + rng() * (sw - 12);
          cm.fillStyle = rng() > 0.3 ? 'rgba(90,98,108,0.34)' : 'rgba(60,65,72,0.5)';
          const l = 2 + rng() * 6;
          cm.fillRect(px, py, l, 2);
          cb.fillStyle = '#252525';
          cb.fillRect(px, py, l, 2);
        }
      }
    }
  }, repeat, false);
  return buildPbrMat(key, maps, { bumpScale: 0.03, ...opts });
}

export function makeRugMat(opts = {}) {
  const c1 = opts.primary ?? '#7f3f3c';
  const c2 = opts.accent ?? '#d4a359';
  const c3 = opts.border ?? '#2c3e50';
  const key = `rug:${c1}:${c2}:${c3}`;
  const maps = makeTriplet(key, 512, 384, (cm, cb, cr, w, h, rng) => {
    cm.fillStyle = c1; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#808080'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#f0f0f0'; cr.fillRect(0, 0, w, h);

    // Borders
    cm.strokeStyle = c3; cm.lineWidth = 34; cm.strokeRect(17, 17, w - 34, h - 34);
    cm.strokeStyle = c2; cm.lineWidth = 10; cm.strokeRect(42, 42, w - 84, h - 84);
    cm.strokeStyle = '#efe5d0'; cm.lineWidth = 4; cm.strokeRect(56, 56, w - 112, h - 112);

    // Traditional Filipino geometric diamond motif
    cm.fillStyle = c3;
    cm.beginPath(); cm.moveTo(w / 2, 78); cm.lineTo(w - 92, h / 2); cm.lineTo(w / 2, h - 78); cm.lineTo(92, h / 2); cm.closePath(); cm.fill();
    cm.strokeStyle = c2; cm.lineWidth = 7; cm.stroke();
    cm.fillStyle = '#efe5d0';
    cm.beginPath(); cm.moveTo(w / 2, 118); cm.lineTo(w - 150, h / 2); cm.lineTo(w / 2, h - 118); cm.lineTo(150, h / 2); cm.closePath(); cm.fill();
    cm.fillStyle = c1;
    cm.beginPath(); cm.moveTo(w / 2, 148); cm.lineTo(w - 196, h / 2); cm.lineTo(w / 2, h - 148); cm.lineTo(196, h / 2); cm.closePath(); cm.fill();

    // Small corner diamonds
    [[96, 92], [w - 96, 92], [96, h - 92], [w - 96, h - 92]].forEach(([dx, dy]) => {
      cm.fillStyle = c2;
      cm.beginPath(); cm.moveTo(dx, dy - 16); cm.lineTo(dx + 16, dy); cm.lineTo(dx, dy + 16); cm.lineTo(dx - 16, dy); cm.closePath(); cm.fill();
    });

    // Woven knot texture
    for (let y = 0; y < h; y += 3) {
      cm.fillStyle = y % 6 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)';
      cm.fillRect(0, y, w, 1.5);
      cb.fillStyle = y % 6 === 0 ? '#686868' : '#9c9c9c';
      cb.fillRect(0, y, w, 1.5);
    }
    paintSpeckles(cm, rng, w, h, 1400, 'rgba(255,255,255,0.05)', 'rgba(0,0,0,0.07)', 1, 2);
  }, [1, 1], true);
  return buildPbrMat(key, maps, { bumpScale: 0.025, ...opts });
}

export function makeMetalMat(hex = '#475569', opts = {}) {
  const brushed = opts.brushed ?? true;
  const repeat = opts.repeat ?? [1, 1];
  const rVal = opts.roughnessVal ?? 138; // ~0.54 painted/brushed steel
  const key = `metal:${hex}:${brushed ? 1 : 0}:${rVal}`;
  const maps = makeTriplet(key, 256, 256, (cm, cb, cr, w, h, rng) => {
    cm.fillStyle = hex; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#808080'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = rgbStr(rVal, rVal, rVal); cr.fillRect(0, 0, w, h);

    if (brushed) {
      for (let y = 0; y < h; y++) {
        const d = (rng() - 0.5) * 18;
        cm.fillStyle = d > 0 ? `rgba(255,255,255,${d / 255})` : `rgba(0,0,0,${-d / 255})`;
        cm.fillRect(0, y, w, 1);
        const bv = Math.round(128 + d * 2.2);
        cb.fillStyle = rgbStr(bv, bv, bv); cb.fillRect(0, y, w, 1);
        const rv = Math.max(60, Math.min(220, rVal + Math.round(d * 1.4)));
        cr.fillStyle = rgbStr(rv, rv, rv); cr.fillRect(0, y, w, 1);
      }
    }
    paintSpeckles(cm, rng, w, h, 350, 'rgba(255,255,255,0.06)', 'rgba(0,0,0,0.1)', 1, 2);
  }, repeat, false);
  return buildPbrMat(key, maps, {
    bumpScale: opts.bumpScale ?? 0.015,
    metalness: opts.metalness ?? 0.55,
    roughness: 1.0,
    ...opts,
  });
}

export function makeGlassMat(opts = {}) {
  const hex = opts.color ?? '#bae6fd';
  const opacity = opts.opacity ?? 0.22;
  const key = `glass:${hex}:${opacity}`;
  const maps = makeTriplet(key, 256, 256, (cm, cb, cr, w, h, rng) => {
    cm.fillStyle = hex; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#808080'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#484848'; cr.fillRect(0, 0, w, h); // ~0.28 smooth glass
    // Subtle diagonal specular reflection bands + dust corners
    const g = cm.createLinearGradient(0, 0, w, h);
    g.addColorStop(0.0, 'rgba(255,255,255,0.05)');
    g.addColorStop(0.32, 'rgba(255,255,255,0.28)');
    g.addColorStop(0.42, 'rgba(255,255,255,0.04)');
    g.addColorStop(0.68, 'rgba(255,255,255,0.20)');
    g.addColorStop(1.0, 'rgba(255,255,255,0.06)');
    cm.fillStyle = g; cm.fillRect(0, 0, w, h);
    paintSpeckles(cr, rng, w, h, 180, 'rgba(130,130,130,0.3)', 'rgba(80,80,80,0.2)', 1, 3);
  }, [1, 1], true);
  return buildPbrMat(key, maps, {
    transparent: true,
    opacity,
    roughness: 1.0,
    metalness: 0.15,
    bumpScale: 0.006,
    side: opts.side ?? THREE.FrontSide,
    userData: { isGlass: true, allowEmissiveSolid: true },
  });
}

export function makeFoliageMat(hex = '#2e6f40', opts = {}) {
  const key = `leaf:${hex}`;
  const maps = makeTriplet(key, 256, 256, (cm, cb, cr, w, h, rng) => {
    const { r, g, b } = hexToRgb(hex);
    cm.fillStyle = hex; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#787878'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#d4d4d4'; cr.fillRect(0, 0, w, h); // ~0.83

    // Soft organic variegation
    for (let i = 0; i < 40; i++) {
      const d = (rng() - 0.45) * 26;
      cm.fillStyle = rgbStr(r + d, g + d * 1.1, b + d * 0.6, 0.25);
      cm.beginPath(); cm.arc(rng() * w, rng() * h, 14 + rng() * 34, 0, Math.PI * 2); cm.fill();
    }
    // Central midrib + diagonal leaf veins
    cm.strokeStyle = 'rgba(205,245,190,0.35)'; cm.lineWidth = 4;
    cm.beginPath(); cm.moveTo(w / 2, h); cm.lineTo(w / 2, 0); cm.stroke();
    cb.strokeStyle = '#d0d0d0'; cb.lineWidth = 5;
    cb.beginPath(); cb.moveTo(w / 2, h); cb.lineTo(w / 2, 0); cb.stroke();
    for (let y = 24; y < h; y += 26) {
      cm.strokeStyle = 'rgba(200,240,185,0.22)'; cm.lineWidth = 2;
      cm.beginPath(); cm.moveTo(w / 2, y); cm.lineTo(w * 0.08, y - 34); cm.stroke();
      cm.beginPath(); cm.moveTo(w / 2, y); cm.lineTo(w * 0.92, y - 34); cm.stroke();
      cb.strokeStyle = '#b4b4b4'; cb.lineWidth = 2.5;
      cb.beginPath(); cb.moveTo(w / 2, y); cb.lineTo(w * 0.08, y - 34); cb.stroke();
      cb.beginPath(); cb.moveTo(w / 2, y); cb.lineTo(w * 0.92, y - 34); cb.stroke();
    }
  }, [1, 1], true);
  return buildPbrMat(key, maps, { bumpScale: 0.03, side: opts.side ?? THREE.DoubleSide, ...opts });
}

export function makeTerracottaMat(hex = '#a45534', opts = {}) {
  const key = `terra:${hex}`;
  const maps = makeTriplet(key, 256, 256, (cm, cb, cr, w, h, rng) => {
    const { r, g, b } = hexToRgb(hex);
    cm.fillStyle = hex; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#808080'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#e0e0e0'; cr.fillRect(0, 0, w, h); // ~0.88 clay
    // Horizontal lathe turning ribs + chalky mineral deposits
    for (let y = 0; y < h; y += 10) {
      const s = Math.sin(y * 0.25) * 14;
      cm.fillStyle = rgbStr(r + s, g + s * 0.8, b + s * 0.6, 0.35);
      cm.fillRect(0, y, w, 5);
      cb.fillStyle = rgbStr(128 + s * 2, 128 + s * 2, 128 + s * 2);
      cb.fillRect(0, y, w, 5);
    }
    paintSpeckles(cm, rng, w, h, 900, 'rgba(240,225,205,0.12)', 'rgba(60,25,12,0.14)', 1, 4);
  }, [1, 1], false);
  return buildPbrMat(key, maps, { bumpScale: 0.03, ...opts });
}

export function makeSoilMat(opts = {}) {
  const key = 'soil_mulch';
  const maps = makeTriplet(key, 256, 256, (cm, cb, cr, w, h, rng) => {
    cm.fillStyle = '#3b281c'; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#606060'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#ececec'; cr.fillRect(0, 0, w, h);
    for (let i = 0; i < 650; i++) {
      const x = rng() * w; const y = rng() * h; const r = 2 + rng() * 6;
      const tone = i % 9 === 0 ? '#7c756c' : (i % 3 === 0 ? '#543b2a' : '#261810');
      cm.fillStyle = tone; cm.beginPath(); cm.arc(x, y, r, 0, Math.PI * 2); cm.fill();
      cb.fillStyle = i % 9 === 0 ? '#d8d8d8' : '#969696';
      cb.beginPath(); cb.arc(x, y, r, 0, Math.PI * 2); cb.fill();
    }
  }, [1, 1], false);
  return buildPbrMat(key, maps, { bumpScale: 0.05, ...opts });
}

export function makeCeramicMat(hex = '#f1f5f9', opts = {}) {
  const key = `cer:${hex}`;
  const maps = makeTriplet(key, 256, 256, (cm, cb, cr, w, h, rng) => {
    cm.fillStyle = hex; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#828282'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = rgbStr(opts.roughnessVal ?? 145, opts.roughnessVal ?? 145, opts.roughnessVal ?? 145);
    cr.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      cm.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)';
      cm.beginPath(); cm.arc(rng() * w, rng() * h, 14 + rng() * 34, 0, Math.PI * 2); cm.fill();
    }
    paintSpeckles(cm, rng, w, h, 300, 'rgba(255,255,255,0.08)', 'rgba(0,0,0,0.05)', 1, 2);
  }, [1, 1], false);
  return buildPbrMat(key, maps, { bumpScale: 0.008, ...opts });
}

export function makeLeatherMat(hex = '#2b211a', opts = {}) {
  const key = `leath:${hex}`;
  const maps = makeTriplet(key, 256, 256, (cm, cb, cr, w, h, rng) => {
    const { r, g, b } = hexToRgb(hex);
    cm.fillStyle = hex; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#808080'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#cfcfcf'; cr.fillRect(0, 0, w, h); // ~0.81
    for (let i = 0; i < 420; i++) {
      const x = rng() * w; const y = rng() * h; const rad = 3 + rng() * 6;
      cm.fillStyle = rgbStr(r + (rng() - 0.5) * 18, g + (rng() - 0.5) * 14, b + (rng() - 0.5) * 12, 0.35);
      cm.beginPath(); cm.arc(x, y, rad, 0, Math.PI * 2); cm.fill();
      cb.fillStyle = rng() > 0.5 ? '#9c9c9c' : '#646464';
      cb.beginPath(); cb.arc(x, y, rad, 0, Math.PI * 2); cb.fill();
    }
  }, opts.repeat ?? [2, 2], false);
  return buildPbrMat(key, maps, { bumpScale: 0.018, ...opts });
}

export function makePaperMat(hex = '#f4efe6', opts = {}) {
  const key = `paper:${hex}`;
  const maps = makeTriplet(key, 256, 256, (cm, cb, cr, w, h, rng) => {
    cm.fillStyle = hex; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#808080'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#ededed'; cr.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      cm.strokeStyle = rng() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(110,90,70,0.08)';
      cm.lineWidth = 1;
      const x = rng() * w; const y = rng() * h;
      cm.beginPath(); cm.moveTo(x, y); cm.lineTo(x + (rng() - 0.5) * 18, y + (rng() - 0.5) * 18); cm.stroke();
    }
    paintSpeckles(cm, rng, w, h, 450, 'rgba(255,255,255,0.06)', 'rgba(80,65,45,0.06)', 1, 2);
  }, [1, 1], false);
  return buildPbrMat(key, maps, { bumpScale: 0.012, side: opts.side ?? THREE.FrontSide, ...opts });
}

export function makeGroundGrassMat(opts = {}) {
  const repeat = opts.repeat ?? [14, 14];
  const key = 'ground_grass';
  const maps = makeTriplet(key, 512, 512, (cm, cb, cr, w, h, rng) => {
    cm.fillStyle = '#293e2a'; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#707070'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#ececec'; cr.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      cm.fillStyle = i % 3 === 0 ? 'rgba(54,48,36,0.3)' : 'rgba(46,78,44,0.3)';
      cm.beginPath(); cm.arc(rng() * w, rng() * h, 14 + rng() * 38, 0, Math.PI * 2); cm.fill();
    }
    // Grass blades + fallen dry leaves
    for (let i = 0; i < 1800; i++) {
      const x = rng() * w; const y = rng() * h;
      cm.strokeStyle = i % 12 === 0 ? '#6e5838' : (i % 2 === 0 ? '#375c35' : '#1e321f');
      cm.lineWidth = 2;
      cm.beginPath(); cm.moveTo(x, y); cm.lineTo(x + (rng() - 0.5) * 6, y - 5 - rng() * 8); cm.stroke();
      cb.fillStyle = i % 2 === 0 ? '#9c9c9c' : '#505050';
      cb.fillRect(x, y, 2, 4);
    }
  }, repeat, false);
  return buildPbrMat(key, maps, { bumpScale: 0.04, ...opts });
}

export function makeFacadeWindowWallMat(hex = '#263042', opts = {}) {
  const seed = opts.seed ?? 1;
  const cols = opts.cols ?? 6;
  const rows = opts.rows ?? 16;
  const key = `facade:${hex}:${seed}:${cols}x${rows}`;
  const maps = makeTriplet(key, 512, 1024, (cm, cb, cr, w, h, rng) => {
    const { r, g, b } = hexToRgb(hex);
    cm.fillStyle = hex; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#a0a0a0'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#c8c8c8'; cr.fillRect(0, 0, w, h);

    // Precast mullion concrete seams
    paintSpeckles(cm, rng, w, h, 1800, 'rgba(255,255,255,0.04)', 'rgba(0,0,0,0.08)', 1, 3);
    const cw = w / cols; const rh = h / rows;
    for (let row = 0; row < rows; row++) {
      // Floor band ledge
      cm.fillStyle = rgbStr(r + 16, g + 16, b + 18);
      cm.fillRect(0, row * rh, w, 6);
      cb.fillStyle = '#d4d4d4';
      cb.fillRect(0, row * rh, w, 6);
      for (let col = 0; col < cols; col++) {
        const wx = col * cw + cw * 0.16;
        const wy = row * rh + rh * 0.22;
        const ww = cw * 0.68;
        const wh = rh * 0.58;
        // Recessed window bay
        cb.fillStyle = '#282828'; cb.fillRect(wx, wy, ww, wh);
        cr.fillStyle = '#505050'; cr.fillRect(wx, wy, ww, wh);
        const lit = rng() < (opts.litRatio ?? 0.34);
        if (lit) {
          const cool = rng() < 0.32;
          const wg = cm.createLinearGradient(wx, wy, wx, wy + wh);
          wg.addColorStop(0, cool ? '#a8dcf5' : '#ffdc8a');
          wg.addColorStop(1, cool ? '#5b9ec9' : '#d99a42');
          cm.fillStyle = wg; cm.fillRect(wx, wy, ww, wh);
          // Blind/interior bar silhouette
          cm.fillStyle = 'rgba(18,24,34,0.28)';
          cm.fillRect(wx, wy + wh * 0.62, ww, wh * 0.38);
        } else {
          cm.fillStyle = '#121824'; cm.fillRect(wx, wy, ww, wh);
        }
        // Mullion cross
        cm.fillStyle = '#1d2430';
        cm.fillRect(wx + ww / 2 - 2, wy, 4, wh);
        cm.fillRect(wx, wy + wh * 0.45, ww, 3);
      }
    }
  }, [1, 1], false);

  // Subtle emissive map matching lit windows so skyscrapers glow in dark night!
  const emKey = `facade_em:${key}`;
  const emTex = cachedTex(emKey, () => {
    const { canvas, ctx } = createCanvas(512, 1024);
    const rng = mulberry32(strSeed(key));
    // Match exact rng sequence skips: skip 1800*3? Instead draw directly from base map canvas!
    ctx.drawImage(maps.map.image, 0, 0);
    // Keep only bright pixels (lit windows) as emissive
    const img = ctx.getImageData(0, 0, 512, 1024);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
      if (lum < 115) {
        d[i] = 0; d[i + 1] = 0; d[i + 2] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    void rng;
    return finalizeTex(canvas, { isColor: true, clamp: false });
  });

  const mat = new THREE.MeshStandardMaterial({
    map: maps.map,
    bumpMap: maps.bumpMap,
    bumpScale: 0.04,
    roughnessMap: maps.roughnessMap,
    roughness: 1.0,
    metalness: 0.18,
    emissive: 0xffffff,
    emissiveMap: emTex,
    emissiveIntensity: opts.emissiveIntensity ?? 0.65,
  });
  return mat;
}

/**
 * ONLY for tiny genuine emissive bulbs, LEDs, filaments (max dim <= 0.18 units).
 */
export function makeEmissiveSolidMat(hex = 0xffdd88, intensity = 1.6, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color: hex,
    emissive: hex,
    emissiveIntensity: intensity,
    roughness: opts.roughness ?? 0.35,
    metalness: 0.0,
    ...(opts.transparent ? { transparent: true, opacity: opts.opacity ?? 0.9 } : {}),
    ...(opts.side !== undefined ? { side: opts.side } : {}),
  });
  mat.userData.allowEmissiveSolid = true;
  return mat;
}

function getDecalGrainMaps(kind = 'paper') {
  return cachedTex(`decal_grain:${kind}`, () => {
    const cB = createCanvas(256, 256);
    const cR = createCanvas(256, 256);
    const rng = mulberry32(strSeed(`decal_grain:${kind}`));
    if (kind === 'screen') {
      cB.ctx.fillStyle = '#808080';
      cB.ctx.fillRect(0, 0, 256, 256);
      cR.ctx.fillStyle = '#e8e8e8';
      cR.ctx.fillRect(0, 0, 256, 256);
      // Subtle LCD pixel row sheen
      for (let y = 0; y < 256; y += 2) {
        cR.ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(180,180,180,0.08)';
        cR.ctx.fillRect(0, y, 256, 1);
      }
      paintSpeckles(cB.ctx, rng, 256, 256, 220, 'rgba(145,145,145,0.2)', 'rgba(115,115,115,0.2)', 1, 2);
    } else if (kind === 'coir' || kind === 'fabric') {
      cB.ctx.fillStyle = '#7c7c7c';
      cB.ctx.fillRect(0, 0, 256, 256);
      cR.ctx.fillStyle = '#ebebeb';
      cR.ctx.fillRect(0, 0, 256, 256);
      paintSpeckles(cB.ctx, rng, 256, 256, 2400, 'rgba(215,215,215,0.45)', 'rgba(45,45,45,0.45)', 1, 3);
      paintSpeckles(cR.ctx, rng, 256, 256, 900, 'rgba(255,255,255,0.25)', 'rgba(195,195,195,0.25)', 1, 3);
    } else {
      // Matte paper / printed vinyl / painted board micro-tooth
      cB.ctx.fillStyle = '#808080';
      cB.ctx.fillRect(0, 0, 256, 256);
      cR.ctx.fillStyle = '#e2e2e2';
      cR.ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 180; i++) {
        cB.ctx.strokeStyle = i % 2 === 0 ? 'rgba(165,165,165,0.22)' : 'rgba(95,95,95,0.22)';
        cB.ctx.lineWidth = 1;
        const x = rng() * 256;
        const y = rng() * 256;
        cB.ctx.beginPath();
        cB.ctx.moveTo(x, y);
        cB.ctx.lineTo(x + (rng() - 0.5) * 16, y + (rng() - 0.5) * 16);
        cB.ctx.stroke();
      }
      paintSpeckles(cB.ctx, rng, 256, 256, 1200, 'rgba(190,190,190,0.22)', 'rgba(70,70,70,0.22)', 1, 2);
      paintSpeckles(cR.ctx, rng, 256, 256, 800, 'rgba(252,252,252,0.22)', 'rgba(198,198,198,0.22)', 1, 3);
    }
    return {
      bumpMap: finalizeTex(cB.canvas, { isColor: false, repeat: [1, 1], clamp: false }),
      roughnessMap: finalizeTex(cR.canvas, { isColor: false, repeat: [1, 1], clamp: false }),
    };
  });
}

export function makeDecalMat(tex, opts = {}) {
  const isOpaque = !opts.transparent;
  const rVal = opts.roughness ?? 0.85;
  const grainKind = opts.grain ?? (opts.glow && rVal < 0.5 ? 'screen' : rVal >= 0.92 ? 'fabric' : 'paper');
  const autoGrain = isOpaque && opts.noGrain !== true && !opts.bumpMap && !opts.roughnessMap
    ? getDecalGrainMaps(grainKind)
    : null;
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: rVal,
    metalness: opts.metalness ?? 0.0,
    ...(opts.bumpMap ? { bumpMap: opts.bumpMap, bumpScale: opts.bumpScale ?? 0.01 } : autoGrain ? { bumpMap: autoGrain.bumpMap, bumpScale: opts.bumpScale ?? (grainKind === 'screen' ? 0.002 : grainKind === 'fabric' ? 0.022 : 0.009) } : {}),
    ...(opts.roughnessMap ? { roughnessMap: opts.roughnessMap } : autoGrain ? { roughnessMap: autoGrain.roughnessMap } : {}),
    ...(opts.transparent ? { transparent: true, opacity: opts.opacity ?? 1.0 } : {}),
    ...(opts.side !== undefined ? { side: opts.side } : {}),
    ...(opts.emissiveMap !== false && opts.glow
      ? { emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: opts.glow }
      : {}),
  });
  if (opts.userData) Object.assign(mat.userData, opts.userData);
  return mat;
}

export function makeLampshadeMat(hex = '#f5e1b8', glow = 0.55) {
  const key = `shade:${hex}`;
  const maps = makeTriplet(key, 256, 128, (cm, cb, cr, w, h) => {
    const gr = cm.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, tint(hex, 0.82));
    gr.addColorStop(0.5, tint(hex, 1.05));
    gr.addColorStop(1, tint(hex, 0.78));
    cm.fillStyle = gr; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#808080'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#ececec'; cr.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      const p = cm.createLinearGradient(x, 0, x + 16, 0);
      p.addColorStop(0, 'rgba(90,55,20,0.22)');
      p.addColorStop(0.5, 'rgba(255,248,225,0.22)');
      p.addColorStop(1, 'rgba(90,55,20,0.22)');
      cm.fillStyle = p; cm.fillRect(x, 0, 16, h);
      cb.fillStyle = '#b4b4b4'; cb.fillRect(x + 6, 0, 4, h);
      cb.fillStyle = '#505050'; cb.fillRect(x, 0, 2, h);
    }
    // Trim piping bands
    cm.fillStyle = '#6c492c';
    cm.fillRect(0, 0, w, 6);
    cm.fillRect(0, h - 6, w, 6);
  }, [1, 1], false);
  return buildPbrMat(key, maps, {
    side: THREE.DoubleSide,
    bumpScale: 0.025,
    emissive: 0xffd288,
    emissiveIntensity: glow,
  });
}

// =========================================================================
// 2. DECALS, SCREENS, SIGNAGE, ARTWORK & SKY DOME
// =========================================================================

export function makeClockFaceTex(variant = 'home') {
  return cachedTex(`clock:${variant}`, () => {
    const { canvas, ctx } = createCanvas(512, 512);
    const cx = 256; const cy = 256; const r = 240;
    const bg = variant === 'office' ? '#f4f7fb' : '#fbf6eb';
    const rg = ctx.createRadialGradient(cx, cy - 30, 30, cx, cy, r);
    rg.addColorStop(0, bg);
    rg.addColorStop(1, variant === 'office' ? '#d8e0ea' : '#e6dac2');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 10; ctx.stroke();

    // Inner track ring
    ctx.strokeStyle = 'rgba(30,41,59,0.22)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 198, 0, Math.PI * 2); ctx.stroke();

    // 60 tick marks
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const major = i % 5 === 0;
      const r0 = major ? 190 : 206;
      const r1 = 222;
      ctx.strokeStyle = major ? '#0f172a' : '#475569';
      ctx.lineWidth = major ? 8 : 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }
    // 12 numerals
    ctx.fillStyle = '#0f172a';
    ctx.font = variant === 'office' ? '800 42px sans-serif' : '700 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let n = 1; n <= 12; n++) {
      const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(n), cx + Math.cos(a) * 155, cy + Math.sin(a) * 155 + 2);
    }
    // Brand mark
    ctx.fillStyle = '#64748b';
    ctx.font = '600 18px sans-serif';
    ctx.fillText(variant === 'office' ? 'QUARTZ' : 'MANILA', cx, cy - 66);
    // Subtle glass highlight crescent
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.ellipse(cx - 48, cy - 88, 120, 48, -0.45, 0, Math.PI * 2); ctx.fill();
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

export function makeFramedArtTex(variant = 'family_sala') {
  return cachedTex(`art:${variant}`, () => {
    const { canvas, ctx } = createCanvas(512, 384);
    // Cream mat board border
    ctx.fillStyle = '#f3ece0';
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = '#c8beae'; ctx.lineWidth = 4;
    ctx.strokeRect(30, 26, 452, 332);
    ctx.save();
    ctx.beginPath(); ctx.rect(34, 30, 444, 324); ctx.clip();

    if (variant === 'diploma') {
      ctx.fillStyle = '#fcfaf2'; ctx.fillRect(34, 30, 444, 324);
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 6; ctx.strokeRect(48, 44, 416, 296);
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2; ctx.strokeRect(58, 54, 396, 276);
      ctx.fillStyle = '#1e293b'; ctx.textAlign = 'center';
      ctx.font = '700 22px Georgia, serif'; ctx.fillText('REPUBLIC OF THE PHILIPPINES', 256, 98);
      ctx.font = '700 32px Georgia, serif'; ctx.fillStyle = '#7c2d12'; ctx.fillText('DIPLOMA', 256, 144);
      ctx.fillStyle = '#475569'; ctx.font = 'italic 18px Georgia, serif';
      ctx.fillText('This certifies satisfactory completion', 256, 184);
      ctx.fillStyle = '#0f172a'; ctx.font = '700 26px Georgia, serif';
      ctx.fillText('JUAN DELA CRUZ', 256, 224);
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(118, 286); ctx.lineTo(226, 286); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(286, 286); ctx.lineTo(394, 286); ctx.stroke();
      // Gold seal
      ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.arc(256, 282, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(256, 282, 18, 0, Math.PI * 2); ctx.fill();
    } else if (variant === 'landscape_ph') {
      // Painterly rice terraces / Mayon sunset
      const sky = ctx.createLinearGradient(0, 30, 0, 220);
      sky.addColorStop(0, '#365884'); sky.addColorStop(0.55, '#c97b63'); sky.addColorStop(1, '#f4c078');
      ctx.fillStyle = sky; ctx.fillRect(34, 30, 444, 210);
      ctx.fillStyle = '#fff0c4'; ctx.beginPath(); ctx.arc(360, 128, 36, 0, Math.PI * 2); ctx.fill();
      // Volcano cone silhouette
      ctx.fillStyle = '#4a4e69';
      ctx.beginPath(); ctx.moveTo(60, 232); ctx.quadraticCurveTo(180, 198, 215, 86); ctx.quadraticCurveTo(250, 198, 385, 232); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f8e4c4';
      ctx.beginPath(); ctx.moveTo(192, 128); ctx.quadraticCurveTo(215, 86, 238, 128); ctx.lineTo(222, 146); ctx.lineTo(205, 138); ctx.closePath(); ctx.fill();
      // Layered lush green rice terraces
      ['#2d6a4f', '#40916c', '#52b788', '#74c69d'].forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(34, 218 + i * 32);
        ctx.quadraticCurveTo(180, 196 + i * 36, 310, 228 + i * 28);
        ctx.quadraticCurveTo(410, 245 + i * 24, 478, 220 + i * 30);
        ctx.lineTo(478, 354); ctx.lineTo(34, 354); ctx.closePath(); ctx.fill();
      });
      // Soft painterly cloud strokes
      ctx.fillStyle = 'rgba(255,235,205,0.45)';
      ctx.beginPath(); ctx.ellipse(135, 92, 68, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(320, 74, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      // Rich warm painted Filipino family portrait at golden-hour beach/park
      const sky = ctx.createLinearGradient(0, 30, 0, 240);
      sky.addColorStop(0, '#5a8ab0'); sky.addColorStop(0.65, '#f2cc9b'); sky.addColorStop(1, '#f7e4c6');
      ctx.fillStyle = sky; ctx.fillRect(34, 30, 444, 215);
      // Distant palm hills & sea band
      ctx.fillStyle = '#3b7388'; ctx.fillRect(34, 198, 444, 46);
      ctx.fillStyle = '#5c8a5e';
      ctx.beginPath(); ctx.moveTo(34, 240); ctx.quadraticCurveTo(256, 206, 478, 242); ctx.lineTo(478, 354); ctx.lineTo(34, 354); ctx.closePath(); ctx.fill();
      // Stylized painted palm tree at left
      ctx.strokeStyle = '#593c28'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(78, 275); ctx.quadraticCurveTo(96, 175, 118, 92); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = -2.7 + i * 0.75;
        ctx.strokeStyle = '#2d6a4f'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(118, 92); ctx.quadraticCurveTo(118 + Math.cos(a) * 42, 92 + Math.sin(a) * 28, 118 + Math.cos(a) * 68, 92 + Math.sin(a) * 48 + 18); ctx.stroke();
      }
      // Three warmly shaded family portraits (shoulders, necks, hair, warm smiling faces)
      const people = [
        { x: 196, y: 208, h: 120, skin: '#cf9b76', hair: '#231f20', shirt: '#334e68', hairLong: false },
        { x: 312, y: 214, h: 112, skin: '#e4b796', hair: '#2d1c16', shirt: '#b56576', hairLong: true },
        { x: 256, y: 244, h: 86, skin: '#e0b08d', hair: '#1e1f26', shirt: '#457b9d', hairLong: false, kid: true },
      ];
      people.forEach((p) => {
        // Shoulders/torso
        ctx.fillStyle = p.shirt;
        ctx.beginPath(); ctx.ellipse(p.x, p.y + p.h * 0.85, p.kid ? 40 : 54, p.h * 0.56, 0, Math.PI, 0, false); ctx.lineTo(p.x + 54, 360); ctx.lineTo(p.x - 54, 360); ctx.closePath(); ctx.fill();
        // Collar
        ctx.fillStyle = '#f8f5ef';
        ctx.beginPath(); ctx.moveTo(p.x - 16, p.y + 32); ctx.lineTo(p.x, p.y + 52); ctx.lineTo(p.x + 16, p.y + 32); ctx.closePath(); ctx.fill();
        // Back hair
        ctx.fillStyle = p.hair;
        if (p.hairLong) {
          ctx.beginPath(); ctx.ellipse(p.x, p.y + 18, 36, 48, 0, 0, Math.PI * 2); ctx.fill();
        }
        // Neck & head
        ctx.fillStyle = p.skin;
        ctx.fillRect(p.x - 9, p.y + 14, 18, 22);
        const hr = p.kid ? 24 : 28;
        ctx.beginPath(); ctx.ellipse(p.x, p.y - 4, hr, hr * 1.12, 0, 0, Math.PI * 2); ctx.fill();
        // Front hair cap
        ctx.fillStyle = p.hair;
        ctx.beginPath(); ctx.arc(p.x, p.y - 14, hr * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
        // Warm minimal eyes + gentle smiles
        ctx.fillStyle = '#241c1a';
        ctx.beginPath(); ctx.arc(p.x - 9, p.y - 4, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(p.x + 9, p.y - 4, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#6d3a2c'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(p.x, p.y + 6, 8, 0.2, Math.PI - 0.2); ctx.stroke();
      });
      // Soft photographic vignette + diagonal glass sheen
      const vg = ctx.createRadialGradient(256, 192, 90, 256, 192, 280);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,26,18,0.34)');
      ctx.fillStyle = vg; ctx.fillRect(34, 30, 444, 324);
    }
    ctx.restore();
    // Subtle glass glare
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.moveTo(90, 30); ctx.lineTo(185, 30); ctx.lineTo(95, 354); ctx.lineTo(34, 354); ctx.closePath(); ctx.fill();
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

export function makeSignTex(title, subtitle = '', optsOrBg = {}, fgArg, borderArg) {
  let opts = {};
  if (typeof optsOrBg === 'string') {
    opts = { bg: optsOrBg, fg: fgArg, border: borderArg };
  } else {
    opts = optsOrBg ?? {};
  }
  const bg = opts.bg ?? '#14532d';
  const fg = opts.fg ?? '#fde047';
  const border = opts.border ?? '#facc15';
  const w = opts.w ?? 768;
  const h = opts.h ?? 224;
  const key = `sign:${title}:${subtitle}:${bg}:${fg}:${border}:${w}x${h}`;
  return cachedTex(key, () => {
    const { canvas, ctx } = createCanvas(w, h);
    const rg = ctx.createLinearGradient(0, 0, 0, h);
    rg.addColorStop(0, tint(bg, 1.12));
    rg.addColorStop(0.5, bg);
    rg.addColorStop(1, tint(bg, 0.82));
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);

    // Subtle lightbox inner halo
    const hg = ctx.createRadialGradient(w / 2, h / 2, h * 0.1, w / 2, h / 2, w * 0.55);
    hg.addColorStop(0, 'rgba(255,255,255,0.14)');
    hg.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = hg; ctx.fillRect(0, 0, w, h);

    // Double border with corner rivets
    ctx.strokeStyle = border; ctx.lineWidth = 12;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    // Fit title cleanly with generous margins so ZERO cropping!
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let fontSize = Math.round(h * 0.42);
    ctx.font = `900 ${fontSize}px sans-serif`;
    while (ctx.measureText(title).width > w - 96 && fontSize > 22) {
      fontSize -= 4;
      ctx.font = `900 ${fontSize}px sans-serif`;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillText(title, w / 2 + 3, (subtitle ? h * 0.44 : h * 0.52) + 4);
    ctx.fillStyle = fg;
    ctx.fillText(title, w / 2, subtitle ? h * 0.44 : h * 0.52);

    if (subtitle) {
      let subSize = Math.round(h * 0.155);
      ctx.font = `700 ${subSize}px sans-serif`;
      while (ctx.measureText(subtitle).width > w - 104 && subSize > 14) {
        subSize -= 2;
        ctx.font = `700 ${subSize}px sans-serif`;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillText(subtitle, w / 2, h * 0.78);
    }
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

export function makePaperPrintTex(variant = 'notebook_ruled') {
  return cachedTex(`print:${variant}`, () => {
    const isWide = ['kpi_board', 'cash_1000', 'house_number', 'fire_exit', 'book_spine'].includes(variant);
    const w = isWide ? 512 : 384;
    const h = variant === 'cash_1000' ? 224 : (variant === 'house_number' ? 224 : (variant === 'book_spine' ? 128 : (isWide ? 320 : 512)));
    const { canvas, ctx } = createCanvas(w, h);
    const rng = mulberry32(strSeed(`print:${variant}`));

    if (variant === 'notebook_ruled' || variant === 'notebook_yellow') {
      const bg = variant === 'notebook_yellow' ? '#fef5b8' : '#faf8f2';
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      // Spiral binding holes on left + red margin line
      ctx.fillStyle = '#cbd5e1';
      for (let y = 26; y < h - 20; y += 28) {
        ctx.beginPath(); ctx.arc(18, y, 7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(220,38,38,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(64, h); ctx.stroke();
      // Ruled blue lines + handwritten strokes
      for (let y = 52; y < h - 20; y += 26) {
        ctx.strokeStyle = 'rgba(59,130,246,0.32)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(32, y); ctx.lineTo(w - 18, y); ctx.stroke();
        if (y < h - 90 && rng() > 0.14) {
          ctx.strokeStyle = 'rgba(28,38,68,0.72)'; ctx.lineWidth = 2.0;
          ctx.beginPath();
          let px = 76; const maxLen = w - 60 - rng() * 110;
          ctx.moveTo(px, y - 7);
          while (px < maxLen) {
            px += 8 + rng() * 14;
            ctx.lineTo(px, y - 6 + (rng() - 0.5) * 9);
          }
          ctx.stroke();
        }
      }
    } else if (variant === 'tuition_due' || variant === 'tuition_env') {
      ctx.fillStyle = '#fcf8f2'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 8; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#991b1b'; ctx.fillRect(14, 14, w - 28, 72);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '900 34px sans-serif';
      ctx.fillText(variant === 'tuition_env' ? 'TUITION FEE' : 'TUITION DUE', w / 2, 62);
      ctx.fillStyle = '#1e293b'; ctx.font = '700 22px sans-serif';
      ctx.fillText('STATEMENT OF ACCOUNT', w / 2, 128);
      ctx.fillStyle = '#dc2626'; ctx.font = '900 40px sans-serif';
      ctx.fillText('₱ 8,500.00', w / 2, 188);
      ctx.fillStyle = '#475569'; ctx.font = '700 20px sans-serif';
      ctx.fillText('FINAL NOTICE — DUE TODAY', w / 2, 238);
      for (let y = 278; y < 410; y += 28) {
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(46, y, w - 92, 10);
      }
      // Red oval rubber stamp
      ctx.save(); ctx.translate(w * 0.65, 425); ctx.rotate(-0.22);
      ctx.strokeStyle = 'rgba(220,38,38,0.82)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, 0, 74, 30, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(220,38,38,0.85)'; ctx.font = '900 22px sans-serif';
      ctx.fillText('OVERDUE', 0, 8);
      ctx.restore();
    } else if (variant === 'gold_rates') {
      ctx.fillStyle = '#14532d'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#fde047'; ctx.textAlign = 'center'; ctx.font = '900 34px sans-serif';
      ctx.fillText('GOLD RATES', w / 2, 62);
      ctx.fillStyle = '#ffffff'; ctx.font = '700 20px sans-serif';
      ctx.fillText('PER GRAM • TODAY', w / 2, 98);
      const rows = [['24K', '₱ 4,650'], ['22K', '₱ 4,210'], ['18K', '₱ 3,480'], ['14K', '₱ 2,720'], ['10K', '₱ 1,940']];
      rows.forEach(([k, v], i) => {
        const y = 152 + i * 62;
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.16)';
        ctx.fillRect(32, y - 28, w - 64, 48);
        ctx.fillStyle = '#fde047'; ctx.textAlign = 'left'; ctx.font = '800 28px sans-serif';
        ctx.fillText(k, 52, y + 6);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText(v, w - 52, y + 6);
      });
    } else if (variant === 'no_id') {
      ctx.fillStyle = '#fef2f2'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 10; ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.fillStyle = '#b91c1c'; ctx.textAlign = 'center'; ctx.font = '900 54px sans-serif';
      ctx.fillText('NO ID', w / 2, 130);
      ctx.font = '900 40px sans-serif'; ctx.fillText('NO', w / 2, 200);
      ctx.font = '900 34px sans-serif'; ctx.fillText('TRANSACTION', w / 2, 255);
      ctx.fillStyle = '#1e293b'; ctx.font = '700 22px sans-serif';
      ctx.fillText('CCTV IN OPERATION', w / 2, 360);
      ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(w / 2, 425, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(w / 2 - 18, 418, 36, 14);
    } else if (variant === 'bsp_license') {
      ctx.fillStyle = '#f8f5ec'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 8; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#1e3a8a'; ctx.textAlign = 'center'; ctx.font = '800 26px sans-serif';
      ctx.fillText('BANGKO SENTRAL', w / 2, 74);
      ctx.font = '700 20px sans-serif'; ctx.fillText('REGISTERED PAWNSHOP', w / 2, 110);
      ctx.fillStyle = '#eab308'; ctx.beginPath(); ctx.arc(w / 2, 195, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e3a8a'; ctx.font = '900 22px sans-serif'; ctx.fillText('BSP', w / 2, 202);
      for (let y = 278; y < 440; y += 26) { ctx.fillStyle = '#94a3b8'; ctx.fillRect(48, y, w - 96, 10); }
    } else if (variant === 'kpi_board') {
      ctx.fillStyle = '#f1f5f9'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = '#0f172a'; ctx.font = '800 28px sans-serif'; ctx.fillText('Q4 BPO KPI TARGET', 28, 48);
      // Mini bar chart
      const vals = [0.45, 0.72, 0.61, 0.88, 0.79, 0.94];
      vals.forEach((v, i) => {
        const bh = v * 165;
        ctx.fillStyle = i >= 4 ? '#16a34a' : '#2563eb';
        ctx.fillRect(40 + i * 52, 260 - bh, 36, bh);
      });
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(30, 128); ctx.lineTo(360, 128); ctx.stroke(); ctx.setLineDash([]);
      // Notes on right
      ctx.fillStyle = '#334155'; ctx.font = '700 18px sans-serif';
      ctx.fillText('SLA: 96%', 382, 100); ctx.fillText('CSAT: 4.8', 382, 138); ctx.fillText('OT: YES', 382, 176);
      ctx.fillStyle = '#fef08a'; ctx.fillRect(382, 204, 96, 68);
    } else if (variant === 'calendar') {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, w, 130);
      ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center'; ctx.font = '900 48px sans-serif';
      ctx.fillText('DECEMBER', w / 2, 72);
      ctx.fillStyle = '#fff'; ctx.font = '700 24px sans-serif'; ctx.fillText('2026', w / 2, 108);
      const cols = 7; const cw = (w - 32) / cols;
      for (let d = 1; d <= 31; d++) {
        const col = (d - 1) % 7; const row = Math.floor((d - 1) / 7);
        const cx = 16 + col * cw + cw / 2; const cy = 190 + row * 60;
        if (d === 15 || d === 30) {
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(cx, cy - 6, 22, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = col === 0 ? '#dc2626' : '#1e293b';
        ctx.font = '700 24px sans-serif'; ctx.fillText(String(d), cx, cy);
      }
    } else if (variant === 'fire_exit') {
      ctx.fillStyle = '#15803d'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = '900 96px sans-serif';
      ctx.fillText('EXIT →', w / 2, h * 0.54);
    } else if (variant === 'sticky_note') {
      ctx.fillStyle = '#fef08a'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(0, 0, w, 46);
      ctx.strokeStyle = '#1e3a5f'; ctx.lineWidth = 6;
      for (let y = 110; y < 380; y += 52) {
        ctx.beginPath(); ctx.moveTo(42, y); ctx.lineTo(w - 60 - rng() * 90, y + (rng() - 0.5) * 14); ctx.stroke();
      }
    } else if (variant === 'cash_1000') {
      const cg = ctx.createLinearGradient(0, 0, w, h);
      cg.addColorStop(0, '#1e40af'); cg.addColorStop(0.5, '#3b82f6'); cg.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = cg; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#dbeafe'; ctx.lineWidth = 8; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = 'rgba(219,234,254,0.22)'; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, 72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#eff6ff'; ctx.font = '900 72px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('₱1000', 34, 96);
      ctx.textAlign = 'right'; ctx.font = '700 24px sans-serif'; ctx.fillText('REPUBLIKA NG PILIPINAS', w - 30, 56);
      ctx.font = '900 44px sans-serif'; ctx.fillText('1000', w - 34, h - 38);
      // Currency paper band
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(w * 0.44, 0, 52, h);
      ctx.fillStyle = '#1e3a8a'; ctx.textAlign = 'center'; ctx.font = '800 16px sans-serif';
      ctx.fillText('PHP', w * 0.44 + 26, h * 0.45); ctx.fillText('10K', w * 0.44 + 26, h * 0.62);
    } else if (variant === 'house_number') {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#fef3c7'; ctx.textAlign = 'center'; ctx.font = '900 108px sans-serif';
      ctx.fillText('42-B', w / 2, h * 0.52);
      ctx.font = '700 26px sans-serif'; ctx.fillStyle = '#fde68a'; ctx.fillText('SAMPAGUITA ST.', w / 2, h * 0.82);
    } else if (variant === 'book_spine') {
      ctx.fillStyle = '#f8f5ee'; ctx.fillRect(0, 0, w, h);
      for (let y = 14; y < h - 10; y += 9) {
        ctx.fillStyle = y % 18 === 0 ? '#d6cfc2' : '#ebe4d6';
        ctx.fillRect(0, y, w, 4);
      }
    } else if (variant === 'outlet') {
      ctx.fillStyle = '#ece8df'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c4bdb0'; ctx.lineWidth = 10; ctx.strokeRect(16, 16, w - 32, h - 32);
      [155, 355].forEach((oy) => {
        ctx.fillStyle = '#d4cdc0'; ctx.beginPath(); ctx.arc(w / 2, oy, 64, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1f2937'; ctx.fillRect(w / 2 - 26, oy - 24, 10, 34); ctx.fillRect(w / 2 + 16, oy - 24, 10, 34);
        ctx.beginPath(); ctx.arc(w / 2, oy + 26, 10, 0, Math.PI * 2); ctx.fill();
      });
    } else if (variant === 'switch') {
      ctx.fillStyle = '#edeae2'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c4bdb0'; ctx.lineWidth = 10; ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.fillStyle = '#dcd6ca'; ctx.fillRect(w / 2 - 42, 160, 84, 180);
      ctx.fillStyle = '#faf8f2'; ctx.fillRect(w / 2 - 34, 170, 68, 86);
    } else if (variant === 'meter_face') {
      ctx.fillStyle = '#e5e7eb'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(w / 2, h / 2, 168, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.fillRect(72, 170, w - 144, 68);
      ctx.fillStyle = '#a3e635'; ctx.textAlign = 'center'; ctx.font = '800 38px monospace'; ctx.fillText('04821', w / 2, 218);
      ctx.fillStyle = '#475569'; ctx.font = '700 26px sans-serif'; ctx.fillText('kWh METER', w / 2, 305);
    } else if (variant === 'pennant') {
      ctx.fillStyle = '#e11d48'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '900 94px sans-serif';
      ctx.fillText('50%', w / 2, 175);
      ctx.fillStyle = '#fde047'; ctx.font = '900 72px sans-serif'; ctx.fillText('OFF', w / 2, 275);
    } else if (variant === 'pennant_payday') {
      ctx.fillStyle = '#b45309'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.font = '900 66px sans-serif';
      ctx.fillText('PAYDAY', w / 2, 185);
      ctx.fillStyle = '#fff'; ctx.font = '900 78px sans-serif'; ctx.fillText('SALE', w / 2, 280);
    } else if (variant === 'pennant_b1t1') {
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '900 72px sans-serif';
      ctx.fillText('BUY 1', w / 2, 175);
      ctx.fillStyle = '#fde047'; ctx.font = '900 64px sans-serif'; ctx.fillText('TAKE 1', w / 2, 275);
    } else if (variant === 'pennant_new') {
      ctx.fillStyle = '#0f766e'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#99f6e4'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.font = '900 84px sans-serif';
      ctx.fillText('NEW', w / 2, 175);
      ctx.fillStyle = '#fff'; ctx.font = '900 54px sans-serif'; ctx.fillText('ARRIVAL', w / 2, 275);
    } else {
      // receipt
      ctx.fillStyle = '#fbfbf8'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1e293b'; ctx.textAlign = 'center'; ctx.font = '800 28px monospace';
      ctx.fillText('RECEIPT', w / 2, 54);
      for (let y = 94; y < h - 40; y += 26) {
        ctx.fillStyle = '#64748b'; ctx.fillRect(36, y, w * 0.5, 8); ctx.fillRect(w - 110, y, 74, 8);
      }
    }
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

export function makePhoneScreenTex(variant = 'chat') {
  return cachedTex(`phone:${variant}`, () => {
    const { canvas, ctx } = createCanvas(256, 512);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 256, 512);
    // Status bar
    ctx.fillStyle = '#e2e8f0'; ctx.font = '700 22px sans-serif';
    ctx.fillText('11:42', 20, 34);
    ctx.fillStyle = '#22c55e'; ctx.fillRect(200, 18, 32, 16);
    // App header
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 52, 256, 62);
    ctx.fillStyle = '#fda4af'; ctx.beginPath(); ctx.arc(40, 83, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '700 24px sans-serif'; ctx.fillText('♡ Mahal', 72, 91);
    // Chat bubbles
    ctx.fillStyle = '#1e293b'; ctx.fillRect(16, 136, 178, 56);
    ctx.fillStyle = '#e2e8f0'; ctx.font = '600 18px sans-serif'; ctx.fillText('Nasaan ka na?', 30, 170);
    ctx.fillStyle = '#2563eb'; ctx.fillRect(62, 212, 178, 56);
    ctx.fillStyle = '#fff'; ctx.fillText('Papunta na...', 80, 246);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(16, 288, 192, 68);
    ctx.fillStyle = '#fda4af'; ctx.fillText('Miss na kita ♥', 32, 328);
    // Keyboard hint bar
    ctx.fillStyle = '#1e293b'; ctx.fillRect(14, 434, 228, 50);
    ctx.fillStyle = '#64748b'; ctx.fillText('Message...', 32, 466);
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

export function makeLaptopScreenTex(variant = 'desktop') {
  return makeCityMonitorTex(variant === 'desktop' ? 'laptop' : variant);
}

export function makeCityMonitorTex(variant = 'sheet') {
  return cachedTex(`mon:${variant}`, () => {
    const { canvas, ctx } = createCanvas(512, 320);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 512, 320);
    // Top window chrome
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, 512, 38);
    ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(24 + i * 24, 19, 6, 0, Math.PI * 2); ctx.fill();
    });

    if (variant === 'laptop') {
      const g = ctx.createLinearGradient(0, 38, 512, 320);
      g.addColorStop(0, '#1e3a8a'); g.addColorStop(0.6, '#2563eb'); g.addColorStop(1, '#38bdf8');
      ctx.fillStyle = g; ctx.fillRect(0, 38, 512, 282);
      // App window
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(68, 72, 376, 186);
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(68, 72, 376, 30);
      ctx.fillStyle = '#fff'; ctx.font = '700 16px sans-serif'; ctx.fillText('Work Portfolio & Resume.docx', 82, 92);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i === 0 ? '#60a5fa' : '#94a3b8';
        ctx.fillRect(92, 122 + i * 24, 210 + ((i * 53) % 120), 12);
      }
      // Taskbar
      ctx.fillStyle = 'rgba(15,23,42,0.85)'; ctx.fillRect(0, 286, 512, 34);
      ['#38bdf8', '#22c55e', '#facc15', '#f472b6'].forEach((c, i) => {
        ctx.fillStyle = c; ctx.fillRect(198 + i * 32, 294, 18, 18);
      });
    } else if (variant === 'pos') {
      ctx.fillStyle = '#18181b'; ctx.fillRect(0, 38, 512, 282);
      ctx.fillStyle = '#27272a'; ctx.fillRect(18, 56, 290, 240);
      for (let r = 0; r < 5; r++) {
        ctx.fillStyle = r % 2 ? '#3f3f46' : '#52525b';
        ctx.fillRect(30, 72 + r * 36, 266, 24);
      }
      ctx.fillStyle = '#16a34a'; ctx.fillRect(326, 210, 168, 84);
      ctx.fillStyle = '#fff'; ctx.font = '900 28px sans-serif'; ctx.fillText('PAID', 378, 262);
      ctx.fillStyle = '#facc15'; ctx.font = '900 32px monospace'; ctx.fillText('₱4,290', 336, 120);
    } else {
      // BPO night-shift spreadsheet + live graphs
      ctx.fillStyle = '#111827'; ctx.fillRect(16, 52, 290, 250);
      for (let r = 0; r < 8; r++) {
        ctx.fillStyle = r % 2 === 0 ? '#1e293b' : '#172133';
        ctx.fillRect(24, 60 + r * 29, 274, 24);
        ctx.fillStyle = r === 2 ? '#facc15' : '#38bdf8';
        ctx.fillRect(32, 66 + r * 29, 70 + ((r * 47) % 120), 12);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(228, 66 + r * 29, 44 + ((r * 19) % 24), 12);
      }
      // Side analytics graph
      ctx.fillStyle = '#1e293b'; ctx.fillRect(322, 52, 174, 148);
      [0.4, 0.72, 0.55, 0.9, 0.68].forEach((v, i) => {
        const bh = v * 110;
        ctx.fillStyle = i === 3 ? '#facc15' : '#38bdf8';
        ctx.fillRect(338 + i * 30, 184 - bh, 18, bh);
      });
      // Chat queue bottom right
      ctx.fillStyle = '#1e293b'; ctx.fillRect(322, 214, 174, 88);
      ctx.fillStyle = '#4ade80'; ctx.fillRect(336, 228, 108, 14);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(336, 250, 140, 10);
      ctx.fillStyle = '#60a5fa'; ctx.fillRect(336, 268, 92, 14);
    }
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

export function makeKeyboardTex(variant = 'desktop') {
  return cachedTex(`kb:${variant}`, () => {
    const { canvas, ctx } = createCanvas(512, 192);
    ctx.fillStyle = variant === 'laptop' ? '#1e2430' : '#181c24';
    ctx.fillRect(0, 0, 512, 192);
    const rows = [14, 14, 13, 12, 9];
    const rh = 30;
    rows.forEach((cols, r) => {
      const y = 16 + r * 33;
      if (r === 4) {
        // Spacebar row
        [10, 58, 108, 160, 326, 376, 426, 466].forEach((x, idx) => {
          const kw = idx === 3 ? 158 : (idx >= 4 ? 38 : 42);
          ctx.fillStyle = '#2d3748'; ctx.fillRect(x, y, kw, rh - 4);
          ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x + 2, y + 2, kw - 4, 3);
        });
      } else {
        const kw = (512 - 24) / cols;
        for (let c = 0; c < cols; c++) {
          const x = 12 + c * kw + 2;
          ctx.fillStyle = (r === 0 && c === 0) ? '#b91c1c' : '#2e3848';
          ctx.fillRect(x, y, kw - 5, rh - 4);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(x + 3, y + 3, kw - 11, 3);
          ctx.fillStyle = 'rgba(226,232,240,0.65)';
          ctx.fillRect(x + 6, y + 10, Math.min(10, kw - 14), 5);
        }
      }
    });
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

export function makeShoppingBagTex(brand = 'STYLE', color = '#f97316') {
  return cachedTex(`bag:${brand}:${color}`, () => {
    const { canvas, ctx } = createCanvas(384, 512);
    const rng = mulberry32(strSeed(`bag:${brand}:${color}`));
    ctx.fillStyle = color; ctx.fillRect(0, 0, 384, 512);
    // Kraft paper fold creases & shading
    const g = ctx.createLinearGradient(0, 0, 384, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.16)');
    g.addColorStop(0.18, 'rgba(255,255,255,0.08)');
    g.addColorStop(0.82, 'rgba(255,255,255,0.05)');
    g.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 384, 512);
    paintSpeckles(ctx, rng, 384, 512, 900, 'rgba(255,255,255,0.05)', 'rgba(0,0,0,0.06)', 1, 3);
    // Top reinforcement fold
    ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(0, 0, 384, 48);
    // Cream ribbon band + brand emblem
    ctx.fillStyle = '#fde047'; ctx.fillRect(0, 212, 384, 92);
    ctx.fillStyle = '#1e293b'; ctx.textAlign = 'center'; ctx.font = '900 48px sans-serif';
    ctx.fillText(brand, 192, 272);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '700 22px sans-serif';
    ctx.fillText('MANILA BOUTIQUE', 192, 344);
    // Bottom fold line
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(0, 468, 384, 44);
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

export function makeShoeBoxTex(brand = 'APEX', color = '#f97316') {
  return cachedTex(`shoebox:${brand}:${color}`, () => {
    const { canvas, ctx } = createCanvas(384, 256);
    ctx.fillStyle = color; ctx.fillRect(0, 0, 384, 256);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 0, 384, 56);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4;
    ctx.strokeRect(18, 72, 348, 166);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = '900 54px sans-serif';
    ctx.fillText(brand, 192, 165);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(28, 192, 92, 34);
    ctx.fillStyle = '#0f172a'; ctx.font = '800 18px sans-serif'; ctx.fillText('SZ 42', 74, 215);
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

export function makeSkyDomeTex(mood = 'night') {
  return cachedTex(`sky:${mood}`, () => {
    const { canvas, ctx } = createCanvas(1024, 512);
    const rng = mulberry32(strSeed(`sky:${mood}`));
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    if (mood === 'night') {
      g.addColorStop(0.0, '#070b18');
      g.addColorStop(0.32, '#0e1930');
      g.addColorStop(0.60, '#182b4c');
      g.addColorStop(0.80, '#2a3d60');
      g.addColorStop(0.92, '#4a4a63'); // subtle Manila urban skyglow horizon
      g.addColorStop(1.0, '#1a2030');
    } else {
      g.addColorStop(0, '#1e3a5f'); g.addColorStop(1, '#93c5fd');
    }
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);

    // Horizon city warmth haze
    const hg = ctx.createRadialGradient(512, 430, 40, 512, 430, 520);
    hg.addColorStop(0, 'rgba(245,168,92,0.20)');
    hg.addColorStop(0.5, 'rgba(92,138,204,0.12)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg; ctx.fillRect(0, 0, 1024, 512);

    // Drifting soft cloud wisps
    for (let i = 0; i < 24; i++) {
      const cx = rng() * 1024;
      const cy = 120 + rng() * 210;
      const rx = 50 + rng() * 130;
      const ry = 10 + rng() * 24;
      ctx.fillStyle = 'rgba(130,162,210,0.09)';
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, (rng() - 0.5) * 0.08, 0, Math.PI * 2); ctx.fill();
    }

    // Crisp starfield
    for (let i = 0; i < 360; i++) {
      const sx = rng() * 1024;
      const sy = rng() * 310;
      const sz = rng() < 0.12 ? 2.4 : (rng() < 0.45 ? 1.5 : 1.0);
      const a = 0.35 + rng() * 0.65;
      ctx.fillStyle = rng() < 0.15 ? `rgba(255,232,190,${a})` : `rgba(225,238,255,${a})`;
      ctx.beginPath(); ctx.arc(sx, sy, sz, 0, Math.PI * 2); ctx.fill();
    }
    return finalizeTex(canvas, { isColor: true, clamp: false });
  });
}

export function makeWindowExteriorTex(variant = 'office_skyline', styleVariant = 0) {
  // Support either ('porch_curtain', 0..3) OR ('porch_curtain_0'..'porch_curtain_3')
  let baseVar = variant;
  let sv = styleVariant;
  if (typeof variant === 'string' && variant.startsWith('porch_curtain_')) {
    baseVar = 'porch_curtain';
    sv = Number(variant.slice('porch_curtain_'.length)) || 0;
  }
  const cacheKey = baseVar === 'porch_curtain' ? `winext:porch_curtain:${sv}` : `winext:${baseVar}`;
  return cachedTex(cacheKey, () => {
    const { canvas, ctx } = createCanvas(512, 320);
    const rng = mulberry32(strSeed(cacheKey));
    const g = ctx.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, '#091021');
    g.addColorStop(0.65, '#152746');
    g.addColorStop(1, '#2d3f5e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 320);

    // Moon or distant glow
    if (baseVar === 'house_night') {
      ctx.fillStyle = 'rgba(255,244,210,0.92)';
      ctx.beginPath(); ctx.arc(410, 74, 24, 0, Math.PI * 2); ctx.fill();
      // Stars
      for (let i = 0; i < 55; i++) {
        ctx.fillStyle = 'rgba(230,240,255,0.75)';
        ctx.fillRect(rng() * 512, rng() * 140, 2, 2);
      }
      // Neighborhood roofline silhouettes + warm lit distant windows
      ctx.fillStyle = '#0d1422';
      ctx.fillRect(0, 210, 512, 110);
      [0, 110, 220, 340, 440].forEach((bx, i) => {
        const bw = 96 + (i % 2) * 26;
        const bh = 72 + (i % 3) * 22;
        ctx.fillStyle = '#0f1829';
        ctx.fillRect(bx, 320 - bh - 50, bw, bh + 50);
        ctx.beginPath(); ctx.moveTo(bx - 10, 320 - bh - 50); ctx.lineTo(bx + bw / 2, 320 - bh - 82); ctx.lineTo(bx + bw + 10, 320 - bh - 50); ctx.closePath(); ctx.fill();
        if (i % 2 === 0) {
          ctx.fillStyle = '#ffcf70'; ctx.fillRect(bx + 26, 320 - bh - 26, 20, 22);
        }
      });
    } else if (baseVar === 'porch_curtain') {
      const mode = ((sv | 0) % 4 + 4) % 4;
      if (mode === 1) {
        // Variant 1: Dim curtained bedroom — low warm amber glow behind heavy closed drapes
        const wg = ctx.createLinearGradient(0, 0, 0, 320);
        wg.addColorStop(0, '#5a3a22'); wg.addColorStop(0.55, '#8a5628'); wg.addColorStop(1, '#321e10');
        ctx.fillStyle = wg; ctx.fillRect(0, 0, 512, 320);
        // Soft nightstand lamp halo at bottom-left
        const lg = ctx.createRadialGradient(175, 225, 10, 175, 225, 130);
        lg.addColorStop(0, 'rgba(255,205,120,0.48)');
        lg.addColorStop(1, 'rgba(255,180,90,0)');
        ctx.fillStyle = lg; ctx.fillRect(0, 0, 512, 320);
        // Heavy closed curtains spanning almost entire glass with slight center seam
        for (let x = 0; x < 248; x += 22) {
          const fold = Math.sin(x * 0.16);
          ctx.fillStyle = fold > 0 ? 'rgba(92,108,128,0.62)' : 'rgba(42,54,70,0.68)';
          ctx.fillRect(x, 0, 22, 320);
          ctx.fillRect(512 - x - 22, 0, 22, 320);
        }
        ctx.fillStyle = 'rgba(255,214,140,0.34)';
        ctx.fillRect(250, 0, 12, 320);
      } else if (mode === 2) {
        // Variant 2: Dark sleeping room with closed cool blinds
        const wg = ctx.createLinearGradient(0, 0, 0, 320);
        wg.addColorStop(0, '#0e1624'); wg.addColorStop(0.5, '#162235'); wg.addColorStop(1, '#090e18');
        ctx.fillStyle = wg; ctx.fillRect(0, 0, 512, 320);
        // Horizontal closed venetian slats with subtle cool moonlight sheen
        for (let y = 8; y < 320; y += 18) {
          ctx.fillStyle = 'rgba(70,92,120,0.32)';
          ctx.fillRect(0, y, 512, 9);
          ctx.fillStyle = 'rgba(8,12,20,0.55)';
          ctx.fillRect(0, y + 9, 512, 9);
        }
        // Soft diagonal moon reflection across glass
        const mg = ctx.createLinearGradient(40, 0, 280, 320);
        mg.addColorStop(0, 'rgba(180,210,245,0)');
        mg.addColorStop(0.45, 'rgba(180,210,245,0.14)');
        mg.addColorStop(0.65, 'rgba(180,210,245,0.03)');
        mg.addColorStop(1, 'rgba(180,210,245,0)');
        ctx.fillStyle = mg; ctx.fillRect(0, 0, 512, 320);
      } else if (mode === 3) {
        // Variant 3: Warm room with slightly ajar blinds + shadowed left curtain
        const wg = ctx.createLinearGradient(0, 0, 512, 320);
        wg.addColorStop(0, '#2a1d14'); wg.addColorStop(0.52, '#a86f34'); wg.addColorStop(1, '#e8b464');
        ctx.fillStyle = wg; ctx.fillRect(0, 0, 512, 320);
        // Bookshelf / frame silhouette inside
        ctx.fillStyle = 'rgba(40,22,10,0.38)';
        ctx.fillRect(280, 75, 110, 145);
        // Angled half-open blinds
        for (let y = 6; y < 230; y += 22) {
          ctx.fillStyle = 'rgba(32,26,22,0.44)';
          ctx.fillRect(0, y, 512, 8);
          ctx.fillStyle = 'rgba(245,205,135,0.16)';
          ctx.fillRect(0, y + 8, 512, 4);
        }
        // Left side drawn curtain leaving warm sliver on right
        for (let x = 0; x < 215; x += 18) {
          ctx.fillStyle = x % 36 === 0 ? 'rgba(115,92,74,0.68)' : 'rgba(62,48,38,0.72)';
          ctx.fillRect(x, 0, 18, 320);
        }
      } else {
        // Variant 0: Warm glowing living room + sheer open curtain pleats
        const wg = ctx.createLinearGradient(0, 0, 0, 320);
        wg.addColorStop(0, '#f5c470'); wg.addColorStop(0.55, '#c98842'); wg.addColorStop(1, '#6b3f1e');
        ctx.fillStyle = wg; ctx.fillRect(0, 0, 512, 320);
        // Framed picture & soft lamp silhouette inside room
        ctx.fillStyle = 'rgba(72,38,16,0.32)'; ctx.fillRect(190, 90, 130, 88);
        ctx.fillStyle = 'rgba(62,32,12,0.28)'; ctx.fillRect(225, 225, 62, 95);
        // Soft draped curtain sides
        for (let x = 0; x < 162; x += 18) {
          ctx.fillStyle = x % 36 === 0 ? 'rgba(255,244,220,0.46)' : 'rgba(180,145,105,0.42)';
          ctx.fillRect(x, 0, 18, 320);
          ctx.fillRect(512 - x - 18, 0, 18, 320);
        }
      }
    } else {
      // Office parallax skyline
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = 'rgba(220,235,255,0.6)'; ctx.fillRect(rng() * 512, rng() * 110, 2, 2);
      }
      // Back skyscraper silhouettes
      for (let x = 0; x < 512; x += 48) {
        const bh = 85 + rng() * 170;
        ctx.fillStyle = '#0e172a'; ctx.fillRect(x, 320 - bh, 42, bh);
        for (let wy = 320 - bh + 12; wy < 310; wy += 16) {
          for (let wx = x + 6; wx < x + 36; wx += 10) {
            if (rng() < 0.42) {
              ctx.fillStyle = rng() < 0.35 ? '#7dd3fc' : '#fde68a';
              ctx.fillRect(wx, wy, 5, 8);
            }
          }
        }
      }
    }
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

export function makeManholeMat(opts = {}) {
  const key = 'cast_iron_manhole';
  const maps = makeTriplet(key, 512, 512, (cm, cb, cr, w, h, rng) => {
    const cx = w / 2;
    const cy = h / 2;
    cm.fillStyle = '#2d3238'; cm.fillRect(0, 0, w, h);
    cb.fillStyle = '#606060'; cb.fillRect(0, 0, w, h);
    cr.fillStyle = '#d4d4d4'; cr.fillRect(0, 0, w, h);

    // Outer raised rim & inner recessed gutter rings
    [244, 214, 152, 86].forEach((rad, i) => {
      cm.strokeStyle = i % 2 === 0 ? '#404750' : '#1e2228';
      cm.lineWidth = i === 0 ? 18 : 12;
      cm.beginPath(); cm.arc(cx, cy, rad, 0, Math.PI * 2); cm.stroke();
      cb.strokeStyle = i % 2 === 0 ? '#d8d8d8' : '#282828';
      cb.lineWidth = i === 0 ? 18 : 12;
      cb.beginPath(); cb.arc(cx, cy, rad, 0, Math.PI * 2); cb.stroke();
    });

    // Embossed cast-iron waffle tread lugs inside cover
    for (let y = 36; y < h - 36; y += 22) {
      for (let x = 36; x < w - 36; x += 22) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 202 || d < 32) continue;
        cm.fillStyle = '#3c434d';
        cm.fillRect(x - 6, y - 4, 12, 8);
        cb.fillStyle = '#e0e0e0';
        cb.fillRect(x - 6, y - 4, 12, 8);
        cr.fillStyle = '#a8a8a8';
        cr.fillRect(x - 6, y - 4, 12, 8);
      }
    }

    // Center diamond emblem + recessed pry slots
    cm.fillStyle = '#393f48';
    cm.beginPath(); cm.arc(cx, cy, 44, 0, Math.PI * 2); cm.fill();
    cb.fillStyle = '#c8c8c8';
    cb.beginPath(); cb.arc(cx, cy, 44, 0, Math.PI * 2); cb.fill();
    cm.fillStyle = '#181b20';
    cm.fillRect(cx - 186, cy - 8, 36, 16);
    cm.fillRect(cx + 150, cy - 8, 36, 16);
    cb.fillStyle = '#101010';
    cb.fillRect(cx - 186, cy - 8, 36, 16);
    cb.fillRect(cx + 150, cy - 8, 36, 16);

    // Subtle dirt/rust patina speckles
    paintSpeckles(cm, rng, w, h, 1800, 'rgba(98,64,40,0.18)', 'rgba(16,18,22,0.22)', 1, 3);
    paintSpeckles(cr, rng, w, h, 900, 'rgba(240,240,240,0.28)', 'rgba(155,155,155,0.28)', 1, 3);
  }, [1, 1], true);
  return buildPbrMat(key, maps, { bumpScale: 0.055, metalness: 0.48, roughness: 1.0, ...opts });
}

export function makeGuitarTopTex() {
  return cachedTex('guitar_top', () => {
    const { canvas, ctx } = createCanvas(256, 384);
    const rg = ctx.createRadialGradient(128, 210, 20, 128, 210, 220);
    rg.addColorStop(0, '#d98a38'); rg.addColorStop(0.7, '#a85a1c'); rg.addColorStop(1, '#4a2109');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, 256, 384);
    // Soundhole + rosette ring
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(128, 168, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#180c04'; ctx.beginPath(); ctx.arc(128, 168, 36, 0, Math.PI * 2); ctx.fill();
    // Pickguard teardrop
    ctx.fillStyle = '#29150a';
    ctx.beginPath(); ctx.ellipse(174, 198, 26, 46, -0.35, 0, Math.PI * 2); ctx.fill();
    // Bridge
    ctx.fillStyle = '#2b160c'; ctx.fillRect(78, 268, 100, 18);
    // 6 strings
    for (let s = 0; s < 6; s++) {
      ctx.strokeStyle = s < 3 ? '#e5c17d' : '#d6dce6';
      ctx.lineWidth = 1.5 + (5 - s) * 0.25;
      ctx.beginPath(); ctx.moveTo(108 + s * 8, 0); ctx.lineTo(108 + s * 8, 276); ctx.stroke();
    }
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

export function makeDoormatTex() {
  return cachedTex('doormat_coir', () => {
    const { canvas, ctx } = createCanvas(384, 224);
    const rng = mulberry32(strSeed('doormat'));
    ctx.fillStyle = '#8b633c'; ctx.fillRect(0, 0, 384, 224);
    paintSpeckles(ctx, rng, 384, 224, 1400, '#a67b4d', '#5c3c22', 2, 4);
    ctx.strokeStyle = '#2c1d11'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, 364, 204);
    ctx.fillStyle = '#2c1d11'; ctx.textAlign = 'center'; ctx.font = '900 44px sans-serif';
    ctx.fillText('WELCOME', 192, 126);
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

export function makeTVScreenTex() {
  return cachedTex('tv_glow', () => {
    const { canvas, ctx } = createCanvas(384, 224);
    const g = ctx.createLinearGradient(0, 0, 384, 224);
    g.addColorStop(0, '#1e3a8a'); g.addColorStop(0.55, '#0284c7'); g.addColorStop(1, '#38bdf8');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 384, 224);
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(24, 24, 220, 120);
    ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 178, 384, 46);
    ctx.fillStyle = '#fff'; ctx.font = '800 22px sans-serif'; ctx.fillText('BALITA GABI', 22, 208);
    return finalizeTex(canvas, { isColor: true, clamp: true });
  });
}

// =========================================================================
// 3. SHADOW UTILITY
// =========================================================================

/**
 * Safely enables castShadow & receiveShadow on all solid meshes under `root`.
 * Skips transparent glass, dust motes, sky domes, and additive/emissive halos.
 */
export function enableSetShadows(root) {
  if (!root || !root.traverse) return;
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.userData?.noShadow || obj.userData?.isSkyDome || obj.userData?.isMote) {
      obj.castShadow = false;
      obj.receiveShadow = false;
      return;
    }
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    const isTransparent = mat && mat.transparent && (mat.opacity ?? 1) < 0.85;
    const isEmissiveOnly = mat && mat.userData?.allowEmissiveSolid && !obj.userData?.forceCastShadow;
    if (isTransparent || mat?.userData?.isGlass) {
      obj.castShadow = false;
      obj.receiveShadow = false;
      return;
    }
    // Thin flat decal planes receive shadows without casting dark z-fighting boxes
    const geoType = obj.geometry?.type ?? '';
    if (geoType === 'PlaneGeometry' || geoType === 'CircleGeometry' || geoType === 'RingGeometry') {
      obj.castShadow = false;
      obj.receiveShadow = !isEmissiveOnly;
      return;
    }
    obj.castShadow = !isEmissiveOnly;
    obj.receiveShadow = true;
  });
}
