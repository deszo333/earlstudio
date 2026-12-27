/**
 * Earl Studio (2.5D Mode) — EP04 Part 1 ("Ang Mabigat na Kahon") Reusable E3 Sets & Lighting Rig (Engine v5.1)
 *
 * Three reusable sets (Part 1 + Part 2 police-strobe / callback ready):
 *   1. `street_porch` — Subdivision Street & Kuya Dan's Porch (Cuts 01–05)
 *   2. `garage`       — Narrator's Concrete Driveway & Cluttered Garage w/ Rusty Roll-Up Door (Cuts 06–12, 14–15)
 *   3. `hallway`      — Narrator's Dim Living Room / Indoor Hallway w/ Cracked Door & Flies (Cut 13)
 *
 * Zero trapped local builders: composes `ph_suburban_home`, `props_25d_kit.js`, `env_25d_helpers.js`,
 * `lighting_engine_25d.js`, and `pbr_textures.js`, with full `spatial_guard_25d.js` solid/walkable registration.
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { makeConcreteMat as makePbrConcreteMat, makeWoodMat } from '../../../../../engine/web/core/pbr_textures.js';
import { buildAmbientMotes } from '../../../../../engine/web/core/story_fx.js';
import {
  buildSuburbanFence,
  buildSuburbanHouse,
  buildSuburbanInterior,
  buildSuburbanYard,
} from '../../../themes/ph_suburban_home/architecture.js';
import { buildPottedPlant, buildStreetLamp } from '../../../themes/ph_suburban_home/props.js';
import { createSuburbanTextures } from '../../../themes/ph_suburban_home/textures.js';
import {
  buildDriftingClouds,
  buildLightPoolDecal,
  buildPracticalBulb,
  buildSkyBackdrop,
  makeCanvasPBR,
  makeConcreteMat,
  makeSubtleAsphaltMat,
  setup25DSet,
} from '../core/env_25d_helpers.js';
import {
  makeContactAOShadow,
  makePlywoodListonCeilingMat,
  makeSmoothMattePlasterMat,
} from '../core/lighting_engine_25d.js';
import {
  buildBuzzingFlies,
  buildChair,
  buildFramedPortrait,
  buildGarageShelf,
  buildGardenHose,
  buildGateMailbox,
  buildInsertHand,
  buildKeyProp,
  buildReturnToSenderBox,
  buildRollUpGarageDoor,
  buildShrub,
  buildSwingDoor,
  buildTable,
  buildTravelDuffelBag,
  buildUtilityBills,
  buildUtilityCutter,
  buildWroughtIronGate,
  makeYardPhotoBackdrop,
} from '../core/props_25d_kit.js';

export const EP04_SET_LIGHT_PRESETS = {
  street_porch: 'golden_afternoon',
  garage: 'dusk_amber_indigo',
  hallway: 'warm_interior',
};

export function buildEP04Sets(guard) {
  // ==========================================================================
  // SET 1: street_porch (Subdivision Street & Kuya Dan's Porch — Cuts 01–05)
  // ==========================================================================
  const streetPorch = new THREE.Group();
  streetPorch.name = 'street_porch';

  const skyAfternoon = buildSkyBackdrop('golden_afternoon', { width: 42, height: 22, pos: [0, 7.2, -12.0] });
  const skyDusk = buildSkyBackdrop('dusk_amber_indigo', { width: 42, height: 22, pos: [0, 7.2, -12.2] });
  const skyNight = buildSkyBackdrop('moonlit_night', { width: 42, height: 22, pos: [0, 7.2, -12.4] });
  skyDusk.visible = false;
  skyNight.visible = false;
  streetPorch.add(skyAfternoon, skyDusk, skyNight);

  const clouds = buildDriftingClouds(7, { y: 7.4, z: -10.5, spanX: 30, colorHex: '#f2ece0', opacity: 0.24 });
  streetPorch.add(clouds);

  const texDan = createSuburbanTextures({
    wallHex: '#98aa9e',
    wainscotHex: '#76817a',
    trimHex: '#e3dac8',
    roofHex: '#7c3f2f',
    porchHex: '#beb7a9',
    shutterHex: '#4b5f55',
  });
  const texNeighborL = createSuburbanTextures({
    wallHex: '#bfb098',
    wainscotHex: '#8d806e',
    trimHex: '#ece4d4',
    roofHex: '#6a3c2d',
    porchHex: '#bab2a2',
    shutterHex: '#594b3e',
  });
  const texNeighborR = createSuburbanTextures({
    wallHex: '#c8c0ae',
    wainscotHex: '#888378',
    trimHex: '#eae3d5',
    roofHex: '#4f3f39',
    porchHex: '#b9b2a4',
    shutterHex: '#3f4f58',
  });

  // Ground: PH subdivision asphalt road, curb, lawn, walkway + walkable street plane
  const yardGround = buildSuburbanYard({
    set: 'street_porch',
    textures: texDan,
    width: 34,
    lawnZ: -3.2,
    lawnDepth: 7.2,
    roadZ: 3.1,
    roadDepth: 6.0,
    walkwayX: -0.95,
    walkwayWidth: 1.55,
    walkwayZStart: -2.4,
    walkwayZEnd: 0.2,
    withCurb: true,
  });
  streetPorch.add(yardGround);

  // Foreground curb edge for Cut 05 street-crossing parallax
  const fgCurb = new THREE.Mesh(new THREE.BoxGeometry(34, 0.10, 0.28), texDan.curb);
  fgCurb.position.set(0, 0.05, 5.95);
  fgCurb.receiveShadow = true;
  streetPorch.add(fgCurb);

  // Kuya Dan's Hero House (#26)
  const danHouse = buildSuburbanHouse(guard, {
    set: 'street_porch',
    textures: texDan,
    houseX: 0,
    wallZ: -4.4,
    wallWidth: 7.0,
    porchDepth: 2.2,
    porchHeight: 0.22,
    porchWidth: 6.8,
    doorOffsetX: -0.95,
    windowOffsetX: 1.85,
    houseNumber: '26',
    plaqueOffsetX: 0.35,
    withPorchBulb: true,
    bulbIntensity: 2.2,
    railingGapX: [-1.75, 0.25],
  });
  streetPorch.add(danHouse);

  // Architectural inner porch column pair (FG framing anchor for Cut 03 wide reveal)
  for (const cx of [-2.45, 2.05]) {
    const fgCol = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.85, 0.22), texDan.trim);
    fgCol.position.set(cx, 0.22 + 1.925, -2.38);
    fgCol.castShadow = true;
    fgCol.receiveShadow = true;
    streetPorch.add(fgCol);
    guard.registerSolid(fgCol, `dan_porch_col_${cx > 0 ? 'R' : 'L'}`, { set: 'street_porch', margin: 0.03 });
  }

  // Left & Right neighboring PH subdivision houses (positioned cleanly within Cut 01 & Cut 05 BG framing)
  const neighborL = buildSuburbanHouse(null, {
    set: 'street_porch_nbr_L',
    textures: texNeighborL,
    houseX: -6.6,
    wallZ: -4.9,
    wallWidth: 5.6,
    porchDepth: 1.9,
    porchWidth: 5.2,
    houseNumber: '24',
    withPorchBulb: false,
  });
  streetPorch.add(neighborL);

  const neighborR = buildSuburbanHouse(null, {
    set: 'street_porch_nbr_R',
    textures: texNeighborR,
    houseX: 6.6,
    wallZ: -4.9,
    wallWidth: 5.6,
    porchDepth: 1.9,
    porchWidth: 5.2,
    houseNumber: '28',
    withPorchBulb: false,
  });
  streetPorch.add(neighborR);

  // Perimeter fence with gate gap + wrought-iron gate
  const frontFence = buildSuburbanFence(guard, {
    set: 'street_porch',
    textures: texDan,
    x: 0,
    z: -0.35,
    length: 20.0,
    height: 1.06,
    gapRange: [-2.35, 0.35],
  });
  streetPorch.add(frontFence);

  const gate = buildWroughtIronGate({
    span: 2.70,
    pillarH: 1.38,
    railTopY: 1.10,
    pillarHex: '#736d63',
  });
  gate.position.set(-1.0, 0, -0.35);
  streetPorch.add(gate);
  guard.registerSolid(gate.userData.pillarL, 'dan_gate_pillar_L', { set: 'street_porch', margin: 0.03 });
  guard.registerSolid(gate.userData.pillarR, 'dan_gate_pillar_R', { set: 'street_porch', margin: 0.03 });

  // Rusty gate mailbox mounted on Kuya Dan's locked gate + utility bills + Cut 02 insert hand
  const gateMailbox = buildGateMailbox({ w: 0.36, h: 0.42, d: 0.17, open: 0 });
  gateMailbox.position.set(-0.08, 0.72, -0.22);
  streetPorch.add(gateMailbox);

  const utilityBills = buildUtilityBills({ count: 3, w: 0.24, h: 0.115 });
  utilityBills.position.set(-0.08, 0.96, -0.20);
  utilityBills.visible = false;
  streetPorch.add(utilityBills);

  const insertHandBills = buildInsertHand({
    side: 'right',
    pose: 'pinch_bills',
    skinHex: '#e3ab82',
    inkHex: '#241715',
    cuffHex: '#9a5b44',
  });
  insertHandBills.position.copy(utilityBills.position);
  insertHandBills.visible = false;
  streetPorch.add(insertHandBills);

  // Foreground shrubs & potted porch plants
  const shrubL = buildShrub({ scale: 1.05, flowerHex: '#e0577c' });
  shrubL.position.set(-3.45, 0, 0.18);
  streetPorch.add(shrubL);
  const shrubR = buildShrub({ scale: 0.95, flowerHex: '#f59e0b' });
  shrubR.position.set(2.85, 0, 0.22);
  streetPorch.add(shrubR);
  const fgCurbShrubL = buildShrub({ scale: 0.76, flowerHex: '#d94670' });
  fgCurbShrubL.position.set(-1.65, 0, 4.95);
  streetPorch.add(fgCurbShrubL);
  const fgCurbShrub = buildShrub({ scale: 0.80, flowerHex: '#d94670' });
  fgCurbShrub.position.set(1.65, 0, 4.95);
  streetPorch.add(fgCurbShrub);
  const sideGapShrubL = buildShrub({ scale: 1.15, flowerHex: '#e0577c' });
  sideGapShrubL.position.set(-3.65, 0, -2.20);
  streetPorch.add(sideGapShrubL);
  const sideGapShrubR = buildShrub({ scale: 1.15, flowerHex: '#f59e0b' });
  sideGapShrubR.position.set(3.65, 0, -2.20);
  streetPorch.add(sideGapShrubR);
  const porchPlant = buildPottedPlant({ height: 0.74 });
  porchPlant.position.set(1.42, 0.22, -3.78);
  streetPorch.add(porchPlant);

  // Subdivision street lamp (warm afternoon/dusk in Pt 1; cold night in Pt 2)
  const streetLamp = buildStreetLamp({ height: 4.65, bulbIntensity: 3.4 });
  streetLamp.position.set(4.15, 0, 0.35);
  streetPorch.add(streetLamp);

  // Part 2 readiness: optional police strobe point lights (intensity = 0 during Part 1)
  const strobeRed = new THREE.PointLight(0xff2233, 0, 14, 1.3);
  strobeRed.position.set(-3.6, 2.8, 3.8);
  const strobeBlue = new THREE.PointLight(0x2563ff, 0, 14, 1.3);
  strobeBlue.position.set(3.6, 2.8, 3.8);
  streetPorch.add(strobeRed, strobeBlue);

  // Hero props on street_porch: Travel duffel bag, spare key, RETURN TO SENDER box
  const duffelBag = buildTravelDuffelBag({ w: 0.58, h: 0.30, d: 0.28 });
  duffelBag.position.set(-1.95, 0, 0.65);
  duffelBag.visible = false;
  streetPorch.add(duffelBag);

  const spareKey = buildKeyProp({ scale: 1.25, tagText: 'DAN' });
  spareKey.position.set(-1.2, 1.2, 0.65);
  spareKey.visible = false;
  streetPorch.add(spareKey);

  const boxPorch = buildReturnToSenderBox({ w: 0.88, h: 0.68, d: 0.72 });
  boxPorch.position.set(-0.22, 0.22, -3.12);
  boxPorch.rotation.y = 0.09;
  boxPorch.visible = false;
  streetPorch.add(boxPorch);
  // Keep contact AO shadow parented directly to set floor (never rotates when carried/tipped)
  const boxPorchAO = makeContactAOShadow(0.56, 0.44, 0.68);
  boxPorchAO.position.set(-0.22, 0.22 + 0.012, -3.12);
  boxPorchAO.visible = false;
  streetPorch.add(boxPorchAO);
  guard.registerGroundedProp(boxPorch, 'porch_rts_box', danHouse.userData.porch, {
    set: 'street_porch',
    tolerance: 0.06,
    ignoreDuring: () => !boxPorch.visible || Boolean(boxPorch.userData.attachedToHand),
  });

  const streetMotes = buildAmbientMotes(22, 0xfff0c8, { x: 9, y: 4.5, z: 7 });
  streetPorch.add(streetMotes);

  setup25DSet(streetPorch, { isInterior: false });

  // ==========================================================================
  // SET 2: garage (Narrator's Driveway & Cluttered Concrete Garage — Cuts 06–12, 14–15)
  // ==========================================================================
  const garage = new THREE.Group();
  garage.name = 'garage';

  const garageSky = buildSkyBackdrop('dusk_amber_indigo', { width: 38, height: 20, pos: [0, 6.8, -11.5] });
  garage.add(garageSky);

  const GARAGE_CEIL_Y = 4.85;
  const GARAGE_SLAB_Y = 0.03;

  // Exterior concrete driveway apron (z in [-0.5, +6.6])
  const drivewayMat = makeConcreteMat('#928d84', [4, 4]);
  const driveway = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.04, 7.2), drivewayMat);
  driveway.position.set(0, -0.02, 3.1);
  driveway.receiveShadow = true;
  driveway.name = 'garage_driveway_apron';
  garage.add(driveway);
  guard.registerWalkableSurface(driveway, 'garage_driveway_apron', {
    set: 'garage',
    topY: 0.0,
    rampEdge: 0.15,
    padXZ: 0.05,
  });

  // Driveway asphalt border strip at far front (+Z edge)
  const drivewayRoad = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.0), makeSubtleAsphaltMat(4, 1, '#3b3e42'));
  drivewayRoad.rotation.x = -Math.PI / 2;
  drivewayRoad.position.set(0, -0.005, 7.8);
  drivewayRoad.receiveShadow = true;
  garage.add(drivewayRoad);

  // Garage interior concrete slab (z in [-6.0, -0.45], y = 0.03)
  const garageFloorMat = makePbrConcreteMat('#7c7972', { repeat: [4, 4] });
  const garageFloor = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.06, 5.6), garageFloorMat);
  garageFloor.position.set(0, 0.0, -3.25);
  garageFloor.receiveShadow = true;
  garageFloor.name = 'garage_interior_slab';
  garage.add(garageFloor);
  guard.registerWalkableSurface(garageFloor, 'garage_interior_slab', {
    set: 'garage',
    topY: GARAGE_SLAB_Y,
    rampEdge: 0.25,
    padXZ: 0.04,
  });

  // Matte concrete interior & exterior walls (zero crushed blacks)
  const garageWallMat = makeSmoothMattePlasterMat(0x706c64, 3, 2, { emissiveLift: 0.10, agedSpeckles: true });
  const exteriorWallMat = makeSmoothMattePlasterMat(0x888378, 3, 2, { emissiveLift: 0.08, agedSpeckles: true });
  const trimConcreteMat = makeConcreteMat('#aba496', [3, 1]);

  const garageBackWall = new THREE.Mesh(new THREE.BoxGeometry(7.8, GARAGE_CEIL_Y, 0.26), garageWallMat);
  garageBackWall.position.set(0, GARAGE_CEIL_Y * 0.5, -5.95);
  garageBackWall.receiveShadow = true;
  garageBackWall.name = 'garage_back_wall';
  garage.add(garageBackWall);
  guard.registerSolid(garageBackWall, 'garage_back_wall', { set: 'garage', margin: 0.05 });

  for (const sx of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.26, GARAGE_CEIL_Y, 5.8), garageWallMat);
    sw.position.set(sx * 3.85, GARAGE_CEIL_Y * 0.5, -3.2);
    sw.receiveShadow = true;
    sw.name = `garage_side_wall_${sx > 0 ? 'R' : 'L'}`;
    garage.add(sw);
    guard.registerSolid(sw, sw.name, { set: 'garage', margin: 0.05 });
  }

  // Front garage bay frame around 3.4m x 2.6m roll-up opening at z = -0.48
  const garagePillarL = new THREE.Mesh(new THREE.BoxGeometry(3.85, GARAGE_CEIL_Y, 0.34), exteriorWallMat);
  garagePillarL.position.set(-3.68, GARAGE_CEIL_Y * 0.5, -0.48);
  garagePillarL.castShadow = true;
  garagePillarL.receiveShadow = true;
  garagePillarL.name = 'garage_front_wall_L';
  garage.add(garagePillarL);
  guard.registerSolid(garagePillarL, 'garage_front_wall_L', { set: 'garage', margin: 0.04 });

  const garagePillarR = new THREE.Mesh(new THREE.BoxGeometry(3.85, GARAGE_CEIL_Y, 0.34), exteriorWallMat);
  garagePillarR.position.set(3.68, GARAGE_CEIL_Y * 0.5, -0.48);
  garagePillarR.castShadow = true;
  garagePillarR.receiveShadow = true;
  garagePillarR.name = 'garage_front_wall_R';
  garage.add(garagePillarR);
  guard.registerSolid(garagePillarR, 'garage_front_wall_R', { set: 'garage', margin: 0.04 });

  const garageHeader = new THREE.Mesh(new THREE.BoxGeometry(3.6, GARAGE_CEIL_Y - 2.65, 0.34), exteriorWallMat);
  garageHeader.position.set(0, 2.65 + (GARAGE_CEIL_Y - 2.65) * 0.5, -0.48);
  garageHeader.castShadow = true;
  garageHeader.receiveShadow = true;
  garageHeader.name = 'garage_header_beam';
  garage.add(garageHeader);

  // Overhang eaves fascia above roll-up door
  const garageOverhang = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.24, 1.35), trimConcreteMat);
  garageOverhang.position.set(0, 3.05, 0.15);
  garageOverhang.castShadow = true;
  garage.add(garageOverhang);

  // Driveway perimeter fence edge (Cut 10 BG driveway gate/fence context)
  const drivewayFence = buildSuburbanFence(guard, {
    set: 'garage',
    textures: texDan,
    x: 0,
    z: 4.95,
    length: 11.2,
    height: 1.04,
    gapRange: [-1.85, 1.85],
  });
  garage.add(drivewayFence);

  // Enclosed ceiling (y >= 4.75, userData.isCeiling = true) + enclosed +Z reverse wall
  const garageCeilMat = makePlywoodListonCeilingMat({ panelHex: '#7d7363', battenHex: '#2f2218', rx: 4, ry: 4 });
  const garageCeiling = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 13.0), garageCeilMat);
  garageCeiling.rotation.x = Math.PI / 2;
  garageCeiling.position.set(0, GARAGE_CEIL_Y, 0.3);
  garageCeiling.userData.isCeiling = true;
  garageCeiling.name = 'garage_plywood_ceiling';
  garage.add(garageCeiling);

  const garagePlusZWall = new THREE.Mesh(new THREE.BoxGeometry(11.6, GARAGE_CEIL_Y, 0.24), garageWallMat);
  garagePlusZWall.position.set(0, GARAGE_CEIL_Y * 0.5, 6.75);
  garagePlusZWall.name = 'garage_plus_z_wall';
  garage.add(garagePlusZWall);

  // Hero Roll-Up Garage Door (co-star for Part 2 callback!)
  const rollUpDoor = buildRollUpGarageDoor({ w: 3.4, h: 2.6, baseHex: '#7c8884', rustHex: '#78381c', openAmount: 0.08, jamTilt: 0.045 });
  rollUpDoor.position.set(0, GARAGE_SLAB_Y, -0.46);
  garage.add(rollUpDoor);

  // Cluttered concrete garage shelving & hanging garden hose (Cut 12 FG framing, clear of Narrator slab)
  const garageShelf = buildGarageShelf({ w: 1.48, h: 1.88, d: 0.48 });
  garageShelf.position.set(1.58, GARAGE_SLAB_Y, -3.20);
  garageShelf.rotation.y = -Math.PI * 0.5;
  garageShelf.add(makeContactAOShadow(0.85, 0.36, 0.65));
  garage.add(garageShelf);
  guard.registerSolid(garageShelf, 'garage_corner_shelf', { set: 'garage', margin: 0.04 });

  const garageShelfFG = buildGarageShelf({ w: 1.25, h: 1.75, d: 0.44 });
  garageShelfFG.position.set(-1.22, GARAGE_SLAB_Y, -3.28);
  garageShelfFG.rotation.y = Math.PI * 0.5;
  garageShelfFG.add(makeContactAOShadow(0.72, 0.32, 0.62));
  garage.add(garageShelfFG);
  guard.registerSolid(garageShelfFG, 'garage_fg_shelf', { set: 'garage', margin: 0.04 });

  const gardenHose = buildGardenHose({ radius: 0.27, coils: 5 });
  gardenHose.position.set(-0.92, 1.48, -3.02);
  gardenHose.rotation.y = 0.72;
  garage.add(gardenHose);

  // Hanging bare yellow garage bulb on a ceiling-anchored swing pivot
  const garageBulbPivot = new THREE.Group();
  garageBulbPivot.position.set(0.0, GARAGE_CEIL_Y, -3.45);
  const garageBulb = buildPracticalBulb([0, -1.55, 0], {
    radius: 0.11,
    color: 0xffc652,
    intensity: 6.4,
    distance: 11.5,
    cordHeight: 1.55,
  });
  garageBulbPivot.add(garageBulb);
  garage.add(garageBulbPivot);

  const garageLightPool = buildLightPoolDecal([0.0, GARAGE_SLAB_Y + 0.014, -3.55], {
    radius: 2.3,
    colorHex: '#ffc966',
    opacity: 0.26,
  });
  garage.add(garageLightPool);

  // Calibrated fill lights so concrete garage interior & driveway avoid crushed blacks
  const garageInteriorKey = new THREE.PointLight(0xffd288, 3.8, 12.0, 1.15);
  garageInteriorKey.position.set(0.0, 2.8, -2.4);
  const garageCornerBounce = new THREE.PointLight(0x88a4cc, 2.2, 10.5, 1.2);
  garageCornerBounce.position.set(-1.8, 2.3, -4.4);
  const garageDrivewayFill = new THREE.PointLight(0x9fb8df, 2.8, 12.5, 1.15);
  garageDrivewayFill.position.set(0.6, 2.6, 2.8);
  const garageMoonSpill = new THREE.PointLight(0x6b8ec4, 0.0, 9.5, 1.25);
  garageMoonSpill.position.set(0.0, 1.4, -0.8);
  garage.add(garageInteriorKey, garageCornerBounce, garageDrivewayFill, garageMoonSpill);

  // Hero Box & Utility Cutter in garage
  const boxGarage = buildReturnToSenderBox({ w: 0.88, h: 0.68, d: 0.72 });
  boxGarage.position.set(0.0, GARAGE_SLAB_Y, -3.85);
  garage.add(boxGarage);
  // Keep contact AO shadow parented directly to set floor so it stays flat even when box tips 90deg in S09a/S09b
  const boxGarageAO = makeContactAOShadow(0.56, 0.44, 0.72);
  boxGarageAO.position.set(0.0, GARAGE_SLAB_Y + 0.012, -3.85);
  garage.add(boxGarageAO);
  guard.registerGroundedProp(boxGarage, 'garage_rts_box', null, {
    set: 'garage',
    floorY: GARAGE_SLAB_Y,
    tolerance: 0.08,
    ignoreDuring: () => !boxGarage.visible || Boolean(boxGarage.userData.attachedToHand),
  });

  const utilityCutter = buildUtilityCutter({ length: 0.26, bladeExtended: 1.0 });
  utilityCutter.position.set(0.2, 1.1, -3.6);
  utilityCutter.visible = false;
  garage.add(utilityCutter);

  const insertHandCutter = buildInsertHand({
    side: 'right',
    pose: 'grip_cutter',
    skinHex: '#e3ab82',
    inkHex: '#241715',
    cuffHex: '#9a5b44',
  });
  insertHandCutter.visible = false;
  garage.add(insertHandCutter);

  // Concrete impact dust puff group (textured makeCanvasPBR puffs initialized at (0,0,0) before Box3)
  const dustMotes = new THREE.Group();
  dustMotes.name = 'concrete_impact_dust_puff';
  const dustPuffMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.clearRect(0, 0, cw, ch);
    const g = ctx.createRadialGradient(cw * 0.5, ch * 0.5, 4, cw * 0.5, ch * 0.5, cw * 0.48);
    g.addColorStop(0, 'rgba(242, 236, 224, 0.94)');
    g.addColorStop(0.45, 'rgba(214, 204, 188, 0.72)');
    g.addColorStop(0.82, 'rgba(176, 166, 152, 0.28)');
    g.addColorStop(1, 'rgba(176, 166, 152, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
  }, { w: 128, h: 128, roughness: 0.96, transparent: true, side: THREE.DoubleSide, clamp: true });
  dustPuffMat.depthWrite = false;

  const dustPuffs = [];
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2 + (i % 2) * 0.16;
    const puff = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), dustPuffMat.clone());
    // Initialize strictly at (0,0,0) before Box3
    puff.position.set(0, 0, 0);
    puff.rotation.z = (i * 0.7) % Math.PI;
    dustMotes.add(puff);
    dustPuffs.push({
      mesh: puff,
      dx: Math.cos(ang) * (0.48 + (i % 3) * 0.20),
      dy: 0.14 + (i % 4) * 0.14,
      dz: Math.sin(ang) * (0.36 + (i % 3) * 0.16),
      baseScale: 0.85 + (i % 3) * 0.28,
    });
  }
  dustMotes.userData.setImpactDust = (u) => {
    const p = Math.max(0, Math.min(1, Number(u) || 0));
    const spread = 0.34 + Math.pow(p, 0.62) * 0.95;
    const alpha = p < 0.10 ? 0.92 : Math.max(0, 0.92 * (1 - Math.max(0, p - 0.15) / 0.68));
    for (const dp of dustPuffs) {
      dp.mesh.position.set(dp.dx * spread, dp.dy * spread, dp.dz * spread);
      const sc = dp.baseScale * (0.65 + spread * 0.82);
      dp.mesh.scale.set(sc, sc, 1);
      dp.mesh.material.opacity = alpha;
    }
  };
  dustMotes.update = (_t, rawU = 0) => {
    dustMotes.userData.setImpactDust(rawU);
  };
  dustMotes.position.set(0, 0, 0);
  dustMotes.visible = false;
  garage.add(dustMotes);

  const garageMotes = buildAmbientMotes(24, 0xffe4b0, { x: 6.5, y: 3.6, z: 6.5 });
  garage.add(garageMotes);

  setup25DSet(garage, { isInterior: true });

  // ==========================================================================
  // SET 3: hallway (Narrator's Living Room / Indoor Hallway — Cut 13)
  // ==========================================================================
  const hallway = new THREE.Group();
  hallway.name = 'hallway';

  const HALL_CEIL_Y = 4.80;
  hallway.add(buildSuburbanInterior(guard, {
    set: 'hallway',
    width: 10.5,
    depth: 12.6,
    height: HALL_CEIL_Y,
    centerZ: 0.5,
    backWallZ: -4.65,
    sideWallX: 4.4,
    plusZWallZ: 6.2,
    wallHex: 0x767c6e,
    wallEmissiveLift: 0.12,
    wallAgedSpeckles: true,
    ceilingPanelHex: '#a49b86',
    ceilingBattenHex: '#352418',
    floorType: 'tile',
    floorHex: 0xb2aa98,
    floorGroutHex: 0x6e6656,
    floorRepeat: [6, 6],
    withWainscot: false,
    withChairRail: false,
    withCrown: false,
    trimHex: 0x352418,
  }));

  // Cracked indoor door leading to the dark garage (left jamb + dark crack + flies dead-center in S13b!)
  const hallwayDoor = buildSwingDoor({
    w: 1.08,
    h: 2.68,
    woodHex: 0x523926,
    withRecess: true,
    swingOut: false,
    hingeSide: 'right',
    recessDepth: 0.58,
    interiorTint: '#040605',
  });
  hallwayDoor.position.set(1.46, 0, -3.96);
  hallwayDoor.userData.setOpenAngle(0.28);
  hallway.add(hallwayDoor);
  guard.registerDoor(hallwayDoor, 'hallway_garage_door', { set: 'hallway' });

  // Shadowy living room side table, chair & framed portrait (non-cloned PH living room layout)
  const hallTable = buildTable({ w: 1.15, h: 0.82, d: 0.56, woodHex: 0x523622, runner: true, apron: true });
  hallTable.position.set(-1.85, 0, -3.55);
  hallTable.add(makeContactAOShadow(0.65, 0.34, 0.62));
  hallway.add(hallTable);
  guard.registerSolid(hallTable, 'hallway_side_table', { set: 'hallway', margin: 0.03 });

  const hallPortrait = buildFramedPortrait({
    w: 0.54,
    h: 0.42,
    titleText: 'TAHANAN',
    subjects: [],
    drawBackdrop: makeYardPhotoBackdrop,
  });
  guard.placeOnTop(hallPortrait, hallTable, { x: -1.85, z: -3.55, set: 'hallway', name: 'hallway_portrait' });
  hallway.add(hallPortrait);

  const hallChair = buildChair({ seatH: 0.50, woodHex: 0x4b311e });
  hallChair.position.set(-2.45, 0, -1.65);
  hallChair.rotation.y = 0.42;
  hallway.add(hallChair);
  guard.registerSolid(hallChair, 'hallway_chair', { set: 'hallway', margin: 0.03 });

  // 3 clearly readable flies hovering right across the cracked-ajar hallwayDoor gap
  const flies = buildBuzzingFlies({ count: 3, spread: 0.22, scale: 1.85 });
  flies.position.set(1.02, 1.60, -3.62);
  hallway.add(flies);

  // Sickly cool-green/yellow night hallway lighting + practical sconce
  const hallwayBulb = buildPracticalBulb([-1.85, 2.75, -3.95], {
    radius: 0.09,
    color: 0xd4df8a,
    intensity: 4.2,
    distance: 10.5,
    cordHeight: 0,
  });
  hallway.add(hallwayBulb);

  const hallwaySicklyLight = new THREE.PointLight(0xbfd478, 3.8, 10.5, 1.18);
  hallwaySicklyLight.position.set(1.10, 2.05, -2.65);
  const hallwayFill = new THREE.PointLight(0x7c968d, 3.4, 11.0, 1.15);
  hallwayFill.position.set(-1.15, 2.15, -1.25);
  hallway.add(hallwaySicklyLight, hallwayFill);

  const hallwayMotes = buildAmbientMotes(22, 0xc9d6a0, { x: 6, y: 3.5, z: 6 });
  hallway.add(hallwayMotes);

  setup25DSet(hallway, { isInterior: true });

  // ==========================================================================
  // Bulb Switch & Swing Controls + Deterministic Shot Update Helper
  // ==========================================================================
  let bulbPointLight = null;
  let bulbMesh = null;
  let bulbHalo = null;
  garageBulb.traverse((obj) => {
    if (obj.isPointLight) bulbPointLight = obj;
    else if (obj.isSprite) bulbHalo = obj;
    else if (obj.isMesh && obj.userData?.isPracticalLight) bulbMesh = obj;
  });

  const lightRig = {
    streetLamp,
    porchBulb: danHouse.userData.bulb,
    strobeRed,
    strobeBlue,
    garageBulb,
    garageBulbPivot,
    garageInteriorKey,
    garageCornerBounce,
    garageDrivewayFill,
    garageMoonSpill,
    hallwayBulb,
    hallwaySicklyLight,
    hallwayFill,
    setBulbOn(on) {
      const active = Boolean(on);
      if (bulbPointLight) bulbPointLight.intensity = active ? 6.4 : 0.0;
      if (bulbHalo) bulbHalo.visible = active;
      if (bulbMesh?.material) bulbMesh.material.emissiveIntensity = active ? 1.85 : 0.04;
      garageLightPool.visible = active;
      garageInteriorKey.intensity = active ? 3.8 : 0.0;
      garageCornerBounce.intensity = active ? 2.2 : 0.15;
      garageMoonSpill.intensity = active ? 0.0 : 2.6;
      garageBulb.userData.bulbOn = active;
    },
    setBulbSwing(rad) {
      garageBulbPivot.rotation.z = rad;
    },
    setPoliceStrobes(redInt = 0, blueInt = 0) {
      strobeRed.intensity = redInt;
      strobeBlue.intensity = blueInt;
    },
    getActiveEmitters({ sh }) {
      if (sh.set === 'street_porch') {
        const ems = [
          { name: 'street_lamp', type: 'point', pos: [4.85, 4.35, 0.35], color: 0xffd088, intensity: 3.4, range: 11.5, on: true },
          { name: 'porch_bulb', type: 'point', pos: [-0.8, 3.28, -3.85], color: 0xffc878, intensity: 2.2, range: 10.5, on: true },
        ];
        if (strobeRed.intensity > 0.05) {
          ems.push({ name: 'police_strobe_red', type: 'point', pos: [-3.6, 2.8, 3.8], color: 0xff2233, intensity: strobeRed.intensity, range: 14, on: true });
        }
        if (strobeBlue.intensity > 0.05) {
          ems.push({ name: 'police_strobe_blue', type: 'point', pos: [3.6, 2.8, 3.8], color: 0x2563ff, intensity: strobeBlue.intensity, range: 14, on: true });
        }
        return ems;
      }
      if (sh.set === 'garage') {
        const bulbOn = garageBulb.userData.bulbOn !== false;
        const ems = [];
        if (bulbOn) {
          ems.push({ name: 'garage_hanging_bulb', type: 'point', pos: [0.0, 3.30, -3.45], color: 0xffc652, intensity: 6.4, range: 11.5, on: true });
        }
        if (garageMoonSpill.intensity > 0.05) {
          ems.push({ name: 'garage_door_moon_spill', type: 'point', pos: [0.0, 1.4, -0.8], color: 0x6b8ec4, intensity: garageMoonSpill.intensity, range: 9.5, on: true });
        }
        if (!sh.darkRoom) {
          ems.push({ name: 'garage_driveway_dusk', type: 'point', pos: [0.6, 2.6, 2.8], color: 0x9fb8df, intensity: 2.8, range: 12.5, on: true });
        }
        return ems;
      }
      if (sh.set === 'hallway') {
        return [
          { name: 'hallway_sickly_door_spill', type: 'point', pos: [1.10, 2.05, -2.65], color: 0xbfd478, intensity: 3.8, range: 10.5, on: true },
          { name: 'hallway_wall_sconce', type: 'point', pos: [-1.85, 2.75, -3.95], color: 0xd4df8a, intensity: 4.2, range: 10.5, on: true },
        ];
      }
      return [];
    },
  };

  // Ambient update hooks per set (run immediately after onFrameBeforeActors so AO & insertHand stay 100% synced)
  streetPorch.userData.updateAmbient = (t, rawU) => {
    clouds.userData.update(t);
    streetLamp.userData.update(t);
    danHouse.userData.bulb?.userData?.update?.(t);
    shrubL.rotation.z = Math.sin(t * 1.1) * 0.025;
    shrubR.rotation.z = Math.sin(t * 1.2 + 0.7) * 0.025;
    streetMotes.update(t, rawU);
    if (!insertHandBills.userData.controlledByScene) {
      insertHandBills.visible = Boolean(utilityBills.visible);
      if (utilityBills.visible) {
        insertHandBills.position.copy(utilityBills.position);
        insertHandBills.rotation.copy(utilityBills.rotation);
      }
    }
    const showPorchAO = boxPorch.visible && !boxPorch.userData.attachedToHand && !boxPorch.userData.interiorMode;
    boxPorchAO.visible = showPorchAO;
    if (showPorchAO) {
      boxPorchAO.position.set(boxPorch.position.x, 0.22 + 0.012, boxPorch.position.z);
      boxPorchAO.rotation.set(-Math.PI / 2, 0, boxPorch.rotation.y);
    }
  };
  garage.userData.updateAmbient = (t, rawU) => {
    if (garageBulb.userData.bulbOn !== false) {
      garageBulb.userData.update(t);
    }
    garageMotes.update(t, rawU);
    if (dustMotes.visible) dustMotes.update(t, rawU);
    if (!insertHandCutter.userData.controlledByScene && insertHandCutter.visible) {
      insertHandCutter.position.copy(utilityCutter.position);
      insertHandCutter.rotation.copy(utilityCutter.rotation);
    }
    const showGarageAO = boxGarage.visible && !boxGarage.userData.attachedToHand && !boxGarage.userData.interiorMode;
    boxGarageAO.visible = showGarageAO;
    if (showGarageAO) {
      const floorY = boxGarage.position.z > -0.45 ? 0.0 : GARAGE_SLAB_Y;
      const tipped = Math.abs(boxGarage.rotation.z) > 0.6;
      boxGarageAO.position.set(boxGarage.position.x, floorY + 0.012, boxGarage.position.z);
      boxGarageAO.rotation.set(-Math.PI / 2, 0, boxGarage.rotation.y);
      boxGarageAO.scale.set(tipped ? 0.92 : 1.0, tipped ? 1.12 : 1.0, 1.0);
    }
  };
  hallway.userData.updateAmbient = (t, rawU) => {
    hallwayBulb.userData.update(t);
    flies.userData.update(t);
    hallwayMotes.update(t, rawU);
  };

  const props = {
    boxPorch,
    boxGarage,
    rollUpDoor,
    gateMailbox,
    utilityBills,
    insertHandBills,
    duffelBag,
    spareKey,
    garageShelf,
    garageShelfFG,
    gardenHose,
    utilityCutter,
    insertHandCutter,
    flies,
    garageBulbPivot,
    garageBulb,
    hallwayDoor,
    streetLamp,
    dustMotes,
    danHouse,
    gate,
  };

  // Expose convenient references on set userData as well
  streetPorch.userData.props = { boxPorch, gateMailbox, utilityBills, insertHandBills, duffelBag, spareKey, danHouse, gate };
  garage.userData.props = { boxGarage, rollUpDoor, garageShelf, garageShelfFG, gardenHose, utilityCutter, insertHandCutter, garageBulbPivot, garageBulb, dustMotes };
  hallway.userData.props = { hallwayDoor, flies, hallTable, hallPortrait, hallChair };

  function updateForShot({ t, sh, rawU, u, lerp }) {
    if (sh.set === 'street_porch') {
      const preset = sh.lightingPreset || 'golden_afternoon';
      skyAfternoon.visible = preset !== 'dusk_amber_indigo' && preset !== 'moonlit_night';
      skyDusk.visible = preset === 'dusk_amber_indigo';
      skyNight.visible = preset === 'moonlit_night';
      if (sh.mailboxOpen !== undefined) {
        gateMailbox.userData.setOpen(Array.isArray(sh.mailboxOpen) ? lerp(sh.mailboxOpen[0], sh.mailboxOpen[1], u) : sh.mailboxOpen);
      } else {
        gateMailbox.userData.setOpen(0);
      }
      boxPorch.userData.setDented(Boolean(sh.boxDented));
      boxPorch.userData.setStained(Boolean(sh.boxStained));
      const flapU = Array.isArray(sh.boxFlapOpen)
        ? lerp(sh.boxFlapOpen[0], sh.boxFlapOpen[1], u)
        : (sh.boxFlapOpen ?? 0);
      boxPorch.userData.setFlapOpen(flapU);
      boxPorch.userData.setInteriorMode(Boolean(sh.boxInteriorMode));
      const tapeU = Array.isArray(sh.boxTapeCut)
        ? lerp(sh.boxTapeCut[0], sh.boxTapeCut[1], rawU)
        : (sh.boxTapeCut ?? 0);
      boxPorch.userData.setTapeCut(tapeU);
      boxPorch.userData.setCarriedGrip(sh.boxCarriedGrip ?? (sh.id === 'S05a' || sh.id === 'S05b'));
      lightRig.setPoliceStrobes(sh.policeStrobeRed ?? 0, sh.policeStrobeBlue ?? 0);
    } else if (sh.set === 'garage') {
      const doorOpen = Array.isArray(sh.doorOpen)
        ? lerp(sh.doorOpen[0], sh.doorOpen[1], u)
        : (sh.doorOpen ?? 0.08);
      const jamTilt = Array.isArray(sh.doorJamTilt)
        ? lerp(sh.doorJamTilt[0], sh.doorJamTilt[1], u)
        : (sh.doorJamTilt ?? 0);
      rollUpDoor.userData.setOpenAmount(doorOpen);
      rollUpDoor.userData.setJamTilt(jamTilt);

      boxGarage.userData.setDented(Boolean(sh.boxDented));
      boxGarage.userData.setStained(Boolean(sh.boxStained));
      const flapU = Array.isArray(sh.boxFlapOpen)
        ? lerp(sh.boxFlapOpen[0], sh.boxFlapOpen[1], u)
        : (sh.boxFlapOpen ?? 0);
      boxGarage.userData.setFlapOpen(flapU);
      boxGarage.userData.setInteriorMode(Boolean(sh.boxInteriorMode));
      const tapeU = Array.isArray(sh.boxTapeCut)
        ? lerp(sh.boxTapeCut[0], sh.boxTapeCut[1], rawU)
        : (sh.boxTapeCut ?? 0);
      boxGarage.userData.setTapeCut(tapeU);
      boxGarage.userData.setCarriedGrip(sh.boxCarriedGrip ?? (sh.id === 'S06' || sh.id === 'S07'));

      const bulbOn = typeof sh.bulbOnAtU === 'number'
        ? rawU < sh.bulbOnAtU
        : (sh.bulbOn !== undefined ? Boolean(sh.bulbOn) : true);
      lightRig.setBulbOn(bulbOn);
      const swingAmp = sh.bulbSwingAmp ?? 0.08;
      lightRig.setBulbSwing(Math.sin(t * 2.1) * swingAmp);

      dustMotes.visible = Boolean(sh.showDustPuff);
      if (dustMotes.visible) {
        dustMotes.userData.setImpactDust(sh.impactDustU ?? rawU);
      }
      insertHandCutter.visible = Boolean(sh.useInsertCutterHand);
    } else if (sh.set === 'hallway') {
      const targetAngle = sh.hallwayDoorAngle === 0 ? 0 : Math.max(0.42, sh.hallwayDoorAngle ?? 0.42);
      hallwayDoor.userData.setOpenAngle(targetAngle);
    }
  }

  return {
    sets: {
      street_porch: streetPorch,
      garage,
      hallway,
    },
    props,
    lightRig,
    updateForShot,
  };
}
