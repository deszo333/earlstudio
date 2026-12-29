/**
 * Earl Studio (2.5D Mode) — EP05 v3 Scene Director (Grade-A Upgrade)
 */
import { createEpisodeRuntime25D } from '../core/runtime_25d.js';
import { createSceneStateLedger } from '../core/scene_state_ledger_25d.js';
import { buildEP05CastSpecs, EP05_ACTING } from './ep05_sir_noel_cast.js';
import { buildEP05Sets, EP05_SET_LIGHT_PRESETS } from './ep05_sir_noel_sets.js';

const COFFEE_SLOTS = {
  barista_center: [0.0, 0.0, -1.25],
  barista_right: [0.48, 0.0, -1.25],
  barista_left: [-0.45, 0.0, -1.25],
  customer_counter_left: [-0.30, 0.0, 0.42],
  customer_counter_wide_left: [-0.52, 0.0, 0.38],
  customer_counter_right: [0.38, 0.0, 0.38],
  customer_center_door: [0.20, 0.0, 0.25],
  customer_door_threshold: [1.22, 0.0, 0.28],
  customer_door_outside: [1.55, 0.0, -2.55],
  customer_exit_left: [-1.35, 0.0, 0.45],
  customer_exit_right: [1.25, 0.0, 0.45],
  peek_window_left: [-0.46, 0.0, 0.35],
  jeepney_sidewalk: [0.45, 0.0, -3.10],
  rival_center: [0.0, 0.0, 0.20],
  son_barista_center: [-0.45, 0.0, -0.85],
  son_friend_right: [0.45, 0.0, 0.35],
  tapsi_cook_center: [0.0, 0.0, -1.35],
  tapsi_diner_reverse: [0.0, 0.0, -0.15],
};

const sceneLedger = createSceneStateLedger({
  locations: {
    coffee_shop: { isInterior: true, floorType: 'oak_plank_cafe', windowSide: 'front', windowType: 'storefront_glass' },
    rival_cafe: { isInterior: false, floorType: 'city_asphalt', windowSide: 'none', windowType: 'none' },
    son_flashback: { isInterior: true, floorType: 'walnut_cafe', windowSide: 'front', windowType: 'storefront_glass' },
    tapsilogan: { isInterior: false, floorType: 'sidewalk_concrete', windowSide: 'open', windowType: 'none' },
    tapsi_reverse: { isInterior: false, floorType: 'sidewalk_concrete', windowSide: 'open', windowType: 'none' },
  },
  propTimeline: {
    php500Bill: { revealAt: 118.90, removedAt: 140.00 },
  },
  beatLocationLocks: [
    { start: 0.00, end: 46.45, expectedSet: 'coffee_shop', beat: 'Act 1A: Slump & Mon-Wed critiques' },
    { start: 46.45, end: 51.20, expectedSet: 'rival_cafe', beat: 'Shot 06a: Synced Rival Cafe fantasy' },
    { start: 51.20, end: 144.80, expectedSet: 'coffee_shop', beat: 'Acts 1C-3A: Jeepney, midnight grind, boom & goodbye' },
    { start: 144.80, end: 154.00, expectedSet: 'son_flashback', beat: 'Shot 14b-c: Warm sepia flashback of Sir Noel son' },
    { start: 154.00, end: 166.80, expectedSet: 'coffee_shop', beat: 'Shot 14d-15b: Truth & doorway cup-raise toast' },
    { start: 166.80, end: 180.70, expectedSet: 'tapsilogan', beat: 'Act 4A: Tapsilogan stall & hero tapsilog bite' },
    { start: 180.70, end: 189.40, expectedSet: 'tapsi_reverse', beat: 'Act 4B: 180-deg reverse showing thriving coffee shop across street' },
    { start: 189.40, end: 193.881, expectedSet: 'tapsilogan', beat: 'Act 4C: Young owner startled blink & grateful smile' },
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
  dangerWords: ['sunog', 'matabang', 'reklamo', 'pride', 'nagsara', 'maalat'],
  endCard: null,

  buildSets: (guard) => {
    builtEnv = buildEP05Sets(guard);
    return builtEnv.sets;
  },

  getActiveEmitters: (ctx) => (builtEnv ? builtEnv.lightRig.getActiveEmitters(ctx) : []),

  onFrameBeforeActors: (ctx) => {
    if (!builtEnv) return;
    for (const cfg of Object.values(ctx.sh.actors || {})) {
      if (cfg && cfg.slot && COFFEE_SLOTS[cfg.slot] && !cfg.pos) {
        cfg.pos = COFFEE_SLOTS[cfg.slot];
      }
      if (cfg && cfg.toSlot && COFFEE_SLOTS[cfg.toSlot] && !cfg.to) {
        cfg.to = COFFEE_SLOTS[cfg.toSlot];
      }
    }
    builtEnv.updateForShot(ctx);
    const { sh } = ctx;
    const { icedLatte } = builtEnv.props;
    const showLatte = ['S01a', 'S01b', 'S04a', 'S04b', 'S05a', 'S09a', 'S09b', 'S10a', 'S12a', 'S12b', 'S15a', 'S15b'].includes(sh.id);
    icedLatte.visible = showLatte;
    if (!showLatte) {
      clearHandAttachment(icedLatte);
    }
  },

  getActorPoseOverride: EP05_ACTING.getActorPoseOverride,

  onFrameAfterActors: (frameCtx) => {
    if (!builtEnv) return;
    EP05_ACTING.applyFrameActing(frameCtx);

    const { sh, actors, spatialGuard } = frameCtx;
    const { icedLatte } = builtEnv.props;

    // Strictly parent iced latte to Sir Noel's hand whenever he holds or carries it (ZERO midair detach!)
    const noelHoldsCup = ['S01a', 'S01b', 'S04a', 'S04b', 'S05a', 'S09a', 'S09b', 'S12a', 'S12b', 'S15a', 'S15b'].includes(sh.id);
    if (noelHoldsCup && actors.sir_noel?.visible) {
      spatialGuard.attachToActorHand(actors.sir_noel, 'right', icedLatte, [0.02, -0.02, 0.06], [0, 0, 0]);
    } else if (sh.id === 'S10a') {
      clearHandAttachment(icedLatte);
      icedLatte.position.set(-0.08, 0.82, -0.35);
    }

    // Populate 4 diverse Manila morning regulars in Act 3 Boom (zero sliced edge figures!)
    const showLine = !!sh.showBusyLine;
    const linePos = [
      ['cust_1', -1.05, 0.0, 0.45],
      ['cust_2', -0.45, 0.0, 0.72],
      ['cust_3', 0.55, 0.0, 0.65],
      ['cust_4', 1.08, 0.0, 0.40],
    ];
    for (const [cid, x, y, z] of linePos) {
      const a = actors[cid];
      if (!a || sh.actors?.[cid]) continue;
      a.visible = showLine;
      if (showLine) {
        a.position.set(x, y, z);
        spatialGuard.snapActorToSupport(a, 'coffee_shop', { defaultY: 0.0 });
      }
    }
  },

  getTrackedProps: () => (builtEnv ? { php500Bill: builtEnv.props.php500Bill } : {}),
});
