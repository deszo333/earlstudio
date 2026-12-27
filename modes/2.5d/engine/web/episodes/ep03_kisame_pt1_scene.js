/**
 * Earl Studio (2.5D Mode) — EP03 Part 1 "Ang Mantsa sa Kisame" Scene Director (Engine v5)
 *
 * Consumes the shared `createEpisodeRuntime25D()` harness (`../core/runtime_25d.js`) so ALL
 * 21 Engine v5 forensic QA gates, motivated dark-room fill caps, emitter actor shading,
 * deictic world-vector IK, safe-zone captions, sanitized end cards, and head-rim sampling
 * are inherited automatically with zero copy-paste boilerplate.
 */
import { createEpisodeRuntime25D } from '../core/runtime_25d.js';
import { createSceneStateLedger } from '../core/scene_state_ledger_25d.js';
import { KISAME_CAST } from './ep03_kisame_cast.js';
import {
  buildAncestralLivingRoomSet,
  buildHallwayTableRevealSet,
  buildHiddenAtticRoomSet,
  buildNightBedroomPovSet,
  buildSketchMacroTableSet,
  buildUpstairsHallwaySet,
} from './ep03_kisame_pt1_sets.js';

// Persistent Deterministic Scene-Graph State Ledger (D08, D19, D20, D25!)
const sceneLedger = createSceneStateLedger({
  locations: {
    ancestral_living_room: { isInterior: true, floorType: 'machuca_tile', windowSide: 'left', windowType: 'jalousie' },
    upstairs_hallway: { isInterior: true, floorType: 'narra_wood_plank', windowSide: 'right', windowType: 'jalousie' },
    hidden_attic_room: { isInterior: true, floorType: 'attic_timber', windowSide: 'none', windowType: 'none', darkRoom: true },
    hallway_table_reveal: { isInterior: true, floorType: 'machuca_tile', windowSide: 'none', windowType: 'none' },
    sketch_macro_table: { isInterior: true, floorType: 'wood', windowSide: 'none', windowType: 'none' },
    night_bedroom_pov: { isInterior: true, floorType: 'narra_wood_plank', windowSide: 'right', windowType: 'jalousie_night' },
  },
  propTimeline: {
    // Wall mourning portrait removed from living room wall at S03 (6.25s) and NEVER teleports back!
    familyWallPortrait: { removedAt: 6.25 },
    // Handheld flashlight NOT equipped until L11 "kaya kumuha agad ako ng flashlight" (30.37s)!
    handFlashlight: { equippedAt: 30.37, unequippedAt: 33.60, onAt: 30.82 },
    // Face-up revealed drawing on hallway table strictly hidden until S16 page flip (44.60s)!
    topOpenSketch: { revealAt: 44.60 },
  },
  beatLocationLocks: [
    { start: 0.00, end: 10.19, expectedSet: 'ancestral_living_room', beat: 'Downstairs sala mourning & selling' },
    { start: 10.19, end: 22.19, expectedSet: 'upstairs_hallway', beat: 'Upstairs hallway water stain & hatch' },
    { start: 22.19, end: 39.07, expectedSet: 'hidden_attic_room', beat: 'Pitch-dark hidden attic discovery' },
  ],
});

createEpisodeRuntime25D({
  title: 'Earl Studio — EP03 Pt 1: Ang Mantsa sa Kisame',
  partPillHtml: '<span>PART 1</span> · Ang Mantsa sa Kisame',
  castSpecs: {
    narrator: KISAME_CAST.narrator,
    ate_bea: KISAME_CAST.ate_bea,
  },
  sceneLedger,
  setLightPresets: {
    ancestral_living_room: 'warm_interior',
    upstairs_hallway: 'warm_interior',
    hidden_attic_room: 'moonlit_night',
    hallway_table_reveal: 'warm_interior',
    sketch_macro_table: 'warm_interior',
    night_bedroom_pov: 'moonlit_night',
  },
  dangerWords: [
    'mamatay', 'tatay', 'mantsa', 'kisame', 'nakatagong', 'kwarto', 'dilim',
    'flashlight', 'lumang', 'napahinto', 'drawing', 'natutulog', 'kinilabutan',
    'gumuhit', 'pababa', 'nanginig', 'palinaw', 'palapit', 'guhit',
  ],
  endCard: {
    kicker: 'Abangan · Part 2',
    quote: '“Palinaw nang palinaw… at palapit nang palapit kay Tatay.”',
    credit: 'Ang Mantsa sa Kisame · Earl Studio',
  },

  buildSets: (guard) => ({
    ancestral_living_room: buildAncestralLivingRoomSet(guard),
    upstairs_hallway: buildUpstairsHallwaySet(guard),
    hidden_attic_room: buildHiddenAtticRoomSet(guard),
    hallway_table_reveal: buildHallwayTableRevealSet(guard),
    sketch_macro_table: buildSketchMacroTableSet(guard),
    night_bedroom_pov: buildNightBedroomPovSet(guard),
  }),

  getActiveEmitters: ({ t, sh, rawU, u, activeSet, lerp }) => {
    if (sh.set !== 'hidden_attic_room') return [];
    const ud = activeSet.userData;
    const isFlashlightEquipped = Boolean(sh.holdFlashlight) && sceneLedger.isPropEquippedAt('handFlashlight', t);
    const isFlashlightOn = isFlashlightEquipped && (rawU >= (sh.flashlightClickU ?? 0.14));
    const isPovOn = Boolean(sh.povFlashlight);
    const emitters = [];

    if (ud.hatchUpLight) {
      ud.hatchUpLight.intensity = isPovOn ? 2.4 : 5.4;
      emitters.push({
        name: 'attic_floor_hatch_spill',
        type: 'point',
        pos: [-0.88, 1.05, 0.12],
        color: 0xffcb80,
        intensity: isPovOn ? 1.8 : 3.4,
        range: 6.2,
        on: true,
      });
    }
    if (ud.paperStack) ud.paperStack.visible = Boolean(sh.showPaperStack);
    if (ud.beamFloorPool) ud.beamFloorPool.visible = false;

    if (ud.povFlashlight) {
      ud.povFlashlight.visible = isPovOn;
      ud.povFlashlight.userData.setOn(isPovOn, 1.0);
      if (isPovOn) {
        const bf = sh.beamTargetFrom || [-0.45, 0.14, -2.80];
        const bt = sh.beamTargetTo || [0.45, 0.14, -2.95];
        const aimX = lerp(bf[0], bt[0], u) + Math.sin(t * 2.1) * 0.03;
        const aimY = lerp(bf[1], bt[1], u);
        const aimZ = lerp(bf[2], bt[2], u);
        ud.povFlashlight.userData.aimAt([aimX, aimY, aimZ]);
        if (ud.beamFloorPool) {
          ud.beamFloorPool.visible = true;
          ud.beamFloorPool.position.set(aimX, 0.015, aimZ);
        }
        emitters.push({
          name: 'pov_flashlight',
          type: 'spot',
          pos: [-0.45, 1.75, 1.45],
          dir: [aimX + 0.45, aimY - 1.75, aimZ - 1.45],
          color: 0xffefcc,
          intensity: 8.5,
          range: 9.0,
          on: true,
        });
      }
    }

    if (isFlashlightOn) {
      emitters.push({
        name: 'hand_flashlight_bounce',
        type: 'point',
        pos: [0.0, 1.4, -1.2],
        color: 0xffefcc,
        intensity: 4.2,
        range: 6.5,
        holderBounce: true,
        on: true,
      });
    }
    return emitters;
  },

  onFrameBeforeActors: ({ t, sh, rawU, u, activeSet, lerp, clamp01, smooth }) => {
    const ud = activeSet.userData;
    if (sh.set === 'ancestral_living_room') {
      if (ud.familyWallPortrait) {
        ud.familyWallPortrait.visible = sceneLedger.isPropMountedAt('familyWallPortrait', t);
      }
    } else if (sh.set === 'upstairs_hallway') {
      if (ud.ladder) ud.ladder.visible = Boolean(sh.showLadder);
      if (ud.hatch) {
        const [h0, h1] = sh.hatchAngle || [0, 0];
        ud.hatch.userData.setOpenAngle(lerp(h0, h1, u));
      }
    } else if (sh.set === 'hallway_table_reveal') {
      const stackOnTable = (sh.id !== 'S14') || (t >= 40.35);
      if (ud.tableStack) ud.tableStack.visible = stackOnTable;
      if (ud.carriedStack) ud.carriedStack.visible = !stackOnTable;
      if (ud.topOpenSketch) {
        ud.topOpenSketch.visible = sceneLedger.isPropRevealedAt('topOpenSketch', t);
      }
    } else if (sh.set === 'sketch_macro_table') {
      const mode = sh.sketchMode || 'stage1_1998';
      ud.sketchKids1998.visible = false;
      ud.sketchTatay2005Feb.visible = false;
      ud.flipStage1Pivot.visible = false;
      for (const pv of ud.flipPivots) {
        pv.visible = false;
        pv.rotation.y = 0;
      }
      if (mode === 'stage1_1998') {
        ud.sketchKids1998.visible = true;
        ud.sketchKids1998.rotation.z = -0.014 + Math.sin(t * 1.4) * 0.004;
      } else if (mode === 'flip_progression') {
        ud.flipStage1Pivot.visible = rawU < 0.30;
        ud.flipPivots[0].visible = true; // Stage 2 (Abr. 2004 aged kids)
        ud.flipPivots[1].visible = true; // Stage 3 (Ene. 2005 Tatay)
        ud.flipStage1Pivot.rotation.y = -smooth(clamp01(rawU / 0.22)) * 1.54;
        ud.flipPivots[0].rotation.y = -smooth(clamp01((rawU - 0.78) / 0.22)) * 1.54;
      } else if (mode === 'stage3_tatay_2005_jan') {
        ud.flipPivots[1].visible = true;
        ud.flipPivots[1].rotation.y = 0;
        const amp = sh.trembleAmp ?? 0.006;
        ud.flipPivots[1].position.y = 2.12 + Math.cos(t * 21) * amp;
      } else if (mode === 'stage4_tatay_2005_feb') {
        ud.sketchTatay2005Feb.visible = true;
        const amp = sh.trembleAmp ?? 0.008;
        ud.sketchTatay2005Feb.position.x = Math.sin(t * 24) * amp;
        ud.sketchTatay2005Feb.position.y = 2.12 + Math.cos(t * 19) * (amp * 0.7);
        ud.sketchTatay2005Feb.rotation.z = Math.sin(t * 15) * 0.005;
      }
    } else if (sh.set === 'night_bedroom_pov' && ud.crackGrp) {
      ud.crackGrp.visible = sh.showCrack !== false;
    }
  },

  getActorPoseOverride: (aId, _cfg, { t, sh }) => {
    if (sh.id === 'S14' && aId === 'narrator' && t >= 40.35) return 'lean';
    return null;
  },

  onFrameAfterActors: ({ t, sh, rawU, u, activeSet, actors, spatialGuard, lerp }) => {
    const ud = activeSet.userData;
    if (sh.set === 'ancestral_living_room') {
      if (ud.carryBox) {
        const showBox = Boolean(sh.holdBox && actors.narrator?.visible);
        ud.carryBox.visible = showBox;
        if (showBox) {
          spatialGuard.attachToActorTwoHands(actors.narrator, ud.carryBox, [0, -0.02, 0.14], [0, 0.14, 0]);
        }
      }
      if (ud.heldPortrait) {
        const showPort = Boolean(sh.holdPortrait && actors.narrator?.visible);
        ud.heldPortrait.visible = showPort;
        if (showPort) {
          spatialGuard.attachToActorTwoHands(actors.narrator, ud.heldPortrait, [0, 0.02, 0.14], [0.06, -0.10, Math.sin(t * 1.4) * 0.02]);
        }
      }
    } else if (sh.set === 'hallway_table_reveal' && ud.carriedStack) {
      if (ud.carriedStack.visible && actors.narrator?.visible) {
        spatialGuard.attachToActorTwoHands(actors.narrator, ud.carriedStack, [0, 0.02, 0.14], [0.05, 0.10, 0]);
      }
    } else if (sh.set === 'hidden_attic_room' && ud.handFlashlight) {
      const fl = ud.handFlashlight;
      const equipped = Boolean(sh.holdFlashlight && actors.narrator?.visible) && sceneLedger.isPropEquippedAt('handFlashlight', t);
      fl.visible = equipped;
      if (equipped) {
        const isOn = rawU >= (sh.flashlightClickU ?? 0.14);
        fl.userData.setOn(isOn, 1.0);
        spatialGuard.attachToActorHand(actors.narrator, 'right', fl, [0.02, 0.02, 0.10]);
        const bf = sh.beamTargetFrom || [-0.95, 0.55, -3.55];
        const bt = sh.beamTargetTo || [0.55, 0.22, -2.95];
        const aimX = lerp(bf[0], bt[0], u);
        const aimY = lerp(bf[1], bt[1], u);
        const aimZ = lerp(bf[2], bt[2], u);
        fl.userData.aimAt([aimX, aimY, aimZ]);
        if (ud.beamFloorPool) {
          ud.beamFloorPool.visible = isOn;
          ud.beamFloorPool.position.set(aimX, 0.015, aimZ);
        }
      }
    }
  },

  getTrackedProps: (sets) => ({
    familyWallPortrait: sets.ancestral_living_room?.userData?.familyWallPortrait,
    handFlashlight: sets.hidden_attic_room?.userData?.handFlashlight,
    topOpenSketch: sets.hallway_table_reveal?.userData?.topOpenSketch,
  }),
});
