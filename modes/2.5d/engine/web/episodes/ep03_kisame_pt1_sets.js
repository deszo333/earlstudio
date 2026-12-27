/**
 * Earl Studio (2.5D Mode) — EP03 Part 1: "Ang Mantsa sa Kisame" Enclosed E3 Sets (Engine v5)
 *
 * 100% built from promoted studio modules (`props_25d_kit.js`, `lighting_engine_25d.js`,
 * `illustration_renderer_25d.js`, `env_25d_helpers.js`, `pbr_textures.js`, `story_fx.js`).
 * ZERO trapped local prop builders! ZERO commercial office drop-ceilings! ZERO caustic noise!
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import {
  makeTileFloorMat,
  makeWainscotMat,
  makeWoodMat,
} from '../../../../../engine/web/core/pbr_textures.js';
import { buildAmbientMotes } from '../../../../../engine/web/core/story_fx.js';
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
  buildCeilingHatch,
  buildCeilingWithPortal,
  buildChair,
  buildEmptyWallNailMark,
  buildFlashlight,
  buildForSaleSign,
  buildFramedPortrait,
  buildJalousieWindow,
  buildMovingBox,
  buildPaperStack,
  buildStairwellModule,
  buildStepLadder,
  buildSwingDoor,
  buildTable,
  makeYardPhotoBackdrop,
} from '../core/props_25d_kit.js';
import { KISAME_CAST } from './ep03_kisame_cast.js';

// ============================================================================
// SET 1: ancestral_living_room (S01, S02, S03)
// Downstairs PH sala: Machuca tile floor, warm matte plaster + narra wainscot,
// authentic plywood + liston ceiling (y=3.85), black mourning ribbon on Tatay's
// portrait, "FOR SALE" placard, stacked boxes strictly grounded via placeOnTop().
// ============================================================================
export function buildAncestralLivingRoomSet(guard) {
  const g = new THREE.Group();
  g.name = 'ancestral_living_room';

  const ceilMat = makePlywoodListonCeilingMat({ panelHex: '#b8a586', battenHex: '#3c2617', rx: 3, ry: 3 });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(11, 13), ceilMat);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.85, 0.5);
  ceil.userData.isCeiling = true; ceil.name = 'living_plywood_liston_ceiling';
  g.add(ceil);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 13), makeTileFloorMat(0xc0b098, 0x766756, 6, 6));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 0.5; floor.receiveShadow = true;
  g.add(floor);

  // Calibrated warm matte plaster (RGB floor >= 40 so dark hair ALWAYS separates from walls — fixes D02!)
  const wallMat = makeSmoothMattePlasterMat(0x8c7b65, 2, 2, { emissiveLift: 0.10 });
  const wainMat = makeWainscotMat(0x4b3322, 4, 1);
  const trimWood = makeWoodMat(0x3a2415, 3, 1);

  const backW = new THREE.Mesh(new THREE.BoxGeometry(11, 3.85, 0.24), wallMat);
  backW.position.set(0, 1.925, -3.7); backW.receiveShadow = true; g.add(backW);
  const backWain = new THREE.Mesh(new THREE.BoxGeometry(11, 1.08, 0.28), wainMat);
  backWain.position.set(0, 0.54, -3.64); g.add(backWain);
  const chairRail = new THREE.Mesh(new THREE.BoxGeometry(11, 0.08, 0.32), trimWood);
  chairRail.position.set(0, 1.10, -3.62); g.add(chairRail);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(11, 0.14, 0.32), trimWood);
  crown.position.set(0, 3.78, -3.62); g.add(crown);
  guard.registerSolid(backW, 'living_back_wall', { set: 'ancestral_living_room', margin: 0.05 });

  for (const sx of [-4.6, 4.6]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.85, 13), wallMat);
    sw.position.set(sx, 1.925, 0.5); sw.receiveShadow = true; g.add(sw);
    const swWain = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.08, 13), wainMat);
    swWain.position.set(sx - Math.sign(sx) * 0.04, 0.54, 0.5); g.add(swWain);
    guard.registerSolid(sw, `living_side_${sx > 0 ? 'R' : 'L'}`, { set: 'ancestral_living_room', margin: 0.05 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(11, 3.85, 0.24), wallMat);
  revW.position.set(0, 1.925, 6.4); revW.name = 'living_plus_z_wall'; g.add(revW);

  // Left overcast PH Jalousie window (downstairs ONLY — upstairs uses completely distinct right window!)
  const jalWin = buildJalousieWindow({ w: 1.56, h: 1.50, slats: 10, nightMode: false });
  jalWin.position.set(-2.25, 2.24, -3.52);
  g.add(jalWin);
  const winShaft = buildWindowLightShaft(2.2, 4.2, '#d8e4f0', 0.18);
  winShaft.position.set(-1.65, 1.65, -2.25);
  winShaft.rotation.y = 0.28;
  g.add(winShaft);

  // Empty faded wall dust outline + bare nail (permanently behind the wall portrait; revealed once removed in S03!)
  const wallNailMark = buildEmptyWallNailMark({ w: 0.84, h: 0.64 });
  wallNailMark.position.set(0.32, 2.48, -3.55);
  g.add(wallNailMark);

  // HERO Wall Portrait of Tatay & kids with authentic Filipino black mourning ribbon (removed at S03!)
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

  // Handheld version of the SAME mourning-ribbon Tatay portrait (gripped two-handed in S03!)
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

  // Side console table + wooden dining chair on right
  const sideTbl = buildTable({ w: 1.55, h: 0.78, d: 0.62, woodHex: 0x523420, runner: true, apron: true });
  sideTbl.position.set(1.85, 0, -2.85);
  g.add(sideTbl);
  guard.registerSolid(sideTbl, 'living_console_table', { set: 'ancestral_living_room', margin: 0.04 });

  // HERO "FOR SALE" Filipino house placard propped visibly on console table (reads visually with captions OFF!)
  const forSaleSign = buildForSaleSign({ w: 0.76, h: 0.54, title: 'FOR SALE', sub: 'IBINEBENTA ANG BAHAY' });
  guard.placeOnTop(forSaleSign, sideTbl, { x: 1.72, z: -2.82, set: 'ancestral_living_room', name: 'living_for_sale_sign' });
  forSaleSign.rotation.y = -0.24;
  g.add(forSaleSign);

  // Stacked cardboard moving boxes — ALL stacked boxes strictly locked via guard.placeOnTop(..., { alignZ: true })!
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

  // Handheld moving box gripped two-handed during S02 walk_carry
  const carryBox = buildMovingBox({ w: 0.54, h: 0.42, d: 0.42, label: 'KAHON' });
  carryBox.visible = false;
  carryBox.name = 'narrator_carry_box';
  g.add(carryBox);

  // Warm tungsten pendant + back wall fill sconce so walls & actors have rich warm separation!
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
// Completely distinct upstairs PH corridor: dark narra plank wood floor,
// RIGHT-side overcast jalousie window + LEFT closed bedroom door, authentic
// plywood + liston ceiling at realistic 3.38m height with REAL PUNCHED-THROUGH
// portal cutout (`buildCeilingWithPortal`) + organic water-seepage ceiling hatch
// + 3/4-angled A-frame wooden stepladder tall enough for Narrator to physically
// reach and push open the lid!
// ============================================================================
export function buildUpstairsHallwaySet(guard) {
  const g = new THREE.Group();
  g.name = 'upstairs_hallway';

  const CEIL_Y = 3.38;
  const HATCH_X = 0.12;
  const HATCH_Z = -1.65;

  // 1. REAL Punched-Through 4-Panel Plywood + Liston Ceiling (ZERO unbroken ceiling tiles in open hatch — fixes D14!)
  const ceilMat = makePlywoodListonCeilingMat({ panelHex: '#bca98c', battenHex: '#3c2617', rx: 3, ry: 3 });
  const ceilPortal = buildCeilingWithPortal({
    roomW: 10,
    roomD: 12,
    centerZ: 0.5,
    ceilingY: CEIL_Y,
    portalX: HATCH_X,
    portalZ: HATCH_Z,
    portalW: 1.24,
    portalD: 1.18,
    ceilingMat: ceilMat,
  });
  g.add(ceilPortal);

  // Dark narra wood plank floor (distinct from downstairs Machuca tile!)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), makeWoodMat(0x5b3d28, 5, 6));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 0.5; floor.receiveShadow = true;
  g.add(floor);

  // Sage-ochre aged ancestral hallway plaster (distinct tone from downstairs sala + >= RGB 40 shadow floor!)
  const wallMat = makeSmoothMattePlasterMat(0x7c806d, 2, 2, { emissiveLift: 0.11 });
  const wainMat = makeWainscotMat(0x452f20, 4, 1);
  const trimWood = makeWoodMat(0x3a2415, 3, 1);

  const backW = new THREE.Mesh(new THREE.BoxGeometry(10, CEIL_Y, 0.24), wallMat);
  backW.position.set(0, CEIL_Y * 0.5, -3.8); backW.receiveShadow = true; g.add(backW);
  const backWain = new THREE.Mesh(new THREE.BoxGeometry(10, 1.02, 0.28), wainMat);
  backWain.position.set(0, 0.51, -3.74); g.add(backWain);
  const chairRail = new THREE.Mesh(new THREE.BoxGeometry(10, 0.075, 0.32), trimWood);
  chairRail.position.set(0, 1.04, -3.72); g.add(chairRail);
  guard.registerSolid(backW, 'upstairs_back_wall', { set: 'upstairs_hallway', margin: 0.05 });

  for (const sx of [-4.2, 4.2]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, CEIL_Y, 12), wallMat);
    sw.position.set(sx, CEIL_Y * 0.5, 0.5); sw.receiveShadow = true; g.add(sw);
    guard.registerSolid(sw, `upstairs_side_${sx > 0 ? 'R' : 'L'}`, { set: 'upstairs_hallway', margin: 0.05 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(10, CEIL_Y, 0.24), wallMat);
  revW.position.set(0, CEIL_Y * 0.5, 6.2); revW.name = 'upstairs_plus_z_wall'; g.add(revW);

  // Distinct Upstairs Architecture (fixes D08 cloned room!):
  // LEFT closed wooden ancestral bedroom door + RIGHT overcast jalousie window!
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

  // 2. HERO Recessed Ceiling Hatch with Organic Perlin Water Seepage Stain & Pitch-Black Attic Cavity!
  const hatch = buildCeilingHatch({ w: 1.24, d: 1.18, stainIntensity: 0.96, openAngle: 0, cavityDepth: 1.55 });
  hatch.position.set(HATCH_X, CEIL_Y, HATCH_Z);
  g.add(hatch);

  // 3. HERO 3/4-Angled Wooden A-Frame Step Ladder (tall enough to physically reach hatchY=3.38m! Fixes D13!)
  const ladder = buildStepLadder({ height: 1.66, width: 0.68, rungs: 5, woodHex: 0x7c5332 });
  ladder.position.set(HATCH_X, 0, HATCH_Z + 0.16);
  ladder.rotation.y = 0.44; // Clear 3/4 A-frame leg splay + steel spreaders visible!
  ladder.visible = false;
  g.add(ladder);
  guard.registerSolid(ladder, 'upstairs_step_ladder', { set: 'upstairs_hallway', margin: 0.04, ignoreActors: ['narrator'] });

  // Stacked moving boxes — strictly locked on identical Z via guard.placeOnTop() (ZERO floating box air gap — fixes D10!)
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
// Motivated pitch-dark attic: real open wooden FLOOR HATCH with warm hallway
// spill behind narrator (hatch-entry transition bridge!), exposed dark timber
// roof rafters, unified forward-axis flashlight (gripSocket -> emitterSocket),
// and aged yellowed curled paper stack grounded with Contact-AO (ZERO unmotivated
// spotlight before flashlight ON, ZERO glowing white stack!).
// ============================================================================
export function buildHiddenAtticRoomSet(guard) {
  const g = new THREE.Group();
  g.name = 'hidden_attic_room';

  const ceilMat = makeWoodMat(0x281e17, 4, 4);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(11, 13), ceilMat);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.4, 0.5);
  ceil.userData.isCeiling = true; ceil.name = 'attic_roof_sheathing';
  g.add(ceil);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 13), makeWoodMat(0x3a2b20, 6, 7));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 0.5; floor.receiveShadow = true;
  g.add(floor);

  const wallMat = makeWoodMat(0x463930, 4, 3);
  const backW = new THREE.Mesh(new THREE.BoxGeometry(11, 4.4, 0.24), wallMat);
  backW.position.set(0, 2.2, -4.6); backW.receiveShadow = true; g.add(backW);
  guard.registerSolid(backW, 'attic_back_wall', { set: 'hidden_attic_room', margin: 0.05 });

  for (const sx of [-4.6, 4.6]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.4, 13), wallMat);
    sw.position.set(sx, 2.2, 0.5); sw.receiveShadow = true; g.add(sw);
    guard.registerSolid(sw, `attic_side_${sx > 0 ? 'R' : 'L'}`, { set: 'hidden_attic_room', margin: 0.05 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(11, 4.4, 0.24), wallMat);
  revW.position.set(0, 2.2, 6.4); revW.name = 'attic_plus_z_wall'; g.add(revW);

  // Exposed dark timber roof trusses & rafters
  const beamMat = makeWoodMat(0x3b291c, 2, 2);
  for (const bz of [-3.6, -2.0, -0.4, 1.2]) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.20, 0.20), beamMat);
    tie.position.set(0, 3.65, bz); tie.castShadow = true; tie.receiveShadow = true; g.add(tie);
    for (const sx of [-1, 1]) {
      const raf = new THREE.Mesh(new THREE.BoxGeometry(0.20, 4.3, 0.18), beamMat);
      raf.position.set(sx * 2.55, 2.15, bz);
      raf.rotation.z = sx * 0.44;
      raf.castShadow = true; raf.receiveShadow = true;
      g.add(raf);
    }
  }

  // HERO Reciprocal Open Floor Hatch + Top Ladder Rungs + Motivated Warm Hallway Up-Spill (fixes D15 & Story Sync S04!)
  // Positioned cleanly on left-foreground with lid hinged open to the LEFT (-X) so Narrator's S11 walk path & legs stay 100% unobstructed!
  const floorHatchGrp = new THREE.Group();
  floorHatchGrp.name = 'attic_floor_entry_hatch';
  floorHatchGrp.position.set(-0.98, 0.01, -0.52);
  const hatchRimMat = makeWoodMat(0x47301e, 2, 1);
  for (const [rx, rz, rw, rd] of [
    [0, -0.56, 1.24, 0.10], [0, 0.56, 1.24, 0.10],
    [-0.57, 0, 0.10, 1.06], [0.57, 0, 0.10, 1.06],
  ]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.08, rd), hatchRimMat);
    rim.position.set(rx, 0.04, rz); rim.castShadow = true; floorHatchGrp.add(rim);
  }
  // Open hinged wooden hatch lid propped flat to the LEFT (-X) so it never blocks actors walking across mid-attic!
  const openLid = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.055, 1.06), hatchRimMat);
  openLid.position.set(-0.96, 0.14, 0);
  openLid.rotation.z = 0.24;
  floorHatchGrp.add(openLid);
  // Warm glowing opening below (lit hallway seen down through the open floor hatch!)
  const hatchGlowPool = buildLightPoolDecal([0, 0.015, 0], { radius: 0.72, colorHex: '#ffd28a', opacity: 0.72 });
  floorHatchGrp.add(hatchGlowPool);
  // Top side rails & rung of step ladder peeking up through the open floor hatch
  const ladderTopMat = makeWoodMat(0x7c5332, 1, 1);
  for (const sx of [-0.24, 0.24]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.42, 0.052), ladderTopMat);
    rail.position.set(sx, 0.19, -0.22); rail.rotation.x = 0.22; floorHatchGrp.add(rail);
  }
  const topRung = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.038, 0.09), ladderTopMat);
  topRung.position.set(0, 0.30, -0.19); floorHatchGrp.add(topRung);
  g.add(floorHatchGrp);

  // Motivated warm light spilling UP & slightly forward (+Z) from the open floor hatch so emerging Narrator's face reads clearly!
  const hatchUpLight = new THREE.PointLight(0xffcb80, 5.4, 6.8, 1.35);
  hatchUpLight.position.set(-0.88, 1.05, 0.12);
  g.add(hatchUpLight);
  const hatchShaft = buildWindowLightShaft(1.45, 3.2, '#ffd696', 0.22);
  hatchShaft.position.set(-0.98, 1.55, -0.52);
  hatchShaft.rotation.x = 0.14;
  hatchShaft.rotation.y = 0.18;
  g.add(hatchShaft);

  // HERO Aged Yellowed Paper Stack on dusty floorboards (ZERO fake emissive glow + Contact-AO — fixes D18!)
  const paperStack = buildPaperStack({
    w: 0.56, d: 0.70, thickness: 0.24, sheets: 11,
    tintHex: '#d8c08a', weathered: true, withContactAO: true,
  });
  paperStack.position.set(0.68, 0, -2.55);
  paperStack.rotation.y = 0.26;
  paperStack.name = 'attic_hero_paper_stack';
  g.add(paperStack);
  guard.registerSolid(paperStack, 'attic_paper_stack', { set: 'hidden_attic_room', margin: 0.02 });

  // Dynamic flashlight floor spill decal (ONLY visible & tracking where the real flashlight SpotLight hits!)
  const beamFloorPool = buildLightPoolDecal([0.68, 0.015, -2.55], { radius: 1.48, colorHex: '#ffebba', opacity: 0.62 });
  beamFloorPool.visible = false;
  g.add(beamFloorPool);

  // Unified-Socket Handheld Flashlight (gripSocket -> emitterSocket forward axis — IMPOSSIBLE to flip backwards! Fixes D16!)
  const handFlashlight = buildFlashlight({
    length: 0.30, beamLength: 4.4, beamRadius: 1.05,
    withBeam: true, spotIntensity: 11.5,
  });
  handFlashlight.name = 'narrator_flashlight';
  handFlashlight.visible = false;
  g.add(handFlashlight);

  // POV Flashlight Rig for S12-S13 floor sweep (real SpotLight + beam sweeping onto aged paper stack!)
  const povFlashlight = buildFlashlight({
    length: 0.28, beamLength: 5.8, beamRadius: 1.32,
    withBeam: true, spotIntensity: 10.5,
  });
  povFlashlight.position.set(-0.45, 1.75, 1.45);
  povFlashlight.visible = false;
  g.add(povFlashlight);

  // Motivated moonlit attic gable louver vent high on the back timber wall (gives dark-room silhouette separation — Roger Deakins backlighting!)
  const gableVent = buildJalousieWindow({ w: 1.48, h: 0.96, slats: 7, nightMode: true, frameHex: 0x3b281a });
  gableVent.position.set(0.15, 2.55, -4.44);
  gableVent.name = 'attic_moonlit_gable_vent';
  g.add(gableVent);
  const atticMoonShaft = buildWindowLightShaft(2.2, 4.4, '#8db4ec', 0.16);
  atticMoonShaft.position.set(0.05, 1.95, -3.20);
  atticMoonShaft.rotation.x = 0.22;
  g.add(atticMoonShaft);

  // Calibrated cool moonlight rim bounce from gable vent illuminating dusty timber back wall behind actor silhouette!
  const atticRimL = new THREE.PointLight(0x8fb4ef, 6.2, 13.5, 1.10);
  atticRimL.position.set(-1.35, 2.05, -3.25);
  g.add(atticRimL);
  const atticRimR = new THREE.PointLight(0x8fb4ef, 6.2, 13.5, 1.10);
  atticRimR.position.set(0.85, 2.05, -3.35);
  g.add(atticRimR);

  const motes = buildAmbientMotes(36, 0xffe4b6, { x: 6.5, y: 3.8, z: 6.5 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.floorHatchGrp = floorHatchGrp;
  g.userData.hatchUpLight = hatchUpLight;
  g.userData.hatchShaft = hatchShaft;
  g.userData.paperStack = paperStack;
  g.userData.beamFloorPool = beamFloorPool;
  g.userData.handFlashlight = handFlashlight;
  g.userData.povFlashlight = povFlashlight;
  g.userData.updateAmbient = (t, rawU) => {
    hatchShaft.rotation.z = Math.sin(t * 0.65) * 0.02;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 4: hallway_table_reveal (S14–S17, S20–S21, S26)
// Asymmetric PH ancestral dining/hallway:
//  - Matte natural narra stairwell offset to RIGHT-REAR (`x=+1.95`) with ZERO red LEDs
//    and full-width framed top door (`1.32m`), so ZERO stair lines slice actors' skulls!
//  - Clean warm plaster wall behind actors' heads (`medianDelta >= 0.14`) with empty wall
//    nail mark (100% portrait continuity — Tatay's portrait NEVER teleports back!).
//  - Authentic wooden dining chairs behind table (`buildChair`), beat-gated reveal sketch
//    (`topOpenSketch` hidden until S16 page flip!), plywood+liston ceiling (`y=3.85`).
// ============================================================================
export function buildHallwayTableRevealSet(guard) {
  const g = new THREE.Group();
  g.name = 'hallway_table_reveal';

  const ceilMat = makePlywoodListonCeilingMat({ panelHex: '#b8a586', battenHex: '#3c2617', rx: 3, ry: 3 });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(11, 13), ceilMat);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.85, 0.5);
  ceil.userData.isCeiling = true; ceil.name = 'reveal_plywood_liston_ceiling';
  g.add(ceil);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 13), makeTileFloorMat(0xc0b098, 0x766756, 6, 6));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 0.5; floor.receiveShadow = true;
  g.add(floor);

  // Clean warm matte plaster wall directly behind actors' heads (no dark void hair merge, no stair skull tangents!)
  const wallMat = makeSmoothMattePlasterMat(0x96856e, 2, 2, { emissiveLift: 0.14 });
  const wainMat = makeWainscotMat(0x63452e, 4, 1);
  const trimWood = makeWoodMat(0x3a2415, 3, 1);

  const backW = new THREE.Mesh(new THREE.BoxGeometry(11, 3.85, 0.24), wallMat);
  backW.position.set(0, 1.925, -4.6); backW.receiveShadow = true; g.add(backW);
  const backWain = new THREE.Mesh(new THREE.BoxGeometry(11, 1.08, 0.28), wainMat);
  backWain.position.set(0, 0.54, -4.54); g.add(backWain);
  const chairRail = new THREE.Mesh(new THREE.BoxGeometry(11, 0.08, 0.32), trimWood);
  chairRail.position.set(0, 1.10, -4.52); g.add(chairRail);
  guard.registerSolid(backW, 'reveal_back_wall', { set: 'hallway_table_reveal', margin: 0.05 });

  for (const sx of [-4.6, 4.6]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.85, 13), wallMat);
    sw.position.set(sx, 1.925, 0.5); sw.receiveShadow = true; g.add(sw);
    guard.registerSolid(sw, `reveal_side_${sx > 0 ? 'R' : 'L'}`, { set: 'hallway_table_reveal', margin: 0.05 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(11, 3.85, 0.24), wallMat);
  revW.position.set(0, 1.925, 6.4); revW.name = 'reveal_plus_z_wall'; g.add(revW);

  // Asymmetric matte natural narra stairwell offset to RIGHT-REAR (ZERO red LED strips! ZERO skull tangents! Fixes D19 & D30!)
  const stairwell = buildStairwellModule({
    steps: 7, width: 1.78, stepH: 0.22, stepD: 0.32, landingDepth: 1.25,
    woodHex: 0x5c3c24, doorOpenAngle: 0.22,
    withUpperSconce: true, sconceIntensity: 4.0,
    withRunner: false, // STRICTLY matte natural narra wood — ZERO glowing red LED risers!
  });
  stairwell.position.set(2.15, 0, -2.55);
  g.add(stairwell);
  guard.registerSolid(stairwell, 'reveal_stairwell', { set: 'hallway_table_reveal', margin: 0.04 });
  if (stairwell.userData.topDoor) {
    guard.registerDoor(stairwell.userData.topDoor, 'reveal_upper_door', { set: 'hallway_table_reveal' });
  }

  // Cross-Cut Continuity Mark: empty faded dust outline + bare nail where Tatay's portrait was packed in S03 (Fixes D19!)
  const emptyNail = buildEmptyWallNailMark({ w: 0.80, h: 0.60 });
  emptyNail.position.set(-1.35, 2.52, -4.44);
  g.add(emptyNail);

  // Warm wall sconces illuminating BOTH left & right-center plaster backdrop cleanly behind both actors' hair silhouettes!
  const leftSconce = buildPracticalBulb([-1.35, 3.02, -4.32], { radius: 0.085, color: 0xffd28c, intensity: 4.8, distance: 12.0, cordHeight: 0 });
  g.add(leftSconce);
  const rightWallFill = new THREE.PointLight(0xffd89c, 4.6, 11.0, 1.15);
  rightWallFill.position.set(0.85, 2.15, -3.55);
  g.add(rightWallFill);

  // Authentic wooden dining chairs behind table slots (fixes D21 zero chairs!)
  const chairL = buildChair({ woodHex: 0x4d301c, seatH: 0.48, backH: 1.06 });
  chairL.position.set(-0.62, 0, -1.28);
  chairL.rotation.y = 0.14;
  g.add(chairL);
  const chairR = buildChair({ woodHex: 0x4d301c, seatH: 0.48, backH: 1.06 });
  chairR.position.set(0.66, 0, -1.32);
  chairR.rotation.y = -0.18;
  g.add(chairR);

  // Foreground Dining Table (actors stand/sit cleanly behind at z=-0.88)
  const table = buildTable({ w: 2.18, h: 0.86, d: 0.88, woodHex: 0x4b2f1c, runner: false, apron: true });
  table.position.set(-0.02, 0, -0.04);
  g.add(table);
  guard.registerSolid(table, 'reveal_dining_table', { set: 'hallway_table_reveal', margin: 0.03 });

  // Thick aged yellowed sketch stack placed cleanly on table (hidden until Narrator sets it down in S14!)
  const tableStack = buildPaperStack({
    w: 0.44, d: 0.56, thickness: 0.17, sheets: 10,
    tintHex: '#d8c08a', weathered: true, withContactAO: true,
  });
  guard.placeOnTop(tableStack, table, { x: -0.34, z: -0.02, set: 'hallway_table_reveal', name: 'reveal_table_paper_stack' });
  tableStack.rotation.y = 0.12;
  g.add(tableStack);

  // Handheld stack carried by Narrator on S14 arrival before placing onto table!
  const carriedStack = buildPaperStack({
    w: 0.40, d: 0.50, thickness: 0.15, sheets: 8,
    tintHex: '#d8c08a', weathered: true, withContactAO: false,
  });
  carriedStack.visible = false;
  carriedStack.name = 'narrator_carried_paper_stack';
  g.add(carriedStack);

  // BEAT-GATED Reveal Sheet: STRICTLY hidden (visible=false) until S16 page-flip beat (t >= 44.80s — fixes D20!)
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
  topOpenSketch.visible = false; // Strictly gated by sceneStateLedger!
  topOpenSketch.name = 'table_revealed_kids_sketch';
  g.add(topOpenSketch);

  // Warm swaying overhead pendant lamp above table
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
// True Overhead Ceiling-POV Multi-Stage LOD Graphite Sketchbook Studio:
//  - Stage 1 (`Peb. 1998`): Wide rough overhead charcoal view of bedroom + young kids
//  - Stage 2 (`Abr. 2004`): Closer overhead graphite of 6-YEAR AGED kids (`teen_narrator_2004` + `teen_bea_2004`!)
//  - Stage 3 (`Ene. 2005`): Tight shaded overhead graphite shifting onto Tatay's bed/pillow
//  - Stage 4 (`Peb. 2005`): Hyper-detailed intimate overhead charcoal study of Tatay sleeping on his pillow!
// All dates strictly in top-left safe frame (ZERO TikTok right-edge dead-zone crop — fixes D23, D25, D28, D29!)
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

  // Underlying aged paper stack edges strictly recessed BEHIND active macro sheets (z <= -1.42, NEVER clips date stamp!)
  const backSheetMat = makeSmoothMattePlasterMat(0xcbb37e, 1, 1, { emissiveLift: 0.04, agedSpeckles: true });
  for (let b = 0; b < 5; b++) {
    const bs = new THREE.Mesh(new THREE.BoxGeometry(1.74, 2.28, 0.008), backSheetMat);
    bs.position.set(0.018 * (b + 1), 2.11 - 0.014 * b, -1.42 - b * 0.016);
    bs.rotation.z = (b % 2 === 0 ? 1 : -1) * (0.012 + b * 0.005);
    bs.castShadow = true;
    bs.receiveShadow = true;
    g.add(bs);
  }

  // STAGE 1 (Peb. 1998 — Wide Rough Charcoal Overhead of bedroom + young kids, S18-S19)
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

  // STAGE 2 (Abr. 2004 — Closer Medium Graphite Overhead of 6-YEAR AGED kids! Fixes D28!)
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

  // STAGE 3 (Ene. 2005 — Tight Shaded Overhead Graphite shifting onto Tatay's bed & pillow!)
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

  // STAGE 4 (Peb. 2005 — Hyper-Detailed Intimate Overhead Charcoal Study of Tatay on pillow! Fixes D29!)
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

  // Page-flip montage stack (S25 flips Stage 1 -> Stage 2 Aged 2004 -> Stage 3 Ene. 2005; S27->S28 flips Stage 3 -> Stage 4!)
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
  // Extra pivot for Stage 1 flipping away in S25!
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
// Steep Overhead Ceiling-Crack POV looking down through dark attic slats at
// foreshortened sleeping children on concave pillows under draped moonlit quilt:
//  - Clean matte walls (ZERO underwater caustic noise — fixes D25/D27!)
//  - Real illuminated warm bedside lamp on left nightstand casting warm amber spill
//  - Grounded bed Contact-AO shadow on wooden floorboards
//  - True steep overhead angle (~72 deg!) + wooden kisame vent slats framing edges!
// ============================================================================
export function buildNightBedroomPovSet(guard) {
  const g = new THREE.Group();
  g.name = 'night_bedroom_pov';

  const ceilMat = makePlywoodListonCeilingMat({ panelHex: '#4f4c58', battenHex: '#221c18', rx: 3, ry: 3 });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 11), ceilMat);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.2, 0.5); ceil.userData.isCeiling = true; ceil.name = 'night_bed_ceiling'; g.add(ceil);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 11), makeWoodMat(0x4b3322, 5, 5));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 0.5; floor.receiveShadow = true; g.add(floor);

  // Clean smooth matte midnight plaster walls (ZERO wavy caustic noise — fixes D27!)
  const wallMat = makeSmoothMattePlasterMat(0x4f5c72, 2, 2, { emissiveLift: 0.08, agedSpeckles: false });
  const wainMat = makeWainscotMat(0x36281f, 4, 1);

  const backW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.24), wallMat);
  backW.position.set(0, 2.6, -4.4); backW.receiveShadow = true; g.add(backW);
  const backWain = new THREE.Mesh(new THREE.BoxGeometry(10, 1.05, 0.28), wainMat);
  backWain.position.set(0, 0.525, -4.34); g.add(backWain);
  guard.registerSolid(backW, 'night_bed_back_wall', { set: 'night_bedroom_pov', margin: 0.05 });

  for (const sx of [-4.2, 4.2]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 11), wallMat);
    sw.position.set(sx, 2.6, 0.5); sw.receiveShadow = true; g.add(sw);
    guard.registerSolid(sw, `night_bed_side_${sx > 0 ? 'R' : 'L'}`, { set: 'night_bedroom_pov', margin: 0.05 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.24), wallMat);
  revW.position.set(0, 2.6, 6.2); revW.name = 'night_bed_plus_z_wall'; g.add(revW);

  // Moonlit PH Jalousie window on right back wall
  const jalWin = buildJalousieWindow({ w: 1.56, h: 1.44, slats: 10, nightMode: true });
  jalWin.position.set(1.55, 2.35, -4.24);
  g.add(jalWin);
  const moonShaft = buildWindowLightShaft(2.2, 5.4, '#9bbce8', 0.20);
  moonShaft.position.set(0.85, 2.05, -2.95);
  moonShaft.rotation.y = -0.22;
  g.add(moonShaft);

  // HERO Family Bed with grounded floor Contact-AO + true foreshortened overhead sleeping kids!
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

  // Illuminated Warm Bedside Nightstand Lamp (left of bed — visibly glowing & casting warm amber light pool! Fixes D25/D27!)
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

  // Foreground Wooden Kisame Vent / Ceiling-Crack Slats framing top & bottom edges of the steep overhead sightline!
  const crackTimber = makeWoodMat(0x1a120d, 2, 2);
  const crackGrp = new THREE.Group();
  crackGrp.name = 'ceiling_crack_pov_frame';
  // Steep overhead camera looks steeply down from (0, 4.68, 0.25) toward (0, 0.70, -1.68).
  // Frame dark jagged attic ceiling-crack rafters cleanly along top, bottom, and side edges without covering the sleeping kids!
  for (const [cx, cy, cz, cw, ch, rx, rz] of [
    [-0.96, 3.05, -0.78, 0.34, 2.15, 0.95, 0.06],
    [0.96, 3.05, -0.78, 0.34, 2.15, 0.95, -0.06],
    [0.0, 3.44, -1.18, 2.35, 0.32, 0.95, 0.02],
    [0.0, 2.54, -0.32, 2.35, 0.34, 0.95, -0.025],
  ]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.12), crackTimber);
    slat.position.set(cx, cy, cz);
    slat.rotation.set(rx, 0, rz);
    slat.castShadow = false;
    crackGrp.add(slat);
  }
  g.add(crackGrp);

  // Calibrated cool moonlight fill from right window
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
