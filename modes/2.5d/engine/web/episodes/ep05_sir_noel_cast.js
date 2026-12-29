/**
 * Earl Studio (2.5D Mode) — EP05 "Ang Kritiko ng Alas-Siyete" Cast & Acting (H1_p1p4_bold)
 *
 * 3 Principal Characters + 4 Morning Line Customers:
 *   - `narrator`:    Young Pinoy barista/coffee shop owner (cream tee + espresso barista apron)
 *   - `sir_noel`:    40s Pinoy office worker (neat collared polo, gray temples, messenger bag)
 *   - `tapsi_owner`: Nervous young tapsilogan owner (white tee + red-trim apron)
 *   - `cust_1..4`:   Happy morning coffee line regulars for Shot 11 boom callback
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
      outfit: 'pambahay_tee',
      topHex: '#4a3228',
      pantsHex: '#4b5563',
      accentHex: '#e8dcc8',
      footwear: 'sneakers',
    }),
    sir_noel: getCharacterPreset('dad_office', {
      height: 2.66,
      skinHex: '#be8359',
      skinShade: '#96603b',
      hairHex: '#35302d',
      hairStyle: 'barbers_part',
      outfit: 'casual_polo',
      topHex: '#3b698a',
      pantsHex: '#333b48',
      accentHex: '#cfdbe6',
      footwear: 'loafers',
    }),
    tapsi_owner: getCharacterPreset('kuya_teen', {
      height: 2.50,
      skinHex: '#d2976d',
      skinShade: '#aa7049',
      hairHex: '#1a1412',
      hairStyle: 'teen_fade',
      outfit: 'pambahay_tee',
      topHex: '#c73a2b',
      pantsHex: '#3a4250',
      accentHex: '#f4d35e',
      footwear: 'sneakers',
    }),
    cust_1: getCharacterPreset('ate_student', {
      height: 2.44,
      skinHex: '#d1986e',
      skinShade: '#aa7049',
      hairHex: '#1d1512',
      hairStyle: 'ponytail',
      topHex: '#d97a54',
      pantsHex: '#3c485e',
    }),
    cust_2: getCharacterPreset('dad_office', {
      height: 2.60,
      skinHex: '#c2875c',
      skinShade: '#9a623c',
      hairHex: '#1e1815',
      hairStyle: 'barbers_part',
      outfit: 'casual_polo',
      topHex: '#4d7c6f',
      pantsHex: '#343b46',
    }),
    cust_3: getCharacterPreset('ate_student', {
      height: 2.42,
      skinHex: '#d49d74',
      skinShade: '#ac744c',
      hairHex: '#211814',
      hairStyle: 'bob_cut',
      topHex: '#e0a94c',
      pantsHex: '#3d4758',
    }),
    cust_4: getCharacterPreset('kuya_teen', {
      height: 2.54,
      skinHex: '#be8257',
      skinShade: '#965e38',
      hairHex: '#1c1512',
      hairStyle: 'teen_fade',
      topHex: '#5a6f94',
      pantsHex: '#333b48',
    }),
  };
}

export const EP05_ACTING = {
  getActorPoseOverride(actorId, cfg, frameCtx) {
    const shId = frameCtx?.sh?.id;
    const u = clamp01(frameCtx?.rawU);
    if (shId === 'S01' && actorId === 'sir_noel') return u < 0.34 ? 'hold_prop' : 'disgust_sip';
    if (shId === 'S04' && actorId === 'sir_noel') return u > 0.74 ? 'walk' : 'hold_prop';
    if (shId === 'S07' && actorId === 'narrator') return u < 0.28 ? 'reach_up' : 'lean';
    if (shId === 'S08d' && actorId === 'narrator') return 'tremble_fear';
    if (shId === 'S10' && actorId === 'narrator') return 'hold_prop';
    if (shId === 'S15' && actorId === 'sir_noel') return u < 0.56 ? 'wave' : 'walk';
    if (shId === 'S16' && actorId === 'tapsi_owner') return 'hold_prop';
    if (shId === 'S17b' && actorId === 'narrator') return 'hold_prop';
    return null;
  },

  applyFrameActing(frameCtx) {
    const { sh, rawU, t, actors } = frameCtx;
    const u = clamp01(rawU);
    const noel = actors.sir_noel;
    const nar = actors.narrator;
    const tapsi = actors.tapsi_owner;

    if (sh.id === 'S01') {
      if (noel?.visible) {
        const scowl = u >= 0.34;
        noel.userData.patchPoseState({
          expr: scowl ? 'disgust' : 'neutral',
          lookX: 0.25,
          lookY: scowl ? -0.10 : -0.22,
          armReachTarget: {
            l: [-0.45, 0.35, 'open'],
            r: [0.22, scowl ? 0.52 : 0.72, 'grip'],
            inFront: true,
          },
        });
      }
      if (nar?.visible) {
        const blinkWindow = (u > 0.55 && u < 0.61) || (u > 0.76 && u < 0.82);
        nar.userData.patchPoseState({
          expr: 'worried',
          blink: blinkWindow,
          lookX: -0.35,
          headTilt: Math.sin(u * Math.PI) * 0.14,
        });
      }
    } else if (sh.id === 'S02' && nar?.visible) {
      nar.userData.patchPoseState({
        expr: 'sad',
        lookX: 0.15,
        lookY: -0.28,
        armReachTarget: {
          l: [-0.30, 0.54, 'open'],
          r: [0.16, 0.70, 'open'],
          inFront: true,
        },
      });
    } else if (sh.id === 'S03b') {
      if (noel?.visible) {
        noel.userData.patchPoseState({
          expr: 'neutral',
          lookX: -0.25,
          walkPhase: u * 16.0,
        });
      }
      if (nar?.visible) {
        nar.userData.patchPoseState({ expr: 'neutral', lookX: 0.25 });
      }
    } else if (sh.id === 'S04') {
      if (noel?.visible) {
        const scowl = u >= 0.28;
        const leaving = u >= 0.74;
        if (leaving) {
          const leaveU = smoothstep(0.74, 1.0, u);
          noel.position.x = -0.30 + leaveU * 1.45;
          noel.userData.patchPoseState({
            flipX: false,
            expr: 'angry',
            pose: 'walk',
            walkPhase: leaveU * 12.0,
          });
        } else {
          noel.userData.patchPoseState({
            expr: scowl ? 'angry' : 'neutral',
            lookX: 0.35,
            armReachTarget: {
              l: [-0.42, 0.32, 'open'],
              r: [0.24, scowl ? 0.50 : 0.72, 'grip'],
              inFront: true,
            },
          });
        }
      }
      if (nar?.visible) {
        nar.userData.patchPoseState({
          expr: u < 0.28 ? 'happy' : 'worried',
          lookX: -0.42,
        });
      }
    } else if (sh.id === 'S05a') {
      if (noel?.visible) {
        const shake = Math.sin(t * 14) * 0.06;
        noel.userData.patchPoseState({
          expr: 'disgust',
          lookX: 0.32,
          armReachTarget: {
            l: [-0.42, 0.34, 'open'],
            r: [0.28 + shake, 0.60, 'grip'],
            inFront: true,
          },
        });
      }
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'worried', lookX: -0.38 });
    } else if (sh.id === 'S05b') {
      if (noel?.visible) {
        noel.userData.patchPoseState({
          expr: 'angry',
          lookX: 0.38,
          armReachTarget: {
            l: [-0.40, 0.35, 'open'],
            r: [0.58, 0.56, 'point'],
            inFront: true,
          },
        });
      }
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'angry', lookX: -0.40 });
    } else if ((sh.id === 'S06a' || sh.id === 'S06b') && nar?.visible) {
      nar.userData.patchPoseState({
        expr: sh.id === 'S06a' ? 'worried' : 'neutral',
        lookX: 0.55,
      });
    } else if (sh.id === 'S07' && nar?.visible) {
      const slapped = u >= 0.26;
      nar.userData.patchPoseState({
        expr: 'angry',
        blink: false,
        lookX: 0.0,
        armReachTarget: {
          l: [-0.52, 0.42, 'fist'],
          r: [0.42, slapped ? 0.40 : 0.88, slapped ? 'open' : 'grip'],
          inFront: true,
        },
      });
    } else if (sh.id === 'S08a' && nar?.visible) {
      nar.userData.patchPoseState({
        expr: 'worried',
        blink: false,
        lookY: -0.32,
      });
    } else if (sh.id === 'S08d' && nar?.visible) {
      // Fast caffeine jitter (amplitude kept small so foot-sliding guard stays happy!)
      nar.rotation.z = Math.sin(t * 44) * 0.035;
      nar.userData.patchPoseState({
        expr: 'shocked',
        sweat: true,
        blink: false,
      });
    } else if (sh.id === 'S09') {
      if (noel?.visible) {
        const sipDone = u >= 0.38;
        const critique = u >= 0.72;
        noel.userData.patchPoseState({
          expr: critique ? 'worried' : 'neutral',
          lookX: 0.36,
          headTilt: sipDone && !critique ? 0.10 : 0.0,
          armReachTarget: {
            l: [-0.42, 0.34, 'open'],
            r: [0.24, sipDone ? 0.52 : 0.72, 'grip'],
            inFront: true,
          },
        });
      }
      if (nar?.visible) {
        nar.userData.patchPoseState({
          expr: u < 0.72 ? 'worried' : 'sad',
          sweat: u < 0.55,
          lookX: -0.40,
        });
      }
    } else if (sh.id === 'S10') {
      if (noel?.visible) {
        noel.userData.patchPoseState({
          expr: 'worried',
          lookX: 0.45,
          armReachTarget: {
            l: [-0.40, 0.36, 'open'],
            r: [0.58, 0.58 + Math.sin(t * 5) * 0.06, 'point'],
            inFront: true,
          },
        });
      }
      if (nar?.visible) {
        nar.userData.patchPoseState({
          expr: 'angry',
          sweat: true,
          lookX: -0.35,
          armReachTarget: {
            l: [-0.45, 0.55 + Math.sin(t * 8) * 0.08, 'grip'],
            r: [0.42, 0.62 - Math.sin(t * 8) * 0.08, 'grip'],
            inFront: true,
          },
        });
      }
    } else if (sh.id === 'S11') {
      if (nar?.visible) {
        nar.userData.patchPoseState({ expr: 'happy', lookX: 0.0 });
      }
      for (const cid of ['cust_1', 'cust_2', 'cust_3', 'cust_4']) {
        if (actors[cid]?.visible) {
          actors[cid].userData.patchPoseState({ expr: 'happy', lookX: 0.18 });
        }
      }
    } else if (sh.id === 'S12a') {
      if (noel?.visible) {
        const smiled = u >= 0.55;
        noel.userData.patchPoseState({
          expr: smiled ? 'happy' : 'neutral',
          lookX: 0.30,
          headTilt: smiled ? 0.08 : 0.0,
          armReachTarget: {
            l: [-0.42, 0.34, 'open'],
            r: [0.24, smiled ? 0.52 : 0.72, 'grip'],
            inFront: true,
          },
        });
      }
      if (nar?.visible) {
        nar.userData.patchPoseState({ expr: u >= 0.55 ? 'happy' : 'worried', lookX: -0.35 });
      }
    } else if (sh.id === 'S13a') {
      if (noel?.visible) noel.userData.patchPoseState({ expr: 'happy', lookX: -0.40 });
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'worried', lookX: 0.35 });
    } else if (sh.id === 'S13b') {
      if (nar?.visible) {
        nar.userData.patchPoseState({
          expr: 'shocked',
          lookX: 0.42,
          armReachTarget: {
            l: [-0.40, 0.46, 'open'],
            r: [0.58, 0.64, 'open'],
            inFront: true,
          },
        });
      }
      if (noel?.visible) noel.userData.patchPoseState({ expr: 'neutral', lookX: -0.45 });
    } else if (sh.id === 'S14' && noel?.visible) {
      noel.userData.patchPoseState({
        expr: u < 0.25 ? 'happy' : (u < 0.80 ? 'sad' : 'happy'),
        lookX: 0.05,
        blink: false,
      });
    } else if (sh.id === 'S15') {
      if (noel?.visible) {
        const toastPhase = u < 0.56;
        // Stay planted during toast, then walk out cleanly!
        const walkU = toastPhase ? 0 : smoothstep(0.56, 1.0, u);
        noel.position.set(0.22 + walkU * 0.43, 0.0, 0.10 + walkU * (-1.70));
        noel.userData.patchPoseState({
          expr: 'happy',
          walkPhase: toastPhase ? 0 : walkU * 10.0,
          armReachTarget: toastPhase ? {
            l: [-0.42, 0.34, 'open'],
            r: [0.46, 0.82, 'grip'],
            inFront: true,
          } : null,
        });
      }
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'happy', lookX: 0.32 });
    } else if (sh.id === 'S16' && tapsi?.visible) {
      const wipe = Math.sin(t * 7.5) * 0.24;
      tapsi.userData.patchPoseState({
        expr: 'worried',
        sweat: true,
        lookY: -0.20,
        armReachTarget: {
          l: [-0.40, 0.42, 'open'],
          r: [0.22 + wipe, 0.46, 'grip'],
          inFront: true,
        },
      });
    } else if (sh.id === 'S17b') {
      if (nar?.visible) {
        nar.userData.patchPoseState({
          expr: u < 0.35 ? 'neutral' : 'disgust',
          lookY: -0.18,
          armReachTarget: {
            l: [-0.40, 0.40, 'open'],
            r: [0.20, u < 0.35 ? 0.68 : 0.54, 'grip'],
            inFront: true,
          },
        });
      }
      if (tapsi?.visible) tapsi.userData.patchPoseState({ expr: 'worried', lookY: -0.05 });
    } else if (sh.id === 'S18a') {
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'happy', lookX: 0.05, headTilt: 0.08 });
      if (tapsi?.visible) tapsi.userData.patchPoseState({ expr: 'worried' });
    } else if (sh.id === 'S18b' && tapsi?.visible) {
      const blink = u > 0.32 && u < 0.40;
      tapsi.userData.patchPoseState({
        expr: u < 0.65 ? 'shocked' : 'happy',
        blink,
        lookX: 0.0,
      });
    }
  },
};
