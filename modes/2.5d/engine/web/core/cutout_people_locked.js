/**
 * Earl Studio (2.5D Mode) — LOCKED Canonical Character Builder (DP25-004 / DP-038)
 *
 * LOCKED STYLE: H1_p1p4_bold (Bold P1 x P4 Authentic Filipino 2.5D Cutout)
 *   - Outer Silhouette (P1): Thick warm espresso outline (14px, #241715), compact iconic
 *     STORYAHE proportions (headRX=170, headRY=186, chunky 65px pill arms) for instant phone pop.
 *   - Facial Craft & Distinction (P4): Warm radial kayumanggi skin shading, crisp 8.5px dark inner
 *     facial lines, emotion-reactive dark-brown almond Pinoy eyes (dynamic angry/heartbroken/happy lids,
 *     glistening teardrop), soft rounded Pinoy nose, natural terracotta lips (ZERO pink tongues),
 *     distinct per-character jaw shapes, shoulder widths, eyelashes, earrings, glasses, smile lines,
 *     mustache, authentic PH hairstyles & everyday outfits.
 *   - True 2.5D Physics: Alpha-tested silhouette castShadow (MeshDepthMaterial alphaTest=0.45) +
 *     grounded foot contact shadow oval at y = 0.
 *
 * All future 2.5D episodes MUST import from this locked module so style consistency is 100% automatic.
 */
import {
  buildPHCutoutPerson,
  computeWalkState,
  paintPHCutout,
  PH_ROLES,
  PH_HAIR_CATALOG,
  validateHairGender,
} from './cutout_people_v2_ph.js';

export const LOCKED_PEOPLE_STYLE_ID = 'H1_p1p4_bold';
export { PH_ROLES, PH_HAIR_CATALOG, validateHairGender, computeWalkState };

/**
 * Build an Earl Studio 2.5D character strictly locked to H1_p1p4_bold.
 * @param {object} opts Character overrides: role ('ate'|'kuya'|'nanay'|'tatay'|'bata'),
 *   skinHex, skinShade, hairHex, hairStyle, outfit, topHex, pantsHex, accentHex, footwear,
 *   ageGroup, gender, faceShape, earrings, glasses, ageLines, mustache, shoulderScale, height, initialState.
 */
export function buildLocked25DPerson(opts = {}) {
  return buildPHCutoutPerson(LOCKED_PEOPLE_STYLE_ID, opts);
}

/**
 * Render real locked H1_p1p4_bold character portrait(s) directly onto any photo/screen/ID canvas.
 * Permanently prevents placeholder geometric stand-ins (FAILURE_LEDGER.md F-001).
 * @param {CanvasRenderingContext2D} targetCtx
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {Array<{opts: object, state?: object, cx?: number, cy?: number, scale?: number}>} subjects
 * @param {(ctx: CanvasRenderingContext2D, w: number, h: number) => void} [drawBackdrop]
 */
export function drawLocked25DPortrait(targetCtx, x, y, w, h, subjects = [], drawBackdrop = null) {
  const scratch = document.createElement('canvas');
  scratch.width = 1024;
  scratch.height = 1536;
  const sctx = scratch.getContext('2d');

  targetCtx.save();
  targetCtx.beginPath();
  targetCtx.rect(x, y, w, h);
  targetCtx.clip();
  targetCtx.translate(x, y);

  if (drawBackdrop) {
    drawBackdrop(targetCtx, w, h);
  } else {
    const bg = targetCtx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#9ec5e8');
    bg.addColorStop(0.62, '#e6d8be');
    bg.addColorStop(1, '#7ea065');
    targetCtx.fillStyle = bg;
    targetCtx.fillRect(0, 0, w, h);
  }

  for (const subj of subjects) {
    sctx.clearRect(0, 0, 1024, 1536);
    paintPHCutout(sctx, LOCKED_PEOPLE_STYLE_ID, subj.opts || {}, {
      expr: 'happy',
      pose: 'idle',
      talk: 0,
      blink: 0,
      t: 0.2,
      ...(subj.state || {}),
    });
    // Crop exact head-and-shoulders region (H1 adult headCY~664, child lower on 1024x1536 canvas!)
    const isChild = (subj.opts?.ageGroup === 'child') || (subj.opts?.role === 'bata');
    const srcX = 200;
    const srcY = isChild ? 580 : 380;
    const srcW = 624;
    const srcH = isChild ? 620 : 690;
    const sc = subj.scale ?? 0.56;
    const dw = w * sc;
    const dh = dw * (srcH / srcW);
    const dx = (subj.cx ?? 0.5) * w - dw * 0.5;
    const dy = (subj.cy ?? 0.58) * h - dh * 0.5;
    targetCtx.drawImage(scratch, srcX, srcY, srcW, srcH, dx, dy, dw, dh);
  }

  // Subtle photographic paper sheen + inner vignette
  const sheen = targetCtx.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.35, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1, 'rgba(20,14,10,0.16)');
  targetCtx.fillStyle = sheen;
  targetCtx.fillRect(0, 0, w, h);

  targetCtx.restore();
}

