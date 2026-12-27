/**
 * Earl Studio (2.5D Mode) — EP03 Part 2: "Mga Daga sa Kisame" Enclosed E3 Sets (Engine v5.1)
 *
 * 100% composed from promoted studio Theme Pack & Kit builders:
 *   - `themes/ph_suburban_home/architecture.js` (`buildSuburbanInterior` -> `buildInteriorRoomShell`)
 *   - `core/props_25d_kit.js` (including 7 newly promoted props: `buildCeilingFan`, `buildTornBreadBag`,
 *     `buildBiscuitTin`, `buildRoastChickenPlatter`, `buildInsulationRoll`, `buildMetalSlideBolt`, `buildPowerDrill`)
 *   - ZERO duplicated room shells! ZERO trapped local prop builders! ZERO caustic walls!
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { makeWoodMat } from '../../../../../engine/web/core/pbr_textures.js';
import { buildAmbientMotes } from '../../../../../engine/web/core/story_fx.js';
import { buildSuburbanInterior } from '../../../themes/ph_suburban_home/architecture.js';
import {
  buildLightPoolDecal,
  buildPracticalBulb,
  buildWindowLightShaft,
  setup25DSet,
} from '../core/env_25d_helpers.js';
import { makeContactAOShadow } from '../core/lighting_engine_25d.js';
import {
  buildOverheadSketchSheet,
  buildTopDownSleepingBedOverlay,
} from '../core/illustration_renderer_25d.js';
import {
  buildBed,
  buildBiscuitTin,
  buildCeilingFan,
  buildCeilingHatch,
  buildChair,
  buildEmptyWallNailMark,
  buildInsulationRoll,
  buildJalousieWindow,
  buildMetalSlideBolt,
  buildMovingBox,
  buildPaperStack,
  buildPowerDrill,
  buildRoastChickenPlatter,
  buildStairwellModule,
  buildSteamingMug,
  buildStepLadder,
  buildSwingDoor,
  buildTable,
  buildTornBreadBag,
} from '../core/props_25d_kit.js';
import { KISAME_CAST } from './ep03_kisame_cast.js';

// ============================================================================
// SET 1: child_bedroom_night (L01-L02 cold open + L05-L06 flashback)
// 1998 childhood bedroom: slate-blue matte walls, warm plywood+liston ceiling
// with recessed rattling ceiling hatch & spinning PH ceiling fan, moonlit
// right jalousie window, bedside lamp, and grounded family bed!
// ============================================================================
export function buildChildBedroomNightSet(guard) {
  const g = new THREE.Group();
  g.name = 'child_bedroom_night';

  const CEIL_Y = 3.68;
  g.add(buildSuburbanInterior(guard, {
    set: 'child_bedroom_night',
    width: 10.5, depth: 12, height: CEIL_Y, centerZ: 0.5,
    backWallZ: -4.1, sideWallX: 4.3, plusZWallZ: 6.2,
    wallHex: 0x516078, wallEmissiveLift: 0.10, wallAgedSpeckles: false,
    ceilingPanelHex: '#635c66', ceilingBattenHex: '#28201a',
    portalCutout: { x: -0.05, z: -1.85, w: 1.24, d: 1.18 },
    floorType: 'wood', floorHex: 0x4b3322, floorRepeat: [5, 5],
    withWainscot: true, withSideWainscot: false, wainscotH: 1.02, wainscotHex: 0x35261c,
    withChairRail: true, withCrown: false, trimHex: 0x261a12,
  }));

  const hatch = buildCeilingHatch({ w: 1.24, d: 1.18, stainIntensity: 0.55, openAngle: 0, cavityDepth: 1.4 });
  hatch.position.set(-0.05, CEIL_Y, -1.85);
  g.add(hatch);

  const fan = buildCeilingFan({ blades: 3, span: 1.32, dropH: 0.44, bladeHex: '#6e5742' });
  fan.position.set(0.08, CEIL_Y, -0.55);
  g.add(fan);

  const jalWin = buildJalousieWindow({ w: 1.48, h: 1.38, slats: 9, nightMode: true });
  jalWin.position.set(1.75, 2.15, -3.96);
  g.add(jalWin);
  const moonShaft = buildWindowLightShaft(2.0, 4.6, '#9bbce8', 0.18);
  moonShaft.position.set(1.12, 1.75, -2.55);
  moonShaft.rotation.y = -0.24;
  g.add(moonShaft);

  const bed = buildBed({
    w: 1.82, l: 2.18, h: 0.56,
    frameHex: 0x4b2f1c, blanketHex: '#3f5674', pillowHex: '#cbd5e1', unmade: false,
  });
  bed.position.set(-0.22, 0, -2.25);
  bed.add(makeContactAOShadow(1.16, 1.28, 0.72));
  g.add(bed);
  guard.registerSolid(bed, 'child_bedroom_bed', { set: 'child_bedroom_night', margin: 0.04 });

  const sleepingLayer = buildTopDownSleepingBedOverlay({
    w: 1.68, l: 2.00, lampSide: 'left',
    subjects: [
      { opts: KISAME_CAST.kid_narrator, cx: 0.30, cy: 0.28, scale: 0.34, tiltRad: 0.08 },
      { opts: KISAME_CAST.kid_bea, cx: 0.70, cy: 0.28, scale: 0.34, tiltRad: -0.08 },
    ],
  });
  sleepingLayer.position.set(-0.22, 0.725, -2.23);
  g.add(sleepingLayer);

  const stand = buildTable({ w: 0.62, h: 0.58, d: 0.50, woodHex: 0x4a2f1c, runner: false, apron: true });
  stand.position.set(-1.55, 0, -2.75);
  stand.add(makeContactAOShadow(0.38, 0.32, 0.64));
  g.add(stand);
  guard.registerSolid(stand, 'child_bedroom_stand', { set: 'child_bedroom_night', margin: 0.03 });

  const nightLamp = buildPracticalBulb([-1.55, 0.84, -2.75], {
    radius: 0.10, color: 0xffc470, intensity: 4.8, distance: 8.5, cordHeight: 0,
  });
  g.add(nightLamp);
  const lampPool = buildLightPoolDecal([-1.32, 0.015, -2.42], { radius: 1.28, colorHex: '#ffca7a', opacity: 0.30 });
  g.add(lampPool);

  const moonFill = new THREE.PointLight(0x88aee6, 3.8, 12.0, 1.15);
  moonFill.position.set(1.6, 2.5, -1.5);
  g.add(moonFill);

  const motes = buildAmbientMotes(22, 0xc8dcf8, { x: 6, y: 3.3, z: 6 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.fan = fan;
  g.userData.hatch = hatch;
  g.userData.sleepingLayer = sleepingLayer;
  g.userData.updateAmbient = (t, rawU) => {
    fan.userData.update(t, 2.1);
    nightLamp.userData.update(t);
    moonShaft.rotation.z = Math.sin(t * 0.45) * 0.016;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 2: present_hallway_table (L03-L04, L23-L29)
// Continuity-locked present-day ancestral dining/hallway from Part 1:
// empty wall nail mark, right-rear matte narra stairwell, aged paper stack,
// revealed overhead sketch on table, AND Ate Bea's back-facing secret sketch!
// ============================================================================
export function buildPresentHallwayTableSet(guard) {
  const g = new THREE.Group();
  g.name = 'present_hallway_table';

  g.add(buildSuburbanInterior(guard, {
    set: 'present_hallway_table',
    width: 11, depth: 13, height: 3.85, centerZ: 0.5,
    backWallZ: -4.6, sideWallX: 4.6, plusZWallZ: 6.4,
    wallHex: 0x96856e, wallEmissiveLift: 0.14,
    ceilingPanelHex: '#b8a586', ceilingBattenHex: '#3c2617',
    floorType: 'tile', floorHex: 0xc0b098, floorGroutHex: 0x766756, floorRepeat: [6, 6],
    withWainscot: true, withSideWainscot: false, wainscotH: 1.08, wainscotHex: 0x63452e,
    withChairRail: true, withCrown: false, trimHex: 0x3a2415,
  }));

  const stairwell = buildStairwellModule({
    steps: 7, width: 1.78, stepH: 0.22, stepD: 0.32, landingDepth: 1.25,
    woodHex: 0x5c3c24, doorOpenAngle: 0.20,
    withUpperSconce: true, sconceIntensity: 4.0, withRunner: false,
  });
  stairwell.position.set(2.15, 0, -2.55);
  g.add(stairwell);
  guard.registerSolid(stairwell, 'present_stairwell', { set: 'present_hallway_table', margin: 0.04 });
  if (stairwell.userData.topDoor) {
    guard.registerDoor(stairwell.userData.topDoor, 'present_upper_door', { set: 'present_hallway_table' });
  }

  // Cross-cut continuity mark from EP03 Pt 1!
  const emptyNail = buildEmptyWallNailMark({ w: 0.80, h: 0.60 });
  emptyNail.position.set(-1.35, 2.52, -4.44);
  g.add(emptyNail);

  const leftSconce = buildPracticalBulb([-1.35, 3.02, -4.32], { radius: 0.085, color: 0xffd28c, intensity: 4.8, distance: 12.0, cordHeight: 0 });
  g.add(leftSconce);
  const rightFill = new THREE.PointLight(0xffd89c, 4.6, 11.0, 1.15);
  rightFill.position.set(0.85, 2.15, -3.55);
  g.add(rightFill);

  const chairL = buildChair({ woodHex: 0x4d301c, seatH: 0.48, backH: 1.06 });
  chairL.position.set(-0.62, 0, -1.28); chairL.rotation.y = 0.14; g.add(chairL);
  const chairR = buildChair({ woodHex: 0x4d301c, seatH: 0.48, backH: 1.06 });
  chairR.position.set(0.66, 0, -1.32); chairR.rotation.y = -0.18; g.add(chairR);

  const boxCorner = buildMovingBox({ w: 0.58, h: 0.46, d: 0.48, label: 'SALA' });
  boxCorner.position.set(-1.85, 0, -2.15); boxCorner.rotation.y = 0.22;
  boxCorner.add(makeContactAOShadow(0.36, 0.30, 0.66));
  g.add(boxCorner);
  guard.registerSolid(boxCorner, 'present_box_corner', { set: 'present_hallway_table', margin: 0.03 });

  const table = buildTable({ w: 2.18, h: 0.86, d: 0.88, woodHex: 0x4b2f1c, runner: false, apron: true });
  table.position.set(-0.02, 0, -0.04);
  g.add(table);
  guard.registerSolid(table, 'present_dining_table', { set: 'present_hallway_table', margin: 0.03 });

  const tableStack = buildPaperStack({
    w: 0.44, d: 0.56, thickness: 0.17, sheets: 10,
    tintHex: '#d8c08a', weathered: true, withContactAO: true,
  });
  guard.placeOnTop(tableStack, table, { x: -0.34, z: -0.02, set: 'present_hallway_table', name: 'present_paper_stack' });
  tableStack.rotation.y = 0.12;
  g.add(tableStack);

  const topOpenSketch = buildOverheadSketchSheet({
    w: 0.44, h: 0.56, mode: 'pt2_table_revealed_kids', lodStage: 2, detailLevel: 0.72,
    dateNote: 'Abr. 2004',
    subjects: [
      { opts: KISAME_CAST.teen_narrator_2004, cx: 0.36, cy: 0.37, scale: 0.26, tiltRad: 0.08 },
      { opts: KISAME_CAST.teen_bea_2004, cx: 0.64, cy: 0.37, scale: 0.26, tiltRad: -0.08 },
    ],
  });
  topOpenSketch.rotation.x = -Math.PI / 2;
  topOpenSketch.rotation.z = -0.08;
  topOpenSketch.position.set(0.26, table.userData.surfaceY + 0.015, 0.02);
  topOpenSketch.name = 'pt2_table_revealed_sketch';
  g.add(topOpenSketch);

  // Secret bottom drawing held by Ate Bea — viewers see ONLY the yellowed blank back!
  const secretBackSheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.58, 0.012),
    makeWoodMat(0xd5bd8a, 1, 1),
  );
  secretBackSheet.name = 'secret_bottom_sketch_back';
  secretBackSheet.visible = false;
  secretBackSheet.castShadow = true;
  g.add(secretBackSheet);

  const bulb = buildPracticalBulb([-0.05, 3.10, -0.20], { radius: 0.105, color: 0xffcd84, intensity: 5.0, distance: 11.5, cordHeight: 0.78 });
  g.add(bulb);
  const tablePool = buildLightPoolDecal([-0.02, table.userData.surfaceY + 0.008, -0.04], { radius: 1.05, colorHex: '#ffdfaa', opacity: 0.24 });
  g.add(tablePool);

  const motes = buildAmbientMotes(26, 0xffe0aa, { x: 6.5, y: 3.4, z: 6.5 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.table = table;
  g.userData.topOpenSketch = topOpenSketch;
  g.userData.secretBackSheet = secretBackSheet;
  g.userData.updateAmbient = (t, rawU) => {
    bulb.userData.update(t);
    leftSconce.userData.update(t + 0.7);
    stairwell.userData.update(t);
    bulb.rotation.z = Math.sin(t * 1.1) * 0.024;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 3: morning_ph_kitchen (L07-L13)
// Early-morning Filipino kitchen: cream tile floor, sage-cream walls,
// sunbeam jalousie window, dining table w/ steaming coffee mug, AND hero
// counter displaying torn bread bag + open biscuit tin + half litsong manok!
// ============================================================================
export function buildMorningPhKitchenSet(guard) {
  const g = new THREE.Group();
  g.name = 'morning_ph_kitchen';

  g.add(buildSuburbanInterior(guard, {
    set: 'morning_ph_kitchen',
    width: 11, depth: 12.5, height: 3.72, centerZ: 0.5,
    backWallZ: -3.9, sideWallX: 4.5, plusZWallZ: 6.2,
    wallHex: 0x9aa08c, wallEmissiveLift: 0.14,
    ceilingPanelHex: '#c6b89e', ceilingBattenHex: '#46301f',
    floorType: 'tile', floorHex: 0xcfc4ae, floorGroutHex: 0x837766, floorRepeat: [6, 6],
    withWainscot: true, withSideWainscot: false, wainscotH: 1.05, wainscotHex: 0x5c6858,
    withChairRail: true, withCrown: true, trimHex: 0x3b2618,
  }));

  const win = buildJalousieWindow({ w: 1.54, h: 1.40, slats: 10, nightMode: false });
  win.position.set(1.78, 2.22, -3.76);
  g.add(win);
  const sunShaft = buildWindowLightShaft(2.2, 4.4, '#ffe9b8', 0.22);
  sunShaft.position.set(1.18, 1.68, -2.35);
  sunShaft.rotation.y = -0.26;
  g.add(sunShaft);

  // Back wooden cupboard (half-open feel via recessed trim)
  const cupboard = buildTable({ w: 1.85, h: 0.96, d: 0.68, woodHex: 0x5c3e26, runner: false, apron: true });
  cupboard.position.set(-0.92, 0, -3.32);
  g.add(cupboard);
  guard.registerSolid(cupboard, 'kitchen_back_cupboard', { set: 'morning_ph_kitchen', margin: 0.03 });

  // Hero kitchen counter holding missing-food evidence (bread bag, biscuit tin, half litsong manok!)
  const counter = buildTable({ w: 2.38, h: 0.88, d: 0.86, woodHex: 0x5a3a22, runner: true, apron: true });
  counter.position.set(0.0, 0, -0.18);
  g.add(counter);
  guard.registerSolid(counter, 'kitchen_hero_counter', { set: 'morning_ph_kitchen', margin: 0.03 });

  const breadBag = buildTornBreadBag({ w: 0.34, h: 0.17, d: 0.20 });
  guard.placeOnTop(breadBag, counter, { x: -0.14, z: -0.14, set: 'morning_ph_kitchen', name: 'kitchen_bread_bag' });
  breadBag.rotation.y = 0.24;
  g.add(breadBag);

  const biscuitTin = buildBiscuitTin({ w: 0.30, h: 0.23, d: 0.25, lidOpen: true });
  guard.placeOnTop(biscuitTin, counter, { x: 0.28, z: -0.18, set: 'morning_ph_kitchen', name: 'kitchen_biscuit_tin' });
  biscuitTin.rotation.y = -0.14;
  g.add(biscuitTin);

  const chickenPlatter = buildRoastChickenPlatter({ radius: 0.30, halfMissing: true });
  guard.placeOnTop(chickenPlatter, counter, { x: 0.80, z: -0.14, set: 'morning_ph_kitchen', name: 'kitchen_roast_chicken' });
  chickenPlatter.rotation.y = -0.12;
  g.add(chickenPlatter);

  // Dining mug for Tatay dismissing questions (L12-L13)
  const coffeeMug = buildSteamingMug({ bodyHex: '#ede7da', stripeHex: '#b45309', withSteam: true });
  guard.placeOnTop(coffeeMug, counter, { x: 0.56, z: 0.08, set: 'morning_ph_kitchen', name: 'kitchen_tatay_mug' });
  g.add(coffeeMug);

  const chair = buildChair({ woodHex: 0x4b2f1c, seatH: 0.48, backH: 1.06 });
  chair.position.set(0.0, 0, -1.32);
  g.add(chair);

  const pendant = buildPracticalBulb([0.05, 3.04, -0.35], { radius: 0.10, color: 0xffdf9e, intensity: 4.8, distance: 12.0, cordHeight: 0.72 });
  g.add(pendant);
  const fillL = new THREE.PointLight(0xffe8c2, 6.2, 12.0, 1.12);
  fillL.position.set(-1.15, 1.85, -2.05);
  g.add(fillL);
  const backBounce = new THREE.PointLight(0xf6ead0, 4.4, 10.5, 1.15);
  backBounce.position.set(-0.65, 1.95, -2.65);
  g.add(backBounce);

  const motes = buildAmbientMotes(20, 0xfff0cc, { x: 6, y: 3.3, z: 6 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.counter = counter;
  g.userData.coffeeMug = coffeeMug;
  g.userData.updateAmbient = (t, rawU) => {
    pendant.userData.update(t);
    coffeeMug.userData.updateSteam(t, rawU);
    sunShaft.rotation.z = Math.sin(t * 0.5) * 0.014;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 4: upstairs_hallway_bolt (L14-L21)
// Sage-ochre narra-plank upstairs corridor with punched-through hatch portal,
// left closed bedroom door, right jalousie window, step ladder, Tatay's
// insulation roll, handheld cordless drill, and mounted iron slide bolt!
// ============================================================================
export function buildUpstairsHallwayBoltSet(guard) {
  const g = new THREE.Group();
  g.name = 'upstairs_hallway_bolt';

  const CEIL_Y = 3.38;
  const HATCH_X = 0.08;
  const HATCH_Z = -1.65;

  g.add(buildSuburbanInterior(guard, {
    set: 'upstairs_hallway_bolt',
    width: 10, depth: 12, height: CEIL_Y, centerZ: 0.5,
    backWallZ: -3.8, sideWallX: 4.2, plusZWallZ: 6.2,
    wallHex: 0x7c806d, wallEmissiveLift: 0.12,
    ceilingPanelHex: '#bca98c', ceilingBattenHex: '#3c2617',
    portalCutout: { x: HATCH_X, z: HATCH_Z, w: 1.24, d: 1.18 },
    floorType: 'wood', floorHex: 0x5b3d28, floorRepeat: [5, 6],
    withWainscot: true, withSideWainscot: false, wainscotH: 1.02, wainscotHex: 0x452f20,
    withChairRail: true, withCrown: false, trimHex: 0x3a2415,
  }));

  const leftRoomDoor = buildSwingDoor({ w: 1.24, h: 2.38, woodHex: 0x5c3a24, withRecess: true, swingOut: false });
  leftRoomDoor.position.set(-2.35, 0, -3.65);
  leftRoomDoor.userData.setOpenAngle(0);
  g.add(leftRoomDoor);
  guard.registerDoor(leftRoomDoor, 'bolt_left_bedroom_door', { set: 'upstairs_hallway_bolt' });

  const jalWinRight = buildJalousieWindow({ w: 1.38, h: 1.36, slats: 9, nightMode: false });
  jalWinRight.position.set(1.92, 2.02, -3.62);
  g.add(jalWinRight);
  const rightShaft = buildWindowLightShaft(1.8, 3.8, '#d4e2ef', 0.16);
  rightShaft.position.set(1.45, 1.45, -2.55);
  rightShaft.rotation.y = -0.26;
  g.add(rightShaft);

  const hatch = buildCeilingHatch({ w: 1.24, d: 1.18, stainIntensity: 0.72, openAngle: 0, cavityDepth: 1.55 });
  hatch.position.set(HATCH_X, CEIL_Y, HATCH_Z);
  g.add(hatch);

  // Heavy iron slide bolt mounted visibly on the front edge of the hatch frame!
  const hatchBolt = buildMetalSlideBolt({ scale: 1.15, open: true });
  hatchBolt.position.set(HATCH_X + 0.05, CEIL_Y - 0.04, HATCH_Z + 0.62);
  hatchBolt.rotation.x = 0.25;
  hatchBolt.visible = false;
  g.add(hatchBolt);

  const ladder = buildStepLadder({ height: 1.66, width: 0.68, rungs: 5, woodHex: 0x7c5332 });
  ladder.position.set(HATCH_X, 0, HATCH_Z + 0.16);
  ladder.rotation.y = 0.42;
  g.add(ladder);
  guard.registerSolid(ladder, 'bolt_step_ladder', { set: 'upstairs_hallway_bolt', margin: 0.04, ignoreActors: ['tatay'] });

  const insulationRoll = buildInsulationRoll({ length: 0.92, radius: 0.21 });
  insulationRoll.name = 'tatay_insulation_roll';
  insulationRoll.visible = false;
  g.add(insulationRoll);

  const powerDrill = buildPowerDrill({ length: 0.28 });
  powerDrill.name = 'tatay_power_drill';
  powerDrill.visible = false;
  g.add(powerDrill);

  const hallSconce = buildPracticalBulb([-0.35, 2.48, -3.52], { radius: 0.085, color: 0xffd088, intensity: 4.5, distance: 11.5, cordHeight: 0 });
  g.add(hallSconce);
  const hallFill = new THREE.PointLight(0xffdfb0, 3.8, 10.0, 1.2);
  hallFill.position.set(0.15, 2.35, -0.35);
  g.add(hallFill);
  const hallLeftFill = new THREE.PointLight(0xffe4b8, 7.6, 12.5, 1.08);
  hallLeftFill.position.set(-1.15, 1.85, -2.15);
  g.add(hallLeftFill);

  const motes = buildAmbientMotes(24, 0xf2e2c4, { x: 6.5, y: 3.1, z: 6.5 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.hatch = hatch;
  g.userData.hatchBolt = hatchBolt;
  g.userData.insulationRoll = insulationRoll;
  g.userData.powerDrill = powerDrill;
  g.userData.updateAmbient = (t, rawU) => {
    hallSconce.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 5: hatch_bolt_macro (L17 close-up mount + L22 "Kaya nga." metallic SNAP!)
// Tight macro framing directly on weathered wood hatch trim & heavy iron bolt.
// ============================================================================
export function buildHatchBoltMacroSet(guard) {
  const g = new THREE.Group();
  g.name = 'hatch_bolt_macro';

  g.add(buildSuburbanInterior(guard, {
    set: 'hatch_bolt_macro',
    width: 8, depth: 8, height: 4.6, centerZ: 0.5,
    backWallZ: -2.2, sideWallX: 3.8, plusZWallZ: 4.5,
    wallMat: makeWoodMat(0x4c3726, 3, 2),
    ceilingPanelHex: '#8d7b63', ceilingBattenHex: '#2f1f14',
    floorType: 'wood', floorHex: 0x3b2a1e, floorRepeat: [3, 3],
    withWainscot: false, withChairRail: false, withCrown: false,
  }));

  // Weathered honey-oak timber hatch frame board facing camera (high contrast behind iron bolt!)
  const hatchBoard = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 0.14), makeWoodMat(0x8c6644, 3, 2));
  hatchBoard.position.set(0, 2.15, -1.25);
  hatchBoard.receiveShadow = true;
  g.add(hatchBoard);
  guard.registerSolid(hatchBoard, 'macro_hatch_board', { set: 'hatch_bolt_macro', margin: 0.04 });

  // Vertical dark gap seam showing hatch door meeting the frame
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.52, 0.16), makeWoodMat(0x16110e, 1, 1));
  seam.position.set(0.32, 2.15, -1.23);
  g.add(seam);

  // HERO Heavy Brushed-Steel Sliding Barrel Bolt animated cleanly via `setLocked(u)`!
  const macroBolt = buildMetalSlideBolt({ scale: 2.35, plateHex: 0x626b78, boltHex: 0xb4bfcc, open: true });
  macroBolt.position.set(-0.08, 2.15, -1.14);
  g.add(macroBolt);

  const lamp = buildPracticalBulb([-0.65, 3.05, 0.25], { radius: 0.08, color: 0xffd89c, intensity: 6.4, distance: 9.5, cordHeight: 0 });
  g.add(lamp);
  const workKey = new THREE.PointLight(0xffe7c2, 6.8, 8.5, 1.15);
  workKey.position.set(0.0, 2.25, 0.55);
  g.add(workKey);
  const rimR = new THREE.PointLight(0x9bc0f0, 4.8, 8.0, 1.15);
  rimR.position.set(1.4, 2.3, 0.35);
  g.add(rimR);

  const motes = buildAmbientMotes(16, 0xffe4b2, { x: 4, y: 3.2, z: 3 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.macroBolt = macroBolt;
  g.userData.updateAmbient = (t, rawU) => {
    lamp.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}
