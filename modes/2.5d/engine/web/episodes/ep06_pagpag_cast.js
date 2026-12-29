/**
 * Earl Studio (EP06: 'Yung Hindi Nag-Pagpag — Cast & Deterministic Acting Module)
 * Locked H1_p1p4_bold 2.5D characters (1.70m standing height):
 *   - narrator: Early-20s Filipino male (Wardrobe A: WET_EXT damp navy zip jacket -> Wardrobe B: HOME_SLEEP gray home tee)
 *   - cousin:   Early-20s Filipino male (Lot A only: dark olive collared polo)
 *
 * Strict Word-Aligned Lip-Sync Gate (lip_sync_gate):
 *   - NARRATOR_VO & GHOST_WHISPER: ALL mouths mathematically locked SHUT (talking: false).
 *   - COUSIN_DIALOGUE (S02 16.82-21.08s, S03 35.52-39.00s): cousin mouth ONLY, explicit open vowel cycling.
 *   - NARRATOR_DIALOGUE (S02 23.20-28.92s): narrator mouth ONLY, explicit open vowel cycling.
 */

import { getCharacterPreset } from '../../../assets/characters/character_presets.js';

const OPEN_VOWELS = ['A', 'O', 'E', 'L', 'U'];
function activeOpenPhoneme(t, offset = 0) {
  return OPEN_VOWELS[Math.floor((Number(t) || 0) * 7.5 + offset) % OPEN_VOWELS.length];
}

export const EP06_WARDROBES = {
  WET_EXT: { topHex: '#223654', pantsHex: '#1b2230' },
  HOME_SLEEP: { topHex: '#848c98', pantsHex: '#262c38' },
};

export function buildEP06CastSpecs() {
  return {
    narrator: getCharacterPreset('kuya_teen', {
      name: 'Narrator',
      height: 1.72,
      skinHex: '#cc9065',
      skinShade: '#a36942',
      hairHex: '#181412',
      hairStyle: 'teen_fade',
      outfit: 'hoodie',
      topHex: EP06_WARDROBES.WET_EXT.topHex,
      accentHex: '#334c70',
      pantsHex: EP06_WARDROBES.WET_EXT.pantsHex,
      footwear: 'sneakers',
      earrings: false,
    }),
    cousin: getCharacterPreset('kuya_teen', {
      name: 'Pinsan',
      height: 1.74,
      skinHex: '#be8258',
      skinShade: '#965e39',
      hairHex: '#1c1816',
      hairStyle: 'barbers_part',
      outfit: 'office_polo',
      topHex: '#43563b',
      accentHex: '#637a58',
      pantsHex: '#252a32',
      footwear: 'loafers',
      earrings: false,
    }),
  };
}

export const EP06_ACTING = {
  getActorPoseOverride(frameCtx, actorId) {
    const shId = String(frameCtx?.sh?.id || '').slice(0, 3);
    const t = Number(frameCtx?.t || 0);
    if (shId === 'S02' && actorId === 'cousin') {
      return t < 13.75 ? 'WALK_3Q' : 'IDLE_COUNTER';
    }
    if (shId === 'S04' && actorId === 'narrator') {
      return t < 46.20 ? 'WALK_3Q' : 'IDLE_COUNTER';
    }
    if (shId === 'S05' && actorId === 'narrator') {
      if (t >= 67.20 && t <= 75.80) return 'WALK_3Q';
      return 'IDLE_COUNTER';
    }
    return null;
  },

  applyFrameActing(frameCtx) {
    const { sh, t, actors } = frameCtx;
    const sKey = String(sh?.id || '').slice(0, 3);
    const nar = actors.narrator;
    const cou = actors.cousin;

    // Default baseline: mouths STRICTLY LOCKED SHUT (lip_sync_gate!)
    // D3 FIX: Narrator removes damp navy jacket BEFORE picking it up to carry to hallway (t >= 64.50s) — ZERO double-jacket paradox & ZERO mid-frame shirt pop in S05e!
    const isHomeSleep = t >= 64.50;
    const narWardrobe = isHomeSleep ? EP06_WARDROBES.HOME_SLEEP : EP06_WARDROBES.WET_EXT;
    if (nar?.visible) {
      nar.userData.patchPoseState({
        topHex: narWardrobe.topHex,
        pantsHex: narWardrobe.pantsHex,
        talking: false,
        lockMouthClosed: true,
        phoneme: null,
        sipping: false,
        swallowU: 0,
        sweat: false,
        blink: false,
        handTremor: 0,
        headTilt: 0,
        lookX: 0,
        lookY: 0,
      });
    }
    if (cou?.visible) {
      cou.userData.patchPoseState({
        talking: false,
        lockMouthClosed: true,
        phoneme: null,
        sipping: false,
        swallowU: 0,
        sweat: false,
        blink: false,
        handTremor: 0,
        headTilt: 0,
        lookX: 0,
        lookY: 0,
      });
    }

    // ---- S01: The Rainy Wake Porch (0.00 - 12.10s) ----
    if (sKey === 'S01' && nar?.visible) {
      const slowBlink = (t > 4.2 && t < 4.45) || (t > 8.6 && t < 8.85);
      nar.userData.patchPoseState({
        expr: 'worried',
        blink: slowBlink,
        lookX: 0.28,
        lookY: -0.14,
        headTilt: -0.05 + Math.sin(t * 1.1) * 0.02,
        armReachTarget: { l: [-0.56, 0.78, 'relaxed'], r: [0.56, 0.78, 'relaxed'], inFront: true },
      });
    }

    // ---- S02: The Pagpag Warning (12.10 - 29.40s) ----
    if (sKey === 'S02') {
      const grabActive = t >= 13.75 && t <= 21.60;
      const cousinTalking =
        (t >= 16.65 && t <= 17.25) ||
        (t >= 17.45 && t <= 19.75) ||
        (t >= 19.90 && t <= 21.20);
      const shakeHead = t >= 21.86 && t <= 22.80;
      const lookShoes = t >= 23.10 && t <= 26.20;
      const narTalking =
        (t >= 23.15 && t <= 24.05) ||
        (t >= 24.35 && t <= 25.70) ||
        (t >= 25.95 && t <= 27.55) ||
        (t >= 27.80 && t <= 29.05);

      if (cou?.visible) {
        cou.userData.patchPoseState({
          expr: cousinTalking ? 'angry' : 'worried',
          talking: cousinTalking,
          lockMouthClosed: !cousinTalking,
          phoneme: cousinTalking ? activeOpenPhoneme(t, 1) : null,
          talkPhase: t * 9.5,
          lookX: -0.72,
          lookY: -0.04,
          headTilt: cousinTalking ? -0.06 : -0.04,
          walkPhase: t < 13.75 ? (t - 12.10) * 6.5 : 0,
          // REAL physical contact: Cousin steps close (x=0.04) and lands left hand directly ON Narrator's right arm/shoulder!
          armReachTarget: grabActive
            ? { l: [-1.08, 0.30, 'grip'], r: [0.52, 0.72, 'relaxed'], inFront: true }
            : { l: [-0.54, 0.74, 'relaxed'], r: [0.54, 0.74, 'relaxed'], inFront: true },
        });
      }
      if (nar?.visible) {
        const shakeAng = shakeHead ? Math.sin((t - 21.86) * 16.0) * 0.14 : 0;
        nar.userData.patchPoseState({
          expr: grabActive ? 'worried' : (lookShoes ? 'worried' : 'sad'),
          talking: narTalking,
          lockMouthClosed: !narTalking,
          phoneme: narTalking ? activeOpenPhoneme(t, 2) : null,
          talkPhase: t * 9.5,
          lookX: lookShoes ? -0.10 : 0.48,
          lookY: lookShoes ? -0.52 : -0.06,
          headTilt: shakeHead ? shakeAng : (lookShoes ? -0.16 : 0.02),
          armReachTarget: lookShoes
            ? { l: [-0.50, 0.72, 'relaxed'], r: [0.42, 0.56, 'open'], inFront: true }
            : { l: [-0.56, 0.76, 'relaxed'], r: [0.54, 0.76, 'relaxed'], inFront: true },
        });
      }
    }

    // ---- S03: The Warning & Tricycle Departure (29.40 - 39.45s) ----
    if (sKey === 'S03' && cou?.visible) {
      const cousinWarnTalking =
        (t >= 35.40 && t <= 36.40) ||
        (t >= 36.65 && t <= 39.15);
      cou.userData.patchPoseState({
        expr: 'angry',
        talking: cousinWarnTalking,
        lockMouthClosed: !cousinWarnTalking,
        phoneme: cousinWarnTalking ? activeOpenPhoneme(t, 0) : null,
        talkPhase: t * 9.0,
        lookX: -0.46,
        lookY: -0.10,
        headTilt: -0.07,
        armReachTarget: cousinWarnTalking
          ? { l: [-0.72, 0.42, 'open'], r: [0.54, 0.76, 'relaxed'], inFront: true }
          : { l: [-0.54, 0.78, 'relaxed'], r: [0.54, 0.78, 'relaxed'], inFront: true },
      });
    }

    // ---- S04: Entering Dark House -> Lamp ON -> Lie Down (39.45 - 49.70s) ----
    if (sKey === 'S04' && nar?.visible) {
      const walking = t < 46.20;
      const reachingLamp = t >= 44.70 && t <= 45.80;
      const lying = t >= 46.80;
      nar.userData.patchPoseState({
        expr: 'sad',
        blink: lying && t >= 47.40,
        lookX: walking ? 0.10 : -0.08,
        lookY: -0.22,
        headTilt: lying ? -0.10 : 0,
        walkPhase: walking ? (t - 39.45) * 6.0 : 0,
        armReachTarget: reachingLamp
          ? { l: [-0.54, 0.74, 'relaxed'], r: [0.76, 0.48, 'open'], inFront: true }
          : { l: [-0.54, 0.76, 'relaxed'], r: [0.54, 0.76, 'relaxed'], inFront: true },
      });
    }

    // ---- S05: Lamp OFF -> Candle/Flower Smell -> Sit Up -> Hallway Laundry Toss -> Return (49.70 - 81.70s) ----
    if (sKey === 'S05' && nar?.visible) {
      const lampClick = t >= 50.10 && t <= 51.10;
      const smelling = t >= 52.00 && t < 66.20;
      const carryingOut = t >= 66.20 && t < 71.40;
      const tossing = t >= 71.40 && t < 72.60;
      const walkingBack = t >= 72.60 && t < 75.80;
      const strongSmell = t >= 76.50;
      // D3 FIX: NEVER smile ('neutral' renders a slight smile!) — strictly 'worried' or 'shocked' throughout S05!
      nar.userData.patchPoseState({
        expr: strongSmell ? 'shocked' : 'worried',
        sweat: strongSmell || tossing,
        blink: t < 51.40,
        lookX: tossing ? -0.52 : (strongSmell ? -0.34 : -0.20),
        lookY: smelling ? 0.08 : -0.08,
        headTilt: strongSmell ? -0.06 : (smelling ? 0.04 : -0.02),
        walkPhase: (carryingOut || walkingBack) ? t * 6.5 : 0,
        armReachTarget: lampClick
          ? { l: [-0.54, 0.72, 'relaxed'], r: [0.74, 0.44, 'open'], inFront: true }
          : (t >= 54.60 && t < 59.80
            ? { l: [-0.46, 0.64, 'relaxed'], r: [0.22, 0.28, 'open'], inFront: true }
            : (tossing
              ? { l: [-0.72, 0.46, 'open'], r: [-0.36, 0.42, 'open'], inFront: true }
              : (carryingOut
                ? { l: [-0.32, 0.50, 'grip'], r: [0.32, 0.50, 'grip'], inFront: true }
                : { l: [-0.52, 0.72, 'relaxed'], r: [0.52, 0.72, 'relaxed'], inFront: true }))),
      });
    }

    // ---- S06: Dragging Slippers Outside Door -> Freeze Stare (81.70 - 107.88s) ----
    if (sKey === 'S06' && nar?.visible) {
      const frozen = t >= 100.40;
      nar.userData.patchPoseState({
        expr: frozen ? 'shocked' : 'worried',
        sweat: t >= 95.80,
        blink: false,
        lookX: -0.62,
        lookY: -0.10,
        headTilt: frozen ? -0.05 : 0.02,
        armReachTarget: { l: [-0.48, 0.66, 'grip'], r: [0.48, 0.66, 'grip'], inFront: true },
      });
    }

    // ---- S07: Group Chat "Delivered" (107.88 - 121.25s) ----
    if (sKey === 'S07' && nar?.visible) {
      const typing = t >= 110.80 && t <= 117.56;
      const waiting = t > 117.56;
      nar.userData.patchPoseState({
        expr: 'worried',
        sweat: waiting,
        blink: false,
        lookX: -0.06,
        lookY: -0.18,
        handTremor: waiting ? 0.16 : 0.0,
        // D4/D11 FIX: Hands cradle glowing smartphone cleanly at upper-chest height (100% clear of face AND 100% clear above subtitles!)
        armReachTarget: {
          l: [-0.14, 0.34 + (typing ? Math.sin(t * 18) * 0.014 : 0), 'grip'],
          r: [0.14, 0.34 + (typing ? Math.cos(t * 18) * 0.014 : 0), 'grip'],
          inFront: true,
        },
      });
    }

    // ---- S08: Breathless Stare at Half-Open Doorway ----
    if (sKey === 'S08' && nar?.visible) {
      nar.userData.patchPoseState({
        expr: 'shocked',
        sweat: true,
        blink: false,
        lookX: -0.56,
        lookY: -0.06,
        armReachTarget: { l: [-0.48, 0.66, 'grip'], r: [0.48, 0.66, 'grip'], inFront: true },
      });
    }

    // ---- S09: Glossy Wet Barefoot Prints (138.08 - 156.80s) ----
    if (sKey === 'S09' && nar?.visible) {
      const terrified = t >= 142.36;
      nar.userData.patchPoseState({
        expr: terrified ? 'shocked' : 'worried',
        sweat: true,
        blink: false,
        lookX: -0.52,
        lookY: -0.34,
        headTilt: terrified ? 0.06 : 0.0,
        handTremor: terrified ? 0.30 : 0.0,
        // D15 FIX: Natural asymmetric pose — left hand braces bed, right hand holds glowing phone forward-down!
        armReachTarget: { l: [-0.52, 0.68, 'open'], r: [0.16, 0.40, 'grip'], inFront: true },
      });
    }

    // ---- S10: Yank Blanket + Sinking Mattress + Cold Breath + Final Whisper (156.80 - 182.50s) ----
    if (sKey === 'S10' && nar?.visible) {
      const yanked = t >= 157.20;
      const trembling = t >= 159.50 && t < 167.50;
      const frozen = t >= 167.50;
      nar.userData.patchPoseState({
        expr: 'shocked',
        sweat: true,
        blink: false,
        talking: false, // STRICTLY LOCKED SHUT on GHOST_WHISPER!
        phoneme: null,
        lookX: t >= 172.00 ? 0.54 : -0.34,
        lookY: 0.04,
        handTremor: trembling ? 0.38 : (frozen ? 0.08 : 0.0),
        armReachTarget: yanked
          ? { l: [-0.36, 0.18, 'grip'], r: [0.36, 0.18, 'grip'], inFront: true }
          : { l: [-0.50, 0.64, 'grip'], r: [0.50, 0.64, 'grip'], inFront: true },
      });
    }
  },
};
