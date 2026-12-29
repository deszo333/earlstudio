/**
 * Earl Studio (2.5D Mode) — EP05 "Ang Kritiko ng Alas-Siyete" Cast & Acting (Grade-A Rebuild)
 *
 * Distinct H1_p1p4_bold Filipino cast via `getCharacterPreset`:
 *   - `narrator`:    25yo Pinoy barista owner (`teen_fade`, `apron_home` espresso barista apron)
 *   - `sir_noel`:    42yo office worker critic (`barbers_part`, salt-and-pepper hair, wire-rim `glasses`, `smileLines`, crisp `office_polo`)
 *   - `tapsi_owner`: 21yo nervous tapsilogan owner (`boy_crop`, red-yellow `apron_home`)
 *   - `cust_1..4`:   4 distinct morning regulars (high_ponytail, street_hoodie, messy_pusod, casual_polo)
 */
import { getCharacterPreset } from '../../../assets/characters/character_presets.js';

function clamp01(x) {
  return Math.max(0, Math.min(1, Number(x) || 0));
}
function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * (3 - 2 * t);
}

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
      hairHex: '#3a3431',
      hairStyle: 'barbers_part',
      outfit: 'office_polo',
      topHex: '#3a6688',
      accentHex: '#d5e2ed',
      pantsHex: '#2f3644',
      footwear: 'loafers',
      glasses: true,
      smileLines: true,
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
    cust_1: getCharacterPreset('ate_student', {
      height: 2.44,
      skinHex: '#d1986e',
      skinShade: '#aa7049',
      hairHex: '#1d1512',
      hairStyle: 'high_ponytail',
      topHex: '#d97a54',
      pantsHex: '#3c485e',
    }),
    cust_2: getCharacterPreset('concerned_neighbor', {
      height: 2.60,
      skinHex: '#c2875c',
      skinShade: '#9a623c',
      hairHex: '#1e1815',
      hairStyle: 'barbers_part',
      topHex: '#4d7c6f',
      pantsHex: '#343b46',
    }),
    cust_3: getCharacterPreset('ate_home', {
      height: 2.42,
      skinHex: '#d49d74',
      skinShade: '#ac744c',
      hairHex: '#211814',
      hairStyle: 'messy_pusod',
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
    if (shId === 'S04b' && actorId === 'sir_noel') return u > 0.62 ? 'walk' : 'hold_prop';
    if (shId === 'S07' && actorId === 'narrator') return u < 0.28 ? 'reach_up' : 'lean';
    return null;
  },

  applyFrameActing(frameCtx) {
    const { sh, rawU, t, actors } = frameCtx;
    const u = clamp01(rawU);
    const noel = actors.sir_noel;
    const nar = actors.narrator;
    const tapsi = actors.tapsi_owner;

    if (sh.id === 'S01a' && noel?.visible) {
      const scowl = u >= 0.45;
      noel.userData.patchPoseState({
        expr: scowl ? 'disgust' : 'neutral',
        lookX: 0.22,
        lookY: scowl ? -0.08 : -0.22,
        armReachTarget: {
          l: [-0.44, 0.34, 'open'],
          r: [0.22, scowl ? 0.54 : 0.74, 'grip'],
          inFront: true,
        },
      });
    } else if (sh.id === 'S01b') {
      if (noel?.visible) {
        noel.userData.patchPoseState({
          expr: 'disgust',
          lookX: 0.28,
          armReachTarget: { l: [-0.42, 0.34, 'open'], r: [0.24, 0.54, 'grip'], inFront: true },
        });
      }
      if (nar?.visible) {
        const blinkWindow = (u > 0.25 && u < 0.33) || (u > 0.62 && u < 0.70);
        nar.userData.patchPoseState({
          expr: 'worried',
          blink: blinkWindow,
          lookX: -0.36,
          headTilt: Math.sin(u * Math.PI) * 0.14,
        });
      }
    } else if ((sh.id === 'S02a' || sh.id === 'S02b') && nar?.visible) {
      nar.userData.patchPoseState({
        expr: 'sad',
        lookX: sh.id === 'S02b' ? -0.35 : 0.12,
        lookY: sh.id === 'S02b' ? 0.18 : -0.26,
        armReachTarget: {
          l: [-0.28, 0.52, 'open'],
          r: [0.18, 0.68, 'open'],
          inFront: true,
        },
      });
    } else if (sh.id === 'S03b' && noel?.visible) {
      noel.userData.patchPoseState({
        expr: 'neutral',
        lookX: -0.22,
        walkPhase: u * 16.0,
      });
    } else if (sh.id === 'S04a' && noel?.visible) {
      const scowl = u >= 0.55;
      noel.userData.patchPoseState({
        expr: scowl ? 'angry' : 'neutral',
        lookX: 0.30,
        armReachTarget: {
          l: [-0.42, 0.34, 'open'],
          r: [0.24, scowl ? 0.52 : 0.74, 'grip'],
          inFront: true,
        },
      });
    } else if (sh.id === 'S04b' && noel?.visible) {
      if (u >= 0.62) {
        const leaveU = smoothstep(0.62, 1.0, u);
        noel.position.x = -0.28 + leaveU * 1.35;
        noel.userData.patchPoseState({
          flipX: false,
          expr: 'angry',
          pose: 'walk',
          walkPhase: leaveU * 12.0,
        });
      } else {
        noel.userData.patchPoseState({
          expr: 'angry',
          lookX: 0.35,
          armReachTarget: { l: [-0.42, 0.34, 'open'], r: [0.24, 0.52, 'grip'], inFront: true },
        });
      }
    } else if (sh.id === 'S05a' && noel?.visible) {
      const shake = Math.sin(t * 14) * 0.06;
      noel.userData.patchPoseState({
        expr: 'disgust',
        lookX: 0.30,
        armReachTarget: { l: [-0.42, 0.34, 'open'], r: [0.28 + shake, 0.60, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S05b' && noel?.visible) {
      noel.userData.patchPoseState({
        expr: 'angry',
        lookX: 0.36,
        armReachTarget: { l: [-0.40, 0.35, 'open'], r: [0.58, 0.56, 'point'], inFront: true },
      });
    } else if (sh.id === 'S06a' && nar?.visible) {
      nar.userData.patchPoseState({ expr: 'worried', lookX: 0.58 });
    } else if (sh.id === 'S06b' && noel?.visible) {
      // Real desaturated rival-shop flashback acting (smirking suspiciously)
      noel.userData.patchPoseState({
        expr: 'angry',
        lookX: -0.15,
        headTilt: -0.06,
        armReachTarget: { l: [-0.36, 0.44, 'fist'], r: [0.36, 0.44, 'fist'], inFront: true },
      });
    } else if (sh.id === 'S06c' && nar?.visible) {
      nar.userData.patchPoseState({ expr: 'neutral', lookX: 0.52 });
    } else if (sh.id === 'S07' && nar?.visible) {
      const slapped = u >= 0.28;
      nar.userData.patchPoseState({
        expr: 'angry',
        blink: false,
        lookX: 0.0,
        armReachTarget: {
          l: [-0.50, 0.42, 'fist'],
          r: [0.42, slapped ? 0.38 : 0.88, slapped ? 'open' : 'grip'],
          inFront: true,
        },
      });
    } else if (sh.id === 'S08a' && nar?.visible) {
      nar.userData.patchPoseState({ expr: 'worried', blink: false, lookY: -0.32 });
    } else if (sh.id === 'S08d' && nar?.visible) {
      nar.rotation.z = Math.sin(t * 42) * 0.032;
      nar.userData.patchPoseState({ expr: 'shocked', sweat: true, blink: false });
    } else if (sh.id === 'S09a') {
      if (noel?.visible) {
        noel.userData.patchPoseState({
          expr: 'neutral',
          lookX: 0.34,
          armReachTarget: { l: [-0.42, 0.34, 'open'], r: [0.24, 0.72, 'grip'], inFront: true },
        });
      }
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'worried', sweat: true, lookX: -0.38 });
    } else if (sh.id === 'S09b' && noel?.visible) {
      const critique = u >= 0.48;
      noel.userData.patchPoseState({
        expr: critique ? 'worried' : 'neutral',
        lookX: 0.34,
        headTilt: critique ? -0.06 : 0.10,
        armReachTarget: { l: [-0.42, 0.34, 'open'], r: [0.24, 0.54, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S10a') {
      if (noel?.visible) {
        noel.userData.patchPoseState({
          expr: 'worried',
          lookX: 0.44,
          armReachTarget: { l: [-0.40, 0.36, 'open'], r: [0.58, 0.58 + Math.sin(t * 5) * 0.06, 'point'], inFront: true },
        });
      }
      if (nar?.visible) {
        nar.userData.patchPoseState({
          expr: 'angry',
          sweat: true,
          lookX: -0.34,
          armReachTarget: { l: [-0.44, 0.54 + Math.sin(t * 8) * 0.07, 'grip'], r: [0.42, 0.62 - Math.sin(t * 8) * 0.07, 'grip'], inFront: true },
        });
      }
    } else if (sh.id === 'S10b' && nar?.visible) {
      nar.userData.patchPoseState({
        expr: 'happy',
        lookX: -0.15,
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
        lookX: 0.28,
        armReachTarget: { l: [-0.42, 0.34, 'open'], r: [0.24, 0.72, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S12b' && noel?.visible) {
      noel.userData.patchPoseState({
        expr: 'happy',
        lookX: 0.28,
        headTilt: 0.08,
        armReachTarget: { l: [-0.42, 0.34, 'open'], r: [0.24, 0.52, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S13a') {
      if (noel?.visible) noel.userData.patchPoseState({ expr: 'happy', lookX: -0.40 });
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'worried', lookX: 0.35 });
    } else if (sh.id === 'S13b' && nar?.visible) {
      nar.userData.patchPoseState({
        expr: 'shocked',
        lookX: 0.42,
        armReachTarget: { l: [-0.40, 0.46, 'open'], r: [0.58, 0.64, 'open'], inFront: true },
      });
    } else if (sh.id === 'S13c') {
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'worried', lookX: 0.42 });
      if (noel?.visible) noel.userData.patchPoseState({ expr: 'neutral', lookX: -0.45 });
    } else if (sh.id.startsWith('S14') && noel?.visible) {
      noel.userData.patchPoseState({
        expr: sh.id === 'S14a' || sh.id === 'S14d' ? 'happy' : 'sad',
        lookX: 0.04,
        blink: false,
      });
    } else if (sh.id === 'S15a') {
      if (noel?.visible) {
        noel.userData.patchPoseState({
          expr: 'happy',
          armReachTarget: { l: [-0.42, 0.34, 'open'], r: [0.46, 0.82, 'grip'], inFront: true },
        });
      }
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'happy', lookX: 0.32 });
    } else if (sh.id === 'S15b') {
      if (noel?.visible) noel.userData.patchPoseState({ expr: 'happy', walkPhase: u * 12.0 });
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'happy', lookX: 0.32 });
    } else if ((sh.id === 'S16a' || sh.id === 'S16b') && tapsi?.visible) {
      const wipe = Math.sin(t * 7.5) * 0.24;
      tapsi.userData.patchPoseState({
        expr: 'worried',
        sweat: true,
        lookY: -0.20,
        armReachTarget: { l: [-0.40, 0.42, 'open'], r: [0.22 + wipe, 0.46, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S17b' && nar?.visible) {
      nar.userData.patchPoseState({
        expr: u < 0.35 ? 'neutral' : 'disgust',
        lookY: -0.18,
        armReachTarget: { l: [-0.40, 0.40, 'open'], r: [0.20, u < 0.35 ? 0.68 : 0.54, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S18a' && nar?.visible) {
      nar.userData.patchPoseState({ expr: 'happy', lookX: 0.05, headTilt: 0.08 });
    } else if (sh.id === 'S18b' && tapsi?.visible) {
      const blink = u > 0.32 && u < 0.40;
      tapsi.userData.patchPoseState({ expr: u < 0.65 ? 'shocked' : 'happy', blink, lookX: 0.0 });
    }
  },
};
