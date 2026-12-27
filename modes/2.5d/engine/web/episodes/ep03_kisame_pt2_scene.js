/**
 * Earl Studio (2.5D Mode) — EP03 Part 2 (COMPLETE FINALE) "Mga Daga sa Kisame" Scene Director (Engine v5.1)
 *
 * Full 126.511s finale ending with clean `WAKAS` card (NO "Abangan", zero internal codes!).
 * Consumes `createEpisodeRuntime25D()` (`../core/runtime_25d.js`) so ALL 21 Engine v5 forensic QA gates run automatically.
 */
import { createEpisodeRuntime25D } from '../core/runtime_25d.js';
import { createSceneStateLedger } from '../core/scene_state_ledger_25d.js';
import { KISAME_CAST } from './ep03_kisame_cast.js';
import {
  buildChildBedroomNightSet,
  buildFinaleSketchMacroSet,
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
    hatch_bolt_macro: { isInterior: true, floorType: 'hatch_trim_macro', windowSide: 'none', windowType: 'none' },
    finale_sketch_macro: { isInterior: true, floorType: 'sketchbook_table_macro', windowSide: 'none', windowType: 'none' },
  },
  propTimeline: {
    hatchBolt: { revealAt: 38.30 },
    secretBackSheet: { revealAt: 57.50 },
  },
  beatLocationLocks: [
    { start: 0.00, end: 5.24, expectedSet: 'child_bedroom_night', beat: 'Cold open: rats in ceiling' },
    { start: 16.52, end: 31.60, expectedSet: 'morning_ph_kitchen', beat: 'Missing kitchen food & Dad dismissal' },
    { start: 31.60, end: 38.38, expectedSet: 'upstairs_hallway_bolt', beat: 'Insulation foam up ladder' },
  ],
});

createEpisodeRuntime25D({
  title: 'Earl Studio — EP03 Part 2 (Finale): Mga Daga sa Kisame',
  partPillHtml: '<span>PART 2 · FINALE</span> · Mga Daga sa Kisame',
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
    finale_sketch_macro: 'warm_interior',
  },
  dangerWords: [
    'daga', 'kisame', 'kaluskos', 'nawawalang', 'biskwit', 'litsong', 'manok',
    'naglaho', 'insulation', 'bakal', 'kandado', 'kaya', 'mapasinghap',
    'namumutla', 'mulat', 'takot', 'daliring', 'dumudungaw', 'nakabukas',
    'patay', 'mamatay', 'binuksan', 'itim', 'malapot', 'likido', 'mantsa',
    'mantsang', 'kumakalat', 'ngayon',
  ],
  // Clean Finale ending card (NO "Abangan", zero internal codes!)
  endCard: {
    kicker: 'WAKAS',
    quote: '“Hindi pala tulo ng bubong ‘yung mantsa. At nasa itaas na namin siya ngayon.”',
    credit: 'Ang Mantsa sa Kisame · Earl Studio',
  },

  buildSets: (guard) => ({
    child_bedroom_night: buildChildBedroomNightSet(guard),
    present_hallway_table: buildPresentHallwayTableSet(guard),
    morning_ph_kitchen: buildMorningPhKitchenSet(guard),
    upstairs_hallway_bolt: buildUpstairsHallwayBoltSet(guard),
    hatch_bolt_macro: buildHatchBoltMacroSet(guard),
    finale_sketch_macro: buildFinaleSketchMacroSet(guard),
  }),

  onFrameBeforeActors: ({ t, sh, rawU, u, activeSet, lerp, smooth, clamp01 }) => {
    const ud = activeSet.userData;
    if (sh.set === 'child_bedroom_night' && ud.sleepingLayer) {
      ud.sleepingLayer.visible = !(sh.actors && sh.actors.kid_narrator);
    }
    if (sh.set === 'morning_ph_kitchen' && ud.feedPlate) {
      ud.feedPlate.visible = Boolean(sh.showFeedPlate);
    }
    if (sh.set === 'upstairs_hallway_bolt') {
      if (ud.hatch) {
        const [h0, h1] = sh.hatchAngle || [0, 0];
        ud.hatch.userData.setOpenAngle(lerp(h0, h1, u));
      }
      if (ud.hatchBolt) {
        ud.hatchBolt.visible = Boolean(sh.forceShowBolt) || sceneLedger.isPropRevealedAt('hatchBolt', t);
        ud.hatchBolt.userData.setLocked(sh.boltLocked ?? 0);
      }
    } else if (sh.set === 'hatch_bolt_macro' && ud.macroBolt) {
      if (sh.boltSnap) {
        const snapU = smooth(clamp01((rawU - 0.22) / 0.26));
        ud.macroBolt.userData.setLocked(snapU);
      } else {
        ud.macroBolt.userData.setLocked(sh.boltLocked ?? 0.15);
      }
    } else if (sh.set === 'present_hallway_table') {
      if (ud.secretBackSheet) {
        ud.secretBackSheet.visible = Boolean(sh.holdSecretSheet) && sceneLedger.isPropRevealedAt('secretBackSheet', t);
      }
      if (ud.diningCeilingStain) {
        ud.diningCeilingStain.visible = Boolean(sh.showCeilingStain);
        if (sh.showCeilingStain) {
          const [sp0, sp1] = sh.stainSpread || [0.32, 1.18];
          ud.diningCeilingStain.userData.setSpread(lerp(sp0, sp1, smooth(rawU)));
        }
      }
    } else if (sh.set === 'finale_sketch_macro') {
      const hasDrip = Boolean(sh.dripped);
      const dropHit = sh.dropImpactU ?? 0.34;
      const imprintAt = sh.sootImprintU ?? 0.62;
      const impacted = hasDrip && rawU >= dropHit;
      const showImprint = Boolean(sh.showSootImprint) || (hasDrip && rawU >= imprintAt);
      if (ud.finaleClean) {
        ud.finaleClean.visible = !impacted && !showImprint;
        const amp = sh.trembleAmp ?? 0.005;
        ud.finaleClean.position.x = Math.sin(t * 21) * amp;
        ud.finaleClean.position.y = 2.12 + Math.cos(t * 17) * (amp * 0.7);
      }
      if (ud.finaleDripped) {
        ud.finaleDripped.visible = impacted && !showImprint;
        const amp = impacted ? 0.010 : 0.004;
        ud.finaleDripped.position.x = Math.sin(t * 24) * amp;
        ud.finaleDripped.position.y = 2.12 + Math.cos(t * 19) * (amp * 0.7);
      }
      if (ud.finaleSootImprint) {
        ud.finaleSootImprint.visible = showImprint;
        const amp = 0.009;
        ud.finaleSootImprint.position.x = Math.sin(t * 23) * amp;
        ud.finaleSootImprint.position.y = 2.12 + Math.cos(t * 18) * (amp * 0.7);
      }
      if (ud.fallingDrop) {
        const showFalling = hasDrip && !impacted && !showImprint && sh.animateDrop;
        ud.fallingDrop.visible = showFalling;
        if (showFalling) {
          const du = clamp01(rawU / Math.max(0.05, dropHit));
          // Starts cleanly over the cream paper just below the upper hatch edge so the glossy drop pops mid-fall!
          ud.fallingDrop.position.set(-0.04, lerp(2.96, 2.18, du * du), -1.22);
        }
      }
    }
  },

  onFrameAfterActors: ({ t, sh, activeSet, actors, spatialGuard }) => {
    const ud = activeSet.userData;
    if (sh.set === 'upstairs_hallway_bolt') {
      if (ud.insulationRoll) {
        const showIns = Boolean(sh.holdInsulation && actors.tatay?.visible);
        ud.insulationRoll.visible = showIns;
        if (showIns) {
          // Attached cleanly to bent forearms/hands (no floating across torso!)
          spatialGuard.attachToActorTwoHands(actors.tatay, ud.insulationRoll, [0, 0.04, 0.14], [0, 0.12, 0]);
        }
      }
      if (ud.powerDrill) {
        const showDrill = Boolean(sh.holdDrill && actors.tatay?.visible);
        ud.powerDrill.visible = showDrill;
        if (showDrill) {
          spatialGuard.attachToActorHand(actors.tatay, 'right', ud.powerDrill, [0.02, 0.02, 0.10], [0, 0.20, 0]);
        }
      }
      if (ud.hatchPlate) {
        const showPl = Boolean(sh.holdFeedPlate && actors.tatay?.visible);
        ud.hatchPlate.visible = showPl;
        if (showPl) {
          spatialGuard.attachToActorTwoHands(actors.tatay, ud.hatchPlate, [0, 0.04, 0.12], [0.08, 0, 0]);
        }
      }
    } else if (sh.set === 'present_hallway_table' && ud.secretBackSheet) {
      if (ud.secretBackSheet.visible) {
        const holder = sh.handOffSecret ? actors.narrator : actors.ate_bea;
        if (holder?.visible) {
          const tremble = Math.sin(t * 22) * 0.015;
          spatialGuard.attachToActorTwoHands(holder, ud.secretBackSheet, [0, 0.02, 0.13], [0.05, 0.06, tremble]);
        }
      }
    }
  },

  getTrackedProps: (sets) => ({
    hatchBolt: sets.upstairs_hallway_bolt?.userData?.hatchBolt,
    secretBackSheet: sets.present_hallway_table?.userData?.secretBackSheet,
  }),
});
