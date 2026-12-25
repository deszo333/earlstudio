/**
 * Earl Studio — Reusable Procedural Acting & Skeletal Animation Engine for r6_v4 rigs.
 * Eliminates stiff "PowerPoint mannequin" poses across EVERY future story & genre!
 *
 * Usage:
 *   applyActionPose(character, 'walk', t, { phase: 0, progress: u, talk: 0.7, speed: 1.0 });
 */

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function resetRig(rig) {
  rig.body.position.set(0, 0, 0);
  rig.body.rotation.set(0, 0, 0);
  rig.upperBody.position.set(0, rig.baseLh, 0);
  rig.upperBody.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.armL.rotation.set(0, 0, -0.05);
  rig.armR.rotation.set(0, 0, 0.05);
  rig.legL.rotation.set(0, 0, 0);
  rig.legR.rotation.set(0, 0, 0);
}

/**
 * Applies rich continuous animation to any buildR6V4() character.
 * @param {THREE.Group} charRoot - Group returned by buildR6V4
 * @param {string} action - Action preset name
 * @param {number} t - Global episode time (seconds)
 * @param {object} opts - { progress (0..1), talk (0..1), speed, dir, headYaw, headPitch }
 */
export function applyActionPose(charRoot, action = 'idle_talk', t = 0, opts = {}) {
  const rig = charRoot?.userData?.rig;
  if (!rig) return;
  resetRig(rig);

  const u = clamp01(opts.progress ?? 0);
  const talk = opts.talk ?? 0;
  const spd = opts.speed ?? 1.0;
  const breath = Math.sin(t * 2.8) * 0.025;

  switch (action) {
    case 'walk': {
      const cyc = t * 7.5 * spd;
      const swing = Math.sin(cyc);
      rig.legL.rotation.x = swing * 0.62;
      rig.legR.rotation.x = -swing * 0.62;
      rig.armL.rotation.x = -swing * 0.52;
      rig.armR.rotation.x = swing * 0.52;
      rig.armL.rotation.z = -0.10;
      rig.armR.rotation.z = 0.10;
      rig.body.position.y = Math.abs(Math.sin(cyc)) * 0.10;
      rig.upperBody.rotation.x = 0.07;
      rig.upperBody.rotation.y = Math.cos(cyc) * 0.08;
      rig.head.rotation.y = Math.sin(t * 2.1) * 0.12;
      break;
    }

    case 'walk_sad': {
      // Heavy, exhausted walk with slumped shoulders & head down
      const cyc = t * 4.8 * spd;
      const swing = Math.sin(cyc);
      rig.legL.rotation.x = swing * 0.42;
      rig.legR.rotation.x = -swing * 0.42;
      rig.armL.rotation.x = -swing * 0.25 + 0.14;
      rig.armR.rotation.x = swing * 0.25 + 0.14;
      rig.body.position.y = Math.abs(Math.sin(cyc)) * 0.05;
      rig.upperBody.rotation.x = 0.20 + breath;
      rig.head.rotation.x = 0.26 + Math.sin(t * 1.9) * 0.05;
      rig.head.rotation.z = Math.sin(cyc) * 0.05;
      break;
    }

    case 'run': {
      const cyc = t * 13.0 * spd;
      const swing = Math.sin(cyc);
      rig.legL.rotation.x = swing * 0.92;
      rig.legR.rotation.x = -swing * 0.92;
      rig.armL.rotation.x = -swing * 0.95 - 0.3;
      rig.armR.rotation.x = swing * 0.95 - 0.3;
      rig.body.position.y = Math.abs(Math.sin(cyc)) * 0.18;
      rig.upperBody.rotation.x = 0.28;
      rig.upperBody.rotation.y = Math.cos(cyc) * 0.14;
      break;
    }

    case 'sneak_peek': {
      // Crouched sneaking behind doorframe, leaning out & gripping edge!
      const lean = Math.sin(t * 2.2) * 0.08 + 0.28 * u;
      rig.body.position.y = -0.18;
      rig.legL.rotation.x = -0.35;
      rig.legR.rotation.x = 0.25;
      rig.upperBody.rotation.x = 0.24;
      rig.upperBody.rotation.z = -(0.16 + lean * 0.45);
      rig.armR.rotation.x = -1.15; // hand resting on doorframe
      rig.armR.rotation.z = 0.35;
      rig.armL.rotation.x = -0.35;
      rig.armL.rotation.z = -0.25;
      rig.head.rotation.y = 0.22 + Math.sin(t * 1.8) * 0.12;
      rig.head.rotation.z = 0.14;
      break;
    }

    case 'flirt_affair': {
      // Leaning toward affair partner, laughing, gesturing playfully, holding phone/drink!
      const sway = Math.sin(t * 3.4);
      rig.upperBody.rotation.z = (opts.side ?? 1) * (0.14 + sway * 0.05);
      rig.upperBody.rotation.y = (opts.side ?? 1) * 0.18;
      rig.upperBody.rotation.x = 0.08;
      rig.armR.rotation.x = -0.95 + Math.sin(t * 5.2) * 0.22;
      rig.armR.rotation.z = 0.32;
      rig.armL.rotation.x = -0.55 + Math.cos(t * 4.1) * 0.18;
      rig.armL.rotation.z = -0.22;
      rig.head.rotation.y = (opts.side ?? 1) * 0.28 + Math.sin(t * 2.6) * 0.08;
      rig.head.rotation.x = -0.06 + Math.sin(t * 6.5) * 0.06; // laughing bob
      rig.body.position.y = Math.abs(Math.sin(t * 3.4)) * 0.04;
      break;
    }

    case 'caught_freeze': {
      // Caught red-handed! Jumps back, hides phone behind back, guilty head dart!
      const jolt = Math.exp(-u * 6) * Math.sin(u * 28) * 0.12;
      rig.body.position.y = Math.max(0, Math.sin(clamp01(u * 3) * Math.PI) * 0.16);
      rig.upperBody.rotation.x = -0.10 + jolt;
      rig.upperBody.rotation.y = -0.22 + u * 0.28;
      rig.armR.rotation.x = 0.72; // hiding phone behind back!
      rig.armR.rotation.z = 0.30;
      rig.armL.rotation.x = -0.85; // defensive raised palm
      rig.armL.rotation.z = -0.35;
      rig.head.rotation.y = -0.35 + Math.sin(t * 8) * 0.08;
      break;
    }

    case 'work_type': {
      // Seated at office desk typing furiously, leaning into dual monitors!
      rig.body.position.y = -0.42;
      rig.legL.rotation.x = -1.35;
      rig.legR.rotation.x = -1.35;
      rig.upperBody.rotation.x = 0.18 + Math.sin(t * 2.5) * 0.04;
      // Fast alternating typing arms!
      rig.armL.rotation.x = -1.18 + Math.sin(t * 24) * 0.10;
      rig.armR.rotation.x = -1.18 + Math.cos(t * 24) * 0.10;
      rig.armL.rotation.z = 0.18;
      rig.armR.rotation.z = -0.18;
      // Looking between dual monitors + occasional stressed sigh
      rig.head.rotation.y = Math.sin(t * 1.9) * 0.24;
      rig.head.rotation.x = 0.14 + Math.sin(t * 3.8) * 0.04;
      break;
    }

    case 'study_write': {
      // Younger sibling seated at dining table writing in notebook, then looking up smiling!
      rig.body.position.y = -0.42;
      rig.legL.rotation.x = -1.32;
      rig.legR.rotation.x = -1.32;
      rig.upperBody.rotation.x = 0.24;
      rig.armR.rotation.x = -1.05 + Math.sin(t * 14) * 0.08; // writing motion
      rig.armR.rotation.z = -0.22 + Math.cos(t * 14) * 0.08;
      rig.armL.rotation.x = -0.95; // holding notebook steady
      rig.armL.rotation.z = 0.24;
      rig.head.rotation.x = 0.28 - u * 0.22; // looks up warmly
      rig.head.rotation.y = Math.sin(t * 2.0) * 0.16;
      break;
    }

    case 'think_worry': {
      // Hand raised to chin / temple, head slowly shaking while memory bubble floats overhead!
      rig.upperBody.rotation.x = 0.08 + breath;
      rig.armR.rotation.x = -1.85;
      rig.armR.rotation.z = -0.42; // hand to chin/cheek
      rig.armL.rotation.x = -0.55; // crossed arm support
      rig.armL.rotation.z = 0.45;
      rig.head.rotation.y = Math.sin(t * 2.6) * 0.20;
      rig.head.rotation.z = Math.sin(t * 1.7) * 0.10;
      rig.head.rotation.x = -0.06 + Math.sin(t * 2.1) * 0.05;
      break;
    }

    case 'pawn_handover': {
      // Reluctantly sliding beloved laptop across pawnshop counter with both hands!
      const push = clamp01(u * 1.25);
      rig.upperBody.rotation.x = 0.10 + push * 0.18;
      rig.armL.rotation.x = -0.90 - push * 0.52;
      rig.armR.rotation.x = -0.90 - push * 0.52;
      rig.armL.rotation.z = 0.18;
      rig.armR.rotation.z = -0.18;
      rig.head.rotation.x = 0.22 + Math.sin(t * 3.0) * 0.04;
      rig.head.rotation.z = -0.08;
      break;
    }

    case 'clerk_inspect': {
      // Pawnshop clerk inspecting laptop & handing over PHP bills
      rig.upperBody.rotation.x = 0.12;
      rig.armL.rotation.x = -1.05 + Math.sin(t * 6) * 0.10;
      rig.armR.rotation.x = -0.85 - clamp01(u * 1.3) * 0.45; // extending cash
      rig.armR.rotation.z = -0.12;
      rig.head.rotation.x = 0.18 - u * 0.16;
      rig.head.rotation.y = Math.sin(t * 2.2) * 0.12;
      break;
    }

    case 'shop_walk': {
      // Happy bouncy payday stride swinging shopping bags!
      const cyc = t * 7.8 * spd;
      const swing = Math.sin(cyc);
      rig.legL.rotation.x = swing * 0.60;
      rig.legR.rotation.x = -swing * 0.60;
      // Holding bags slightly out and bouncing joyfully
      rig.armL.rotation.x = -0.32 - swing * 0.24;
      rig.armR.rotation.x = -0.58 + swing * 0.20;
      rig.armL.rotation.z = -0.22;
      rig.armR.rotation.z = 0.26;
      rig.body.position.y = Math.abs(Math.sin(cyc)) * 0.14;
      rig.upperBody.rotation.z = swing * 0.06;
      rig.head.rotation.y = Math.sin(t * 3.2) * 0.18;
      rig.head.rotation.x = -0.06;
      break;
    }

    case 'shop_admire': {
      // Holding new shopping bag up happily and smiling!
      rig.armR.rotation.x = -1.35 + Math.sin(t * 5.0) * 0.14;
      rig.armR.rotation.z = 0.22;
      rig.armL.rotation.x = -0.45 + Math.sin(t * 3.8) * 0.10;
      rig.armL.rotation.z = -0.18;
      rig.upperBody.rotation.z = Math.sin(t * 3.0) * 0.06;
      rig.head.rotation.y = 0.22 + Math.sin(t * 2.5) * 0.10;
      rig.body.position.y = Math.abs(Math.sin(t * 4.0)) * 0.05;
      break;
    }

    case 'rage_throw': {
      // Aggressive cyclic wind-up & hurl of clothes out the front door!
      const cyc = (t * 2.2) % 1.0;
      const wind = cyc < 0.45 ? (cyc / 0.45) : (1 - (cyc - 0.45) / 0.55);
      const snap = cyc >= 0.45 ? clamp01((cyc - 0.45) * 4.5) : 0;
      rig.upperBody.rotation.y = -0.45 * wind + 0.55 * snap;
      rig.upperBody.rotation.x = 0.16 + snap * 0.22;
      rig.armR.rotation.x = -2.45 * wind - 0.85 * snap; // overhead throw arc!
      rig.armR.rotation.z = 0.35;
      rig.armL.rotation.x = -0.95;
      rig.armL.rotation.z = -0.30;
      rig.legL.rotation.x = -0.28;
      rig.legR.rotation.x = 0.32;
      rig.head.rotation.x = -0.05;
      rig.head.rotation.y = -rig.upperBody.rotation.y * 0.5;
      break;
    }

    case 'rage_point': {
      // Furious pointing finger & shouting forward!
      const jab = Math.sin(t * 14) * 0.18;
      rig.upperBody.rotation.x = 0.22 + Math.sin(t * 10) * 0.04;
      rig.upperBody.rotation.y = -0.18;
      rig.armR.rotation.x = -1.55 + jab; // jabbing point straight at Anak!
      rig.armR.rotation.z = 0.10;
      rig.armL.rotation.x = -0.65 - jab * 0.5;
      rig.armL.rotation.z = -0.35;
      rig.head.rotation.x = -0.08 + Math.sin(t * 16) * 0.06;
      rig.head.rotation.y = 0.14;
      rig.body.position.y = Math.abs(Math.sin(t * 10)) * 0.04;
      break;
    }

    case 'shock_recoil': {
      // Flinching back with both hands raised defensively!
      const tremble = Math.sin(t * 36) * 0.025;
      rig.upperBody.rotation.x = -0.14;
      rig.upperBody.rotation.z = tremble;
      rig.armL.rotation.x = -1.35 + Math.sin(t * 8) * 0.08;
      rig.armR.rotation.x = -1.35 - Math.sin(t * 8) * 0.08;
      rig.armL.rotation.z = -0.42;
      rig.armR.rotation.z = 0.42;
      rig.legL.rotation.x = -0.22;
      rig.legR.rotation.x = 0.22;
      rig.head.rotation.y = tremble * 2.5;
      break;
    }

    case 'crouch_cry': {
      // Kneeling/crouched by thrown clothes on night street, hands near chest/face, heaving sobs!
      const sob = Math.sin(t * 8.5);
      rig.body.position.y = -0.45;
      rig.legL.rotation.x = -1.15;
      rig.legR.rotation.x = 0.65;
      rig.upperBody.rotation.x = 0.34 + sob * 0.05;
      rig.armL.rotation.x = -1.45 + sob * 0.08;
      rig.armR.rotation.x = -1.45 - sob * 0.08;
      rig.armL.rotation.z = 0.40;
      rig.armR.rotation.z = -0.40;
      rig.head.rotation.x = 0.22 + sob * 0.06;
      rig.head.rotation.z = Math.sin(t * 4.0) * 0.07;
      break;
    }

    case 'idle_talk':
    default: {
      // Alive conversational acting: weight shift, speech-driven hand gestures, natural head nod!
      const gWave = Math.sin(t * 6.5) * talk;
      rig.body.position.y = breath * 0.5;
      rig.upperBody.rotation.z = Math.sin(t * 1.6) * 0.04;
      rig.upperBody.rotation.x = 0.03 + talk * 0.05;
      rig.armL.rotation.x = -0.28 * talk - gWave * 0.38;
      rig.armR.rotation.x = -0.42 * talk + gWave * 0.42;
      rig.armL.rotation.z = -0.10 - 0.14 * talk;
      rig.armR.rotation.z = 0.10 + 0.14 * talk;
      rig.head.rotation.y = Math.sin(t * 2.3) * 0.12;
      rig.head.rotation.x = Math.sin(t * 5.2) * 0.05 * talk;
      break;
    }
  }

  // Optional per-shot overrides
  if (opts.headYaw !== undefined) rig.head.rotation.y += opts.headYaw;
  if (opts.headPitch !== undefined) rig.head.rotation.x += opts.headPitch;
}
