/**
 * Earl Studio (2.5D Mode) — EP03 Part 1: "Ang Mantsa sa Kisame" Enclosed E3 Sets (Engine v5)
 *
 * 100% composed from promoted studio Theme Pack & Kit builders:
 *   - `themes/ph_suburban_home/architecture.js` (`buildSuburbanInterior` -> `theme_engine.js:buildInteriorRoomShell`)
 *   - `core/props_25d_kit.js` (`buildFloorEntryHatch`, `buildPitchedAtticTrusses`, `buildCeilingCrackPovFrame`, etc.)
 *   - `core/lighting_engine_25d.js`, `core/illustration_renderer_25d.js`, `core/env_25d_helpers.js`
 * ZERO duplicated raw room shells! ZERO trapped prop builders! ZERO caustic noise!
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { makeWoodMat } from '../../../../../engine/web/core/pbr_textures.js';
import { buildAmbientMotes } from '../../../../../engine/web/core/story_fx.js';
import { buildSuburbanInterior } from '../../../themes/ph_suburban_home/architecture.js';
import {
  buildPracticalBulb,
  buildWindowLightShaft,
  buildLightPoolDecal,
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
  buildCeilingCrackPovFrame,
  buildCeilingHatch,
  buildChair,
  buildEmptyWallNailMark,
  buildFlashlight,
  buildFloorEntryHatch,
  buildForSaleSign,
  buildFramedPortrait,
  buildJalousieWindow,
  buildMovingBox,
  buildPaperStack,
  buildPitchedAtticTrusses,
  buildStairwellModule,
  buildStepLadder,
  buildSwingDoor,
  buildTable,
  makeYardPhotoBackdrop,
} from '../core/props_25d_kit.js';
import { KISAME_CAST } from './ep03_kisame_cast.js';

// ============================================================================
// SET 1: ancestral_living_room (S01, S02, S03)
// ============================================================================
export function buildAncestralLivingRoomSet(guard) {
  const g = new THREE.Group();
  g.name = 'ancestral_living_room';

  g.add(buildSuburbanInterior(guard, {
    set: 'ancestral_living_room',
    width: 11, depth: 13, height: 3.85, centerZ: 0.5,
    backWallZ: -3.7, sideWallX: 4.6, plusZWallZ: 6.4,
    wallHex: 0x8c7b65, wallEmissiveLift: 0.10,
    ceilingPanelHex: '#b8a586', ceilingBattenHex: '#3c2617',
    floorType: 'tile', floorHex: 0xc0b098, floorGroutHex: 0x766756, floorRepeat: [6, 6],
    withWainscot: true, withSideWainscot: true, wainscotH: 1.08, wainscotHex: 0x4b3322,
    withChairRail: true, withCrown: true, trimHex: 0x3a2415,
  }));

  const jalWin = buildJalousieWindow({ w: 1.56, h: 1.50, slats: 10, nightMode: false });
  jalWin.position.set(-2.25, 2.24, -3.52);
  g.add(jalWin);
  const winShaft = buildWindowLightShaft(2.2, 4.2, '#d8e4f0', 0.18);
  winShaft.position.set(-1.65, 1.65, -2.25);
  winShaft.rotation.y = 0.28;
  g.add(winShaft);

  const wallNailMark = buildEmptyWallNailMark({ w: 0.84, h: 0.64 });
  wallNailMark.position.set(0.32, 2.48, -3.55);
  g.add(wallNailMark);

  const familyWallPortrait = buildFramedPortrait({
    w: 0.80, h: 0.60, titleText: 'TATAY · 1998',
    mourningRibbon: true,
    subjects: [
      { opts: KISAME_CAST.tatay, state: { expr: 'happy', t: 0.2 }, cx: 0.50, cy: 0.44, scale: 0.40 },
      { opts: KISAME_CAST.kid_narrator, state: { expr: 'happy', t: 0.3 }, cx: 0.24, cy: 0.60, scale: 0.28 },
      { opts: KISAME_CAST.kid_bea, state: { expr: 'happy', t: 0.35 }, cx: 0.76, cy: 0.60, scale: 0.29 },
    ],
    drawBackdrop: makeYardPhotoBackdrop,
  });
  familyWallPortrait.position.set(0.32, 2.48, -3.50);
  familyWallPortrait.name = 'living_tatay_wall_portrait';
  g.add(familyWallPortrait);

  const heldPortrait = buildFramedPortrait({
    w: 0.66, h: 0.50, titleText: 'TATAY · 1998',
    mourningRibbon: true,
    subjects: [
      { opts: KISAME_CAST.tatay, state: { expr: 'happy', t: 0.2 }, cx: 0.50, cy: 0.44, scale: 0.40 },
      { opts: KISAME_CAST.kid_narrator, state: { expr: 'happy', t: 0.3 }, cx: 0.24, cy: 0.60, scale: 0.28 },
      { opts: KISAME_CAST.kid_bea, state: { expr: 'happy', t: 0.35 }, cx: 0.76, cy: 0.60, scale: 0.29 },
    ],
    drawBackdrop: makeYardPhotoBackdrop,
  });
  heldPortrait.visible = false;
  heldPortrait.name = 'held_tatay_portrait';
  g.add(heldPortrait);

  const sideTbl = buildTable({ w: 1.55, h: 0.78, d: 0.62, woodHex: 0x523420, runner: true, apron: true });
  sideTbl.position.set(1.85, 0, -2.85);
  g.add(sideTbl);
  guard.registerSolid(sideTbl, 'living_console_table', { set: 'ancestral_living_room', margin: 0.04 });

  const forSaleSign = buildForSaleSign({ w: 0.76, h: 0.54, title: 'FOR SALE', sub: 'IBINEBENTA ANG BAHAY' });
  guard.placeOnTop(forSaleSign, sideTbl, { x: 1.72, z: -2.82, set: 'ancestral_living_room', name: 'living_for_sale_sign' });
  forSaleSign.rotation.y = -0.24;
  g.add(forSaleSign);

  const boxL1 = buildMovingBox({ w: 0.66, h: 0.52, d: 0.56, label: 'TATAY' });
  boxL1.position.set(-1.95, 0, -2.55); boxL1.rotation.y = 0.18;
  boxL1.add(makeContactAOShadow(0.42, 0.36, 0.68));
  g.add(boxL1);
  guard.registerSolid(boxL1, 'living_box_L1', { set: 'ancestral_living_room', margin: 0.03 });

  const boxL2 = buildMovingBox({ w: 0.56, h: 0.44, d: 0.48, label: 'FRAGILE' });
  boxL2.rotation.y = -0.10;
  g.add(boxL2);
  guard.placeOnTop(boxL2, boxL1, { x: -1.94, z: -2.55, set: 'ancestral_living_room', name: 'living_box_L2' });
  guard.registerSolid(boxL2, 'living_box_L2', { set: 'ancestral_living_room', margin: 0.03 });

  const boxOpen = buildMovingBox({ w: 0.68, h: 0.46, d: 0.58, label: 'SALA', openFlaps: true });
  boxOpen.position.set(1.55, 0, -0.75); boxOpen.rotation.y = -0.22;
  boxOpen.add(makeContactAOShadow(0.42, 0.36, 0.68));
  g.add(boxOpen);
  guard.registerSolid(boxOpen, 'living_box_open', { set: 'ancestral_living_room', margin: 0.03 });

  const carryBox = buildMovingBox({ w: 0.54, h: 0.42, d: 0.42, label: 'KAHON' });
  carryBox.visible = false;
  carryBox.name = 'narrator_carry_box';
  g.add(carryBox);

  const bulb = buildPracticalBulb([0.15, 3.22, -1.65], { radius: 0.11, color: 0xffd08c, intensity: 4.8, distance: 12.5, cordHeight: 0.65 });
  g.add(bulb);
  const wallSconce = buildPracticalBulb([2.25, 2.55, -3.42], { radius: 0.085, color: 0xffcf88, intensity: 4.2, distance: 11.0, cordHeight: 0 });
  g.add(wallSconce);
  const wallFillL = new THREE.PointLight(0xc2d4ec, 2.8, 12.0, 1.2);
  wallFillL.position.set(-2.0, 2.3, -1.6);
  g.add(wallFillL);

  const motes = buildAmbientMotes(26, 0xffe4b8, { x: 7, y: 3.4, z: 7 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.familyWallPortrait = familyWallPortrait;
  g.userData.heldPortrait = heldPortrait;
  g.userData.carryBox = carryBox;
  g.userData.forSaleSign = forSaleSign;
  g.userData.updateAmbient = (t, rawU) => {
    bulb.userData.update(t);
    wallSconce.userData.update(t + 1.1);
    bulb.rotation.z = Math.sin(t * 0.9) * 0.015;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 2: upstairs_hallway (S04, S05, S06, S07)
// ============================================================================
export function buildUpstairsHallwaySet(guard) {
  const g = new THREE.Group();
  g.name = 'upstairs_hallway';

  const CEIL_Y = 3.38;
  const HATCH_X = 0.12;
  const HATCH_Z = -1.65;

  g.add(buildSuburbanInterior(guard, {
    set: 'upstairs_hallway',
    width: 10, depth: 12, height: CEIL_Y, centerZ: 0.5,
    backWallZ: -3.8, sideWallX: 4.2, plusZWallZ: 6.2,
    wallHex: 0x7c806d, wallEmissiveLift: 0.11,
    ceilingPanelHex: '#bca98c', ceilingBattenHex: '#3c2617',
    portalCutout: { x: HATCH_X, z: HATCH_Z, w: 1.24, d: 1.18 },
    floorType: 'wood', floorHex: 0x5b3d28, floorRepeat: [5, 6],
    withWainscot: true, withSideWainscot: false, wainscotH: 1.02, wainscotHex: 0x452f20,
    withChairRail: true, withCrown: false, trimHex: 0x3a2415,
  }));

  const leftRoomDoor = buildSwingDoor({ w: 1.24, h: 2.38, woodHex: 0x5c3a24, withRecess: true, swingOut: false });
  leftRoomDoor.position.set(-1.95, 0, -3.65);
  leftRoomDoor.userData.setOpenAngle(0);
  leftRoomDoor.userData.doorWidth = 1.24;
  g.add(leftRoomDoor);
  guard.registerDoor(leftRoomDoor, 'upstairs_left_bedroom_door', { set: 'upstairs_hallway' });

  const jalWinRight = buildJalousieWindow({ w: 1.38, h: 1.36, slats: 9, nightMode: false });
  jalWinRight.position.set(1.92, 2.02, -3.62);
  g.add(jalWinRight);
  const rightShaft = buildWindowLightShaft(1.8, 3.8, '#d4e2ef', 0.16);
  rightShaft.position.set(1.45, 1.45, -2.55);
  rightShaft.rotation.y = -0.26;
  g.add(rightShaft);

  const hatch = buildCeilingHatch({ w: 1.24, d: 1.18, stainIntensity: 0.96, openAngle: 0, cavityDepth: 1.55 });
  hatch.position.set(HATCH_X, CEIL_Y, HATCH_Z);
  g.add(hatch);

  const ladder = buildStepLadder({ height: 1.66, width: 0.68, rungs: 5, woodHex: 0x7c5332 });
  ladder.position.set(HATCH_X, 0, HATCH_Z + 0.16);
  ladder.rotation.y = 0.44;
  ladder.visible = false;
  g.add(ladder);
  guard.registerSolid(ladder, 'upstairs_step_ladder', { set: 'upstairs_hallway', margin: 0.04, ignoreActors: ['narrator'] });

  const boxR1 = buildMovingBox({ w: 0.62, h: 0.48, d: 0.52, label: 'ITAAS' });
  boxR1.position.set(1.52, 0, -2.52); boxR1.rotation.y = -0.14;
  boxR1.add(makeContactAOShadow(0.38, 0.34, 0.68));
  g.add(boxR1);
  guard.registerSolid(boxR1, 'upstairs_box_R1', { set: 'upstairs_hallway', margin: 0.03 });

  const boxR2 = buildMovingBox({ w: 0.52, h: 0.42, d: 0.44, label: 'FRAGILE' });
  boxR2.rotation.y = 0.08;
  g.add(boxR2);
  guard.placeOnTop(boxR2, boxR1, { x: 1.52, z: -2.52, set: 'upstairs_hallway', name: 'upstairs_box_R2', alignZ: true });
  guard.registerSolid(boxR2, 'upstairs_box_R2', { set: 'upstairs_hallway', margin: 0.03 });

  const boxL = buildMovingBox({ w: 0.58, h: 0.44, d: 0.50, label: 'KWARTO', openFlaps: true });
  boxL.position.set(-1.58, 0, -2.52); boxL.rotation.y = 0.16;
  boxL.add(makeContactAOShadow(0.36, 0.32, 0.66));
  g.add(boxL);
  guard.registerSolid(boxL, 'upstairs_box_L', { set: 'upstairs_hallway', margin: 0.03 });

  const hallSconce = buildPracticalBulb([-0.35, 2.48, -3.52], { radius: 0.085, color: 0xffd088, intensity: 4.4, distance: 11.5, cordHeight: 0 });
  g.add(hallSconce);
  const ceilSpot = new THREE.PointLight(0xffdfb0, 3.6, 9.5, 1.2);
  ceilSpot.position.set(0.15, 2.35, -0.35);
  g.add(ceilSpot);

  const motes = buildAmbientMotes(26, 0xf2e2c4, { x: 6.5, y: 3.1, z: 6.5 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.hatch = hatch;
  g.userData.hatchWorldPos = [HATCH_X, CEIL_Y, HATCH_Z];
  g.userData.ladder = ladder;
  g.userData.updateAmbient = (t, rawU) => {
    hallSconce.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 3: hidden_attic_room (S08, S09, S10, S11, S12, S13)
// ============================================================================
export function buildHiddenAtticRoomSet(guard) {
  const g = new THREE.Group();
  g.name = 'hidden_attic_room';

  g.add(buildSuburbanInterior(guard, {
    set: 'hidden_attic_room',
    width: 11, depth: 13, height: 4.4, centerZ: 0.5,
    backWallZ: -4.6, sideWallX: 4.6, plusZWallZ: 6.4,
    wallMat: makeWoodMat(0x463930, 4, 3),
    ceilingMat: makeWoodMat(0x281e17, 4, 4),
    floorType: 'wood', floorHex: 0x3a2b20, floorRepeat: [6, 7],
    withWainscot: false, withChairRail: false, withCrown: false,
  }));

  g.add(buildPitchedAtticTrusses({
    zPositions: [-3.6, -2.0, -0.4, 1.2],
    spanWidth: 9.2, tieY: 3.65, rafterHeight: 4.3,
    rafterOffsetX: 2.55, rafterSlopeRad: 0.44, woodHex: 0x3b291c,
  }));

  const floorHatchGrp = buildFloorEntryHatch({
    w: 1.24, d: 1.12, frameHex: 0x47301e, ladderHex: 0x7c5332,
    lidSide: 'left', glowHex: '#ffd28a', glowOpacity: 0.72,
    withUpLight: true, upLightIntensity: 5.4, upLightPos: [0.10, 1.04, 0.64],
    withShaft: true,
  });
  floorHatchGrp.position.set(-0.98, 0.01, -0.52);
  g.add(floorHatchGrp);

  const paperStack = buildPaperStack({
    w: 0.56, d: 0.70, thickness: 0.24, sheets: 11,
    tintHex: '#d8c08a', weathered: true, withContactAO: true,
  });
  paperStack.position.set(0.68, 0, -2.55);
  paperStack.rotation.y = 0.26;
  paperStack.name = 'attic_hero_paper_stack';
  g.add(paperStack);
  guard.registerSolid(paperStack, 'attic_paper_stack', { set: 'hidden_attic_room', margin: 0.02 });

  const beamFloorPool = buildLightPoolDecal([0.68, 0.015, -2.55], { radius: 1.48, colorHex: '#ffebba', opacity: 0.62 });
  beamFloorPool.visible = false;
  g.add(beamFloorPool);

  const handFlashlight = buildFlashlight({
    length: 0.30, beamLength: 4.4, beamRadius: 1.05,
    withBeam: true, spotIntensity: 11.5,
  });
  handFlashlight.name = 'narrator_flashlight';
  handFlashlight.visible = false;
  g.add(handFlashlight);

  const povFlashlight = buildFlashlight({
    length: 0.28, beamLength: 5.8, beamRadius: 1.32,
    withBeam: true, spotIntensity: 10.5,
  });
  povFlashlight.position.set(-0.45, 1.75, 1.45);
  povFlashlight.visible = false;
  g.add(povFlashlight);

  const gableVent = buildJalousieWindow({ w: 1.48, h: 0.96, slats: 7, nightMode: true, frameHex: 0x3b281a });
  gableVent.position.set(0.15, 2.55, -4.44);
  gableVent.name = 'attic_moonlit_gable_vent';
  g.add(gableVent);
  const atticMoonShaft = buildWindowLightShaft(2.2, 4.4, '#8db4ec', 0.16);
  atticMoonShaft.position.set(0.05, 1.95, -3.20);
  atticMoonShaft.rotation.x = 0.22;
  g.add(atticMoonShaft);

  const atticRimL = new THREE.PointLight(0x8fb4ef, 6.8, 13.5, 1.10);
  atticRimL.position.set(-1.35, 2.05, -3.25);
  g.add(atticRimL);
  const atticRimR = new THREE.PointLight(0x8fb4ef, 6.8, 13.5, 1.10);
  atticRimR.position.set(0.85, 2.05, -3.35);
  g.add(atticRimR);

  const motes = buildAmbientMotes(36, 0xffe4b6, { x: 6.5, y: 3.8, z: 6.5 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.floorHatchGrp = floorHatchGrp;
  g.userData.hatchUpLight = floorHatchGrp.userData.hatchUpLight;
  g.userData.hatchShaft = floorHatchGrp.userData.hatchShaft;
  g.userData.paperStack = paperStack;
  g.userData.beamFloorPool = beamFloorPool;
  g.userData.handFlashlight = handFlashlight;
  g.userData.povFlashlight = povFlashlight;
  g.userData.updateAmbient = (t, rawU) => {
    floorHatchGrp.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 4: hallway_table_reveal (S14–S17, S20–S21, S26)
// ============================================================================
export function buildHallwayTableRevealSet(guard) {
  const g = new THREE.Group();
  g.name = 'hallway_table_reveal';

  g.add(buildSuburbanInterior(guard, {
    set: 'hallway_table_reveal',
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
    woodHex: 0x5c3c24, doorOpenAngle: 0.22,
    withUpperSconce: true, sconceIntensity: 4.0,
    withRunner: false,
  });
  stairwell.position.set(2.15, 0, -2.55);
  g.add(stairwell);
  guard.registerSolid(stairwell, 'reveal_stairwell', { set: 'hallway_table_reveal', margin: 0.04 });
  if (stairwell.userData.topDoor) {
    guard.registerDoor(stairwell.userData.topDoor, 'reveal_upper_door', { set: 'hallway_table_reveal' });
  }

  const emptyNail = buildEmptyWallNailMark({ w: 0.80, h: 0.60 });
  emptyNail.position.set(-1.35, 2.52, -4.44);
  g.add(emptyNail);

  const leftSconce = buildPracticalBulb([-1.35, 3.02, -4.32], { radius: 0.085, color: 0xffd28c, intensity: 4.8, distance: 12.0, cordHeight: 0 });
  g.add(leftSconce);
  const rightWallFill = new THREE.PointLight(0xffd89c, 4.6, 11.0, 1.15);
  rightWallFill.position.set(0.85, 2.15, -3.55);
  g.add(rightWallFill);

  const chairL = buildChair({ woodHex: 0x4d301c, seatH: 0.48, backH: 1.06 });
  chairL.position.set(-0.62, 0, -1.28);
  chairL.rotation.y = 0.14;
  g.add(chairL);
  const chairR = buildChair({ woodHex: 0x4d301c, seatH: 0.48, backH: 1.06 });
  chairR.position.set(0.66, 0, -1.32);
  chairR.rotation.y = -0.18;
  g.add(chairR);

  const table = buildTable({ w: 2.18, h: 0.86, d: 0.88, woodHex: 0x4b2f1c, runner: false, apron: true });
  table.position.set(-0.02, 0, -0.04);
  g.add(table);
  guard.registerSolid(table, 'reveal_dining_table', { set: 'hallway_table_reveal', margin: 0.03 });

  const tableStack = buildPaperStack({
    w: 0.44, d: 0.56, thickness: 0.17, sheets: 10,
    tintHex: '#d8c08a', weathered: true, withContactAO: true,
  });
  guard.placeOnTop(tableStack, table, { x: -0.34, z: -0.02, set: 'hallway_table_reveal', name: 'reveal_table_paper_stack' });
  tableStack.rotation.y = 0.12;
  g.add(tableStack);

  const carriedStack = buildPaperStack({
    w: 0.40, d: 0.50, thickness: 0.15, sheets: 8,
    tintHex: '#d8c08a', weathered: true, withContactAO: false,
  });
  carriedStack.visible = false;
  carriedStack.name = 'narrator_carried_paper_stack';
  g.add(carriedStack);

  const topOpenSketch = buildOverheadSketchSheet({
    w: 0.44, h: 0.56,
    mode: 'table_revealed_kids',
    lodStage: 1,
    detailLevel: 0.65,
    dateNote: 'Peb. 1998',
    subjects: [
      { opts: KISAME_CAST.kid_narrator, cx: 0.37, cy: 0.37, scale: 0.24, tiltRad: 0.08 },
      { opts: KISAME_CAST.kid_bea, cx: 0.63, cy: 0.37, scale: 0.24, tiltRad: -0.08 },
    ],
  });
  topOpenSketch.rotation.x = -Math.PI / 2;
  topOpenSketch.rotation.z = -0.08;
  topOpenSketch.position.set(0.26, table.userData.surfaceY + 0.015, 0.02);
  topOpenSketch.visible = false;
  topOpenSketch.name = 'table_revealed_kids_sketch';
  g.add(topOpenSketch);

  const bulb = buildPracticalBulb([-0.05, 3.10, -0.20], { radius: 0.105, color: 0xffcd84, intensity: 5.0, distance: 11.5, cordHeight: 0.78 });
  g.add(bulb);
  const tablePool = buildLightPoolDecal([-0.02, table.userData.surfaceY + 0.008, -0.04], { radius: 1.05, colorHex: '#ffdfaa', opacity: 0.24 });
  g.add(tablePool);

  const motes = buildAmbientMotes(26, 0xffe0aa, { x: 6.5, y: 3.4, z: 6.5 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.stairwell = stairwell;
  g.userData.table = table;
  g.userData.tableStack = tableStack;
  g.userData.carriedStack = carriedStack;
  g.userData.topOpenSketch = topOpenSketch;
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
// SET 5: sketch_macro_table (S18–S19, S25, S27–S29)
// ============================================================================
export function buildSketchMacroTableSet(guard) {
  const g = new THREE.Group();
  g.name = 'sketch_macro_table';

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), makePlywoodListonCeilingMat({ panelHex: '#8c7a62', battenHex: '#2e1d12', rx: 2, ry: 2 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.4, 0); ceil.userData.isCeiling = true; ceil.name = 'macro_ceiling'; g.add(ceil);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), makeWoodMat(0x3a2417, 3, 3));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);

  const backBoard = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.2, 0.20), makeWoodMat(0x362216, 4, 4));
  backBoard.position.set(0, 2.2, -1.55); backBoard.receiveShadow = true; g.add(backBoard);
  guard.registerSolid(backBoard, 'macro_table_backdrop', { set: 'sketch_macro_table', margin: 0.04 });

  const revW = new THREE.Mesh(new THREE.BoxGeometry(8, 4.4, 0.24), makeWoodMat(0x2c1c12, 2, 2));
  revW.position.set(0, 2.2, 4.2); revW.name = 'macro_plus_z_wall'; g.add(revW);

  const backSheetMat = makeSmoothMattePlasterMat(0xcbb37e, 1, 1, { emissiveLift: 0.04, agedSpeckles: true });
  for (let b = 0; b < 5; b++) {
    const bs = new THREE.Mesh(new THREE.BoxGeometry(1.74, 2.28, 0.008), backSheetMat);
    bs.position.set(0.018 * (b + 1), 2.11 - 0.014 * b, -1.42 - b * 0.016);
    bs.rotation.z = (b % 2 === 0 ? 1 : -1) * (0.012 + b * 0.005);
    bs.castShadow = true;
    bs.receiveShadow = true;
    g.add(bs);
  }

  const sketchKids1998 = buildOverheadSketchSheet({
    w: 1.66, h: 2.20,
    mode: 'sleeping_kids_1998',
    lodStage: 1,
    detailLevel: 0.55,
    paperHex: '#e1cda0',
    dateNote: 'Peb. 1998',
    ageBracket: 'child_1998',
    subjects: [
      { opts: KISAME_CAST.kid_narrator, cx: 0.37, cy: 0.38, scale: 0.24, tiltRad: 0.10, foreshortenY: 0.84 },
      { opts: KISAME_CAST.kid_bea, cx: 0.63, cy: 0.38, scale: 0.24, tiltRad: -0.09, foreshortenY: 0.84 },
    ],
    seed: 1998,
  });
  sketchKids1998.position.set(0, 2.12, -1.35);
  g.add(sketchKids1998);

  const sketchAged2004 = buildOverheadSketchSheet({
    w: 1.66, h: 2.20,
    mode: 'sleeping_kids_aged_2004',
    lodStage: 2,
    detailLevel: 0.78,
    paperHex: '#dec898',
    dateNote: 'Abr. 2004',
    ageBracket: 'teen_2004',
    subjects: [
      { opts: KISAME_CAST.teen_narrator_2004, cx: 0.35, cy: 0.36, scale: 0.29, tiltRad: 0.08, foreshortenY: 0.85 },
      { opts: KISAME_CAST.teen_bea_2004, cx: 0.65, cy: 0.36, scale: 0.29, tiltRad: -0.07, foreshortenY: 0.85 },
    ],
    seed: 2004,
  });

  const sketchTatay2005Jan = buildOverheadSketchSheet({
    w: 1.66, h: 2.20,
    mode: 'tatay_bed_overhead_2005_jan',
    lodStage: 3,
    detailLevel: 0.88,
    paperHex: '#dac290',
    dateNote: 'Ene. 2005',
    ageBracket: 'elder_2005',
    subjects: [
      { opts: KISAME_CAST.tatay, cx: 0.50, cy: 0.37, scale: 0.44, tiltRad: 0.07, foreshortenY: 0.86 },
    ],
    seed: 2005,
  });

  const sketchTatay2005Feb = buildOverheadSketchSheet({
    w: 1.66, h: 2.20,
    mode: 'tatay_pillow_close_2005_feb',
    lodStage: 4,
    detailLevel: 1.0,
    paperHex: '#d8be88',
    dateNote: 'Peb. 2005',
    ageBracket: 'elder_2005',
    subjects: [
      { opts: KISAME_CAST.tatay, cx: 0.50, cy: 0.40, scale: 0.62, tiltRad: 0.05, foreshortenY: 0.87 },
    ],
    seed: 2006,
  });
  sketchTatay2005Feb.position.set(0, 2.12, -1.35);
  sketchTatay2005Feb.visible = false;
  g.add(sketchTatay2005Feb);

  const flipPivots = [];
  const flipSheets = [sketchAged2004, sketchTatay2005Jan];
  for (let i = 0; i < flipSheets.length; i++) {
    const piv = new THREE.Group();
    piv.position.set(-0.83, 2.12, -1.34 + (flipSheets.length - 1 - i) * 0.015);
    const sh = flipSheets[i];
    sh.position.set(0.83, 0, 0);
    piv.add(sh);
    piv.visible = false;
    g.add(piv);
    flipPivots.push(piv);
  }

  const flipStage1Pivot = new THREE.Group();
  flipStage1Pivot.position.set(-0.83, 2.12, -1.30);
  const flipStage1Sheet = buildOverheadSketchSheet({
    w: 1.66, h: 2.20,
    mode: 'sleeping_kids_1998_flip',
    lodStage: 1,
    detailLevel: 0.55,
    paperHex: '#e1cda0',
    dateNote: 'Peb. 1998',
    ageBracket: 'child_1998',
    subjects: [
      { opts: KISAME_CAST.kid_narrator, cx: 0.37, cy: 0.38, scale: 0.24, tiltRad: 0.10, foreshortenY: 0.84 },
      { opts: KISAME_CAST.kid_bea, cx: 0.63, cy: 0.38, scale: 0.24, tiltRad: -0.09, foreshortenY: 0.84 },
    ],
    seed: 1998,
  });
  flipStage1Sheet.position.set(0.83, 0, 0);
  flipStage1Pivot.add(flipStage1Sheet);
  flipStage1Pivot.visible = false;
  g.add(flipStage1Pivot);

  const macroLamp = buildPracticalBulb([-0.25, 3.65, 0.25], { radius: 0.08, color: 0xffd898, intensity: 4.8, distance: 9.0, cordHeight: 0.75 });
  g.add(macroLamp);
  const sideFill = new THREE.PointLight(0xa4b8da, 2.0, 8.0, 1.3);
  sideFill.position.set(1.8, 2.2, 1.0);
  g.add(sideFill);

  const motes = buildAmbientMotes(18, 0xffe4b2, { x: 4, y: 3.6, z: 3.5 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.sketchKids1998 = sketchKids1998;
  g.userData.sketchAged2004 = sketchAged2004;
  g.userData.sketchTatay2005Jan = sketchTatay2005Jan;
  g.userData.sketchTatay2005Feb = sketchTatay2005Feb;
  g.userData.flipStage1Pivot = flipStage1Pivot;
  g.userData.flipPivots = flipPivots;
  g.userData.updateAmbient = (t, rawU) => {
    macroLamp.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 6: night_bedroom_pov (S22–S24)
// ============================================================================
export function buildNightBedroomPovSet(guard) {
  const g = new THREE.Group();
  g.name = 'night_bedroom_pov';

  g.add(buildSuburbanInterior(guard, {
    set: 'night_bedroom_pov',
    width: 10, depth: 11, height: 5.2, centerZ: 0.5,
    backWallZ: -4.4, sideWallX: 4.2, plusZWallZ: 6.2,
    wallHex: 0x4f5c72, wallEmissiveLift: 0.08, wallAgedSpeckles: false,
    ceilingPanelHex: '#4f4c58', ceilingBattenHex: '#221c18',
    floorType: 'wood', floorHex: 0x4b3322, floorRepeat: [5, 5],
    withWainscot: true, withSideWainscot: false, wainscotH: 1.05, wainscotHex: 0x36281f,
    withChairRail: false, withCrown: false,
  }));

  const jalWin = buildJalousieWindow({ w: 1.56, h: 1.44, slats: 10, nightMode: true });
  jalWin.position.set(1.55, 2.35, -4.24);
  g.add(jalWin);
  const moonShaft = buildWindowLightShaft(2.2, 5.4, '#9bbce8', 0.20);
  moonShaft.position.set(0.85, 2.05, -2.95);
  moonShaft.rotation.y = -0.22;
  g.add(moonShaft);

  const bed = buildBed({
    w: 1.92, l: 2.32, h: 0.58,
    frameHex: 0x4b2f1c,
    blanketHex: '#3f5674',
    pillowHex: '#cfd8e6',
    unmade: false,
  });
  bed.position.set(0.0, 0, -1.70);
  bed.add(makeContactAOShadow(1.22, 1.38, 0.76));
  g.add(bed);
  guard.registerSolid(bed, 'night_sleeping_bed', { set: 'night_bedroom_pov', margin: 0.04 });

  const sleepingLayer = buildTopDownSleepingBedOverlay({
    w: 1.78, l: 2.12,
    lampSide: 'left',
    subjects: [
      { opts: KISAME_CAST.kid_narrator, cx: 0.28, cy: 0.28, scale: 0.36, tiltRad: 0.09 },
      { opts: KISAME_CAST.kid_bea, cx: 0.72, cy: 0.28, scale: 0.36, tiltRad: -0.09 },
    ],
  });
  sleepingLayer.position.set(0.0, 0.745, -1.68);
  g.add(sleepingLayer);

  const stand = buildTable({ w: 0.68, h: 0.62, d: 0.56, woodHex: 0x4d311e, runner: false, apron: true });
  stand.position.set(-1.42, 0, -2.32);
  stand.add(makeContactAOShadow(0.42, 0.36, 0.68));
  g.add(stand);
  guard.registerSolid(stand, 'night_bed_stand', { set: 'night_bedroom_pov', margin: 0.03 });

  const nightLamp = buildPracticalBulb([-1.42, 0.88, -2.32], {
    radius: 0.11, color: 0xffc470, intensity: 5.2, distance: 8.5, cordHeight: 0,
  });
  g.add(nightLamp);
  const lampFloorPool = buildLightPoolDecal([-1.25, 0.015, -2.18], { radius: 1.35, colorHex: '#ffca7a', opacity: 0.34 });
  g.add(lampFloorPool);

  const crackGrp = buildCeilingCrackPovFrame({ woodHex: 0x1a120d });
  g.add(crackGrp);

  const moonFillR = new THREE.PointLight(0x88aee6, 3.6, 11.0, 1.2);
  moonFillR.position.set(1.9, 3.1, -1.4);
  g.add(moonFillR);

  const motes = buildAmbientMotes(24, 0xbfd8fa, { x: 6, y: 4.0, z: 6 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.crackGrp = crackGrp;
  g.userData.updateAmbient = (t, rawU) => {
    nightLamp.userData.update(t);
    moonShaft.rotation.z = Math.sin(t * 0.45) * 0.016;
    motes.update(t, rawU);
  };
  return g;
}
