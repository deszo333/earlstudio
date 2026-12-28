/**
 * Earl Studio (2.5D Mode) — EP04 "RETURN TO SENDER" Part 1 ("Ang Mabigat na Kahon") Canonical Cast & Acting Rig
 *
 * Strictly locked to H1_p1p4_bold via `character_presets.js` + `PH_HAIR_CATALOG` gender validation.
 * Exports:
 *   - EP04_CAST
 *   - buildEP04CastSpecs(overrides?)
 *   - EP04_ACTING (per-cut choreography, weight/carry physics, kick+slip, pry, cutter slice, Cut 15 reverse-POV stumble)
 */
import {
  getCharacterPreset,
  PH_HAIR_CATALOG,
  validateHairGender,
} from '../../../assets/characters/character_presets.js';
import { evalKickArc } from '../core/spatial_guard_25d.js';

const clamp01 = (v) => Math.max(0, Math.min(1, Number(v) || 0));
const smoothstep = (e0, e1, x) => {
  const u = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
  return u * u * (3 - 2 * u);
};

export const EP04_CAST = {
  // Protagonist / Narrator: Filipino adult male in casual pambahay tee + medium-contrast slate pants
  // (slate #64748b keeps legs crisp and readable against dark garage concrete with zero crushed-black merge)
  narrator: getCharacterPreset('kuya_teen', {
    skinHex: '#cc8f63',
    skinShade: '#a46a42',
    hairHex: '#181312',
    hairStyle: 'teen_fade',
    outfit: 'pambahay_tee',
    topHex: '#9a5b44',
    pantsHex: '#64748b',
    accentHex: '#e2dcd0',
    footwear: 'sneakers',
    height: 2.84,
  }),

  // Neighbor Kuya Dan: Friendly adult Filipino male in collared short-sleeve casual_polo (NO office lanyard!)
  kuya_dan: getCharacterPreset('dad_office', {
    skinHex: '#d49a70',
    skinShade: '#aa7049',
    hairHex: '#241814',
    hairStyle: 'barbers_part',
    outfit: 'casual_polo',
    topHex: '#3b7a78',
    pantsHex: '#4b5563',
    accentHex: '#f4ead5',
    footwear: 'sneakers',
    height: 2.86,
  }),
};

// Runtime self-check at module load so any gender/hair or style drift fails immediately
for (const [actorId, cfg] of Object.entries(EP04_CAST)) {
  const mismatch = validateHairGender(cfg.hairStyle, cfg.gender);
  if (mismatch) {
    throw new Error(
      `[EP04_CAST] "${actorId}" failed validateHairGender: ${mismatch.hairStyle} (${mismatch.expectedGender}) vs ${mismatch.actualGender}`,
    );
  }
  if (!PH_HAIR_CATALOG[cfg.hairStyle]) {
    throw new Error(`[EP04_CAST] "${actorId}" uses unknown hairStyle "${cfg.hairStyle}"`);
  }
}

export function buildEP04CastSpecs(overrides = {}) {
  return {
    narrator: { ...EP04_CAST.narrator, ...(overrides.narrator || {}) },
    kuya_dan: { ...EP04_CAST.kuya_dan, ...(overrides.kuya_dan || {}) },
  };
}

/**
 * Deterministic per-cut acting, weight & physics curves for EP04 Part 1 (Cuts 01..15).
 * Every helper is a pure function of normalized shot progress `rawU` / `t` (parallel-worker safe).
 */
export const EP04_ACTING = {
  /**
   * Cut 01: Kuya Dan (casual_polo, travel duffel + spare key) cheerfully greeting (C01a)
   * then handing over spare key to Narrator (C01b — zero wave re-trigger in S01b!).
   */
  evalCut01Handoff(rawU = 0, subCut = null) {
    const u = clamp01(rawU);
    if (subCut === 'a') {
      return {
        kuya_dan: {
          pose: u < 0.72 ? 'wave' : 'hand_off',
          expr: 'happy',
          handL: 'grip',
          handR: u < 0.72 ? 'wave' : 'open',
          lookX: 0.38,
        },
        narrator: {
          pose: 'idle',
          expr: 'happy',
          handL: 'relaxed',
          handR: u < 0.55 ? 'open' : 'wave',
          lookX: 0.35,
        },
      };
    }
    if (subCut === 'b') {
      return {
        kuya_dan: {
          pose: 'hand_off',
          expr: 'happy',
          handL: 'grip',
          handR: 'grip',
          lookX: 0.38,
        },
        narrator: {
          pose: 'hand_off',
          expr: 'happy',
          handL: 'relaxed',
          handR: u < 0.62 ? 'open' : 'grip',
          lookX: 0.35,
        },
      };
    }
    return {
      kuya_dan: {
        pose: u < 0.25 ? 'wave' : 'hand_off',
        expr: 'happy',
        handL: 'grip',
        handR: u < 0.25 ? 'wave' : 'grip',
        lookX: 0.38,
      },
      narrator: {
        pose: u < 0.35 ? 'idle' : 'hand_off',
        expr: 'happy',
        handL: 'relaxed',
        handR: u < 0.72 ? 'open' : 'grip',
        lookX: 0.35,
      },
    };
  },

  /**
   * Cuts 05–06: Heavy-load strained walk_carry across street + Cut 06 sweat beads, open eyes & white-knuckle grip.
   */
  evalHeavyCarryWalk(rawU = 0, dur = 3.5, opts = {}) {
    const u = clamp01(rawU);
    const isCloseUp = Boolean(opts.closeUp);
    const cycles = Math.max(1.5, dur / 0.85);
    const walkPhase = u * cycles * Math.PI * 2;
    const heave = Math.sin(walkPhase);
    return {
      pose: 'walk_carry',
      expr: isCloseUp ? 'angry' : 'worried',
      sweat: isCloseUp || u > 0.45,
      knuckleTension: true,
      blink: isCloseUp ? false : undefined,
      lookX: isCloseUp ? 0.08 : undefined,
      lookY: isCloseUp ? -0.04 : undefined,
      walkPhase,
      boxOffsetY: -0.025 + heave * 0.014,
      boxTiltZ: Math.cos(walkPhase) * 0.032,
      strideMeters: 0.58,
    };
  },

  /**
   * Cut 08: Dynamic rear-3/4 sneaker kick against stuck garage door while holding heavy box as it slips!
   * Peaks kick strike cleanly across rawU=0.35..0.55 and drives sharp downward box tilt (~37-49 deg by rawU=0.50).
   */
  evalDoorKickAndSlip(rawU = 0, opts = {}) {
    const u = clamp01(rawU);
    const impactU = opts.impactU ?? 0.44;
    let kickPhase;
    if (u < 0.18) {
      kickPhase = smoothstep(0.0, 0.18, u) * 0.40; // chamber knee
    } else if (u < impactU) {
      kickPhase = 0.40 + smoothstep(0.18, impactU, u) * 0.60; // snap kick strike into door
    } else if (u < 0.56) {
      kickPhase = 1.0 - smoothstep(impactU, 0.56, u) * 0.18; // hold strike contact through rawU=0.55
    } else {
      kickPhase = 0.82 - smoothstep(0.56, 0.96, u) * 0.56; // recoil / lose balance
    }

    const slipStartU = opts.slipStartU ?? 0.24;
    const slipT = Math.max(0, (u - slipStartU) * (opts.dur ?? 3.2) * 0.65);
    const arc = slipT > 0
      ? evalKickArc([0, 0.46, 0], [0.22, -0.15, 0.18], slipT, {
          gravity: 9.81,
          floorY: 0,
          radius: 0.06,
          restitution: 0.08,
          spinRate: [0.4, 0.1, -1.2],
        })
      : { pos: [0, 0.46, 0], rot: [0, 0, 0] };

    const slipU = smoothstep(slipStartU, 0.62, u);
    return {
      pose: 'kick',
      backView: true,
      expr: u < impactU ? 'angry' : 'shocked',
      sweat: true,
      knuckleTension: true,
      blink: false,
      kickPhase,
      impactPeak: Math.exp(-Math.pow((u - impactU) / 0.07, 2)),
      slipU,
      slipAmt: slipU,
      boxDropOffsetY: Math.max(-0.40, arc.pos[1] - 0.46),
      boxSlipTiltRad: slipU * 0.86,
    };
  },

  /**
   * Cut 09: Narrator freezing mid-flinch in background as box slams onto concrete & cracks inside.
   */
  evalCut09ImpactFlinch(rawU = 0, impactU = 0.18) {
    const u = clamp01(rawU);
    const flinched = u >= impactU;
    return {
      pose: flinched ? 'gasp_recoil' : 'hold_two_hands',
      poseFrom: 'hold_two_hands',
      poseBlend: flinched ? smoothstep(impactU, impactU + 0.14, u) : 0,
      expr: flinched ? 'shocked' : 'worried',
      sweat: true,
      blink: false,
      lookY: -0.58,
    };
  },

  /**
   * Cut 10: Awkward wince, scratching the back of the head while shrugging off the faint crack.
   */
  evalCut10Wince(rawU = 0) {
    const u = clamp01(rawU);
    return {
      pose: u < 0.72 ? 'scratch_head' : 'shrug',
      poseFrom: 'scratch_head',
      poseBlend: u < 0.72 ? 1 : smoothstep(0.72, 0.90, u),
      expr: 'worried',
      lookX: u < 0.45 ? -0.30 : 0.25,
      lookY: u < 0.45 ? -0.32 : -0.08,
    };
  },

  /**
   * Cut 11: Straining rear-view two-hand pry (`reach_up`) gripping the rising rusty garage door lip (`doorBottomY`).
   */
  evalRollUpPry(rawU = 0, t = 0) {
    const u = clamp01(rawU);
    // Strained sticky lift: initial tug catch at u~0.18, then heavy upward haul to u=0.94
    const doorLiftU = u < 0.18
      ? smoothstep(0, 0.18, u) * 0.10
      : 0.10 + smoothstep(0.18, 0.94, u) * 0.90;
    const openAmount = 0.06 + (0.85 - 0.06) * doorLiftU;
    const doorBottomY = 0.062 + openAmount * 2.38;
    const pryTremor = Math.sin(t * 22) * 0.012 * (1 - u * 0.4);
    return {
      pose: 'reach_up',
      backView: true,
      expr: 'angry',
      sweat: true,
      knuckleTension: true,
      blink: false,
      lookY: doorBottomY < 1.35 ? -0.35 : 0.72,
      doorLiftU,
      doorBottomY,
      pryDeltaY: pryTremor,
    };
  },

  /**
   * Cut 12: Natural placement & exit walk (replaces T-pose walk_sneak & prevents mid-blink closed eyes).
   */
  evalCut12PlaceBox(rawU = 0, dur = 4.65) {
    const u = clamp01(rawU);
    const placing = u < 0.34;
    return {
      pose: placing ? 'pickup' : 'walk',
      poseFrom: 'pickup',
      poseBlend: placing ? 1 : smoothstep(0.34, 0.52, u),
      expr: 'neutral',
      blink: false,
      lookX: placing ? 0.45 : -0.18,
      lookY: placing ? -0.36 : 0,
      walkPhase: placing ? 0 : (u - 0.34) * (dur / 0.78) * Math.PI * 2,
    };
  },

  /**
   * Cut 13: Foul smell beat — narrator in hallway pulling collar over nose/mouth in disgust, gazing toward cracked garage door.
   */
  evalCut13SmellDisgust(rawU = 0) {
    const u = clamp01(rawU);
    return {
      pose: 'cover_nose',
      expr: 'disgust',
      blink: false,
      lookX: 0.62 + u * 0.10,
      lookY: -0.05,
      turn34: 0.45,
    };
  },

  /**
   * Cut 14: Utility cutter slicing down center packing tape on top of box under swinging garage bulb.
   */
  evalCutterSlice(rawU = 0) {
    const u = clamp01(rawU);
    const sliceU = smoothstep(0.14, 0.88, u);
    return {
      pose: 'hold_prop',
      handR: 'grip',
      expr: 'worried',
      blink: false,
      lookX: 0.35,
      lookY: -0.68,
      sliceU,
      armReachTarget: {
        l: [-0.72, 0.56, 'open'],
        r: [0.64, 0.58 + 0.08 * sliceU, 'grip'],
        inFront: true,
      },
      cutterHandOffset: [0, -0.04 * sliceU, 0.08],
      cutterRotOffset: [-0.35, 0.15, -0.42],
    };
  },

  /**
   * Cut 15a: Leaning/prying open the two wide cardboard flaps from inside-box reverse POV.
   */
  evalCut15OpenFlaps(rawU = 0) {
    const u = clamp01(rawU);
    return {
      pose: 'lean',
      expr: u < 0.68 ? 'scared' : 'shocked',
      handL: 'open',
      handR: 'open',
      blink: false,
      lookY: -0.78,
      paleAmt: 0.15 + 0.25 * u,
      armReachTarget: {
        l: [-0.82, 0.44, 'open'],
        r: [0.82, 0.44, 'open'],
        inFront: true,
      },
    };
  },

  /**
   * Cut 15b: Reverse POV looking UP from inside the box — narrator gasps, drains pale, and stumbles back
   * into the dark garage while keeping cutout yaw safely facing camera (<= 14 deg, zero edge-on slice!).
   */
  evalStumbleBack(rawU = 0, startPos = [0, 0, -1.65], endPos = [-0.18, 0, -2.55]) {
    const u = clamp01(rawU);
    // Finish recoil displacement before u=0.64 so planted 'tremble_fear' has zero foot sliding
    const recoilU = smoothstep(0.08, 0.60, u);
    const stepWave = Math.sin(recoilU * Math.PI * 3.0);
    const x = startPos[0] + (endPos[0] - startPos[0]) * recoilU + stepWave * 0.04;
    const z = startPos[2] + (endPos[2] - startPos[2]) * recoilU;
    // Keep yaw strictly bounded (|yaw| <= 0.22 rad ~ 12.6 deg) so cutout stays broadside in reverse POV
    const yaw = Math.max(-0.22, Math.min(0.22, Math.sin(recoilU * Math.PI) * -0.14));
    const paleAmt = 0.55 + 0.35 * smoothstep(0.05, 0.48, u);
    return {
      pos: [x, startPos[1] ?? 0, z],
      yaw,
      pose: u < 0.64 ? 'gasp_recoil' : 'tremble_fear',
      poseFrom: 'gasp_recoil',
      poseBlend: u < 0.64 ? 1 : smoothstep(0.64, 0.80, u),
      expr: 'shocked',
      paleAmt,
      blink: false,
      lookY: -0.76,
    };
  },

  /**
   * Direct lookup table for M4-Scene `episode.json` shots (`cutId`: 'C01a'..'C15' or 'S01a'..'S15b').
   */
  getCutActingSpec(cutId, rawU = 0.5, dur = 3.5, t = 0) {
    const id = String(cutId || '').toUpperCase();
    if (id === 'C01A' || id === 'S01A') return EP04_ACTING.evalCut01Handoff(rawU, 'a');
    if (id === 'C01B' || id === 'S01B') return EP04_ACTING.evalCut01Handoff(rawU, 'b');
    if (id.startsWith('C01') || id.startsWith('S01')) return EP04_ACTING.evalCut01Handoff(rawU);
    if (id.startsWith('C05') || id.startsWith('S05')) return { narrator: EP04_ACTING.evalHeavyCarryWalk(rawU, dur, { closeUp: false }) };
    if (id.startsWith('C06') || id.startsWith('S06')) return { narrator: EP04_ACTING.evalHeavyCarryWalk(rawU, dur, { closeUp: true }) };
    if (id.startsWith('C07') || id.startsWith('S07')) {
      return {
        narrator: {
          pose: 'hold_two_hands',
          backView: true,
          expr: 'worried',
          sweat: true,
          knuckleTension: true,
          blink: false,
          lookX: 0.14,
        },
      };
    }
    if (id.startsWith('C08') || id.startsWith('S08')) return { narrator: EP04_ACTING.evalDoorKickAndSlip(rawU, { dur }) };
    if (id.startsWith('C09') || id.startsWith('S09')) return { narrator: EP04_ACTING.evalCut09ImpactFlinch(rawU) };
    if (id.startsWith('C10') || id.startsWith('S10')) return { narrator: EP04_ACTING.evalCut10Wince(rawU) };
    if (id.startsWith('C11') || id.startsWith('S11')) return { narrator: EP04_ACTING.evalRollUpPry(rawU, t) };
    if (id.startsWith('C12') || id.startsWith('S12')) return { narrator: EP04_ACTING.evalCut12PlaceBox(rawU, dur) };
    if (id.startsWith('C13') || id.startsWith('S13')) return { narrator: EP04_ACTING.evalCut13SmellDisgust(rawU) };
    if (id.startsWith('C14') || id.startsWith('S14')) return { narrator: EP04_ACTING.evalCutterSlice(rawU) };
    if (id === 'C15A' || id === 'S15A') return { narrator: EP04_ACTING.evalCut15OpenFlaps(rawU) };
    if (id.startsWith('C15') || id.startsWith('S15')) return { narrator: EP04_ACTING.evalStumbleBack(rawU) };
    return {};
  },

  /**
   * `createEpisodeRuntime25D({ getActorPoseOverride })` adapter for per-cut dynamic pose switching.
   */
  getActorPoseOverride(actorId, cfg, frameCtx) {
    const shId = frameCtx?.sh?.id;
    let effectiveCut = cfg.actingCut;
    if (effectiveCut === 'C01' && (shId === 'S01a' || shId === 'S01b')) {
      effectiveCut = shId;
    } else if (!effectiveCut && (shId === 'S12' || shId === 'S15a')) {
      effectiveCut = shId;
    }
    if (effectiveCut) {
      const spec = EP04_ACTING.getCutActingSpec(effectiveCut, frameCtx.rawU, frameCtx.dur, frameCtx.t);
      if (spec?.[actorId]?.pose) return spec[actorId].pose;
    }
    return null;
  },

  /**
   * `createEpisodeRuntime25D({ onFrameAfterActors })` adapter: applies extra canvas traits
   * (`sweat`, `knuckleTension`, `kickPhase`, `paleAmt`, `poseFrom`, `poseBlend`, `backView`, `blink`, `doorBottomY`, `armReachTarget`, `turn34`)
   * via `patchPoseState()` before hand-attached props lock onto updated hand anchors!
   */
  applyFrameActing(frameCtx) {
    const { sh, rawU, dur, t, actors } = frameCtx;
    for (const [aId, cfg] of Object.entries(sh.actors || {})) {
      const actor = actors[aId];
      if (!actor || !actor.visible) continue;
      const patch = {};
      let effectiveCut = cfg.actingCut;
      if (effectiveCut === 'C01' && (sh.id === 'S01a' || sh.id === 'S01b')) {
        effectiveCut = sh.id;
      } else if (!effectiveCut && (sh.id === 'S12' || sh.id === 'S15a')) {
        effectiveCut = sh.id;
      }
      if (effectiveCut) {
        const spec = EP04_ACTING.getCutActingSpec(effectiveCut, rawU, dur, t)?.[aId];
        if (spec) {
          for (const k of [
            'sweat', 'knuckleTension', 'kickPhase', 'paleAmt', 'poseFrom', 'poseBlend',
            'handL', 'handR', 'lookX', 'lookY', 'expr', 'walkPhase',
            'backView', 'blink', 'doorBottomY', 'armReachTarget', 'turn34',
          ]) {
            if (spec[k] !== undefined) patch[k] = spec[k];
          }
        }
      }
      for (const k of ['sweat', 'knuckleTension', 'kickPhase', 'paleAmt', 'poseFrom', 'poseBlend', 'backView', 'blink']) {
        if (cfg[k] !== undefined) patch[k] = cfg[k];
      }
      if (Object.keys(patch).length > 0 && typeof actor.userData?.patchPoseState === 'function') {
        actor.userData.patchPoseState(patch);
      }
    }
  },
};
