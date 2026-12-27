/**
 * Earl Studio (2.5D Mode) — EP03 Part 2 "Mga Daga sa Kisame" Scene Director (Engine v5.1)
 *
 * Consumes shared `createEpisodeRuntime25D()` (`../core/runtime_25d.js`) so ALL 21 Engine v5
 * forensic QA gates, motivated dark-room fill caps, emitter actor shading, deictic world-vector IK,
 * safe-zone captions, rim-contrast sampling, and scene-state ledger checks are inherited automatically.
 * Straight stop at end of narration (NO "Abangan" end card per user directive).
 */
import { createEpisodeRuntime25D } from '../core/runtime_25d.js';
import { createSceneStateLedger } from '../core/scene_state_ledger_25d.js';
import { KISAME_CAST } from './ep03_kisame_cast.js';
import {
  buildChildBedroomNightSet,
  buildHatchBoltMacroSet,
  buildMorningPhKitchenSet,
  buildPresentHallwayTableSet,
  buildUpstairsHallwayBoltSet,
} from './ep03_kisame_pt2_sets.js';

const sceneLedger = createSceneStateLedger({
  locations: {
    child_bedroom_night: { isInterior: true, floorType: 'narra_wood_plank', windowSide: 'right', windowType: 'jalousie_night' },
    present_hallway_table: { isInterior: true, floorType: 'machuca_tile', windowSide: 'none', windowType: 'none' },
    morning_ph_kitchen: { isInterior: true, floorType: 'cream_tile', windowSide: 'right', windowType: 'jalousie' },
    upstairs_hallway_bolt: { isInterior: true, floorType: 'narra_wood_plank', windowSide: 'right', windowType: 'jalousie' },
    hatch_bolt_macro: { isInterior: true, floorType: 'wood_macro', windowSide: 'none', windowType: 'none' },
  },
  propTimeline: {
    // Heavy iron slide bolt mounted on ceiling hatch from S16 onward (never vanishes afterward!)
    hatchBolt: { revealAt: 42.10 },
    // Secret bottom drawing strictly blank-back held by Ate Bea from S24 onward (never revealed before Pt 3!)
    secretBackSheet: { revealAt: 64.00 },
  },
  beatLocationLocks: [
    { start: 0.00, end: 5.86, expectedSet: 'child_bedroom_night', beat: 'Cold open: rats in ceiling' },
    { start: 18.56, end: 36.40, expectedSet: 'morning_ph_kitchen', beat: 'Missing kitchen food & Dad dismissal' },
    { start: 36.40, end: 43.86, expectedSet: 'upstairs_hallway_bolt', beat: 'Insulation foam up ladder' },
  ],
});

createEpisodeRuntime25D({
  title: 'Earl Studio — EP03 Pt 2: Mga Daga sa Kisame',
  partPillHtml: '<span>PART 2</span> · Mga Daga sa Kisame',
  castSpecs: {
    narrator: KISAME_CAST.narrator,
    ate_bea: KISAME_CAST.ate_bea,
    tatay: KISAME_CAST.tatay,
    kid_narrator: KISAME_CAST.kid_narrator,
  },
  sceneLedger,
  setLightPresets: {
    child_bedroom_night: 'moonlit_night',
    present_hallway_table: 'warm_interior',
    morning_ph_kitchen: 'sunny_morning',
    upstairs_hallway_bolt: 'warm_interior',
    hatch_bolt_macro: 'warm_interior',
  },
  dangerWords: [
    'daga', 'kisame', 'kaluskos', 'nawawalang', 'biskwit', 'litsong', 'manok',
    'naglaho', 'insulation', 'bakal', 'kandado', 'kaya', 'mapasinghap',
    'namumutla', 'pinakailalim', 'tinatago', 'tatay',
  ],
  // Straight stop per user directive (NO "Abangan" end card!)
  endCard: null,

  buildSets: (guard) => ({
    child_bedroom_night: buildChildBedroomNightSet(guard),
    present_hallway_table: buildPresentHallwayTableSet(guard),
    morning_ph_kitchen: buildMorningPhKitchenSet(guard),
    upstairs_hallway_bolt: buildUpstairsHallwayBoltSet(guard),
    hatch_bolt_macro: buildHatchBoltMacroSet(guard),
  }),

  onFrameBeforeActors: ({ t, sh, rawU, u, activeSet, lerp, smooth, clamp01 }) => {
    const ud = activeSet.userData;
    if (sh.set === 'child_bedroom_night' && ud.sleepingLayer) {
      // Hide sleeping kids overlay when kid_narrator is standing awake in front of the bed (prevents visual clone!)
      ud.sleepingLayer.visible = !(sh.actors && sh.actors.kid_narrator);
    }
    if (sh.set === 'upstairs_hallway_bolt') {
      if (ud.hatch) {
        const [h0, h1] = sh.hatchAngle || [0, 0];
        ud.hatch.userData.setOpenAngle(lerp(h0, h1, u));
      }
      if (ud.hatchBolt) {
        ud.hatchBolt.visible = sceneLedger.isPropRevealedAt('hatchBolt', t);
        ud.hatchBolt.userData.setLocked(sh.boltLocked ?? 0);
      }
    } else if (sh.set === 'hatch_bolt_macro' && ud.macroBolt) {
      if (sh.boltSnap) {
        // Sharp crisp metallic slide-lock SNAP during "Kaya nga."
        const snapU = smooth(clamp01((rawU - 0.25) / 0.28));
        ud.macroBolt.userData.setLocked(snapU);
      } else {
        ud.macroBolt.userData.setLocked(sh.boltLocked ?? 0.15);
      }
    } else if (sh.set === 'present_hallway_table' && ud.secretBackSheet) {
      ud.secretBackSheet.visible = Boolean(sh.holdSecretSheet) && sceneLedger.isPropRevealedAt('secretBackSheet', t);
    }
  },

  onFrameAfterActors: ({ t, sh, activeSet, actors, spatialGuard }) => {
    const ud = activeSet.userData;
    if (sh.set === 'upstairs_hallway_bolt') {
      if (ud.insulationRoll) {
        const showIns = Boolean(sh.holdInsulation && actors.tatay?.visible);
        ud.insulationRoll.visible = showIns;
        if (showIns) {
          spatialGuard.attachToActorTwoHands(actors.tatay, ud.insulationRoll, [0, 0.02, 0.14], [0, 0.10, 0]);
        }
      }
      if (ud.powerDrill) {
        const showDrill = Boolean(sh.holdDrill && actors.tatay?.visible);
        ud.powerDrill.visible = showDrill;
        if (showDrill) {
          spatialGuard.attachToActorHand(actors.tatay, 'right', ud.powerDrill, [0.02, 0.02, 0.10], [0, 0.20, 0]);
        }
      }
    } else if (sh.set === 'present_hallway_table' && ud.secretBackSheet) {
      if (ud.secretBackSheet.visible && actors.ate_bea?.visible) {
        // Held nervously by Ate Bea with only the yellowed blank back facing camera!
        const holder = sh.handOffSecret ? actors.narrator : actors.ate_bea;
        if (holder?.visible) {
          const tremble = Math.sin(t * 22) * 0.015;
          spatialGuard.attachToActorTwoHands(holder, ud.secretBackSheet, [0, 0.02, 0.14], [0.05, 0.06, tremble]);
        }
      }
    }
  },

  getTrackedProps: (sets) => ({
    hatchBolt: sets.upstairs_hallway_bolt?.userData?.hatchBolt,
    secretBackSheet: sets.present_hallway_table?.userData?.secretBackSheet,
  }),
});
