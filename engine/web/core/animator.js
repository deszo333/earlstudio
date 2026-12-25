/**
 * Earl Studio — JT-Animation Procedural Acting Engine for r6_v4 articulated rigs.
 * 100% pure deterministic function of (t, localT, rawU, opts) — ZERO mutable frame-history
 * state across calls, so parallel 4-worker rendering is completely frame-exact!
 *
 * Uses full articulated hierarchy:
 *   body -> hipPivot / upperBody -> torsoPivot -> armL/R -> elbowL/R -> wristL/R -> handL/R
 *                                              -> head -> hairPivot
 *        -> legL/R -> kneeL/R -> ankleL/R
 */
import { CLOTHES_THROW_SCHEDULE } from './story_fx.js';

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

// =========================================================================
// Exported Pure Easing, Curve & Analytical Spring Helpers
// =========================================================================
export function smooth(x) {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(x) {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
}

export function easeInCubic(x) {
  const t = clamp01(x);
  return t * t * t;
}

export function easeInOutCubic(x) {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function backOut(x, s = 1.70158) {
  const t = clamp01(x);
  const p = t - 1;
  return 1 + (s + 1) * p * p * p + s * p * p;
}

export function elasticOut(x) {
  const t = clamp01(x);
  if (t === 0 || t === 1) return t;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}

/**
 * Analytical closed-form damped spring step response (pure stateless function of dt!).
 * Returns ~0 at dt <= 0, overshoots smoothly, settles at 1.0 as dt grows.
 */
export function dampedSpring(dt, freq = 10, damp = 6) {
  if (dt <= 0) return 0;
  const w0 = Math.max(0.5, freq);
  const z = clamp(damp / (2 * w0), 0.05, 0.99);
  const wd = w0 * Math.sqrt(1 - z * z);
  const env = Math.exp(-z * w0 * dt);
  return 1 - env * (Math.cos(wd * dt) + ((z * w0) / wd) * Math.sin(wd * dt));
}

/** Smooth bell pulse peaking at 1.0 halfway through [a, b], 0 outside. */
export function pulse(u, a, b) {
  if (u <= a || u >= b || b <= a) return 0;
  const p = (u - a) / (b - a);
  return Math.sin(p * Math.PI);
}

// Compute speed-coupled gait frequency & amplitude from opts.moveDist / opts.duration
function getGaitParams(t, dur, moveDist, baseFreq, baseAmp, phaseOffset = 0, spd = 1.0) {
  if (moveDist !== undefined && moveDist > 0.01 && dur > 0.05) {
    const vel = moveDist / dur;
    // Match stride length smoothly to world displacement so feet don't skate!
    const freq = clamp(vel * 6.8 * spd, 2.8, 13.5);
    const amp = clamp(vel / 0.85, 0.42, 1.08) * baseAmp;
    return { cyc: t * freq + phaseOffset, freq, amp, vel };
  }
  const freq = baseFreq * spd;
  return { cyc: t * freq + phaseOffset, freq, amp: baseAmp, vel: 0.78 * spd };
}

function resetRig(rig) {
  rig.body.position.set(0, 0, 0);
  rig.body.rotation.set(0, 0, 0);
  rig.upperBody.position.set(0, rig.baseLh, 0);
  rig.upperBody.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.armL.rotation.set(0, 0, -0.05);
  rig.armR.rotation.set(0, 0, 0.05);
  if (rig.baseShoulderY !== undefined) {
    rig.armL.position.y = rig.baseShoulderY;
    rig.armR.position.y = rig.baseShoulderY;
  }
  rig.legL.rotation.set(0, 0, 0);
  rig.legR.rotation.set(0, 0, 0);

  if (rig.hipPivot) rig.hipPivot.rotation.set(0, 0, 0);
  if (rig.torsoPivot) rig.torsoPivot.rotation.set(0, 0, 0);
  if (rig.hairPivot) rig.hairPivot.rotation.set(0, 0, 0);
  if (rig.elbowL) rig.elbowL.rotation.set(0, 0, 0);
  if (rig.elbowR) rig.elbowR.rotation.set(0, 0, 0);
  if (rig.wristL) rig.wristL.rotation.set(0, 0, 0);
  if (rig.wristR) rig.wristR.rotation.set(0, 0, 0);
  if (rig.kneeL) rig.kneeL.rotation.set(0, 0, 0);
  if (rig.kneeR) rig.kneeR.rotation.set(0, 0, 0);
  if (rig.ankleL) rig.ankleL.rotation.set(0, 0, 0);
  if (rig.ankleR) rig.ankleR.rotation.set(0, 0, 0);
}

// Helper for safe optional articulated joints
function setRot(node, x, y = 0, z = 0) {
  if (node) node.rotation.set(x, y, z);
}

function addHairBounce(rig, pitch, yaw, roll) {
  if (rig.hairPivot) {
    rig.hairPivot.rotation.x += pitch;
    rig.hairPivot.rotation.y += yaw;
    rig.hairPivot.rotation.z += roll;
  }
}

function setShrug(rig, left, right) {
  if (rig.baseShoulderY !== undefined) {
    rig.armL.position.y = rig.baseShoulderY + left;
    rig.armR.position.y = rig.baseShoulderY + right;
  }
}

/**
 * Computes Tatay's exact throw pose synced to CLOTHES_THROW_SCHEDULE!
 * Each item triggers: wind-up anticipation -> fast whip snap overshoot -> follow-through -> recover.
 */
function computeSyncedThrowPose(u, t, ph) {
  const sched = CLOTHES_THROW_SCHEDULE;
  let active = sched[sched.length - 1];
  let prevLaunch = -0.05;

  for (let i = 0; i < sched.length; i++) {
    const item = sched[i];
    const nextStart = i + 1 < sched.length ? sched[i + 1].delay - 0.030 : 1.05;
    if (u < nextStart) {
      active = item;
      prevLaunch = i > 0 ? sched[i - 1].delay : -0.035;
      break;
    }
  }

  const launchU = active.delay;
  const isBag = active.kind === 'duffel';
  const handSign = active.hand === 'L' ? -1 : active.hand === 'B' ? 0 : 1;

  // Anticipation window: [prevLaunch + 0.015 .. launchU]
  // Whip/release snap: [launchU .. launchU + 0.042]
  if (u < launchU) {
    const wSpan = Math.max(0.02, launchU - prevLaunch);
    const wu = clamp01((u - prevLaunch) / wSpan);
    const wind = smooth(wu);
    return {
      isBag,
      handSign,
      wind,
      whip: 0,
      settle: 0,
      phaseIdx: active.index,
      postBreath: 0,
    };
  }

  const after = clamp01((u - launchU) / (isBag ? 0.12 : 0.048));
  const whip = backOut(after, isBag ? 2.1 : 1.75);
  const settle = u > 0.60 ? easeOutCubic(clamp01((u - 0.60) / 0.28)) : 0;
  return {
    isBag,
    handSign,
    wind: 1,
    whip,
    settle,
    phaseIdx: active.index,
    postBreath: settle * Math.sin(t * 9.0 + ph) * 0.05,
  };
}

/**
 * Applies fluid JT-style procedural acting to any buildR6V4() character.
 *
 * @param {THREE.Group} charRoot - Group returned by buildR6V4 (or its rig object)
 * @param {string} action - Action preset name
 * @param {number} t - Global episode time (seconds)
 * @param {object} opts - {
 *   rawU / progress (0..1), localT, duration, moveDist,
 *   talk (0..1), isSpeaking, wordEnergy, speed, side, dir,
 *   headYaw, headPitch, emotionIntensity, phaseOffset, phase
 * }
 */
export function applyActionPose(charRoot, action = 'idle_talk', t = 0, opts = {}) {
  const rig = charRoot?.userData?.rig || (charRoot?.body ? charRoot : null);
  if (!rig) return;
  resetRig(rig);

  const u = clamp01(opts.rawU ?? opts.progress ?? 0);
  const dur = opts.duration ?? 1.6;
  const localT = opts.localT ?? (u * dur);
  const ph = opts.phaseOffset ?? opts.phase ?? 0;
  const spd = opts.speed ?? 1.0;
  const emo = opts.emotionIntensity ?? 1.0;
  const rawTalk = clamp01(opts.talk ?? 0);
  const talk = opts.isSpeaking === false
    ? 0
    : (opts.wordEnergy !== undefined ? clamp01(rawTalk * (0.65 + 0.35 * opts.wordEnergy)) : rawTalk);

  const breath = Math.sin(t * 2.7 + ph) * 0.024;
  const breathLag = Math.sin(t * 2.7 + ph - 0.55) * 0.020;
  const microShift = Math.sin(t * 1.15 + ph);

  switch (action) {
    case 'walk': {
      const { cyc, amp } = getGaitParams(t, dur, opts.moveDist, 6.8, 0.58, ph, spd);
      const swingL = Math.sin(cyc);
      const swingR = -swingL;
      // Heel-strike -> passing high point -> push-off bounce shape (not flat |sin|!)
      const passWave = 0.5 - 0.5 * Math.cos(2 * cyc);
      const contactDip = Math.pow(Math.max(0, Math.cos(2 * cyc)), 2) * 0.025;
      const hipDrop = swingL * 0.065;

      rig.legL.rotation.x = swingL * amp;
      rig.legR.rotation.x = swingR * amp;
      // Anatomical knee bend: bends deeply on swing forward/lift, slight cushion on planted foot
      const kneeFlexL = Math.max(0, Math.sin(cyc + 0.55)) * 0.62 * (amp / 0.58) + Math.max(0, Math.cos(cyc)) * 0.14;
      const kneeFlexR = Math.max(0, Math.sin(cyc + Math.PI + 0.55)) * 0.62 * (amp / 0.58) + Math.max(0, -Math.cos(cyc)) * 0.14;
      setRot(rig.kneeL, clamp(kneeFlexL, 0.04, 0.95), 0, 0);
      setRot(rig.kneeR, clamp(kneeFlexR, 0.04, 0.95), 0, 0);
      // Ankle roll: heel-strike up (<0), push-off down (>0)
      setRot(rig.ankleL, -Math.sin(cyc - 0.35) * 0.24 - kneeFlexL * 0.18, 0, 0);
      setRot(rig.ankleR, -Math.sin(cyc + Math.PI - 0.35) * 0.24 - kneeFlexR * 0.18, 0, 0);

      // Opposite arm swing with natural elbow bend & wrist follow-through
      rig.armL.rotation.x = -swingL * amp * 0.85;
      rig.armR.rotation.x = -swingR * amp * 0.85;
      rig.armL.rotation.z = -0.09 - Math.abs(swingL) * 0.04;
      rig.armR.rotation.z = 0.09 + Math.abs(swingR) * 0.04;
      setRot(rig.elbowL, -0.24 - Math.max(0, -swingL) * 0.42, 0, 0);
      setRot(rig.elbowR, -0.24 - Math.max(0, -swingR) * 0.42, 0, 0);
      setRot(rig.wristL, -Math.sin(cyc - 0.4) * 0.14, 0, 0);
      setRot(rig.wristR, Math.sin(cyc - 0.4) * 0.14, 0, 0);

      // Weight shift, pelvis tilt & chest counter-twist
      rig.body.position.y = (passWave * 0.095 - contactDip) * (amp / 0.58);
      rig.body.rotation.z = hipDrop * 0.45;
      setRot(rig.hipPivot, 0.02, -swingL * 0.10, hipDrop);
      rig.upperBody.rotation.x = 0.08 + passWave * 0.025;
      rig.upperBody.rotation.y = swingL * 0.07;
      setRot(rig.torsoPivot, 0.02, swingL * 0.12, -hipDrop * 0.95);

      // Head stabilization & delayed secondary bounce on hair
      rig.head.rotation.y = -swingL * 0.09 + Math.sin(t * 2.0 + ph) * 0.09;
      rig.head.rotation.x = -0.02 + Math.sin(2 * cyc - 0.5) * 0.035;
      rig.head.rotation.z = hipDrop * 0.35;
      addHairBounce(rig, Math.sin(2 * cyc - 0.9) * 0.11, -swingL * 0.08, -hipDrop * 0.9);
      break;
    }

    case 'walk_sad': {
      const { cyc, amp } = getGaitParams(t, dur, opts.moveDist, 4.4, 0.40, ph, spd);
      const swingL = Math.sin(cyc);
      // Slight limp/drag asymmetry for heavy defeated walk!
      const dragR = Math.sin(cyc + Math.PI - 0.16);
      const passWave = 0.5 - 0.5 * Math.cos(2 * cyc);

      rig.legL.rotation.x = swingL * amp;
      rig.legR.rotation.x = dragR * amp * 0.90;
      const kL = Math.max(0, Math.sin(cyc + 0.5)) * 0.44 + 0.10;
      const kR = Math.max(0, Math.sin(cyc + Math.PI + 0.35)) * 0.36 + 0.14;
      setRot(rig.kneeL, kL, 0, 0);
      setRot(rig.kneeR, kR, 0, 0);
      setRot(rig.ankleL, -Math.sin(cyc - 0.2) * 0.16 - 0.06, 0, 0);
      setRot(rig.ankleR, 0.06 - Math.sin(cyc + Math.PI) * 0.10, 0, 0);

      // Slumped drooping arms barely swinging
      rig.armL.rotation.x = -swingL * amp * 0.48 + 0.14;
      rig.armR.rotation.x = -dragR * amp * 0.42 + 0.18;
      rig.armL.rotation.z = -0.05;
      rig.armR.rotation.z = 0.05;
      setRot(rig.elbowL, -0.22 - Math.abs(swingL) * 0.12, 0, 0);
      setRot(rig.elbowR, -0.28 - Math.abs(dragR) * 0.10, 0, 0);
      setRot(rig.wristL, 0.12 + breathLag, 0, 0);
      setRot(rig.wristR, 0.14 - breathLag, 0, 0);
      setShrug(rig, -0.04 + breath * 0.35, -0.05 + breath * 0.35);

      rig.body.position.y = passWave * 0.042 - 0.03;
      setRot(rig.hipPivot, 0.06, -swingL * 0.06, swingL * 0.055);
      rig.upperBody.rotation.x = 0.22 + breath * 1.1;
      setRot(rig.torsoPivot, 0.08 + breathLag, swingL * 0.08, -swingL * 0.06);
      rig.head.rotation.x = 0.25 + Math.sin(t * 1.8 + ph) * 0.055;
      rig.head.rotation.z = swingL * 0.055;
      rig.head.rotation.y = Math.sin(t * 1.3 + ph) * 0.08;
      addHairBounce(rig, 0.06 + Math.sin(2 * cyc - 0.8) * 0.06, 0, -swingL * 0.05);
      break;
    }

    case 'run': {
      const { cyc, amp } = getGaitParams(t, dur, opts.moveDist, 12.2, 0.90, ph, spd);
      const swingL = Math.sin(cyc);
      const swingR = -swingL;
      const flightBounce = Math.abs(Math.sin(cyc)) * 0.19;

      rig.legL.rotation.x = swingL * amp;
      rig.legR.rotation.x = swingR * amp;
      setRot(rig.kneeL, clamp(0.18 + Math.max(0, Math.sin(cyc + 0.65)) * 1.05, 0.08, 1.35), 0, 0);
      setRot(rig.kneeR, clamp(0.18 + Math.max(0, Math.sin(cyc + Math.PI + 0.65)) * 1.05, 0.08, 1.35), 0, 0);
      setRot(rig.ankleL, -Math.sin(cyc - 0.3) * 0.36, 0, 0);
      setRot(rig.ankleR, -Math.sin(cyc + Math.PI - 0.3) * 0.36, 0, 0);

      // Pumping runner arms with tight 90-degree bent elbows!
      rig.armL.rotation.x = -swingL * amp * 0.92 - 0.18;
      rig.armR.rotation.x = -swingR * amp * 0.92 - 0.18;
      rig.armL.rotation.z = -0.14;
      rig.armR.rotation.z = 0.14;
      setRot(rig.elbowL, -1.15 - Math.max(0, -swingL) * 0.25, 0, 0);
      setRot(rig.elbowR, -1.15 - Math.max(0, -swingR) * 0.25, 0, 0);
      setRot(rig.wristL, -0.12, 0, 0);
      setRot(rig.wristR, -0.12, 0, 0);

      rig.body.position.y = flightBounce;
      setRot(rig.hipPivot, 0.08, -swingL * 0.14, swingL * 0.08);
      rig.upperBody.rotation.x = 0.28 + Math.sin(2 * cyc) * 0.03;
      setRot(rig.torsoPivot, 0.05, swingL * 0.22, -swingL * 0.06);
      // Head counter-stabilizes pitch so runner looks straight ahead!
      rig.head.rotation.x = -0.18 + Math.sin(2 * cyc - 0.4) * 0.04;
      rig.head.rotation.y = -swingL * 0.12;
      addHairBounce(rig, -0.10 + Math.sin(2 * cyc - 0.85) * 0.20, -swingL * 0.12, -swingL * 0.10);
      break;
    }

    case 'sneak_peek': {
      // Crouched spying behind doorframe: anticipation lean-out, bent gripping forearm, shifting weight!
      const peek = easeInOutCubic(smooth(clamp01(u * 1.18))) + Math.sin(t * 2.4 + ph) * 0.06;
      const tipToe = Math.sin(t * 3.1 + ph) * 0.04;
      rig.body.position.y = -0.22 + Math.abs(tipToe) * 0.25;
      rig.legL.rotation.x = -0.58 - tipToe;
      rig.legR.rotation.x = -0.18 + tipToe;
      setRot(rig.kneeL, 0.92 + tipToe, 0, 0);
      setRot(rig.kneeR, 0.68 - tipToe, 0, 0);
      setRot(rig.ankleL, -0.34, 0, 0);
      setRot(rig.ankleR, -0.45, 0, 0);

      setRot(rig.hipPivot, 0.06, -0.10, -0.06);
      rig.upperBody.rotation.x = 0.20;
      rig.upperBody.rotation.z = -(0.14 + peek * 0.16);
      setRot(rig.torsoPivot, 0.04, 0.14 + peek * 0.10, -0.06);

      // Right hand bracing doorframe via bent elbow + wrist grip!
      rig.armR.rotation.x = -0.95 - peek * 0.18;
      rig.armR.rotation.z = 0.28;
      setRot(rig.elbowR, -0.68 + peek * 0.12, 0, 0);
      setRot(rig.wristR, 0.35, -0.2, 0);

      // Left arm tucked close near chest (nervous kid stealth!)
      rig.armL.rotation.x = -0.42;
      rig.armL.rotation.z = -0.22;
      setRot(rig.elbowL, -1.05 + breath * 2.0, 0, 0);
      setRot(rig.wristL, 0.20, 0.18, 0);
      setShrug(rig, 0.04, 0.03);

      // Curious wide-eyed peek around corner!
      rig.head.rotation.y = 0.24 + peek * 0.14 + Math.sin(t * 2.1 + ph) * 0.10;
      rig.head.rotation.z = 0.12 + peek * 0.05;
      rig.head.rotation.x = -0.06 + Math.sin(t * 1.7 + ph) * 0.04;
      addHairBounce(rig, 0.05, -peek * 0.08, 0.08);
      break;
    }

    case 'flirt_affair': {
      // Relaxed playful lean-in toward partner, hand waves/laughs, asymmetric hip pop!
      const side = opts.side ?? 1;
      const sway = Math.sin(t * 3.1 + ph);
      const laughBob = Math.pow(Math.abs(Math.sin(t * 5.6 + ph)), 1.5);
      rig.body.position.y = laughBob * 0.035;
      rig.legL.rotation.x = -0.08;
      rig.legR.rotation.x = 0.10;
      setRot(rig.kneeL, 0.16, 0, 0);
      setRot(rig.kneeR, 0.12, 0, 0);
      setRot(rig.ankleL, -0.08, 0, 0);
      setRot(rig.ankleR, -0.06, 0, 0);

      setRot(rig.hipPivot, 0, side * 0.12, side * (0.06 + sway * 0.03));
      rig.upperBody.rotation.z = side * (0.12 + sway * 0.04);
      rig.upperBody.rotation.y = side * 0.18;
      rig.upperBody.rotation.x = 0.07;
      setRot(rig.torsoPivot, -0.02 + laughBob * 0.04, side * 0.10, -side * 0.04);

      // Right hand gesturing / holding glowing phone closer (tamed spread to prevent neighbor clip)
      rig.armR.rotation.x = -0.82 + Math.sin(t * 4.4 + ph) * 0.14;
      rig.armR.rotation.z = -0.10;
      setRot(rig.elbowR, -0.92 + Math.cos(t * 4.4 + ph) * 0.16, 0, 0);
      setRot(rig.wristR, Math.sin(t * 5.2 + ph) * 0.18, -0.15, 0);

      // Left arm expressive playful wave/gesture kept clear of neighboring actor
      rig.armL.rotation.x = -0.52 + Math.cos(t * 3.6 + ph) * 0.16;
      rig.armL.rotation.z = 0.08;
      setRot(rig.elbowL, -0.82 + Math.sin(t * 3.6 + ph) * 0.20, 0, 0);
      setRot(rig.wristL, -0.15 + Math.sin(t * 6.0 + ph) * 0.14, 0, 0);

      rig.head.rotation.y = side * 0.26 + Math.sin(t * 2.5 + ph) * 0.09;
      rig.head.rotation.x = -0.08 + laughBob * 0.09;
      rig.head.rotation.z = side * 0.06;
      addHairBounce(rig, laughBob * 0.12, -sway * 0.08, side * 0.08);
      break;
    }

    case 'caught_freeze': {
      // Sharp caught-red-handed jolt -> mid-air pop -> guilty phone-hide behind hip OUTSIDE torso volume!
      const pop = pulse(u, 0.0, 0.28);
      const joltSpring = dampedSpring(localT, 16, 5);
      const snapBack = 1 - easeOutCubic(clamp01(u * 2.8));
      const tremble = Math.sin(t * 34 + ph) * 0.018 * (0.4 + snapBack * 0.8);

      rig.body.position.y = pop * 0.16 - clamp01(u - 0.28) * 0.06;
      rig.legL.rotation.x = -0.24 - snapBack * 0.14;
      rig.legR.rotation.x = 0.26 + snapBack * 0.10;
      setRot(rig.kneeL, 0.36 + pop * 0.25, 0, 0);
      setRot(rig.kneeR, 0.22, 0, 0);
      setRot(rig.ankleL, -0.14, 0, 0);
      setRot(rig.ankleR, -0.10, 0, 0);

      rig.upperBody.rotation.x = -0.14 * snapBack + 0.04;
      rig.upperBody.rotation.y = -0.14 + joltSpring * 0.14;
      setRot(rig.torsoPivot, -0.05 * snapBack, -0.08 + u * 0.12, tremble);

      // Right arm (+X side) tucks cleanly BEHIND Tatay's OWN right hip/back (negative rot.z pulls inward -X!)
      const hideAmt = backOut(clamp01(u * 2.6), 1.35);
      rig.armR.rotation.x = 0.50 + hideAmt * 0.24;
      rig.armR.rotation.z = -0.10;
      setRot(rig.elbowR, -0.18 * hideAmt, 0, 0);
      setRot(rig.wristR, 0.12, 0.0, 0);

      // Left arm defensive raised palm angled outward away from Babae (-X)
      rig.armL.rotation.x = -0.82 * joltSpring;
      rig.armL.rotation.z = -0.44;
      setRot(rig.elbowL, -0.90 * joltSpring, 0, 0);
      setRot(rig.wristL, -0.42, 0, 0);
      setShrug(rig, 0.08 * (0.4 + snapBack), 0.07 * (0.4 + snapBack));

      // Guilty darting eyes + head whip!
      const dart = Math.sin(t * 9.0 + ph) > 0.2 ? 0.16 : -0.18;
      rig.head.rotation.y = -0.24 + dart * clamp01(u * 2.0);
      rig.head.rotation.x = -0.06 * snapBack + tremble;
      addHairBounce(rig, -0.14 * pop + tremble, 0.12 * snapBack, 0);
      break;
    }

    case 'work_type': {
      // Seated at BPO desk: typing bursts w/ pauses, mouse reach, tired sigh, dual-monitor scan!
      const phrase = (t * 0.85 + ph) % 1.0;
      const isMouseReach = phrase > 0.62 && phrase < 0.84;
      const isPauseSigh = phrase >= 0.84;
      const typeEnv = isPauseSigh ? 0.0 : isMouseReach ? 0.35 : 1.0;

      // Grounded seated knees (shoes sit flat at y = 0!)
      rig.body.position.y = -0.445;
      rig.legL.rotation.x = -1.48;
      rig.legR.rotation.x = -1.48;
      setRot(rig.kneeL, 1.50, 0, 0);
      setRot(rig.kneeR, 1.50, 0, 0);
      setRot(rig.ankleL, -0.02, 0, 0);
      setRot(rig.ankleR, -0.02, 0, 0);

      const sighDip = isPauseSigh ? Math.sin(((phrase - 0.84) / 0.16) * Math.PI) : 0;
      rig.upperBody.rotation.x = 0.18 + sighDip * 0.09 + breath;
      setRot(rig.torsoPivot, 0.04 + sighDip * 0.05, isMouseReach ? 0.08 : Math.sin(t * 1.4 + ph) * 0.06, 0);

      // Left hand active typing bursts
      const tapL = Math.sin(t * 21.0 + ph) * Math.max(0, Math.sin(t * 5.2 + ph)) * typeEnv;
      rig.armL.rotation.x = -0.68 - tapL * 0.06;
      rig.armL.rotation.z = 0.16;
      setRot(rig.elbowL, -0.96 + tapL * 0.12, 0, 0);
      setRot(rig.wristL, -0.18 + tapL * 0.34, 0, 0);

      // Right hand alternates between typing and reaching over to mouse!
      const mouseAmt = isMouseReach ? pulse(phrase, 0.62, 0.84) : 0;
      const tapR = Math.cos(t * 23.0 + ph) * Math.max(0, Math.sin(t * 4.7 + ph + 0.8)) * (isMouseReach ? 0 : typeEnv);
      rig.armR.rotation.x = -0.68 - mouseAmt * 0.10 - tapR * 0.06;
      rig.armR.rotation.z = -0.16 - mouseAmt * 0.14;
      setRot(rig.elbowR, -0.96 + mouseAmt * 0.18 + tapR * 0.12, 0, 0);
      setRot(rig.wristR, -0.16 + tapR * 0.34 + (isMouseReach ? Math.sin(t * 14) * 0.08 : 0), 0, 0);
      setShrug(rig, 0.02 + sighDip * -0.04, 0.02 + sighDip * -0.04);

      // Scanning left-to-right between dual monitors + sigh head drop
      rig.head.rotation.y = Math.sin(t * 1.7 + ph) * 0.24 + (isMouseReach ? 0.14 : 0);
      rig.head.rotation.x = 0.14 + sighDip * 0.14 + Math.sin(t * 3.1 + ph) * 0.03;
      addHairBounce(rig, sighDip * 0.08 + breathLag, -rig.head.rotation.y * 0.12, 0);
      break;
    }

    case 'study_write': {
      // Seated siblings writing briskly in notebook, left hand holds/turns page, look up warmly!
      rig.body.position.y = -0.445;
      rig.legL.rotation.x = -1.48;
      rig.legR.rotation.x = -1.48;
      setRot(rig.kneeL, 1.50, 0, 0);
      setRot(rig.kneeR, 1.50, 0, 0);
      setRot(rig.ankleL, -0.02, 0, 0);
      setRot(rig.ankleR, -0.02, 0, 0);

      const lookUp = smooth(clamp01((u - 0.56) / 0.28));
      const pageShift = pulse(u, 0.36, 0.52);

      rig.upperBody.rotation.x = 0.26 - lookUp * 0.12 + breath;
      setRot(rig.torsoPivot, 0.06 - lookUp * 0.04, -0.06 + lookUp * 0.08, 0);

      // Right forearm & wrist scribbling brisk realistic strokes across lines!
      const stroke = Math.sin(t * 15.0 + ph);
      const lineSweep = ((t * 1.2 + ph) % 1.0) - 0.5;
      rig.armR.rotation.x = -0.66;
      rig.armR.rotation.z = -0.18 + lineSweep * 0.14;
      setRot(rig.elbowR, -0.92 + stroke * 0.08, 0, 0);
      setRot(rig.wristR, stroke * 0.20, Math.cos(t * 15.0 + ph) * 0.14, 0);

      // Left arm braces notebook and shifts/flips page mid-shot!
      rig.armL.rotation.x = -0.64 - pageShift * 0.14;
      rig.armL.rotation.z = 0.20;
      setRot(rig.elbowL, -0.94 + pageShift * 0.18, 0, 0);
      setRot(rig.wristL, -0.10 - pageShift * 0.35, 0, 0);

      rig.head.rotation.x = 0.28 - lookUp * 0.30 + Math.sin(t * 2.4 + ph) * 0.03;
      rig.head.rotation.y = (lineSweep * 0.16) * (1 - lookUp) + lookUp * 0.12;
      addHairBounce(rig, (1 - lookUp) * 0.06 + Math.sin(t * 4.5 + ph) * 0.04, -rig.head.rotation.y * 0.18, 0);
      break;
    }

    case 'think_worry': {
      // Expressive worried kid/adult: right hand raised touching chin, left arm cradling elbow,
      // slow weight shift, sighing shoulder rise-and-drop, sorrowful head shake!
      const sigh = Math.sin(t * 2.1 + ph);
      const sway = Math.sin(t * 1.25 + ph);

      rig.body.position.y = Math.abs(sigh) * 0.015;
      rig.legL.rotation.x = -0.04;
      rig.legR.rotation.x = 0.08;
      setRot(rig.kneeL, 0.08, 0, 0);
      setRot(rig.kneeR, 0.06, 0, 0);
      setRot(rig.hipPivot, 0, sway * 0.05, sway * 0.055);

      rig.upperBody.rotation.x = 0.10 + breath * 1.4;
      rig.upperBody.rotation.z = -sway * 0.035;
      setRot(rig.torsoPivot, 0.04 + Math.max(0, sigh) * 0.04, -0.06 + sway * 0.04, 0);

      // Right hand raised thoughtfully touching chin (verified FK: armR.z < 0 swings INWARD!)
      rig.armR.rotation.x = -0.95 + sigh * 0.04;
      rig.armR.rotation.z = -0.35;
      setRot(rig.elbowR, -1.18 + Math.sin(t * 3.1 + ph) * 0.06, 0.0, -0.92);
      setRot(rig.wristR, 0.24 + Math.sin(t * 2.8 + ph) * 0.06, 0, -0.10);

      // Left arm cradles INWARD across torso supporting right elbow (verified FK: armL.z > 0 swings INWARD!)
      rig.armL.rotation.x = -0.58 + breath;
      rig.armL.rotation.z = 0.68;
      setRot(rig.elbowL, -1.10, 0.0, 0.72);
      setRot(rig.wristL, 0.14, 0, 0);
      setShrug(rig, 0.03 + Math.max(0, sigh) * 0.04, 0.04 + Math.max(0, sigh) * 0.04);

      // Worried gentle head shake & downward glance
      rig.head.rotation.y = Math.sin(t * 2.4 + ph) * 0.19;
      rig.head.rotation.z = Math.sin(t * 1.6 + ph) * 0.08 - 0.04;
      rig.head.rotation.x = 0.12 + Math.max(0, sigh) * 0.06;
      addHairBounce(rig, breathLag * 1.2, -rig.head.rotation.y * 0.22, -rig.head.rotation.z * 0.4);
      break;
    }

    case 'pawn_handover': {
      // Multi-phase reluctant laptop handover:
      // 0.00..0.18: hesitation breath & tiny pull-back
      // 0.18..0.58: slow painful push forward across counter
      // 0.58..1.00: reluctant release recoil & slumped shoulders!
      const hesitate = pulse(u, 0.0, 0.22);
      const push = easeInOutCubic(clamp01((u - 0.16) / 0.40));
      const release = easeOutCubic(clamp01((u - 0.62) / 0.30));

      rig.body.position.y = -release * 0.04 + breath * 0.4;
      rig.legL.rotation.x = -0.06;
      rig.legR.rotation.x = 0.10;
      setRot(rig.kneeL, 0.12, 0, 0);
      setRot(rig.kneeR, 0.10, 0, 0);

      rig.upperBody.rotation.x = 0.08 - hesitate * 0.06 + push * 0.18 + release * 0.08;
      setRot(rig.torsoPivot, 0.04 + push * 0.08, 0, Math.sin(t * 3.0) * 0.015 * release);

      // Both hands push forward, then tremble slightly and pull back slowly
      const ext = push * (1 - release * 0.45);
      rig.armL.rotation.x = -0.62 + hesitate * 0.14 - ext * 0.56;
      rig.armR.rotation.x = -0.62 + hesitate * 0.14 - ext * 0.56;
      rig.armL.rotation.z = 0.16;
      rig.armR.rotation.z = -0.16;
      setRot(rig.elbowL, -0.78 + ext * 0.46 - release * 0.35, 0, 0);
      setRot(rig.elbowR, -0.78 + ext * 0.46 - release * 0.35, 0, 0);
      setRot(rig.wristL, -0.25 * (1 - release), 0, 0);
      setRot(rig.wristR, -0.25 * (1 - release), 0, 0);
      setShrug(rig, hesitate * 0.04 - release * 0.05, hesitate * 0.04 - release * 0.05);

      rig.head.rotation.x = 0.18 + release * 0.14 + Math.sin(t * 3.2 + ph) * 0.03;
      rig.head.rotation.z = -0.06 - release * 0.05;
      addHairBounce(rig, push * 0.08 + release * 0.06, 0, 0);
      break;
    }

    case 'clerk_inspect': {
      // Timed milestones across rawU (instead of blindly waving cash from u = 0!):
      // 0.00..0.34: calm chin-stroke / attentive lean-in inspecting laptop
      // 0.34..0.58: brisk stamp thunk down with right forearm/wrist!
      // 0.58..1.00: slides cash forward cleanly toward customer!
      const inspect = clamp01(u / 0.35);
      const stampWin = pulse(u, 0.34, 0.58);
      const stampSnap = u >= 0.44 && u < 0.54 ? backOut(clamp01((u - 0.44) / 0.08), 1.9) : 0;
      const slideCash = easeInOutCubic(clamp01((u - 0.58) / 0.32));

      rig.upperBody.rotation.x = 0.08 + inspect * 0.10 + stampSnap * 0.08 - slideCash * 0.04;
      setRot(rig.torsoPivot, 0.04, -0.08 * inspect + slideCash * 0.06, 0);

      // Left hand rests steady examining laptop edge
      rig.armL.rotation.x = -0.68 - inspect * 0.14;
      rig.armL.rotation.z = 0.14;
      setRot(rig.elbowL, -0.78 + Math.sin(t * 3.8 + ph) * 0.05, 0, 0);
      setRot(rig.wristL, -0.15, 0, 0);

      // Right hand: chin-stroke -> stamp thunk -> smooth cash slide!
      if (u < 0.34) {
        rig.armR.rotation.x = -0.78;
        rig.armR.rotation.z = 0.08;
        setRot(rig.elbowR, -1.38 + Math.sin(t * 3.2) * 0.06, 0, 0);
        setRot(rig.wristR, 0.25, 0, 0);
      } else if (u < 0.58) {
        rig.armR.rotation.x = -0.82 - stampWin * 0.38 + stampSnap * 0.42;
        rig.armR.rotation.z = -0.08;
        setRot(rig.elbowR, -0.88 - stampWin * 0.22 + stampSnap * 0.52, 0, 0);
        setRot(rig.wristR, -0.22 + stampSnap * 0.48, 0, 0);
      } else {
        rig.armR.rotation.x = -0.65 - slideCash * 0.42;
        rig.armR.rotation.z = -0.10;
        setRot(rig.elbowR, -0.85 + slideCash * 0.55, 0, 0);
        setRot(rig.wristR, -0.18 * slideCash, 0, 0);
      }

      rig.head.rotation.x = 0.20 - slideCash * 0.16 + stampSnap * 0.06;
      rig.head.rotation.y = Math.sin(t * 2.0 + ph) * 0.10;
      addHairBounce(rig, stampSnap * 0.08, 0, 0);
      break;
    }

    case 'shop_walk': {
      // Buoyant payday mall strut: lively hip sway, lifted forearms carrying bags naturally!
      const { cyc, amp } = getGaitParams(t, dur, opts.moveDist, 7.2, 0.56, ph, spd);
      const swingL = Math.sin(cyc);
      const passWave = 0.5 - 0.5 * Math.cos(2 * cyc);
      const hipSway = swingL * 0.095;

      rig.legL.rotation.x = swingL * amp;
      rig.legR.rotation.x = -swingL * amp;
      setRot(rig.kneeL, clamp(Math.max(0, Math.sin(cyc + 0.55)) * 0.65 + 0.05, 0.04, 0.95), 0, 0);
      setRot(rig.kneeR, clamp(Math.max(0, Math.sin(cyc + Math.PI + 0.55)) * 0.65 + 0.05, 0.04, 0.95), 0, 0);
      setRot(rig.ankleL, -Math.sin(cyc - 0.35) * 0.26, 0, 0);
      setRot(rig.ankleR, -Math.sin(cyc + Math.PI - 0.35) * 0.26, 0, 0);

      // Bent forearms happily holding shopping bags slightly out from hips
      rig.armL.rotation.x = -0.22 - swingL * 0.18;
      rig.armR.rotation.x = -0.34 + swingL * 0.18;
      rig.armL.rotation.z = -0.22;
      rig.armR.rotation.z = 0.24;
      setRot(rig.elbowL, -0.78 - Math.abs(swingL) * 0.14, 0, 0);
      setRot(rig.elbowR, -0.92 + Math.abs(swingL) * 0.12, 0, 0);
      setRot(rig.wristL, Math.sin(cyc - 0.6) * 0.18, 0, 0);
      setRot(rig.wristR, -Math.sin(cyc - 0.6) * 0.20, 0, 0);

      rig.body.position.y = passWave * 0.13;
      rig.body.rotation.z = hipSway * 0.40;
      setRot(rig.hipPivot, 0, -swingL * 0.12, hipSway);
      rig.upperBody.rotation.x = -0.02 + passWave * 0.03;
      setRot(rig.torsoPivot, 0, swingL * 0.14, -hipSway * 0.85);

      rig.head.rotation.y = Math.sin(t * 2.8 + ph) * 0.16;
      rig.head.rotation.x = -0.06 + passWave * 0.04;
      rig.head.rotation.z = hipSway * 0.45;
      addHairBounce(rig, Math.sin(2 * cyc - 0.9) * 0.14, -swingL * 0.10, -hipSway * 0.9);
      break;
    }

    case 'shop_admire': {
      // Lifting shopping bag up with proud wrist tilt, admiring look, happy bounce!
      const lift = backOut(clamp01(u * 2.4), 1.45);
      const bob = Math.sin(t * 3.8 + ph);
      const admireTilt = Math.sin(t * 2.6 + ph) * 0.12;

      rig.body.position.y = Math.abs(bob) * 0.045;
      rig.legL.rotation.x = -0.06;
      rig.legR.rotation.x = 0.08;
      setRot(rig.kneeL, 0.10, 0, 0);
      setRot(rig.kneeR, 0.08, 0, 0);
      setRot(rig.hipPivot, 0, 0.08, -0.05 + bob * 0.03);

      rig.upperBody.rotation.z = 0.05 + bob * 0.03;
      setRot(rig.torsoPivot, -0.04, 0.10, -0.03);

      // Right arm lifts bag up & rotates wrist admiringly!
      rig.armR.rotation.x = -0.82 * lift - 0.15 + bob * 0.06;
      rig.armR.rotation.z = 0.24;
      setRot(rig.elbowR, -0.95 + admireTilt * 0.5, 0, 0);
      setRot(rig.wristR, -0.18 + admireTilt, admireTilt * 1.4, 0.12);

      // Left bag rests comfortably bent at waist
      rig.armL.rotation.x = -0.35 + Math.cos(t * 3.4 + ph) * 0.08;
      rig.armL.rotation.z = -0.20;
      setRot(rig.elbowL, -0.88, 0, 0);
      setRot(rig.wristL, Math.sin(t * 3.2 + ph) * 0.10, 0, 0);

      rig.head.rotation.y = 0.20 + admireTilt * 0.8;
      rig.head.rotation.x = -0.08 + bob * 0.04;
      rig.head.rotation.z = 0.07;
      addHairBounce(rig, bob * 0.08, -admireTilt * 0.4, 0.06);
      break;
    }

    case 'rage_throw': {
      // EXACTLY synced to CLOTHES_THROW_SCHEDULE launch windows!
      // Full weight transfer back-leg -> front-leg, torso wind-up twist, whipping elbow-wrist snap!
      const th = computeSyncedThrowPose(u, t, ph);
      const s = th.isBag ? 0 : th.handSign;
      const power = th.isBag ? 1.28 : 1.0;

      // Weight transfer from back leg (wind) into deep front lunge (whip)
      const lunge = -0.35 * th.wind + 1.15 * th.whip;
      rig.body.position.y = -Math.max(0, lunge) * 0.08 + th.postBreath * 0.3;
      rig.legL.rotation.x = -0.22 - lunge * 0.24;
      rig.legR.rotation.x = 0.24 + lunge * 0.16;
      setRot(rig.kneeL, 0.30 + Math.max(0, lunge) * 0.34, 0, 0);
      setRot(rig.kneeR, 0.20 + Math.max(0, -lunge) * 0.20, 0, 0);
      setRot(rig.ankleL, -0.14, 0, 0);
      setRot(rig.ankleR, 0.10, 0, 0);

      // Violent torso wind-up twist -> whip follow-through!
      const twist = th.isBag
        ? 0
        : (-0.54 * th.wind + 1.08 * th.whip) * s * (1 - th.settle * 0.50);
      setRot(rig.hipPivot, 0.10 * lunge, twist * 0.48, 0);
      rig.upperBody.rotation.x = (-0.24 * th.wind + 0.56 * th.whip * power) * (1 - th.settle * 0.40) + th.postBreath;
      rig.upperBody.rotation.y = twist * 0.62;
      setRot(rig.torsoPivot, 0.08 * th.whip, twist * 0.72, -0.10 * s * th.wind * (1 - th.whip));

      if (th.isBag) {
        // Two-handed overhead heave finale for the heavy duffel bag!
        const windArmX = -2.48 * th.wind;
        const armX = windArmX + (-0.52 - windArmX) * th.whip + th.settle * 0.36;
        const windElbX = -1.42 * th.wind;
        const elbowX = windElbX + (-0.08 - windElbX) * th.whip - th.settle * 0.30;
        rig.armL.rotation.x = armX;
        rig.armR.rotation.x = armX;
        rig.armL.rotation.z = -0.28;
        rig.armR.rotation.z = 0.28;
        setRot(rig.elbowL, elbowX, 0, 0);
        setRot(rig.elbowR, elbowX, 0, 0);
        setRot(rig.wristL, -0.52 * th.wind + 1.02 * th.whip, 0, 0);
        setRot(rig.wristR, -0.52 * th.wind + 1.02 * th.whip, 0, 0);
      } else if (s >= 0) {
        // Dominant right-hand whip throw: deep elbow cock-back -> explosive snap & wrist flick!
        const windArmX = -2.52 * th.wind;
        rig.armR.rotation.x = windArmX + (-0.42 - windArmX) * th.whip + th.settle * 0.26;
        rig.armR.rotation.z = 0.34 - 0.16 * th.whip;
        const windElbX = -1.48 * th.wind;
        setRot(rig.elbowR, windElbX + (-0.06 - windElbX) * th.whip, 0, -0.12 * th.whip);
        setRot(rig.wristR, -0.56 * th.wind + 1.15 * th.whip, 0, 0);
        // Dynamic counterbalance left arm sweeps across/low as right shoulder fires forward!
        rig.armL.rotation.x = -0.92 * th.wind + 0.96 * th.whip;
        rig.armL.rotation.z = -0.36;
        setRot(rig.elbowL, -1.08 + 0.36 * th.whip, 0, 0);
        setRot(rig.wristL, -0.18 + 0.32 * th.whip, 0, 0);
      } else {
        // Alternating left-hand whip throw
        const windArmX = -2.52 * th.wind;
        rig.armL.rotation.x = windArmX + (-0.42 - windArmX) * th.whip + th.settle * 0.26;
        rig.armL.rotation.z = -0.34 + 0.16 * th.whip;
        const windElbX = -1.48 * th.wind;
        setRot(rig.elbowL, windElbX + (-0.06 - windElbX) * th.whip, 0, 0.12 * th.whip);
        setRot(rig.wristL, -0.56 * th.wind + 1.15 * th.whip, 0, 0);
        // Dynamic counterbalance right arm sweeps low/back!
        rig.armR.rotation.x = -0.92 * th.wind + 0.96 * th.whip;
        rig.armR.rotation.z = 0.36;
        setRot(rig.elbowR, -1.08 + 0.36 * th.whip, 0, 0);
        setRot(rig.wristR, -0.18 + 0.32 * th.whip, 0, 0);
      }

      rig.head.rotation.x = -0.06 + th.whip * 0.10 * (1 - th.settle * 0.5);
      rig.head.rotation.y = -twist * 0.55;
      addHairBounce(rig, (-0.18 * th.wind + 0.40 * th.whip) * (1 - th.settle * 0.5), -twist * 0.3, 0);
      break;
    }

    case 'rage_point': {
      // Snap-lunge anticipation -> violent jab overshoot (backOut) -> held furious tremble -> re-stab accents!
      const antic = pulse(u, 0.0, 0.14);
      const jabIn = backOut(clamp01((u - 0.10) / 0.16), 2.1);
      // Secondary furious finger re-stabs synced across the shout
      const stab1 = pulse(u, 0.38, 0.56);
      const stab2 = pulse(u, 0.70, 0.88);
      const reStab = Math.max(stab1, stab2);
      const tremble = Math.sin(t * 42.0 + ph) * 0.032 * emo * jabIn;

      rig.body.position.y = -0.06 * jabIn + reStab * 0.04;
      rig.legL.rotation.x = -0.22 * jabIn - reStab * 0.08;
      rig.legR.rotation.x = 0.28 * jabIn;
      setRot(rig.kneeL, 0.32 * jabIn + reStab * 0.10, 0, 0);
      setRot(rig.kneeR, 0.16 * jabIn, 0, 0);
      setRot(rig.ankleL, -0.10, 0, 0);

      rig.upperBody.rotation.x = -0.08 * antic + 0.22 * jabIn + reStab * 0.06;
      rig.upperBody.rotation.y = 0.16 * antic - 0.20 * jabIn;
      setRot(rig.torsoPivot, 0.04, -0.10 * jabIn, tremble * 0.6);

      // Right arm violent snap-point straight at Anak!
      rig.armR.rotation.x = -0.60 * antic - 1.56 * jabIn - reStab * 0.14 + tremble;
      rig.armR.rotation.z = 0.10;
      setRot(rig.elbowR, -1.15 * antic - 0.08 * jabIn + reStab * 0.06, 0, 0);
      setRot(rig.wristR, 0.08 * jabIn - reStab * 0.18 + tremble * 2.0, 0, 0);

      // Left arm curled angrily into fist
      rig.armL.rotation.x = -0.45 * jabIn;
      rig.armL.rotation.z = -0.32;
      setRot(rig.elbowL, -1.18 * jabIn - reStab * 0.14, 0, 0);
      setShrug(rig, 0.04 * jabIn, 0.06 * jabIn);

      rig.head.rotation.x = -0.06 + reStab * 0.09 + tremble * 1.4;
      rig.head.rotation.y = 0.14 * jabIn;
      addHairBounce(rig, reStab * 0.14 + tremble * 1.6, 0, tremble);
      break;
    }

    case 'shock_recoil': {
      // Sharp pop-jump / lean-back recoil in first 0.25s -> flared forearms guarding chest -> trembling settle!
      const pop = pulse(localT, 0.0, 0.24);
      const snap = backOut(clamp01(localT / 0.18), 1.9);
      const settle = easeOutCubic(clamp01((localT - 0.22) / 0.55));
      const tremble = Math.sin(t * 36.0 + ph) * 0.022 * (1 - settle * 0.55);

      rig.body.position.y = pop * 0.15 - settle * 0.05;
      rig.legL.rotation.x = -0.26 * snap;
      rig.legR.rotation.x = 0.24 * snap;
      setRot(rig.kneeL, 0.34 * snap + settle * 0.10, 0, 0);
      setRot(rig.kneeR, 0.22 * snap, 0, 0);
      setRot(rig.ankleL, -0.14, 0, 0);
      setRot(rig.ankleR, -0.08, 0, 0);

      rig.upperBody.rotation.x = -0.20 * snap + settle * 0.06;
      rig.upperBody.rotation.z = tremble;
      setRot(rig.torsoPivot, -0.06 * snap, 0, tremble * 0.8);

      // Bent forearms guarding inward in front of chest / face (never flaring into co-actors!)
      rig.armL.rotation.x = -1.12 * snap + Math.sin(t * 7.0 + ph) * 0.05;
      rig.armR.rotation.x = -1.12 * snap - Math.sin(t * 7.0 + ph) * 0.05;
      rig.armL.rotation.z = 0.18;
      rig.armR.rotation.z = -0.18;
      setRot(rig.elbowL, -1.05 * snap, 0, 0);
      setRot(rig.elbowR, -1.05 * snap, 0, 0);
      setRot(rig.wristL, -0.38 * snap, 0, 0);
      setRot(rig.wristR, -0.38 * snap, 0, 0);
      setShrug(rig, 0.08 * snap, 0.08 * snap);

      rig.head.rotation.x = -0.10 * snap + settle * 0.08;
      rig.head.rotation.y = tremble * 2.4;
      addHairBounce(rig, -0.20 * pop + tremble * 1.5, 0, tremble);
      break;
    }

    case 'crouch_cry': {
      // REAL knee-bent crouch (feet firmly grounded at y = 0!), curled spine,
      // hands wiping/shielding eyes via bent elbows/wrists, rhythmic heaving sobs!
      const drop = easeOutCubic(clamp01(u * 2.4));
      const sob = Math.sin(t * 8.2 + ph);
      const sobCatch = Math.pow(Math.max(0, sob), 2.0);
      const shake = Math.sin(t * 28.0 + ph) * 0.012;

      // Exact FK grounding: thigh=-1.24, knee=+1.92, ankle=-0.68 -> hip reach=0.605 -> body.y=-0.415!
      rig.body.position.y = -0.415 * (0.65 + 0.35 * drop) + sobCatch * 0.018;
      rig.legL.rotation.x = -1.24;
      setRot(rig.kneeL, 1.92, 0, 0);
      setRot(rig.ankleL, -0.68, 0, 0);

      rig.legR.rotation.x = -0.36;
      setRot(rig.kneeR, 1.80, 0, 0);
      setRot(rig.ankleR, -0.78, 0, 0);

      setRot(rig.hipPivot, 0.14, 0, 0);
      rig.upperBody.rotation.x = 0.34 + sobCatch * 0.07;
      setRot(rig.torsoPivot, 0.16 + sobCatch * 0.05, shake, 0);

      // Hands wiping eyes / framing crying face (verified FK: ±0.268m headLocal vs old ±0.562m!)
      rig.armL.rotation.x = -1.42 + sob * 0.05;
      rig.armR.rotation.x = -1.42 - sob * 0.05;
      rig.armL.rotation.z = 0.28;
      rig.armR.rotation.z = -0.28;
      setRot(rig.elbowL, -1.05 - sobCatch * 0.12, 0.0, 1.02);
      setRot(rig.elbowR, -1.05 - sobCatch * 0.12, 0.0, -1.02);
      setRot(rig.wristL, 0.24 + sob * 0.10, 0, 0);
      setRot(rig.wristR, 0.24 - sob * 0.10, 0, 0);
      setShrug(rig, 0.06 + sobCatch * 0.05, 0.06 + sobCatch * 0.05);

      rig.head.rotation.x = 0.22 + sobCatch * 0.08;
      rig.head.rotation.z = Math.sin(t * 3.8 + ph) * 0.075 + shake;
      addHairBounce(rig, 0.10 + sobCatch * 0.09, 0, rig.head.rotation.z * 0.6);
      break;
    }

    case 'idle_talk':
    default: {
      // Natural asymmetric contrapposto stance: weight on one hip, breathing chest,
      // calm glances when talk == 0 (NO phantom wagging!), expressive beats when speaking!
      const sway = microShift * 0.032;
      const gBeat = Math.sin(t * 6.2 + ph) * talk;
      const gSub = Math.cos(t * 4.1 + ph) * talk;

      rig.body.position.y = breath * 0.45;
      rig.legL.rotation.x = -0.04;
      rig.legR.rotation.x = 0.07;
      setRot(rig.kneeL, 0.08, 0, 0);
      setRot(rig.kneeR, 0.04, 0, 0);
      setRot(rig.hipPivot, 0, sway * 0.8, 0.035 + sway);

      rig.upperBody.rotation.x = 0.02 + talk * 0.045 + breath * 0.4;
      rig.upperBody.rotation.z = -0.025 - sway * 0.8;
      setRot(rig.torsoPivot, breathLag * 0.6, sway * 1.1, 0);

      // Right hand leads conversational beats; stays softly relaxed when silent
      rig.armR.rotation.x = -0.10 - 0.36 * talk + gBeat * 0.26;
      rig.armR.rotation.z = 0.07 + 0.10 * talk;
      setRot(rig.elbowR, -0.20 - 0.72 * talk - gBeat * 0.18, 0, 0);
      setRot(rig.wristR, -0.06 - gBeat * 0.22, 0, 0);

      // Left hand balances asymmetrically
      rig.armL.rotation.x = -0.06 - 0.20 * talk - gSub * 0.20;
      rig.armL.rotation.z = -0.07 - 0.08 * talk;
      setRot(rig.elbowL, -0.16 - 0.56 * talk + gSub * 0.16, 0, 0);
      setRot(rig.wristL, -0.04 + gSub * 0.18, 0, 0);

      // Calm glances when quiet, natural nods when talking
      rig.head.rotation.y = Math.sin(t * 1.7 + ph) * (0.08 + talk * 0.08);
      rig.head.rotation.x = Math.sin(t * 4.9 + ph) * 0.055 * talk + breathLag * 0.5;
      rig.head.rotation.z = -sway * 0.6;
      addHairBounce(rig, breathLag * 0.8, -rig.head.rotation.y * 0.16, sway * 0.5);
      break;
    }
  }

  // Optional per-shot overrides (additive so acting stays alive!)
  if (opts.headYaw !== undefined) rig.head.rotation.y += opts.headYaw;
  if (opts.headPitch !== undefined) rig.head.rotation.x += opts.headPitch;
}

// Contract alias matching PROJECT.md § Interface Contracts #3
export function applyAction(rig, preset, t, opts = {}) {
  return applyActionPose(rig, preset, t, opts);
}
