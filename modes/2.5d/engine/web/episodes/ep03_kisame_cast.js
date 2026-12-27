/**
 * Earl Studio (2.5D Mode) — EP03 "Ang Mantsa sa Kisame" Canonical Cast (H1_p1p4_bold, Engine v5)
 *
 * 100% composed from gender-validated studio character presets (`character_presets.js`).
 * Includes distinct age-bracket variants across the 6-year sketch timeline (1998 kids -> 2004 pre-teens/teens -> present adults)
 * and medium-contrast denim/matte wardrobe so shins never merge into dark attic floorboards (D17, D28).
 */
import { getCharacterPreset } from '../../../assets/characters/character_presets.js';

export const KISAME_CAST = {
  // Present-day adult/young-adult narrator (2005+)
  narrator: getCharacterPreset('kuya_teen', {
    skinHex: '#cc8f63',
    skinShade: '#a46a42',
    hairHex: '#181312',
    topHex: '#3b5875',
    pantsHex: '#4b607a', // Medium slate-denim for crisp leg visibility on dark attic planks (fixes D17!)
    accentHex: '#cbd5e1',
    footwear: 'tsinelas',
    height: 2.82,
  }),

  // Present-day Ate Bea
  ate_bea: getCharacterPreset('ate_home', {
    skinHex: '#dc9f74',
    skinShade: '#b87a50',
    hairHex: '#1b1413',
    topHex: '#945865',
    accentHex: '#ede6db',
    pantsHex: '#475569',
    footwear: 'tsinelas',
    height: 2.74,
  }),

  // Tatay (100% canonical Part 1 palette + subtle weary eyelids — NEVER change his face vs posted Pt 1!)
  tatay: getCharacterPreset('tatay_barong', {
    skinHex: '#bc7c50',
    skinShade: '#935a34',
    hairHex: '#4a4847',
    topHex: '#e6dccb',
    pantsHex: '#3b4250',
    tiredEyes: true,
    height: 2.86,
  }),

  // 1998 young child narrator (~6 yrs old)
  kid_narrator: getCharacterPreset('boy_kid', {
    skinHex: '#d49a6e',
    skinShade: '#ac744a',
    topHex: '#3b6ea5',
    pantsHex: '#3b4e68',
    height: 1.98,
  }),

  // 1998 young child Ate Bea (~8 yrs old)
  kid_bea: getCharacterPreset('girl_kid', {
    skinHex: '#dca47b',
    skinShade: '#b37a52',
    topHex: '#c9788b',
    pantsHex: '#882b47',
    height: 2.04,
  }),

  // 2004 visibly aged pre-teen/teen narrator (6 years older than 1998! Fixes D28 zero-aging!)
  teen_narrator_2004: getCharacterPreset('kuya_teen', {
    skinHex: '#ce9266',
    skinShade: '#a66d46',
    hairStyle: 'barbers_part',
    hairHex: '#1a1412',
    outfit: 'pambahay_tee',
    topHex: '#4a6b8a',
    pantsHex: '#334155',
    ageGroup: 'adult',
    height: 2.48,
  }),

  // 2004 visibly aged teen Ate Bea (6 years older than 1998! Distinct bob/ponytail & taller face!)
  teen_bea_2004: getCharacterPreset('ate_student', {
    skinHex: '#dda278',
    skinShade: '#b67b52',
    hairStyle: 'bob_cut',
    hairHex: '#1b1413',
    outfit: 'pambahay_tee',
    topHex: '#a36472',
    pantsHex: '#334155',
    ageGroup: 'adult',
    height: 2.52,
  }),
};
