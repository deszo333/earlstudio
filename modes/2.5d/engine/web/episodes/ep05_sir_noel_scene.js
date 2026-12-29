/**
 * Earl Studio (2.5D Mode) — EP05 "Ang Kritiko ng Alas-Siyete" Scene Director (Grade-A Rebuild)
 */
import { createEpisodeRuntime25D } from '../core/runtime_25d.js';
import { createSceneStateLedger } from '../core/scene_state_ledger_25d.js';
import { buildEP05CastSpecs, EP05_ACTING } from './ep05_sir_noel_cast.js';
import { buildEP05Sets, EP05_SET_LIGHT_PRESETS } from './ep05_sir_noel_sets.js';

const sceneLedger = createSceneStateLedger({
  locations: {
    coffee_shop: { isInterior: true, floorType: 'oak_plank_cafe', windowSide: 'front', windowType: 'storefront_glass' },
    rival_cafe: { isInterior: false, floorType: 'city_asphalt', windowSide: 'none', windowType: 'none' },
    tapsilogan: { isInterior: false, floorType: 'sidewalk_concrete', windowSide: 'open', windowType: 'none' },
  },
  propTimeline: {
    php500Bill: { revealAt: 118.90, removedAt: 140.00 },
  },
  beatLocationLocks: [
    { start: 0.00, end: 51.20, expectedSet: 'coffee_shop', beat: 'Act 1: Slump & 7:00 AM critic' },
    { start: 51.20, end: 54.25, expectedSet: 'rival_cafe', beat: 'Shot 06b: Rival shop suspicion visual flashback' },
    { start: 54.25, end: 166.80, expectedSet: 'coffee_shop', beat: 'Acts 1c-3: Jeepney reality, grind, boom & truth' },
    { start: 166.80, end: 193.881, expectedSet: 'tapsilogan', beat: 'Act 4: Passing the torch at tapsilogan' },
  ],
});

const COFFEE_SLOTS = {
  barista_center: [0.0, 0.0, -1.25],
  barista_right: [0.48, 0.0, -1.25],
  barista_left: [-0.45, 0.0, -1.25],
  customer_counter_left: [-0.32, 0.0, 0.42],
  customer_counter_wide_left: [-0.52, 0.0, 0.38],
  customer_counter_right: [0.35, 0.0, 0.35],
  customer_center_door: [0.20, 0.0, 0.22],
  customer_door_start: [1.05, 0.0, -1.85],
  customer_door_exit: [0.62, 0.0, -1.45],
  peek_window_left: [-0.46, 0.0, 0.35],
  rival_center: [0.0, 0.0, 0.20],
  tapsi_cook_center: [0.0, 0.0, -1.35],
  tapsi_diner_center: [0.0, 0.0, 0.35],
};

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
    // Resolve declarative named staging slots -> runtime pos/to (zero raw Y in episode.json!)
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
    const showLatte = ['S01a', 'S01b', 'S04a', 'S04b', 'S05a', 'S05b', 'S09a', 'S09b', 'S10a', 'S10b', 'S12a', 'S12b', 'S15a', 'S15b'].includes(sh.id);
    icedLatte.visible = showLatte;
    if (!showLatte) {
      clearHandAttachment(icedLatte);
    } else if (sh.id === 'S05b' || sh.id === 'S10a' || sh.id === 'S10b') {
      clearHandAttachment(icedLatte);
      icedLatte.position.set(-0.08, 0.82, -0.35);
      icedLatte.rotation.set(0, 0, 0);
    }
  },

  getActorPoseOverride: EP05_ACTING.getActorPoseOverride,

  onFrameAfterActors: (frameCtx) => {
    if (!builtEnv) return;
    EP05_ACTING.applyFrameActing(frameCtx);

    const { sh, rawU, actors, spatialGuard } = frameCtx;
    const { icedLatte } = builtEnv.props;

    const noelHoldsCup = ['S01a', 'S01b', 'S04a', 'S04b', 'S05a', 'S09a', 'S09b', 'S12a', 'S12b', 'S15a', 'S15b'].includes(sh.id)
      && !(sh.id === 'S04b' && rawU >= 0.62);
    if (noelHoldsCup && actors.sir_noel?.visible) {
      spatialGuard.attachToActorHand(actors.sir_noel, 'right', icedLatte, [0.02, -0.02, 0.06], [0, 0, 0]);
    } else if (sh.id === 'S04b' && rawU >= 0.62) {
      clearHandAttachment(icedLatte);
      icedLatte.position.set(-0.08, 0.82, -0.35);
    }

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

  getTrackedProps: () => (builtEnv ? { php500Bill: builtEnv.props.php500Bill } : {}),
});
