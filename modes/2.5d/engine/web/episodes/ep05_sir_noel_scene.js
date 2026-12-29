/**
 * Earl Studio (2.5D Mode v7) — EP05 "Ang Kritiko ng Alas-Siyete" Plate-Compositor Scene Director
 */
import { createEpisodeRuntime25D } from '../core/runtime_25d.js';
import { createSceneStateLedger } from '../core/scene_state_ledger_25d.js';
import { buildEP05CastSpecs, EP05_ACTING } from './ep05_sir_noel_cast.js';
import { buildEP05Sets, EP05_SET_LIGHT_PRESETS } from './ep05_sir_noel_sets.js';
import { Z_PLANES } from '../core/plate_stage_25d.js';

const V7_SLOTS = {
  // CAFE_INT: strict depth separation (barista z=-1.35 < counter z=-0.35 < customer z=+0.55)
  barista_center: [0.0, 0.0, Z_PLANES.L3_ACTOR_BACK],
  barista_right: [0.42, 0.0, Z_PLANES.L3_ACTOR_BACK],
  barista_left: [-0.42, 0.0, Z_PLANES.L3_ACTOR_BACK],
  customer_counter_left: [-0.28, 0.0, Z_PLANES.L5_ACTOR_FRONT],
  customer_counter_right: [0.32, 0.0, Z_PLANES.L5_ACTOR_FRONT],
  customer_door_enter: [1.35, 0.0, Z_PLANES.L5_ACTOR_FRONT],
  customer_exit_right: [1.55, 0.0, Z_PLANES.L5_ACTOR_FRONT],
  customer_exit_left: [-1.45, 0.0, Z_PLANES.L5_ACTOR_FRONT],
  // STREET_EXT
  jeepney_curb_left: [-0.65, 0.0, 0.40],
  jeepney_curb_board: [0.45, 0.0, 0.40],
  // FLASHBACK_CAFE
  son_barista_center: [-0.38, 0.0, Z_PLANES.L3_ACTOR_BACK],
  son_friend_right: [0.42, 0.0, Z_PLANES.L5_ACTOR_FRONT],
  // TAPSILOG_EXT
  tapsi_cook_center: [0.0, 0.0, Z_PLANES.L3_ACTOR_BACK],
  // STREET_REVERSE
  tapsi_diner_reverse: [0.0, 0.0, 0.55],
};

const sceneLedger = createSceneStateLedger({
  locations: {
    CAFE_INT: { isInterior: true, floorType: 'e3_plate_wood', windowSide: 'right', windowType: 'storefront_glass' },
    STREET_EXT: { isInterior: false, floorType: 'e3_plate_concrete', windowSide: 'none', windowType: 'none' },
    FLASHBACK_CAFE: { isInterior: true, floorType: 'e3_plate_vintage_wood', windowSide: 'front', windowType: 'storefront_glass' },
    TAPSILOG_EXT: { isInterior: false, floorType: 'e3_plate_sidewalk', windowSide: 'open', windowType: 'none' },
    STREET_REVERSE: { isInterior: false, floorType: 'e3_plate_street', windowSide: 'open', windowType: 'none' },
  },
  propTimeline: {
    php500Bill: { revealAt: 118.90, removedAt: 140.00 },
  },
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
      if (cfg && cfg.slot && V7_SLOTS[cfg.slot] && !cfg.pos) {
        cfg.pos = V7_SLOTS[cfg.slot];
      }
      if (cfg && cfg.toSlot && V7_SLOTS[cfg.toSlot] && !cfg.to) {
        cfg.to = V7_SLOTS[cfg.toSlot];
      }
    }
    builtEnv.updateForShot(ctx);
    const { sh } = ctx;
    const { icedLatte } = builtEnv.props;
    const showLatte = Boolean(sh.latteVariant);
    icedLatte.visible = showLatte;
    if (!showLatte) clearHandAttachment(icedLatte);
  },

  getActorPoseOverride: EP05_ACTING.getActorPoseOverride,

  onFrameAfterActors: (frameCtx) => {
    if (!builtEnv) return;
    EP05_ACTING.applyFrameActing(frameCtx);

    const { sh, actors, spatialGuard } = frameCtx;
    const { icedLatte } = builtEnv.props;
    const loc = sh.location_id || sh.set || 'CAFE_INT';

    // Strict hand-socket parenting for iced latte whenever actionPropSlot === 'hand_slot'
    if (sh.actionPropSlot === 'hand_slot' && actors.sir_noel?.visible) {
      spatialGuard.attachToActorHand(actors.sir_noel, 'right', icedLatte, [0.02, -0.02, 0.08], [0, 0, 0]);
    } else if (sh.latteVariant) {
      clearHandAttachment(icedLatte);
      icedLatte.position.set(0.0, 0.88, Z_PLANES.L4_COUNTER_FG + 0.08);
    }

    // Real illustrated H1 morning regulars (in QUEUE_CHAT_HOLDING_CUP — ZERO unison waving, ZERO stickmen!)
    const showBusyQueue = Boolean(sh.showBusyLine);
    const showAcrossQueue = loc === 'STREET_REVERSE';
    const queueSpecs = showAcrossQueue
      ? [
          ['cust_1', -0.92, 0.0, -3.10, 0.56, true],
          ['cust_2', -0.35, 0.0, -3.15, 0.56, false],
          ['cust_3', 0.32, 0.0, -3.12, 0.56, true],
          ['cust_4', 0.88, 0.0, -3.08, 0.56, false],
        ]
      : [
          ['cust_1', -0.95, 0.0, Z_PLANES.L5_ACTOR_FRONT + 0.12, 1.0, false],
          ['cust_2', -0.32, 0.0, Z_PLANES.L5_ACTOR_FRONT + 0.25, 1.0, true],
          ['cust_3', 0.42, 0.0, Z_PLANES.L5_ACTOR_FRONT + 0.18, 1.0, false],
          ['cust_4', 0.98, 0.0, Z_PLANES.L5_ACTOR_FRONT + 0.08, 1.0, true],
        ];
    const showExtras = showBusyQueue || showAcrossQueue;
    for (const [cid, x, y, z, sc, flip] of queueSpecs) {
      const a = actors[cid];
      if (!a || sh.actors?.[cid]) continue;
      a.visible = showExtras;
      if (showExtras) {
        a.position.set(x, y, z);
        a.scale.set(flip ? -sc : sc, sc, sc);
        a.userData.setPose({
          expr: 'happy',
          pose: 'QUEUE_CHAT_HOLDING_CUP',
          orientation: 'THREE_QUARTER',
          talking: false,
          t: frameCtx.t,
        });
      }
    }
  },

  getTrackedProps: () => (builtEnv ? { php500Bill: builtEnv.props.php500Bill } : {}),
});
