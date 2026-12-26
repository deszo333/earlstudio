/**
 * Earl Studio (2.5D Mode) — Reusable Character Preset Builder (v4)
 *
 * Loads verified, gender-validated H1_p1p4_bold PH archetypes cleanly in 1 line of code:
 *   import { buildCharacterPreset } from '../../../assets/characters/character_presets.js';
 *   const dad = buildCharacterPreset('dad_office', { topHex: '#335c67' });
 *
 * Synced against modes/2.5d/assets/characters/characters.json (verified by engine/validate_library.py).
 */
import {
  buildLocked25DPerson,
  PH_HAIR_CATALOG,
  validateHairGender,
} from '../../engine/web/core/cutout_people_locked.js';

export const CHARACTER_PRESETS = {
  dad_office: {
    role: 'tatay', skinHex: '#cc8f63', skinShade: '#a46a42', hairHex: '#181312',
    hairStyle: 'barbers_part', outfit: 'office_polo', topHex: '#4f6d8a', pantsHex: '#1f2937',
    accentHex: '#e2e8f0', ageGroup: 'adult', gender: 'male', faceShape: 'square_jaw',
    mustache: false, ageLines: false, glasses: false, footwear: 'sneakers', height: 2.86,
  },
  elder_neighbor: {
    role: 'tatay', skinHex: '#d9a47e', skinShade: '#b27c57', hairHex: '#737985',
    hairStyle: 'tatay_short', outfit: 'pambahay_tee', topHex: '#637a62', pantsHex: '#3f362d',
    accentHex: '#d6d3d1', ageGroup: 'elder', gender: 'male', faceShape: 'warm_round',
    glasses: true, mustache: true, ageLines: true, footwear: 'tsinelas', height: 2.74,
  },
  concerned_neighbor: {
    role: 'kuya', skinHex: '#bc7f54', skinShade: '#96603c', hairHex: '#231b19',
    hairStyle: 'barbers_part', outfit: 'street_hoodie', topHex: '#7c3f34', pantsHex: '#1e293b',
    accentHex: '#3f2e2b', ageGroup: 'adult', gender: 'male', faceShape: 'square_jaw',
    ageLines: true, mustache: false, glasses: false, footwear: 'sneakers', height: 2.82,
  },
  boy_kid: {
    role: 'bata', skinHex: '#d89f74', skinShade: '#b0784e', hairHex: '#1b1413',
    hairStyle: 'boy_crop', outfit: 'sando_shorts', topHex: '#2563eb', pantsHex: '#1e293b',
    accentHex: '#f8fafc', ageGroup: 'child', gender: 'male', faceShape: 'chubby',
    footwear: 'tsinelas', height: 1.98,
  },
  girl_kid: {
    role: 'bata', skinHex: '#dca47b', skinShade: '#b37a52', hairHex: '#1b1413',
    hairStyle: 'long_wavy', outfit: 'floral_daster', topHex: '#d9778b', pantsHex: '#9d174d',
    accentHex: '#fde68a', ageGroup: 'child', gender: 'female', faceShape: 'soft_oval',
    earrings: 'pearl', footwear: 'tsinelas', height: 2.04,
  },
  girl_pigtails: {
    role: 'bata', skinHex: '#e3ab82', skinShade: '#bf845a', hairHex: '#1b1413',
    hairStyle: 'bata_bangs', outfit: 'sando_shorts', topHex: '#f59e0b', pantsHex: '#2563eb',
    ageGroup: 'child', gender: 'female', faceShape: 'chubby', footwear: 'tsinelas', height: 1.96,
  },
  nanay_home: {
    role: 'nanay', skinHex: '#d3976c', skinShade: '#ae724a', hairHex: '#231b19',
    hairStyle: 'nanay_bun', outfit: 'floral_daster', topHex: '#7c3aed', accentHex: '#fde68a',
    pantsHex: '#5b21b6', ageGroup: 'elder', gender: 'female', faceShape: 'warm_round',
    earrings: 'pearl', glasses: true, ageLines: true, footwear: 'tsinelas', height: 2.74,
  },
  lola_barrio: {
    role: 'nanay', skinHex: '#c98b60', skinShade: '#a16842', hairHex: '#4b4746',
    hairStyle: 'lola_wave', outfit: 'floral_daster', topHex: '#5b6d5b', accentHex: '#f5e6c8',
    pantsHex: '#3f4f3f', ageGroup: 'elder', gender: 'female', faceShape: 'warm_round',
    earrings: 'pearl', glasses: true, ageLines: true, footwear: 'tsinelas', height: 2.68,
  },
  ate_home: {
    role: 'ate', skinHex: '#dc9f74', skinShade: '#b87a50', hairHex: '#1b1413',
    hairStyle: 'messy_pusod', outfit: 'apron_home', topHex: '#3b6ea5', accentHex: '#f8fafc',
    pantsHex: '#334155', ageGroup: 'adult', gender: 'female', faceShape: 'soft_oval',
    earrings: 'gold_stud', footwear: 'tsinelas', height: 2.76,
  },
  ate_student: {
    role: 'ate', skinHex: '#dfa47a', skinShade: '#b97d54', hairHex: '#191312',
    hairStyle: 'high_ponytail', outfit: 'school_uniform', topHex: '#f8fafc', accentHex: '#1d4ed8',
    pantsHex: '#1e3a5f', ageGroup: 'adult', gender: 'female', faceShape: 'soft_oval',
    earrings: 'gold_stud', footwear: 'sneakers', height: 2.70,
  },
  kuya_teen: {
    role: 'kuya', skinHex: '#c6885b', skinShade: '#9e643d', hairHex: '#181312',
    hairStyle: 'teen_fade', outfit: 'street_hoodie', topHex: '#991b1b', pantsHex: '#1f2937',
    ageGroup: 'adult', gender: 'male', faceShape: 'square_jaw', footwear: 'sneakers', height: 2.84,
  },
  tatay_barong: {
    role: 'tatay', skinHex: '#bc7c50', skinShade: '#935a34', hairHex: '#221c1a',
    hairStyle: 'tatay_short', outfit: 'barong_casual', topHex: '#f1eadc', pantsHex: '#1e293b',
    ageGroup: 'elder', gender: 'male', faceShape: 'square_jaw', mustache: true, ageLines: true,
    footwear: 'sneakers', height: 2.86,
  },
  hunter_barrio: {
    role: 'kuya', skinHex: '#b5764c', skinShade: '#8d5632', hairHex: '#1b1413',
    hairStyle: 'curly_kulot', outfit: 'hunter_coat', topHex: '#4d5940', pantsHex: '#292524',
    ageGroup: 'adult', gender: 'male', faceShape: 'square_jaw', mustache: true,
    footwear: 'sneakers', height: 2.88,
  },
  mailman_suburban: {
    role: 'kuya', skinHex: '#c98b5f', skinShade: '#a16740', hairHex: '#1a1413',
    hairStyle: 'barbers_part', outfit: 'mailman', topHex: '#2563eb', pantsHex: '#1e293b',
    accentHex: '#facc15', ageGroup: 'adult', gender: 'male', faceShape: 'square_jaw',
    footwear: 'sneakers', height: 2.82,
  },
};

export function listCharacterPresets() {
  return Object.keys(CHARACTER_PRESETS);
}

/**
 * Return merged character config object (great for drawLocked25DPortrait() & cast files!).
 */
export function getCharacterPreset(presetId, overrides = {}) {
  const base = CHARACTER_PRESETS[presetId];
  if (!base) {
    throw new Error(`[EarlStudio Characters] Unknown preset "${presetId}". Available: ${listCharacterPresets().join(', ')}`);
  }
  const merged = { ...base, ...overrides };
  const mismatch = overrides.allowCrossGenderHair ? null : validateHairGender(merged.hairStyle, merged.gender);
  if (mismatch) {
    throw new Error(
      `[EarlStudio Characters] Preset "${presetId}" hair/gender mismatch: "${mismatch.hairStyle}" is "${mismatch.expectedGender}" but gender is "${mismatch.actualGender}".`
    );
  }
  return merged;
}

/**
 * Build a locked H1_p1p4_bold 2.5D actor directly from a verified studio preset ID.
 */
export function buildCharacterPreset(presetId, overrides = {}) {
  return buildLocked25DPerson(getCharacterPreset(presetId, overrides));
}

export { PH_HAIR_CATALOG, validateHairGender };
