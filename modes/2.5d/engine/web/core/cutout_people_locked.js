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
import { buildPHCutoutPerson, PH_ROLES } from './cutout_people_v2_ph.js';

export const LOCKED_PEOPLE_STYLE_ID = 'H1_p1p4_bold';
export { PH_ROLES };

/**
 * Build an Earl Studio 2.5D character strictly locked to H1_p1p4_bold.
 * @param {object} opts Character overrides: role ('ate'|'kuya'|'nanay'|'tatay'|'bata'),
 *   skinHex, skinShade, hairHex, hairStyle, outfit, topHex, pantsHex, accentHex, footwear,
 *   ageGroup, gender, faceShape, earrings, glasses, ageLines, mustache, shoulderScale, height, initialState.
 */
export function buildLocked25DPerson(opts = {}) {
  return buildPHCutoutPerson(LOCKED_PEOPLE_STYLE_ID, opts);
}
