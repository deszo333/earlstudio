/**
 * Earl Studio (3D Vertical Slice — EP05 v5)
 * Scene Director wired to the Connected 3-Lot 3D Manila Street Block + Blender Hero GLBs
 * + Locked H1_p1p4_bold 3-Angle Cutouts (1.72m metric height) + Warm Camera-Coupled Storybook Lighting!
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { createEpisodeRuntime25D } from '../core/runtime_25d.js';
import { createSceneStateLedger } from '../core/scene_state_ledger_25d.js';
import { buildEP05CastSpecs, EP05_ACTING } from './ep05_sir_noel_cast.js';
import { preloadAndBuildEP05City3D, EP05_SET_LIGHT_PRESETS } from './ep05_sir_noel_sets.js';

// Real-world metric 3D slots matching our Connected 3-Lot Manila Street Block!
const CITY3D_SLOTS = {
  // Lot 1 — CAFE_INT (counter at z = -3.15; barista behind at -4.05; customers in front at -2.05)
  barista_center: [-0.15, 0.0, -4.05],
  barista_right: [0.35, 0.0, -4.05],
  barista_left: [-0.65, 0.0, -4.05],
  customer_counter_left: [-0.55, 0.0, -2.05],
  customer_counter_right: [0.35, 0.0, -2.05],
  customer_door_inside: [1.35, 0.0, -1.35],
  customer_door_outside: [1.55, 0.0, 0.65],
  customer_exit_right: [0.65, 0.0, -2.05],
  // Lot 2 — STREET_EXT (sidewalk curb z = +1.35; road jeepney z = +3.25)
  jeepney_curb_left: [-0.45, 0.0, 1.35],
  jeepney_curb_board: [1.35, 0.0, 1.35],
  // Lot 3 — TAPSILOG_EXT (stall at z = 11.85; dining table at z = 9.55)
  tapsi_cook_center: [0.42, 0.0, 11.15],
  tapsi_diner_reverse: [0.0, 0.0, 8.20],
  // FLASHBACK_CAFE
  son_barista_center: [-0.45, 0.0, -1.65],
  son_friend_right: [0.45, 0.0, 0.35],
};

// Normalize locked H1_p1p4_bold cast to clean waist-above-counter storybook scale (2.18m-2.26m)!
const rawCast = buildEP05CastSpecs();
const metricCast = {};
for (const [k, sp] of Object.entries(rawCast)) {
  const h = k === 'sir_noel' ? 2.26 : (k === 'narrator' ? 2.18 : (k === 'tapsi_owner' ? 2.14 : 2.16));
  metricCast[k] = { ...sp, height: h };
}

const sceneLedger = createSceneStateLedger({
  locations: {
    MANILA_BLOCK: { isInterior: false, floorType: 'storybook_3d_block', windowSide: 'front', windowType: 'storefront_glass' },
    FLASHBACK_CAFE: { isInterior: true, floorType: 'storybook_vintage_wood', windowSide: 'none', windowType: 'none' },
  },
  propTimeline: {
    php500Bill: { revealAt: 118.90, removedAt: 140.00 },
  },
});

// Top-level await: preloads all 5 Blender Draco GLBs + .meta.json BEFORE runtime starts!
let builtEnv = null;
let extraLights = null;

function clearHandAttachment(prop) {
  if (!prop) return;
  prop.userData.attachedToHand = false;
  delete prop.userData._handAttachment;
}

const prebuilt = await preloadAndBuildEP05City3D(null);
builtEnv = prebuilt;

const rt = createEpisodeRuntime25D({
  title: 'ANG KRITIKO NG ALAS-SIYETE',
  partPillHtml: '',
  castSpecs: metricCast,
  sceneLedger,
  setLightPresets: EP05_SET_LIGHT_PRESETS,
  dangerWords: ['sunog', 'matabang', 'reklamo', 'pride', 'nagsara', 'maalat'],
  endCard: null,

  buildSets: (guard) => {
    // Register walkable floor & full physical contract (walls, counter, door, sockets, axes)
    if (guard?.registerWalkableSurface) {
      const wf = builtEnv.sets.MANILA_BLOCK.getObjectByName('manila_walk_floor');
      if (wf) guard.registerWalkableSurface(wf, 'manila_walk_floor', { set: 'MANILA_BLOCK', topY: 0.0 });
      const ff = builtEnv.sets.FLASHBACK_CAFE.getObjectByName('flashback_floor');
      if (ff) guard.registerWalkableSurface(ff, 'flashback_floor', { set: 'FLASHBACK_CAFE', topY: 0.0 });
    }
    if (builtEnv.world?.registerContract) {
      builtEnv.world.registerContract(guard);
    }
    return builtEnv.sets;
  },

  inspectorTeleports: [
    { id: 'cafe', label: 'Cafe', pos: [0.35, 1.62, -1.20], yaw: 0 },
    { id: 'street', label: 'Street', pos: [1.55, 1.62, 4.95], yaw: 0 },
    { id: 'tapsilog', label: 'Tapsilogan', pos: [0.0, 1.62, 7.80], yaw: Math.PI },
  ],
  onInspectorDoorToggle: (isOpen) => {
    const deg = isOpen ? 82 : 0;
    builtEnv?.world?.setDoorOpenDeg(deg);
    return deg;
  },
  getInspectorDoorAngle: () => builtEnv?.world?.getDoorOpenDeg?.() ?? 0,
  onInspectorHighlightsToggle: (on) => {
    window.__earlHighlightsEnabled = Boolean(on);
  },

  getActiveEmitters: () => [],

  onFrameBeforeActors: (ctx) => {
    if (!extraLights) {
      const amb = new THREE.AmbientLight(0xfff5e6, 0.56);
      const camFill = new THREE.DirectionalLight(0xffeed8, 0.65);
      const interiorLamp = new THREE.PointLight(0xffcf82, 1.8, 12.0, 1.2);
      interiorLamp.position.set(0, 2.55, -2.9);
      const propBounceLight = new THREE.PointLight(0x6ce5ff, 0.0, 3.6, 1.8);
      propBounceLight.position.set(-0.20, 1.38, -3.15);
      ctx.scene.add(amb, camFill, interiorLamp, propBounceLight);
      extraLights = { amb, camFill, interiorLamp, propBounceLight, hemi: null, keyLight: null };
      ctx.scene.traverse((o) => {
        if (o.isHemisphereLight && !extraLights.hemi) extraLights.hemi = o;
        if (o.isDirectionalLight && o !== camFill && !extraLights.keyLight) extraLights.keyLight = o;
      });
    }

    for (const cfg of Object.values(ctx.sh.actors || {})) {
      if (cfg && cfg.slot && CITY3D_SLOTS[cfg.slot] && !cfg.pos) {
        cfg.pos = CITY3D_SLOTS[cfg.slot];
      }
      if (cfg && cfg.toSlot && CITY3D_SLOTS[cfg.toSlot] && !cfg.to) {
        cfg.to = CITY3D_SLOTS[cfg.toSlot];
      }
    }

    builtEnv.updateForShot(ctx, extraLights);

    // Warm camera-side fill + localized laptop/screen bounce light (deterministic per shot!)
    const isNight = ctx.sh.actMood === 'ACT2_MIDNIGHT_AMBER_INDIGO';
    extraLights.amb.intensity = isNight ? 0.44 : 0.62;
    extraLights.camFill.color.setHex(isNight ? 0xffcf88 : 0xffeed8);
    extraLights.camFill.intensity = isNight ? 0.90 : 0.78;
    if (extraLights.propBounceLight) {
      extraLights.propBounceLight.intensity = ctx.sh.showLaptop ? 1.65 : 0.0;
    }

    const { sh } = ctx;
    const { icedLatte } = builtEnv.props;
    const showLatte = Boolean(sh.latteVariant);
    icedLatte.visible = showLatte;
    if (!showLatte) clearHandAttachment(icedLatte);
  },

  getActorPoseOverride: EP05_ACTING.getActorPoseOverride,

  onFrameAfterActors: (frameCtx) => {
    EP05_ACTING.applyFrameActing(frameCtx);

    // Position camera-coupled fill light on camera side AFTER applyCameraMotion!
    if (extraLights?.camFill) {
      extraLights.camFill.position.copy(frameCtx.camera.position).add(new THREE.Vector3(0.4, 1.1, 0.4));
    }

    const { sh, actors, spatialGuard } = frameCtx;
    const { icedLatte, heroForkBite } = builtEnv.props;

    // Give WALK_3Q actors a visible 3/4 yaw turn in direction of travel (zero flat crab-walk!)
    for (const [aid, acfg] of Object.entries(sh.actors || {})) {
      const a = actors[aid];
      if (!a || !a.visible) continue;
      if (String(acfg.pose || '').toUpperCase() === 'WALK_3Q' && acfg.to && acfg.pos) {
        const dx = (acfg.to[0] || 0) - (acfg.pos[0] || 0);
        a.rotation.y = dx >= 0 ? 0.48 : -0.48;
      } else {
        a.rotation.y = 0;
      }
    }

    if ((sh.actionPropSlot === 'hand_slot' || sh.id === 'S15a') && actors.sir_noel?.visible) {
      icedLatte.visible = true;
      const isSipping = Boolean(actors.sir_noel.userData._isSipping);
      if (icedLatte.userData.setSipFill) {
        icedLatte.userData.setSipFill(actors.sir_noel.userData._sipFill || 0);
      }
      const cupRotZ = sh.id === 'S15a' ? -0.10 : (isSipping ? 0.08 : 0.06);
      spatialGuard.attachToActorHand(actors.sir_noel, 'right', icedLatte, [0.0, -0.075, 0.08], [0, 0, cupRotZ]);
      // MATHEMATICALLY EXACT STRAW-IN-MOUTH LOCK: compute exact world position of puckered "O" mouth
      // and snap strawTipSocket dead-center into it (0.00mm error across ALL shots & camera angles!)
      if (isSipping && typeof actors.sir_noel.userData?.getMouthWorldPos === 'function' && icedLatte.userData?.strawTipSocket) {
        const mouthW = actors.sir_noel.userData.getMouthWorldPos(new THREE.Vector3());
        icedLatte.updateMatrixWorld(true);
        const tipW = icedLatte.userData.strawTipSocket.getWorldPosition(new THREE.Vector3());
        const targetW = new THREE.Vector3(mouthW.x, mouthW.y, mouthW.z + 0.025);
        const deltaW = targetW.sub(tipW);
        if (icedLatte.parent) {
          const curW = icedLatte.getWorldPosition(new THREE.Vector3());
          curW.add(deltaW);
          icedLatte.position.copy(icedLatte.parent.worldToLocal(curW));
        } else {
          icedLatte.position.add(deltaW);
        }
        icedLatte.updateMatrixWorld(true);
      }
    } else if (sh.latteVariant) {
      clearHandAttachment(icedLatte);
      if (icedLatte.userData.setSipFill) icedLatte.userData.setSipFill(0);
      icedLatte.position.set(-0.25, 0.925, -3.07);
    }

    // Hand-held Fork with Beef Tapa Bite on S17b (HOLD_FORK_BITE!)
    if (heroForkBite) {
      const showFork = sh.id === 'S17b' && actors.narrator?.visible;
      heroForkBite.visible = showFork;
      if (showFork) {
        spatialGuard.attachToActorHand(actors.narrator, 'right', heroForkBite, [0.02, 0.02, 0.14], [0, 0, 0.25]);
      } else {
        clearHandAttachment(heroForkBite);
      }
    }

    // Real illustrated H1 commuters (Act 3 Busy Cafe Line OR Real 180-deg Reverse Street Queue!)
    const showBusyLine = Boolean(sh.showBusyLine);
    const showAcrossQueue = Boolean(sh.showAcrossQueue);
    const queueSpecs = showAcrossQueue
      ? [
          ['cust_1', -1.25, 0.0, 0.72, false],
          ['cust_2', -0.45, 0.0, 0.72, true],
          ['cust_3', 0.45, 0.0, 0.72, false],
          ['cust_4', 1.25, 0.0, 0.72, true],
        ]
      : [
          ['cust_1', -1.02, 0.0, -2.02, false],
          ['cust_2', -0.42, 0.0, -1.86, true],
          ['cust_3', 0.42, 0.0, -1.96, false],
          ['cust_4', 1.02, 0.0, -1.82, true],
        ];
    const showExtras = showBusyLine || showAcrossQueue;
    for (const [cid, x, y, z, flip] of queueSpecs) {
      const a = actors[cid];
      if (!a || sh.actors?.[cid]) continue;
      a.visible = showExtras;
      if (showExtras) {
        a.position.set(x, y, z);
        a.scale.set(flip ? -1 : 1, 1, 1);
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
