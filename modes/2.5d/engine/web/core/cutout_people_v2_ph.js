/**
 * Earl Studio (2.5D Mode) — HITL v2 Authentic Filipino (PH) People Candidates (DP25-002)
 *
 * 5 genuinely distinct 2.5D Paper-Cutout styles crafted with authentic Filipino features:
 *   - Warm kayumanggi / morena / moreno skin tones & natural warm blush
 *   - Expressive warm dark-brown Pinoy eyes (zero neon/purple anime irises)
 *   - Soft rounded natural Filipino nose & fuller expressive brows
 *   - Thick dark-espresso Pinoy hair (messy pusod + wisps, wavy black hair, clean barbers cut, nanay bun)
 *   - Authentic PH outfits: floral daster, oversized pambahay tee + shorts, office polo + lanyard, hoodie, tsinelas
 *   - ZERO pink tongues (#18181f cavity + #f8fafc teeth only)
 *   - True alpha-tested silhouette castShadow + grounded foot contact shadow at y = 0
 *
 * Styles:
 *   1. P1_storyahe_ph       — Upgraded PH Bold Cartoon Cutout (thick espresso outline, viral Pinoy charm)
 *   2. P2_pinoy_chibi_cel   — PH Stylized Chibi-Anime Cel (messy pusod wisps, warm brown jewel eyes, 2-tone cel)
 *   3. P3_komiks_drama      — Modern Pinoy Komiks / Webtoon Cutout (tall expressive proportions, realistic drama)
 *   4. P4_soft_storybook_ph — Soft Painted PH Storybook (warm umber colored linework, cozy painterly gradients)
 *   5. P5_bold_graphic_ph   — Clean Graphic Modern 2D PH (stylized Pixar-2D shapes + baked golden rim light for E3)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';

const CW = 1024;
const CH = 1536;

export const ORIENTATION_ENUM = Object.freeze(['FRONT', 'THREE_QUARTER', 'BACK_OTS']);
export const POSE_ENUM = Object.freeze([
  'IDLE_COUNTER',
  'WALK_3Q',
  'SIP_AT_MOUTH',
  'HOLD_FORK_BITE',
  'TOAST_RAISE',
  'PLACE_BILL',
  'DOOR_OPEN_STEP',
  'LEAN_SUSPICIOUS',
  'SIGH_SLUMP',
  'WIPING_COUNTER',
  'QUEUE_CHAT_HOLDING_CUP',
]);

// Authentic Filipino role presets with strong visual character distinction
export const PH_ROLES = {
  ate: {
    skinHex: '#dc9f74',
    skinShade: '#b87a50',
    hairHex: '#1b1413',
    hairStyle: 'messy_pusod',
    outfit: 'pambahay_tee',
    topHex: '#e8dfcf',
    pantsHex: '#334155',
    footwear: 'tsinelas',
    ageGroup: 'adult',
    gender: 'female',
    faceShape: 'soft_oval',
    earrings: 'gold_stud',
    shoulderScale: 0.98,
  },
  kuya: {
    skinHex: '#c6885b',
    skinShade: '#9e643d',
    hairHex: '#181312',
    hairStyle: 'barbers_part',
    outfit: 'street_hoodie',
    topHex: '#991b1b',
    pantsHex: '#1f2937',
    footwear: 'sneakers',
    ageGroup: 'adult',
    gender: 'male',
    faceShape: 'square_jaw',
    shoulderScale: 1.07,
  },
  nanay: {
    skinHex: '#d3976c',
    skinShade: '#ae724a',
    hairHex: '#231b19',
    hairStyle: 'nanay_bun',
    outfit: 'floral_daster',
    topHex: '#7c3aed',
    accentHex: '#fde68a',
    pantsHex: '#5b21b6',
    footwear: 'tsinelas',
    ageGroup: 'elder',
    gender: 'female',
    faceShape: 'warm_round',
    earrings: 'pearl',
    glasses: true,
    ageLines: true,
    shoulderScale: 1.0,
  },
  tatay: {
    skinHex: '#bc7c50',
    skinShade: '#935a34',
    hairHex: '#221c1a',
    hairStyle: 'tatay_short',
    outfit: 'office_polo',
    topHex: '#3b6ea5',
    pantsHex: '#334155',
    footwear: 'tsinelas',
    ageGroup: 'elder',
    gender: 'male',
    faceShape: 'square_jaw',
    mustache: true,
    ageLines: true,
    shoulderScale: 1.12,
  },
  bata: {
    skinHex: '#e3ab82',
    skinShade: '#bf845a',
    hairHex: '#1b1413',
    hairStyle: 'bata_bangs',
    outfit: 'sando_shorts',
    topHex: '#f59e0b',
    pantsHex: '#2563eb',
    footwear: 'tsinelas',
    ageGroup: 'child',
    gender: 'female',
    faceShape: 'chubby',
    shoulderScale: 0.92,
  },
};

/**
 * Canonical 2.5D PH Hairstyle Catalog with explicit gender metadata (prevents F-007!).
 * Always verify hairStyle matches actor gender unless allowCrossGenderHair: true.
 */
export const PH_HAIR_CATALOG = {
  // Female styles
  messy_pusod: { gender: 'female', desc: 'Messy Pinay bun (pusod) with loose nape wisps' },
  nanay_bun: { gender: 'female', desc: 'Classic Nanay top bun with subtle silver streak' },
  long_wavy: { gender: 'female', desc: 'Long flowing wavy dark hair past shoulders' },
  bata_bangs: { gender: 'female', desc: 'Female side pigtails with red #ef4444 hair ties — DO NOT use on boys!' },
  bob_cut: { gender: 'female', desc: 'Neat chin-length Filipino bob with soft side sweep' },
  high_ponytail: { gender: 'female', desc: 'Lively high ponytail with hair tie & swaying tail' },
  lola_wave: { gender: 'female', desc: 'Elder Lola short softly waved bob with silver streaks' },
  // Male styles
  barbers_part: { gender: 'male', desc: 'Clean Filipino barbers side-part' },
  tatay_short: { gender: 'male', desc: 'Classic Tatay neat short cut with silver temple streaks' },
  boy_crop: { gender: 'male', desc: 'Short tousled Filipino boy crop (great for kids!)' },
  teen_fade: { gender: 'male', desc: 'Modern neat Pinoy teen taper fade with textured top' },
  // Unisex styles
  curly_kulot: { gender: 'unisex', desc: 'Natural Pinoy wavy/curly kulot crown' },
};

export function validateHairGender(hairStyle, gender) {
  const entry = PH_HAIR_CATALOG[hairStyle];
  if (!entry || !gender || entry.gender === 'unisex') return null;
  if (entry.gender !== gender) {
    return { hairStyle, expectedGender: entry.gender, actualGender: gender, desc: entry.desc };
  }
  return null;
}

/**
 * Emotion-Gated Blink Table (Engine v5 — eliminates D06 joyful ^ ^ blinks in grief/horror!).
 * Hard-forbids upward happy blink arcs outside `happy` / `warm` expressions.
 */
export function getBlinkStyleForExpr(expr = 'neutral') {
  const e = String(expr || 'neutral').toLowerCase();
  if (e === 'happy' || e === 'warm') return 'happy_arc';
  if (e === 'scared' || e === 'shocked' || e === 'angry') return 'tense_flat';
  return 'downward_lid';
}

/**
 * Pure deterministic walk/run kinematics solver (ZERO frame-to-frame mutable state!).
 * Ties stride phase directly to actual world displacement (anti-foot-sliding) and derives
 * 3/4 walkDir + facing flipX analytically from shot start->end velocity.
 */
export function computeWalkState(pf = [0, 0, 0], pt = [0, 0, 0], rawU = 0, dur = 1.0, opts = {}) {
  const dx = (pt[0] ?? 0) - (pf[0] ?? 0);
  const dz = (pt[2] ?? 0) - (pf[2] ?? 0);
  const totalDist = Math.hypot(dx, dz);
  const distTraveled = totalDist * Math.max(0, Math.min(1, rawU));
  const speed = totalDist / Math.max(0.05, dur);
  const isRun = Boolean(opts.isRun);
  const strideMeters = opts.strideMeters ?? (isRun ? 1.05 : 0.72);
  const walkPhase = totalDist > 0.05
    ? (distTraveled / strideMeters) * Math.PI * 2
    : (opts.t || 0) * (isRun ? 11.5 : 7.0);
  // 3/4 directional cue (-1..+1): positive = moving toward actor's facing direction
  const autoFlipX = opts.flipX !== undefined ? Boolean(opts.flipX) : (dx < -0.14);
  const lateralRatio = totalDist > 0.08 ? Math.abs(dx) / totalDist : 0;
  // In local canvas space, actor faces right (+1) when unflipped and mirror-right when flipped
  const walkDir = totalDist > 0.08 ? Math.min(1, 0.35 + lateralRatio * 0.65) : 0;
  return {
    walkPhase,
    walkDir,
    speed: Math.max(0.4, Math.min(2.4, speed || 1.0)),
    flipX: autoFlipX,
    totalDist,
    distTraveled,
  };
}

/**
 * Deterministic 2-segment planar IK solver (upper arm -> elbow -> wrist, thigh -> knee -> ankle).
 * Parallel-worker safe: pure function of endpoints and segment lengths.
 */
function solve2SegJoint(ax, ay, bx, by, L1, L2, bendSign = 1) {
  const dx = bx - ax;
  const dy = by - ay;
  const maxReach = Math.max(1e-3, L1 + L2 - 2);
  const minReach = Math.abs(L1 - L2) + 2;
  const d = Math.max(minReach, Math.min(maxReach, Math.hypot(dx, dy) || 1));
  const ux = dx / (Math.hypot(dx, dy) || 1);
  const uy = dy / (Math.hypot(dx, dy) || 1);
  const cosA = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  // Perpendicular vector rotated by bendSign
  const px = -uy * bendSign;
  const py = ux * bendSign;
  return [ax + ux * L1 * cosA + px * L1 * sinA, ay + uy * L1 * cosA + py * L1 * sinA];
}

function draw2SegLimb(ctx, sx, sy, ex, ey, hx, hy, w, fill, stroke, lw, shadeCol = null) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (lw > 0) {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.lineTo(hx, hy);
    ctx.lineWidth = w + lw * 2;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.lineTo(hx, hy);
  ctx.lineWidth = w;
  ctx.strokeStyle = fill;
  ctx.stroke();
  if (shadeCol) {
    ctx.beginPath();
    ctx.moveTo(sx + 3, sy + 4);
    ctx.lineTo(ex + 3, ey + 4);
    ctx.lineTo(hx + 3, hy + 4);
    ctx.lineWidth = w * 0.28;
    ctx.strokeStyle = shadeCol;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Expressive H1-boldness articulated hands (replaces plain circular mitten balls).
 * Shapes: 'relaxed' | 'open' | 'point' | 'wave' | 'grip' | 'fist' | 'cover_face'
 * RATIONALE: Keeps thick #241715 14px outer silhouette so hands stay razor-clear on phones.
 */
function drawPHHand(ctx, x, y, angle, shape, size, fill, ink, lw, side = 1, knuckleTension = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (side < 0) ctx.scale(1, -1); // mirror thumb side cleanly

  const r = size;
  const innerLw = Math.max(4.5, lw * 0.56);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.fillStyle = fill;
  ctx.strokeStyle = ink;

  const strokeAndFill = () => {
    if (lw > 0) {
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    ctx.fill();
  };

  const drawFingerCapsule = (fx0, fy0, fx1, fy1, fw) => {
    if (lw > 0) {
      ctx.beginPath();
      ctx.moveTo(fx0, fy0);
      ctx.lineTo(fx1, fy1);
      ctx.lineWidth = fw + lw * 1.45;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(fx0, fy0);
    ctx.lineTo(fx1, fy1);
    ctx.lineWidth = fw;
    ctx.strokeStyle = fill;
    ctx.stroke();
  };

  if (shape === 'point') {
    // Extended index finger + compact curled palm & thumb
    drawFingerCapsule(r * 0.35, -r * 0.22, r * 1.55, -r * 0.28, r * 0.48);
    // Thumb bump tucked up
    ctx.beginPath();
    ctx.ellipse(r * 0.12, -r * 0.62, r * 0.44, r * 0.28, -0.5, 0, Math.PI * 2);
    strokeAndFill();
    // Main curled palm
    ctx.beginPath();
    ctx.ellipse(0, 0.08 * r, r * 0.88, r * 0.72, 0, 0, Math.PI * 2);
    strokeAndFill();
    // Subtle curled finger crease lines
    ctx.strokeStyle = ink;
    ctx.lineWidth = innerLw;
    ctx.beginPath();
    ctx.moveTo(r * 0.15, r * 0.24);
    ctx.lineTo(r * 0.52, r * 0.24);
    ctx.moveTo(r * 0.10, r * 0.48);
    ctx.lineTo(r * 0.44, r * 0.48);
    ctx.stroke();
  } else if (shape === 'wave' || shape === 'open') {
    const spread = shape === 'wave' ? 1.18 : 0.92;
    // 4 fanned expressive fingers
    const fingers = [
      [r * 0.25, -r * 0.44, r * 1.18, -r * 0.72 * spread, r * 0.38],
      [r * 0.38, -r * 0.14, r * 1.38, -r * 0.22 * spread, r * 0.40],
      [r * 0.34, r * 0.18, r * 1.30, r * 0.26 * spread, r * 0.38],
      [r * 0.18, r * 0.44, r * 1.00, r * 0.68 * spread, r * 0.34],
    ];
    for (const [fx0, fy0, fx1, fy1, fw] of fingers) {
      drawFingerCapsule(fx0, fy0, fx1, fy1, fw);
    }
    // Thumb angled up
    drawFingerCapsule(-r * 0.06, -r * 0.34, r * 0.26, -r * 1.04, r * 0.42);
    // Clean palm pad blending bases (no internal outline rings)
    ctx.beginPath();
    ctx.ellipse(r * 0.05, r * 0.02, r * 0.80, r * 0.74, 0, 0, Math.PI * 2);
    strokeAndFill();
    // Soft fill cover over inner palm-finger seam
    ctx.beginPath();
    ctx.ellipse(r * 0.22, r * 0.02, r * 0.68, r * 0.66, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  } else if (shape === 'grip') {
    // Solid holding fist wrapped around prop handle + thumb clamp
    ctx.beginPath();
    roundRect(ctx, -r * 0.76, -r * 0.68, r * 1.56, r * 1.38, r * 0.56);
    strokeAndFill();
    // Curled finger ridges
    ctx.strokeStyle = ink;
    ctx.lineWidth = innerLw;
    for (const fy of [-r * 0.22, r * 0.10, r * 0.40]) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.04, fy);
      ctx.lineTo(r * 0.62, fy);
      ctx.stroke();
    }
    // Clamping thumb across front
    ctx.beginPath();
    ctx.ellipse(-r * 0.02, -r * 0.46, r * 0.56, r * 0.30, 0.22, 0, Math.PI * 2);
    strokeAndFill();
    if (knuckleTension) {
      // Straining white-knuckle highlights under heavy load (Cut 06)
      ctx.fillStyle = 'rgba(255, 245, 232, 0.80)';
      for (const fy of [-r * 0.36, -r * 0.06, r * 0.25]) {
        ctx.beginPath();
        ctx.ellipse(r * 0.34, fy, r * 0.16, r * 0.11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (shape === 'fist') {
    // Tight clenched angry fist with angled knuckles
    ctx.beginPath();
    roundRect(ctx, -r * 0.82, -r * 0.76, r * 1.68, r * 1.52, r * 0.48);
    strokeAndFill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = innerLw;
    for (const fy of [-r * 0.30, r * 0.04, r * 0.36]) {
      ctx.beginPath();
      ctx.moveTo(r * 0.05, fy);
      ctx.lineTo(r * 0.74, fy);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(-r * 0.10, -r * 0.12, r * 0.42, r * 0.34, -0.35, 0, Math.PI * 2);
    strokeAndFill();
  } else if (shape === 'cover_face') {
    // Curved flat hand pressed to cheek with crisp finger separations
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.92, r * 1.12, 0, 0, Math.PI * 2);
    strokeAndFill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = innerLw;
    for (const fy of [-r * 0.48, -r * 0.10, r * 0.28]) {
      ctx.beginPath();
      ctx.moveTo(r * 0.06, fy);
      ctx.lineTo(r * 0.82, fy + r * 0.06);
      ctx.stroke();
    }
  } else {
    // 'relaxed': Iconic compact curved palm + gentle thumb silhouette
    ctx.beginPath();
    ctx.ellipse(r * 0.05, -r * 0.56, r * 0.42, r * 0.28, -0.55, 0, Math.PI * 2);
    strokeAndFill();
    ctx.beginPath();
    ctx.ellipse(r * 0.06, r * 0.06, r * 0.84, r * 0.74, 0.08, 0, Math.PI * 2);
    strokeAndFill();
    // Subtle finger curl crease
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(4, lw * 0.42);
    ctx.beginPath();
    ctx.arc(r * 0.28, r * 0.16, r * 0.34, -0.5, 0.95);
    ctx.stroke();
  }

  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawLimb(ctx, x0, y0, x1, y1, w, fill, stroke, lw, shadeCol = null) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (lw > 0) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineWidth = w + lw * 2;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineWidth = w;
  ctx.strokeStyle = fill;
  ctx.stroke();
  if (shadeCol) {
    ctx.beginPath();
    ctx.moveTo(x0 + 4, y0 + 5);
    ctx.lineTo(x1 + 4, y1 + 5);
    ctx.lineWidth = w * 0.35;
    ctx.strokeStyle = shadeCol;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPHNose(ctx, cx, ny, scale, style, strokeCol) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (style === 'soft_rounded') {
    // Authentic soft rounded Filipino nose tip + subtle warm nostril shadow
    ctx.fillStyle = 'rgba(138, 78, 46, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, ny + 7 * scale, 16 * scale, 9 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, ny + 4 * scale, 12 * scale, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.lineWidth = 4.5 * scale;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
    // Subtle bridge highlight
    ctx.beginPath();
    ctx.ellipse(cx - 2 * scale, ny - 4 * scale, 4 * scale, 9 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 232, 206, 0.35)';
    ctx.fill();
  } else if (style === 'comic') {
    ctx.beginPath();
    ctx.moveTo(cx - 10 * scale, ny + 4 * scale);
    ctx.quadraticCurveTo(cx, ny + 15 * scale, cx + 11 * scale, ny + 4 * scale);
    ctx.lineWidth = 5 * scale;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 12 * scale, ny + 6 * scale, 2.5 * scale, 0, Math.PI * 2);
    ctx.arc(cx + 12 * scale, ny + 6 * scale, 2.5 * scale, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(120, 66, 38, 0.55)';
    ctx.fill();
  } else {
    // Clean cartoon button-rounded Pinoy nose
    ctx.beginPath();
    ctx.arc(cx, ny + 2 * scale, 11 * scale, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.lineWidth = 6.5 * scale;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  }
  ctx.restore();
}

// Studio-Locked Zero-Tongue Mouth (#18181f cavity + #f8fafc teeth + optional warm natural lip tone)
// Supports 6-phoneme lip-sync chart (M/closed, A/open, E/wide, O/round, U/tight, L/teeth) when talking=true.
function drawPHMouth(ctx, cx, my, scale, expr, talk, strokeCol, lw, softLips = false, talkOpts = null) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const talkingFlag = talkOpts && talkOpts.talking !== undefined ? Boolean(talkOpts.talking) : null;
  const open = talkingFlag === false ? 0 : Math.max(0, Math.min(1, talk || 0));

  // Special Action Mouths: 1) Active Straw Sipping (puckered "O" + sucked-in cheeks), 2) Swallow / Lunok!
  if (talkOpts && talkOpts.sipping) {
    const pulse = Math.sin(Number(talkOpts.talkPhase || 0) * 1.4) * 1.6 * scale;
    // Subtle sucked-in cheek dimple curves on both sides
    ctx.beginPath();
    ctx.arc(cx - 46 * scale, my + 2 * scale, 16 * scale, -0.55, 0.55);
    ctx.strokeStyle = 'rgba(110, 62, 38, 0.42)';
    ctx.lineWidth = Math.max(2.6, lw * 0.45);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 46 * scale, my + 2 * scale, 16 * scale, Math.PI - 0.55, Math.PI + 0.55);
    ctx.stroke();
    // Puckered "O" mouth wrapping around the straw tip
    ctx.beginPath();
    ctx.ellipse(cx, my + 5 * scale, (11.5 - pulse * 0.4) * scale, (10.5 + pulse * 0.35) * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#241410';
    ctx.fill();
    ctx.lineWidth = lw * 0.9;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
    ctx.restore();
    return;
  }

  const swU = talkOpts && Number(talkOpts.swallowU || 0) > 0 ? Math.max(0, Math.min(1, Number(talkOpts.swallowU))) : 0;
  if (swU > 0) {
    // LUNOK (Swallow): 0..0.48 puffed cheeks with liquid in mouth -> 0.48..1.0 gulp down throat!
    const puff = swU < 0.48 ? Math.sin((swU / 0.48) * Math.PI) : 0;
    const gulp = swU >= 0.42 ? Math.sin(((swU - 0.42) / 0.58) * Math.PI) : 0;
    if (puff > 0.05) {
      ctx.save();
      ctx.strokeStyle = `rgba(110, 62, 38, ${(0.45 * puff).toFixed(2)})`;
      ctx.lineWidth = Math.max(3.0, lw * 0.52);
      ctx.beginPath();
      ctx.arc(cx - 52 * scale, my + 4 * scale, (18 + 5 * puff) * scale, Math.PI * 0.72, Math.PI * 1.32);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 52 * scale, my + 4 * scale, (18 + 5 * puff) * scale, -Math.PI * 0.32, Math.PI * 0.28);
      ctx.stroke();
      ctx.restore();
    }
    // Tight pursed closed mouth during swallow
    ctx.beginPath();
    ctx.moveTo(cx - 19 * scale, my + 7 * scale);
    ctx.quadraticCurveTo(cx, my + (3 - 3 * gulp) * scale, cx + 19 * scale, my + 7 * scale);
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
    // Visible descending throat swallow motion ("lunok") below chin
    if (gulp > 0.05) {
      const throatY = my + (48 + (swU - 0.42) * 52) * scale;
      ctx.beginPath();
      ctx.moveTo(cx - 14 * scale, throatY);
      ctx.quadraticCurveTo(cx, throatY + 11 * gulp * scale, cx + 14 * scale, throatY);
      ctx.lineWidth = Math.max(3.2, lw * 0.55);
      ctx.strokeStyle = `rgba(88, 48, 28, ${(0.65 * gulp).toFixed(2)})`;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Strict Closed-Mouth Override (e.g., silent wide-eyed terror during NARRATOR_VO — zero accidental "O" gasp!)
  if (talkOpts && talkOpts.lockMouthClosed && !talkOpts.talking && !talkOpts.sipping && !((talkOpts.swallowU || 0) > 0)) {
    ctx.beginPath();
    ctx.moveTo(cx - 21 * scale, my + 11 * scale);
    ctx.quadraticCurveTo(cx, my + 4 * scale, cx + 21 * scale, my + 11 * scale);
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
    return;
  }

  // 6-Phoneme Lip-Sync Mouth Chart (only active when talking === true; ZERO pink tongues!)
  if (talkingFlag === true) {
    const PHONEMES = ['M', 'A', 'E', 'O', 'L', 'U'];
    const rawPhase = Number(talkOpts.talkPhase ?? 0);
    const phoneme = (talkOpts.phoneme && PHONEMES.includes(String(talkOpts.phoneme).toUpperCase()))
      ? String(talkOpts.phoneme).toUpperCase()
      : PHONEMES[Math.floor(Math.abs(rawPhase)) % PHONEMES.length];

    if (phoneme === 'M') {
      // M / closed bilabial (M, B, P) — subtly curved to match active expression
      if (softLips) {
        ctx.beginPath();
        ctx.ellipse(cx, my + 7 * scale, 24 * scale, 6.5 * scale, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(176, 94, 82, 0.50)';
        ctx.fill();
      }
      ctx.beginPath();
      if (expr === 'sad' || expr === 'heartbroken' || expr === 'worried' || expr === 'disgust') {
        ctx.moveTo(cx - 23 * scale, my + 10 * scale);
        ctx.quadraticCurveTo(cx, my + 1 * scale, cx + 23 * scale, my + 10 * scale);
      } else if (expr === 'happy' || expr === 'hopeful') {
        ctx.moveTo(cx - 26 * scale, my + 3 * scale);
        ctx.quadraticCurveTo(cx, my + 13 * scale, cx + 26 * scale, my + 3 * scale);
      } else {
        ctx.moveTo(cx - 24 * scale, my + 6 * scale);
        ctx.quadraticCurveTo(cx, my + 8 * scale, cx + 24 * scale, my + 6 * scale);
      }
      ctx.lineWidth = lw;
      ctx.strokeStyle = strokeCol;
      ctx.stroke();
      ctx.restore();
      return;
    } else if (phoneme === 'A') {
      // A / open jaw (AH, AA) — dark #18181f cavity + crisp #f8fafc upper teeth
      const rw = 33 * scale;
      const rh = 31 * scale;
      ctx.beginPath();
      ctx.moveTo(cx - rw, my - 1 * scale);
      ctx.quadraticCurveTo(cx, my + 2 * scale, cx + rw, my - 1 * scale);
      ctx.quadraticCurveTo(cx + rw * 0.84, my + rh, cx, my + rh);
      ctx.quadraticCurveTo(cx - rw * 0.84, my + rh, cx - rw, my - 1 * scale);
      ctx.closePath();
      ctx.fillStyle = '#18181f';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx - rw, my - 4 * scale, rw * 2, 12 * scale);
      ctx.restore();
      ctx.lineWidth = lw;
      ctx.strokeStyle = strokeCol;
      ctx.stroke();
      ctx.restore();
      return;
    } else if (phoneme === 'E') {
      // E / wide horizontal (EE, EH) — broad mouth + crisp upper & lower teeth edge
      const rw = 39 * scale;
      const rh = 19 * scale;
      ctx.beginPath();
      ctx.moveTo(cx - rw, my + 2 * scale);
      ctx.quadraticCurveTo(cx, my - 4 * scale, cx + rw, my + 2 * scale);
      ctx.quadraticCurveTo(cx + rw * 0.72, my + rh, cx, my + rh);
      ctx.quadraticCurveTo(cx - rw * 0.72, my + rh, cx - rw, my + 2 * scale);
      ctx.closePath();
      ctx.fillStyle = '#18181f';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx - rw, my - 4 * scale, rw * 2, 10 * scale);
      ctx.fillRect(cx - rw * 0.7, my + rh - 4.5 * scale, rw * 1.4, 5 * scale);
      ctx.restore();
      ctx.lineWidth = lw;
      ctx.strokeStyle = strokeCol;
      ctx.stroke();
      ctx.restore();
      return;
    } else if (phoneme === 'O') {
      // O / round open (OH, AW) — vertical rounded oval + small upper teeth hint
      const rw = 21 * scale;
      const rh = 24 * scale;
      ctx.beginPath();
      ctx.ellipse(cx, my + 11 * scale, rw, rh * 0.68, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#18181f';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx - rw, my - 6 * scale, rw * 2, 9 * scale);
      ctx.restore();
      ctx.lineWidth = lw;
      ctx.strokeStyle = strokeCol;
      ctx.stroke();
      ctx.restore();
      return;
    } else if (phoneme === 'U') {
      // U / tight pursed (OO, W) — compact pursed dark oval
      const rw = 13 * scale;
      const rh = 14 * scale;
      ctx.beginPath();
      ctx.ellipse(cx, my + 10 * scale, rw, rh * 0.78, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#18181f';
      ctx.fill();
      ctx.lineWidth = lw;
      ctx.strokeStyle = strokeCol;
      ctx.stroke();
      ctx.restore();
      return;
    } else {
      // L / teeth-forward (L, T, D, N, S) — prominent #f8fafc upper teeth + clean #18181f lower gap
      const rw = 31 * scale;
      const rh = 22 * scale;
      ctx.beginPath();
      ctx.moveTo(cx - rw, my + 1 * scale);
      ctx.quadraticCurveTo(cx, my - 2 * scale, cx + rw, my + 1 * scale);
      ctx.quadraticCurveTo(cx + rw * 0.78, my + rh, cx, my + rh);
      ctx.quadraticCurveTo(cx - rw * 0.78, my + rh, cx - rw, my + 1 * scale);
      ctx.closePath();
      ctx.fillStyle = '#18181f';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx - rw, my - 3 * scale, rw * 2, 13 * scale);
      ctx.restore();
      ctx.lineWidth = lw;
      ctx.strokeStyle = strokeCol;
      ctx.stroke();
      ctx.restore();
      return;
    }
  }

  if (expr === 'happy') {
    const rw = 38 * scale;
    const rh = (24 + open * 15) * scale;
    ctx.beginPath();
    ctx.moveTo(cx - rw, my - 3 * scale);
    ctx.quadraticCurveTo(cx, my + 2 * scale, cx + rw, my - 3 * scale);
    ctx.quadraticCurveTo(cx + rw * 0.80, my + rh, cx, my + rh);
    ctx.quadraticCurveTo(cx - rw * 0.80, my + rh, cx - rw, my - 3 * scale);
    ctx.closePath();
    ctx.fillStyle = '#18181f';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - rw, my - 6 * scale, rw * 2, 14 * scale);
    ctx.restore();
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  } else if (expr === 'shocked' || expr === 'scared') {
    const rw = 24 * scale;
    const rh = (28 + open * 12) * scale;
    ctx.beginPath();
    ctx.ellipse(cx, my + 10 * scale, rw, rh * 0.65, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#18181f';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - rw, my - 10 * scale, rw * 2, 12 * scale);
    ctx.restore();
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  } else if (expr === 'angry') {
    const rw = 36 * scale;
    const rh = (19 + open * 11) * scale;
    ctx.beginPath();
    ctx.moveTo(cx - rw, my + rh * 0.6);
    ctx.quadraticCurveTo(cx, my - 6 * scale, cx + rw, my + rh * 0.6);
    ctx.quadraticCurveTo(cx, my + rh, cx - rw, my + rh * 0.6);
    ctx.closePath();
    ctx.fillStyle = '#18181f';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - rw, my - 2 * scale, rw * 2, 11 * scale);
    ctx.restore();
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  } else if (expr === 'sad' || expr === 'heartbroken') {
    if (softLips) {
      ctx.beginPath();
      ctx.ellipse(cx, my + 11 * scale, 22 * scale, 6 * scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(176, 94, 82, 0.55)';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(cx - 24 * scale, my + 12 * scale);
    ctx.quadraticCurveTo(cx, my - 4 * scale, cx + 24 * scale, my + 12 * scale);
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  } else if (expr === 'suspicious') {
    // Cold, unreadable, secretive sealed mouth (slightly tense flat downward pull — hiding a secret!)
    ctx.beginPath();
    ctx.moveTo(cx - 24 * scale, my + 8 * scale);
    ctx.quadraticCurveTo(cx + 2 * scale, my + 5 * scale, cx + 24 * scale, my + 10 * scale);
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  } else if (expr === 'worried') {
    if (softLips) {
      ctx.beginPath();
      ctx.ellipse(cx, my + 9 * scale, 20 * scale, 5.5 * scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(176, 94, 82, 0.48)';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(cx - 22 * scale, my + 9 * scale);
    ctx.bezierCurveTo(cx - 8 * scale, my + 2 * scale, cx + 8 * scale, my + 12 * scale, cx + 22 * scale, my + 6 * scale);
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  } else if (expr === 'hopeful') {
    if (softLips) {
      ctx.beginPath();
      ctx.ellipse(cx, my + 6 * scale, 26 * scale, 7 * scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(182, 96, 84, 0.54)';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(cx - 28 * scale, my + 2 * scale);
    ctx.quadraticCurveTo(cx, my + 18 * scale, cx + 28 * scale, my + 2 * scale);
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  } else if (expr === 'disgust') {
    // Wrinkled, tense downturned grimace for foul odor / revulsion (Cut 13)
    if (softLips) {
      ctx.beginPath();
      ctx.ellipse(cx, my + 12 * scale, 22 * scale, 6 * scale, -0.06, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(162, 86, 76, 0.50)';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(cx - 26 * scale, my + 14 * scale);
    ctx.bezierCurveTo(cx - 10 * scale, my + 1 * scale, cx + 6 * scale, my + 14 * scale, cx + 25 * scale, my + 7 * scale);
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 2 * scale, my + 20 * scale, 10 * scale, Math.PI * 0.15, Math.PI * 0.85);
    ctx.lineWidth = Math.max(3.2, lw * 0.48);
    ctx.strokeStyle = 'rgba(92, 52, 34, 0.55)';
    ctx.stroke();
  } else {
    if (softLips) {
      ctx.beginPath();
      ctx.ellipse(cx, my + 7 * scale, 24 * scale, 7 * scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(176, 94, 82, 0.52)';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(cx - 23 * scale, my + 4 * scale);
    ctx.quadraticCurveTo(cx, my + 11 * scale, cx + 23 * scale, my + 4 * scale);
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPHOutfitDetails(ctx, cx, bodyTopY, bodyW, bodyH, opts, ink, lw) {
  const outfit = opts.outfit || 'pambahay_tee';
  if (outfit === 'floral_daster') {
    // Classic Filipino floral pambahay daster pattern!
    const petals = [
      [-80, 120], [72, 145], [-25, 225], [88, 285], [-92, 310], [18, 330],
    ];
    for (const [dx, dy] of petals) {
      if (dy > bodyH - 25) continue;
      ctx.save();
      ctx.translate(cx + dx, bodyTopY + dy);
      ctx.fillStyle = opts.accentHex || '#fde68a';
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 11, Math.sin(a) * 11, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Rounded neckline trim
    ctx.beginPath();
    ctx.arc(cx, bodyTopY + 14, 54, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.lineWidth = Math.max(5, lw * 0.7);
    ctx.strokeStyle = opts.accentHex || '#fde68a';
    ctx.stroke();
  } else if (outfit === 'pambahay_tee') {
    // Cozy Filipino oversized pambahay shirt w/ faded graphic print + ribbed collar
    ctx.beginPath();
    ctx.arc(cx, bodyTopY + 12, 48, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.lineWidth = Math.max(6, lw * 0.8);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.stroke();
    roundRect(ctx, cx - 64, bodyTopY + 95, 128, 96, 14);
    ctx.fillStyle = 'rgba(180, 122, 82, 0.28)';
    ctx.fill();
    ctx.fillStyle = 'rgba(51, 65, 85, 0.35)';
    ctx.beginPath();
    ctx.arc(cx - 18, bodyTopY + 135, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(217, 119, 6, 0.35)';
    ctx.fillRect(cx + 6, bodyTopY + 118, 42, 48);
  } else if (outfit === 'office_polo') {
    // Crisp collared office polo: open undershirt V, folded shirt collar wings, 3-button placket, chest pocket & optional ID lanyard
    const collarCol = opts.collarHex || opts.topHex || '#f8fafc';
    // Inner V-neck undershirt peek
    ctx.beginPath();
    ctx.moveTo(cx - 48, bodyTopY + 8);
    ctx.lineTo(cx, bodyTopY + 72);
    ctx.lineTo(cx + 48, bodyTopY + 8);
    ctx.closePath();
    ctx.fillStyle = opts.undershirtHex || '#f8fafc';
    ctx.fill();
    ctx.lineWidth = Math.max(3.5, lw * 0.62);
    ctx.strokeStyle = ink;
    ctx.stroke();
    // Subtle under-collar drop shadow so folded wings lift off the chest
    ctx.save();
    ctx.fillStyle = 'rgba(24, 15, 12, 0.22)';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 48, bodyTopY + 14);
      ctx.lineTo(cx + s * 80, bodyTopY + 48);
      ctx.lineTo(cx + s * 24, bodyTopY + 76);
      ctx.lineTo(cx, bodyTopY + 54);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // Crisp vertical button placket + 3 small buttons
    roundRect(ctx, cx - 12, bodyTopY + 50, 24, 98, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.09)';
    ctx.fill();
    ctx.lineWidth = Math.max(3.5, lw * 0.56);
    ctx.strokeStyle = ink;
    ctx.stroke();
    for (const by of [74, 102, 130]) {
      ctx.beginPath();
      ctx.arc(cx, bodyTopY + by, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    // Optional Filipino office/BPO blue ID lanyard tucked cleanly under collar wings
    if (opts.lanyard !== false) {
      ctx.beginPath();
      ctx.moveTo(cx - 34, bodyTopY + 34);
      ctx.lineTo(cx, bodyTopY + 195);
      ctx.lineTo(cx + 34, bodyTopY + 34);
      ctx.lineWidth = 10;
      ctx.strokeStyle = opts.lanyardHex || '#2563eb';
      ctx.stroke();
      roundRect(ctx, cx - 26, bodyTopY + 188, 52, 68, 8);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = Math.max(4, lw * 0.65);
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    // Crisp folded collar wings (drawn over placket & lanyard straps)
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 48, bodyTopY + 8);
      ctx.lineTo(cx + s * 78, bodyTopY + 42);
      ctx.lineTo(cx + s * 22, bodyTopY + 70);
      ctx.lineTo(cx, bodyTopY + 48);
      ctx.closePath();
      ctx.fillStyle = collarCol;
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fill();
      ctx.lineWidth = Math.max(4, lw * 0.70);
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    // Subtle left-chest pocket with hem stitch
    roundRect(ctx, cx + 44, bodyTopY + 104, 54, 58, 8);
    ctx.fillStyle = 'rgba(0,0,0,0.09)';
    ctx.fill();
    ctx.lineWidth = Math.max(3.5, lw * 0.58);
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 46, bodyTopY + 116);
    ctx.lineTo(cx + 96, bodyTopY + 116);
    ctx.lineWidth = Math.max(2.5, lw * 0.36);
    ctx.strokeStyle = 'rgba(36, 23, 21, 0.45)';
    ctx.stroke();
  } else if (outfit === 'casual_polo') {
    // Clean collared short-sleeve casual PH polo — unmistakable folded collar, V-placket w/ 3 buttons & chest pocket (ZERO lanyard!)
    const accent = opts.accentHex || '#f4ead5';
    const collarCol = opts.collarHex || accent;
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = accent;
    ctx.fillRect(cx - bodyW * 0.5, bodyTopY + 128, bodyW, 34);
    ctx.restore();
    // Open polo collar V-neck cutout
    ctx.beginPath();
    ctx.moveTo(cx - 46, bodyTopY + 8);
    ctx.lineTo(cx, bodyTopY + 72);
    ctx.lineTo(cx + 46, bodyTopY + 8);
    ctx.closePath();
    ctx.fillStyle = opts.skinShade || '#a46a42';
    ctx.fill();
    ctx.lineWidth = Math.max(3.5, lw * 0.60);
    ctx.strokeStyle = ink;
    ctx.stroke();
    // Subtle under-collar drop shadow
    ctx.save();
    ctx.fillStyle = 'rgba(24, 15, 12, 0.22)';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 48, bodyTopY + 14);
      ctx.lineTo(cx + s * 78, bodyTopY + 48);
      ctx.lineTo(cx + s * 22, bodyTopY + 74);
      ctx.lineTo(cx, bodyTopY + 52);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // Crisp button placket + 3 small buttons
    roundRect(ctx, cx - 12, bodyTopY + 52, 24, 94, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    ctx.fill();
    ctx.lineWidth = Math.max(3.5, lw * 0.55);
    ctx.strokeStyle = ink;
    ctx.stroke();
    for (const by of [72, 100, 128]) {
      ctx.beginPath();
      ctx.arc(cx, bodyTopY + by, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    // Crisp folded collar wings
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 48, bodyTopY + 8);
      ctx.lineTo(cx + s * 76, bodyTopY + 42);
      ctx.lineTo(cx + s * 22, bodyTopY + 68);
      ctx.lineTo(cx, bodyTopY + 46);
      ctx.closePath();
      ctx.fillStyle = collarCol;
      ctx.fill();
      ctx.lineWidth = Math.max(4, lw * 0.68);
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    // Casual chest pocket with subtle top hem stitch
    roundRect(ctx, cx + 44, bodyTopY + 104, 54, 58, 8);
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    ctx.fill();
    ctx.lineWidth = Math.max(3.5, lw * 0.58);
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 46, bodyTopY + 116);
    ctx.lineTo(cx + 96, bodyTopY + 116);
    ctx.lineWidth = Math.max(2.5, lw * 0.36);
    ctx.strokeStyle = 'rgba(36, 23, 21, 0.45)';
    ctx.stroke();
  } else if (outfit === 'street_hoodie') {
    // Hoodie drawstrings + kangaroo pocket
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 24, bodyTopY + 32);
      ctx.lineTo(cx + s * 22, bodyTopY + 138);
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#f1f5f9';
      ctx.stroke();
    }
    roundRect(ctx, cx - 86, bodyTopY + bodyH - 135, 172, 95, 24);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fill();
    if (lw > 0) {
      ctx.lineWidth = Math.max(4, lw * 0.65);
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
  } else if (outfit === 'sando_shorts') {
    // Classic Pinoy striped pambahay sando
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    for (let y = bodyTopY + 60; y < bodyTopY + bodyH - 35; y += 52) {
      ctx.fillRect(cx - bodyW * 0.44, y, bodyW * 0.88, 18);
    }
  } else if (outfit === 'school_uniform') {
    // Philippine school polo w/ crisp navy collar, red/navy tie & school patch
    ctx.beginPath();
    ctx.moveTo(cx - 58, bodyTopY + 10);
    ctx.lineTo(cx, bodyTopY + 86);
    ctx.lineTo(cx + 58, bodyTopY + 10);
    ctx.closePath();
    ctx.fillStyle = '#1e3a5f';
    ctx.fill();
    ctx.lineWidth = Math.max(4, lw * 0.65);
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 12, bodyTopY + 68);
    ctx.lineTo(cx + 12, bodyTopY + 68);
    ctx.lineTo(cx + 16, bodyTopY + 215);
    ctx.lineTo(cx, bodyTopY + 245);
    ctx.lineTo(cx - 16, bodyTopY + 215);
    ctx.closePath();
    ctx.fillStyle = opts.accentHex || '#991b1b';
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, cx + 44, bodyTopY + 110, 48, 52, 8);
    ctx.fillStyle = 'rgba(30, 58, 95, 0.25)';
    ctx.fill();
    ctx.stroke();
  } else if (outfit === 'hunter_coat') {
    // Long dark hunter trenchcoat lapels, brass buttons, silver hunter crest & rifle sling
    ctx.beginPath();
    ctx.moveTo(cx - 72, bodyTopY + 12);
    ctx.lineTo(cx - 10, bodyTopY + 110);
    ctx.lineTo(cx - 95, bodyTopY + 145);
    ctx.closePath();
    ctx.moveTo(cx + 72, bodyTopY + 12);
    ctx.lineTo(cx + 10, bodyTopY + 110);
    ctx.lineTo(cx + 95, bodyTopY + 145);
    ctx.closePath();
    ctx.fillStyle = '#111827';
    ctx.fill();
    ctx.lineWidth = Math.max(4, lw * 0.65);
    ctx.strokeStyle = ink;
    ctx.stroke();
    // Diagonal leather rifle sling
    ctx.beginPath();
    ctx.moveTo(cx - bodyW * 0.42, bodyTopY + 16);
    ctx.lineTo(cx + bodyW * 0.40, bodyTopY + bodyH - 24);
    ctx.lineWidth = 22;
    ctx.strokeStyle = '#5c3a21';
    ctx.stroke();
    // Silver hunter emblem on chest
    ctx.beginPath();
    ctx.arc(cx + 64, bodyTopY + 135, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#cbd5e1';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = ink;
    ctx.stroke();
    // Coat center seam + brass buttons
    ctx.beginPath();
    ctx.moveTo(cx, bodyTopY + 110);
    ctx.lineTo(cx, bodyTopY + bodyH);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();
    for (const by of [160, 225, 290]) {
      ctx.beginPath();
      ctx.arc(cx - 24, bodyTopY + by, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#d97706';
      ctx.fill();
    }
  } else if (outfit === 'mailman') {
    // Postal uniform w/ dark collar, leather mailbag strap & postal badge
    ctx.beginPath();
    ctx.moveTo(cx - 54, bodyTopY + 12);
    ctx.lineTo(cx, bodyTopY + 84);
    ctx.lineTo(cx + 54, bodyTopY + 12);
    ctx.closePath();
    ctx.fillStyle = '#1e3a8a';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - bodyW * 0.36, bodyTopY + 16);
    ctx.lineTo(cx + bodyW * 0.44, bodyTopY + bodyH - 18);
    ctx.lineWidth = 26;
    ctx.strokeStyle = '#78350f';
    ctx.stroke();
    roundRect(ctx, cx + 44, bodyTopY + 98, 50, 32, 6);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
  } else if (outfit === 'skeleton_costume') {
    // Halloween skeleton jumpsuit w/ bold white spine & curved ribcage!
    ctx.strokeStyle = '#f8fafc';
    ctx.lineCap = 'round';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(cx, bodyTopY + 42);
    ctx.lineTo(cx, bodyTopY + bodyH - 42);
    ctx.stroke();
    for (let r = 0; r < 4; r++) {
      const ry = bodyTopY + 78 + r * 48;
      const rw = 82 - r * 8;
      ctx.beginPath();
      ctx.moveTo(cx - rw, ry + 8);
      ctx.quadraticCurveTo(cx, ry - 18, cx + rw, ry + 8);
      ctx.lineWidth = 15;
      ctx.stroke();
    }
    // Pelvis bone at bottom
    ctx.beginPath();
    ctx.ellipse(cx, bodyTopY + bodyH - 48, 66, 22, 0, 0, Math.PI * 2);
    ctx.lineWidth = 12;
    ctx.stroke();
  } else if (outfit === 'chicken_costume') {
    // Giant 6-foot fluffy yellow-cream chicken mascot suit w/ scalloped feather tufts!
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(cx, bodyTopY + bodyH * 0.54, bodyW * 0.42, bodyH * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 7;
    for (let row = 0; row < 3; row++) {
      const fy = bodyTopY + 115 + row * 72;
      for (const fx of [-58, 0, 58]) {
        ctx.beginPath();
        ctx.arc(cx + fx, fy, 24, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (outfit === 'barong_casual') {
    // Everyday crisp short-sleeve Filipino Barong polo w/ subtle embroidered front placket
    ctx.beginPath();
    ctx.moveTo(cx - 52, bodyTopY + 12);
    ctx.lineTo(cx, bodyTopY + 62);
    ctx.lineTo(cx + 52, bodyTopY + 12);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 250, 238, 0.85)';
    ctx.fill();
    ctx.lineWidth = Math.max(4, lw * 0.6);
    ctx.strokeStyle = ink;
    ctx.stroke();
    roundRect(ctx, cx - 54, bodyTopY + 64, 108, bodyH * 0.56, 12);
    ctx.fillStyle = 'rgba(180, 152, 112, 0.28)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(160, 128, 86, 0.55)';
    ctx.lineWidth = 4;
    for (let y = bodyTopY + 92; y < bodyTopY + bodyH * 0.60; y += 28) {
      ctx.beginPath();
      ctx.moveTo(cx - 34, y);
      ctx.lineTo(cx - 10, y - 8);
      ctx.lineTo(cx + 10, y + 8);
      ctx.lineTo(cx + 34, y);
      ctx.stroke();
    }
    for (const by of [98, 156, 214]) {
      ctx.beginPath();
      ctx.arc(cx, bodyTopY + by, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#e7dcc8';
      ctx.fill();
    }
  } else if (outfit === 'apron_home') {
    // Warm home kitchen apron over casual tee (great for cooking/cleaning scenes!)
    const apronCol = opts.accentHex || '#f5f0e6';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 58, bodyTopY + 12);
      ctx.lineTo(cx + s * 52, bodyTopY + 96);
      ctx.lineWidth = 14;
      ctx.strokeStyle = apronCol;
      ctx.stroke();
    }
    roundRect(ctx, cx - bodyW * 0.34, bodyTopY + 88, bodyW * 0.68, bodyH - 84, 18);
    ctx.fillStyle = apronCol;
    ctx.fill();
    ctx.lineWidth = Math.max(4, lw * 0.65);
    ctx.strokeStyle = ink;
    ctx.stroke();
    roundRect(ctx, cx - 54, bodyTopY + 195, 108, 72, 10);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fill();
    ctx.stroke();
  } else if (outfit === 'raincoat') {
    // Hooded PH rainy-day kapote w/ snap buttons & diagonal rain sheen
    ctx.beginPath();
    ctx.moveTo(cx, bodyTopY + 18);
    ctx.lineTo(cx, bodyTopY + bodyH);
    ctx.lineWidth = Math.max(5, lw * 0.7);
    ctx.strokeStyle = ink;
    ctx.stroke();
    for (const by of [88, 156, 224, 292]) {
      ctx.beginPath();
      ctx.arc(cx + 22, bodyTopY + by, 8, 0, Math.PI * 2);
      ctx.fillStyle = opts.accentHex || '#1e293b';
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(cx - bodyW * 0.42, bodyTopY + 24);
    ctx.lineTo(cx - bodyW * 0.14, bodyTopY + 24);
    ctx.lineTo(cx - bodyW * 0.30, bodyTopY + bodyH - 24);
    ctx.lineTo(cx - bodyW * 0.50, bodyTopY + bodyH - 24);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPHOutfitDetailsBack(ctx, cx, bodyTopY, bodyW, bodyH, opts, ink, lw) {
  const outfit = opts.outfit || 'pambahay_tee';
  const accent = opts.accentHex || '#f4ead5';
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Subtle back collar ribbing / neckline at nape
  ctx.beginPath();
  ctx.arc(cx, bodyTopY + 10, 44, 0.14 * Math.PI, 0.86 * Math.PI);
  ctx.lineWidth = Math.max(5.5, lw * 0.72);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.stroke();

  if (outfit === 'floral_daster') {
    const petals = [
      [-74, 110], [68, 138], [-18, 215], [82, 275], [-82, 298],
    ];
    for (const [dx, dy] of petals) {
      if (dy > bodyH - 25) continue;
      ctx.save();
      ctx.translate(cx + dx, bodyTopY + dy);
      ctx.fillStyle = accent;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 10, Math.sin(a) * 10, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (outfit === 'casual_polo' || outfit === 'office_polo') {
    // Crisp back collar band + horizontal shoulder yoke seam
    ctx.beginPath();
    ctx.moveTo(cx - 52, bodyTopY + 10);
    ctx.quadraticCurveTo(cx, bodyTopY + 26, cx + 52, bodyTopY + 10);
    ctx.lineTo(cx + 46, bodyTopY + 34);
    ctx.quadraticCurveTo(cx, bodyTopY + 46, cx - 46, bodyTopY + 34);
    ctx.closePath();
    ctx.fillStyle = outfit === 'casual_polo' ? accent : '#f8fafc';
    ctx.fill();
    ctx.lineWidth = Math.max(3.5, lw * 0.58);
    ctx.strokeStyle = ink;
    ctx.stroke();
  } else if (outfit === 'street_hoodie') {
    // Draped hood across upper back
    ctx.beginPath();
    ctx.moveTo(cx - 72, bodyTopY + 12);
    ctx.quadraticCurveTo(cx, bodyTopY + 118, cx + 72, bodyTopY + 12);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.fill();
    ctx.lineWidth = Math.max(4, lw * 0.6);
    ctx.strokeStyle = ink;
    ctx.stroke();
  } else if (outfit === 'sando_shorts') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (let y = bodyTopY + 60; y < bodyTopY + bodyH - 35; y += 52) {
      ctx.fillRect(cx - bodyW * 0.44, y, bodyW * 0.88, 18);
    }
  }

  // Shoulder-blade yoke seam + subtle center-back fabric tension fold (shared across tees/shirts)
  ctx.beginPath();
  ctx.moveTo(cx - bodyW * 0.36, bodyTopY + 58);
  ctx.quadraticCurveTo(cx, bodyTopY + 72, cx + bodyW * 0.36, bodyTopY + 58);
  ctx.lineWidth = Math.max(3.5, lw * 0.42);
  ctx.strokeStyle = 'rgba(26, 16, 12, 0.22)';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 6, bodyTopY + 78);
  ctx.quadraticCurveTo(cx + 4, bodyTopY + bodyH * 0.52, cx - 2, bodyTopY + bodyH - 28);
  ctx.lineWidth = Math.max(3.2, lw * 0.36);
  ctx.strokeStyle = 'rgba(26, 16, 12, 0.14)';
  ctx.stroke();

  ctx.restore();
}

function drawPHBackViewHair(ctx, cx, headCY, rx, ry, hs, hair, ink, lw, sway = 0, darkRoom = false) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Full rear cranium hair cap (covers back of head cleanly — zero front bangs!)
  ctx.beginPath();
  if (hs === 'teen_fade') {
    // Textured lifted crown tapering smoothly down to a clean faded nape
    ctx.moveTo(cx - rx * 0.94, headCY + ry * 0.46);
    ctx.bezierCurveTo(cx - rx * 1.04, headCY - ry * 0.92, cx - rx * 0.56, headCY - ry * 1.28, cx, headCY - ry * 1.26);
    ctx.bezierCurveTo(cx + rx * 0.56, headCY - ry * 1.28, cx + rx * 1.04, headCY - ry * 0.92, cx + rx * 0.94, headCY + ry * 0.46);
    ctx.quadraticCurveTo(cx + rx * 0.62, headCY + ry * 0.56, cx, headCY + ry * 0.54);
    ctx.quadraticCurveTo(cx - rx * 0.62, headCY + ry * 0.56, cx - rx * 0.94, headCY + ry * 0.46);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    if (lw > 0) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    // Tapered fade transition at lower occipital / nape
    const fg = ctx.createLinearGradient(cx, headCY + ry * 0.38, cx, headCY + ry * 0.88);
    fg.addColorStop(0, hair);
    fg.addColorStop(0.55, 'rgba(36, 25, 22, 0.52)');
    fg.addColorStop(1, 'rgba(36, 25, 22, 0.0)');
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.84, headCY + ry * 0.42);
    ctx.quadraticCurveTo(cx, headCY + ry * 0.52, cx + rx * 0.84, headCY + ry * 0.42);
    ctx.lineTo(cx + rx * 0.62, headCY + ry * 0.88);
    ctx.quadraticCurveTo(cx, headCY + ry * 0.96, cx - rx * 0.62, headCY + ry * 0.88);
    ctx.closePath();
    ctx.fillStyle = fg;
    ctx.fill();
  } else if (hs === 'curly_kulot') {
    ctx.beginPath();
    ctx.arc(cx, headCY - ry * 0.14, rx * 1.04, 0, Math.PI * 2);
    ctx.fillStyle = hair;
    ctx.fill();
    if (lw > 0) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
  } else {
    // Full rear coverage for barbers_part / boy_crop / tatay_short / female styles
    const botRatio = (hs === 'long_wavy' || hs === 'bob_cut') ? 0.95 : 0.62;
    ctx.moveTo(cx - rx * 0.96, headCY + ry * botRatio);
    ctx.bezierCurveTo(cx - rx * 1.06, headCY - ry * 1.18, cx + rx * 1.06, headCY - ry * 1.18, cx + rx * 0.96, headCY + ry * botRatio);
    ctx.quadraticCurveTo(cx, headCY + ry * (botRatio + 0.12), cx - rx * 0.96, headCY + ry * botRatio);
    ctx.closePath();
    ctx.fillStyle = hair;
    ctx.fill();
    if (lw > 0) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
  }

  // Subtle rear hair grain & crown rim arc (natural hair sheen — never a bright bike-helmet band!)
  ctx.beginPath();
  ctx.arc(cx, headCY - ry * 0.12, rx * 0.84, Math.PI * 1.22, Math.PI * 1.78);
  ctx.lineWidth = darkRoom ? 6 : 5;
  ctx.strokeStyle = darkRoom ? 'rgba(182, 210, 250, 0.24)' : 'rgba(208, 188, 172, 0.22)';
  ctx.stroke();

  if (hs === 'messy_pusod' || hs === 'nanay_bun' || hs === 'high_ponytail' || hs === 'long_wavy' || hs === 'bata_bangs') {
    drawPHBackHair(ctx, cx, headCY, rx, ry, hs, hair, ink, lw, sway);
  }
  ctx.restore();
}

function drawPHFootwear(ctx, lx, ly, s, footwear, ink, lw, tiltRad = 0, isBackView = false, isBackKick = false) {
  ctx.save();
  if (tiltRad) {
    ctx.translate(lx, ly);
    ctx.rotate(tiltRad);
    ctx.translate(-lx, -ly);
  }
  if (isBackKick) {
    // Rear/underside sneaker sole kicking forward toward door (-Z) in Cut 08!
    ctx.beginPath();
    ctx.ellipse(lx, ly, 46, 30, -0.18, 0, Math.PI * 2);
    ctx.fillStyle = '#334155';
    ctx.fill();
    if (lw > 0) {
      ctx.lineWidth = Math.max(4, lw * 0.85);
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    // Crisp white midsole rim & tread grooves so sole reads immediately as a forward kick
    ctx.beginPath();
    ctx.ellipse(lx, ly - 4, 38, 22, -0.18, 0, Math.PI * 2);
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = '#e2e8f0';
    ctx.stroke();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    for (const ty of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(lx - 22, ly + ty);
      ctx.lineTo(lx + 22, ly + ty);
      ctx.stroke();
    }
  } else if (isBackView) {
    // Compact rear heel silhouette when facing away from camera
    const heelCol = footwear === 'tsinelas' ? '#1d4ed8' : '#e2e8f0';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 40, 20, 0, 0, Math.PI * 2);
    ctx.fillStyle = heelCol;
    ctx.fill();
    if (lw > 0) {
      ctx.lineWidth = Math.max(4, lw * 0.82);
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(lx - 32, ly + 8);
    ctx.quadraticCurveTo(lx, ly + 15, lx + 32, ly + 8);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#334155';
    ctx.stroke();
  } else if (footwear === 'tsinelas') {
    // Authentic Filipino rubber tsinelas (flip-flops)!
    ctx.beginPath();
    ctx.ellipse(lx + s * 8, ly + 2, 46, 17, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1d4ed8';
    ctx.fill();
    if (lw > 0) {
      ctx.lineWidth = Math.max(4, lw * 0.8);
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(lx + s * 10, ly - 5, 16, Math.PI * 1.1, Math.PI * 1.9);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#f8fafc';
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(lx + s * 10, ly, 50, 21, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
    if (lw > 0) {
      ctx.lineWidth = Math.max(4, lw * 0.85);
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(lx + s * 10 - 42, ly + 10);
    ctx.quadraticCurveTo(lx + s * 10, ly + 18, lx + s * 10 + 42, ly + 10);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#334155';
    ctx.stroke();
  }
  ctx.restore();
}

function drawPHBackHair(ctx, cx, headCY, rx, ry, hs, hair, ink, lw, sway = 0) {
  ctx.save();
  ctx.fillStyle = hair;
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw;
  if (hs === 'messy_pusod') {
    // Messy Pinay bun (pusod) + loose wisps behind neck!
    ctx.beginPath();
    ctx.ellipse(cx - rx * 0.72, headCY + ry * 0.25, 68, 56, -0.35, 0, Math.PI * 2);
    ctx.fill();
    if (lw > 0) ctx.stroke();
    // Loose wispy nape locks with gentle secondary sway
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.85, headCY + ry * 0.35);
    ctx.quadraticCurveTo(cx - rx * 1.12 + sway * 0.5, headCY + ry * 1.18, cx - rx * 0.65 + sway, headCY + ry * 1.35);
    ctx.quadraticCurveTo(cx + sway * 0.6, headCY + ry * 1.15, cx + rx * 0.68 + sway, headCY + ry * 1.32);
    ctx.quadraticCurveTo(cx + rx * 1.05 + sway * 0.5, headCY + ry * 1.02, cx + rx * 0.82, headCY + ry * 0.30);
    ctx.closePath();
    ctx.fill();
    if (lw > 0) ctx.stroke();
  } else if (hs === 'nanay_bun') {
    ctx.beginPath();
    ctx.arc(cx, headCY - ry - 38, 66, 0, Math.PI * 2);
    ctx.fill();
    if (lw > 0) ctx.stroke();
    // Subtle silver wisdom streak
    ctx.beginPath();
    ctx.arc(cx - 10, headCY - ry - 44, 34, Math.PI * 1.1, Math.PI * 1.75);
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
    ctx.stroke();
  } else if (hs === 'long_wavy') {
    ctx.beginPath();
    ctx.moveTo(cx - rx * 1.08, headCY - ry * 0.25);
    ctx.bezierCurveTo(cx - rx * 1.36 + sway * 0.4, headCY + ry * 0.75, cx - rx * 1.18 + sway, headCY + ry * 1.65, cx - rx * 0.88 + sway * 1.4, headCY + ry * 2.15);
    ctx.quadraticCurveTo(cx + sway * 1.1, headCY + ry * 2.32, cx + rx * 0.88 + sway * 1.4, headCY + ry * 2.15);
    ctx.bezierCurveTo(cx + rx * 1.18 + sway, headCY + ry * 1.65, cx + rx * 1.36 + sway * 0.4, headCY + ry * 0.75, cx + rx * 1.08, headCY - ry * 0.25);
    ctx.closePath();
    ctx.fill();
    if (lw > 0) ctx.stroke();
  } else if (hs === 'bata_bangs') {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + s * (rx + 42) + sway * 0.65, headCY + 14, 46, 86, s * 0.22 + sway * 0.008, 0, Math.PI * 2);
      ctx.fill();
      if (lw > 0) ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + s * (rx + 12), headCY - 22, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      if (lw > 0) ctx.stroke();
      ctx.fillStyle = hair;
    }
  } else if (hs === 'bob_cut') {
    // Chin-length sleek Filipino bob behind ears
    ctx.beginPath();
    ctx.moveTo(cx - rx * 1.08, headCY - ry * 0.28);
    ctx.quadraticCurveTo(cx - rx * 1.24 + sway * 0.4, headCY + ry * 0.68, cx - rx * 0.96 + sway * 0.7, headCY + ry * 1.06);
    ctx.quadraticCurveTo(cx, headCY + ry * 1.18, cx + rx * 0.96 + sway * 0.7, headCY + ry * 1.06);
    ctx.quadraticCurveTo(cx + rx * 1.24 + sway * 0.4, headCY + ry * 0.68, cx + rx * 1.08, headCY - ry * 0.28);
    ctx.closePath();
    ctx.fill();
    if (lw > 0) ctx.stroke();
  } else if (hs === 'high_ponytail') {
    // Dynamic high ponytail sweeping slightly off crown with hair tie
    ctx.beginPath();
    ctx.moveTo(cx + rx * 0.16, headCY - ry * 0.92);
    ctx.bezierCurveTo(cx + rx * 0.95 + sway * 0.5, headCY - ry * 1.22, cx + rx * 1.48 + sway, headCY - ry * 0.40, cx + rx * 1.26 + sway * 1.4, headCY + ry * 0.78);
    ctx.quadraticCurveTo(cx + rx * 0.92 + sway * 1.2, headCY + ry * 0.45, cx + rx * 0.76 + sway * 0.4, headCY - ry * 0.42);
    ctx.closePath();
    ctx.fill();
    if (lw > 0) ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + rx * 0.28, headCY - ry * 0.94, 24, 15, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    if (lw > 0) ctx.stroke();
    ctx.fillStyle = hair;
  } else if (hs === 'lola_wave') {
    // Soft elder short waved bob
    ctx.beginPath();
    ctx.ellipse(cx - rx * 0.92, headCY + ry * 0.22, 48, 72, 0.22, 0, Math.PI * 2);
    ctx.fill();
    if (lw > 0) ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + rx * 0.92, headCY + ry * 0.22, 48, 72, -0.22, 0, Math.PI * 2);
    ctx.fill();
    if (lw > 0) ctx.stroke();
  }
  ctx.restore();
}

function drawPHFrontHair(ctx, cx, headCY, rx, ry, hs, hair, ink, lw, styleTag, grayTemples = false) {
  ctx.save();
  ctx.fillStyle = hair;
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (hs === 'barbers_part') {
    // Clean Filipino barbers side-part (Kuya / 40s office lead!)
    ctx.beginPath();
    ctx.moveTo(cx - rx * 1.02, headCY - ry * 0.05);
    ctx.bezierCurveTo(cx - rx * 1.08, headCY - ry * 1.24, cx + rx * 1.08, headCY - ry * 1.24, cx + rx * 1.02, headCY - ry * 0.05);
    ctx.lineTo(cx + rx * 0.86, headCY - ry * 0.26);
    ctx.quadraticCurveTo(cx + rx * 0.15, headCY - ry * 0.56, cx - rx * 0.42, headCY - ry * 0.22);
    ctx.lineTo(cx - rx * 0.88, headCY - ry * 0.30);
    ctx.closePath();
    ctx.fill();
    if (lw > 0) ctx.stroke();
    if (grayTemples) {
      // Subtle silver-gray 40s temple & sideburn streaks (#8e8c8a)
      ctx.save();
      ctx.strokeStyle = '#8e8c8a';
      ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        ctx.globalAlpha = 0.82;
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(cx + s * rx * 0.94, headCY - ry * 0.08);
        ctx.quadraticCurveTo(cx + s * rx * 0.90, headCY - ry * 0.32, cx + s * rx * 0.78, headCY - ry * 0.50);
        ctx.stroke();
        ctx.globalAlpha = 0.58;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(cx + s * rx * 0.86, headCY - ry * 0.20);
        ctx.quadraticCurveTo(cx + s * rx * 0.80, headCY - ry * 0.42, cx + s * rx * 0.66, headCY - ry * 0.58);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (hs === 'boy_crop') {
    // Short tousled Filipino boy crop (distinctly male, zero pigtails!)
    ctx.beginPath();
    ctx.moveTo(cx - rx * 1.00, headCY - ry * 0.06);
    ctx.bezierCurveTo(cx - rx * 1.06, headCY - ry * 1.22, cx + rx * 1.06, headCY - ry * 1.22, cx + rx * 1.00, headCY - ry * 0.06);
    ctx.lineTo(cx + rx * 0.86, headCY - ry * 0.32);
    ctx.lineTo(cx + rx * 0.52, headCY - ry * 0.18);
    ctx.lineTo(cx + rx * 0.20, headCY - ry * 0.44);
    ctx.lineTo(cx - rx * 0.16, headCY - ry * 0.20);
    ctx.lineTo(cx - rx * 0.54, headCY - ry * 0.42);
    ctx.lineTo(cx - rx * 0.88, headCY - ry * 0.26);
    ctx.closePath();
    ctx.fill();
    if (lw > 0) ctx.stroke();
  } else if (hs === 'teen_fade') {
    // Neat modern Pinoy teen taper fade with textured lifted top
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.96, headCY - ry * 0.16);
    ctx.bezierCurveTo(cx - rx * 1.02, headCY - ry * 1.06, cx - rx * 0.65, headCY - ry * 1.32, cx, headCY - ry * 1.28);
    ctx.bezierCurveTo(cx + rx * 0.65, headCY - ry * 1.34, cx + rx * 1.04, headCY - ry * 1.02, cx + rx * 0.96, headCY - ry * 0.16);
    ctx.lineTo(cx + rx * 0.82, headCY - ry * 0.48);
    ctx.quadraticCurveTo(cx + rx * 0.12, headCY - ry * 0.72, cx - rx * 0.52, headCY - ry * 0.48);
    ctx.lineTo(cx - rx * 0.84, headCY - ry * 0.44);
    ctx.closePath();
    ctx.fill();
    if (lw > 0) ctx.stroke();
  } else if (hs === 'curly_kulot') {
    // Natural unisex Pinoy wavy/curly kulot crown
    ctx.beginPath();
    const puffs = [
      [-0.86, -0.22, 0.30], [-0.72, -0.68, 0.36], [-0.36, -0.94, 0.38],
      [0.04, -1.00, 0.40], [0.44, -0.92, 0.38], [0.76, -0.64, 0.36], [0.88, -0.20, 0.30],
    ];
    ctx.arc(cx + puffs[0][0] * rx, headCY + puffs[0][1] * ry, puffs[0][2] * rx, 0, Math.PI * 2);
    for (const [px, py, pr] of puffs) {
      ctx.moveTo(cx + px * rx + pr * rx, headCY + py * ry);
      ctx.arc(cx + px * rx, headCY + py * ry, pr * rx, 0, Math.PI * 2);
    }
    ctx.fill();
    if (lw > 0) {
      // Stroke outer halo subtly via scalloped outer arc
      ctx.beginPath();
      ctx.moveTo(cx - rx * 1.02, headCY - ry * 0.10);
      ctx.bezierCurveTo(cx - rx * 1.26, headCY - ry * 1.26, cx + rx * 1.26, headCY - ry * 1.26, cx + rx * 1.02, headCY - ry * 0.10);
      ctx.quadraticCurveTo(cx + rx * 0.55, headCY - ry * 0.54, cx, headCY - ry * 0.38);
      ctx.quadraticCurveTo(cx - rx * 0.55, headCY - ry * 0.54, cx - rx * 1.02, headCY - ry * 0.10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (hs === 'tatay_short' || hs === 'lola_wave') {
    // Classic Filipino Tatay / Lola neat side-swept hair w/ subtle silver temple streaks!
    ctx.beginPath();
    ctx.moveTo(cx - rx * 1.00, headCY - ry * 0.06);
    ctx.bezierCurveTo(cx - rx * 1.04, headCY - ry * 1.18, cx + rx * 1.04, headCY - ry * 1.18, cx + rx * 1.00, headCY - ry * 0.06);
    ctx.lineTo(cx + rx * 0.86, headCY - ry * 0.28);
    ctx.quadraticCurveTo(cx + rx * 0.28, headCY - ry * 0.64, cx - rx * 0.26, headCY - ry * 0.50);
    ctx.quadraticCurveTo(cx - rx * 0.66, headCY - ry * 0.54, cx - rx * 0.88, headCY - ry * 0.26);
    ctx.closePath();
    ctx.fill();
    if (lw > 0) ctx.stroke();
    // Silver temple wisdom streaks (#8e8c8a when grayTemples is true, soft silver default on tatay_short/lola_wave)
    ctx.save();
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * rx * 0.90, headCY - ry * 0.16);
      ctx.quadraticCurveTo(cx + s * rx * 0.84, headCY - ry * 0.46, cx + s * rx * 0.66, headCY - ry * 0.62);
      ctx.lineWidth = grayTemples ? 7.5 : 7;
      ctx.strokeStyle = grayTemples ? '#8e8c8a' : 'rgba(226, 232, 240, 0.52)';
      ctx.globalAlpha = grayTemples ? 0.85 : 1.0;
      ctx.stroke();
      if (grayTemples) {
        ctx.beginPath();
        ctx.moveTo(cx + s * rx * 0.94, headCY - ry * 0.08);
        ctx.quadraticCurveTo(cx + s * rx * 0.88, headCY - ry * 0.28, cx + s * rx * 0.78, headCY - ry * 0.42);
        ctx.lineWidth = 5;
        ctx.globalAlpha = 0.65;
        ctx.stroke();
      }
    }
    ctx.restore();
  } else {
    // Natural Pinay curtain bangs & framing side strands!
    ctx.beginPath();
    ctx.moveTo(cx - rx * 1.04, headCY + ry * 0.22);
    ctx.bezierCurveTo(cx - rx * 1.15, headCY - ry * 1.28, cx + rx * 1.15, headCY - ry * 1.28, cx + rx * 1.04, headCY + ry * 0.22);
    ctx.quadraticCurveTo(cx + rx * 0.86, headCY - ry * 0.18, cx + rx * 0.54, headCY - ry * 0.42);
    ctx.quadraticCurveTo(cx + rx * 0.22, headCY - ry * 0.16, cx + rx * 0.06, headCY - ry * 0.48);
    ctx.quadraticCurveTo(cx - rx * 0.22, headCY - ry * 0.14, cx - rx * 0.56, headCY - ry * 0.42);
    ctx.quadraticCurveTo(cx - rx * 0.86, headCY - ry * 0.18, cx - rx * 1.04, headCY + ry * 0.22);
    ctx.closePath();
    ctx.fill();
    if (lw > 0) ctx.stroke();

    // Soft stray Filipino baby-hair wisps framing cheeks on P2/P3/P4 and H1/H2/H3!
    if (styleTag !== 'P1') {
      ctx.beginPath();
      ctx.moveTo(cx - rx * 0.88, headCY - ry * 0.10);
      ctx.quadraticCurveTo(cx - rx * 0.98, headCY + ry * 0.42, cx - rx * 0.74, headCY + ry * 0.72);
      ctx.moveTo(cx + rx * 0.88, headCY - ry * 0.10);
      ctx.quadraticCurveTo(cx + rx * 0.98, headCY + ry * 0.42, cx + rx * 0.74, headCY + ry * 0.72);
      ctx.lineWidth = Math.max(5, Math.min(9, lw * 0.75));
      ctx.strokeStyle = hair;
      ctx.stroke();
    }
  }

  // Warm hair gloss arc (plus golden E3 crown rim glow on H3/P5!)
  ctx.beginPath();
  ctx.arc(cx, headCY - ry * 0.16, rx * 0.74, Math.PI * 1.24, Math.PI * 1.76);
  ctx.lineWidth = (styleTag === 'P4' || styleTag.startsWith('H')) ? 14 : 11;
  ctx.strokeStyle = (styleTag === 'P5' || styleTag === 'H3')
    ? 'rgba(255, 224, 172, 0.36)'
    : 'rgba(154, 134, 128, 0.42)';
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// UNIFIED HIGH-CRAFT PH RENDERER (P1..P5 + P1xP4 Hybrids H1..H3!)
// =========================================================================
export function paintPHCutout(ctx, styleId, opts, state) {
  ctx.clearRect(0, 0, CW, CH);
  const roleDef = PH_ROLES[opts.role || 'ate'] || PH_ROLES.ate;
  const o = {
    ...roleDef,
    ...opts,
    ...(state.topHex ? { topHex: state.topHex } : {}),
    ...(state.accentHex ? { accentHex: state.accentHex } : {}),
    ...(state.pantsHex ? { pantsHex: state.pantsHex } : {}),
    ...(state.collarHex ? { collarHex: state.collarHex } : {}),
    ...(state.lanyard !== undefined ? { lanyard: state.lanyard } : {}),
    ...(state.smileLines !== undefined ? { smileLines: state.smileLines } : {}),
    ...(state.ageLines !== undefined ? { ageLines: state.ageLines } : {}),
    ...(state.grayTemples !== undefined ? { grayTemples: state.grayTemples } : {}),
  };
  const cx = CW * 0.5;
  const t = state.t || 0;
  const pose = state.pose || 'idle';
  const expr = state.expr || 'happy';
  const isChild = o.ageGroup === 'child';
  const isDress = o.outfit === 'floral_daster';
  const isShorts = o.outfit === 'pambahay_tee' || o.outfit === 'sando_shorts';

  // Per-style visual DNA parameters
  const cfgMap = {
    P1_storyahe_ph: {
      tag: 'P1', ink: '#241715', innerInk: '#241715', lw: 15, innerLw: 10,
      headRX: 174, headRY: 192, bodyW: 292, bodyH: 375, legLen: 295,
      eyeStyle: 'cartoon_brown', noseStyle: 'cartoon', softLips: false, rimLight: false, celShadow: false,
      radialSkin: false, richTraits: false,
    },
    P2_pinoy_chibi_cel: {
      tag: 'P2', ink: '#211613', innerInk: '#211613', lw: 10, innerLw: 7.5,
      headRX: 172, headRY: 184, bodyW: 268, bodyH: 380, legLen: 335,
      eyeStyle: 'warm_anime_brown', noseStyle: 'soft_rounded', softLips: false, rimLight: false, celShadow: true,
      radialSkin: false, richTraits: false,
    },
    P3_komiks_drama: {
      tag: 'P3', ink: '#1c1412', innerInk: '#1c1412', lw: 7, innerLw: 5.5,
      headRX: 124, headRY: 152, bodyW: 268, bodyH: 455, legLen: 500,
      eyeStyle: 'komiks_expressive', noseStyle: 'comic', softLips: true, rimLight: false, celShadow: true,
      radialSkin: false, richTraits: false,
    },
    P4_soft_storybook_ph: {
      tag: 'P4', ink: '#4a2c20', innerInk: '#4a2c20', lw: 6, innerLw: 5.5,
      headRX: 150, headRY: 168, bodyW: 274, bodyH: 410, legLen: 390,
      eyeStyle: 'storybook_almond', noseStyle: 'soft_rounded', softLips: true, rimLight: false, celShadow: true,
      radialSkin: true, richTraits: true,
    },
    P5_bold_graphic_ph: {
      tag: 'P5', ink: '#2c1b15', innerInk: '#2c1b15', lw: 4, innerLw: 4.5,
      headRX: 148, headRY: 166, bodyW: 278, bodyH: 420, legLen: 415,
      eyeStyle: 'graphic_bold', noseStyle: 'soft_rounded', softLips: true, rimLight: true, celShadow: true,
      radialSkin: false, richTraits: false,
    },
    // --- P1 (Style/Silhouette) x P4 (Expressions/Features/Character Distinction) HYBRIDS ---
    H1_p1p4_bold: {
      tag: 'H1', ink: '#241715', innerInk: '#241715', lw: 14, innerLw: 8.5,
      headRX: 170, headRY: 186, bodyW: 288, bodyH: 382, legLen: 302,
      eyeStyle: 'p1p4_expressive', noseStyle: 'soft_rounded', softLips: true, rimLight: false, celShadow: false,
      radialSkin: true, richTraits: true,
    },
    H2_p1p4_dualweight: {
      tag: 'H2', ink: '#241715', innerInk: '#4a2c20', lw: 14, innerLw: 5.0,
      headRX: 168, headRY: 184, bodyW: 284, bodyH: 388, legLen: 312,
      eyeStyle: 'p1p4_expressive', noseStyle: 'soft_rounded', softLips: true, rimLight: false, celShadow: true,
      radialSkin: true, richTraits: true,
    },
    H3_p1p4_cinematic_rim: {
      tag: 'H3', ink: '#241715', innerInk: '#4a2c20', lw: 14, innerLw: 5.0,
      headRX: 168, headRY: 184, bodyW: 284, bodyH: 388, legLen: 312,
      eyeStyle: 'p1p4_expressive', noseStyle: 'soft_rounded', softLips: true, rimLight: true, celShadow: true,
      radialSkin: true, richTraits: true,
    },
  };
  const cfg = cfgMap[styleId] || cfgMap.H2_p1p4_dualweight;
  const sChild = isChild ? 0.76 : 1.0;

  // Deterministic transition blending (pure function of state — parallel-worker safe!)
  const rawPoseBlend = state.poseBlend !== undefined ? Math.max(0, Math.min(1, state.poseBlend)) : 1;
  const pBlend = rawPoseBlend * rawPoseBlend * (3 - 2 * rawPoseBlend);
  const effectivePose = (state.poseFrom && pBlend < 0.5) ? state.poseFrom : pose;
  const normOrientation = String(state.orientation || '').toUpperCase();
  const isBackView = Boolean(state.backView) || normOrientation === 'BACK_OTS';
  const isThreeQuarter = !isBackView && (normOrientation === 'THREE_QUARTER' || effectivePose === 'WALK_3Q' || effectivePose === 'DOOR_OPEN_STEP');
  const isKneel = effectivePose === 'kneel' || effectivePose === 'cry_crouch';
  const isSit = effectivePose === 'sit' || effectivePose === 'sit_typing' || effectivePose === 'sit_sad';
  const isRun = effectivePose === 'run';
  const isSneak = effectivePose === 'walk_sneak';
  const isWalkCarry = effectivePose === 'walk_carry';
  const isWalk = effectivePose === 'walk' || effectivePose === 'WALK_3Q' || isWalkCarry || isSneak;
  const isKick = effectivePose === 'kick';
  const isReachUp = effectivePose === 'reach_up';
  const isScratchHead = effectivePose === 'scratch_head';
  const isCoverNose = effectivePose === 'cover_nose';
  const isTremble = effectivePose === 'tremble_fear';
  const kickU = isKick
    ? (state.kickPhase !== undefined
      ? Math.max(0, Math.min(1, state.kickPhase))
      : (0.82 + 0.18 * Math.sin(t * 4.8)))
    : 0;
  const doorCrouchU = (isReachUp && state.doorBottomY !== undefined)
    ? Math.max(0, Math.min(1, (1.45 - Number(state.doorBottomY)) / 1.25))
    : 0;
  const walkSpeed = state.speed !== undefined ? Math.max(0.4, Math.min(2.4, state.speed)) : 1.0;
  const walkPhase = state.walkPhase !== undefined
    ? state.walkPhase
    : (isRun ? t * 11.5 * walkSpeed : (isSneak ? t * 4.8 * walkSpeed : t * 7.0 * walkSpeed));
  // 3/4 directional cue (0 = front-on, +0.85 = true 3/4 orientation!)
  const walkDir = state.walkDir !== undefined
    ? Math.max(-1, Math.min(1, state.walkDir))
    : (isThreeQuarter ? 0.86 : ((isWalk || isRun) ? 0.80 : 0));

  // Subtle deterministic breathing + hair/dress secondary motion + horror micro-tremor (pure function of t!)
  const tremorX = isTremble ? Math.sin(t * 42) * 3.8 : 0;
  const tremorY = isTremble ? Math.cos(t * 37) * 2.2 : 0;
  const breath = Math.sin(t * 2.35) * (isRun ? 6 : 3.5);
  const hairSway = Math.sin(t * 2.1 + 0.6) * (isRun ? 22 : (isWalk ? 13 : 5)) - walkDir * 9;
  const dressSway = Math.sin(t * 2.4) * (isRun ? 18 : (isWalk ? 11 : 4)) - walkDir * 8;

  // Stepped 2.5D vertical stride bounce (kills linear rail-sliding during walk & walk_carry!)
  const hop = isRun
    ? Math.abs(Math.sin(walkPhase)) * 34
    : (isWalkCarry
      ? Math.abs(Math.sin(walkPhase)) * 18
      : (isSneak ? Math.abs(Math.sin(walkPhase)) * 12 : (isWalk ? Math.abs(Math.sin(walkPhase)) * 18 : Math.abs(breath) * 0.6)));
  const footY = CH - 24;
  const legLen = cfg.legLen * sChild * (isKneel ? 0.48 : (isSit ? 0.56 : (isSneak ? 0.84 : (1.0 - 0.34 * doorCrouchU))));
  const bodyH = cfg.bodyH * sChild * (1.0 - 0.12 * doorCrouchU);
  const bodyW = cfg.bodyW * sChild * (cfg.richTraits ? (o.shoulderScale || 1.0) : 1.0) * (isThreeQuarter ? 0.88 : 1.0);
  const headRX = cfg.headRX * (isChild ? 0.88 : 1.0);
  const headRY = cfg.headRY * (isChild ? 0.88 : 1.0);
  const legTopY = footY - legLen - hop
    + (effectivePose === 'pickup' ? 28 * sChild : (effectivePose === 'sit_sad' ? 12 * sChild : (isWalkCarry ? 18 * sChild : (isKick ? 12 * kickU * sChild : 0))))
    + tremorY;
  const bodyTopY = legTopY - bodyH + 22 - breath * 0.45 + ((effectivePose === 'shrug' || isScratchHead) ? -8 : 0);
  const neckH = cfg.tag === 'P1' ? 8 : (cfg.tag === 'P3' ? 42 : (cfg.tag.startsWith('H') ? 14 : 24));
  const headCY = bodyTopY - headRY - neckH + 14 + (effectivePose === 'sit_sad' ? 14 : 0);
  const walkLeanSign = Math.abs(walkDir) > 0.1 ? Math.sign(walkDir) : 1;
  const bodyLeanRad = isBackView
    ? (isKick ? (-0.05 * kickU) : 0)
    : (effectivePose === 'lean' ? 0.08
      : (effectivePose === 'peek' || effectivePose === 'peek_corner') ? 0.13
      : (effectivePose === 'pickup' || isSneak) ? 0.11
      : isWalkCarry ? (0.095 * walkLeanSign + Math.sin(walkPhase) * 0.012)
      : isKick ? (-0.075 * kickU)
      : (isRun ? 0.095 * walkLeanSign : (isWalk ? (0.065 * walkLeanSign + Math.sin(walkPhase) * 0.014) : 0)));
  // Cohesive upper-body forward stride lean rotation around hip pivot (cx, legTopY) for walk/walk_carry/run
  const upperLeanRad = (!isBackView && (isWalk || isRun)) ? bodyLeanRad : 0;
  const rotUpper = (pt) => {
    if (!upperLeanRad || !pt) return pt;
    const dx = pt[0] - cx;
    const dy = pt[1] - legTopY;
    const c = Math.cos(upperLeanRad);
    const s = Math.sin(upperLeanRad);
    return [cx + dx * c - dy * s, legTopY + dx * s + dy * c];
  };
  const headOffsetX = (upperLeanRad ? 0 : Math.sin(bodyLeanRad) * 90) + tremorX;
  const headCX = cx + headOffsetX;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. Back hair layer (front-view only; rear-view draws full back hair after cranium)
  if (!isBackView) {
    ctx.save();
    if (upperLeanRad) {
      ctx.translate(cx, legTopY);
      ctx.rotate(upperLeanRad);
      ctx.translate(-cx, -legTopY);
    }
    drawPHBackHair(ctx, cx + tremorX, headCY, headRX, headRY, o.hairStyle, o.hairHex, cfg.ink, cfg.lw, hairSway);
    ctx.restore();
  }

  // 2. Two-Segment Knee-IK Legs & Footwear (directional 3/4 depth shading + rear-view & anti-foot-sliding!)
  const stride = isRun
    ? Math.sin(walkPhase) * 108
    : (isSneak ? Math.sin(walkPhase) * 48 : (isWalkCarry ? Math.sin(walkPhase) * 62 : (isWalk ? Math.sin(walkPhase) * 78 : (effectivePose === 'climb' ? Math.sin(t * 6) * 44 : 0))));
  // Draw back leg first when walking in 3/4 so front stride cleanly overlaps!
  const legOrder = walkDir >= 0 ? [-1, 1] : [1, -1];
  const supports = [];
  for (const s of legOrder) {
    const isBackLimb = (isWalk || isRun) && Math.abs(walkDir) > 0.25 && (s === (walkDir >= 0 ? -1 : 1));
    const isKickingLeg = isKick && s === 1;
    const isKickPlantLeg = isKick && s === -1;
    const hipX = isKickingLeg
      ? (cx + tremorX + bodyW * 0.22)
      : (isKickPlantLeg
        ? (cx + tremorX - bodyW * 0.24 - 10 * kickU)
        : (cx + tremorX + s * (bodyW * (isKneel ? 0.28 : (isSit ? 0.26 : (isBackLimb ? 0.18 : 0.23)))) + walkDir * 8));
    const hipY = legTopY - 4;
    const phaseOff = s === -1 ? 0 : Math.PI;
    const lift = isRun
      ? Math.max(0, Math.sin(walkPhase + phaseOff)) * 56
      : (isSneak ? Math.max(0, Math.sin(walkPhase + phaseOff)) * 34 : (isWalk ? Math.max(0, Math.sin(walkPhase + phaseOff)) * (isWalkCarry ? 26 : 34) : (effectivePose === 'climb' ? Math.max(0, Math.sin(t * 6 + phaseOff)) * 42 : 0)));
    const footX = isKickingLeg
      ? (isBackView ? (hipX + 54 * kickU) : (hipX + 225 * kickU))
      : (isKickPlantLeg
        ? (hipX - 14 * kickU)
        : (hipX + (s === -1 ? -stride * 0.56 : stride * 0.56) + (isSit ? s * 8 : 0)));
    const lyBot = isKickingLeg
      ? (isBackView ? (footY - 16 - 148 * kickU) : (footY - 12 - 122 * kickU))
      : (footY - 12 - lift);
    const ankleY = lyBot - 14;
    const distLeg = Math.max(10, Math.hypot(footX - hipX, ankleY - hipY));
    const bendRatio = (isSit || isKneel)
      ? 0.535
      : (isKickingLeg
        ? (isBackView ? (0.558 - 0.03 * kickU) : (0.536 - 0.032 * kickU))
        : (isKickPlantLeg
          ? 0.520
          : (doorCrouchU > 0.05
            ? (0.502 + 0.048 * doorCrouchU)
            : (isSneak ? 0.53 : (isWalkCarry ? 0.528 : (isRun ? 0.522 : (isWalk ? 0.512 : 0.5002)))))));
    const segL = distLeg * bendRatio;
    // Directional forward knee bend during 3/4 walk/run or kick; outward clean bend when static/sit/kneel/crouch
    const outwardSign = isKick
      ? (isBackView ? 1 : -1)
      : ((isWalk || isRun) && Math.abs(walkDir) > 0.3 ? (walkDir >= 0 ? -1 : 1) : -s);
    const [kneeX, kneeY] = solve2SegJoint(hipX, hipY, footX, ankleY, segL, segL, outwardSign);
    const legW = cfg.tag === 'P3' ? 62 : 58;
    const legFill = (isDress || isShorts) ? o.skinHex : o.pantsHex;
    const backShade = isBackLimb ? 'rgba(26, 16, 12, 0.24)' : null;

    draw2SegLimb(ctx, hipX, hipY, kneeX, kneeY, footX, lyBot - 14, legW, legFill, cfg.ink, cfg.lw, backShade);
    if (isShorts) {
      const shortX = hipX + (kneeX - hipX) * 0.82;
      const shortY = hipY + (kneeY - hipY) * 0.82;
      drawLimb(ctx, hipX, hipY, shortX, shortY, legW * 1.12, o.pantsHex, cfg.ink, cfg.lw, backShade);
    }
    if (!isKneel) {
      const kickTilt = isKickingLeg ? (isBackView ? (-0.36 * kickU) : (-0.52 * kickU)) : 0;
      drawPHFootwear(ctx, footX, lyBot, s, o.footwear, cfg.ink, cfg.lw, kickTilt, isBackView, isBackView && isKickingLeg && kickU > 0.15);
      // Export exact planted-foot sole contact pixel (skip raised kicking leg — Engine v6 M2!)
      if (!isKickingLeg) {
        const strokeHalf = cfg.lw > 0
          ? (isBackView ? Math.max(4, cfg.lw * 0.82) * 0.5 : (o.footwear === 'tsinelas' ? Math.max(4, cfg.lw * 0.8) * 0.5 : cfg.lw * 0.5))
          : 0;
        const soleBotV = isBackView
          ? (lyBot + 20 + strokeHalf)
          : (o.footwear === 'tsinelas' ? (lyBot + 19 + strokeHalf) : (lyBot + 21 + strokeHalf));
        supports.push({
          u: Number(footX.toFixed(1)),
          v: Number(Math.min(CH - 1, soleBotV).toFixed(1)),
          contactType: 'floor',
          part: s < 0 ? 'left_sole' : 'right_sole',
        });
      }
    } else {
      ctx.beginPath();
      ctx.ellipse(footX + s * 18, lyBot - 4, 34, 18, 0, 0, Math.PI * 2);
      ctx.fillStyle = o.pantsHex || '#1e293b';
      ctx.fill();
      if (cfg.lw > 0) {
        ctx.lineWidth = cfg.lw;
        ctx.strokeStyle = cfg.ink;
        ctx.stroke();
      }
      const kneeBotV = lyBot - 4 + 18 + (cfg.lw > 0 ? cfg.lw * 0.5 : 0);
      supports.push({
        u: Number((footX + s * 18).toFixed(1)),
        v: Number(Math.min(CH - 1, kneeBotV).toFixed(1)),
        contactType: 'knee',
        part: s < 0 ? 'left_knee' : 'right_knee',
      });
    }
  }
  if (isSit) {
    supports.push({
      u: Number((cx + tremorX).toFixed(1)),
      v: Number(Math.min(CH - 1, legTopY + 14).toFixed(1)),
      contactType: 'seat',
      part: 'pelvis_seat',
    });
  }

  // Apply cohesive forward stride lean to upper body (arms, torso, neck, head, hair) while keeping legs planted!
  ctx.save();
  if (upperLeanRad) {
    ctx.translate(cx, legTopY);
    ctx.rotate(upperLeanRad);
    ctx.translate(-cx, -legTopY);
  }

  // 3. Two-Segment Elbow-IK Articulated Arms + Expressive Hands (v3 full acting library!)
  const poseTargets = (pName) => {
    const syBase = bodyTopY + 56;
    let lT = [cx - bodyW * 0.74, bodyTopY + bodyH * 0.72];
    let rT = [cx + bodyW * 0.74, bodyTopY + bodyH * 0.72];
    let hL = 'relaxed';
    let hR = 'relaxed';
    let bendL = 1;
    let bendR = -1;
    if (pName === 'arms_out') {
      lT = [cx - bodyW * 1.16, bodyTopY + bodyH * 0.30];
      rT = [cx + bodyW * 1.16, bodyTopY + bodyH * 0.30];
      hL = expr === 'angry' ? 'fist' : 'open';
      hR = expr === 'angry' ? 'fist' : 'open';
      bendL = -1; bendR = 1;
    } else if (pName === 'wave') {
      rT = [cx + bodyW * 1.06 + Math.sin(t * 5.2) * 38, bodyTopY - 56];
      hR = 'wave'; bendL = 1; bendR = 1;
    } else if (pName === 'point') {
      // Dynamic World-Vector Deictic IK Solver (Engine v5 — fixes D11/D24 misdirected static pointing!)
      if (Array.isArray(state.pointVec) && state.pointVec.length >= 2) {
        const vx = Number(state.pointVec[0]) || 0;
        const vy = Number(state.pointVec[1]) || 0; // +vy = UP in world space (inverted in canvas Y!)
        const mag = Math.hypot(vx, vy) || 1;
        const reach = bodyW * 1.18;
        const sxR = cx + bodyW * 0.46;
        const syR = bodyTopY + 56;
        rT = [sxR + (vx / mag) * reach, syR - (vy / mag) * reach];
        hR = 'point'; bendL = 1; bendR = vy > 0.2 ? -1 : 1;
      } else {
        rT = [cx + bodyW * 1.24, bodyTopY + bodyH * 0.22];
        hR = 'point'; bendL = 1; bendR = 1;
      }
    } else if (pName === 'point_up' || pName === 'point_up_right') {
      lT = [cx - bodyW * 0.68, bodyTopY + bodyH * 0.72];
      rT = [cx + bodyW * 0.86, bodyTopY - 128];
      hR = 'point'; bendL = 1; bendR = -1;
    } else if (pName === 'point_up_left') {
      lT = [cx - bodyW * 0.86, bodyTopY - 128];
      rT = [cx + bodyW * 0.68, bodyTopY + bodyH * 0.72];
      hL = 'point'; bendL = 1; bendR = -1;
    } else if (pName === 'reach_up') {
      if (state.doorBottomY !== undefined) {
        const actorH = o.height || 2.84;
        const clampedDoorY = Math.max(0.14, Math.min(actorH * 0.94, Number(state.doorBottomY)));
        const handTargetY = CH * (1 - clampedDoorY / actorH);
        const tremor = Math.sin(t * 22) * 5;
        lT = [cx - bodyW * 0.56, handTargetY + tremor];
        rT = [cx + bodyW * 0.56, handTargetY - tremor];
        hL = 'grip'; hR = 'grip'; bendL = 1; bendR = -1;
      } else {
        // High two-hand overhead reach for physically touching & prying open ceiling hatches (fixes D13!)
        const pry = Math.sin(t * 5.2) * 18;
        lT = [cx - bodyW * 0.56, headCY - headRY - 76 + pry];
        rT = [cx + bodyW * 0.56, headCY - headRY - 88 - pry];
        hL = 'grip'; hR = 'grip'; bendL = 1; bendR = -1;
      }
    } else if (pName === 'hold_two_hands') {
      if (isBackView) {
        // Gripping front-held wide box from behind: elbows & white-knuckle hands visible at outer box corners
        lT = [cx - bodyW * 0.82, bodyTopY + bodyH * 0.54 + Math.sin(t * 2.2) * 4];
        rT = [cx + bodyW * 0.82, bodyTopY + bodyH * 0.54 + Math.sin(t * 2.2) * 4];
      } else {
        // Two-handed front hold for framed portraits, letters, or boxes (fixes D07 levitating portrait!)
        lT = [cx - bodyW * 0.46, bodyTopY + bodyH * 0.50 + Math.sin(t * 2.2) * 4];
        rT = [cx + bodyW * 0.46, bodyTopY + bodyH * 0.50 + Math.sin(t * 2.2) * 4];
      }
      hL = 'grip'; hR = 'grip'; bendL = 1; bendR = -1;
    } else if (pName === 'gasp_recoil') {
      // Asymmetric horrified hand-over-mouth + braced defensive hand (replaces stiff crab-claw in D24!)
      lT = [cx - bodyW * 0.64 + tremorX, bodyTopY + bodyH * 0.54 + tremorY];
      rT = [cx + 22 + tremorX, headCY + headRY * 0.56 + tremorY];
      hL = 'open'; hR = 'cover_face'; bendL = 1; bendR = -1;
    } else if (pName === 'walk' || pName === 'WALK_3Q') {
      // Grounded 3/4 natural opposite-arm swing tucked cleanly close to torso (NO jumping-jack flapping!)
      const swingL = stride * 0.55;
      const swingR = -stride * 0.55;
      lT = [cx - bodyW * 0.56 + swingL + walkDir * 14, bodyTopY + bodyH * 0.74 - Math.abs(swingL) * 0.14];
      rT = [cx + bodyW * 0.56 + swingR + walkDir * 14, bodyTopY + bodyH * 0.74 - Math.abs(swingR) * 0.14];
      hL = 'relaxed'; hR = 'relaxed'; bendL = 1; bendR = -1;
    } else if (pName === 'IDLE_COUNTER') {
      lT = [cx - bodyW * 0.66, bodyTopY + bodyH * 0.74];
      rT = [cx + bodyW * 0.66, bodyTopY + bodyH * 0.74];
      hL = 'relaxed'; hR = 'relaxed'; bendL = 1; bendR = -1;
    } else if (pName === 'SIP_AT_MOUTH') {
      // Right hand grips cup sleeve at upper-chest height so straw tip reaches mouth cleanly (never covers eyes/glasses!)
      lT = [cx - bodyW * 0.64, bodyTopY + bodyH * 0.80];
      rT = [cx + bodyW * 0.44, bodyTopY + bodyH * 0.18];
      hL = 'relaxed'; hR = 'grip'; bendL = 1; bendR = 1;
    } else if (pName === 'HOLD_FORK_BITE') {
      lT = [cx - bodyW * 0.60, bodyTopY + bodyH * 0.72];
      rT = [cx + bodyW * 0.36, headCY + headRY * 0.80];
      hL = 'relaxed'; hR = 'grip'; bendL = 1; bendR = 1;
    } else if (pName === 'TOAST_RAISE') {
      lT = [cx - bodyW * 0.68, bodyTopY + bodyH * 0.74];
      rT = [cx + bodyW * 0.86, headCY + headRY * 0.42];
      hL = 'relaxed'; hR = 'grip'; bendL = 1; bendR = 1;
    } else if (pName === 'PLACE_BILL') {
      lT = [cx - bodyW * 0.66, bodyTopY + bodyH * 0.74];
      rT = [cx + bodyW * 0.90, bodyTopY + bodyH * 0.64];
      hL = 'relaxed'; hR = 'open'; bendL = 1; bendR = 1;
    } else if (pName === 'DOOR_OPEN_STEP') {
      lT = [cx - bodyW * 0.56, bodyTopY + bodyH * 0.74];
      rT = [cx + bodyW * 1.00, bodyTopY + bodyH * 0.44];
      hL = 'relaxed'; hR = 'grip'; bendL = 1; bendR = 1;
    } else if (pName === 'LEAN_SUSPICIOUS') {
      lT = [cx - bodyW * 0.68, bodyTopY + bodyH * 0.66];
      rT = [cx + bodyW * 0.40, bodyTopY + bodyH * 0.24];
      hL = 'relaxed'; hR = 'relaxed'; bendL = 1; bendR = 1;
    } else if (pName === 'SIGH_SLUMP') {
      lT = [cx - bodyW * 0.62, bodyTopY + bodyH * 0.74];
      rT = [cx + bodyW * 0.24, headCY + headRY * 0.88];
      hL = 'open'; hR = 'open'; bendL = 1; bendR = 1;
    } else if (pName === 'WIPING_COUNTER') {
      lT = [cx - bodyW * 0.66, bodyTopY + bodyH * 0.74];
      rT = [cx + bodyW * 0.42 + Math.sin(t * 4.2) * 52, bodyTopY + bodyH * 0.68];
      hL = 'relaxed'; hR = 'grip'; bendL = 1; bendR = 1;
    } else if (pName === 'QUEUE_CHAT_HOLDING_CUP') {
      lT = [cx - bodyW * 0.58, bodyTopY + bodyH * 0.74];
      rT = [cx + bodyW * 0.56, bodyTopY + bodyH * 0.48];
      hL = 'relaxed'; hR = 'grip'; bendL = 1; bendR = 1;
    } else if (pName === 'walk_carry') {
      // Heavy-load two-handed outer-corner box grip (Cut 05 & Cut 06 — clears box edges & chin!)
      const carryShift = (Math.abs(walkDir) > 0.1 ? walkDir : 0) * 28;
      const heave = Math.sin(walkPhase) * 5;
      lT = [cx - bodyW * 0.86 + carryShift, bodyTopY + bodyH * 0.70 + heave];
      rT = [cx + bodyW * 0.90 + carryShift, bodyTopY + bodyH * 0.70 + heave];
      hL = 'grip'; hR = 'grip'; bendL = 1; bendR = -1;
    } else if (pName === 'kick') {
      // Box-carry grip maintained while kicking garage door; sharp asymmetric slip droop with kickU (Cut 08)
      const slipDrop = kickU * 48;
      const xShift = isBackView ? 0 : 12;
      lT = [cx - bodyW * 0.78 + xShift, bodyTopY + bodyH * 0.56 + slipDrop * 0.55];
      rT = [cx + bodyW * 0.80 + xShift, bodyTopY + bodyH * 0.62 + slipDrop];
      hL = 'grip'; hR = 'grip'; bendL = 1; bendR = -1;
    } else if (pName === 'scratch_head') {
      // Awkward wince: left hand half-shrugs, right hand scratches behind head (Cut 10)
      const scratchBob = Math.sin(t * 8.5) * 8;
      lT = [cx - bodyW * 0.88, bodyTopY + bodyH * 0.44];
      rT = [headCX + headRX * 0.78, headCY - headRY * 0.22 + scratchBob];
      hL = 'open'; hR = 'grip'; bendL = -1; bendR = 1;
    } else if (pName === 'cover_nose') {
      // One hand pulls collar/forearm over nose & mouth in disgust (Cut 13 — distinct from hold_face goggles!)
      lT = [cx - bodyW * 0.72, bodyTopY + bodyH * 0.64];
      rT = [cx + 16, headCY + headRY * 0.22];
      hL = 'open'; hR = 'grip'; bendL = 1; bendR = 1;
    } else if (pName === 'walk_sneak') {
      // Crouched cautious walk with naturally tucked bent arms (zero T-pose!)
      lT = [cx - bodyW * 0.62 - stride * 0.35, bodyTopY + bodyH * 0.58];
      rT = [cx + bodyW * 0.66 + stride * 0.35, bodyTopY + bodyH * 0.54];
      hL = 'open'; hR = 'open'; bendL = 1; bendR = -1;
    } else if (pName === 'run') {
      const swingL = stride * 0.82;
      const swingR = -stride * 0.82;
      lT = [cx - bodyW * 0.92 + swingL, bodyTopY + bodyH * 0.32 - Math.abs(swingL) * 0.24];
      rT = [cx + bodyW * 0.92 + swingR, bodyTopY + bodyH * 0.32 - Math.abs(swingR) * 0.24];
      hL = 'fist'; hR = 'fist'; bendL = -1; bendR = 1;
    } else if (pName === 'hold_prop') {
      lT = [cx - bodyW * 0.72, bodyTopY + bodyH * 0.72];
      rT = [cx + bodyW * 0.98, bodyTopY + bodyH * 0.44 + Math.sin(t * 2.8) * 6];
      hR = 'grip'; bendL = 1; bendR = 1;
    } else if (pName === 'toast_raise') {
      // Natural toast/salute pose: lifts right arm & hand cleanly to shoulder/chin-right height for cups/mugs!
      const toastBob = Math.sin(t * 2.4) * 5;
      lT = [cx - bodyW * 0.70, bodyTopY + bodyH * 0.72];
      rT = [cx + bodyW * 0.88, headCY + headRY * 0.58 + toastBob];
      hL = 'relaxed'; hR = 'grip'; bendL = 1; bendR = 1;
    } else if (pName === 'hand_off' || pName === 'handshake') {
      lT = [cx - bodyW * 0.70, bodyTopY + bodyH * 0.68];
      rT = [cx + bodyW * 1.18, bodyTopY + bodyH * 0.36 + Math.sin(t * 2.4) * 5];
      hR = pName === 'handshake' ? 'open' : 'grip'; bendL = 1; bendR = 1;
    } else if (pName === 'door_knock') {
      const knock = Math.max(0, Math.sin(t * 14)) * 26;
      lT = [cx - bodyW * 0.72, bodyTopY + bodyH * 0.70];
      rT = [cx + bodyW * 0.96 + knock, bodyTopY + bodyH * 0.14 - knock * 0.3];
      hR = 'fist'; bendL = 1; bendR = 1;
    } else if (pName === 'door_open') {
      lT = [cx - bodyW * 0.70, bodyTopY + bodyH * 0.70];
      rT = [cx + bodyW * 1.14, bodyTopY + bodyH * 0.40 + Math.sin(t * 2.0) * 6];
      hR = 'grip'; bendL = 1; bendR = 1;
    } else if (pName === 'shrug') {
      lT = [cx - bodyW * 0.96, bodyTopY + bodyH * 0.36];
      rT = [cx + bodyW * 0.96, bodyTopY + bodyH * 0.36];
      hL = 'open'; hR = 'open'; bendL = -1; bendR = 1;
    } else if (pName === 'beckon') {
      const curl = Math.sin(t * 6.5) * 24;
      lT = [cx - bodyW * 0.70, bodyTopY + bodyH * 0.72];
      rT = [cx + bodyW * 0.96 - curl, bodyTopY + bodyH * 0.16 + Math.abs(curl) * 0.4];
      hR = 'wave'; bendL = 1; bendR = 1;
    } else if (pName === 'tremble_fear') {
      lT = [cx - bodyW * 0.62 + tremorX * 1.4, bodyTopY + bodyH * 0.36 + tremorY];
      rT = [cx + bodyW * 0.62 + tremorX * 1.4, bodyTopY + bodyH * 0.36 - tremorY];
      hL = 'open'; hR = 'open'; bendL = 1; bendR = -1;
    } else if (pName === 'head_turn_look') {
      lT = [cx - bodyW * 0.76, bodyTopY + bodyH * 0.68];
      rT = [cx + bodyW * 0.86, bodyTopY + bodyH * 0.56];
      hR = 'open'; bendL = 1; bendR = -1;
    } else if (pName === 'pickup') {
      lT = [cx - bodyW * 0.76, bodyTopY + bodyH * 0.56];
      rT = [cx + bodyW * 0.78, bodyTopY + bodyH * 1.02];
      hR = 'grip'; bendL = 1; bendR = -1;
    } else if (pName === 'sit') {
      lT = [cx - bodyW * 0.64, bodyTopY + bodyH * 0.78];
      rT = [cx + bodyW * 0.64, bodyTopY + bodyH * 0.78];
      hL = 'open'; hR = 'open'; bendL = 1; bendR = -1;
    } else if (pName === 'sit_typing') {
      const tap = Math.sin(t * 15) * 10;
      lT = [cx - bodyW * 0.38, bodyTopY + bodyH * 0.62 + tap];
      rT = [cx + bodyW * 0.42, bodyTopY + bodyH * 0.62 - tap];
      hL = 'open'; hR = 'open'; bendL = 1; bendR = -1;
    } else if (pName === 'sit_sad') {
      lT = [cx - bodyW * 0.32, bodyTopY + bodyH * 0.76];
      rT = [cx + bodyW * 0.32, bodyTopY + bodyH * 0.76];
      hL = 'relaxed'; hR = 'relaxed'; bendL = 1; bendR = -1;
    } else if (pName === 'lean') {
      lT = [cx - bodyW * 0.88, bodyTopY + bodyH * 0.58];
      rT = [cx + bodyW * 0.98, bodyTopY + bodyH * 0.46];
      hR = 'open'; bendL = 1; bendR = 1;
    } else if (pName === 'peek' || pName === 'peek_corner') {
      lT = [cx - bodyW * 0.70, bodyTopY + bodyH * 0.68];
      rT = [cx + bodyW * (pName === 'peek_corner' ? 1.02 : 0.84), bodyTopY + bodyH * 0.08];
      hR = pName === 'peek_corner' ? 'grip' : 'open'; bendL = 1; bendR = 1;
    } else if (pName === 'climb') {
      lT = [cx - bodyW * 0.68, bodyTopY - 68 + Math.sin(t * 6) * 28];
      rT = [cx + bodyW * 0.68, bodyTopY - 40 - Math.sin(t * 6) * 28];
      hL = 'grip'; hR = 'grip'; bendL = -1; bendR = 1;
    } else if (pName === 'hold_hands') {
      lT = [cx - bodyW * 0.92, bodyTopY + bodyH * 0.52];
      rT = [cx + bodyW * 1.12, bodyTopY + bodyH * 0.48];
      hL = 'grip'; hR = 'grip'; bendL = -1; bendR = 1;
    } else if (pName === 'reach_cheeks') {
      lT = [cx + bodyW * 0.72, bodyTopY - 22];
      rT = [cx + bodyW * 1.12, bodyTopY - 32];
      hL = 'open'; hR = 'open'; bendL = 1; bendR = 1;
    } else if (pName === 'aim_rifle') {
      lT = [cx + bodyW * 0.62, bodyTopY + bodyH * 0.36];
      rT = [cx + bodyW * 1.06, bodyTopY + bodyH * 0.26];
      hL = 'grip'; hR = 'grip'; bendL = 1; bendR = 1;
    } else if (pName === 'kneel') {
      lT = [cx - bodyW * 0.70, bodyTopY + bodyH * 0.74];
      rT = [cx + bodyW * 0.70, bodyTopY + bodyH * 0.74];
      hL = 'open'; hR = 'open'; bendL = 1; bendR = -1;
    } else if (pName === 'cry_crouch') {
      lT = [cx - bodyW * 0.42, bodyTopY + bodyH * 0.35];
      rT = [cx + bodyW * 0.42, bodyTopY + bodyH * 0.35];
      hL = 'cover_face'; hR = 'cover_face'; bendL = 1; bendR = -1;
    } else if (expr === 'angry') {
      hL = 'fist'; hR = 'fist';
    }
    if (state.armReachTarget) {
      if (Array.isArray(state.armReachTarget.l)) {
        lT = [cx + state.armReachTarget.l[0] * bodyW, bodyTopY + state.armReachTarget.l[1] * bodyH];
        if (state.armReachTarget.l[2]) hL = state.armReachTarget.l[2];
      }
      if (Array.isArray(state.armReachTarget.r)) {
        rT = [cx + state.armReachTarget.r[0] * bodyW, bodyTopY + state.armReachTarget.r[1] * bodyH];
        if (state.armReachTarget.r[2]) hR = state.armReachTarget.r[2];
      }
    }
    return { lT, rT, hL, hR, bendL, bendR, syBase };
  };

  const curP = poseTargets(pose);
  const fromP = state.poseFrom ? poseTargets(state.poseFrom) : curP;
  const lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const lEnd = lerp2(fromP.lT, curP.lT, pBlend);
  const rEnd = lerp2(fromP.rT, curP.rT, pBlend);
  const handShapeL = state.handL || curP.hL;
  const handShapeR = state.handR || curP.hR;
  const knuckleTension = Boolean(state.knuckleTension || state.sweat);
  const drawArmsOverHead = !isBackView && (effectivePose === 'hold_face' || effectivePose === 'gasp_recoil' || effectivePose === 'cover_nose');
  const armW = (cfg.tag === 'P1' || cfg.tag.startsWith('H')) ? 62 : (cfg.tag === 'P3' ? 52 : 58);
  const shortSleeve = o.outfit === 'pambahay_tee' || o.outfit === 'floral_daster' || o.outfit === 'sando_shorts' || o.outfit === 'barong_casual' || o.outfit === 'casual_polo';
  const handFill = o.outfit === 'chicken_costume' ? '#f59e0b' : (o.outfit === 'skeleton_costume' ? '#f8fafc' : o.skinHex);
  const handSize = armW * 0.56;

  // Exposed world-space anchor coordinates (computed accurately every render!)
  let leftHandPx = [lEnd[0], lEnd[1]];
  let exactMouthPx = null;
  let rightHandPx = [rEnd[0], rEnd[1]];

  const armsSpec = [
    { side: -1, sx: cx - bodyW * 0.46 + headOffsetX * 0.35, sy: bodyTopY + 56, end: lEnd, bend: curP.bendL, shape: handShapeL },
    { side: 1, sx: cx + bodyW * 0.46 + headOffsetX * 0.35, sy: bodyTopY + 56, end: rEnd, bend: curP.bendR, shape: handShapeR },
  ];
  const isArmInFrontOfTorso = (a) => {
    if (isBackView) {
      // In back view, front-reaching box/door arms extend away from camera behind the torso
      return false;
    }
    if (state.armReachTarget?.inFront) return true;
    if (
      effectivePose === 'walk_carry' || effectivePose === 'hold_two_hands' ||
      effectivePose === 'kick' || (effectivePose === 'scratch_head' && a.side > 0) ||
      (effectivePose === 'toast_raise' && a.side > 0) ||
      effectivePose === 'sit_typing' || effectivePose === 'sit_sad' ||
      effectivePose === 'cry_crouch' || effectivePose === 'reach_up' ||
      effectivePose === 'point_up' || effectivePose === 'point_up_left' || effectivePose === 'point_up_right'
    ) {
      return true;
    }
    if ((isWalk || isRun) && Math.abs(walkDir) > 0.25) {
      // Front-side arm draws over torso when swinging forward across silhouette
      const isFrontSide = a.side === (walkDir >= 0 ? 1 : -1);
      if (isFrontSide) return true;
    }
    return false;
  };
  const handTremor = Math.max(0, Math.min(1, Number(state.handTremor || 0)));
  const handTremorSide = state.handTremorSide || 'both';
  function drawOneArm(a) {
    const isBackArm = (isWalk || isRun) && Math.abs(walkDir) > 0.25 && (a.side === (walkDir >= 0 ? -1 : 1));
    const armShade = isBackArm ? 'rgba(26, 16, 12, 0.22)' : null;
    // Localized forearm/hand tremor (vibrates only forearm & hand, keeping torso rock-steady!)
    const applyShake = handTremor > 0.001 && (
      handTremorSide === 'both' ||
      (handTremorSide === 'right' && a.side > 0) ||
      (handTremorSide === 'left' && a.side < 0)
    );
    const hShakeX = applyShake
      ? (Math.sin(t * 47.0 + a.side * 1.7) * 5.2 + Math.sin(t * 73.0) * 2.4) * handTremor
      : 0;
    const hShakeY = applyShake
      ? (Math.cos(t * 53.0 + a.side * 2.3) * 3.8 + Math.cos(t * 67.0) * 1.8) * handTremor
      : 0;
    const endX = a.end[0] + hShakeX;
    const endY = a.end[1] + hShakeY;
    const distArm = Math.max(10, Math.hypot(endX - a.sx, endY - a.sy));
    const isHeroBent = (pose === 'wave' || pose === 'point' || pose === 'hold_prop' || pose === 'toast_raise' || pose === 'hand_off' || pose === 'handshake' || pose === 'peek' || pose === 'peek_corner' || pose === 'lean' || pose === 'run' || pose === 'arms_out' || pose === 'door_knock' || pose === 'door_open' || pose === 'shrug' || pose === 'beckon' || pose === 'walk_carry' || pose === 'kick' || pose === 'scratch_head' || pose === 'cover_nose' || pose === 'sit_typing' || pose === 'sit_sad' || pose === 'reach_up') && (a.shape !== 'relaxed');
    const armRatio = isHeroBent ? 0.514 : (isWalk ? 0.510 : 0.503);
    const segA = distArm * armRatio;
    const [ex, ey] = solve2SegJoint(a.sx, a.sy, endX, endY, segA, segA, a.bend);
    if (shortSleeve) {
      draw2SegLimb(ctx, a.sx, a.sy, ex, ey, endX, endY, armW * 0.86, o.skinHex, cfg.ink, cfg.lw, armShade);
      if (o.outfit !== 'sando_shorts') {
        const slX = a.sx + (ex - a.sx) * 0.72;
        const slY = a.sy + (ey - a.sy) * 0.72;
        drawLimb(ctx, a.sx, a.sy, slX, slY, armW * 1.04, o.topHex, cfg.ink, cfg.lw, armShade);
      }
    } else {
      draw2SegLimb(ctx, a.sx, a.sy, ex, ey, endX, endY, armW, o.topHex, cfg.ink, cfg.lw, armShade);
    }
    const ang = Math.atan2(endY - ey, endX - ex);
    drawPHHand(ctx, endX, endY, ang, a.shape, handSize, handFill, cfg.ink, cfg.lw, a.side, knuckleTension);
    if (a.side < 0) leftHandPx = [endX, endY];
    else rightHandPx = [endX, endY];
  }

  // 3A. Back/Side Arms (behind torso)
  if (!drawArmsOverHead) {
    for (const a of armsSpec) {
      if (!isArmInFrontOfTorso(a)) drawOneArm(a);
    }
  }

  // 4. Torso / Outfit Silhouette (with subtle breath lift & dress hem sway)
  function traceTorsoPath() {
    ctx.beginPath();
    if (isDress) {
      ctx.moveTo(cx - bodyW * 0.48 + headOffsetX * 0.35, bodyTopY + 14);
      ctx.quadraticCurveTo(cx + headOffsetX * 0.35, bodyTopY - 10, cx + bodyW * 0.48 + headOffsetX * 0.35, bodyTopY + 14);
      ctx.lineTo(cx + bodyW * 0.64 + dressSway, bodyTopY + bodyH);
      ctx.lineTo(cx - bodyW * 0.64 + dressSway, bodyTopY + bodyH);
      ctx.closePath();
    } else {
      roundRect(ctx, cx - bodyW * 0.5 + headOffsetX * 0.25, bodyTopY + 8, bodyW, bodyH - 10, (cfg.tag === 'P1' || cfg.tag.startsWith('H')) ? 44 : 32);
    }
  }
  traceTorsoPath();
  ctx.fillStyle = o.topHex;
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (isBackView) {
    drawPHOutfitDetailsBack(ctx, cx, bodyTopY, bodyW, bodyH, o, cfg.innerInk || cfg.ink, cfg.innerLw || cfg.lw);
  } else {
    drawPHOutfitDetails(ctx, cx, bodyTopY, bodyW, bodyH, o, cfg.innerInk || cfg.ink, cfg.innerLw || cfg.lw);
  }
  if (cfg.celShadow) {
    ctx.fillStyle = (cfg.tag === 'P4' || cfg.tag.startsWith('H')) ? 'rgba(60, 32, 22, 0.16)' : 'rgba(20, 16, 24, 0.20)';
    ctx.fillRect(cx + bodyW * 0.14, bodyTopY, bodyW * 0.6, bodyH + 10);
  }
  if (cfg.rimLight) {
    // Baked warm golden rim highlight along left shoulder for E3 pop!
    ctx.fillStyle = 'rgba(255, 220, 155, 0.34)';
    ctx.fillRect(cx - bodyW * 0.52, bodyTopY, 26, bodyH);
  }
  ctx.restore();
  if (cfg.lw > 0) {
    traceTorsoPath();
    ctx.lineWidth = cfg.lw;
    ctx.strokeStyle = cfg.ink;
    ctx.stroke();
  }

  // 4B. Foreground Arms (drawn cleanly OVER torso for walk_carry, sit_typing, sit_sad, and 3/4 walk front arm!)
  if (!drawArmsOverHead) {
    for (const a of armsSpec) {
      if (isArmInFrontOfTorso(a)) drawOneArm(a);
    }
  }

  // 5. Neck (with warm jaw shadow; slightly broader on male characters when richTraits enabled)
  const neckW = (cfg.richTraits && o.gender === 'male') ? 76 : 64;
  if (neckH > 10) {
    roundRect(ctx, cx - neckW * 0.5, bodyTopY - neckH - 16, neckW, neckH + 38, 18);
    ctx.fillStyle = o.skinHex;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = o.skinShade;
    ctx.beginPath();
    ctx.ellipse(cx, bodyTopY - neckH - 4, neckW * 0.78, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (cfg.lw > 0) {
      roundRect(ctx, cx - neckW * 0.5, bodyTopY - neckH - 16, neckW, neckH + 38, 18);
      ctx.lineWidth = cfg.lw;
      ctx.strokeStyle = cfg.ink;
      ctx.stroke();
    }
  }

  // 6. Ears (warm kayumanggi) + authentic PH stud/pearl earrings + 3/4 profile far-ear tuck (fixes D05/D09!)
  const profileTurn = Math.max(-1, Math.min(1, state.turn34 !== undefined ? state.turn34 : (isThreeQuarter ? 0.88 : ((isWalk || isRun) && Math.abs(walkDir) > 0.25 ? walkDir * 0.82 : 0))));
  for (const s of [-1, 1]) {
    // Far-side ear tucks subtly behind head edge during 3/4 walks so silhouette reads genuinely 3/4!
    const isFarEar = (profileTurn > 0.25 && s === 1) || (profileTurn < -0.25 && s === -1);
    const earTuck = isFarEar ? Math.abs(profileTurn) * 26 : 0;
    const earX = cx + s * (headRX * 0.94 - earTuck) - profileTurn * 10;
    const earY = headCY + 14;
    ctx.beginPath();
    ctx.ellipse(earX, earY, isFarEar ? 18 : 24, 34, 0, 0, Math.PI * 2);
    ctx.fillStyle = o.skinHex;
    ctx.fill();
    if (cfg.lw > 0) {
      ctx.lineWidth = cfg.lw;
      ctx.strokeStyle = cfg.ink;
      ctx.stroke();
    }
    if (cfg.richTraits && o.earrings) {
      ctx.beginPath();
      ctx.arc(earX + s * 4, earY + 26, o.earrings === 'pearl' ? 10 : 8, 0, Math.PI * 2);
      ctx.fillStyle = o.earrings === 'pearl' ? '#f8fafc' : '#fbbf24';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = cfg.innerInk || cfg.ink;
      ctx.stroke();
    }
  }

  // 7. Head Shape (distinct silhouette per style & per character faceShape!)
  function traceHeadPath() {
    ctx.beginPath();
    if (cfg.tag === 'P1') {
      ctx.ellipse(cx, headCY + 8, headRX, headRY, 0, 0, Math.PI * 2);
    } else if (cfg.richTraits && o.faceShape === 'square_jaw') {
      // Kuya / Tatay: stronger, slightly wider Pinoy jaw while staying iconic!
      ctx.moveTo(cx - headRX * 0.94, headCY - headRY * 0.10);
      ctx.bezierCurveTo(cx - headRX, headCY - headRY * 1.12, cx + headRX, headCY - headRY * 1.12, cx + headRX * 0.94, headCY - headRY * 0.10);
      ctx.bezierCurveTo(cx + headRX * 0.95, headCY + headRY * 0.72, cx + headRX * 0.56, headCY + headRY * 0.98, cx, headCY + headRY * 1.00);
      ctx.bezierCurveTo(cx - headRX * 0.56, headCY + headRY * 0.98, cx - headRX * 0.95, headCY + headRY * 0.72, cx - headRX * 0.94, headCY - headRY * 0.10);
      ctx.closePath();
    } else if (cfg.richTraits && (o.faceShape === 'chubby' || o.faceShape === 'warm_round')) {
      // Bata / Nanay: fuller warm Pinoy cheeks!
      const cheek = o.faceShape === 'chubby' ? 1.04 : 0.98;
      ctx.moveTo(cx - headRX * 0.94, headCY - headRY * 0.12);
      ctx.bezierCurveTo(cx - headRX, headCY - headRY * 1.10, cx + headRX, headCY - headRY * 1.10, cx + headRX * 0.94, headCY - headRY * 0.12);
      ctx.bezierCurveTo(cx + headRX * cheek, headCY + headRY * 0.74, cx + headRX * 0.48, headCY + headRY * 1.01, cx, headCY + headRY * 1.01);
      ctx.bezierCurveTo(cx - headRX * 0.48, headCY + headRY * 1.01, cx - headRX * cheek, headCY + headRY * 0.74, cx - headRX * 0.94, headCY - headRY * 0.12);
      ctx.closePath();
    } else {
      // Ate / default soft tapered Pinoy oval
      ctx.moveTo(cx - headRX * 0.94, headCY - headRY * 0.10);
      ctx.bezierCurveTo(cx - headRX, headCY - headRY * 1.12, cx + headRX, headCY - headRY * 1.12, cx + headRX * 0.94, headCY - headRY * 0.10);
      ctx.bezierCurveTo(cx + headRX * 0.90, headCY + headRY * 0.66, cx + headRX * 0.34, headCY + headRY * 0.96, cx, headCY + headRY * 1.0);
      ctx.bezierCurveTo(cx - headRX * 0.34, headCY + headRY * 0.96, cx - headRX * 0.90, headCY + headRY * 0.66, cx - headRX * 0.94, headCY - headRY * 0.10);
      ctx.closePath();
    }
  }
  traceHeadPath();
  if (cfg.radialSkin) {
    const fg = ctx.createRadialGradient(cx - 26, headCY - 20, 20, cx, headCY + 10, headRY * 1.15);
    fg.addColorStop(0, o.skinHex);
    fg.addColorStop(1, o.skinShade);
    ctx.fillStyle = fg;
  } else {
    ctx.fillStyle = o.skinHex;
  }
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Organic curved warm facial shading + curved golden rim highlight (H2 / H3 / P4 / P5)
  if (cfg.celShadow) {
    if (cfg.tag.startsWith('H') || cfg.tag === 'P4') {
      // Smooth curved crescent shadow hugging right temple/cheek/chin (zero hard vertical seam!)
      ctx.beginPath();
      ctx.moveTo(cx + headRX * 0.62, headCY - headRY * 1.10);
      ctx.quadraticCurveTo(cx + headRX * 0.44, headCY + headRY * 0.35, cx - headRX * 0.25, headCY + headRY * 1.05);
      ctx.lineTo(cx + headRX * 1.25, headCY + headRY * 1.15);
      ctx.lineTo(cx + headRX * 1.25, headCY - headRY * 1.15);
      ctx.closePath();
      ctx.fillStyle = 'rgba(116, 62, 34, 0.17)';
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(130, 72, 42, 0.16)';
      ctx.fillRect(cx + headRX * 0.34, headCY - headRY, headRX, headRY * 2.2);
    }
  }
  if (cfg.rimLight) {
    if (cfg.tag === 'H3') {
      // Curved warm golden-amber bulb rim hugging left cheek & jawline for E3!
      ctx.beginPath();
      ctx.moveTo(cx - headRX * 0.68, headCY - headRY * 1.05);
      ctx.quadraticCurveTo(cx - headRX * 0.72, headCY + headRY * 0.20, cx - headRX * 0.22, headCY + headRY * 1.02);
      ctx.lineTo(cx - headRX * 1.20, headCY + headRY * 1.10);
      ctx.lineTo(cx - headRX * 1.20, headCY - headRY * 1.10);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 224, 158, 0.40)';
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255, 224, 168, 0.36)';
      ctx.fillRect(cx - headRX, headCY - headRY, 26, headRY * 2.1);
    }
  }
  // Warm Filipino cheek glow (gently softened when tiredEyes=true — front view only!)
  if (!isBackView) {
    const paleAmt = Math.max(0, Math.min(1, state.paleAmt ?? 0));
    if (paleAmt > 0.02) {
      ctx.fillStyle = `rgba(218, 224, 232, ${(paleAmt * 0.36).toFixed(2)})`;
      ctx.fillRect(cx - headRX * 1.15, headCY - headRY * 1.15, headRX * 2.3, headRY * 2.3);
    }
    const blushMul = (o.tiredEyes ? 0.50 : 1.0) * (1 - paleAmt * 0.85);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      const blushR = (cfg.richTraits && o.ageGroup === 'child') ? 34 : 30;
      ctx.ellipse(cx + s * (headRX * 0.54), headCY + headRY * 0.30, blushR, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = (cfg.richTraits && o.ageGroup === 'child')
        ? `rgba(218, 92, 74, ${(0.38 * blushMul).toFixed(2)})`
        : ((cfg.tag === 'P4' || cfg.tag.startsWith('H'))
          ? `rgba(196, 86, 68, ${(0.30 * blushMul).toFixed(2)})`
          : `rgba(214, 96, 82, ${(0.28 * blushMul).toFixed(2)})`);
      ctx.fill();
    }
  }
  ctx.restore();
  if (cfg.lw > 0) {
    traceHeadPath();
    ctx.lineWidth = cfg.lw;
    ctx.strokeStyle = cfg.ink;
    ctx.stroke();
  }

  // 8. Authentic Warm Dark-Brown Filipino Eyes + Expressive Brows! (Skipped cleanly when state.backView === true)
  const rawExprBlend = state.exprBlend !== undefined ? Math.max(0, Math.min(1, state.exprBlend)) : 1;
  const eBlinkDip = (state.exprFrom && rawExprBlend > 0.35 && rawExprBlend < 0.65) ? 0.88 : 0;
  const blink = (state.blink === false || state.noBlink || isBackView) ? 0 : Math.max(state.blink || 0, eBlinkDip);
  const blinkStyle = getBlinkStyleForExpr(expr);
  const microSaccade = Math.sin(t * 0.7) * 0.10 + Math.sin(t * 2.3) * 0.04;
  const baseLook = (state.lookX !== undefined ? state.lookX : (walkDir * 0.65)) + microSaccade;
  const autoLookY = (effectivePose === 'point_up' || effectivePose === 'point_up_left' || effectivePose === 'point_up_right' || effectivePose === 'reach_up')
    ? 0.85
    : ((Array.isArray(state.pointVec) && Math.abs(state.pointVec[1] || 0) > 0.25) ? Math.max(-1, Math.min(1, state.pointVec[1])) : 0);
  const lookY = Math.max(-1, Math.min(1, state.lookY !== undefined ? state.lookY : autoLookY));
  const lookX = baseLook * 9;
  const pupilShiftY = -lookY * 11;
  const headTurnBoost = effectivePose === 'head_turn_look' ? 1.55 : 1.0;
  const profileParallax = profileTurn * 34;
  const faceParallaxX = Math.max(-40, Math.min(40, (baseLook * 8 + walkDir * 6) * headTurnBoost + profileParallax)) + tremorX;
  const eyeY = headCY + headRY * 0.06 - lookY * 12;
  const eyeSep = headRX * (0.38 - Math.abs(profileTurn) * 0.045);
  const faceInk = cfg.innerInk || cfg.ink;
  const faceLw = cfg.innerLw || Math.max(5.5, cfg.lw * 0.72);
  const fcx = cx + faceParallaxX;

  if (isBackView) {
    // Rear / 3-4 Back-of-Head Hair & Tapered Nape (NO front eyes, nose, or mouth!)
    drawPHBackViewHair(ctx, cx + tremorX, headCY, headRX, headRY, o.hairStyle, o.hairHex, cfg.ink, cfg.lw, hairSway, Boolean(state.darkRoom));
  } else {

  for (const s of [-1, 1]) {
    const isFarEye = (profileTurn > 0.25 && s === 1) || (profileTurn < -0.25 && s === -1);
    const ex = cx + faceParallaxX + s * eyeSep;
    // Subtle natural weary under-eye crease (opt-in via tiredEyes: true — preserves canonical character likeness!)
    if (o.tiredEyes && expr !== 'sleep' && !state.sleeping) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ex, eyeY + 21, 24, Math.PI * 0.22, Math.PI * 0.78);
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = 'rgba(58, 32, 22, 0.26)';
      ctx.stroke();
      ctx.restore();
    }
    if (expr === 'sleep' || state.sleeping) {
      // Resting downward-curved sleeping eyelids (never happy upward smile arcs!)
      ctx.beginPath();
      ctx.arc(ex, eyeY - 12, 26, Math.PI * 0.15, Math.PI * 0.85);
      ctx.lineWidth = Math.max(6.2, faceLw * 1.12);
      ctx.strokeStyle = faceInk;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, eyeY - 4, 20, Math.PI * 0.22, Math.PI * 0.78);
      ctx.lineWidth = 3.0;
      ctx.strokeStyle = 'rgba(72, 38, 24, 0.32)';
      ctx.stroke();
    } else if (blink > 0.7) {
      // Emotion-Gated Blink Rendering (Engine v5 — fixes D06!)
      ctx.beginPath();
      if (blinkStyle === 'happy_arc') {
        ctx.arc(ex, eyeY + 6, 26, Math.PI * 1.1, Math.PI * 1.9);
      } else if (blinkStyle === 'tense_flat') {
        // Stressed/terrified tight horizontal eyelid squeeze (never cheerful!)
        ctx.moveTo(ex - 25, eyeY + (s === -1 ? -2 : 2));
        ctx.quadraticCurveTo(ex, eyeY + 4, ex + 25, eyeY + (s === -1 ? 2 : -2));
      } else {
        // Heavy downward resting eyelid for grief / sad / worried / neutral
        ctx.arc(ex, eyeY - 11, 25, Math.PI * 0.16, Math.PI * 0.84);
      }
      ctx.lineWidth = Math.max(6.5, faceLw * 1.15);
      ctx.strokeStyle = faceInk;
      ctx.stroke();
    } else if (cfg.eyeStyle === 'cartoon_brown') {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 32, expr === 'shocked' ? 42 : 38, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fffdf8';
      ctx.fill();
      ctx.lineWidth = 9;
      ctx.strokeStyle = cfg.ink;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex + lookX, eyeY + 3, expr === 'shocked' ? 12 : 18, 0, Math.PI * 2);
      ctx.fillStyle = '#2b1810';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + lookX - 6, eyeY - 5, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    } else if (cfg.eyeStyle === 'warm_anime_brown') {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 36, 38, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fffdf8';
      ctx.fill();
      const ig = ctx.createLinearGradient(ex, eyeY - 28, ex, eyeY + 28);
      ig.addColorStop(0, '#1f120b');
      ig.addColorStop(0.6, '#4a2b1a');
      ig.addColorStop(1, '#855336');
      ctx.beginPath();
      ctx.ellipse(ex + lookX, eyeY + 2, 24, 29, 0, 0, Math.PI * 2);
      ctx.fillStyle = ig;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + lookX, eyeY + 4, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#140c08';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + lookX - 9, eyeY - 10, 8, 0, Math.PI * 2);
      ctx.arc(ex + lookX + 8, eyeY + 11, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ex - s * 32, eyeY - 14);
      ctx.quadraticCurveTo(ex, eyeY - 44, ex + s * 40, eyeY - 10);
      ctx.lineWidth = 11;
      ctx.strokeStyle = cfg.ink;
      ctx.stroke();
    } else if (cfg.eyeStyle === 'komiks_expressive') {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 25, 19, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fffdf8';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + lookX, eyeY + 1, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#2d1a11';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + lookX - 5, eyeY - 4, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ex - s * 26, eyeY - 3);
      ctx.quadraticCurveTo(ex, eyeY - 24, ex + s * 30, eyeY - 5);
      ctx.lineWidth = 8;
      ctx.strokeStyle = cfg.ink;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ex - s * 18, eyeY - 21);
      ctx.quadraticCurveTo(ex, eyeY - 29, ex + s * 18, eyeY - 21);
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#7c4d32';
      ctx.stroke();
    } else if (cfg.eyeStyle === 'storybook_almond') {
      // Soft painterly warm dark-brown almond eyes
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 30, 24, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fffaf2';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(ex + lookX, eyeY + 1, 19, 21, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#382115';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + lookX - 7, eyeY - 6, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fff7e8';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ex - s * 28, eyeY - 6);
      ctx.quadraticCurveTo(ex, eyeY - 28, ex + s * 33, eyeY - 6);
      ctx.lineWidth = 7;
      ctx.strokeStyle = cfg.ink;
      ctx.stroke();
    } else if (cfg.eyeStyle === 'p1p4_expressive') {
      // P1xP4 HYBRID: Rich warm almond Pinoy eyes with emotion-reactive upper/lower lids + 3/4 foreshortening + vertical gaze!
      const isKidEye = o.ageGroup === 'child';
      const farShrink = isFarEye ? (1 - Math.abs(profileTurn) * 0.16) : 1.0;
      const erx = (isKidEye ? 34 : (o.gender === 'male' ? 29 : 32)) * farShrink;
      const ery = expr === 'shocked' ? 36 : (expr === 'disgust' ? 15 : (isKidEye ? 31 : (o.gender === 'male' ? 23 : 27)));

      // Sclera + clipped multi-tone warm dark-brown iris
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, erx, ery, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fffaf2';
      ctx.fill();
      ctx.clip();

      const irisR = expr === 'shocked' ? 13 : (isKidEye ? 22 : 19);
      const irisY = eyeY + 1 + pupilShiftY;
      const ig = ctx.createLinearGradient(ex, irisY - irisR, ex, irisY + irisR);
      ig.addColorStop(0, '#1d100a');
      ig.addColorStop(0.58, '#452616');
      ig.addColorStop(1, '#724228');
      ctx.beginPath();
      ctx.ellipse(ex + lookX, irisY, irisR * farShrink, irisR * 1.08, 0, 0, Math.PI * 2);
      ctx.fillStyle = ig;
      ctx.fill();

      // Deep espresso pupil
      ctx.beginPath();
      ctx.arc(ex + lookX, irisY + 1, irisR * 0.48, 0, Math.PI * 2);
      ctx.fillStyle = '#120a07';
      ctx.fill();

      // Warm cream main catchlight + subtle secondary sparkle
      ctx.beginPath();
      ctx.arc(ex + lookX - irisR * 0.34, irisY - irisR * 0.32, expr === 'hopeful' ? 7.5 : 6.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fff8ec';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + lookX + irisR * 0.30, irisY + irisR * 0.32, 3.0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 244, 224, 0.80)';
      ctx.fill();

      // Emotion-reactive eyelid occlusion (makes expressions read INSTANTLY!)
      if (expr === 'angry') {
        ctx.beginPath();
        ctx.moveTo(ex - s * (erx + 8), eyeY - ery - 10);
        ctx.lineTo(ex + s * (erx + 8), eyeY - ery - 10);
        ctx.lineTo(ex + s * (erx + 8), eyeY - ery * 0.55);
        ctx.lineTo(ex - s * (erx + 8), eyeY - ery * 0.05);
        ctx.closePath();
        ctx.fillStyle = o.skinHex;
        ctx.fill();
      } else if (expr === 'suspicious') {
        // Cold hooded secretive upper eyelid (unreadable, slightly sinister — audience wonders if he's evil!)
        ctx.beginPath();
        ctx.moveTo(ex - s * (erx + 8), eyeY - ery - 10);
        ctx.lineTo(ex + s * (erx + 8), eyeY - ery - 10);
        ctx.lineTo(ex + s * (erx + 8), eyeY - ery * 0.24);
        ctx.lineTo(ex - s * (erx + 8), eyeY - ery * 0.06);
        ctx.closePath();
        ctx.fillStyle = o.skinHex;
        ctx.fill();
        // Subtle moody brow shadow across upper eye sclera
        ctx.fillStyle = 'rgba(26, 16, 12, 0.22)';
        ctx.fillRect(ex - erx - 4, eyeY - ery - 4, (erx + 4) * 2, ery * 1.15);
      } else if (expr === 'heartbroken' || expr === 'sad') {
        ctx.beginPath();
        ctx.moveTo(ex - s * (erx + 8), eyeY - ery - 10);
        ctx.lineTo(ex + s * (erx + 8), eyeY - ery - 10);
        ctx.lineTo(ex + s * (erx + 8), eyeY - ery * 0.12);
        ctx.lineTo(ex - s * (erx + 8), eyeY - ery * 0.62);
        ctx.closePath();
        ctx.fillStyle = o.skinHex;
        ctx.fill();
      } else if (expr === 'happy') {
        // Gentle joyful lower-cheek push!
        ctx.beginPath();
        ctx.ellipse(ex, eyeY + ery + 12, erx * 1.15, ery * 0.58, 0, 0, Math.PI * 2);
        ctx.fillStyle = o.skinHex;
        ctx.fill();
      } else if (expr === 'disgust') {
        // Grimacing squinted upper & lower lids for foul odor (Cut 13)
        ctx.beginPath();
        ctx.moveTo(ex - s * (erx + 8), eyeY - ery - 10);
        ctx.lineTo(ex + s * (erx + 8), eyeY - ery - 10);
        ctx.lineTo(ex + s * (erx + 8), eyeY - ery * 0.35);
        ctx.lineTo(ex - s * (erx + 8), eyeY - ery * 0.08);
        ctx.closePath();
        ctx.fillStyle = o.skinHex;
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(ex, eyeY + ery + 6, erx * 1.12, ery * 0.62, 0, 0, Math.PI * 2);
        ctx.fillStyle = o.skinHex;
        ctx.fill();
      }
      ctx.restore();

      // Crisp upper lash/lid contour (angled dynamically per emotion!)
      ctx.beginPath();
      if (expr === 'angry') {
        ctx.moveTo(ex - s * (erx + 2), eyeY - ery * 0.04);
        ctx.lineTo(ex + s * (erx + 4), eyeY - ery * 0.58);
      } else if (expr === 'disgust') {
        ctx.moveTo(ex - s * (erx + 3), eyeY - ery * 0.05);
        ctx.quadraticCurveTo(ex, eyeY - ery * 0.42, ex + s * (erx + 5), eyeY - ery * 0.36);
      } else if (expr === 'suspicious') {
        ctx.moveTo(ex - s * (erx + 2), eyeY - ery * 0.08);
        ctx.quadraticCurveTo(ex, eyeY - ery * 0.22, ex + s * (erx + 4), eyeY - ery * 0.30);
      } else if (expr === 'heartbroken' || expr === 'sad') {
        ctx.moveTo(ex - s * (erx + 2), eyeY - ery * 0.60);
        ctx.quadraticCurveTo(ex, eyeY - ery * 0.58, ex + s * (erx + 4), eyeY - ery * 0.10);
      } else {
        ctx.moveTo(ex - s * (erx + 2), eyeY - ery * 0.18);
        ctx.quadraticCurveTo(ex, eyeY - ery * 1.16, ex + s * (erx + 5), eyeY - ery * 0.22);
      }
      ctx.lineWidth = Math.max(6.5, faceLw * 1.25);
      ctx.strokeStyle = faceInk;
      ctx.stroke();

      // Subtle feminine outer lash flick (distinguishes Ate/Nanay/Bata cleanly from Kuya/Tatay!)
      if (o.gender === 'female' && expr !== 'angry') {
        ctx.beginPath();
        ctx.moveTo(ex + s * (erx + 1), eyeY - ery * 0.28);
        ctx.lineTo(ex + s * (erx + 11), eyeY - ery * 0.48);
        ctx.lineWidth = Math.max(4.5, faceLw * 0.85);
        ctx.strokeStyle = faceInk;
        ctx.stroke();
      }

      // Soft warm Pinoy double-eyelid crease above eye
      ctx.beginPath();
      ctx.moveTo(ex - s * (erx * 0.55), eyeY - ery - 7);
      ctx.quadraticCurveTo(ex, eyeY - ery - 14, ex + s * (erx * 0.55), eyeY - ery - 6);
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = 'rgba(116, 68, 42, 0.52)';
      ctx.stroke();
    } else {
      // P5: Bold modern graphic expressive almond eyes
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 31, 25, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + lookX, eyeY + 1, 17, 0, Math.PI * 2);
      ctx.fillStyle = '#2c1910';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + lookX - 6, eyeY - 6, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ex - s * 30, eyeY - 8);
      ctx.quadraticCurveTo(ex, eyeY - 30, ex + s * 34, eyeY - 7);
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#1b110d';
      ctx.stroke();
    }

    // Fuller Natural Filipino Eyebrows (inner = ex - s*bw, outer = ex + s*bw)
    const by = eyeY - (cfg.tag === 'P3' ? 36 : (expr === 'shocked' ? 60 : 50));
    const bw = cfg.tag === 'P3' ? 24 : 29;
    ctx.beginPath();
    if (expr === 'angry') {
      ctx.moveTo(ex - s * bw, by + 13);
      ctx.lineTo(ex + s * (bw + 4), by - 12);
    } else if (expr === 'disgust') {
      // Furrowed pinched inner brow + asymmetrical revulsion arch
      ctx.moveTo(ex - s * bw, by + (s < 0 ? 15 : 11));
      ctx.quadraticCurveTo(ex, by - 4, ex + s * (bw + 3), by + (s < 0 ? -5 : 4));
    } else if (expr === 'suspicious') {
      ctx.moveTo(ex - s * bw, by + 11);
      ctx.lineTo(ex + s * (bw + 4), by - 4);
    } else if (expr === 'sad' || expr === 'heartbroken') {
      ctx.moveTo(ex - s * bw, by - 12);
      ctx.lineTo(ex + s * (bw + 3), by + 12);
    } else if (expr === 'worried') {
      ctx.moveTo(ex - s * bw, by - 8);
      ctx.quadraticCurveTo(ex, by - 4, ex + s * (bw + 2), by + 8);
    } else if (expr === 'hopeful') {
      ctx.moveTo(ex - bw, by - 2);
      ctx.quadraticCurveTo(ex, by - 14, ex + bw, by + 2);
    } else if (expr === 'shocked') {
      ctx.moveTo(ex - bw, by + 2);
      ctx.quadraticCurveTo(ex, by - 18, ex + bw, by + 2);
    } else {
      ctx.moveTo(ex - bw, by + 3);
      ctx.quadraticCurveTo(ex, by - 9, ex + bw, by + 3);
    }
    ctx.lineWidth = o.gender === 'male' ? 12.5 : (cfg.tag === 'P3' ? 7 : 9.5);
    ctx.strokeStyle = o.hairHex;
    ctx.stroke();

    // Glistening tear waterline + shimmering falling tear on heartbroken!
    if (expr === 'heartbroken') {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + (cfg.tag === 'P3' ? 16 : 24), 21, 6.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.90)';
      ctx.fill();
      if (cfg.eyeStyle === 'p1p4_expressive' && s === 1) {
        const tx = ex + 14;
        const ty = eyeY + 46;
        ctx.beginPath();
        ctx.moveTo(tx, ty - 14);
        ctx.quadraticCurveTo(tx + 9, ty + 2, tx, ty + 10);
        ctx.quadraticCurveTo(tx - 9, ty + 2, tx, ty - 14);
        ctx.closePath();
        ctx.fillStyle = 'rgba(196, 238, 255, 0.90)';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.65)';
        ctx.stroke();
      }
    }
  }

  // Subtle nose-bridge furrow crease on angry/worried/disgust for P1xP4 expressiveness
  if (cfg.eyeStyle === 'p1p4_expressive' && (expr === 'angry' || expr === 'suspicious' || expr === 'worried' || expr === 'disgust')) {
    ctx.beginPath();
    ctx.moveTo(fcx - 7, eyeY - 38);
    ctx.lineTo(fcx - 5, eyeY - 22);
    ctx.moveTo(fcx + 7, eyeY - 38);
    ctx.lineTo(fcx + 5, eyeY - 22);
    if (expr === 'disgust') {
      // Squinted nose-bridge scrunch wrinkles
      ctx.moveTo(fcx - 11, eyeY + 18);
      ctx.quadraticCurveTo(fcx, eyeY + 13, fcx + 11, eyeY + 18);
      ctx.moveTo(fcx - 8, eyeY + 26);
      ctx.quadraticCurveTo(fcx, eyeY + 22, fcx + 8, eyeY + 26);
    }
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(110, 62, 38, 0.65)';
    ctx.stroke();
  }

  // Authentic 40s / Elder aging details: subtle under-eye crease + soft nasolabial smile lines (#241715 @ ~0.28 opacity)
  if ((cfg.richTraits || o.smileLines || o.ageLines) && (o.smileLines || o.ageLines)) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(36, 23, 21, 0.28)';
    for (const s of [-1, 1]) {
      const ex = fcx + s * eyeSep;
      if (expr !== 'sleep' && !state.sleeping) {
        // Subtle under-eye age crease
        ctx.beginPath();
        ctx.arc(ex, eyeY + 20, 24, Math.PI * 0.20, Math.PI * 0.80);
        ctx.lineWidth = 3.2;
        ctx.stroke();
      }
      // Soft nasolabial / smile lines flanking nose & mouth corners
      ctx.beginPath();
      ctx.moveTo(fcx + s * 44, eyeY + 52);
      ctx.quadraticCurveTo(fcx + s * 58, eyeY + 78, fcx + s * 46, eyeY + 104);
      ctx.lineWidth = 3.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  // 9. Authentic Soft Filipino Nose + Zero-Tongue Mouth (+ optional Tatay mustache)
  const noseScale = cfg.tag === 'P3' ? 0.88 : 1.0;
  drawPHNose(ctx, fcx, eyeY + (cfg.tag === 'P3' ? 32 : 42), noseScale, cfg.noseStyle, faceInk);

  if (cfg.richTraits && o.mustache) {
    // Warm classic Pinoy Tatay mustache
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(fcx, eyeY + 68);
    ctx.quadraticCurveTo(fcx - 24, eyeY + 62, fcx - 44, eyeY + 80);
    ctx.quadraticCurveTo(fcx - 18, eyeY + 82, fcx, eyeY + 76);
    ctx.quadraticCurveTo(fcx + 18, eyeY + 82, fcx + 44, eyeY + 80);
    ctx.quadraticCurveTo(fcx + 24, eyeY + 62, fcx, eyeY + 68);
    ctx.closePath();
    ctx.fillStyle = o.hairHex;
    ctx.fill();
    ctx.restore();
  }

  const mouthTalkOpts = (state.talking !== undefined || state.sipping || (state.swallowU || 0) > 0 || state.lockMouthClosed)
    ? {
        talking: state.talking !== undefined ? Boolean(state.talking) : undefined,
        talkPhase: state.talkPhase !== undefined ? Number(state.talkPhase) : (t * 8.5),
        phoneme: state.phoneme,
        sipping: Boolean(state.sipping),
        swallowU: Number(state.swallowU || 0),
        lockMouthClosed: Boolean(state.lockMouthClosed),
      }
    : null;
  const mouthScale = cfg.tag === 'P3' ? 0.80 : 0.96;
  const mouthLocalY = eyeY + (cfg.tag === 'P3' ? 76 : (o.mustache ? 96 : 90));
  drawPHMouth(
    ctx,
    fcx,
    mouthLocalY,
    mouthScale,
    expr,
    state.talking === false ? 0 : (state.talk || 0),
    faceInk,
    faceLw,
    cfg.softLips,
    mouthTalkOpts,
  );
  // Capture exact canvas-space center of the puckered mouth (includes headTilt, stride lean, breath bob!)
  try {
    const m = ctx.getTransform();
    const mx = fcx;
    const my = mouthLocalY + 5 * mouthScale;
    exactMouthPx = [m.a * mx + m.c * my + m.e, m.b * mx + m.d * my + m.f];
  } catch (_) {}

  // Nanay delicate warm gold/espresso reading glasses (distinct silhouette!)
  if (cfg.richTraits && o.glasses) {
    ctx.save();
    ctx.strokeStyle = '#5c3a28';
    ctx.lineWidth = 5.5;
    for (const s of [-1, 1]) {
      const gx = fcx + s * eyeSep;
      ctx.beginPath();
      ctx.ellipse(gx, eyeY + 3, 44, 34, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 252, 240, 0.14)';
      ctx.fill();
      ctx.stroke();
      if (globalThis.__earlHighlightsEnabled !== false) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(gx - 20, eyeY - 11);
        ctx.lineTo(gx - 4, eyeY - 21);
        ctx.stroke();
        ctx.restore();
      }
    }
    // Nose bridge + temple arms anchored cleanly to ears
    ctx.beginPath();
    ctx.moveTo(fcx - eyeSep + 44, eyeY + 1);
    ctx.quadraticCurveTo(fcx, eyeY - 6, fcx + eyeSep - 44, eyeY + 1);
    ctx.moveTo(fcx - eyeSep - 44, eyeY);
    ctx.lineTo(cx - headRX * 0.94, eyeY - 4);
    ctx.moveTo(fcx + eyeSep + 44, eyeY);
    ctx.lineTo(cx + headRX * 0.94, eyeY - 4);
    ctx.stroke();
    ctx.restore();
  }

  // 10. Front Hair Crown, Curtain Bangs & Wispy Strands (skip if full shadow_child)
  if (o.outfit !== 'shadow_child') {
    drawPHFrontHair(ctx, cx, headCY, headRX, headRY, o.hairStyle, o.hairHex, cfg.ink, cfg.lw, cfg.tag, Boolean(o.grayTemples));
    if (globalThis.__earlHighlightsEnabled !== false) {
      ctx.save();
      ctx.strokeStyle = state.highlightTint || '#ffe6bc';
      ctx.globalAlpha = 0.26;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx + 6, headCY - headRY * 0.12, headRX * 0.78, Math.PI * 1.24, Math.PI * 1.68);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Eerie shadowy monster-child overlay with glowing wide white eyes!
    ctx.save();
    traceHeadPath();
    ctx.fillStyle = '#0e1118';
    ctx.fill();
    ctx.lineWidth = cfg.lw;
    ctx.strokeStyle = '#05060a';
    ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + s * (headRX * 0.36), headCY + 6, 28, 34, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + s * (headRX * 0.36), headCY + 8, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#0b0e14';
      ctx.fill();
    }
    ctx.restore();
  }
  } // end front-view face & front hair

  // 11A. Hunter Coat Draped Over Shoulders (Scene 9 aftermath)
  if (state.coatDrape) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - bodyW * 0.62, bodyTopY + 6);
    ctx.quadraticCurveTo(cx, bodyTopY - 22, cx + bodyW * 0.62, bodyTopY + 6);
    ctx.lineTo(cx + bodyW * 0.72, bodyTopY + bodyH * 0.92);
    ctx.lineTo(cx + bodyW * 0.24, bodyTopY + bodyH * 0.96);
    ctx.lineTo(cx + bodyW * 0.14, bodyTopY + 86);
    ctx.lineTo(cx - bodyW * 0.14, bodyTopY + 86);
    ctx.lineTo(cx - bodyW * 0.24, bodyTopY + bodyH * 0.96);
    ctx.lineTo(cx - bodyW * 0.72, bodyTopY + bodyH * 0.92);
    ctx.closePath();
    ctx.fillStyle = '#1f2937';
    ctx.fill();
    ctx.lineWidth = cfg.lw;
    ctx.strokeStyle = cfg.ink;
    ctx.stroke();
    ctx.restore();
  }

  // 11B. Hunter Aimed Rifle Prop
  if (pose === 'aim_rifle') {
    ctx.save();
    // Wooden stock + dark steel barrel
    ctx.beginPath();
    ctx.moveTo(cx - 25, bodyTopY + bodyH * 0.42);
    ctx.lineTo(cx + bodyW * 1.48, bodyTopY + bodyH * 0.16);
    ctx.lineWidth = 22;
    ctx.strokeStyle = '#1f2937';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 48, bodyTopY + bodyH * 0.48);
    ctx.lineTo(cx + bodyW * 0.62, bodyTopY + bodyH * 0.31);
    ctx.lineWidth = 34;
    ctx.strokeStyle = '#5c3a21';
    ctx.stroke();
    ctx.lineWidth = 8;
    ctx.strokeStyle = cfg.ink;
    ctx.stroke();
    ctx.restore();
  }

  // 11C. SIGNATURE HORROR EFFECT: Vertical Monster Face-Split (Forehead to Neck, jagged white teeth, 0 pink tongue!)
  const splitAmt = Math.max(0, Math.min(1, state.splitAmt ?? (expr === 'monster_split' ? 1.0 : 0)));
  if (splitAmt > 0.02) {
    ctx.save();
    const topY = headCY - headRY * 0.86;
    const botY = headCY + headRY * 1.08;
    const mawW = headRX * 0.62 * splitAmt;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.bezierCurveTo(cx + mawW * 1.35, headCY - headRY * 0.25, cx + mawW * 1.25, headCY + headRY * 0.52, cx, botY);
    ctx.bezierCurveTo(cx - mawW * 1.25, headCY + headRY * 0.52, cx - mawW * 1.35, headCY - headRY * 0.25, cx, topY);
    ctx.closePath();
    ctx.fillStyle = '#0d0b12';
    ctx.fill();
    ctx.clip();

    // Jagged crisp white teeth lining BOTH left and right split jaws!
    const numTeeth = 8;
    for (let i = 0; i < numTeeth; i++) {
      const f0 = (i + 0.35) / (numTeeth + 0.4);
      const ty = topY + (botY - topY) * f0;
      const sinEnv = Math.sin(f0 * Math.PI);
      const edgeX = mawW * 1.02 * sinEnv;
      const toothLen = (24 + (i % 2) * 14) * splitAmt * sinEnv;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * (edgeX + 10), ty - 14);
        ctx.lineTo(cx + s * Math.max(4, edgeX - toothLen), ty);
        ctx.lineTo(cx + s * (edgeX + 10), ty + 14);
        ctx.closePath();
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#18181f';
        ctx.stroke();
      }
    }
    ctx.restore();

    // Bold jagged seam outline around the vertical split
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.bezierCurveTo(cx + mawW * 1.35, headCY - headRY * 0.25, cx + mawW * 1.25, headCY + headRY * 0.52, cx, botY);
    ctx.bezierCurveTo(cx - mawW * 1.25, headCY + headRY * 0.52, cx - mawW * 1.35, headCY - headRY * 0.25, cx, topY);
    ctx.closePath();
    ctx.lineWidth = Math.max(9, cfg.lw * 0.85);
    ctx.strokeStyle = cfg.ink;
    ctx.stroke();
    ctx.restore();
  }

  // 11D. Hats & Removable Halloween Masks (postal_cap, hunter_hat, skull_mask, chicken_head!)
  const maskType = state.mask !== undefined ? state.mask : o.mask;
  const maskFly = Math.max(0, Math.min(1, state.maskFly || 0));
  if (maskType === 'skull' && maskFly < 0.98) {
    ctx.save();
    ctx.translate(maskFly * 210, -maskFly * 260);
    ctx.rotate(maskFly * 0.65);
    ctx.beginPath();
    ctx.ellipse(cx, headCY + 14, headRX * 0.92, headRY * 0.88, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f1f5f9';
    ctx.fill();
    ctx.lineWidth = cfg.lw;
    ctx.strokeStyle = cfg.ink;
    ctx.stroke();
    // Hollow skull eye sockets + nasal triangle + stitched skull grin
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + s * 56, headCY + 4, 34, 38, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#14141b';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(cx, headCY + 44);
    ctx.lineTo(cx - 16, headCY + 72);
    ctx.lineTo(cx + 16, headCY + 72);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 58, headCY + 108);
    ctx.quadraticCurveTo(cx, headCY + 122, cx + 58, headCY + 108);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#14141b';
    ctx.stroke();
    for (let k = -40; k <= 40; k += 20) {
      ctx.beginPath();
      ctx.moveTo(cx + k, headCY + 96);
      ctx.lineTo(cx + k, headCY + 124);
      ctx.lineWidth = 7;
      ctx.stroke();
    }
    ctx.restore();
  } else if (maskType === 'chicken_head' && maskFly < 0.98) {
    ctx.save();
    ctx.translate(maskFly * 220, -maskFly * 340);
    ctx.rotate(maskFly * 0.85);
    // Red comb on top!
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = cfg.ink;
    ctx.lineWidth = cfg.lw;
    for (const [dx, dy, r] of [[-42, -headRY - 26, 34], [0, -headRY - 44, 40], [44, -headRY - 22, 32]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, headCY + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Fluffy giant cream-yellow mascot chicken head!
    ctx.beginPath();
    ctx.ellipse(cx, headCY, headRX * 1.18, headRY * 1.12, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fde68a';
    ctx.fill();
    ctx.stroke();
    // Big goofy mascot eyes + orange beak + red wattle
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + s * 64, headCY - 18, 30, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + s * 64, headCY - 16, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#18181f';
      ctx.fill();
    }
    // Red wattle under beak
    ctx.beginPath();
    ctx.ellipse(cx, headCY + 72, 26, 34, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#dc2626';
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.stroke();
    // Yellow-orange beak
    ctx.beginPath();
    ctx.moveTo(cx - 48, headCY + 28);
    ctx.lineTo(cx, headCY + 72);
    ctx.lineTo(cx + 48, headCY + 28);
    ctx.quadraticCurveTo(cx, headCY + 8, cx - 48, headCY + 28);
    ctx.closePath();
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (o.hat === 'postal_cap') {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, headCY - headRY * 0.72, headRX * 1.05, 58, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#1d4ed8';
    ctx.fill();
    ctx.lineWidth = cfg.lw;
    ctx.strokeStyle = cfg.ink;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + 20, headCY - headRY * 0.70, headRX * 1.12, 22, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1e3a8a';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (o.hat === 'hunter_hat') {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, headCY - headRY * 0.76, headRX * 1.38, 28, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1f2937';
    ctx.fill();
    ctx.lineWidth = cfg.lw;
    ctx.strokeStyle = cfg.ink;
    ctx.stroke();
    roundRect(ctx, cx - headRX * 0.76, headCY - headRY * 1.34, headRX * 1.52, headRY * 0.62, 26);
    ctx.fillStyle = '#111827';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 11D. Directional Hair-Crown Silhouette Rim Highlight (Engine v5 — fixes D02 dark-hair merging into dark walls!)
  if (cfg.rimLight) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx + tremorX, headCY - headRY * 0.04, headRX * 1.01, Math.PI * 1.08, Math.PI * 1.88);
    ctx.lineWidth = state.darkRoom ? 11 : 8;
    ctx.strokeStyle = state.rimColor || (state.darkRoom ? 'rgba(178, 208, 250, 0.46)' : 'rgba(255, 228, 174, 0.36)');
    ctx.stroke();
    ctx.restore();
  }

  // 11D2. H1-Styled Temple & Forehead Sweat Beads (Cut 06/07/08/11 heavy strain)
  if (state.sweat || o.sweat) {
    ctx.save();
    const dropSlide = ((t * 0.85) % 1.0) * 14;
    const beads = isBackView
      ? [
          { bx: cx - headRX * 0.80, by: headCY + headRY * 0.08 + dropSlide * 0.5, sc: 0.92 },
          { bx: cx + headRX * 0.82, by: headCY - headRY * 0.12 + dropSlide * 0.4, sc: 0.80 },
        ]
      : [
          { bx: fcx - headRX * 0.64, by: headCY - headRY * 0.22 + dropSlide * 0.6, sc: 1.0 },
          { bx: fcx + headRX * 0.66, by: headCY - headRY * 0.34 + dropSlide * 0.4, sc: 0.82 },
          { bx: fcx - headRX * 0.50, by: headCY + headRY * 0.04 + dropSlide, sc: 0.74 },
        ];
    for (const b of beads) {
      const w = 13 * b.sc;
      const h = 24 * b.sc;
      ctx.beginPath();
      ctx.moveTo(b.bx, b.by - h * 0.65);
      ctx.bezierCurveTo(b.bx + w, b.by - h * 0.05, b.bx + w * 0.95, b.by + h * 0.55, b.bx, b.by + h * 0.55);
      ctx.bezierCurveTo(b.bx - w * 0.95, b.by + h * 0.55, b.bx - w, b.by - h * 0.05, b.bx, b.by - h * 0.65);
      ctx.closePath();
      const sg = ctx.createLinearGradient(b.bx, b.by - h * 0.5, b.bx, b.by + h * 0.5);
      sg.addColorStop(0, '#e0f2fe');
      sg.addColorStop(1, '#7dd3fc');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.lineWidth = Math.max(3.5, faceLw * 0.52);
      ctx.strokeStyle = cfg.ink;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(b.bx - w * 0.24, b.by + h * 0.06, 2.8 * b.sc, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    ctx.restore();
  }

  // 11E. Hold-Face, Asymmetric Gasp-Recoil & Cover-Nose Over-Head Arm Poses
  if (!isBackView && effectivePose === 'hold_face') {
    const tremor = Math.sin(t * 28) * 4;
    for (const s of [-1, 1]) {
      const sx = cx + s * (bodyW * 0.46);
      const sy = bodyTopY + 56;
      const hx = cx + s * (headRX * 0.76) + tremor;
      const hy = headCY + headRY * 0.24;
      const segH = Math.max(10, Math.hypot(hx - sx, hy - sy)) * 0.535;
      const [ex, ey] = solve2SegJoint(sx, sy, hx, hy, segH, segH, s);
      draw2SegLimb(ctx, sx, sy, ex, ey, hx, hy, armW * 0.90, o.topHex, cfg.ink, cfg.lw);
      const ang = Math.atan2(hy - ey, hx - ex);
      drawPHHand(ctx, hx, hy, ang, 'cover_face', handSize * 1.05, handFill, cfg.ink, cfg.lw, s);
      if (s < 0) leftHandPx = [hx, hy];
      else rightHandPx = [hx, hy];
    }
  } else if (!isBackView && effectivePose === 'gasp_recoil') {
    // Asymmetric horrified recoil: left hand braces defensively near chest, right hand covers mouth!
    drawOneArm(armsSpec[0]);
    const sx = armsSpec[1].sx;
    const sy = armsSpec[1].sy;
    const hx = fcx + 16 + tremorX;
    const hy = eyeY + 86 + tremorY;
    const segH = Math.max(10, Math.hypot(hx - sx, hy - sy)) * 0.53;
    const [ex, ey] = solve2SegJoint(sx, sy, hx, hy, segH, segH, 1);
    draw2SegLimb(ctx, sx, sy, ex, ey, hx, hy, armW * 0.88, o.topHex, cfg.ink, cfg.lw);
    const ang = Math.atan2(hy - ey, hx - ex);
    drawPHHand(ctx, hx, hy, ang, 'cover_face', handSize * 1.02, handFill, cfg.ink, cfg.lw, 1);
    rightHandPx = [hx, hy];
  } else if (!isBackView && effectivePose === 'cover_nose') {
    // Disgusted odor recoil: left arm braces, right hand pinches continuous raised shirt collar seamlessly over mouth & nose (Cut 13)
    drawOneArm(armsSpec[0]);
    const sx = armsSpec[1].sx;
    const sy = armsSpec[1].sy;
    const peakX = fcx + 4;
    const peakY = eyeY + 20;
    const hx = fcx + 18;
    const hy = eyeY + 46;
    const shL = cx - bodyW * 0.34;
    const shR = cx + bodyW * 0.34;
    const shY = bodyTopY + 14;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(shL, shY);
    ctx.quadraticCurveTo(cx - bodyW * 0.18, headCY + headRY * 0.65, peakX - 24, peakY + 6);
    ctx.quadraticCurveTo(peakX, peakY - 4, peakX + 24, peakY + 8);
    ctx.quadraticCurveTo(cx + bodyW * 0.20, headCY + headRY * 0.65, shR, shY);
    ctx.lineTo(cx + bodyW * 0.30, bodyTopY + 92);
    ctx.quadraticCurveTo(cx, bodyTopY + 108, cx - bodyW * 0.30, bodyTopY + 92);
    ctx.closePath();
    ctx.fillStyle = o.topHex;
    ctx.fill();

    // Ribbed collar rim + taut fabric tension folds converging toward hand pinch
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.lineWidth = Math.max(4, cfg.lw * 0.45);
    ctx.beginPath();
    ctx.moveTo(shL + 8, shY + 6);
    ctx.quadraticCurveTo(peakX, peakY + 8, shR - 8, shY + 6);
    ctx.stroke();
    ctx.lineWidth = Math.max(3, cfg.lw * 0.30);
    ctx.strokeStyle = 'rgba(30, 18, 12, 0.20)';
    for (const [fx, fy] of [[-46, 74], [0, 82], [44, 74]]) {
      ctx.beginPath();
      ctx.moveTo(peakX + fx * 0.18, peakY + 28);
      ctx.quadraticCurveTo(cx + fx * 0.6, bodyTopY + 34, cx + fx, bodyTopY + fy);
      ctx.stroke();
    }
    ctx.restore();

    // Stroke only the outer pulled-up collar silhouette rising from shoulders (zero detached bottom seam)
    if (cfg.lw > 0) {
      ctx.beginPath();
      ctx.moveTo(shL, shY);
      ctx.quadraticCurveTo(cx - bodyW * 0.18, headCY + headRY * 0.65, peakX - 24, peakY + 6);
      ctx.quadraticCurveTo(peakX, peakY - 4, peakX + 24, peakY + 8);
      ctx.quadraticCurveTo(cx + bodyW * 0.20, headCY + headRY * 0.65, shR, shY);
      ctx.lineWidth = Math.max(5.5, cfg.lw * 0.78);
      ctx.strokeStyle = cfg.ink;
      ctx.stroke();
    }
    ctx.restore();

    const segH = Math.max(10, Math.hypot(hx - sx, hy - sy)) * 0.53;
    const [ex, ey] = solve2SegJoint(sx, sy, hx, hy, segH, segH, 1);
    if (shortSleeve) {
      draw2SegLimb(ctx, sx, sy, ex, ey, hx, hy, armW * 0.86, o.skinHex, cfg.ink, cfg.lw);
      if (o.outfit !== 'sando_shorts') {
        const slX = sx + (ex - sx) * 0.72;
        const slY = sy + (ey - sy) * 0.72;
        drawLimb(ctx, sx, sy, slX, slY, armW * 1.04, o.topHex, cfg.ink, cfg.lw);
      }
    } else {
      draw2SegLimb(ctx, sx, sy, ex, ey, hx, hy, armW * 0.88, o.topHex, cfg.ink, cfg.lw);
    }
    const ang = Math.atan2(hy - ey, hx - ex);
    drawPHHand(ctx, hx, hy, ang, 'grip', handSize * 0.96, handFill, cfg.ink, cfg.lw, 1, knuckleTension);
    rightHandPx = [hx, hy];
  }

  ctx.restore(); // end upper-body forward stride lean transform
  ctx.restore();
  const finalLeftHandPx = rotUpper(leftHandPx);
  const finalRightHandPx = rotUpper(rightHandPx);
  const finalLeftShoulderPx = rotUpper([armsSpec[0].sx, armsSpec[0].sy]);
  const finalRightShoulderPx = rotUpper([armsSpec[1].sx, armsSpec[1].sy]);
  const finalHeadTopPx = rotUpper([cx, headCY - headRY]);
  const finalHeadCenterPx = rotUpper([cx, headCY]);
  const topReachY = Math.min(finalHeadTopPx[1], finalLeftHandPx[1], finalRightHandPx[1]);
  const floorSupports = supports.filter((sp) => sp.contactType === 'floor' || sp.contactType === 'knee');
  const supportContactCanvasY = floorSupports.length
    ? Math.max(...floorSupports.map((sp) => sp.v))
    : (CH - 12);
  return {
    leftHandPx: finalLeftHandPx,
    rightHandPx: finalRightHandPx,
    leftShoulderPx: finalLeftShoulderPx,
    rightShoulderPx: finalRightShoulderPx,
    headTopPx: finalHeadTopPx,
    headCenterPx: finalHeadCenterPx,
    mouthPx: exactMouthPx || [finalHeadCenterPx[0], finalHeadCenterPx[1] + 90],
    topReachPx: [finalHeadTopPx[0], topReachY],
    supports,
    supportContactCanvasY,
    blinkActive: blink > 0.7,
    blinkStyle,
    expr,
    topHex: o.topHex,
    lookY,
    profileTurn,
    canvasW: CW,
    canvasH: CH,
  };
}

export function buildPHCutoutPerson(styleId = 'P2_pinoy_chibi_cel', opts = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = CW;
  canvas.height = CH;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const roleDef = PH_ROLES[opts.role || 'ate'] || PH_ROLES.ate;
  const merged = { ...roleDef, ...opts };
  const ageGroup = merged.ageGroup;
  const height = opts.height ?? (ageGroup === 'child' ? 2.15 : ageGroup === 'elder' ? 2.75 : 2.90);
  const width = height * (CW / CH);

  // Gender/hair sanity validation (prevents F-007 pigtails-on-boys bugs!)
  const hairMismatch = opts.allowCrossGenderHair ? null : validateHairGender(merged.hairStyle, merged.gender);
  if (hairMismatch) {
    console.warn(`[EarlStudio 2.5D] Hair/gender mismatch: "${hairMismatch.hairStyle}" is marked "${hairMismatch.expectedGender}" but actor gender is "${hairMismatch.actualGender}".`);
  }

  const root = new THREE.Group();
  root.userData.isCutoutActor = true;
  root.userData.styleId = styleId;
  root.userData.actorOpts = merged;
  root.userData.hairGenderMismatch = hairMismatch;

  const card = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({
      map: tex,
      transparent: false,
      alphaTest: 0.45,
      roughness: 0.94,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
  );
  card.position.y = height * 0.5;
  card.castShadow = true;
  card.receiveShadow = false;
  card.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: tex,
    alphaTest: 0.45,
  });
  root.add(card);

  // Mandatory Dual-Pass Grounded Sole Contact-AO Shadow (Engine v5 — fixes D04!)
  const shC = document.createElement('canvas');
  shC.width = 256; shC.height = 128;
  const sctx = shC.getContext('2d');
  // Soft outer ambient footprint
  const sg = sctx.createRadialGradient(128, 64, 14, 128, 64, 118);
  sg.addColorStop(0, 'rgba(6, 5, 8, 0.76)');
  sg.addColorStop(0.55, 'rgba(8, 6, 10, 0.36)');
  sg.addColorStop(1, 'rgba(8, 6, 10, 0.0)');
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, 256, 128);
  // Crisp dark under-sole AO cores directly beneath left & right shoe soles
  for (const sx of [92, 164]) {
    const fg = sctx.createRadialGradient(sx, 66, 4, sx, 66, 36);
    fg.addColorStop(0, 'rgba(3, 3, 5, 0.88)');
    fg.addColorStop(0.65, 'rgba(5, 4, 8, 0.38)');
    fg.addColorStop(1, 'rgba(5, 4, 8, 0.0)');
    sctx.fillStyle = fg;
    sctx.fillRect(0, 0, 256, 128);
  }
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.56, width * 0.24),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shC),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.012;
  contactShadow.name = 'actor_sole_contact_ao';
  root.add(contactShadow);
  root.userData.hasContactShadow = true;
  root.userData.contactShadow = contactShadow;

  let lastAnchors = {
    leftHandPx: [CW * 0.3, CH * 0.6],
    rightHandPx: [CW * 0.7, CH * 0.6],
    leftShoulderPx: [CW * 0.36, CH * 0.52],
    rightShoulderPx: [CW * 0.64, CH * 0.52],
    headTopPx: [CW * 0.5, CH * 0.3],
    headCenterPx: [CW * 0.5, CH * 0.43],
    topReachPx: [CW * 0.5, CH * 0.25],
    blinkActive: false,
    blinkStyle: 'downward_lid',
    expr: 'neutral',
    lookY: 0,
    profileTurn: 0,
    canvasW: CW,
    canvasH: CH,
  };

  let lastSetPoseState = {};
  function setPose(state = {}) {
    lastSetPoseState = { ...state };
    // Max-2s pose-hold micro-acting guard (fixes D12 static >2s pose freezes!):
    // Pure deterministic function of shotElapsedSec / t — 100% parallel-render safe.
    const nextState = { ...state };
    const elapsed = Number(state.shotElapsedSec ?? 0);
    if (elapsed > 1.85 && !state.sleeping && state.expr !== 'sleep') {
      const shiftPhase = Math.sin((elapsed - 1.85) * 1.9);
      if (nextState.lookX === undefined) nextState.lookX = shiftPhase * 0.28;
      else nextState.lookX = Number(nextState.lookX) + shiftPhase * 0.14;
      // Subtle emotion-gated natural blink around t_elapsed ~ 2.3s (NEVER ^ ^ in dark moods, and NEVER close eyes during shocked/scared terror or explicit blink:false!)
      const activeExpr = String(nextState.expr || 'neutral').toLowerCase();
      const allowAutoBlink = activeExpr !== 'shocked' && activeExpr !== 'scared' && nextState.blink !== false && !nextState.noBlink;
      const blinkWindow = Math.abs((elapsed % 3.4) - 2.35);
      if (allowAutoBlink && blinkWindow < 0.085 && (nextState.blink === undefined || nextState.blink < 0.7)) {
        nextState.blink = 0.92;
      }
    }
    // Hand-to-face goggles exclusion guard (fixes D24 symmetrical crab-claw pose!)
    let gogglesWarn = false;
    if (nextState.pose === 'hold_face' && !nextState.allowSymmetricalCheekHold) {
      nextState.pose = 'gasp_recoil';
      gogglesWarn = false;
    } else if (nextState.pose === 'hold_face' && nextState.allowSymmetricalCheekHold) {
      gogglesWarn = false;
    }
    lastAnchors = paintPHCutout(ctx, styleId, opts, nextState);
    // Engine v6 (M2): Pin exact painted support sole/knee pixel flush to y=0 & hard-lock card.rotation.x = 0!
    applySupportGrounding(0, { contactType: nextState.supportContactType || 'floor', lift: Number(nextState.poseLift || 0) });
    root.userData.lastAnchors = lastAnchors;
    root.userData.lastPose = nextState.pose || 'idle';
    root.userData.lastExpr = lastAnchors.expr;
    root.userData.lastBlinkActive = lastAnchors.blinkActive;
    root.userData.lastBlinkStyle = lastAnchors.blinkStyle;
    root.userData.gogglesPoseViolation = gogglesWarn;
    tex.needsUpdate = true;
    return lastAnchors;
  }

  /**
   * Engine v6 (M2): Analytical multi-support grounding (sole / knee / seat).
   * Pins the exact lowest painted support pixel flush to local floorY and locks card.rotation.x = 0
   * so flat 2D planes never tilt their toes below the floor!
   */
  function applySupportGrounding(localFloorY = 0, { contactType = 'floor', lift = 0 } = {}) {
    const sups = lastAnchors?.supports || [];
    let targetV = lastAnchors?.supportContactCanvasY ?? (CH - 12);
    if (contactType === 'seat') {
      const seatSup = sups.find((s) => s.contactType === 'seat');
      if (seatSup) targetV = seatSup.v;
    } else if (contactType === 'knee') {
      const kneeSups = sups.filter((s) => s.contactType === 'knee');
      if (kneeSups.length) targetV = Math.max(...kneeSups.map((s) => s.v));
    }
    const marginNorm = Math.max(0, Math.min(0.45, (CH - targetV) / CH));
    card.position.y = localFloorY + height * (0.5 - marginNorm) + lift + 0.004;
    card.rotation.x = 0;
    return { targetV, marginNorm, cardY: card.position.y };
  }

  /**
   * Pre-flight unit self-check (Engine v6 M2): scans the current 2D canvas alpha >= 0.45 row
   * and asserts |scannedSoleV - exportedSupportV| <= 3px.
   */
  function verifySoleAnchorAccuracy(maxDeltaPx = 3) {
    const imgData = ctx.getImageData(0, 0, CW, CH).data;
    const thresh = Math.round(0.45 * 255);
    let scannedV = CH - 1;
    outer:
    for (let y = CH - 1; y >= Math.floor(CH * 0.5); y--) {
      const rowOff = y * CW * 4;
      for (let x = 0; x < CW; x += 2) {
        if (imgData[rowOff + x * 4 + 3] >= thresh) {
          scannedV = y;
          break outer;
        }
      }
    }
    const exportedV = lastAnchors?.supportContactCanvasY ?? (CH - 12);
    const deltaPx = Number(Math.abs(scannedV - exportedV).toFixed(1));
    return { scannedV, exportedV, deltaPx, pass: deltaPx <= maxDeltaPx };
  }

  function patchPoseState(patch = {}) {
    return setPose({ ...lastSetPoseState, ...patch });
  }

  function _pxToWorld(px, localZ = 0.04, outVec = new THREE.Vector3()) {
    const localX = (px[0] / CW - 0.5) * width;
    const localY = (1 - px[1] / CH) * height;
    outVec.set(localX, localY, localZ);
    root.updateMatrixWorld(true);
    return outVec.applyMatrix4(root.matrixWorld);
  }

  /**
   * Exact world-space hand position for attaching held props (watering cans, mugs, letters, phones).
   * Respects actor.position, rotation, and negative flipX scale automatically!
   */
  function getHandWorldPos(side = 'right', outVec = new THREE.Vector3()) {
    const px = side === 'left' ? lastAnchors.leftHandPx : lastAnchors.rightHandPx;
    return _pxToWorld(px, 0.04, outVec);
  }

  /**
   * Exact world-space midpoint between BOTH hands for two-hand held props (boxes, framed portraits).
   */
  function getCarryCenterWorldPos(outVec = new THREE.Vector3()) {
    const l = lastAnchors.leftHandPx;
    const r = lastAnchors.rightHandPx;
    return _pxToWorld([(l[0] + r[0]) * 0.5, (l[1] + r[1]) * 0.5], 0.06, outVec);
  }

  /**
   * Highest world-space Y point reachable by actor's raised hands (for CLIMB_UNREACHABLE_PORTAL QA gate!).
   */
  function getTopReachWorldPos(outVec = new THREE.Vector3()) {
    return _pxToWorld(lastAnchors.topReachPx || lastAnchors.headTopPx, 0.04, outVec);
  }

  function getHeadCenterWorldPos(outVec = new THREE.Vector3()) {
    return _pxToWorld(lastAnchors.headCenterPx || [CW * 0.5, CH * 0.43], 0.04, outVec);
  }

  function getMouthWorldPos(outVec = new THREE.Vector3()) {
    return _pxToWorld(lastAnchors.mouthPx || [CW * 0.5, CH * 0.49], 0.04, outVec);
  }

  function getHeadTopWorldPos(outVec = new THREE.Vector3()) {
    return _pxToWorld(lastAnchors.headTopPx || [CW * 0.5, CH * 0.31], 0.04, outVec);
  }

  /**
   * Normalized world-space pointing/arm direction vector (for MISDIRECTED_POINTING QA gate!).
   */
  function getArmWorldDir(side = 'right', outVec = new THREE.Vector3()) {
    const sh = _pxToWorld(side === 'left' ? lastAnchors.leftShoulderPx : lastAnchors.rightShoulderPx, 0.04, new THREE.Vector3());
    const hd = getHandWorldPos(side, new THREE.Vector3());
    return outVec.subVectors(hd, sh).normalize();
  }

  /**
   * Couple actor brightness cleanly to motivated dark-room lighting (fixes D15 studio-lit actor in dark attic!).
   */
  function setLightTint(hexColor = 0xffffff) {
    card.material.color.setHex(hexColor);
  }

  function getFootWorldPos(outVec = new THREE.Vector3()) {
    outVec.set(0, 0, 0);
    root.updateMatrixWorld(true);
    return outVec.applyMatrix4(root.matrixWorld);
  }

  function getActorDimensions() {
    return {
      width,
      height,
      bodyHalfWidth: width * 0.24,
      thickness: 0.14,
    };
  }

  function getShoulderWorldPos(side = 'right', outVec = new THREE.Vector3()) {
    const px = side === 'left' ? lastAnchors.leftShoulderPx : lastAnchors.rightShoulderPx;
    return _pxToWorld(px || [CW * 0.5, CH * 0.52], 0.04, outVec);
  }

  /**
   * Compute exact local-canvas deictic aim vector [dx, dy] from shoulder to a 3D world target
   * (automatically accounts for actor flipX so pointing arm & eyes track any 3D prop accurately!).
   */
  function computeAimVectorToTarget(worldTarget, side = 'right') {
    const sh = getShoulderWorldPos(side, new THREE.Vector3());
    const tx = Array.isArray(worldTarget) ? worldTarget[0] : worldTarget.x;
    const ty = Array.isArray(worldTarget) ? worldTarget[1] : worldTarget.y;
    const flipSign = (root.scale?.x ?? 1) < 0 ? -1 : 1;
    const dx = (tx - sh.x) * flipSign;
    const dy = ty - sh.y;
    const mag = Math.hypot(dx, dy) || 1;
    return [dx / mag, dy / mag];
  }

  setPose(opts.initialState || { expr: 'happy', pose: 'wave', talk: 0.35, t: 0.3 });
  root.userData.setPose = setPose;
  root.userData.patchPoseState = patchPoseState;
  root.userData.getHandWorldPos = getHandWorldPos;
  root.userData.getCarryCenterWorldPos = getCarryCenterWorldPos;
  root.userData.getTopReachWorldPos = getTopReachWorldPos;
  root.userData.getHeadCenterWorldPos = getHeadCenterWorldPos;
  root.userData.getMouthWorldPos = getMouthWorldPos;
  root.userData.getHeadTopWorldPos = getHeadTopWorldPos;
  root.userData.getArmWorldDir = getArmWorldDir;
  root.userData.getShoulderWorldPos = getShoulderWorldPos;
  root.userData.computeAimVectorToTarget = computeAimVectorToTarget;
  root.userData.setLightTint = setLightTint;
  root.userData.getFootWorldPos = getFootWorldPos;
  root.userData.applySupportGrounding = applySupportGrounding;
  root.userData.verifySoleAnchorAccuracy = verifySoleAnchorAccuracy;
  root.userData.getActorDimensions = getActorDimensions;
  root.userData.lastAnchors = lastAnchors;
  root.userData.card = card;
  return root;
}
