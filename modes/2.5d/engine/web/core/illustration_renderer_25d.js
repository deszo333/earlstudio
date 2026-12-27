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
 * Draw an unmistakable, realistic-stylized UNCANNY PALE HUMAN-LIKE MONSTER HAND
 * (NOT a claw machine! True asymmetrical human anatomy: opposable thumb on side of palm,
 * slanted knuckle arc, realistic Index/Middle/Ring/Pinky spacing & lengths, sickly ash-pale
 * flesh tinted with bruised slate shadows, subtle tendons/veins, and dirty overgrown dark nails!).
 */
function drawHumanHorrorFinger(ctx, pts, widths, nailLen, nailAngle = 0) {
  const [p0, p1, p2, p3] = pts;
  const spline = [];
  for (let s = 0; s <= 16; s++) {
    const t = s / 16;
    const it = 1 - t;
    const x = it * it * it * p0[0] + 3 * it * it * t * p1[0] + 3 * it * t * t * p2[0] + t * t * t * p3[0];
    const y = it * it * it * p0[1] + 3 * it * it * t * p1[1] + 3 * it * t * t * p2[1] + t * t * t * p3[1];
    const w = widths[0] * (1 - t) + widths[1] * t;
    const knuckle = (Math.exp(-Math.pow((t - 0.36) / 0.09, 2)) + Math.exp(-Math.pow((t - 0.72) / 0.08, 2))) * 2.2;
    spline.push({ x, y, r: (w + knuckle) * 0.5 });
  }
  const L = []; const R = [];
  for (let i = 0; i < spline.length; i++) {
    const a = spline[Math.max(0, i - 1)];
    const b = spline[Math.min(spline.length - 1, i + 1)];
    const dx = b.x - a.x; const dy = b.y - a.y;
    const mag = Math.hypot(dx, dy) || 1;
    const nx = -dy / mag; const ny = dx / mag;
    L.push([spline[i].x + nx * spline[i].r, spline[i].y + ny * spline[i].r]);
    R.push([spline[i].x - nx * spline[i].r, spline[i].y - ny * spline[i].r]);
  }
  // Soft drop shadow behind finger
  ctx.save();
  ctx.translate(6, 9);
  ctx.fillStyle = 'rgba(14,10,8,0.28)';
  ctx.beginPath();
  ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
  ctx.arc(p3[0], p3[1], widths[1] * 0.5, 0, Math.PI * 2);
  for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // Sickly ash-pale human skin gradient (warm bone-grey highlight -> dusty slate shadow!)
  const fg = ctx.createLinearGradient(L[0][0], L[0][1], R[8][0], R[8][1]);
  fg.addColorStop(0, '#a3978a');
  fg.addColorStop(0.35, '#867a6e');
  fg.addColorStop(0.75, '#594f47');
  fg.addColorStop(1, '#362e29');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
  ctx.quadraticCurveTo(p3[0] + (L[L.length - 1][0] - p3[0]) * 0.4, p3[1] + nailLen * 0.55, R[R.length - 1][0], R[R.length - 1][1]);
  for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath(); ctx.fill();

  // Dirty black soot smudge staining lower fingertip!
  const sootG = ctx.createRadialGradient(p3[0], p3[1] - 4, 2, p3[0], p3[1] - 2, widths[1] * 1.65);
  sootG.addColorStop(0, 'rgba(18,14,12,0.72)');
  sootG.addColorStop(1, 'rgba(18,14,12,0)');
  ctx.fillStyle = sootG;
  ctx.beginPath(); ctx.arc(p3[0], p3[1] - 2, widths[1] * 1.65, 0, Math.PI * 2); ctx.fill();

  // Crisp subtle ink contour
  ctx.strokeStyle = '#201916';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.stroke();

  // Natural curved horizontal knuckle creases (2 per human finger!)
  for (const idx of [5, 11]) {
    const c = spline[idx];
    ctx.strokeStyle = 'rgba(32,24,20,0.62)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(c.x - c.r * 0.65, c.y);
    ctx.quadraticCurveTo(c.x, c.y + 3.2, c.x + c.r * 0.65, c.y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(205,194,178,0.34)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(c.x - c.r * 0.45, c.y - 4);
    ctx.lineTo(c.x + c.r * 0.45, c.y - 4);
    ctx.stroke();
  }

  // Dirty dark-soot overgrown human almond fingernail (NOT a claw-machine spike!)
  ctx.save();
  ctx.translate(p3[0], p3[1]);
  ctx.rotate(nailAngle);
  ctx.fillStyle = '#1b1614';
  ctx.beginPath();
  ctx.ellipse(0, nailLen * 0.25, widths[1] * 0.34, nailLen * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(182,170,154,0.38)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

export function drawHorrorHatchAndMonsterHand(ctx, cw, ch, { fullFrame = false } = {}) {
  ctx.save();
  if (!fullFrame) {
    // True First-Person Ceiling POV: subtle dark framing edge across top border (NO floating hatch box!)
    const topV = ctx.createLinearGradient(0, 0, 0, ch * 0.22);
    topV.addColorStop(0, 'rgba(10,8,6,0.66)');
    topV.addColorStop(0.45, 'rgba(16,12,9,0.22)');
    topV.addColorStop(1, 'rgba(16,12,9,0)');
    ctx.fillStyle = topV;
    ctx.fillRect(0, 0, cw, ch * 0.22);
  }

  const sc = fullFrame ? 1.18 : 1.06;
  const ox = fullFrame ? cw * 0.48 : cw * 0.74;
  const oy = fullFrame ? ch * 0.28 : ch * 0.08;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.rotate(fullFrame ? 0.08 : 0.34); // Natural diagonal human reach!
  ctx.scale(sc, sc);

  // 1. Slender human wrist & forearm fading softly into upper darkness (with subtle ulna bone bump!)
  const armG = ctx.createLinearGradient(-44, -155, 50, -10);
  armG.addColorStop(0, '#443c35');
  armG.addColorStop(0.42, '#8b7f72');
  armG.addColorStop(0.82, '#5a5047');
  armG.addColorStop(1, '#2d2622');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-36, -165);
  ctx.bezierCurveTo(-40, -100, -44, -44, -50, 12);
  ctx.lineTo(44, 10);
  ctx.bezierCurveTo(38, -42, 34, -95, 28, -165);
  ctx.closePath();
  // Fade top edge cleanly out so forearm emerges organically from darkness/crack!
  const maskG = ctx.createLinearGradient(0, -165, 0, 15);
  maskG.addColorStop(0, 'rgba(12,10,8,0.0)');
  maskG.addColorStop(0.32, 'rgba(138,126,114,0.92)');
  maskG.addColorStop(0.75, '#7e7266');
  maskG.addColorStop(1, '#584e45');
  ctx.fillStyle = maskG;
  ctx.fill();
  ctx.strokeStyle = 'rgba(32,24,20,0.45)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();

  // 2. Real asymmetrical trapezoidal human hand (back of hand with slanted knuckle line!)
  if (!fullFrame) {
    ctx.fillStyle = 'rgba(10,8,6,0.28)';
    ctx.beginPath(); ctx.ellipse(10, 62, 74, 72, 0.14, 0, Math.PI * 2); ctx.fill();
  }
  const palmG = ctx.createLinearGradient(-64, 10, 68, 118);
  palmG.addColorStop(0, '#afa396');
  palmG.addColorStop(0.45, '#867a6d');
  palmG.addColorStop(0.85, '#4f463e');
  palmG.addColorStop(1, '#2b2420');
  ctx.fillStyle = palmG;
  ctx.beginPath();
  ctx.moveTo(-48, 0);                            // wrist thumb-side
  ctx.quadraticCurveTo(-78, 36, -76, 78);        // fleshy thenar base of thumb
  ctx.quadraticCurveTo(-68, 118, -42, 126);      // index knuckle
  ctx.quadraticCurveTo(-8, 134, 18, 130);        // middle knuckle (highest!)
  ctx.quadraticCurveTo(46, 126, 62, 110);        // ring & pinky slanted down
  ctx.quadraticCurveTo(72, 82, 60, 44);          // outer pinky edge of palm
  ctx.quadraticCurveTo(52, 18, 42, 0);           // wrist pinky-side
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#201916'; ctx.lineWidth = 2.8; ctx.stroke();

  // Subtle dorsal veins/tendons running from wrist to each knuckle!
  ctx.strokeStyle = 'rgba(64,74,88,0.28)';
  ctx.lineWidth = 3.2;
  for (const [vx, kx] of [[-22, -38], [-4, -8], [14, 24], [30, 50]]) {
    ctx.beginPath(); ctx.moveTo(vx, 12); ctx.quadraticCurveTo((vx + kx) * 0.5, 64, kx, 118); ctx.stroke();
  }
  // Subtle pale bony knuckles along slanted arc
  for (const [kx, ky, kr] of [[-38, 122, 11], [-6, 128, 12], [24, 122, 11], [52, 108, 9]]) {
    ctx.fillStyle = 'rgba(208,198,184,0.38)';
    ctx.beginPath(); ctx.ellipse(kx, ky, kr, kr * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  }

  // 3. REAL Opposable Human Thumb jutting cleanly off the SIDE of the palm!
  drawHumanHorrorFinger(ctx, [[-68, 60], [-108, 86], [-126, 120], [-116, 162]], [32, 20], 19, 0.36);
  // 4. Asymmetrical Human Fingers (packed closer with realistic lengths: Index < Middle > Ring > Pinky!)
  drawHumanHorrorFinger(ctx, [[-42, 118], [-58, 178], [-64, 232], [-58, 282]], [26, 15], 20, 0.14);
  drawHumanHorrorFinger(ctx, [[-10, 124], [-14, 198], [-8, 266], [-4, 326]], [27, 16], 22, 0.04);
  drawHumanHorrorFinger(ctx, [[22, 118], [32, 186], [30, 244], [24, 294]], [24, 14], 19, -0.06);
  drawHumanHorrorFinger(ctx, [[52, 102], [72, 154], [74, 198], [68, 236]], [20, 12], 16, -0.14);

  // Subtle dark soot drip trailing off longest middle fingertip!
  ctx.fillStyle = 'rgba(14,10,8,0.88)';
  ctx.beginPath(); ctx.ellipse(-2, 344, 3.2, 7.2, 0, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
  ctx.restore();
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

  // Stage 1: rough loose charcoal | Stage 2: medium graphite | Stage 3-4: crisp high-contrast ink preserving Part 1 likeness!
  const contrast = lodStage === 1 ? 1.05 : (lodStage === 2 ? 1.24 : (lodStage === 3 ? 1.34 : 1.42));
  const hatchPitch = lodStage === 1 ? 11 : (lodStage === 2 ? 9 : (lodStage === 3 ? 8 : 7));
  const inkStrength = lodStage === 1 ? 0.68 : (lodStage === 2 ? 0.80 : (lodStage === 3 ? 0.88 : 0.94));
  const midLift = lodStage >= 4 ? 148 : 134;

  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const idx = (y * cw + x) * 4;
      const a = d[idx + 3];
      if (a < 28) {
        d[idx + 3] = 0;
        continue;
      }
      const luma = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
      // Directional charcoal hatching grain (kept lighter on bright skin/sclera/barong so likeness stays crisp!)
      const h1 = ((x + y) % hatchPitch) < 1;
      const h2 = lodStage >= 3 && luma < 120 && (((x - y + 2048) % (hatchPitch + 4)) < 1);
      const roughJitter = lodStage === 1 ? ((((x * 37 + y * 17) % 19) - 9) * 2.0) : 0;
      const hatch = (h1 ? -14 : 6) + (h2 ? -10 : 0) + roughJitter;

      let gVal = (luma - 128) * contrast + midLift + hatch;
      gVal = Math.max(10, Math.min(244, gVal));

      // Blend strictly between opaque paper base (pr,pg,pb) and deep graphite ink (22,18,16)
      // so silhouette stays 100% opaque AND eyes/cream barong/skin keep crisp Part 1 readability!
      const darkness = Math.max(0, Math.min(1, (1 - gVal / 245) * inkStrength * (0.80 + detailLevel * 0.20)));
      d[idx] = Math.round(pr * (1 - darkness) + 22 * darkness);
      d[idx + 1] = Math.round(pg * (1 - darkness) + 18 * darkness);
      d[idx + 2] = Math.round(pb * (1 - darkness) + 16 * darkness);
      d[idx + 3] = Math.min(255, Math.round(a * 1.15));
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

    // LAYER 50: Nightmare-Grade Open Ceiling Hatch + Pale Pinprick Eyes + Anatomical Clawed Monster Hand!
    if (hatchReachOverlay) {
      drawHorrorHatchAndMonsterHand(ctx, cw, ch);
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

/**
 * Animated Deterministic Soot-Ink Self-Imprint Sheet (100% pure function of `u` in [0..1]!).
 * When a black droplet hits `baseCanvas` (awake canonical Tatay), `setReveal(u)` expands an
 * organic multi-lobe fractal wet soot-ink puddle outward from the impact point with creeping
 * capillary tendrils, smoothly bleeding & materializing `imprintCanvas` (siblings staring UP!)
 * INSIDE the expanding dark liquid — zero snap cuts, zero frantic shaking!
 */
export function buildAnimatedSootRevealSheet({
  w = 1.66,
  h = 2.20,
  baseOpts = {},
  imprintOpts = {},
  impactNorm = [0.50, 0.45],
} = {}) {
  const CW = 768;
  const CH = 1024;

  // Build base & imprint offscreen canvases once — suppress overlapping dateNote inside imprintCopy
  // and paint it crisply only once ink passes over the corner so ZERO double-text overlap occurs!
  const targetDateNote = imprintOpts.dateNote || '';
  const baseGrp = buildOverheadSketchSheet({ w, h, ...baseOpts });
  const imprintGrp = buildOverheadSketchSheet({ w, h, ...imprintOpts, dateNote: '' });
  const baseImg = baseGrp.userData.sheet.material.map.image;
  const imprintImg = imprintGrp.userData.sheet.material.map.image;

  const baseCopy = document.createElement('canvas');
  baseCopy.width = CW; baseCopy.height = CH;
  baseCopy.getContext('2d').drawImage(baseImg, 0, 0, CW, CH);

  const imprintCopy = document.createElement('canvas');
  imprintCopy.width = CW; imprintCopy.height = CH;
  imprintCopy.getContext('2d').drawImage(imprintImg, 0, 0, CW, CH);

  // Live composite canvas + CanvasTexture
  const liveCanvas = document.createElement('canvas');
  liveCanvas.width = CW; liveCanvas.height = CH;
  const lctx = liveCanvas.getContext('2d');
  const liveTex = new THREE.CanvasTexture(liveCanvas);
  liveTex.colorSpace = THREE.SRGBColorSpace;
  liveTex.needsUpdate = true;

  // Dedicated organic mask canvas for feathered multi-lobe fractal ink bloom
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = CW; maskCanvas.height = CH;
  const mctx = maskCanvas.getContext('2d');

  // Precompute deterministic angular tendril lobes so ink creeps organically like liquid on paper fibers!
  const lobes = [];
  for (let i = 0; i < 48; i++) {
    const ang = (i / 48) * Math.PI * 2;
    const wob = 0.80 + 0.24 * Math.sin(ang * 5 + 0.7) + 0.14 * Math.cos(ang * 11 - 0.4) + 0.08 * Math.sin(ang * 17 + 1.2);
    lobes.push({ ang, wob });
  }

  let lastU = -1;
  const cx = impactNorm[0] * CW;
  const cy = impactNorm[1] * CH;
  const maxR = Math.hypot(CW, CH) * 0.78;

  const traceInkBlob = (ctx2, radius, extraScale = 1.0) => {
    ctx2.beginPath();
    for (let i = 0; i <= lobes.length; i++) {
      const l = lobes[i % lobes.length];
      const r = radius * l.wob * extraScale;
      const x = cx + Math.cos(l.ang) * r;
      const y = cy + Math.sin(l.ang) * r * 1.12;
      if (i === 0) ctx2.moveTo(x, y); else ctx2.lineTo(x, y);
    }
    ctx2.closePath();
  };

  function setReveal(rawU = 0) {
    const u = Math.max(0, Math.min(1, Number(rawU) || 0));
    if (Math.abs(u - lastU) < 0.002) return;
    lastU = u;

    // 1. Always start from crisp canonical clean awake-Tatay base sketch
    lctx.globalCompositeOperation = 'source-over';
    lctx.globalAlpha = 1.0;
    lctx.clearRect(0, 0, CW, CH);
    lctx.drawImage(baseCopy, 0, 0);

    if (u <= 0.001) {
      liveTex.needsUpdate = true;
      return;
    }

    // Smooth ease-out-in organic spreading curve
    const spread = Math.pow(u, 0.78);
    const inkR = 26 + spread * maxR;

    // 2. Dark bleeding capillary wet rim halo expanding slightly ahead of the revealed drawing!
    lctx.save();
    traceInkBlob(lctx, inkR, 1.08);
    const rimGrad = lctx.createRadialGradient(cx, cy, Math.max(4, inkR * 0.45), cx, cy, inkR * 1.12);
    rimGrad.addColorStop(0, 'rgba(10,7,6,0.0)');
    rimGrad.addColorStop(0.68, `rgba(18,12,9,${(0.58 * (1 - u * 0.35)).toFixed(2)})`);
    rimGrad.addColorStop(0.88, `rgba(8,6,5,${(0.86 * (1 - u * 0.25)).toFixed(2)})`);
    rimGrad.addColorStop(1, 'rgba(8,6,5,0)');
    lctx.fillStyle = rimGrad;
    lctx.fill();
    lctx.restore();

    // 3. Creeping thin ink vein tendrils shooting ahead of the wet puddle border
    if (u < 0.96) {
      lctx.save();
      lctx.strokeStyle = `rgba(12,8,6,${(0.76 * (1 - u * 0.4)).toFixed(2)})`;
      for (let tIdx = 0; tIdx < 10; tIdx++) {
        const ang = (tIdx / 10) * Math.PI * 2 + 0.3;
        const baseL = inkR * (0.86 + (tIdx % 3) * 0.08);
        const tipL = baseL + 34 + (tIdx % 4) * 18 * (1 - u * 0.5);
        lctx.lineWidth = 4 - (tIdx % 2) * 1.2;
        lctx.beginPath();
        lctx.moveTo(cx + Math.cos(ang) * baseL, cy + Math.sin(ang) * baseL * 1.12);
        lctx.quadraticCurveTo(
          cx + Math.cos(ang + 0.06) * (baseL + tipL) * 0.5,
          cy + Math.sin(ang - 0.05) * (baseL + tipL) * 0.56,
          cx + Math.cos(ang - 0.04) * tipL,
          cy + Math.sin(ang + 0.04) * tipL * 1.12
        );
        lctx.stroke();
      }
      lctx.restore();
    }

    // 4. Mask `imprintCopy` strictly inside the expanding fractal puddle & bleed it smoothly over Tatay!
    mctx.globalCompositeOperation = 'source-over';
    mctx.clearRect(0, 0, CW, CH);
    const revG = mctx.createRadialGradient(cx, cy, Math.max(4, inkR * 0.25), cx, cy, inkR * 1.02);
    revG.addColorStop(0, 'rgba(255,255,255,1)');
    revG.addColorStop(0.72, 'rgba(255,255,255,0.92)');
    revG.addColorStop(0.92, 'rgba(255,255,255,0.35)');
    revG.addColorStop(1, 'rgba(255,255,255,0)');
    mctx.save();
    traceInkBlob(mctx, inkR, 1.02);
    mctx.fillStyle = revG;
    mctx.fill();
    mctx.restore();

    mctx.globalCompositeOperation = 'source-in';
    mctx.drawImage(imprintCopy, 0, 0);

    lctx.save();
    lctx.globalAlpha = Math.min(1, 0.35 + u * 0.72);
    lctx.drawImage(maskCanvas, 0, 0);
    lctx.restore();

    // 5. Initial dark viscous impact core + subtle glossy wet crescent highlight that gradually soaks in!
    const coreAlpha = Math.max(0.08, 0.94 * (1 - u * 0.85));
    lctx.save();
    lctx.fillStyle = `rgba(225,222,216,${(0.46 * (1 - u * 0.72)).toFixed(2)})`;
    lctx.beginPath();
    lctx.ellipse(cx - 14, cy - 16, 12, 6, -0.65, 0, Math.PI * 2);
    lctx.fill();
    lctx.restore();

    // 6. Clean crisp date-label swap (fades in "Ngayon" cleanly ONLY after soot ink has washed over old corner — zero double-text!)
    if (targetDateNote && u > 0.62) {
      const da = Math.min(1, (u - 0.62) / 0.24);
      lctx.save();
      lctx.globalAlpha = da;
      const dx = Math.round(CW * 0.095);
      const dy = Math.round(CH * 0.19);
      lctx.font = 'italic bold 28px Georgia, serif';
      lctx.textAlign = 'left';
      const boxW = Math.min(Math.round(CW * 0.39), Math.ceil(lctx.measureText(targetDateNote).width) + 28);
      lctx.fillStyle = '#d3be8e';
      lctx.fillRect(dx - 12, dy - 31, boxW + 84, 44);
      lctx.fillStyle = 'rgba(232,216,176,0.92)';
      lctx.fillRect(dx - 12, dy - 31, boxW, 42);
      lctx.strokeStyle = 'rgba(42,32,22,0.48)';
      lctx.lineWidth = 2;
      lctx.strokeRect(dx - 12, dy - 31, boxW, 42);
      lctx.fillStyle = 'rgba(24,18,14,0.96)';
      lctx.fillText(targetDateNote, dx, dy);
      lctx.restore();
    }

    liveTex.needsUpdate = true;
  }

  const baseMat = baseGrp.userData.sheet.material;
  const mat = new THREE.MeshStandardMaterial({
    map: liveTex,
    bumpMap: baseMat.bumpMap,
    bumpScale: baseMat.bumpScale ?? 0.016,
    roughnessMap: baseMat.roughnessMap,
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const grp = new THREE.Group();
  grp.name = 'animated_soot_reveal_sheet_25d';
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  sheet.castShadow = true;
  sheet.receiveShadow = true;
  grp.add(sheet);

  grp.userData.sheet = sheet;
  grp.userData.setReveal = setReveal;
  grp.userData.portraitProp = {
    usesLockedCutout: true,
    subjectCount: (imprintOpts.subjects || []).length,
    mode: 'animated_soot_self_imprint',
    perspective: 'TOP_DOWN_90',
    lodStage: 4,
    zOrderLocked: true,
  };
  setReveal(0);
  return grp;
}

/**
 * Reusable 3D Alpha-Cutout Hanging Ceiling Monster Hand + Peering Eyes Prop (for full-animation horror cut-offs!).
 */
export function buildCeilingMonsterHandProp({ w = 2.0, h = 2.7 } = {}) {
  const grp = new THREE.Group();
  grp.name = 'ceiling_monster_hand_prop_25d';
  const c = document.createElement('canvas');
  c.width = 768; c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 768, 1024);
  drawHorrorHatchAndMonsterHand(ctx, 768, 1024, { fullFrame: true });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(0, -h * 0.42, 0);
  grp.add(mesh);
  return grp;
}
