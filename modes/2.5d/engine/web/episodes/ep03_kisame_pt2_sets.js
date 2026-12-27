/**
 * Earl Studio (2.5D Mode) — EP03 Part 2 (COMPLETE FINALE): "Mga Daga sa Kisame" Enclosed E3 Sets (Engine v5.1)
 *
 * Includes ALL 7 Principal Acting/Visual/Polish Notes:
 *   1. Exhausted, burdened Tatay (`tiredEyes: true` in cast)
 *   2. Thin curved yellowed paper sheet (`buildCurledPaperSheet`) instead of thick brown slab
 *   3. Clean matte sage-olive kitchen walls (zero wavy wainscoting sheen!)
 *   4. Lowered kitchen counter (`h=0.78`) keeping shorter kid_narrator's chin & mouth 100% clear
 *   5. Real mourning-ribbon Tatay portrait leaning on side cabinet (consistent with Part 1 wall nail mark!)
 *   6. Dedicated `finale_sketch_macro` with awake terrified Tatay + open hatch + 5 reaching fingers + falling glossy black drip
 *   7. Animated blooming wet ceiling stain (`buildSpreadingCeilingStain`) overhead on the dining ceiling (`WAKAS`)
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
import {
  makeContactAOShadow,
  makePlywoodListonCeilingMat,
  makeSmoothMattePlasterMat,
} from '../core/lighting_engine_25d.js';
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
  buildCurledPaperSheet,
  buildDarkDripDrop,
  buildEmptyWallNailMark,
  buildFramedPortrait,
  buildInsulationRoll,
  buildJalousieWindow,
  buildMetalSlideBolt,
  buildMovingBox,
  buildPaperStack,
  buildPowerDrill,
  buildRoastChickenPlatter,
  buildSandwichPlate,
  buildSpreadingCeilingStain,
  buildStairwellModule,
  buildSteamingMug,
  buildStepLadder,
  buildSwingDoor,
  buildTable,
  buildTornBreadBag,
  makeYardPhotoBackdrop,
} from '../core/props_25d_kit.js';
import { KISAME_CAST } from './ep03_kisame_cast.js';

// ============================================================================
// SET 1: child_bedroom_night (cold open + flashback)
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
    withWainscot: false, withChairRail: false, withCrown: false,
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
// SET 2: present_hallway_table (present dining room + mourning portrait + blooming ceiling stain!)
// ============================================================================
export function buildPresentHallwayTableSet(guard) {
  const g = new THREE.Group();
  g.name = 'present_hallway_table';

  const CEIL_Y = 3.85;
  g.add(buildSuburbanInterior(guard, {
    set: 'present_hallway_table',
    width: 11, depth: 13, height: CEIL_Y, centerZ: 0.5,
    backWallZ: -4.6, sideWallX: 4.6, plusZWallZ: 6.4,
    wallHex: 0x96856e, wallEmissiveLift: 0.14,
    ceilingPanelHex: '#b8a586', ceilingBattenHex: '#3c2617',
    floorType: 'tile', floorHex: 0xc0b098, floorGroutHex: 0x766756, floorRepeat: [6, 6],
    withWainscot: false, withChairRail: true, withCrown: false, wainscotH: 1.08, trimHex: 0x3a2415,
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

  // Empty wall nail mark (continuity from Part 1 where Tatay's portrait hung!)
  const emptyNail = buildEmptyWallNailMark({ w: 0.80, h: 0.60 });
  emptyNail.position.set(-1.35, 2.52, -4.44);
  g.add(emptyNail);

  // Small leaning mourning portrait on left side box (Tatay's death callback — zero Part 1 conflict!)
  const boxCorner = buildMovingBox({ w: 0.58, h: 0.56, d: 0.48, label: 'TATAY' });
  boxCorner.position.set(-1.75, 0, -2.25); boxCorner.rotation.y = 0.22;
  boxCorner.add(makeContactAOShadow(0.36, 0.30, 0.66));
  g.add(boxCorner);
  guard.registerSolid(boxCorner, 'present_box_corner', { set: 'present_hallway_table', margin: 0.03 });

  const mourningPortrait = buildFramedPortrait({
    w: 0.62, h: 0.46, titleText: 'TATAY · 1998', mourningRibbon: true,
    subjects: [
      { opts: KISAME_CAST.tatay, state: { expr: 'sad', t: 0.2 }, cx: 0.50, cy: 0.44, scale: 0.40 },
      { opts: KISAME_CAST.kid_narrator, state: { expr: 'neutral', t: 0.3 }, cx: 0.24, cy: 0.60, scale: 0.28 },
      { opts: KISAME_CAST.kid_bea, state: { expr: 'neutral', t: 0.35 }, cx: 0.76, cy: 0.60, scale: 0.29 },
    ],
    drawBackdrop: makeYardPhotoBackdrop,
  });
  mourningPortrait.rotation.y = 0.26;
  guard.placeOnTop(mourningPortrait, boxCorner, { x: -1.75, z: -2.24, set: 'present_hallway_table', name: 'present_mourning_portrait' });
  g.add(mourningPortrait);

  const leftSconce = buildPracticalBulb([-1.35, 3.02, -4.32], { radius: 0.085, color: 0xffd28c, intensity: 4.8, distance: 12.0, cordHeight: 0 });
  g.add(leftSconce);
  const rightFill = new THREE.PointLight(0xffd89c, 4.8, 11.5, 1.15);
  rightFill.position.set(0.85, 2.15, -3.55);
  g.add(rightFill);
  const leftFill = new THREE.PointLight(0xffdca8, 3.6, 10.5, 1.15);
  leftFill.position.set(-1.35, 2.05, -2.55);
  g.add(leftFill);

  const chairL = buildChair({ woodHex: 0x4d301c, seatH: 0.48, backH: 1.06 });
  chairL.position.set(-0.68, 0, -1.28); chairL.rotation.y = 0.14; g.add(chairL);
  const chairR = buildChair({ woodHex: 0x4d301c, seatH: 0.48, backH: 1.06 });
  chairR.position.set(0.68, 0, -1.32); chairR.rotation.y = -0.18; g.add(chairR);

  const table = buildTable({ w: 2.30, h: 0.86, d: 0.88, woodHex: 0x4b2f1c, runner: false, apron: true });
  table.position.set(0.0, 0, -0.04);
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
  topOpenSketch.position.set(0.28, table.userData.surfaceY + 0.015, 0.02);
  topOpenSketch.name = 'pt2_table_revealed_sketch';
  g.add(topOpenSketch);

  // THIN, slightly curled yellowed paper sheet (replaces thick wood board slab!)
  const secretBackSheet = buildCurledPaperSheet({ w: 0.44, h: 0.56, paperHex: '#e6d3a5', curl: 0.032, withBackBleed: true });
  secretBackSheet.name = 'secret_bottom_sketch_sheet';
  secretBackSheet.visible = false;
  g.add(secretBackSheet);

  // HERO FINALE: Fresh Wet Black-Brown Ceiling Stain Blooming Directly Overhead Above Dining Table!
  // Positioned at z=-1.55 so it sits cleanly past the hanging dining bulb (-0.20) in S44-S47 upward macros!
  const diningCeilingStain = buildSpreadingCeilingStain({ w: 2.8, d: 2.8 });
  diningCeilingStain.position.set(0.0, CEIL_Y - 0.02, -1.55);
  diningCeilingStain.visible = false;
  g.add(diningCeilingStain);

  const bulb = buildPracticalBulb([-0.05, 3.06, -0.20], { radius: 0.105, color: 0xffcd84, intensity: 5.0, distance: 11.5, cordHeight: 0.82 });
  g.add(bulb);
  const tablePool = buildLightPoolDecal([0.0, table.userData.surfaceY + 0.008, -0.04], { radius: 1.05, colorHex: '#ffdfaa', opacity: 0.24 });
  g.add(tablePool);

  const motes = buildAmbientMotes(26, 0xffe0aa, { x: 6.5, y: 3.4, z: 6.5 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.table = table;
  g.userData.topOpenSketch = topOpenSketch;
  g.userData.secretBackSheet = secretBackSheet;
  g.userData.diningCeilingStain = diningCeilingStain;
  g.userData.mourningPortrait = mourningPortrait;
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
// SET 3: morning_ph_kitchen (clean matte sage-olive walls + lowered counter h=0.78!)
// ============================================================================
export function buildMorningPhKitchenSet(guard) {
  const g = new THREE.Group();
  g.name = 'morning_ph_kitchen';

  g.add(buildSuburbanInterior(guard, {
    set: 'morning_ph_kitchen',
    width: 11, depth: 12.5, height: 3.72, centerZ: 0.5,
    backWallZ: -3.9, sideWallX: 4.5, plusZWallZ: 6.2,
    wallHex: 0x9aa08c, wallEmissiveLift: 0.14, wallAgedSpeckles: true,
    ceilingPanelHex: '#c6b89e', ceilingBattenHex: '#46301f',
    floorType: 'tile', floorHex: 0xcfc4ae, floorGroutHex: 0x837766, floorRepeat: [6, 6],
    withWainscot: false, withChairRail: true, withCrown: true, wainscotH: 1.05, trimHex: 0x3b2618,
  }));

  const win = buildJalousieWindow({ w: 1.54, h: 1.40, slats: 10, nightMode: false });
  win.position.set(1.78, 2.22, -3.76);
  g.add(win);
  const sunShaft = buildWindowLightShaft(2.2, 4.4, '#ffe9b8', 0.22);
  sunShaft.position.set(1.18, 1.68, -2.35);
  sunShaft.rotation.y = -0.26;
  g.add(sunShaft);

  const cupboard = buildTable({ w: 1.85, h: 0.96, d: 0.68, woodHex: 0x5c3e26, runner: false, apron: true });
  cupboard.position.set(-0.92, 0, -3.32);
  g.add(cupboard);
  guard.registerSolid(cupboard, 'kitchen_back_cupboard', { set: 'morning_ph_kitchen', margin: 0.03 });

  // Lowered counter (`h=0.78`) so shorter kid_narrator's chin & mouth sit 100% clear!
  const counter = buildTable({ w: 2.40, h: 0.78, d: 0.84, woodHex: 0x5a3a22, runner: true, apron: true });
  counter.position.set(0.0, 0, -0.18);
  g.add(counter);
  guard.registerSolid(counter, 'kitchen_hero_counter', { set: 'morning_ph_kitchen', margin: 0.03 });

  const breadBag = buildTornBreadBag({ w: 0.34, h: 0.17, d: 0.20 });
  guard.placeOnTop(breadBag, counter, { x: -0.12, z: -0.14, set: 'morning_ph_kitchen', name: 'kitchen_bread_bag' });
  breadBag.rotation.y = 0.24;
  g.add(breadBag);

  const biscuitTin = buildBiscuitTin({ w: 0.30, h: 0.23, d: 0.25, lidOpen: true });
  guard.placeOnTop(biscuitTin, counter, { x: 0.30, z: -0.18, set: 'morning_ph_kitchen', name: 'kitchen_biscuit_tin' });
  biscuitTin.rotation.y = -0.14;
  g.add(biscuitTin);

  const chickenPlatter = buildRoastChickenPlatter({ radius: 0.30, halfMissing: true });
  guard.placeOnTop(chickenPlatter, counter, { x: 0.82, z: -0.14, set: 'morning_ph_kitchen', name: 'kitchen_roast_chicken' });
  chickenPlatter.rotation.y = -0.12;
  g.add(chickenPlatter);

  // Nighttime feeding flashback plate (bread + chicken slice prepared by exhausted Tatay!)
  const feedPlate = buildSandwichPlate({ radius: 0.20 });
  guard.placeOnTop(feedPlate, counter, { x: -0.58, z: -0.10, set: 'morning_ph_kitchen', name: 'kitchen_feeding_plate' });
  feedPlate.visible = false;
  g.add(feedPlate);

  const coffeeMug = buildSteamingMug({ bodyHex: '#ede7da', stripeHex: '#b45309', withSteam: true });
  guard.placeOnTop(coffeeMug, counter, { x: 0.56, z: 0.08, set: 'morning_ph_kitchen', name: 'kitchen_tatay_mug' });
  g.add(coffeeMug);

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
  g.userData.feedPlate = feedPlate;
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
// SET 4: upstairs_hallway_bolt (punched hatch, slide bolt, insulation roll, drill & feeding plate!)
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
    withWainscot: false, withChairRail: true, withCrown: false, wainscotH: 1.02, trimHex: 0x3a2415,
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

  const hatchBolt = buildMetalSlideBolt({ scale: 1.15, plateHex: 0x626b78, boltHex: 0xb4bfcc, open: true });
  hatchBolt.position.set(HATCH_X + 0.05, CEIL_Y - 0.04, HATCH_Z + 0.62);
  hatchBolt.rotation.x = 0.25;
  hatchBolt.visible = false;
  g.add(hatchBolt);

  const ladder = buildStepLadder({ height: 1.98, width: 0.68, rungs: 6, woodHex: 0x7c5332 });
  ladder.position.set(HATCH_X, 0, HATCH_Z + 0.16);
  ladder.rotation.y = 0.42;
  g.add(ladder);
  guard.registerSolid(ladder, 'bolt_step_ladder', { set: 'upstairs_hallway_bolt', margin: 0.04, ignoreActors: ['tatay'] });

  const insulationRoll = buildInsulationRoll({ length: 0.90, radius: 0.20 });
  insulationRoll.name = 'tatay_insulation_roll';
  insulationRoll.visible = false;
  g.add(insulationRoll);

  const powerDrill = buildPowerDrill({ length: 0.28 });
  powerDrill.name = 'tatay_power_drill';
  powerDrill.visible = false;
  g.add(powerDrill);

  const hatchPlate = buildSandwichPlate({ radius: 0.20 });
  hatchPlate.name = 'tatay_hatch_feed_plate';
  hatchPlate.visible = false;
  g.add(hatchPlate);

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
  g.userData.hatchPlate = hatchPlate;
  g.userData.updateAmbient = (t, rawU) => {
    hallSconce.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 5: hatch_bolt_macro (brushed-steel bolt on honey-oak timber!)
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

  const hatchBoard = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 0.14), makeWoodMat(0x8c6644, 3, 2));
  hatchBoard.position.set(0, 2.15, -1.25);
  hatchBoard.receiveShadow = true;
  g.add(hatchBoard);
  guard.registerSolid(hatchBoard, 'macro_hatch_board', { set: 'hatch_bolt_macro', margin: 0.04 });

  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.52, 0.16), makeWoodMat(0x16110e, 1, 1));
  seam.position.set(0.32, 2.15, -1.23);
  g.add(seam);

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

// ============================================================================
// SET 6: finale_sketch_macro (Awake terrified Tatay + 5 reaching fingers + falling glossy black drip!)
// ============================================================================
export function buildFinaleSketchMacroSet(guard) {
  const g = new THREE.Group();
  g.name = 'finale_sketch_macro';

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), makePlywoodListonCeilingMat({ panelHex: '#8c7a62', battenHex: '#2e1d12', rx: 2, ry: 2 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.4, 0); ceil.userData.isCeiling = true; g.add(ceil);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), makeWoodMat(0x3a2417, 3, 3));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const backBoard = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.2, 0.20), makeWoodMat(0x362216, 4, 4));
  backBoard.position.set(0, 2.2, -1.55); backBoard.receiveShadow = true; g.add(backBoard);
  guard.registerSolid(backBoard, 'finale_macro_board', { set: 'finale_sketch_macro', margin: 0.04 });
  const revW = new THREE.Mesh(new THREE.BoxGeometry(8, 4.4, 0.24), makeWoodMat(0x2c1c12, 2, 2));
  revW.position.set(0, 2.2, 4.2); g.add(revW);

  const backSheetMat = makeSmoothMattePlasterMat(0xcbb37e, 1, 1, { emissiveLift: 0.04, agedSpeckles: true });
  for (let b = 0; b < 4; b++) {
    const bs = new THREE.Mesh(new THREE.BoxGeometry(1.74, 2.28, 0.008), backSheetMat);
    bs.position.set(0.018 * (b + 1), 2.11 - 0.014 * b, -1.42 - b * 0.016);
    bs.rotation.z = (b % 2 === 0 ? 1 : -1) * (0.012 + b * 0.005);
    g.add(bs);
  }

  // Clean terrifying awake-Tatay final sketch (open black hatch + unlatched bolt + 5 long reaching fingers!)
  const finaleClean = buildOverheadSketchSheet({
    w: 1.66, h: 2.20,
    mode: 'tatay_awake_terrified_reach',
    lodStage: 4, detailLevel: 1.0,
    paperHex: '#d8be88',
    dateNote: 'Huling Pahina',
    ageBracket: 'elder_2005',
    hatchReachOverlay: true,
    blackDripSpot: false,
    subjects: [{
      opts: KISAME_CAST.tatay,
      awake: true,
      state: { expr: 'shocked', sleeping: false, lookY: 0.90, lookX: 0.35, t: 0.2 },
      cx: 0.44, cy: 0.46, scale: 0.56, tiltRad: -0.05, foreshortenY: 0.88,
    }],
    seed: 2005,
  });
  finaleClean.position.set(0, 2.12, -1.35);
  g.add(finaleClean);

  // Dripped version (thick glossy black-brown viscous splatter dead-center over sketched Tatay's face!)
  const finaleDripped = buildOverheadSketchSheet({
    w: 1.66, h: 2.20,
    mode: 'tatay_awake_terrified_dripped',
    lodStage: 4, detailLevel: 1.0,
    paperHex: '#d8be88',
    dateNote: 'Huling Pahina',
    ageBracket: 'elder_2005',
    hatchReachOverlay: true,
    blackDripSpot: true,
    subjects: [{
      opts: KISAME_CAST.tatay,
      awake: true,
      state: { expr: 'shocked', sleeping: false, lookY: 0.90, lookX: 0.35, t: 0.2 },
      cx: 0.44, cy: 0.46, scale: 0.56, tiltRad: -0.05, foreshortenY: 0.88,
    }],
    seed: 2005,
  });
  finaleDripped.position.set(0, 2.12, -1.345);
  finaleDripped.visible = false;
  g.add(finaleDripped);

  const fallingDrop = buildDarkDripDrop({ radius: 0.058 });
  fallingDrop.position.set(0, 3.6, -1.25);
  fallingDrop.visible = false;
  g.add(fallingDrop);

  // SELF-IMPRINTING SOOT SKETCH: The wet black drop itself blooms into a fresh soot-ink imprint
  // of Narrator & Ate Bea staring straight UP in terror from the dining table — exact same ceiling angle!
  const finaleSootImprint = buildOverheadSketchSheet({
    w: 1.66, h: 2.20,
    mode: 'present_siblings_soot_imprint',
    lodStage: 4, detailLevel: 1.0,
    paperHex: '#cbb382',
    dateNote: 'Ngayon',
    ageBracket: 'adult_2005',
    sceneSurround: 'dining_table',
    hidePillows: true,
    hideQuilt: true,
    hatchReachOverlay: true,
    blackDripSpot: false,
    sootBleedTint: true,
    subjects: [
      {
        opts: KISAME_CAST.narrator, awake: true,
        state: { expr: 'shocked', sleeping: false, lookY: 0.92, lookX: 0.12, t: 0.15 },
        cx: 0.33, cy: 0.50, scale: 0.44, tiltRad: 0.04, foreshortenY: 0.88,
      },
      {
        opts: KISAME_CAST.ate_bea, awake: true,
        state: { expr: 'shocked', sleeping: false, lookY: 0.92, lookX: -0.12, t: 0.15 },
        cx: 0.67, cy: 0.50, scale: 0.43, tiltRad: -0.04, foreshortenY: 0.88,
      },
    ],
    seed: 2007,
  });
  finaleSootImprint.position.set(0, 2.12, -1.34);
  finaleSootImprint.visible = false;
  g.add(finaleSootImprint);

  const lamp = buildPracticalBulb([-0.25, 3.65, 0.25], { radius: 0.08, color: 0xffd898, intensity: 5.0, distance: 9.0, cordHeight: 0.75 });
  g.add(lamp);
  const sideFill = new THREE.PointLight(0xa4b8da, 2.2, 8.0, 1.3);
  sideFill.position.set(1.8, 2.2, 1.0);
  g.add(sideFill);

  const motes = buildAmbientMotes(18, 0xffe4b2, { x: 4, y: 3.6, z: 3.5 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.finaleClean = finaleClean;
  g.userData.finaleDripped = finaleDripped;
  g.userData.finaleSootImprint = finaleSootImprint;
  g.userData.fallingDrop = fallingDrop;
  g.userData.updateAmbient = (t, rawU) => {
    lamp.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}
