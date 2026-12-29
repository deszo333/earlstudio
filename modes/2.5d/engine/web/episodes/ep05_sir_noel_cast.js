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
        sipping: false,
        swallowU: 0,
        handTremor: 0,
      });
      noel.userData._sipFill = 0;
      noel.userData._isSipping = false;
    }
    if (nar?.visible) {
      nar.userData.patchPoseState({ talking: false, sipping: false, swallowU: 0, handTremor: 0 });
    }
    if (tapsi?.visible) {
      tapsi.userData.patchPoseState({ talking: false, sipping: false, swallowU: 0, handTremor: 0 });
    }

    // Reusable hero coffee-sipping + LUNOK (swallow) choreography helper:
    // Rest: [0.44, 0.54] (mid-chest, clear of face).
    // Sip: [0.02, 0.00] (straw tip goes DEAD-CENTER INSIDE puckered "O" mouth, coffee rises up clear straw!).
    // Lunok: 0.44s swallow beat immediately after sipEnd while lowering cup (puffed cheeks -> throat gulp + head nod).
    const smoothstep = (a, b, x) => {
      const k = clamp01((x - a) / Math.max(0.001, b - a));
      return k * k * (3 - 2 * k);
    };
    const computeSipRig = (now, liftStart, sipStart, sipEnd, swallowDur = 0.46) => {
      const restX = 0.44, restY = 0.54;
      const sipX = 0.02, sipY = 0.00;
      if (now < liftStart) {
        return { x: restX, y: restY, isSipping: false, sipU: 0, fill01: 0, swallowU: 0, afterSwallow: false };
      }
      if (now < sipStart) {
        const k = smoothstep(liftStart, sipStart, now);
        return { x: restX + (sipX - restX) * k, y: restY + (sipY - restY) * k, isSipping: false, sipU: 0, fill01: 0, swallowU: 0, afterSwallow: false };
      }
      if (now <= sipEnd) {
        const sipU = clamp01((now - sipStart) / Math.max(0.001, sipEnd - sipStart));
        const bob = Math.sin(sipU * Math.PI * 3.0) * 0.012;
        // Coffee liquid visibly shoots up the clear straw quickly (first 22% of sip) so it's clearly visible in the first second!
        const fill01 = smoothstep(0.0, 0.22, sipU);
        return { x: sipX, y: sipY + bob, isSipping: true, sipU, fill01, swallowU: 0, afterSwallow: false };
      }
      const swU = clamp01((now - sipEnd) / Math.max(0.001, swallowDur));
      const lowerK = smoothstep(sipEnd, sipEnd + swallowDur, now);
      // Coffee drains back down the clear straw right as he pulls his lips off to swallow
      const fill01 = 1.0 - smoothstep(0.0, 0.25, swU);
      const isSwallowing = now < (sipEnd + swallowDur);
      return {
        x: sipX + (restX - sipX) * lowerK,
        y: sipY + (restY - sipY) * lowerK,
        isSipping: false,
        sipU: 1,
        fill01,
        swallowU: isSwallowing ? swU : 0,
        afterSwallow: !isSwallowing,
      };
    };
    const relaxedLeft = [-0.56, 0.72, 'relaxed'];
    const swallowHeadNod = (swU) => (swU > 0 ? Math.sin(swU * Math.PI * 2.0) * -0.055 : 0);

    if (sh.id === 'S01a' && noel?.visible) {
      // HERO 1-SECOND HOOK (EXTENDED!):
      // 0.00-0.28s: Fast lift already in motion -> 0.28-2.55s: LONG 2.27s STRAW-IN-MOUTH SIP w/ dark coffee rising!
      //   - 0.28-1.05s: Eyes closed savoring/drawing coffee up the clear straw
      //   - 1.05-2.55s: BITTER TASTE HITS MID-SIP -> HARD DISGUST BAD FACE WHILE STILL SIPPING THE STRAW (+ bitter shiver/tremor)!
      // 2.55-3.15s: LUNOK (cringe swallow + puffed cheeks + throat gulp) while slowly lowering cup
      // 3.15-5.10s: Full unobstructed disgust critic glare + disgusted head-shake on "nilalait" (3.44-4.15s)!
      const sip = computeSipRig(t, -0.05, 0.28, 2.55, 0.60);
      noel.userData._sipFill = sip.fill01;
      noel.userData._isSipping = sip.isSipping;
      const midSipBadFace = sip.isSipping && t >= 1.05;
      const afterSipBadFace = t >= 1.05;
      const bitterShiver = midSipBadFace ? Math.sin((t - 1.05) * 15.0) * 0.065 : 0;
      const shake1 = sip.afterSwallow ? Math.sin((t - 3.15) * 14.0) * Math.exp(-(t - 3.15) * 2.4) * 0.09 : 0;
      const shake2 = (t >= 3.44 && t <= 4.15) ? Math.sin((t - 3.44) * 14.0) * 0.085 : 0;
      noel.userData.patchPoseState({
        expr: afterSipBadFace ? 'disgust' : 'neutral',
        blink: (sip.isSipping && !midSipBadFace && sip.sipU > 0.06) || (sip.swallowU > 0.28 && sip.swallowU < 0.86),
        sipping: sip.isSipping,
        swallowU: sip.swallowU,
        handTremor: midSipBadFace ? 0.26 : 0,
        lookX: midSipBadFace ? 0.14 : (sip.afterSwallow ? 0.24 : 0.02),
        lookY: sip.isSipping ? (midSipBadFace ? -0.10 : -0.18) : -0.06,
        headTilt: sip.isSipping ? (-0.04 + bitterShiver) : (sip.swallowU > 0 ? swallowHeadNod(sip.swallowU) : (shake1 + shake2)),
        talking: false,
        talkPhase: t * 8.5,
        armReachTarget: { l: relaxedLeft, r: [sip.x, sip.y, 'grip'], inFront: true },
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
      // Monday Roast: Extended 1.75s Straw-in-mouth Sip on "Isang higop pa lang" (29.60-31.35s) w/ MID-SIP DISGUST at 30.40s -> LUNOK (31.35-31.85s) -> exact lip-sync on "'Sunog 'yung beans mo, iho,'" (33.54-34.86s)!
      const sip = computeSipRig(t, 29.15, 29.60, 31.35, 0.50);
      noel.userData._sipFill = sip.fill01;
      noel.userData._isSipping = sip.isSipping;
      const midSipBadFace = sip.isSipping && t >= 30.40;
      const isSpeaking = t >= 33.54 && t <= 34.86;
      const scowl = t >= 30.40;
      const recoil = (sip.afterSwallow && t < 33.20) ? Math.sin((t - 31.85) * 14.0) * Math.exp(-(t - 31.85) * 2.6) * 0.09 : 0;
      noel.userData.patchPoseState({
        expr: isSpeaking ? 'angry' : (scowl ? 'disgust' : 'neutral'),
        blink: (sip.isSipping && !midSipBadFace && sip.sipU > 0.08) || (sip.swallowU > 0.30 && sip.swallowU < 0.85),
        sipping: sip.isSipping,
        swallowU: sip.swallowU,
        handTremor: midSipBadFace ? 0.22 : 0,
        lookX: isSpeaking ? -0.18 : 0.16,
        lookY: sip.isSipping ? -0.16 : -0.06,
        headTilt: sip.isSipping ? (-0.04 + (midSipBadFace ? Math.sin((t - 30.40) * 14.0) * 0.05 : 0)) : (sip.swallowU > 0 ? swallowHeadNod(sip.swallowU) : recoil),
        talking: isSpeaking,
        talkPhase: t * 10.5,
        armReachTarget: { l: relaxedLeft, r: [sip.x, sip.y, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S04b' && noel?.visible) {
      // Exact word-aligned lip-sync: mouth moves ONLY on "'Sunog 'yung beans mo, iho,'" (33.54-34.86s), locked shut on "sabi niya, sabay lakad palabas" (35.34s+)!
      const isSpeaking = t >= 33.54 && t <= 34.86;
      noel.userData.patchPoseState({
        expr: 'angry',
        lookX: isSpeaking ? -0.18 : 0.78,
        headTilt: 0.06,
        talking: isSpeaking,
        talkPhase: t * 10.5,
        walkPhase: isSpeaking ? 0 : u * 14.0,
      });
    } else if (sh.id === 'S05a' && noel?.visible) {
      // Martes: Extended 1.35s Straw-in-mouth Sip (38.00-39.35s) w/ MID-SIP DISGUST at 38.65s -> LUNOK (39.35-39.80s) -> exact lip-sync on "'Matabang naman ngayon. Puro yelo.'" (39.84-41.86s)!
      const sip = computeSipRig(t, 37.76, 38.00, 39.35, 0.45);
      noel.userData._sipFill = sip.fill01;
      noel.userData._isSipping = sip.isSipping;
      const midSipBadFace = sip.isSipping && t >= 38.65;
      const isSpeaking = t >= 39.84 && t <= 41.86;
      const scowl = t >= 38.65;
      noel.userData.patchPoseState({
        expr: scowl ? 'disgust' : 'neutral',
        blink: (sip.isSipping && !midSipBadFace && sip.sipU > 0.08) || (sip.swallowU > 0.30 && sip.swallowU < 0.85),
        sipping: sip.isSipping,
        swallowU: sip.swallowU,
        lookX: isSpeaking ? -0.12 : 0.14,
        headTilt: sip.isSipping ? (-0.04 + (midSipBadFace ? Math.sin((t - 38.65) * 14.0) * 0.05 : 0)) : (sip.swallowU > 0 ? swallowHeadNod(sip.swallowU) : (isSpeaking ? Math.sin(t * 7.0) * 0.04 : 0)),
        talking: isSpeaking,
        talkPhase: t * 10.5,
        handTremor: (midSipBadFace || (t >= 41.10 && t <= 41.90)) ? 0.35 : 0,
        armReachTarget: { l: relaxedLeft, r: [sip.x, sip.y, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S05b' && noel?.visible) {
      // Miyerkules: Inspects separated cup -> exact lip-sync on "'Hindi pantay 'yung halo.'" (44.96-46.16s)!
      const isSpeaking = t >= 44.96 && t <= 46.16;
      noel.userData.patchPoseState({
        expr: isSpeaking ? 'angry' : 'disgust',
        talking: isSpeaking,
        talkPhase: t * 10.5,
        armReachTarget: { l: relaxedLeft, r: [0.46, 0.64, 'point'], inFront: true },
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
      // Kinabukasan: Straw-in-mouth Sip on "Humigop siya." (79.68-80.58s) -> LUNOK (80.58-81.05s) -> thoughtful pause on "Naghintay ako."
      if (noel?.visible) {
        const sip = computeSipRig(t, 79.10, 79.68, 80.58, 0.48);
        noel.userData._sipFill = sip.fill01;
        noel.userData._isSipping = sip.isSipping;
        noel.userData.patchPoseState({
          expr: 'neutral',
          blink: (sip.isSipping && sip.sipU > 0.14 && sip.sipU < 0.86) || (sip.swallowU > 0.45 && sip.swallowU < 0.85),
          sipping: sip.isSipping,
          swallowU: sip.swallowU,
          lookX: sip.afterSwallow ? 0.12 : 0.24,
          lookY: sip.isSipping ? -0.18 : -0.04,
          headTilt: sip.isSipping ? -0.05 : (sip.swallowU > 0 ? swallowHeadNod(sip.swallowU) : (sip.afterSwallow ? 0.05 : 0)),
          talking: false,
          armReachTarget: { l: relaxedLeft, r: [sip.x, sip.y, 'grip'], inFront: true },
        });
      }
      if (nar?.visible) nar.userData.patchPoseState({ expr: 'worried', sweat: true, lookX: -0.38 });
    } else if (sh.id === 'S09b' && noel?.visible) {
      // Exact word-aligned lip-sync: "'Mas okay na,'" (82.40-83.12s) -> PAUSE on "sabi niya ng seryoso." -> "'Pero kulang pa sa tamis.'" (85.28-86.98s)!
      const sayPart1 = t >= 82.40 && t <= 83.12;
      const sayPart2 = t >= 85.28 && t <= 86.98;
      const critique = t >= 85.10;
      noel.userData.patchPoseState({
        expr: critique ? 'worried' : 'neutral',
        lookX: 0.26,
        talking: sayPart1 || sayPart2,
        talkPhase: t * 10.0,
        headTilt: critique ? -0.06 : (sayPart1 ? 0.07 : 0.02),
        armReachTarget: { l: relaxedLeft, r: [0.44, 0.54, 'grip'], inFront: true },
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
      // Biyernes Breakthrough: Straw-in-mouth Sip on "Humigop siya." (113.20-114.15s) -> LUNOK!
      const sip = computeSipRig(t, 112.60, 113.20, 114.15, 0.48);
      noel.userData._sipFill = sip.fill01;
      noel.userData._isSipping = sip.isSipping;
      noel.userData.patchPoseState({
        expr: 'neutral',
        blink: (sip.isSipping && sip.sipU > 0.14 && sip.sipU < 0.86) || (sip.swallowU > 0.45 && sip.swallowU < 0.85),
        sipping: sip.isSipping,
        swallowU: sip.swallowU,
        lookX: 0.20,
        lookY: sip.isSipping ? -0.18 : -0.04,
        headTilt: sip.isSipping ? -0.05 : (sip.swallowU > 0 ? swallowHeadNod(sip.swallowU) : 0),
        talking: false,
        armReachTarget: { l: relaxedLeft, r: [sip.x, sip.y, 'grip'], inFront: true },
      });
    } else if (sh.id === 'S12b' && noel?.visible) {
      // Finishes LUNOK swallow while lowering cup, NO scowl, softens into subtle warm smile on "hindi siya sumimangot" (117.1s+)!
      const swU = t < 114.85 ? clamp01((t - 114.35) / 0.50) : 0;
      const lowerK = smoothstep(114.40, 115.05, t);
      const rx = 0.02 + (0.44 - 0.02) * lowerK;
      const ry = 0.00 + (0.54 - 0.00) * lowerK;
      const warmSmile = t >= 117.10;
      noel.userData.patchPoseState({
        expr: warmSmile ? 'happy' : 'neutral',
        swallowU: swU,
        blink: swU > 0.45 && swU < 0.85,
        lookX: 0.22,
        headTilt: swU > 0 ? swallowHeadNod(swU) : (warmSmile ? 0.08 : 0.02),
        talking: false,
        armReachTarget: { l: relaxedLeft, r: [rx, ry, 'grip'], inFront: true },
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
      // Actual doorway cup-raise toast: cup raised cleanly inside 9:16 frame (clear of eyes/glasses!) + exact word-aligned lip-sync!
      if (noel?.visible) {
        const liftK = smoothstep(158.40, 159.35, t);
        const rx = 0.44 + (0.28 - 0.44) * liftK;
        const ry = 0.54 + (0.04 - 0.54) * liftK;
        const isSpeaking =
          (t >= 161.96 && t <= 162.68) ||
          (t >= 163.20 && t <= 164.62) ||
          (t >= 165.26 && t <= 166.44);
        noel.userData.patchPoseState({
          pose: 'toast_raise',
          expr: 'happy',
          talking: isSpeaking,
          talkPhase: t * 9.5,
          headTilt: isSpeaking ? 0.05 : 0.02,
          armReachTarget: { l: relaxedLeft, r: [rx, ry, 'grip'], inFront: true },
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
