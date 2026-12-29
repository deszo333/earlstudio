/**
 * Earl Studio (2.5D Mode) — EP05 "Ang Kritiko ng Alas-Siyete" Scene Director (Engine v6)
 *
 * 18 story shots (28 sub-cuts, 193.881s) across 2 reusable E3 sets:
 *   - `coffee_shop`: Act 1 Overcast Empty / Act 2 Midnight Amber Grind / Act 3 Golden Boom
 *   - `tapsilogan`:  Act 4 Bright Morning Daylight Passing-the-Torch Finale
 */
import { createEpisodeRuntime25D } from '../core/runtime_25d.js';
import { createSceneStateLedger } from '../core/scene_state_ledger_25d.js';
import { buildEP05CastSpecs, EP05_ACTING } from './ep05_sir_noel_cast.js';
import { buildEP05Sets, EP05_SET_LIGHT_PRESETS } from './ep05_sir_noel_sets.js';

const sceneLedger = createSceneStateLedger({
  locations: {
    coffee_shop: {
      isInterior: true,
      floorType: 'wood_plank_cafe',
      windowSide: 'front',
      windowType: 'storefront_glass',
    },
    tapsilogan: {
      isInterior: false,
      floorType: 'sidewalk_concrete',
      windowSide: 'open',
      windowType: 'none',
    },
  },
  propTimeline: {
    php500Bill: { revealAt: 118.90, removedAt: 140.00 },
  },
  beatLocationLocks: [
    { start: 0.00, end: 166.80, expectedSet: 'coffee_shop', beat: 'Acts 1-3: Coffee shop slump, grind, boom, and Sir Noel truth' },
    { start: 166.80, end: 193.881, expectedSet: 'tapsilogan', beat: 'Act 4: Across the street tapsilogan passing the torch' },
  ],
});

let builtEnv = null;

function clearHandAttachment(prop) {
  if (!prop) return;
  prop.userData.attachedToHand = false;
  delete prop.userData._handAttachment;
}

createEpisodeRuntime25D({
  title: 'ANG KRITIKO NG ALAS-SIYETE',
  partPillHtml: '<span>EP05</span> · Ang Kritiko ng Alas-Siyete',
  castSpecs: buildEP05CastSpecs(),
  sceneLedger,
  setLightPresets: EP05_SET_LIGHT_PRESETS,
  dangerWords: [
    'sunog', 'matabang', 'reklamo', 'pride', 'nagsara', 'maalat',
  ],
  // Clean hard cut to black on Shot 18b (no text ending card)
  endCard: null,

  buildSets: (guard) => {
    builtEnv = buildEP05Sets(guard);
    return builtEnv.sets;
  },

  getActiveEmitters: (ctx) => (builtEnv ? builtEnv.lightRig.getActiveEmitters(ctx) : []),

  onFrameBeforeActors: (ctx) => {
    if (!builtEnv) return;
    builtEnv.updateForShot(ctx);
    const { sh } = ctx;
    const { icedLatte } = builtEnv.props;
    const showLatte = ['S01', 'S04', 'S05a', 'S05b', 'S09', 'S10', 'S12a', 'S15'].includes(sh.id);
    icedLatte.visible = showLatte;
    if (!showLatte) {
      clearHandAttachment(icedLatte);
    } else if (sh.id === 'S05b' || sh.id === 'S10') {
      clearHandAttachment(icedLatte);
      icedLatte.position.set(-0.08, 1.04, -0.35);
      icedLatte.rotation.set(0, 0, 0);
    }
  },

  getActorPoseOverride: EP05_ACTING.getActorPoseOverride,

  onFrameAfterActors: (frameCtx) => {
    if (!builtEnv) return;
    EP05_ACTING.applyFrameActing(frameCtx);

    const { sh, rawU, actors, spatialGuard } = frameCtx;
    const { icedLatte } = builtEnv.props;

    // Attach iced latte cleanly to Sir Noel's hand during sipping / toasting shots
    const noelHoldsCup = ['S01', 'S04', 'S05a', 'S09', 'S12a', 'S15'].includes(sh.id)
      && !(sh.id === 'S04' && rawU >= 0.74);
    if (noelHoldsCup && actors.sir_noel?.visible) {
      spatialGuard.attachToActorHand(actors.sir_noel, 'right', icedLatte, [0.02, -0.02, 0.06], [0, 0, 0]);
    } else if (sh.id === 'S04' && rawU >= 0.74) {
      clearHandAttachment(icedLatte);
      icedLatte.position.set(-0.08, 1.04, -0.35);
    }

    // Populate the 4 happy morning line customers in Shot 11 (Boom callback!)
    const showLine = !!sh.showBusyLine;
    const linePos = [
      ['cust_1', -1.45, 0.0, 0.35],
      ['cust_2', -0.78, 0.0, 0.65],
      ['cust_3', 0.85, 0.0, 0.55],
      ['cust_4', 1.52, 0.0, 0.30],
    ];
    for (const [cid, x, y, z] of linePos) {
      const a = actors[cid];
      if (!a) continue;
      a.visible = showLine;
      if (showLine) {
        a.position.set(x, y, z);
        spatialGuard.snapActorToSupport(a, 'coffee_shop', { defaultY: 0.0 });
      }
    }
  },

  getTrackedProps: () => (builtEnv ? {
    php500Bill: builtEnv.props.php500Bill,
  } : {}),
});
