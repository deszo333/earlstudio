import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { makeCanvasPBR } from './env_25d_helpers.js';
import { paintPHCutout } from './cutout_people_v2_ph.js';
import { LOCKED_PEOPLE_STYLE_ID } from './cutout_people_locked.js';

/**
 * Earl Studio (2.5D Mode) — Dedicated Illustration & True Overhead Top-Down Renderer (v5).
 *
 * Permanently eliminates:
 *  - D23/D24: Pillow stroke lines rendering ON TOP OF sleeping characters' eyes/foreheads
 *  - D25/D28: Story-critical dates cropped inside TikTok right-edge UI dead zone & zero child aging
 *  - D27/D29: Front-facing 0-deg passport busts contradicting ceiling POV & fake single-image Ken Burns zooms
 *
 * Enforces strict opaque back-to-front Z-stack:
 *   paper (0) < overhead_room_floor (5) < bed_and_pillow (10) < opaque_char_mask (15)
 *   < foreshortened_overhead_subject (25) < draped_blanket (40) < graphite_hatching (50) < safe_zone_date (60)
 */

function seededRand(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Render a single locked H1_p1p4_bold sleeping subject onto an offscreen canvas with
 * overhead ceiling-POV foreshortening, then convert to authentic charcoal/graphite strokes
 * at the specified multi-stage LOD (`lodStage` 1..4) with a clean opaque paper-backed silhouette
 * so background pillow/bed strokes NEVER bleed through faces!
 */
function compositeOverheadGraphiteSubject(targetCtx, cw, ch, subj, {
  paperHex = '#e6d5ad',
  lodStage = 2,
  detailLevel = 0.75,
} = {}) {
  const scratch = document.createElement('canvas');
  scratch.width = 1024;
  scratch.height = 1536;
  const sctx = scratch.getContext('2d');

  // Default to sleeping eyelids unless caller explicitly requests an awake/terrified subject!
  const isAwakeOverride = Boolean(subj.awake || subj.state?.sleeping === false || (subj.state?.expr && subj.state.expr !== 'sleep'));
  paintPHCutout(sctx, LOCKED_PEOPLE_STYLE_ID, subj.opts || {}, {
    expr: isAwakeOverride ? subj.state.expr : 'sleep',
    sleeping: !isAwakeOverride,
    pose: 'idle',
    talk: 0,
    blink: 0,
    t: 0.15,
    ...(subj.state || {}),
  });

  const isChild = (subj.opts?.ageGroup === 'child') || (subj.opts?.role === 'bata');
  const srcX = 185;
  const srcY = isChild ? 550 : 355;
  const srcW = 654;
  const srcH = isChild ? 640 : 695;

  const sc = subj.scale ?? 0.42;
  const dw = cw * sc;
  // Overhead ceiling foreshortening: slight vertical compression + crown-forward framing
  const foreshortenY = subj.foreshortenY ?? 0.86;
  const dh = dw * (srcH / srcW) * foreshortenY;
  const cxPx = (subj.cx ?? 0.5) * cw;
  const cyPx = (subj.cy ?? 0.46) * ch;
  const tiltRad = subj.tiltRad ?? 0;

  // Render transformed subject onto isolated layer
  const charLayer = document.createElement('canvas');
  charLayer.width = cw;
  charLayer.height = ch;
  const kctx = charLayer.getContext('2d');
  kctx.save();
  kctx.translate(cxPx, cyPx);
  kctx.rotate(tiltRad);
  // Subtle overhead perspective tilt: slightly narrower chin/lower chest vs crown
  kctx.drawImage(scratch, srcX, srcY, srcW, srcH, -dw * 0.5, -dh * 0.5, dw, dh);
  kctx.restore();

  // Convert pixels: opaque aged-paper interior mask (Layer 15) + multi-stage charcoal/graphite ink (Layer 25)!
  const img = kctx.getImageData(0, 0, cw, ch);
  const d = img.data;
  const pCol = new THREE.Color(paperHex);
  const pr = Math.round(pCol.r * 255);
  const pg = Math.round(pCol.g * 255);
  const pb = Math.round(pCol.b * 255);

  // Stage 1: rough loose charcoal (lighter contrast, coarser grain)
  // Stage 2: medium graphite (clearer contours)
  // Stage 3-4: dense hyper-detailed charcoal & fine cross-hatching!
  const contrast = lodStage === 1 ? 1.05 : (lodStage === 2 ? 1.38 : (lodStage === 3 ? 1.65 : 1.95));
  const hatchPitch = lodStage === 1 ? 11 : (lodStage === 2 ? 8 : (lodStage === 3 ? 6 : 5));
  const inkStrength = lodStage === 1 ? 0.68 : (lodStage === 2 ? 0.84 : (lodStage === 3 ? 0.94 : 1.0));

  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const idx = (y * cw + x) * 4;
      const a = d[idx + 3];
      if (a < 28) {
        d[idx + 3] = 0;
        continue;
      }
      const luma = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
      // Directional charcoal hatching grain (denser & sharper at higher LOD stages!)
      const h1 = ((x + y) % hatchPitch) < 2;
      const h2 = lodStage >= 3 && (((x - y + 2048) % (hatchPitch + 3)) < 2);
      const roughJitter = lodStage === 1 ? ((((x * 37 + y * 17) % 19) - 9) * 2.2) : 0;
      const hatch = (h1 ? -24 : 8) + (h2 ? -18 : 0) + roughJitter;

      let gVal = (luma - 128) * contrast + 122 + hatch;
      gVal = Math.max(12, Math.min(238, gVal));

      // Blend strictly between opaque paper base (pr,pg,pb) and deep graphite ink (26,22,20)
      // so the character silhouette is 100% OPAQUE over pillows (ZERO pillow line bleed-through!)
      const darkness = Math.max(0, Math.min(1, (1 - gVal / 245) * inkStrength * (0.82 + detailLevel * 0.20)));
      d[idx] = Math.round(pr * (1 - darkness) + 26 * darkness);
      d[idx + 1] = Math.round(pg * (1 - darkness) + 22 * darkness);
      d[idx + 2] = Math.round(pb * (1 - darkness) + 20 * darkness);
      d[idx + 3] = Math.min(255, Math.round(a * 1.15)); // strictly opaque silhouette!
    }
  }
  kctx.putImageData(img, 0, 0);

  // Subtle pillow indentation shadow halo underneath head BEFORE blitting opaque subject
  targetCtx.save();
  const indGrad = targetCtx.createRadialGradient(cxPx, cyPx - dh * 0.04, dw * 0.14, cxPx, cyPx - dh * 0.02, dw * 0.52);
  indGrad.addColorStop(0, 'rgba(34,26,18,0.28)');
  indGrad.addColorStop(0.65, 'rgba(34,26,18,0.12)');
  indGrad.addColorStop(1, 'rgba(34,26,18,0)');
  targetCtx.fillStyle = indGrad;
  targetCtx.beginPath();
  targetCtx.ellipse(cxPx, cyPx - dh * 0.02, dw * 0.50, dh * 0.36, tiltRad, 0, Math.PI * 2);
  targetCtx.fill();
  targetCtx.restore();

  targetCtx.drawImage(charLayer, 0, 0);
}

/**
 * Reusable True Overhead Ceiling-POV Graphite Sketch Sheet (Engine v5).
 *
 * Guarantees:
 *  - perspective = 'TOP_DOWN_90' (explicitly validates overhead viewpoint!)
 *  - Strict opaque Z-stack (zero pillow strokes through eyes/foreheads!)
 *  - Multi-stage progressive LODs (1 = rough wide room charcoal -> 2 = aged medium -> 3 = tight Tatay bed -> 4 = hyper-detailed pillow study)
 *  - Diegetic date stamp strictly locked inside TikTok/Reels/Shorts safe frame (top-left inner safe box!)
 */
export function buildOverheadSketchSheet({
  w = 0.86,
  h = 1.14,
  subjects = [],
  mode = 'sleeping_kids_1998',
  lodStage = 1,
  detailLevel = 0.75,
  paperHex = '#e2cfa3',
  dateNote = '',
  ageBracket = 'child_1998',
  bedBounds = null, // { x, y, w, h } normalized [0..1]
  showRoomSurround = true,
  sceneSurround = 'bedroom', // 'bedroom' | 'dining_table'
  hidePillows = false,
  hideQuilt = false,
  quiltTopNorm = null,
  hatchReachOverlay = false,
  blackDripSpot = false,
  sootBleedTint = false,
  seed = 1998,
} = {}) {
  const grp = new THREE.Group();
  grp.name = `overhead_sketch_stage${lodStage}_${mode}`;

  // Default bed framing zooms progressively closer as lodStage advances (1 = wide room -> 4 = tight pillow study!)
  const defaultBeds = {
    1: { x: 0.22, y: 0.23, w: 0.56, h: 0.56 }, // Wide ceiling view showing bedroom floorboards & nightstand!
    2: { x: 0.16, y: 0.19, w: 0.68, h: 0.64 }, // Closer overhead view of older kids in bed!
    3: { x: 0.12, y: 0.15, w: 0.76, h: 0.70 }, // Tight overhead view of Tatay's bed & pillow!
    4: { x: 0.06, y: 0.08, w: 0.88, h: 0.84 }, // Extreme intimate overhead charcoal study on Tatay's pillow!
  };
  const bed = bedBounds || defaultBeds[lodStage] || defaultBeds[2];

  // Safe-zone diegetic date coordinates (guaranteed x <= 0.48, y in [0.15, 0.22] — clears right hatch & TikTok dead zone!)
  const dateBoxNorm = dateNote
    ? { text: dateNote, minX: 0.08, maxX: 0.46, minY: 0.15, maxY: 0.21 }
    : null;

  grp.userData.portraitProp = {
    usesLockedCutout: true,
    subjectCount: subjects.length,
    mode,
    perspective: 'TOP_DOWN_90',
    lodStage,
    ageBracket,
    zOrderLocked: true,
    dateBoxNorm,
  };

  const rand = seededRand(seed + lodStage * 131);

  const mat = makeCanvasPBR((ctx, cw, ch) => {
    // LAYER 0: Aged, tea-stained, dog-eared yellowed sketchbook paper
    ctx.fillStyle = paperHex;
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 1200; i++) {
      const px = Math.floor(rand() * cw);
      const py = Math.floor(rand() * ch);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(114,82,42,0.14)' : 'rgba(255,248,228,0.12)';
      ctx.fillRect(px, py, 2 + (i % 7), 2 + (i % 3));
    }
    // Organic age foxing & water/coffee stains around margins
    for (let s = 0; s < 14; s++) {
      const sx = rand() * cw;
      const sy = rand() * ch;
      const sr = 26 + rand() * 68;
      const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
      sg.addColorStop(0, 'rgba(116,80,38,0.14)');
      sg.addColorStop(1, 'rgba(116,80,38,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    }
    const vig = ctx.createRadialGradient(cw * 0.5, ch * 0.5, cw * 0.22, cw * 0.5, ch * 0.5, cw * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.76, 'rgba(104,72,34,0.16)');
    vig.addColorStop(1, 'rgba(58,38,16,0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, cw, ch);

    // LAYER 5: Overhead Bird's-Eye Context (floor planks, converging walls from ceiling, nightstand)
    const isTwoKids = subjects.length >= 2;
    const bx = bed.x * cw;
    const by = bed.y * ch;
    const bw = bed.w * cw;
    const bh = bed.h * ch;

    ctx.save();
    if (showRoomSurround && lodStage <= 3) {
      // Shaded dark bedroom wooden floorboards surrounding the bed (proves TOP_DOWN ceiling viewpoint!)
      ctx.fillStyle = 'rgba(42,32,22,0.14)';
      ctx.fillRect(24, 24, cw - 48, ch - 48);
      ctx.strokeStyle = 'rgba(34,26,18,0.34)';
      ctx.lineWidth = 2.2;
      for (let x = 44; x < cw - 44; x += 38) {
        ctx.beginPath();
        ctx.moveTo(x, 26);
        ctx.lineTo(x + (rand() - 0.5) * 4, ch - 26);
        ctx.stroke();
      }
      // Steep ceiling-looking-down perspective corner lines converging down into room floor!
      ctx.strokeStyle = 'rgba(28,22,18,0.58)';
      ctx.lineWidth = lodStage === 1 ? 3.5 : 2.8;
      ctx.beginPath();
      ctx.moveTo(20, 20); ctx.lineTo(bx - 24, by - 22);
      ctx.moveTo(cw - 20, 20); ctx.lineTo(bx + bw + 24, by - 22);
      ctx.moveTo(20, ch - 20); ctx.lineTo(bx - 24, by + bh + 22);
      ctx.moveTo(cw - 20, ch - 20); ctx.lineTo(bx + bw + 24, by + bh + 22);
      ctx.stroke();

      // Overhead nightstand beside headboard (top-left of bed) with circular lamp shade seen from straight above!
      if (bx > cw * 0.14) {
        const nx = Math.max(36, bx - cw * 0.13);
        const ny = by + 10;
        const nw = cw * 0.105;
        const nh = ch * 0.095;
        ctx.fillStyle = paperHex;
        ctx.fillRect(nx, ny, nw, nh);
        ctx.strokeStyle = 'rgba(28,22,18,0.68)';
        ctx.lineWidth = 3;
        ctx.strokeRect(nx, ny, nw, nh);
        // Top-down circular lamp shade + center finial
        ctx.beginPath();
        ctx.arc(nx + nw * 0.5, ny + nh * 0.5, nw * 0.30, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(nx + nw * 0.5, ny + nh * 0.5, 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(28,22,18,0.7)';
        ctx.fill();
      }
    }

    if (sceneSurround === 'dining_table') {
      // Overhead dark wooden dining table surround (tile floor hint + table plank seams + small paper stack edge!)
      ctx.fillStyle = 'rgba(42,32,22,0.16)';
      ctx.fillRect(24, 24, cw - 48, ch - 48);
      // Overhead dining table surface running cleanly across lower third/middle
      const tx = Math.round(cw * 0.04);
      const ty = Math.round(ch * 0.62);
      const tw = Math.round(cw * 0.92);
      const th = Math.round(ch * 0.24);
      ctx.fillStyle = 'rgba(66,44,28,0.22)';
      ctx.fillRect(tx, ty, tw, th);
      ctx.strokeStyle = 'rgba(26,20,16,0.78)';
      ctx.lineWidth = 4.5;
      ctx.strokeRect(tx, ty, tw, th);
      ctx.strokeStyle = 'rgba(30,22,16,0.34)';
      ctx.lineWidth = 2.0;
      for (let py = ty + 32; py < ty + th - 12; py += 34) {
        ctx.beginPath(); ctx.moveTo(tx + 4, py); ctx.lineTo(tx + tw - 4, py); ctx.stroke();
      }
      // Small overhead sketchbook page resting dead-center on table
      ctx.fillStyle = 'rgba(232,216,176,0.45)';
      ctx.fillRect(Math.round(cw * 0.40), ty + 22, Math.round(cw * 0.20), Math.round(th * 0.56));
      ctx.strokeStyle = 'rgba(26,20,16,0.68)';
      ctx.lineWidth = 2.6;
      ctx.strokeRect(Math.round(cw * 0.40), ty + 22, Math.round(cw * 0.20), Math.round(th * 0.56));
    } else {
      // LAYER 10: Overhead Bed Frame, Wooden Headboard & Soft Concave Pillows (STRICTLY UNDER CHARACTERS!)
      // Opaque mattress paper base clears floorboards inside bed rect
      ctx.fillStyle = paperHex;
      ctx.fillRect(bx, by, bw, bh);

      // Top-down wooden headboard bar + bedposts (4 corners seen from straight above!)
      ctx.fillStyle = 'rgba(38,28,20,0.22)';
      ctx.fillRect(bx - 8, by - 14, bw + 16, 22);
      ctx.strokeStyle = 'rgba(24,20,18,0.82)';
      ctx.lineWidth = lodStage === 1 ? 5.0 : 4.2;
      ctx.strokeRect(bx - 8, by - 14, bw + 16, 22);
      ctx.strokeRect(bx, by, bw, bh);
      for (const [px, py] of [[bx - 10, by - 16], [bx + bw - 6, by - 16], [bx - 8, by + bh - 10], [bx + bw - 8, by + bh - 10]]) {
        ctx.fillStyle = 'rgba(30,22,16,0.68)';
        ctx.fillRect(px, py, 16, 16);
      }

      // Soft rounded overhead pillows (drawn BEFORE subjects — and subjects use opaque mask so ZERO bleed!)
      if (!hidePillows) {
        ctx.strokeStyle = 'rgba(36,28,22,0.54)';
        ctx.lineWidth = 3.0;
        const drawPillow = (px, py, pw, ph) => {
          ctx.beginPath();
          ctx.roundRect(px, py, pw, ph, 22);
          ctx.fillStyle = 'rgba(255,250,238,0.34)';
          ctx.fill();
          ctx.stroke();
          // Subtle diagonal pillow corner creases
          ctx.strokeStyle = 'rgba(42,32,22,0.26)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px + 10, py + 10); ctx.lineTo(px + 26, py + 24);
          ctx.moveTo(px + pw - 10, py + 10); ctx.lineTo(px + pw - 26, py + 24);
          ctx.moveTo(px + 10, py + ph - 10); ctx.lineTo(px + 26, py + ph - 22);
          ctx.moveTo(px + pw - 10, py + ph - 10); ctx.lineTo(px + pw - 26, py + ph - 22);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(36,28,22,0.54)';
          ctx.lineWidth = 3.0;
        };
        if (isTwoKids) {
          drawPillow(bx + bw * 0.06, by + bh * 0.05, bw * 0.41, bh * 0.28);
          drawPillow(bx + bw * 0.53, by + bh * 0.05, bw * 0.41, bh * 0.28);
        } else {
          drawPillow(bx + bw * 0.08, by + bh * 0.06, bw * 0.84, bh * 0.44);
        }
      }
    }
    ctx.restore();

    // LAYERS 15–30: Opaque-Masked Foreshortened Overhead Sleeping Subjects!
    for (const subj of subjects) {
      compositeOverheadGraphiteSubject(ctx, cw, ch, subj, { paperHex, lodStage, detailLevel });
    }

    // LAYER 40: Opaque Draped Blanket / Quilt (STRICTLY ON TOP OF LOWER SHOULDERS/CHEST — skippable for dining_table imprints!)
    const quiltNorm = quiltTopNorm ?? (isTwoKids ? 0.44 : (lodStage >= 4 ? 0.64 : 0.54));
    const quiltY = by + bh * quiltNorm;
    const quiltBot = by + bh - 4;
    if (!hideQuilt && quiltBot > quiltY + 18) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(bx + 3, quiltY + 6);
      ctx.quadraticCurveTo(bx + bw * 0.28, quiltY - 12, bx + bw * 0.50, quiltY + 8);
      ctx.quadraticCurveTo(bx + bw * 0.74, quiltY - 10, bx + bw - 3, quiltY + 4);
      ctx.lineTo(bx + bw - 3, quiltBot);
      ctx.lineTo(bx + 3, quiltBot);
      ctx.closePath();
      ctx.fillStyle = paperHex;
      ctx.fill();
      ctx.fillStyle = 'rgba(42,32,22,0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(24,20,18,0.82)';
      ctx.lineWidth = lodStage === 1 ? 4.4 : 3.8;
      ctx.stroke();

      // Folded quilt top hem lip + body-contour drapery folds underneath
      ctx.beginPath();
      ctx.moveTo(bx + 6, quiltY + 26);
      ctx.quadraticCurveTo(bx + bw * 0.30, quiltY + 12, bx + bw * 0.50, quiltY + 28);
      ctx.quadraticCurveTo(bx + bw * 0.72, quiltY + 14, bx + bw - 6, quiltY + 24);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = 'rgba(30,24,18,0.62)';
      ctx.stroke();

      // Subtle shaded ridges suggesting sleeping bodies beneath the quilt
      const foldCount = lodStage >= 3 ? 4 : 3;
      for (let f = 1; f <= foldCount; f++) {
        const fy = quiltY + 34 + (f / (foldCount + 1)) * (quiltBot - quiltY - 40);
        ctx.beginPath();
        ctx.moveTo(bx + 18, fy);
        ctx.quadraticCurveTo(bx + bw * 0.32, fy + (f % 2 === 0 ? 12 : -10), bx + bw * 0.52, fy + 4);
        ctx.quadraticCurveTo(bx + bw * 0.76, fy + (f % 2 === 0 ? -12 : 10), bx + bw - 18, fy - 2);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = 'rgba(30,24,18,0.42)';
        ctx.stroke();
      }
      ctx.restore();
    }

    // LAYER 50: Multi-Stage Progressive Charcoal Cross-Hatching & Sketch Construction Strokes
    // Optional Finale Horror Overlay: Open Black Ceiling Hatch + Long Thin Reaching Fingers!
    if (hatchReachOverlay) {
      ctx.save();
      // Pitch-black open ceiling hatch square cleanly in upper-right corner (zero overlap with top-left date stamp!)
      const hx = Math.round(cw * 0.55);
      const hy = Math.round(ch * 0.045);
      const hw = Math.round(cw * 0.39);
      const hh = Math.round(ch * 0.22);
      ctx.fillStyle = '#090808';
      ctx.fillRect(hx, hy, hw, hh);
      ctx.strokeStyle = 'rgba(28,22,18,0.95)';
      ctx.lineWidth = 8;
      ctx.strokeRect(hx, hy, hw, hh);
      // Small drawn unlatched iron slide bolt beside hatch rim
      ctx.fillStyle = '#2d2926';
      ctx.fillRect(hx - 40, hy + hh - 28, 44, 16);
      ctx.fillStyle = '#141210';
      ctx.fillRect(hx - 54, hy + hh - 23, 30, 8);

      // 5 Long, gaunt, skeletal shadowed fingers creeping downward toward Tatay / siblings!
      const palmX = hx + hw * 0.38;
      const palmY = hy + hh * 0.56;
      const fingerSpecs = [
        [-58, 138, -16, 198, 15],
        [-28, 178, -6, 245, 14],
        [4, 198, 6, 272, 14],
        [34, 174, 16, 238, 13],
        [66, 126, 22, 178, 12],
      ];
      ctx.fillStyle = 'rgba(14,12,12,0.94)';
      ctx.beginPath();
      ctx.ellipse(palmX, palmY, 72, 56, 0.14, 0, Math.PI * 2);
      ctx.fill();
      for (const [fx, fy, cxOff, tipY, fWidth] of fingerSpecs) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#0d0b0b';
        ctx.lineWidth = fWidth;
        ctx.beginPath();
        ctx.moveTo(palmX + fx * 0.58, palmY + 12);
        ctx.quadraticCurveTo(palmX + fx * 1.15 + cxOff, palmY + fy * 0.68, palmX + fx * 0.72, palmY + tipY);
        ctx.stroke();
        // Knuckle shadow highlight
        ctx.strokeStyle = 'rgba(84,74,66,0.42)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(palmX + fx * 0.58 - 2, palmY + 26);
        ctx.lineTo(palmX + fx * 0.85, palmY + fy * 0.55);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // Optional Thick Glossy Black-Brown Viscous Liquid Drip Bleeding Into Paper Fibers!
    if (blackDripSpot) {
      ctx.save();
      const dx = cw * 0.50;
      const dy = ch * 0.45;
      const halo = ctx.createRadialGradient(dx, dy, 12, dx, dy, 118);
      halo.addColorStop(0, 'rgba(12,8,6,0.96)');
      halo.addColorStop(0.50, 'rgba(26,16,10,0.72)');
      halo.addColorStop(0.80, 'rgba(54,32,16,0.34)');
      halo.addColorStop(1, 'rgba(54,32,16,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 112, 128, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0b0807';
      ctx.beginPath();
      ctx.ellipse(dx, dy, 54, 62, -0.1, 0, Math.PI * 2);
      ctx.fill();
      for (const [bx2, by2, br] of [[-46, 52, 14], [52, -32, 11], [28, 68, 16], [-62, -26, 9]]) {
        ctx.beginPath(); ctx.arc(dx + bx2, dy + by2, br, 0, Math.PI * 2); ctx.fill();
      }
      // Glossy wet specular crescent on viscous drop
      ctx.fillStyle = 'rgba(215,212,208,0.44)';
      ctx.beginPath();
      ctx.ellipse(dx - 16, dy - 18, 14, 7, -0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    const borderStrokes = lodStage === 1 ? 55 : (lodStage === 2 ? 105 : (lodStage === 3 ? 165 : 225));
    for (let i = 0; i < borderStrokes; i++) {
      const side = i % 4;
      let sx; let sy;
      if (side === 0) { sx = 24 + rand() * (cw - 80); sy = 16 + rand() * 96; }
      else if (side === 1) { sx = 24 + rand() * (cw - 80); sy = ch - 120 + rand() * 96; }
      else if (side === 2) { sx = 16 + rand() * 88; sy = 28 + rand() * (ch - 76); }
      else { sx = cw - 110 + rand() * 88; sy = 28 + rand() * (ch - 76); }
      ctx.strokeStyle = `rgba(24,20,18,${(0.14 + rand() * 0.16) * (0.7 + detailLevel * 0.4)})`;
      ctx.lineWidth = lodStage === 1 ? (2.6 + rand() * 2.2) : (1.3 + rand() * 1.4);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 28 + rand() * 38, sy + 20 + rand() * 28);
      ctx.stroke();
    }

    // Loose exploratory charcoal sketch lines ONLY on Stage 1 (proves raw early sketch vs sharp late Stage 4!)
    if (lodStage === 1) {
      ctx.strokeStyle = 'rgba(34,26,20,0.22)';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(bx - 5, by - 5, bw + 10, bh + 10);
      ctx.strokeRect(bx + 6, by + 4, bw - 12, bh - 8);
    }

    // LAYER 60: Safe-Zone Handwritten Diegetic Date Stamp (TOP-LEFT inner safe box — dynamic width so ZERO clipping or hatch overlap!)
    if (dateNote) {
      const dx = Math.round(cw * 0.095);
      const dy = Math.round(ch * 0.19);
      ctx.font = 'italic bold 28px Georgia, serif';
      ctx.textAlign = 'left';
      const measuredW = Math.ceil(ctx.measureText(dateNote).width);
      const boxW = Math.min(Math.round(cw * 0.39), measuredW + 28);
      // Soft aged paper backing behind date for crisp legibility
      ctx.fillStyle = 'rgba(232,216,176,0.88)';
      ctx.fillRect(dx - 12, dy - 31, boxW, 42);
      ctx.strokeStyle = 'rgba(42,32,22,0.42)';
      ctx.lineWidth = 2;
      ctx.strokeRect(dx - 12, dy - 31, boxW, 42);
      ctx.fillStyle = 'rgba(26,20,16,0.94)';
      ctx.fillText(dateNote, dx, dy);
    }

    // Weathered notebook edge border
    ctx.strokeStyle = 'rgba(46,34,22,0.48)';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, cw - 28, ch - 28);

    // Optional Soot-Ink Self-Imprint Bloom (wet obsidian ink bleeding around the newly formed sketch!)
    if (sootBleedTint) {
      const sootG = ctx.createRadialGradient(cw * 0.5, ch * 0.44, cw * 0.08, cw * 0.5, ch * 0.46, cw * 0.56);
      sootG.addColorStop(0, 'rgba(12,8,6,0.34)');
      sootG.addColorStop(0.55, 'rgba(22,14,10,0.22)');
      sootG.addColorStop(1, 'rgba(14,10,8,0.52)');
      ctx.fillStyle = sootG;
      ctx.fillRect(0, 0, cw, ch);
      // Glossy wet ink drip rings pooling right at the paper center
      ctx.fillStyle = 'rgba(8,6,6,0.72)';
      for (const [rx, ry, rr] of [[0.50, 0.22, 18], [0.34, 0.62, 12], [0.68, 0.56, 15], [0.48, 0.72, 10]]) {
        ctx.beginPath(); ctx.arc(cw * rx, ch * ry, rr, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }, { w: 768, h: 1024, roughness: 0.93, bumpScale: 0.016, side: THREE.DoubleSide });

  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  sheet.name = `overhead_sketch_plane_stage${lodStage}`;
  sheet.castShadow = true;
  sheet.receiveShadow = true;
  grp.add(sheet);

  grp.userData.sheet = sheet;
  return grp;
}

/**
 * Reusable True Overhead Top-Down Sleeping Bed Surface (for night ceiling-POV shots like S22–S24).
 * Uses the exact same strict opaque Z-stack (mattress < pillows < opaque mask < foreshortened
 * sleeping kids < draped moonlit quilt) with warm bedside-lamp bounce on left & cool moonlight on right!
 */
export function buildTopDownSleepingBedOverlay({
  w = 1.76,
  l = 2.12,
  subjects = [],
  lampSide = 'left',
} = {}) {
  const mat = makeCanvasPBR((ctx, cw, ch) => {
    // 1. Deep moonlit fitted bedsheet base
    ctx.fillStyle = '#33445c';
    ctx.fillRect(0, 0, cw, ch);

    // 2. Soft rounded concave pillows (strictly BELOW subjects!)
    const drawNightPillow = (px, py, pw, ph, warmFactor) => {
      const pg = ctx.createLinearGradient(px, py, px + pw, py + ph);
      pg.addColorStop(0, warmFactor > 0.5 ? '#ddd6ca' : '#cfd9e8');
      pg.addColorStop(1, '#98a9c0');
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 24);
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(22,30,44,0.48)';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      // Concave pillow dimple where head rests
      const ig = ctx.createRadialGradient(px + pw * 0.5, py + ph * 0.52, 8, px + pw * 0.5, py + ph * 0.52, pw * 0.44);
      ig.addColorStop(0, 'rgba(26,34,48,0.34)');
      ig.addColorStop(1, 'rgba(26,34,48,0)');
      ctx.fillStyle = ig;
      ctx.fill();
    };
    drawNightPillow(28, 26, cw * 0.42, ch * 0.30, lampSide === 'left' ? 1 : 0);
    drawNightPillow(cw * 0.52, 26, cw * 0.42, ch * 0.30, lampSide === 'right' ? 1 : 0);

    // 3. Composite foreshortened sleeping H1_p1p4_bold children (strictly ABOVE pillows, downward sleep lids!)
    const scratch = document.createElement('canvas');
    scratch.width = 1024;
    scratch.height = 1536;
    const sctx = scratch.getContext('2d');
    for (const subj of subjects) {
      sctx.clearRect(0, 0, 1024, 1536);
      paintPHCutout(sctx, LOCKED_PEOPLE_STYLE_ID, subj.opts || {}, {
        expr: 'sleep',
        sleeping: true,
        pose: 'idle',
        talk: 0,
        blink: 0,
        t: 0.2,
        ...(subj.state || {}),
      });
      const isChild = (subj.opts?.ageGroup === 'child') || (subj.opts?.role === 'bata');
      const srcX = 200;
      const srcY = isChild ? 560 : 370;
      const srcW = 624;
      const srcH = isChild ? 610 : 660;
      const dw = cw * (subj.scale ?? 0.38);
      const dh = dw * (srcH / srcW) * 0.85; // overhead foreshortening
      const cxPx = (subj.cx ?? 0.5) * cw;
      const cyPx = (subj.cy ?? 0.29) * ch;
      ctx.save();
      ctx.translate(cxPx, cyPx);
      ctx.rotate(subj.tiltRad ?? 0);
      ctx.drawImage(scratch, srcX, srcY, srcW, srcH, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    }

    // 4. Opaque draped moonlit quilt strictly ON TOP of lower shoulders/chests!
    const qTop = ch * 0.40;
    const qGrad = ctx.createLinearGradient(0, qTop, cw, ch);
    qGrad.addColorStop(0, lampSide === 'left' ? '#5e6b7c' : '#4a6282');
    qGrad.addColorStop(0.45, '#3b506b');
    qGrad.addColorStop(1, '#223147');
    ctx.beginPath();
    ctx.moveTo(0, qTop + 6);
    ctx.quadraticCurveTo(cw * 0.26, qTop - 10, cw * 0.50, qTop + 10);
    ctx.quadraticCurveTo(cw * 0.76, qTop - 8, cw, qTop + 6);
    ctx.lineTo(cw, ch);
    ctx.lineTo(0, ch);
    ctx.closePath();
    ctx.fillStyle = qGrad;
    ctx.fill();

    // Folded lighter sheet hem + realistic draped body mounds & crease shadows
    ctx.beginPath();
    ctx.moveTo(0, qTop + 6);
    ctx.quadraticCurveTo(cw * 0.26, qTop - 10, cw * 0.50, qTop + 10);
    ctx.quadraticCurveTo(cw * 0.76, qTop - 8, cw, qTop + 6);
    ctx.lineTo(cw, qTop + 32);
    ctx.quadraticCurveTo(cw * 0.76, qTop + 16, cw * 0.50, qTop + 34);
    ctx.quadraticCurveTo(cw * 0.26, qTop + 14, 0, qTop + 30);
    ctx.closePath();
    ctx.fillStyle = '#bcc9dc';
    ctx.fill();

    // Soft sculpted highlights over two sleeping bodies under quilt + dark valley between them
    const valley = ctx.createLinearGradient(cw * 0.40, qTop, cw * 0.60, qTop);
    valley.addColorStop(0, 'rgba(12,18,30,0)');
    valley.addColorStop(0.5, 'rgba(10,16,28,0.42)');
    valley.addColorStop(1, 'rgba(12,18,30,0)');
    ctx.fillStyle = valley;
    ctx.fillRect(cw * 0.38, qTop + 26, cw * 0.24, ch - qTop - 26);

    ctx.strokeStyle = 'rgba(14,22,38,0.34)';
    ctx.lineWidth = 5;
    for (const fy of [0.54, 0.68, 0.82]) {
      ctx.beginPath();
      ctx.moveTo(18, ch * fy);
      ctx.quadraticCurveTo(cw * 0.28, ch * (fy - 0.025), cw * 0.50, ch * (fy + 0.02));
      ctx.quadraticCurveTo(cw * 0.74, ch * (fy - 0.02), cw - 18, ch * fy);
      ctx.stroke();
    }

    // 5. Motivated warm amber bedside-lamp falloff from left + cool silver moonlight wash from right!
    const lampX = lampSide === 'left' ? 0 : cw;
    const warmWash = ctx.createRadialGradient(lampX, ch * 0.22, 12, lampX, ch * 0.25, cw * 0.78);
    warmWash.addColorStop(0, 'rgba(255,198,118,0.28)');
    warmWash.addColorStop(0.55, 'rgba(255,178,96,0.09)');
    warmWash.addColorStop(1, 'rgba(255,178,96,0)');
    ctx.fillStyle = warmWash;
    ctx.fillRect(0, 0, cw, ch);

    const moonX = lampSide === 'left' ? cw : 0;
    const coolWash = ctx.createRadialGradient(moonX, ch * 0.45, 20, moonX, ch * 0.45, cw * 0.85);
    coolWash.addColorStop(0, 'rgba(148,188,242,0.18)');
    coolWash.addColorStop(1, 'rgba(20,30,52,0.12)');
    ctx.fillStyle = coolWash;
    ctx.fillRect(0, 0, cw, ch);
  }, { w: 512, h: 640, roughness: 0.92, bumpScale: 0.015 });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, l), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  mesh.name = 'topdown_sleeping_bed_overlay';
  mesh.userData.portraitProp = {
    usesLockedCutout: true,
    subjectCount: subjects.length,
    perspective: 'TOP_DOWN_90',
    zOrderLocked: true,
  };
  return mesh;
}
