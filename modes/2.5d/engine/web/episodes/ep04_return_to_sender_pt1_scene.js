/**
 * Earl Studio (2.5D Mode) — EP04 Part 1 ("Ang Mabigat na Kahon") Scene Director (Engine v5.1)
 *
 * 15 locked script cuts (25 sub-shots <= 5.05s each, 74.998s total) across 3 reusable sets:
 *   - `street_porch`: Subdivision Street & Kuya Dan's Porch (Cuts 01–05)
 *   - `garage`:       Narrator's Concrete Driveway & Cluttered Garage (Cuts 06–12, 14–15)
 *   - `hallway`:      Narrator's Dim Living Room / Indoor Hallway (Cut 13)
 *
 * Consumes `createEpisodeRuntime25D()` (`../core/runtime_25d.js`) for automatic 21-gate QA,
 * `buildEP04Sets(guard)` for E3 sets/props/emitters, `buildEP04CastSpecs()` & `EP04_ACTING`
 * for H1_p1p4_bold weight/acting physics, and `createSceneStateLedger()` for continuity.
 */
import { createEpisodeRuntime25D } from '../core/runtime_25d.js';
import { createSceneStateLedger } from '../core/scene_state_ledger_25d.js';
import { buildEP04CastSpecs, EP04_ACTING } from './ep04_return_to_sender_cast.js';
import { buildEP04Sets, EP04_SET_LIGHT_PRESETS } from './ep04_return_to_sender_pt1_sets.js';

const sceneLedger = createSceneStateLedger({
  locations: {
    street_porch: {
      isInterior: false,
      floorType: 'subdivision_asphalt_porch',
      windowSide: 'right',
      windowType: 'shuttered',
    },
    garage: {
      isInterior: true,
      floorType: 'concrete_slab',
      windowSide: 'none',
      windowType: 'none',
    },
    hallway: {
      isInterior: true,
      floorType: 'machuca_tile_living',
      windowSide: 'none',
      windowType: 'none',
    },
  },
  propTimeline: {
    duffelBag: { equippedAt: 0.00, unequippedAt: 4.80 },
    spareKey: { equippedAt: 2.15, unequippedAt: 4.80 },
    utilityBills: { revealAt: 4.75, removedAt: 10.20 },
    boxPorch: { revealAt: 10.15, removedAt: 26.85 },
    utilityCutter: { equippedAt: 63.80, unequippedAt: 68.90 },
  },
  beatLocationLocks: [
    { start: 0.00, end: 26.80, expectedSet: 'street_porch', beat: 'Cuts 01-05: Gate key handoff, bills, giant porch box, street carry' },
    { start: 26.80, end: 56.80, expectedSet: 'garage', beat: 'Cuts 06-12: Driveway strain, kick/slip/crack, roll-up lift, corner storage' },
    { start: 56.80, end: 63.80, expectedSet: 'hallway', beat: 'Cut 13: Foul smell & buzzing flies in dim hallway' },
    { start: 63.80, end: 74.998, expectedSet: 'garage', beat: 'Cuts 14-15: Cutting box tape & reverse inside-box POV horror reveal' },
  ],
});

let builtEnv = null;

function clearHandAttachment(prop) {
  if (!prop) return;
  prop.userData.attachedToHand = false;
  delete prop.userData._handAttachment;
}

createEpisodeRuntime25D({
  title: 'ANG MABIGAT NA KAHON',
  partPillHtml: '<span>PART 1</span> · Ang Mabigat na Kahon',
  castSpecs: buildEP04CastSpecs(),
  sceneLedger,
  setLightPresets: EP04_SET_LIGHT_PRESETS,
  dangerWords: [
    'return', 'sender', 'bigat', 'bato', 'sumabit', 'kalawanging', 'nadulas',
    'bumagsak', 'lagutok', 'langitngit', 'nakalimutan', 'umalingasaw',
    'nakakasulasok', 'amoy', 'bulok', 'karne', 'buksan', 'karton',
    'napaatras', 'loob',
  ],
  // Cut 15 ends with full-animation hard cut to black (`cutToBlackAtU: 0.86`, ZERO text card)
  endCard: null,

  buildSets: (guard) => {
    builtEnv = buildEP04Sets(guard);
    return builtEnv.sets;
  },

  getActiveEmitters: (ctx) => {
    if (!builtEnv) return [];
    const ems = builtEnv.lightRig.getActiveEmitters(ctx);
    if (ctx.sh.id === 'S12' || ctx.sh.id === 'S15a' || ctx.sh.id === 'S15b') {
      ems.push({
        name: 'garage_moon_wall_bounce',
        type: 'point',
        pos: ctx.sh.id === 'S12' ? [0.35, 2.15, -4.85] : (ctx.sh.id === 'S15b' ? [0.0, 3.05, -1.35] : [0.0, 2.6, -0.4]),
        color: 0x88a4cc,
        intensity: ctx.sh.id === 'S12' ? 3.4 : (ctx.sh.id === 'S15b' ? 2.4 : 2.6),
        range: ctx.sh.id === 'S15b' ? 6.5 : 13.0,
        on: true,
      });
    }
    return ems;
  },

  onFrameBeforeActors: (ctx) => {
    if (!builtEnv) return;
    const { t, sh, rawU, u, lerp, smooth, clamp01, spatialGuard } = ctx;
    builtEnv.updateForShot(ctx);
    const {
      boxPorch,
      boxGarage,
      rollUpDoor,
      utilityBills,
      duffelBag,
      spareKey,
      utilityCutter,
      dustMotes,
    } = builtEnv.props;

    if (sh.set === 'street_porch') {
      duffelBag.visible = sh.id === 'S01a' || sh.id === 'S01b';
      spareKey.visible = sh.id === 'S01b';

      const showBills = sh.id === 'S02a' || sh.id === 'S02b' || sh.id === 'S02c';
      utilityBills.visible = showBills;
      if (!showBills) {
        clearHandAttachment(utilityBills);
      } else if (sh.id === 'S02a') {
        utilityBills.position.set(-0.08, lerp(0.84, 0.98, u), -0.20);
        utilityBills.rotation.set(0, 0, 0);
      } else if (sh.id === 'S02b') {
        utilityBills.position.set(-0.08, lerp(0.98, 1.14, u), lerp(-0.20, 0.08, u));
        utilityBills.rotation.set(-0.18 * u, 0.12 * u, 0);
      } else if (sh.id === 'S02c') {
        utilityBills.position.set(lerp(-0.08, -0.04, u), lerp(1.14, 1.18, u), lerp(0.08, 0.22, u));
        utilityBills.rotation.set(-0.18, lerp(0.12, -0.10, u), lerp(0, 0.06, u));
      }

      const showPorchBox = ['S03a', 'S03b', 'S04a', 'S04b', 'S05a', 'S05b'].includes(sh.id);
      boxPorch.visible = showPorchBox;
      if (!['S05a', 'S05b'].includes(sh.id)) {
        clearHandAttachment(boxPorch);
        boxPorch.position.set(-0.22, 0.22, -3.12);
        boxPorch.rotation.set(0, 0.09, 0);
      }
    } else if (sh.set === 'garage') {
      utilityCutter.visible = sh.id === 'S14';
      if (sh.id !== 'S14') clearHandAttachment(utilityCutter);

      const isBoxHeld = sh.id === 'S06' || sh.id === 'S07' || sh.id === 'S08';
      boxGarage.visible = true;
      if (!isBoxHeld) {
        clearHandAttachment(boxGarage);
      }

      if (sh.id === 'S08' && rawU > 0.38) {
        const rattle = Math.sin(t * 46) * 0.014 * Math.exp(-(rawU - 0.38) * 7.5);
        rollUpDoor.userData.setJamTilt(-0.08 + rattle);
      } else if (sh.id === 'S09a') {
        const dented = rawU >= 0.05;
        boxGarage.userData.setDented(dented);
        const rollU = smooth(clamp01((rawU - 0.03) / 0.36));
        boxGarage.position.set(lerp(-0.04, 0.08, rollU), 0.02, lerp(1.12, 1.38, rollU));
        boxGarage.rotation.set(0, 0.14, lerp(-0.32, -Math.PI * 0.5, rollU));
        spatialGuard.snapToFloor(boxGarage, 0.02);
        dustMotes.visible = rawU >= 0.03 && rawU <= 0.72;
        // Keep impact dust behind narrator plane (z=0.55) so FX never washes across actor
        dustMotes.position.set(0.32, 0.04, 0.35);
      } else if (sh.id === 'S09b') {
        boxGarage.userData.setDented(true);
        boxGarage.position.set(0.08, 0.02, 1.38);
        boxGarage.rotation.set(0, 0.14, -Math.PI * 0.5);
        spatialGuard.snapToFloor(boxGarage, 0.02);
      } else if (sh.id === 'S10') {
        boxGarage.userData.setDented(true);
        boxGarage.position.set(0.46, 0.02, 1.52);
        boxGarage.rotation.set(0, -0.34, 0);
        spatialGuard.snapToFloor(boxGarage, 0.02);
      } else if (sh.id === 'S11') {
        boxGarage.userData.setDented(true);
        boxGarage.position.set(1.05, 0.02, 1.25);
        boxGarage.rotation.set(0, -0.24, 0);
        spatialGuard.snapToFloor(boxGarage, 0.02);
        const pry = EP04_ACTING.evalRollUpPry(rawU, t);
        rollUpDoor.userData.setOpenAmount(lerp(0.06, 0.85, pry.doorLiftU));
        rollUpDoor.userData.setJamTilt(-0.08 * (1 - pry.doorLiftU));
      } else if (sh.id === 'S12') {
        boxGarage.userData.setDented(true);
        boxGarage.position.set(1.25, 0.03, -4.25);
        boxGarage.rotation.set(0, -0.28, 0);
        spatialGuard.snapToFloor(boxGarage, 0.03);
        const closeU = smooth(clamp01((rawU - 0.72) / 0.25));
        rollUpDoor.userData.setOpenAmount(lerp(0.85, 0.08, closeU));
      } else if (sh.id === 'S14') {
        boxGarage.userData.setDented(true);
        boxGarage.userData.setStained(true);
        boxGarage.position.set(0.14, 0.03, -3.45);
        boxGarage.rotation.set(0, -0.18, 0);
        spatialGuard.snapToFloor(boxGarage, 0.03);
        const slice = EP04_ACTING.evalCutterSlice(rawU);
        boxGarage.userData.setTapeCut(slice.sliceU);
      } else if (sh.id === 'S15a' || sh.id === 'S15b') {
        boxGarage.userData.setDented(true);
        boxGarage.userData.setStained(true);
        boxGarage.userData.setTapeCut(1.0);
        boxGarage.userData.setInteriorMode(true);
        boxGarage.position.set(0.0, 0.03, -4.55);
        boxGarage.rotation.set(0, 0, 0);
        spatialGuard.snapToFloor(boxGarage, 0.03);
      }

      // Calibrated garage rim & door bounce lighting so Narrator's dark hair stays crisp against metal door & concrete walls
      if (['S06', 'S08', 'S09a', 'S09b', 'S10', 'S11'].includes(sh.id)) {
        builtEnv.lightRig.garageBulbPivot.position.set(0.0, 4.85, -3.45);
        builtEnv.lightRig.garageDrivewayFill.position.set(-0.2, 2.2, 0.55);
        builtEnv.lightRig.garageDrivewayFill.intensity = 5.4;
        builtEnv.lightRig.garageDrivewayFill.distance = 12.5;
        if (sh.id === 'S11') {
          builtEnv.lightRig.garageInteriorKey.intensity = 6.2;
          builtEnv.lightRig.garageCornerBounce.intensity = 3.2;
        }
      } else if (sh.id === 'S12') {
        builtEnv.lightRig.garageBulbPivot.position.set(0.0, 4.85, -3.45);
        builtEnv.lightRig.garageDrivewayFill.position.set(0.6, 2.6, 2.8);
        builtEnv.lightRig.garageDrivewayFill.intensity = 2.8;
        builtEnv.lightRig.garageDrivewayFill.distance = 12.5;
        builtEnv.lightRig.garageMoonSpill.intensity = 4.2;
        builtEnv.lightRig.garageCornerBounce.position.set(0.35, 2.15, -4.85);
        builtEnv.lightRig.garageCornerBounce.intensity = 3.2;
      } else if (sh.id === 'S15a') {
        builtEnv.lightRig.garageBulbPivot.position.set(0.0, 4.85, -1.35);
        builtEnv.lightRig.garageDrivewayFill.position.set(0.0, 2.6, -0.4);
        builtEnv.lightRig.garageDrivewayFill.intensity = 2.6;
        builtEnv.lightRig.garageDrivewayFill.distance = 12.5;
        builtEnv.lightRig.garageCornerBounce.position.set(-1.8, 2.3, -4.4);
      } else if (sh.id === 'S15b') {
        builtEnv.lightRig.garageBulbPivot.position.set(0.0, 4.85, -1.35);
        builtEnv.lightRig.garageDrivewayFill.position.set(0.0, 3.05, -1.35);
        builtEnv.lightRig.garageDrivewayFill.intensity = 5.5;
        builtEnv.lightRig.garageDrivewayFill.distance = 6.5;
        builtEnv.lightRig.garageCornerBounce.position.set(-1.8, 2.3, -4.4);
      } else {
        builtEnv.lightRig.garageBulbPivot.position.set(0.0, 4.85, -3.45);
        builtEnv.lightRig.garageDrivewayFill.position.set(0.6, 2.6, 2.8);
        builtEnv.lightRig.garageDrivewayFill.intensity = 2.8;
        builtEnv.lightRig.garageDrivewayFill.distance = 12.5;
        builtEnv.lightRig.garageCornerBounce.position.set(-1.8, 2.3, -4.4);
      }
    } else if (sh.set === 'hallway') {
      if (sh.id === 'S13b') {
        builtEnv.lightRig.hallwayFill.intensity = 1.6;
        builtEnv.lightRig.hallwaySicklyLight.intensity = 5.2;
      } else {
        builtEnv.lightRig.hallwayFill.intensity = 3.4;
        builtEnv.lightRig.hallwaySicklyLight.intensity = 3.8;
      }
      const gradeEl = document.getElementById('grade');
      if (gradeEl) {
        gradeEl.style.background = 'linear-gradient(180deg, rgba(108,134,64,0.18), rgba(22,30,18,0.32))';
      }
    }
  },

  getActorPoseOverride: EP04_ACTING.getActorPoseOverride,

  onFrameAfterActors: (frameCtx) => {
    if (!builtEnv) return;
    EP04_ACTING.applyFrameActing(frameCtx);

    const { sh, rawU, dur, actors, spatialGuard } = frameCtx;
    const { boxPorch, boxGarage, duffelBag, spareKey, utilityCutter } = builtEnv.props;

    if (sh.id === 'S01a' || sh.id === 'S01b') {
      if (actors.kuya_dan?.visible) {
        // Kuya Dan stands on the left side of his gate looking right toward Narrator
        actors.kuya_dan.userData.patchPoseState({ lookX: 0.38 });
        spatialGuard.attachToActorHand(actors.kuya_dan, 'left', duffelBag, [0.02, -0.06, 0.04], [0, 0.12, 0]);
      }
      if (sh.id === 'S01b') {
        spareKey.scale.setScalar(1.75);
        const holder = (rawU < 0.62 || !actors.narrator?.visible) ? actors.kuya_dan : actors.narrator;
        if (holder?.visible) {
          spatialGuard.attachToActorHand(holder, 'right', spareKey, [0.02, -0.02, 0.06], [0.10, 0, -0.25]);
        }
      }
    } else if ((sh.id === 'S05a' || sh.id === 'S05b') && actors.narrator?.visible) {
      const carry = EP04_ACTING.evalHeavyCarryWalk(rawU, dur, { closeUp: false });
      spatialGuard.attachToActorTwoHands(actors.narrator, boxPorch, [0, -0.10, 0.12], [0, 0, carry.boxTiltZ]);
    } else if (sh.id === 'S06' && actors.narrator?.visible) {
      const carry = EP04_ACTING.evalHeavyCarryWalk(rawU, dur, { closeUp: true });
      spatialGuard.attachToActorTwoHands(actors.narrator, boxGarage, [0, -0.13, 0.12], [0, 0, carry.boxTiltZ]);
    } else if (sh.id === 'S07' && actors.narrator?.visible) {
      spatialGuard.attachToActorTwoHands(actors.narrator, boxGarage, [0, -0.10, 0.12], [0, 0, 0.02]);
    } else if (sh.id === 'S08' && actors.narrator?.visible) {
      const slip = EP04_ACTING.evalDoorKickAndSlip(rawU, { dur });
      spatialGuard.attachToActorTwoHands(
        actors.narrator,
        boxGarage,
        [0, -0.12, 0.12],
        [0.16 * slip.slipU, 0, -slip.boxSlipTiltRad],
      );
    } else if (sh.id === 'S12' && actors.narrator?.visible) {
      // Hold narrator planted during pickup (rawU < 0.34), then walk smoothly to exit point
      const walkU = rawU < 0.34 ? 0 : Math.min(1, (rawU - 0.34) / 0.66);
      const nx = 0.38 + (-0.15 - 0.38) * walkU;
      const nz = -4.15 + (-3.45 - -4.15) * walkU;
      actors.narrator.position.set(nx, 0.03, nz);
      spatialGuard.snapActorToSupport(actors.narrator, sh.set, { defaultY: 0.03 });
    } else if (sh.id === 'S14' && actors.narrator?.visible) {
      utilityCutter.scale.setScalar(1.45);
      const slice = EP04_ACTING.evalCutterSlice(rawU);
      spatialGuard.attachToActorHand(
        actors.narrator,
        'right',
        utilityCutter,
        [0.03, -0.05, 0.10],
        [-0.55, 0.25, -0.55],
      );
    } else if (sh.id === 'S15b' && actors.narrator?.visible) {
      const st = EP04_ACTING.evalStumbleBack(rawU, [0, 0.03, -2.15], [-0.18, 0.03, -1.55]);
      actors.narrator.position.set(st.pos[0], st.pos[1], st.pos[2]);
      actors.narrator.rotation.y = st.yaw;
      spatialGuard.snapActorToSupport(actors.narrator, sh.set, { defaultY: 0.03 });
    }
  },

  getTrackedProps: () => (builtEnv ? {
    duffelBag: builtEnv.props.duffelBag,
    spareKey: builtEnv.props.spareKey,
    utilityBills: builtEnv.props.utilityBills,
    boxPorch: builtEnv.props.boxPorch,
    utilityCutter: builtEnv.props.utilityCutter,
  } : {}),
});
