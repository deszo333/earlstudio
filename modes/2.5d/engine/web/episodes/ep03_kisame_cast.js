/**
 * Earl Studio (2.5D Mode) — EP03 "Ang Mantsa sa Kisame" Canonical Cast (H1_p1p4_bold)
 *
 * 100% composed from gender-validated studio character presets (`character_presets.js`).
 * Reused consistently across live cutout actors, framed family photos, graphite sketches,
 * and the moonlit bedroom POV (`F-001` & `F-007` compliant).
 */
import { getCharacterPreset } from '../../../assets/characters/character_presets.js';

export const KISAME_CAST = {
  narrator: getCharacterPreset('kuya_teen', {
    skinHex: '#cc8f63',
    skinShade: '#a46a42',
    hairHex: '#181312',
    topHex: '#334e68',
    pantsHex: '#1f2937',
    accentHex: '#cbd5e1',
    footwear: 'tsinelas',
    height: 2.82,
  }),

  ate_bea: getCharacterPreset('ate_home', {
    skinHex: '#dc9f74',
    skinShade: '#b87a50',
    hairHex: '#1b1413',
    topHex: '#8c5360',
    accentHex: '#ede6db',
    pantsHex: '#334155',
    footwear: 'tsinelas',
    height: 2.74,
  }),

  tatay: getCharacterPreset('tatay_barong', {
    skinHex: '#bc7c50',
    skinShade: '#935a34',
    hairHex: '#4a4847',
    topHex: '#e6dccb',
    pantsHex: '#262b34',
    height: 2.86,
  }),

  kid_narrator: getCharacterPreset('boy_kid', {
    skinHex: '#d49a6e',
    skinShade: '#ac744a',
    topHex: '#3b6ea5',
    pantsHex: '#1e293b',
    height: 1.98,
  }),

  kid_bea: getCharacterPreset('girl_kid', {
    skinHex: '#dca47b',
    skinShade: '#b37a52',
    topHex: '#c9788b',
    pantsHex: '#882b47',
    height: 2.04,
  }),
};
