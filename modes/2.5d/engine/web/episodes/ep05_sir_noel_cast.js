/**
 * Earl Studio (2.5D Mode) — EP05 v3 Cast & Acting (Grade-A Upgrade)
 *
 * Uses Phase 1 permanent rig upgrades in `cutout_people_v2_ph.js`:
 *   - Crisp collared `office_polo` + per-shot `topHex` weekday wardrobe progression (Mon-Fri!)
 *   - 40s aging lines (`smileLines: true`, `grayTemples: true`, `glasses: true`) on Sir Noel
 *   - Stepped 2.5D walk bounce & forward torso lean (zero linear rail-sliding)
 *   - 6-phoneme lip-sync (`talking` strictly gated to actual dialogue lines!)
 *   - Localized `handTremor` (ZERO whole-sprite rotation/position shaking!)
 *   - Natural `toast_raise` doorway salute pose
 */
import { getCharacterPreset } from '../../../assets/characters/character_presets.js';

function clamp01(x) {
  return Math.max(0, Math.min(1, Number(x) || 0));
}

export const NOEL_POLOS = {
  mon: '#5b88b2', // Monday crisp light blue
  tue: '#e2e6ec', // Tuesday crisp office white
  wed: '#6e7784', // Wednesday slate grey
  thu: '#5c7f6c', // Thursday sage green
  fri: '#2b405e', // Friday deep navy
};

export function buildEP05CastSpecs() {
  return {
    narrator: getCharacterPreset('kuya_teen', {
      height: 2.56,
      skinHex: '#cc8f63',
      skinShade: '#a46a42',
      hairHex: '#181312',
      hairStyle: 'teen_fade',
      outfit: 'apron_home',
      topHex: '#efe4d2',
      accentHex: '#4b3328',
      pantsHex: '#3f4a5a',
      footwear: 'sneakers',
    }),
    sir_noel: getCharacterPreset('dad_office', {
      height: 2.66,
      skinHex: '#bc8157',
      skinShade: '#945d38',
      hairHex: '#332e2b',
      hairStyle: 'barbers_part',
      outfit: 'office_polo',
      topHex: NOEL_POLOS.mon,
      accentHex: '#d5e2ed',
      pantsHex: '#2f3644',
      footwear: 'loafers',
      glasses: true,
      smileLines: true,
      grayTemples: true,
    }),
    son_barista: getCharacterPreset('kuya_teen', {
      height: 2.52,
      skinHex: '#c4895e',
      skinShade: '#9c643c',
      hairHex: '#1f1917',
      hairStyle: 'barbers_part',
      outfit: 'apron_home',
      topHex: '#e6dbc8',
      accentHex: '#594234',
      pantsHex: '#3d4552',
      footwear: 'sneakers',
    }),
    tapsi_owner: getCharacterPreset('kuya_teen', {
      height: 2.48,
      skinHex: '#d3986e',
      skinShade: '#ab7048',
      hairHex: '#1a1412',
      hairStyle: 'boy_crop',
      outfit: 'apron_home',
      topHex: '#fff5e0',
      accentHex: '#c63628',
      pantsHex: '#3a4250',
      footwear: 'sneakers',
    }),
    // Diverse Manila commuters (ZERO staff aprons on customers!)
    cust_1: getCharacterPreset('ate_student', {
      height: 2.44,
      skinHex: '#d1986e',
      skinShade: '#aa7049',
      hairHex: '#1d1512',
      hairStyle: 'high_ponytail',
      outfit: 'pambahay_tee',
      topHex: '#d97a54',
      pantsHex: '#3c485e',
    }),
    cust_2: getCharacterPreset('concerned_neighbor', {
      height: 2.60,
      skinHex: '#c2875c',
      skinShade: '#9a623c',
      hairHex: '#1e1815',
      hairStyle: 'barbers_part',
      outfit: 'street_hoodie',
      topHex: '#4d7c6f',
      pantsHex: '#343b46',
    }),
    cust_3: getCharacterPreset('ate_student', {
      height: 2.42,
      skinHex: '#d49d74',
      skinShade: '#ac744c',
      hairHex: '#211814',
      hairStyle: 'bob_cut',
      outfit: 'casual_polo',
      topHex: '#e0a94c',
      pantsHex: '#3d4758',
    }),
    cust_4: getCharacterPreset('dad_office', {
      height: 2.56,
      skinHex: '#be8257',
      skinShade: '#965e38',
      hairHex: '#1c1512',
      hairStyle: 'barbers_part',
      outfit: 'casual_polo',
      topHex: '#5a6f94',
      pantsHex: '#333b48',
    }),
  };
}

export const EP05_ACTING = {
  getActorPoseOverride(actorId, cfg, frameCtx) {
    const shId = frameCtx?.sh?.id;
    const u = clamp01(frameCtx?.rawU);
    if (shId === 'S07' && actorId === 'narrator') return u < 0.28 ? 'reach_up' : 'lean';
    return null;
  },

  applyFrameActing(frameCtx) {
    const { sh, rawU, t, actors } = frameCtx;
    const u = clamp01(rawU);
    const noel = actors.sir_noel;
    const nar = actors.narrator;
    const tapsi = actors.tapsi_owner;
    const son = actors.son_barista;

    // Apply weekday polo color override cleanly on Sir Noel
    const poloHex = sh.noelPolo ? (NOEL_POLOS[sh.noelPolo] || sh.noelPolo) : NOEL_POLOS.mon;
    if (noel?.visible) {
      noel.userData.patchPoseState({
        topHex: poloHex,
        talking: false,
        handTremor: 0,
      });
    }
    if (nar?.visible) {
      nar.userData.patchPoseState({ talking: false, handTremor: 0 });
    }
    if (tapsi?.visible) {
      tapsi.userData.patchPoseState({ talking: false, handTremor: 0 });
    }

    // Canvas2D +Y is DOWNWARD from shoulders (bodyTopY): +0.42 = chest, -0.26 = mouth, -0.58 = raised high toast!
    const sipArcY = (uu) => (uu < 0.25 ? 0.38 - (uu / 0.25) * 0.64 : (uu < 0.65 ? -0.26 : -0.26 + ((uu - 0.65) / 0.35) * 0.56));
    if (sh.id === 'S01a' && noel?.visible) {
      const scowl = u >= 0.52;
      noel.userData.patchPoseState({
        expr: scowl ? 'disgust' : 'neutral',
        lookX: 0.22,
        lookY: scowl ? -0.06 : -0.14,
        armReachTarget: { l: [-0.38, 0.32, 'relaxed'], r: [0.16, sipArcY(u), 'grip'], inFront: true },
      });
    } else if (sh.id === 'S01b') {
      if (noel?.visible) {
        noel.userData.patchPoseState({ expr: 'disgust', walkPhase: u * 14.0 });
      }
      if (nar?.visible) {
        const blink = (u > 0.24 && u < 0.32) || (u > 0.60 && u < 0.68);
        nar.userData.patchPoseState({ expr: 'worried', blink, lookX: -0.45, headTilt: Math.sin(u * Math.PI) * 0.14 });
      }
    } else if ((sh.id === 'S02a' || sh.id === 'S02b') && nar?.visible) {
      nar.userData.patchPoseState({
        expr: 'sad',
        lookX: sh.id === 'S02b' ? -0.22 : 0.10,
        lookY: -0.24,
        armReachTarget: { l: [-0.28, 0.48, 'relaxed'], r: [0.18, 0.66, 'open'], inFront: true },
      });
    } else if (sh.id === 'S03b' && noel?.visible) {
      noel.userData.patchPoseState({ expr: 'neutral', lookX: -0.78, headTilt: -0.06, walkPhase: u * 15.0 });
    } else if (sh.id === 'S04a' && noel?.visible) {
      const scowl = u >= 0.55;
      noel.userData.patchPoseState({
        expr: scowl ? 'angry' : 'neutral',
        lookX: 0.22,
        talking: u > 0.65,
        talkPhase: t * 9.0,
        armReachTarget: { l: [-0.38, 0.32, 'relaxed'], r: [0.16, sipArcY(u), 'grip'], inFront: true },
      });
    } else if (sh.id === 'S04b' && noel?.visible) {
      noel.userData.patchPoseState({
        expr: 'angry',
        lookX: 0.78,
        headTilt: 0.06,
        talking: u < 0.35,
        talkPhase: t * 9.0,
        walkPhase: u * 14.0,
      });
    } else if (sh.id === 'S05a' && noel?.visible) {
      noel.userData.patchPoseState({
        expr: 'disgust',
        talking: u > 0.35,
        talkPhase: t * 8.5,
        handTremor: 0.28,
        armReachTarget: { l: [-0.38, 0.32, 'relaxed'], r: [0.16, sipArcY(u), 'grip'], inFront: true },
      });
    } else if (sh.id === 'S05b' && noel?.visible) {
      noel.userData.patchPoseState({
        expr: 'angry',
        talking: u > 0.35,
        talkPhase: t * 8.5,
        armReachTarget: { l: [-0.38, 0.34, 'relaxed'], r: [0.46, 0.64, 'point'], inFront: true },
      });
    } else if (sh.id === 'S06a' && noel?.visible) {
      // Rival Cafe fantasy synced directly to 00:46.45-00:51.20!
      noel.userData.patchPoseState({
        expr: 'angry',
        lookX: -0.12,
        headTilt: -0.06,
        armReachTarget: { l: [-0.34, 0.44, 'fist'], r: [0.34, 0.44, 'fist'], inFront: true },
      });
    } else if (sh.id === 'S06b' && nar?.visible) {
      nar.userData.patchPoseState({
        expr: 'worried',
        lookX: 0.52,
        armReachTarget: { l: [-0.28, 0.48, 'relaxed'], r: [0.16, 0.68, 'open'], inFront: true },
      });
    } else if (sh.id === 'S06c') {
      if (noel?.visible) {
        noel.userData.patchPoseState({ expr: 'neutral', walkPhase: u * 10.0 });
      }
      if (nar?.visible) {
        nar.userData.patchPoseState({ expr: 'neutral', lookX: 0.45, armReachTarget: { l: [-0.32, 0.42, 'relaxed'], r: [0.28, 0.42, 'relaxed'], inFront: true } });
      }
    } else if (sh.id === 'S07' && nar?.visible) {
      const planted = u >= 0.28;
      nar.userData.patchPoseState({
        expr: 'angry',
        blink: false,
        armReachTarget: { l: [-0.46, 0.44, 'fist'], r: [0.46, planted ? 0.44 : 0.84, 'fist'], inFront: true },
      });
    } else if (sh.id === 'S08a' && nar?.visible) {
      nar.userData.patchPoseState({ expr: 'worried', blink: false, lookY: -0.28 });
    } else if (sh.id === 'S08e' && nar?.visible) {
      // Localized handTremor (ZERO whole-sprite shaking!)
      nar.userData.patchPoseState({
        expr: 'shocked',
        sweat: true,
        blink: false,
        handTremor: 0.85,
        armReachTarget: { l: [-0.36, 0.48, 'grip'], r: [0.26, 0.66, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S09a') {
      if (noel?.visible) {
        noel.userData.patchPoseState({
          expr: 'neutral',
          lookX: 0.34,
          armReachTarget: { l: [-0.38, 0.32, 'relaxed'], r: [0.16, sipArcY(u), 'grip'], inFront: true },
        });
      }
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'worried', sweat: true, lookX: -0.38 });
    } else if (sh.id === 'S09b' && noel?.visible) {
      const critique = u >= 0.48;
      noel.userData.patchPoseState({
        expr: critique ? 'worried' : 'neutral',
        lookX: 0.30,
        talking: u > 0.15,
        talkPhase: t * 8.5,
        headTilt: critique ? -0.06 : 0.08,
        armReachTarget: { l: [-0.38, 0.32, 'relaxed'], r: [0.18, 0.12, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S10a') {
      if (noel?.visible) {
        noel.userData.patchPoseState({ expr: 'worried', lookX: 0.40, armReachTarget: { l: [-0.36, 0.34, 'relaxed'], r: [0.54, 0.60, 'point'], inFront: true } });
      }
      if (nar?.visible) {
        nar.userData.patchPoseState({ expr: 'angry', sweat: true, lookX: -0.32, armReachTarget: { l: [-0.42, 0.56, 'grip'], r: [0.40, 0.62, 'grip'], inFront: true } });
      }
    } else if (sh.id === 'S10c' && nar?.visible) {
      nar.userData.patchPoseState({
        expr: 'happy',
        lookX: -0.10,
        armReachTarget: { l: [-0.36, 0.58, 'grip'], r: [0.36, 0.68, 'grip'], inFront: true },
      });
    } else if (sh.id.startsWith('S11')) {
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'happy', lookX: 0.0 });
      for (const cid of ['cust_1', 'cust_2', 'cust_3', 'cust_4']) {
        if (actors[cid]?.visible) actors[cid].userData.patchPoseState({ expr: 'happy', lookX: 0.16 });
      }
    } else if (sh.id === 'S12a' && noel?.visible) {
      noel.userData.patchPoseState({
        expr: 'neutral',
        lookX: 0.25,
        armReachTarget: { l: [-0.38, 0.32, 'relaxed'], r: [0.16, sipArcY(u), 'grip'], inFront: true },
      });
    } else if (sh.id === 'S12b' && noel?.visible) {
      noel.userData.patchPoseState({
        expr: 'happy',
        lookX: 0.25,
        headTilt: 0.08,
        armReachTarget: { l: [-0.38, 0.32, 'relaxed'], r: [0.20, 0.10, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S13a') {
      if (noel?.visible) noel.userData.patchPoseState({ expr: 'happy', talking: true, talkPhase: t * 8.0, lookX: -0.40 });
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'worried', lookX: 0.35 });
    } else if (sh.id === 'S13b' && nar?.visible) {
      nar.userData.patchPoseState({
        expr: 'shocked',
        talking: true,
        talkPhase: t * 9.5,
        lookX: 0.42,
        armReachTarget: { l: [-0.36, 0.44, 'open'], r: [0.54, 0.64, 'open'], inFront: true },
      });
    } else if (sh.id === 'S13c') {
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'worried', talking: true, talkPhase: t * 9.0, lookX: 0.42 });
      if (noel?.visible) noel.userData.patchPoseState({ expr: 'neutral', lookX: -0.45 });
    } else if (sh.id === 'S14a' && noel?.visible) {
      noel.userData.patchPoseState({ expr: 'happy', talking: true, talkPhase: t * 8.0, lookX: 0.04, headTilt: 0.08 });
    } else if (sh.id === 'S14b') {
      if (son?.visible) son.userData.patchPoseState({ expr: 'happy', lookX: 0.35, armReachTarget: { l: [-0.34, 0.46, 'open'], r: [0.44, 0.56, 'open'], inFront: true } });
      if (actors.cust_2?.visible) actors.cust_2.userData.patchPoseState({ expr: 'happy', lookX: -0.25, armReachTarget: { l: [-0.38, 0.62, 'open'], r: [0.24, 0.72, 'grip'], inFront: true } });
    } else if (sh.id === 'S14d' && noel?.visible) {
      // Wistful bittersweet sadness — NEVER a cheerful grin while talking about his son's failure!
      noel.userData.patchPoseState({ expr: 'sad', talking: true, talkPhase: t * 7.5, lookX: 0.04, blink: false });
    } else if (sh.id === 'S15a') {
      // Actual doorway cup-raise toast (Canvas2D -0.58 = raised HIGH above shoulder!)
      if (noel?.visible) {
        noel.userData.patchPoseState({
          pose: 'toast_raise',
          expr: 'happy',
          talking: true,
          talkPhase: t * 8.0,
          armReachTarget: { l: [-0.36, 0.34, 'relaxed'], r: [0.32, -0.58, 'grip'], inFront: true },
        });
      }
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'happy', lookX: 0.32 });
    } else if (sh.id === 'S15b') {
      // Sir Noel exits out through the sunlit glass door (ZERO teleport!)
      if (noel?.visible) noel.userData.patchPoseState({ expr: 'happy', walkPhase: u * 14.0 });
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'happy', lookX: 0.32 });
    } else if ((sh.id === 'S16a' || sh.id === 'S16b') && tapsi?.visible) {
      const wipe = Math.sin(t * 6.5) * 0.22;
      tapsi.userData.patchPoseState({
        expr: 'worried',
        sweat: true,
        lookY: -0.18,
        armReachTarget: { l: [-0.36, 0.42, 'relaxed'], r: [0.20 + wipe, 0.48, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S17b' && nar?.visible) {
      // Canvas2D -0.24 = raised right up to mouth for real fork bite!
      const biteY = u < 0.22 ? 0.34 - (u / 0.22) * 0.58 : (u < 0.68 ? -0.24 : -0.24 + ((u - 0.68) / 0.32) * 0.44);
      nar.userData.patchPoseState({
        expr: u < 0.42 ? 'neutral' : 'disgust',
        lookY: -0.06,
        armReachTarget: { l: [-0.36, 0.40, 'relaxed'], r: [0.16, biteY, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S18a' && nar?.visible) {
      nar.userData.patchPoseState({ expr: 'happy', talking: u > 0.35, talkPhase: t * 8.0, lookX: 0.04, headTilt: 0.08 });
    } else if (sh.id === 'S18b' && tapsi?.visible) {
      const blink = u > 0.22 && u < 0.30;
      tapsi.userData.patchPoseState({
        expr: u < 0.72 ? 'shocked' : 'happy',
        blink,
        headTilt: u >= 0.72 ? 0.08 : 0.0,
      });
    }
  },
};
