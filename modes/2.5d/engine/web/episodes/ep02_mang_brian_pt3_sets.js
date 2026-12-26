/**
 * Earl Studio (2.5D Mode) — EP02 Part 3 "Maling Anak" E3 Sets (Engine v4)
 *
 * ZERO trapped local builders (`validate_library.py --audit-episode` clean!):
 * Strictly composes from:
 *   - Theme Pack: `ph_suburban_home` (loadThemePack)
 *   - Cross-Theme Props Kit: `props_25d_kit.js` (incl. newly promoted `buildBed` & `buildStairs`!)
 *   - Environment Helpers: `env_25d_helpers.js`
 *   - Real Spatial Guard: `spatial_guard_25d.js`
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { RoundedBoxGeometry } from '../../../../../engine/web/vendor/RoundedBoxGeometry.js';
import {
  makeAcousticCeilingMat,
  makePlasterMat,
  makeTileFloorMat,
  makeWainscotMat,
  makeWoodMat,
} from '../../../../../engine/web/core/pbr_textures.js';
import { buildAmbientMotes } from '../../../../../engine/web/core/story_fx.js';
import {
  buildPracticalBulb,
  buildSkyBackdrop,
  buildWindowLightShaft,
  makeCanvasPBR,
  makeConcreteMat,
  makeCurtainMat,
  setup25DSet,
} from '../core/env_25d_helpers.js';
import {
  buildBed,
  buildChair,
  buildDetailedWindow,
  buildFramedPortrait,
  buildReadableProp,
  buildShrub,
  buildStairs,
  buildSwingDoor,
  buildTable,
  buildWroughtIronGate,
  makeYardPhotoBackdrop,
} from '../core/props_25d_kit.js';
import { loadThemePack } from '../../../themes/_schema/theme_loader.js';
import { MANG_BRIAN_CAST } from './ep02_mang_brian_cast.js';

const FAMILY_SUBJECTS = [
  { opts: MANG_BRIAN_CAST.dad, state: { expr: 'happy', pose: 'idle', t: 0.25 }, cx: 0.50, cy: 0.52, scale: 0.44 },
  { opts: MANG_BRIAN_CAST.boy, state: { expr: 'happy', pose: 'idle', t: 0.35 }, cx: 0.21, cy: 0.64, scale: 0.36 },
  { opts: MANG_BRIAN_CAST.girl, state: { expr: 'happy', pose: 'idle', t: 0.40 }, cx: 0.79, cy: 0.63, scale: 0.36 },
];

// ============================================================================
// SET 1: front_gate_letter (S01, S05b, S06–S08) — Dad reading trembling letter
// ============================================================================
export function buildFrontGateLetterSet(guard) {
  const g = new THREE.Group();
  g.name = 'front_gate_letter';
  const theme = loadThemePack('ph_suburban_home', { wallHex: '#8d968e' });
  const sky = buildSkyBackdrop('moonlit_night');
  g.add(sky);

  g.add(theme.architecture.buildSuburbanYard({ set: 'front_gate_letter' }));
  const house = theme.architecture.buildSuburbanHouse(guard, {
    set: 'front_gate_letter',
    textures: theme.textures,
    houseNumber: '24',
    porchHeight: 0.22,
  });
  house.position.set(0, 0, -1.6);
  g.add(house);

  const gate = buildWroughtIronGate({ span: 2.64, pillarH: 1.42, railTopY: 1.12 });
  gate.position.set(0, 0, -0.35);
  g.add(gate);
  guard.registerSolid(gate.userData.pillarL, 'gate_L', { set: 'front_gate_letter', margin: 0.03 });
  guard.registerSolid(gate.userData.pillarR, 'gate_R', { set: 'front_gate_letter', margin: 0.03 });

  const lamp = theme.props.buildStreetLamp({ height: 4.4, bulbIntensity: 3.6 });
  lamp.position.set(-2.95, 0, 0.2);
  g.add(lamp);

  const heldLetter = buildReadableProp({
    kind: 'letter',
    title: "PARA SA'YO",
    body: 'Hindi masaya...',
    accentHex: '#7f1d1d',
  });
  heldLetter.name = 'held_crinkled_letter';
  heldLetter.position.set(0.35, 1.65, -1.10);
  g.add(heldLetter);

  const motes = buildAmbientMotes(26, 0xd4e2f7, { x: 8, y: 4.5, z: 6 });
  g.add(motes);

  setup25DSet(g, { isInterior: false });
  g.userData.heldLetter = heldLetter;
  g.userData.updateAmbient = (t, rawU) => {
    sky.position.x = Math.sin(t * 0.05) * 0.22;
    lamp.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 2: sunny_yard_flashback (S02–S05a) — Boy playing vs sad girl at window!
// ============================================================================
export function buildSunnyYardFlashbackSet(guard) {
  const g = new THREE.Group();
  g.name = 'sunny_yard_flashback';
  const theme = loadThemePack('ph_suburban_home', { wallHex: '#d9ceb8' });
  const sky = buildSkyBackdrop('golden_afternoon');
  g.add(sky);

  g.add(theme.architecture.buildSuburbanYard({ set: 'sunny_yard_flashback' }));
  const house = theme.architecture.buildSuburbanHouse(guard, {
    set: 'sunny_yard_flashback',
    textures: theme.textures,
    houseNumber: '24',
    porchHeight: 0.22,
  });
  house.position.set(0, 0, -2.0);
  g.add(house);

  // Subtle upper window frame framing the quiet daughter watching from inside!
  const girlWin = buildDetailedWindow({ w: 1.72, h: 1.48, curtainBase: '#f4efe4', curtainStripe: '#c48f9c', glassAlpha: 0.22 });
  girlWin.position.set(1.25, 2.62, -2.02);
  g.add(girlWin);

  const bushL = buildShrub({ scale: 1.05, flowerHex: '#f59e0b' });
  bushL.position.set(-2.55, 0, -1.65);
  g.add(bushL);
  const bushR = buildShrub({ scale: 0.95, flowerHex: '#e04f80' });
  bushR.position.set(2.45, 0, -1.75);
  g.add(bushR);

  const plant = theme.props.buildPottedPlant({ height: 0.78 });
  plant.position.set(-1.95, 0, -2.85);
  g.add(plant);
  guard.snapPropToSupport(plant, 'sunny_yard_flashback');

  const motes = buildAmbientMotes(28, 0xfff3c4, { x: 8, y: 4.5, z: 6 });
  g.add(motes);

  setup25DSet(g, { isInterior: false });
  g.userData.updateAmbient = (t, rawU) => {
    sky.position.x = Math.sin(t * 0.06) * 0.25;
    girlWin.userData.curtains[0].rotation.z = Math.sin(t * 1.1) * 0.025;
    girlWin.userData.curtains[1].rotation.z = Math.sin(t * 1.2 + 0.8) * 0.025;
    bushL.rotation.z = Math.sin(t * 1.3) * 0.02;
    bushR.rotation.z = Math.sin(t * 1.15 + 1.0) * 0.02;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 3: hallway_stairs (S09–S10b) — Enclosed interior + newly promoted buildStairs!
// ============================================================================
export function buildHallwayStairsSet(guard) {
  const g = new THREE.Group();
  g.name = 'hallway_stairs';

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), makeAcousticCeilingMat(4, 4));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.2, 0); ceil.userData.isCeiling = true; ceil.name = 'hall_ceiling'; g.add(ceil);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), makeTileFloorMat(0xc0b7a8, 0x857c70, 5, 5));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);

  const wallMat = makePlasterMat(0xb2a490, 2, 2);
  const wainMat = makeWainscotMat(0x4e3523, 3, 1);
  const backW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.22), wallMat);
  backW.position.set(0, 2.6, -4.6); backW.receiveShadow = true; g.add(backW);
  const backBase = new THREE.Mesh(new THREE.BoxGeometry(10, 1.05, 0.26), wainMat);
  backBase.position.set(0, 0.525, -4.55); g.add(backBase);
  guard.registerSolid(backW, 'hall_back_wall', { set: 'hallway_stairs', margin: 0.05 });

  for (const sx of [-4.6, 4.6]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 10), wallMat);
    sw.position.set(sx, 2.6, 0); sw.receiveShadow = true; g.add(sw);
    guard.registerSolid(sw, `hall_side_${sx > 0 ? 'R' : 'L'}`, { set: 'hallway_stairs', margin: 0.05 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.22), wallMat);
  revW.position.set(0, 2.6, 4.8); revW.name = 'hall_plus_z_wall'; g.add(revW);

  // Newly promoted reusable wooden staircase!
  const stairs = buildStairs({ steps: 8, width: 1.72, stepH: 0.24, stepD: 0.34, woodHex: 0x5c3c24, railSide: 'left' });
  stairs.position.set(0.0, 0, -1.65);
  g.add(stairs);
  guard.registerWalkableSurface(stairs, 'stairs_run', { set: 'hallway_stairs', topY: 0.02 });

  const hallPortrait = buildFramedPortrait({
    w: 0.82, h: 0.62, titleText: 'Pamilya',
    subjects: FAMILY_SUBJECTS,
    drawBackdrop: makeYardPhotoBackdrop,
  });
  hallPortrait.position.set(-1.35, 2.75, -4.40);
  g.add(hallPortrait);

  const bulb = buildPracticalBulb([0, 4.25, -0.8], { radius: 0.11, color: 0xffc87d, intensity: 4.1, distance: 10.5, cordHeight: 0.95 });
  g.add(bulb);
  const motes = buildAmbientMotes(24, 0xffe4b8, { x: 6, y: 4.0, z: 5 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.updateAmbient = (t, rawU) => {
    bulb.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 4: daughter_bedroom (S11–S15, S19–S20b) — Empty unmade bed + moonlight!
// ============================================================================
export function buildDaughterBedroomSet(guard) {
  const g = new THREE.Group();
  g.name = 'daughter_bedroom';

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), makeAcousticCeilingMat(4, 4));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.2, 0); ceil.userData.isCeiling = true; ceil.name = 'bed_ceiling'; g.add(ceil);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), makeWoodMat(0x523b2a, 4, 4));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);

  const wallMat = makePlasterMat(0xa89ea6, 2, 2);
  const wainMat = makeWainscotMat(0x564452, 3, 1);
  const backZ = -2.55;
  const wBot = new THREE.Mesh(new THREE.BoxGeometry(10, 1.15, 0.22), wainMat); wBot.position.set(0, 0.575, backZ); g.add(wBot);
  const wTop = new THREE.Mesh(new THREE.BoxGeometry(10, 1.55, 0.22), wallMat); wTop.position.set(0, 4.42, backZ); g.add(wTop);
  const wLeft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.50, 0.22), wallMat); wLeft.position.set(-3.3, 2.40, backZ); g.add(wLeft);
  const wRight = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.50, 0.22), wallMat); wRight.position.set(3.3, 2.40, backZ); g.add(wRight);
  guard.registerSolid(wBot, 'bed_back_wall', { set: 'daughter_bedroom', margin: 0.04 });

  for (const sx of [-4.6, 4.6]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 10), wallMat);
    sw.position.set(sx, 2.6, 0); sw.receiveShadow = true; g.add(sw);
    guard.registerSolid(sw, `bed_side_${sx > 0 ? 'R' : 'L'}`, { set: 'daughter_bedroom', margin: 0.04 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.22), wallMat);
  revW.position.set(0, 2.6, 4.8); revW.name = 'bed_plus_z_wall'; g.add(revW);

  // Open window revealing cool blue moonlit night sky + light shaft!
  const extSky = buildSkyBackdrop('moonlit_night', { width: 12, height: 7, pos: [0, 3.2, -6.5] });
  g.add(extSky);
  const wood = makeWoodMat(0x4b3526, 1.5, 1.5);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.12, 0.34), wood); sill.position.set(0, 1.15, backZ + 0.06); g.add(sill);
  const mull = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.50, 0.10), wood); mull.position.set(0, 2.40, backZ + 0.03); g.add(mull);
  const cMat = makeCurtainMat('#d6d9e6', '#8f9bb8', true);
  const cL = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 2.42), cMat); cL.position.set(-1.38, 2.40, backZ + 0.16); g.add(cL);
  const cR = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 2.42), cMat); cR.position.set(1.38, 2.40, backZ + 0.16); g.add(cR);

  const shaft = buildWindowLightShaft(1.65, 3.2, '#b9d4ff', 0.18);
  shaft.position.set(0, 1.95, backZ + 1.25);
  shaft.rotation.x = 0.65;
  g.add(shaft);

  // Newly promoted reusable EMPTY UNMADE BED!
  const bed = buildBed({ w: 1.52, l: 2.02, h: 0.54, frameHex: 0x5c3c24, blanketHex: '#9d6b80', pillowHex: '#f1ece2', unmade: true });
  bed.position.set(0.88, 0, -1.25);
  g.add(bed);
  guard.registerSolid(bed, 'daughter_empty_bed', { set: 'daughter_bedroom', margin: 0.04 });

  // Nightstand table + REAL locked family portrait
  const nightstand = buildTable({ w: 0.64, h: 0.68, d: 0.52, woodHex: 0x4b3322, runner: false, apron: true });
  nightstand.position.set(-0.42, 0, -1.85);
  g.add(nightstand);
  guard.registerSolid(nightstand, 'nightstand', { set: 'daughter_bedroom', margin: 0.03 });

  const deskPhoto = buildFramedPortrait({
    w: 0.44, h: 0.34, titleText: 'Pamilya',
    subjects: FAMILY_SUBJECTS,
    drawBackdrop: makeYardPhotoBackdrop,
  });
  deskPhoto.position.set(-0.42, 0, -1.82);
  guard.placeOnTop(deskPhoto, nightstand);
  g.add(deskPhoto);

  // Wooden chair pushed askew
  const chair = buildChair({ seatH: 0.50, woodHex: 0x4a3120 });
  chair.position.set(-1.72, 0, -1.68);
  chair.rotation.y = 0.45;
  g.add(chair);
  guard.registerSolid(chair, 'bedroom_chair', { set: 'daughter_bedroom', margin: 0.04 });

  // Recessed swing bedroom door (opens in S11!)
  const door = buildSwingDoor({ w: 1.32, h: 2.68, woodHex: 0x6b452e, knobHex: 0xd4af37, withRecess: true, swingOut: true });
  door.position.set(-2.35, 0, -2.42);
  g.add(door);
  guard.registerDoor(door, 'bedroom_door', { set: 'daughter_bedroom' });

  const bulb = buildPracticalBulb([0, 4.35, -0.35], { radius: 0.10, color: 0xaec8f5, intensity: 3.2, distance: 10.0, cordHeight: 0.85 });
  g.add(bulb);
  const motes = buildAmbientMotes(26, 0xcadfff, { x: 6, y: 4.0, z: 5 });
  g.add(motes);

  const heldLetter = buildReadableProp({
    kind: 'letter',
    title: "PARA SA'YO",
    body: 'Ako na ang bahala...',
    accentHex: '#7f1d1d',
  });
  heldLetter.position.set(-0.4, 1.45, -0.6);
  heldLetter.visible = false;
  g.add(heldLetter);

  setup25DSet(g, { isInterior: true });
  g.userData.door = door;
  g.userData.heldLetter = heldLetter;
  g.userData.updateAmbient = (t, rawU) => {
    cL.rotation.z = Math.sin(t * 1.15) * 0.032;
    cR.rotation.z = Math.sin(t * 1.25 + 0.7) * 0.032;
    bulb.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 5: letter_closeup_finale (S16–S18) — Crinkled final quote from Mang Brian!
// ============================================================================
export function buildLetterCloseupSet(guard) {
  const g = new THREE.Group();
  g.name = 'letter_closeup_finale';

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), makeAcousticCeilingMat(4, 4));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.2, 0); ceil.userData.isCeiling = true; g.add(ceil);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), makeConcreteMat('#2b2c32', [4, 4]));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const backW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.22), makePlasterMat(0x2d323e, 2, 2));
  backW.position.set(0, 2.6, -3.5); g.add(backW);
  const revW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.22), makePlasterMat(0x2d323e, 2, 2));
  revW.position.set(0, 2.6, 4.8); g.add(revW);

  const table = buildTable({ w: 2.2, h: 0.88, d: 1.4, woodHex: 0x4b311e, runner: true, apron: true });
  table.position.set(0, 0, -0.8);
  g.add(table);
  guard.registerSolid(table, 'letter_table', { set: 'letter_closeup_finale', margin: 0.04 });

  // Large crinkled readable hero letter displaying the exact final quote!
  const sheetMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#efe7d4'; ctx.fillRect(0, 0, w, h);
    // Subtle crinkle fold creases
    ctx.strokeStyle = 'rgba(110,92,68,0.22)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, h * 0.34); ctx.lineTo(w, h * 0.32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, h * 0.66); ctx.lineTo(w, h * 0.68); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.48, 0); ctx.lineTo(w * 0.52, h); ctx.stroke();
    ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.fillStyle = '#7f1d1d'; ctx.font = 'bold 42px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('MULA KAY BRIAN', w * 0.5, 118);
    ctx.fillStyle = 'rgba(40,30,22,0.26)';
    for (let y = 175; y < 310; y += 36) ctx.fillRect(72, y, w - 144, 8);
    ctx.fillStyle = '#1b1410'; ctx.font = 'italic bold 44px Georgia, serif';
    ctx.fillText('"Huwag mo na siyang', w * 0.5, 412);
    ctx.fillText('alalahanin.', w * 0.5, 468);
    ctx.fillStyle = '#7f1d1d'; ctx.font = 'italic bold 46px Georgia, serif';
    ctx.fillText('Ako na ang bahala', w * 0.5, 558);
    ctx.fillText('sa kanya."', w * 0.5, 616);
  }, { w: 640, h: 760, roughness: 0.90, bumpScale: 0.020 });
  const sheet = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.024, 1.32, 1, 0.008), sheetMat);
  sheet.name = 'final_letter_sheet';
  sheet.position.set(0, 0, -0.78);
  sheet.rotation.y = -0.06;
  guard.placeOnTop(sheet, table);
  g.add(sheet);

  const bulb = buildPracticalBulb([0.15, 2.85, -0.55], { radius: 0.10, color: 0xffd18a, intensity: 4.5, distance: 8.5, cordHeight: 2.35 });
  g.add(bulb);
  const motes = buildAmbientMotes(22, 0xffe0aa, { x: 4, y: 3.0, z: 3 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.updateAmbient = (t, rawU) => {
    bulb.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}
