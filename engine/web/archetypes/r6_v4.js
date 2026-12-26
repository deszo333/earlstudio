import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { drawFaceV4 } from '../core/faces_v4.js';

/**
 * Classic matte Roblox R6 head (LatheGeometry cylinder with soft rounded rims).
 * ZERO glossy plastic shine: roughness >= 0.88, metalness 0.0!
 */
function createRobloxHeadGeometry(radius = 0.44, height = 0.78, radialSegs = 36) {
  const half = height / 2;
  const r = radius;
  const pts = [
    new THREE.Vector2(0.0, -half),
    new THREE.Vector2(r * 0.65, -half),
    new THREE.Vector2(r * 0.88, -half + 0.04),
    new THREE.Vector2(r * 0.97, -half + 0.10),
    new THREE.Vector2(r, -half + 0.17),
    new THREE.Vector2(r, half - 0.17),
    new THREE.Vector2(r * 0.97, half - 0.10),
    new THREE.Vector2(r * 0.88, half - 0.04),
    new THREE.Vector2(r * 0.65, half),
    new THREE.Vector2(0.0, half),
  ];
  return new THREE.LatheGeometry(pts, radialSegs);
}

/**
 * WIDER curved face arc (1.88 rad, 0.78 height) so BIG bold expressions hug the head naturally!
 */
function createBoldFaceArc(radius = 0.447, height = 0.62, arc = 1.88) {
  return new THREE.CylinderGeometry(radius, radius, height, 32, 1, true, -arc / 2, arc);
}

function makeMatteTex(drawFn, w = 512, h = 512) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function matteMat(opts = {}) {
  const r = Math.max(0.88, opts.roughness ?? 0.92);
  return new THREE.MeshStandardMaterial({
    ...opts,
    roughness: r,
    metalness: 0.0,
  });
}

function makePantsTex(isFront, style, segment = 'thigh') {
  const pantsHex = style.pantsHex || '#262b33';
  const shoeHex = style.shoeHex || '#15171c';
  const stitchHex = style.stitchHex || '#8a94a0';
  const isSkirt = style.outfit === 'dress_glam' || style.outfit === 'school_girl';

  return makeMatteTex((ctx, w, h) => {
    if (isSkirt) {
      if (segment === 'thigh') {
        ctx.fillStyle = pantsHex;
        ctx.fillRect(0, 0, w, h * 0.86);
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        for (let x = 28; x < w; x += 64) ctx.fillRect(x, 0, 14, h * 0.86);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(0, h * 0.80, w, h * 0.06);
        ctx.fillStyle = style.skinHex || '#e6b898';
        ctx.fillRect(0, h * 0.86, w, h * 0.14);
      } else {
        // Lower shin: bare skin + crisp white socks for school girl
        ctx.fillStyle = style.skinHex || '#e6b898';
        ctx.fillRect(0, 0, w, h);
        if (style.outfit === 'school_girl') {
          ctx.fillStyle = '#f2f4f7';
          ctx.fillRect(0, h * 0.62, w, h * 0.38);
          ctx.fillStyle = 'rgba(0,0,0,0.10)';
          ctx.fillRect(0, h * 0.62, w, 14);
        }
      }
      return;
    }

    ctx.fillStyle = pantsHex;
    ctx.fillRect(0, 0, w, h);
    // Subtle denim/twill horizontal weave grain
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    for (let i = 0; i < 24; i++) ctx.fillRect(0, i * 22, w, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.045)';
    for (let i = 0; i < 24; i++) ctx.fillRect(i * 22, 0, 4, h);

    if (segment === 'thigh' && isFront) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, w, 58);
      ctx.strokeStyle = stitchHex;
      ctx.lineWidth = 6;
      ctx.setLineDash([14, 9]);
      ctx.strokeRect(20, 14, w - 40, h - 18);
      ctx.setLineDash([]);
      // Pocket curves
      ctx.beginPath();
      ctx.moveTo(22, 220);
      ctx.quadraticCurveTo(96, 210, 152, 82);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w - 22, 220);
      ctx.quadraticCurveTo(w - 96, 210, w - 152, 82);
      ctx.stroke();
    } else if (segment === 'shin') {
      ctx.strokeStyle = stitchHex;
      ctx.lineWidth = 5;
      ctx.setLineDash([14, 9]);
      ctx.strokeRect(20, 0, w - 40, h - 22);
      ctx.setLineDash([]);
      // Subtle ankle cuff fold
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, h - 40, w, 16);
      ctx.fillStyle = shoeHex;
      ctx.fillRect(0, h - 12, w, 12);
    }
  });
}

function makeShoeTex(style) {
  const shoeHex = style.shoeHex || '#15171c';
  return makeMatteTex((ctx, w, h) => {
    ctx.fillStyle = shoeHex;
    ctx.fillRect(0, 0, w, h);
    // Subtle upper stitch line
    ctx.strokeStyle = 'rgba(255,255,255,0.20)';
    ctx.lineWidth = 10;
    ctx.setLineDash([22, 16]);
    ctx.beginPath();
    ctx.moveTo(16, h * 0.42);
    ctx.lineTo(w - 16, h * 0.42);
    ctx.stroke();
    ctx.setLineDash([]);
    // Crisp matte white rubber sole
    ctx.fillStyle = '#eceff3';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, h * 0.72, w, 10);
  }, 256, 256);
}

function garmentHash(x, y, seed = 17) {
  const s = Math.sin(x * 12.9898 + y * 78.233 + seed * 43.17) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Adds tactile procedural fabric weave, micro-grain heather noise, edge/hem AO shading,
 * and subtle seam/fold highlights so ZERO outfits look like flat solid-color rectangles!
 */
function addFabricDetail(ctx, w, h, kind = 'cotton', opts = {}) {
  const seed = opts.seed ?? 11;
  const isSleeve = Boolean(opts.isSleeve);
  const step = kind === 'fleece' ? 5 : 4;

  // 1. Cross-weave / fleece / ribbed knit micro-texture
  if (kind === 'fleece') {
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const n = garmentHash(x, y, seed);
        if (n > 0.56) {
          ctx.fillStyle = `rgba(255,255,255,${(0.025 + (n - 0.56) * 0.085).toFixed(3)})`;
          ctx.fillRect(x, y, step - 1, step - 1);
        } else if (n < 0.42) {
          ctx.fillStyle = `rgba(0,0,0,${(0.03 + (0.42 - n) * 0.11).toFixed(3)})`;
          ctx.fillRect(x, y, step, step - 1);
        }
      }
    }
    // Soft diagonal fleece brushed drape crease
    for (let i = 0; i < 6; i++) {
      const yy = h * (0.18 + i * 0.12);
      const gr = ctx.createLinearGradient(0, yy - 18, w, yy + 22);
      gr.addColorStop(0, 'rgba(0,0,0,0)');
      gr.addColorStop(0.5, i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.055)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(0, yy - 18, w, 36);
    }
  } else if (kind === 'drape') {
    // Rich woven dress fabric with vertical flowing pleats & fine micro-grain
    for (let x = 0; x < w; x += 4) {
      const fold = Math.sin((x / w) * Math.PI * 10);
      ctx.fillStyle = fold > 0
        ? `rgba(255,245,235,${(fold * 0.075).toFixed(3)})`
        : `rgba(18,6,12,${(-fold * 0.105).toFixed(3)})`;
      ctx.fillRect(x, 0, 4, h);
    }
    for (let y = 0; y < h; y += 6) {
      for (let x = 0; x < w; x += 6) {
        const n = garmentHash(x, y, seed + 5);
        ctx.fillStyle = n > 0.5 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.038)';
        ctx.fillRect(x, y, 4, 3);
      }
    }
  } else if (kind === 'rib') {
    for (let x = 0; x < w; x += 10) {
      ctx.fillStyle = x % 20 === 0 ? 'rgba(0,0,0,0.075)' : 'rgba(255,255,255,0.04)';
      ctx.fillRect(x, 0, 4, h);
    }
    for (let y = 0; y < h; y += 6) {
      const n = garmentHash(y, 3, seed);
      ctx.fillStyle = n > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.035)';
      ctx.fillRect(0, y, w, 3);
    }
  } else {
    // Crisp cotton / piqué basketweave (visible even on white office_polo!)
    const isLight = Boolean(opts.light);
    const dk = isLight ? 'rgba(30,45,65,0.065)' : 'rgba(0,0,0,0.075)';
    const lt = isLight ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.055)';
    for (let y = 0; y < h; y += 8) {
      ctx.fillStyle = (y / 8) % 2 === 0 ? dk : lt;
      ctx.fillRect(0, y, w, 2);
    }
    for (let x = 0; x < w; x += 8) {
      ctx.fillStyle = (x / 8) % 2 === 0 ? lt : dk;
      ctx.fillRect(x, 0, 2, h);
    }
    for (let y = 0; y < h; y += 10) {
      for (let x = 0; x < w; x += 10) {
        const n = garmentHash(x, y, seed);
        if (n > 0.65) {
          ctx.fillStyle = isLight ? 'rgba(55,70,92,0.05)' : 'rgba(0,0,0,0.045)';
          ctx.fillRect(x, y, 5, 4);
        }
      }
    }
  }

  // 2. Soft volumetric side AO shading (gives R6 torsos/arms rounded cloth depth!)
  const sideAO = ctx.createLinearGradient(0, 0, w, 0);
  sideAO.addColorStop(0.0, 'rgba(0,0,0,0.18)');
  sideAO.addColorStop(0.14, 'rgba(0,0,0,0.05)');
  sideAO.addColorStop(0.5, 'rgba(255,255,255,0.05)');
  sideAO.addColorStop(0.86, 'rgba(0,0,0,0.05)');
  sideAO.addColorStop(1.0, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = sideAO;
  ctx.fillRect(0, 0, w, h);

  // 3. Soft shoulder highlight -> hem AO gradient + subtle stitched seams
  const vAO = ctx.createLinearGradient(0, 0, 0, h);
  vAO.addColorStop(0.0, 'rgba(255,255,255,0.07)');
  vAO.addColorStop(0.28, 'rgba(0,0,0,0.0)');
  vAO.addColorStop(0.82, 'rgba(0,0,0,0.06)');
  vAO.addColorStop(1.0, 'rgba(0,0,0,0.20)');
  ctx.fillStyle = vAO;
  ctx.fillRect(0, 0, w, h);

  // 4. Side seams / ribbed waist or cuff hem
  ctx.strokeStyle = opts.light ? 'rgba(50,65,85,0.20)' : 'rgba(0,0,0,0.24)';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 7]);
  if (!isSleeve) {
    ctx.beginPath();
    ctx.moveTo(18, 0); ctx.lineTo(18, h);
    ctx.moveTo(w - 18, 0); ctx.lineTo(w - 18, h);
    ctx.moveTo(18, h - 24); ctx.lineTo(w - 18, h - 24);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(10, h - 46); ctx.lineTo(w - 10, h - 46);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function makeShirtTex(style, face = 'front') {
  const outfit = style.outfit || 'varsity';
  const primary = style.shirtHex || '#1f7a38';
  const secondary = style.accentHex || '#f0f2f5';
  const skin = style.skinHex || '#dda981';

  return makeMatteTex((ctx, w, h) => {
    if (outfit === 'baby_overalls') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let y = 0; y < h; y += 78) ctx.fillRect(0, y, w, 26);
      addFabricDetail(ctx, w, h, 'cotton', { seed: 3 });
      if (face === 'front') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(w / 2, 0, 114, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = secondary;
        ctx.fillRect(92, 0, 56, h);
        ctx.fillRect(w - 148, 0, 56, h);
        ctx.fillRect(68, h * 0.48, w - 136, h * 0.52);
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 4;
        ctx.setLineDash([9, 6]);
        ctx.strokeRect(76, h * 0.50, w - 152, h * 0.46);
        ctx.setLineDash([]);
        ctx.fillStyle = '#f5cb5c';
        ctx.beginPath();
        ctx.arc(120, h * 0.54, 18, 0, Math.PI * 2);
        ctx.arc(w - 120, h * 0.54, 18, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (outfit === 'office_polo') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      addFabricDetail(ctx, w, h, 'cotton', { seed: 7, light: true });
      if (face === 'front') {
        // Subtle yoke & chest dart seam shading
        ctx.fillStyle = 'rgba(40,60,90,0.06)';
        ctx.fillRect(0, 0, w, 72);
        ctx.fillStyle = secondary;
        ctx.beginPath();
        ctx.moveTo(w * 0.28, 0);
        ctx.lineTo(w * 0.5, 110);
        ctx.lineTo(w * 0.72, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fillRect(w * 0.47, 80, w * 0.06, 130);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(w * 0.5, 125, 10, 0, Math.PI * 2);
        ctx.arc(w * 0.5, 175, 10, 0, Math.PI * 2);
        ctx.fill();
        // Chest pocket outline
        ctx.strokeStyle = 'rgba(45,60,82,0.28)';
        ctx.lineWidth = 4;
        ctx.strokeRect(w * 0.66, h * 0.30, w * 0.20, h * 0.20);
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(w * 0.34, 0);
        ctx.lineTo(w * 0.5, 290);
        ctx.lineTo(w * 0.66, 0);
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(w * 0.39, 285, w * 0.22, 132);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(w * 0.39, 285, w * 0.22, 30);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(w * 0.43, 330, w * 0.14, 46);
        ctx.fillStyle = '#334155';
        ctx.fillRect(w * 0.42, 388, w * 0.16, 14);
      } else if (face === 'side') {
        // Subtle back yoke seam for back/3-quarter shots!
        ctx.strokeStyle = 'rgba(45,60,82,0.22)';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 86); ctx.lineTo(w, 86); ctx.stroke();
      }
      return;
    }

    if (outfit === 'sando_tatay') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      addFabricDetail(ctx, w, h, 'rib', { seed: 13 });
      if (face === 'front') {
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.arc(w / 2, 0, 128, 0, Math.PI);
        ctx.fill();
        if (style.overshirtHex) {
          ctx.fillStyle = style.overshirtHex;
          ctx.fillRect(0, 0, w * 0.29, h);
          ctx.fillRect(w * 0.71, 0, w * 0.29, h);
          // Subtle flannel weave & chest pocket seam over overshirt panels
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, w * 0.29, h);
          ctx.rect(w * 0.71, 0, w * 0.29, h);
          ctx.clip();
          addFabricDetail(ctx, w, h, 'cotton', { seed: 29 });
          ctx.restore();
          ctx.strokeStyle = 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 3;
          ctx.strokeRect(w * 0.74, 175, w * 0.20, 86);
          ctx.fillStyle = 'rgba(0,0,0,0.24)';
          ctx.fillRect(w * 0.27, 0, 14, h);
          ctx.fillRect(w * 0.71, 0, 14, h);
        }
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(w / 2, 12, 108, 0.18 * Math.PI, 0.82 * Math.PI);
        ctx.stroke();
      } else if (style.overshirtHex) {
        ctx.fillStyle = style.overshirtHex;
        ctx.fillRect(0, 0, w, h);
        addFabricDetail(ctx, w, h, 'cotton', { seed: 29 });
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 92); ctx.lineTo(w, 92); ctx.stroke();
      }
      return;
    }

    if (outfit === 'dress_glam') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      addFabricDetail(ctx, w, h, 'drape', { seed: 19 });
      if (face === 'front') {
        // Subtle princess waist seam shading
        ctx.strokeStyle = 'rgba(255,220,200,0.16)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(w * 0.26, 28); ctx.quadraticCurveTo(w * 0.34, h * 0.50, w * 0.24, h - 90);
        ctx.moveTo(w * 0.74, 28); ctx.quadraticCurveTo(w * 0.66, h * 0.50, w * 0.76, h - 90);
        ctx.stroke();
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.arc(w / 2, 0, 124, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(w / 2, 10, 114, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.fillStyle = secondary;
        ctx.fillRect(0, h - 76, w, 40);
        ctx.strokeStyle = 'rgba(0,0,0,0.22)';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, h - 78); ctx.lineTo(w, h - 78); ctx.moveTo(0, h - 34); ctx.lineTo(w, h - 34); ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(w * 0.44, h - 82, w * 0.12, 52);
      } else {
        // Back zipper seam
        ctx.strokeStyle = 'rgba(20,5,8,0.34)';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h - 76); ctx.stroke();
        ctx.fillStyle = secondary;
        ctx.fillRect(0, h - 76, w, 40);
      }
      return;
    }

    if (outfit === 'school_girl' || outfit === 'school_boy') {
      ctx.fillStyle = '#f4f6f9';
      ctx.fillRect(0, 0, w, h);
      addFabricDetail(ctx, w, h, 'cotton', { seed: 23, light: true });
      if (face === 'front') {
        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.moveTo(w * 0.18, 0);
        ctx.lineTo(w * 0.5, 165);
        ctx.lineTo(w * 0.82, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = secondary;
        ctx.fillRect(w * 0.44, 118, w * 0.12, 145);
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        ctx.fillRect(w * 0.65, 220, 88, 92);
        ctx.strokeStyle = 'rgba(40,55,75,0.22)';
        ctx.lineWidth = 3;
        ctx.strokeRect(w * 0.65, 220, 88, 92);
      }
      return;
    }

    if (outfit === 'clerk_vest') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      addFabricDetail(ctx, w, h, 'cotton', { seed: 31 });
      if (face === 'front') {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(w * 0.3, 0);
        ctx.lineTo(w * 0.5, 200);
        ctx.lineTo(w * 0.7, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = secondary;
        ctx.fillRect(w * 0.46, 30, w * 0.08, 170);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.moveTo(w * 0.25, 42); ctx.lineTo(w * 0.25, h - 42); ctx.moveTo(w * 0.75, 42); ctx.lineTo(w * 0.75, h - 42); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(w * 0.62, 190, 110, 44);
      }
      return;
    }

    if (outfit === 'hoodie') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      addFabricDetail(ctx, w, h, 'fleece', { seed: 41 });
      // Ribbed bottom waistband band
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, h - 56, w, 56);
      for (let x = 0; x < w; x += 12) {
        ctx.fillStyle = x % 24 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.06)';
        ctx.fillRect(x, h - 56, 5, 56);
      }
      if (face === 'front') {
        // Soft neckline hood shadow + grommets + drawcord shadows
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath(); ctx.arc(w / 2, 0, 128, 0, Math.PI); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(w * 0.386, 6, 14, 178);
        ctx.fillRect(w * 0.596, 6, 14, 178);
        ctx.fillStyle = secondary;
        ctx.fillRect(w * 0.38, 0, 14, 175);
        ctx.fillRect(w * 0.59, 0, 14, 175);
        // Kangaroo pocket with slanted side openings + double stitch seam!
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.beginPath();
        ctx.moveTo(w * 0.24, h * 0.58);
        ctx.lineTo(w * 0.76, h * 0.58);
        ctx.lineTo(w * 0.84, h * 0.88);
        ctx.lineTo(w * 0.16, h * 0.88);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 5;
        ctx.setLineDash([10, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        // Vertical raglan chest seam accents
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(w * 0.16, 0); ctx.lineTo(w * 0.22, 160);
        ctx.moveTo(w * 0.84, 0); ctx.lineTo(w * 0.78, 160);
        ctx.stroke();
      } else {
        // Back hood drape silhouette!
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.beginPath();
        ctx.moveTo(w * 0.16, 0); ctx.lineTo(w * 0.84, 0); ctx.lineTo(w * 0.74, 185); ctx.lineTo(w * 0.26, 185); ctx.closePath();
        ctx.fill();
      }
      return;
    }

    // Default: Crisp varsity jacket over clean white tee (locked r6_v4 default!)
    ctx.fillStyle = primary;
    ctx.fillRect(0, 0, w, h);
    addFabricDetail(ctx, w, h, 'fleece', { seed: 53 });
    if (face === 'front') {
      ctx.fillStyle = secondary;
      ctx.fillRect(w * 0.30, 0, w * 0.40, h);
      ctx.strokeStyle = '#cfd5dc';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(w / 2, 0, 74, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      ctx.fillRect(w * 0.28, 0, 20, h);
      ctx.fillRect(w * 0.68, 0, 20, h);
      ctx.fillStyle = secondary;
      [110, 200, 290, 380].forEach((by) => {
        ctx.fillRect(w * 0.21, by, 18, 18);
        ctx.fillRect(w * 0.75, by, 18, 18);
      });
      ctx.fillStyle = secondary;
      ctx.fillRect(0, 0, w * 0.29, 26);
      ctx.fillRect(w * 0.71, 0, w * 0.29, 26);
    }
  });
}

function makeSleeveTex(style, part = 'upper') {
  const outfit = style.outfit || 'varsity';
  const primary = style.shirtHex || '#1f7a38';
  const secondary = style.accentHex || '#e8ebef';
  return makeMatteTex((ctx, w, h) => {
    if (outfit === 'baby_overalls') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let y = 0; y < h; y += 78) ctx.fillRect(0, y, w, 26);
      addFabricDetail(ctx, w, h, 'cotton', { seed: 3, isSleeve: true });
      return;
    }
    if (outfit === 'office_polo' || outfit === 'hoodie' || outfit === 'school_girl' || outfit === 'school_boy') {
      ctx.fillStyle = outfit.startsWith('school_') ? '#f4f6f9' : primary;
      ctx.fillRect(0, 0, w, h);
      addFabricDetail(
        ctx, w, h,
        outfit === 'hoodie' ? 'fleece' : 'cotton',
        { seed: outfit === 'hoodie' ? 41 : 7, light: outfit === 'office_polo' || outfit.startsWith('school_'), isSleeve: true },
      );
      if (part === 'forearm' || outfit !== 'hoodie') {
        ctx.fillStyle = outfit === 'hoodie' ? 'rgba(0,0,0,0.18)' : secondary;
        ctx.fillRect(0, h - 42, w, 42);
        if (outfit === 'hoodie') {
          for (let x = 0; x < w; x += 12) {
            ctx.fillStyle = x % 24 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.06)';
            ctx.fillRect(x, h - 42, 5, 42);
          }
        }
      }
      return;
    }
    if (outfit === 'sando_tatay') {
      ctx.fillStyle = style.overshirtHex || primary;
      ctx.fillRect(0, 0, w, h);
      addFabricDetail(ctx, w, h, 'cotton', { seed: 29, isSleeve: true });
      if (part === 'forearm') {
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(0, h - 40, w, 40);
      }
      return;
    }
    if (outfit === 'dress_glam') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      addFabricDetail(ctx, w, h, 'drape', { seed: 19, isSleeve: true });
      return;
    }
    if (outfit === 'clerk_vest') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      addFabricDetail(ctx, w, h, 'cotton', { seed: 31, light: true, isSleeve: true });
      if (part === 'forearm') {
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(0, h - 34, w, 34);
      }
      return;
    }
    // Varsity default
    if (part === 'upper') {
      ctx.fillStyle = secondary;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, 190);
      addFabricDetail(ctx, w, h, 'fleece', { seed: 53, isSleeve: true });
    } else {
      ctx.fillStyle = secondary;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = primary;
      ctx.fillRect(0, h - 90, w, 90);
      ctx.fillStyle = '#f0f2f5';
      ctx.fillRect(0, h - 48, w, 20);
      addFabricDetail(ctx, w, h, 'fleece', { seed: 53, isSleeve: true });
    }
  });
}

function addHairStyle(headPivot, hairPivot, hairStyle, radius, height, hairMat, capHex = '#1b1d24') {
  const staticG = new THREE.Group();
  const bounceG = new THREE.Group();
  // Shift bounceG so its local coordinates stay aligned with headPivot origin
  bounceG.position.set(-hairPivot.position.x, -hairPivot.position.y, -hairPivot.position.z);

  if (hairStyle === 'baby_curls') {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.98, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.36),
      hairMat,
    );
    cap.position.set(0, height * 0.28, -0.02);
    cap.scale.set(1.04, 0.72, 1.04);
    const curl1 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), hairMat);
    curl1.position.set(-0.1, height * 0.52, 0.14);
    const curl2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), hairMat);
    curl2.position.set(0.1, height * 0.54, 0.08);
    staticG.add(cap);
    bounceG.add(curl1, curl2);
  } else if (hairStyle === 'parted') {
    // Clean youthful side-parted hair (Anak) — hugs LatheGeometry head contour without protruding horn!
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.075, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.50),
      hairMat,
    );
    crown.position.set(0, height * 0.23, -0.012);
    crown.scale.set(1.06, 0.72, 1.07);
    const backHair = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.065, radius * 1.04, height * 0.48, 24, 1, false, Math.PI * 0.52, Math.PI * 0.96),
      hairMat,
    );
    backHair.position.set(0, height * 0.12, 0);
    // Flat contoured brow swoosh hugging forehead curve (NO protruding corner bump, minFrontClr +0.034m!)
    const swoosh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.052, radius * 1.062, 0.12, 18, 1, true, -0.78, 1.38),
      hairMat,
    );
    swoosh.position.set(0.0, height * 0.345, 0.014);
    swoosh.rotation.set(0.04, 0.06, -0.05);
    const swooshCap = new THREE.Mesh(new RoundedBoxGeometry(radius * 1.00, 0.070, 0.10, 2, 0.032), hairMat);
    swooshCap.position.set(-0.01, height * 0.385, radius * 0.78);
    swooshCap.rotation.set(0.20, 0.03, -0.05);
    staticG.add(crown, backHair);
    bounceG.add(swoosh, swooshCap);
  } else if (hairStyle === 'messy_dad') {
    // Swept-back older dad hair (Tatay) — lowered crown rim closes S15_start gap while keeping >+0.035m radial clearance!
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.075, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat,
    );
    crown.position.set(0, height * 0.225, -0.01);
    crown.scale.set(1.07, 0.70, 1.08);
    const back = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.065, radius * 1.04, height * 0.54, 24, 1, false, Math.PI * 0.46, Math.PI * 1.08),
      hairMat,
    );
    back.position.set(0, height * 0.11, 0);
    // Curved tapered sideburn strips wrapping head contour snugly (ZERO square earmuffs!)
    [-1, 1].forEach((s) => {
      const sbStart = s === 1 ? Math.PI * 0.38 : -Math.PI * 0.62;
      const sb = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 1.032, radius * 1.022, 0.24, 10, 1, false, sbStart, 0.24),
        hairMat,
      );
      sb.position.set(0, 0.04, 0.0);
      staticG.add(sb);
    });
    // Low swept-back tuft hugging crown dome
    const tuft = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.10, 0.30, 2, 0.042), hairMat);
    tuft.position.set(0.05, height * 0.49, 0.14);
    tuft.rotation.x = -0.14;
    staticG.add(crown, back);
    bounceG.add(tuft);
  } else if (hairStyle === 'long_hair' || hairStyle === 'long') {
    // Flowing long matte hair framing sides & back (Babae / Female Protagonist / Older Sister) — tapered locks & contoured bangs!
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.08, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat,
    );
    crown.position.set(0, height * 0.23, -0.012);
    crown.scale.set(1.06, 0.72, 1.07);
    const backDrape = new THREE.Mesh(new RoundedBoxGeometry(radius * 2.02, height * 1.32, 0.28, 3, 0.09), hairMat);
    backDrape.position.set(0, -height * 0.12, -radius * 0.80);
    // Slimmer tapered side locks hugging head contour instead of wide square earmuffs
    [-1, 1].forEach((s) => {
      const lock = new THREE.Mesh(new RoundedBoxGeometry(0.115, height * 1.02, 0.26, 3, 0.05), hairMat);
      lock.position.set(s * (radius * 0.995), -height * 0.04, -0.04);
      lock.rotation.z = s * 0.055;
      lock.rotation.y = -s * 0.12;
      bounceG.add(lock);
    });
    // Curved brow-hugging bangs strip (NO floating brick bar!)
    const bangs = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.06, radius * 1.068, 0.125, 18, 1, true, -0.78, 1.56),
      hairMat,
    );
    bangs.position.set(0.0, height * 0.34, 0.024);
    bangs.rotation.set(0.08, 0.06, 0.08);
    staticG.add(crown);
    bounceG.add(backDrape, bangs);
  } else if (hairStyle === 'bun') {
    // Classic neat Filipino Mom / Lola top-back bun with matte hair tie (zero cap!)
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.08, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat,
    );
    crown.position.set(0, height * 0.23, -0.012);
    crown.scale.set(1.06, 0.74, 1.07);
    const back = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.065, radius * 1.04, height * 0.56, 22, 1, false, Math.PI * 0.48, Math.PI * 1.04),
      hairMat,
    );
    back.position.set(0, height * 0.08, 0);
    const bunBall = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.56, 18, 14), hairMat);
    bunBall.position.set(0, height * 0.48, -radius * 0.62);
    bunBall.scale.set(1.06, 0.92, 0.96);
    const tie = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.42, 0.045, 8, 18),
      matteMat({ color: '#9f1239', roughness: 0.90 }),
    );
    tie.position.set(0, height * 0.44, -radius * 0.48);
    tie.rotation.x = Math.PI * 0.36;
    staticG.add(crown, back);
    bounceG.add(bunBall, tie);
  } else if (hairStyle === 'pigtails') {
    // Cute schoolgirl bob + twin bouncy pigtails (Younger Sister)
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.08, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.50),
      hairMat,
    );
    crown.position.set(0, height * 0.26, -0.015);
    crown.scale.set(1.05, 0.82, 1.06);
    const back = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.07, radius * 1.05, height * 0.55, 22, 1, false, Math.PI * 0.52, Math.PI * 0.96),
      hairMat,
    );
    back.position.set(0, height * 0.06, 0);
    const tieMat = matteMat({ color: '#e11d48', roughness: 0.90 });
    [-1, 1].forEach((s) => {
      const tie = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), tieMat);
      tie.position.set(s * (radius * 1.09), height * 0.18, -0.10);
      const puff = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.46, 0.24, 2, 0.09), hairMat);
      puff.position.set(s * (radius * 1.25), height * 0.02, -0.14);
      puff.rotation.z = -s * 0.24;
      bounceG.add(tie, puff);
    });
    staticG.add(crown, back);
  } else if (hairStyle === 'clerk_neat') {
    // Neat parted clerk hair + strictly MATTE glasses WITH temple arms running back to ears!
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.075, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.49),
      hairMat,
    );
    crown.position.set(0, height * 0.24, -0.012);
    crown.scale.set(1.06, 0.72, 1.07);
    const back = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.06, radius * 1.035, height * 0.44, 22, 1, false, Math.PI * 0.52, Math.PI * 0.96),
      hairMat,
    );
    back.position.set(0, height * 0.12, 0);
    const frameMat = matteMat({ color: '#1e293b', roughness: 0.88 });
    [-1, 1].forEach((s) => {
      const gx = s * 0.17;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 18), frameMat);
      rim.position.set(gx, 0.05, radius + 0.032);
      staticG.add(rim);
      // Thin matte temple arm from outer lens edge back to head side/temple!
      const fx = s * 0.275;
      const fz = radius + 0.028;
      const bx = s * (radius + 0.016);
      const bz = -0.04;
      const armLen = Math.hypot(bx - fx, bz - fz);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.020, armLen), frameMat);
      arm.position.set((fx + bx) / 2, 0.062, (fz + bz) / 2);
      arm.rotation.y = Math.atan2(bx - fx, bz - fz);
      const earTip = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.075, 0.022), frameMat);
      earTip.position.set(bx, 0.032, bz - 0.01);
      earTip.rotation.x = 0.24;
      staticG.add(arm, earTip);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.024, 0.024), frameMat);
    bridge.position.set(0, 0.06, radius + 0.036);
    staticG.add(crown, back, bridge);
  } else {
    // Default locked cap + matte hair
    const hair = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.05, radius * 1.03, height * 0.34, 28, 1, false, Math.PI * 0.45, Math.PI * 1.1),
      hairMat,
    );
    hair.position.set(0, height * 0.24, 0);
    const capMat = matteMat({ color: capHex, roughness: 0.94 });
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.09, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.46),
      capMat,
    );
    crown.position.set(0, height * 0.28, -0.015);
    crown.scale.set(1.05, 0.82, 1.07);
    const brim = new THREE.Mesh(new RoundedBoxGeometry(radius * 1.5, 0.07, radius * 1.15, 2, 0.02), capMat);
    brim.position.set(0, height * 0.32, radius * 0.68);
    brim.rotation.x = 0.08;
    staticG.add(hair, crown, brim);
  }

  staticG.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  bounceG.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  headPivot.add(staticG);
  hairPivot.add(bounceG);
}

/**
 * Locked Earl Studio v4.3 Articulated Matte Rig — preserves exact curved LatheGeometry
 * head, bold face arc, and matte roughness >= 0.88 / metalness 0.0, while adding full
 * JT-animation joints:
 *   - hipPivot (pelvis bridge & tilt)
 *   - torsoPivot (ribcage/chest twist & lean)
 *   - elbowL/elbowR + rounded matte elbow caps
 *   - wristL/wristR + hand blocks (handL/handR sockets stay mounted inside wrist!)
 *   - kneeL/kneeR + rounded matte knee caps
 *   - ankleL/ankleR + matte shoes w/ crisp soles
 *   - hairPivot (secondary follow-through bounce)
 *   - Single cached 1024x1024 face canvas per character (ZERO per-frame GC!)
 *
 * 100% backwards-compatible with existing buildR6V4() & setFaceState() callers.
 */
export function buildR6V4(archetype, expr = 'neutral', anim = {}, styleOpts = {}) {
  const isBaby = archetype === 'baby';
  const root = new THREE.Group();

  const style = {
    skinHex: styleOpts.skinHex || (isBaby ? '#efc7aa' : '#dda981'),
    hairHex: styleOpts.hairHex || '#1a1b22',
    hairStyle: styleOpts.hairStyle || (isBaby ? 'baby_curls' : 'cap'),
    capHex: styleOpts.capHex || '#1b1d24',
    outfit: styleOpts.outfit || (isBaby ? 'baby_overalls' : 'varsity'),
    shirtHex: styleOpts.shirtHex || (isBaby ? '#6ab7f2' : '#1f7a38'),
    accentHex: styleOpts.accentHex || (isBaby ? '#47769e' : '#f0f2f5'),
    overshirtHex: styleOpts.overshirtHex || null,
    pantsHex: styleOpts.pantsHex || (isBaby ? '#4a7ba6' : '#262b33'),
    shoeHex: styleOpts.shoeHex || (isBaby ? '#f5cb5c' : '#15171c'),
    stitchHex: styleOpts.stitchHex || (isBaby ? '#d8b46c' : '#8a94a0'),
  };

  const skinMat = matteMat({ color: style.skinHex, roughness: 0.90 });
  const hairMat = matteMat({ color: style.hairHex, roughness: 0.94 });

  const scale = styleOpts.scale ?? (isBaby ? 0.60 : 1.0);
  const tw = 1.02;
  const th = isBaby ? 0.84 : 1.02;
  const td = 0.52;
  const aw = isBaby ? 0.42 : 0.49;
  const ah = isBaby ? 0.78 : 1.02;
  const ad = isBaby ? 0.42 : 0.50;
  const lw = isBaby ? 0.44 : 0.49;
  const lh = isBaby ? 0.70 : 1.02;
  const ld = 0.50;
  const headR = isBaby ? 0.49 : 0.44;
  const headH = isBaby ? 0.80 : 0.76;

  // Body container (allows crouch, jump, bounce, lean!)
  const body = new THREE.Group();
  root.add(body);

  // Pelvis / hipPivot bridge (fills waist bend seam & lets hips sway/tilt!)
  const hipPivot = new THREE.Group();
  hipPivot.position.set(0, lh, 0);
  const isSkirt = style.outfit === 'dress_glam' || style.outfit === 'school_girl';
  const pelvisMat = matteMat({ color: isSkirt ? style.pantsHex : style.pantsHex, roughness: 0.92 });
  const pelvisMesh = new THREE.Mesh(new RoundedBoxGeometry(tw * 0.96, 0.20, td * 0.92, 2, 0.05), pelvisMat);
  pelvisMesh.position.y = -0.02;
  pelvisMesh.castShadow = true;
  pelvisMesh.receiveShadow = true;
  hipPivot.add(pelvisMesh);
  body.add(hipPivot);

  // Split Legs: Hip -> Thigh -> Knee Cap -> Knee Pivot -> Shin -> Ankle Pivot -> Shoe!
  const thLen = lh * 0.48;
  const shLen = lh * 0.37;
  const ftLen = lh * 0.15;

  const thighFront = matteMat({ map: makePantsTex(true, style, 'thigh') });
  const thighSide = matteMat({ map: makePantsTex(false, style, 'thigh') });
  const shinMat = matteMat({ map: makePantsTex(false, style, 'shin') });
  const kneeCapColor = isSkirt ? style.skinHex : `#${new THREE.Color(style.pantsHex).multiplyScalar(0.86).getHexString()}`;
  const kneeCapMat = matteMat({ color: kneeCapColor, roughness: 0.93 });
  const shoeMat = matteMat({ map: makeShoeTex(style), roughness: 0.92 });
  const shoeBottomMat = matteMat({ color: '#eceff3', roughness: 0.94 });

  const thighGeo = new RoundedBoxGeometry(lw, thLen, ld, 2, 0.02);
  const shinGeo = new RoundedBoxGeometry(lw * 0.98, shLen, ld * 0.96, 2, 0.02);
  const kneeCapGeo = new THREE.SphereGeometry(Math.min(lw, ld) * 0.42, 14, 12);
  const footGeo = new RoundedBoxGeometry(lw * 0.98, ftLen, ld * 1.12, 2, 0.024);

  const thighMats = [thighSide, thighSide, thighSide, kneeCapMat, thighFront, thighSide];
  const footMats = [shoeMat, shoeMat, matteMat({ color: style.shoeHex, roughness: 0.92 }), shoeBottomMat, shoeMat, shoeMat];

  const makeLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * lw * 0.51, lh, 0);

    const thighMesh = new THREE.Mesh(thighGeo, thighMats);
    thighMesh.position.y = -thLen / 2;
    thighMesh.castShadow = true;
    thighMesh.receiveShadow = true;
    hip.add(thighMesh);

    // Rounded matte knee cap blended cleanly within leg width on bent knees
    const kneeCap = new THREE.Mesh(kneeCapGeo, kneeCapMat);
    kneeCap.position.y = -thLen;
    kneeCap.scale.set(0.94, 0.88, 0.90);
    kneeCap.castShadow = true;
    kneeCap.receiveShadow = true;
    hip.add(kneeCap);

    const knee = new THREE.Group();
    knee.position.set(0, -thLen, 0);
    hip.add(knee);

    const shinMesh = new THREE.Mesh(shinGeo, shinMat);
    shinMesh.position.y = -shLen / 2;
    shinMesh.castShadow = true;
    shinMesh.receiveShadow = true;
    knee.add(shinMesh);

    const ankle = new THREE.Group();
    ankle.position.set(0, -shLen, 0);
    knee.add(ankle);

    const footMesh = new THREE.Mesh(footGeo, footMats);
    footMesh.position.set(0, -ftLen / 2, ld * 0.06);
    footMesh.castShadow = true;
    footMesh.receiveShadow = true;
    ankle.add(footMesh);

    return { hip, knee, ankle };
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  body.add(leftLeg.hip, rightLeg.hip);

  // UpperBody pivot at WAIST (y = lh) — exact legacy contract!
  const upperBody = new THREE.Group();
  upperBody.position.set(0, lh, 0);
  body.add(upperBody);

  // TorsoPivot inside upperBody for organic chest/ribcage twist & shoulder lean
  const torsoPivotOffsetY = th * 0.30;
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, torsoPivotOffsetY, 0);
  upperBody.add(torsoPivot);

  // Torso
  const torsoFront = matteMat({ map: makeShirtTex(style, 'front') });
  const torsoOther = matteMat({ map: makeShirtTex(style, 'side') });
  const torso = new THREE.Mesh(new RoundedBoxGeometry(tw, th, td, 2, 0.016), [
    torsoOther, torsoOther, torsoOther, torsoOther, torsoFront, torsoOther,
  ]);
  torso.position.y = th / 2 - torsoPivotOffsetY;
  torso.castShadow = true;
  torso.receiveShadow = true;
  torsoPivot.add(torso);

  // Split Arms: Shoulder -> Upper Arm -> Elbow Cap -> Elbow Pivot -> Forearm -> Wrist Pivot -> Hand + Socket
  const sleeveUpperMat = matteMat({ map: makeSleeveTex(style, 'upper') });
  const sleeveForeMat = matteMat({ map: makeSleeveTex(style, 'forearm') });
  const armX = tw / 2 + aw / 2 + 0.006;
  const shoulderY = th - 0.14 - torsoPivotOffsetY;
  const uLen = ah * 0.50;
  const fLen = ah * 0.36;
  const hLen = ah * 0.14;
  const topOverhang = 0.14;
  const elbowY = topOverhang - uLen;

  const isSleeveless = style.outfit === 'sando_tatay' && !style.overshirtHex;
  const isCapSleeve = style.outfit === 'dress_glam';
  const isShortSleeve = style.outfit === 'office_polo' || style.outfit.startsWith('school_') || isBaby;
  const isLongSleeve = !isSleeveless && !isCapSleeve && !isShortSleeve;

  const elbowCapMat = isLongSleeve ? sleeveUpperMat : skinMat;
  const elbowCapGeo = new THREE.SphereGeometry(Math.min(aw, ad) * 0.45, 14, 12);
  const wristCapGeo = new THREE.SphereGeometry(Math.min(aw, ad) * 0.42, 12, 10);
  const handGeo = new RoundedBoxGeometry(aw * 0.96, hLen, ad * 0.92, 2, 0.028);

  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * armX, shoulderY, 0);

    // Upper arm base (skin)
    const upperGeo = new RoundedBoxGeometry(aw, uLen, ad, 2, 0.02);
    const upperMesh = new THREE.Mesh(upperGeo, skinMat);
    upperMesh.position.y = topOverhang - uLen / 2;
    upperMesh.castShadow = true;
    upperMesh.receiveShadow = true;
    shoulder.add(upperMesh);

    // Upper sleeve overlay based on outfit
    if (!isSleeveless) {
      const upperSlFrac = isCapSleeve ? 0.48 : isShortSleeve ? 0.86 : 1.0;
      const slH = uLen * upperSlFrac;
      const uSleeve = new THREE.Mesh(
        new RoundedBoxGeometry(aw + 0.014, slH, ad + 0.014, 2, 0.02),
        sleeveUpperMat,
      );
      uSleeve.position.y = topOverhang - slH / 2 + 0.004;
      uSleeve.castShadow = true;
      uSleeve.receiveShadow = true;
      shoulder.add(uSleeve);
    }

    // Rounded matte elbow cap (seamless bends!)
    const elbowCap = new THREE.Mesh(elbowCapGeo, elbowCapMat);
    elbowCap.position.y = elbowY;
    elbowCap.scale.set(0.96, 0.92, 0.95);
    elbowCap.castShadow = true;
    elbowCap.receiveShadow = true;
    shoulder.add(elbowCap);

    // Elbow pivot
    const elbow = new THREE.Group();
    elbow.position.set(0, elbowY, 0);
    shoulder.add(elbow);

    const foreGeo = new RoundedBoxGeometry(aw * 0.97, fLen, ad * 0.95, 2, 0.02);
    const foreMesh = new THREE.Mesh(foreGeo, skinMat);
    foreMesh.position.y = -fLen / 2;
    foreMesh.castShadow = true;
    foreMesh.receiveShadow = true;
    elbow.add(foreMesh);

    if (isLongSleeve) {
      const foreSlH = fLen * 0.72;
      const fSleeve = new THREE.Mesh(
        new RoundedBoxGeometry(aw + 0.006, foreSlH, ad + 0.004, 2, 0.02),
        sleeveForeMat,
      );
      fSleeve.position.y = -foreSlH / 2 + 0.004;
      fSleeve.castShadow = true;
      fSleeve.receiveShadow = true;
      elbow.add(fSleeve);
    }

    // Subtle matte wrist cap
    const wristCap = new THREE.Mesh(wristCapGeo, skinMat);
    wristCap.position.y = -fLen;
    wristCap.scale.set(0.96, 0.65, 0.92);
    wristCap.castShadow = true;
    elbow.add(wristCap);

    // Wrist pivot
    const wrist = new THREE.Group();
    wrist.position.set(0, -fLen, 0);
    elbow.add(wrist);

    const handMesh = new THREE.Mesh(handGeo, skinMat);
    handMesh.position.y = -hLen / 2;
    handMesh.castShadow = true;
    handMesh.receiveShadow = true;
    wrist.add(handMesh);

    // Hand prop socket attached to wrist so props rotate naturally with elbow + wrist!
    const hand = new THREE.Group();
    hand.position.set(0, -hLen * 0.58, 0.12);
    wrist.add(hand);

    shoulder.rotation.z = side * (isBaby ? 0.12 : 0.04);
    return { shoulder, elbow, wrist, hand };
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torsoPivot.add(leftArm.shoulder, rightArm.shoulder);

  // Head pivot at NECK (relative to torsoPivot!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, th + headH / 2 - 0.03 - torsoPivotOffsetY, 0);

  const headMesh = new THREE.Mesh(createRobloxHeadGeometry(headR, headH, 36), skinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Reusable ONE-TIME cached 1024x1024 offscreen face canvas + CanvasTexture (ZERO per-frame GC!)
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 1024;
  faceCanvas.height = 1024;
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, alphaTest: 0.02 });

  let lastFaceKey = '';
  const updateFaceInternal = (e, a = {}) => {
    const exprName = e || 'neutral';
    const talk = a.talk ?? 0;
    const blink = a.blink ?? 0;
    const eyeX = a.eyeX ?? a.lookX ?? 0;
    const eyeY = a.eyeY ?? a.lookY ?? 0;
    const t = a.t ?? 0;
    const tremble = a.tremble ?? 0;
    const blendTo = a.blendTo || '';
    const blendAmt = a.blendAmt ?? 0;
    const animatedExpr =
      exprName === 'crying' ||
      exprName === 'heartbroken' ||
      blendTo === 'heartbroken' ||
      blendTo === 'crying' ||
      exprName === 'angry' ||
      exprName === 'guilty' ||
      exprName === 'scared' ||
      exprName === 'shocked' ||
      exprName === 'laugh' ||
      exprName === 'exhausted' ||
      tremble > 0.01;
    const qTalk = Math.round(talk * 30);
    const qBlink = Math.round(blink * 12);
    const qLookX = Math.round(eyeX * 40);
    const qLookY = Math.round(eyeY * 40);
    const qT = animatedExpr ? Math.round(t * 24) : 0;
    const qTrem = Math.round(tremble * 20);
    const qBlend = blendTo ? Math.round(blendAmt * 32) : 0;
    const key = `${exprName}|${blendTo}|${qBlend}|${qTalk}|${blink > 0.5 ? 1 : 0}|${qBlink}|${qLookX}|${qLookY}|${qT}|${qTrem}`;
    if (key === lastFaceKey) return;
    lastFaceKey = key;

    drawFaceV4(exprName, {
      canvas: faceCanvas,
      skinHex: style.skinHex,
      transparent: true,
      anim: { ...a, t, talk, blink, eyeX, eyeY, tremble, blendTo, blendAmt },
    });
    faceTex.needsUpdate = true;
  };

  // Backwards-compatible alias: updateFace(expr, talk, blink, lookX, lookY, extra)
  const updateFace = (e, talk = 0, blink = 0, lookX = 0, lookY = 0, extra = {}) => {
    updateFaceInternal(e, {
      ...extra,
      talk,
      blink,
      eyeX: lookX,
      eyeY: lookY,
    });
  };

  updateFaceInternal(expr, anim);

  const faceArc = new THREE.Mesh(createBoldFaceArc(headR + 0.007, headH * 0.78, 1.88), faceMat);
  faceArc.position.y = -0.02;
  headPivot.add(faceArc);

  // Secondary-motion hairPivot (attached near crown/back of head)
  const hairPivot = new THREE.Group();
  hairPivot.position.set(0, headH * 0.22, -0.02);
  headPivot.add(hairPivot);
  addHairStyle(headPivot, hairPivot, style.hairStyle, headR, headH, hairMat, style.capHex);

  torsoPivot.add(headPivot);
  root.scale.setScalar(scale);

  const parts = {
    body,
    hipPivot,
    upperBody,
    torsoPivot,
    torso,
    head: headPivot,
    hairPivot,
    armL: leftArm.shoulder,
    armR: rightArm.shoulder,
    elbowL: leftArm.elbow,
    elbowR: rightArm.elbow,
    wristL: leftArm.wrist,
    wristR: rightArm.wrist,
    handL: leftArm.hand,
    handR: rightArm.hand,
    legL: leftLeg.hip,
    legR: rightLeg.hip,
    kneeL: leftLeg.knee,
    kneeR: rightLeg.knee,
    ankleL: leftLeg.ankle,
    ankleR: rightLeg.ankle,
  };

  root.userData.setFaceState = updateFaceInternal;
  root.userData.updateFace = updateFace;
  root.userData.parts = parts;
  root.userData.rig = {
    ...parts,
    isBaby,
    baseLh: lh,
    baseTh: th,
    baseTorsoPivotY: torsoPivotOffsetY,
    baseShoulderY: shoulderY,
    baseArmX: armX,
    baseHeadY: th + headH / 2 - 0.03 - torsoPivotOffsetY,
  };
  return root;
}
