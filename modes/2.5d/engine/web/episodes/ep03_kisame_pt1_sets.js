/**
 * Earl Studio (2.5D Mode) — EP03 Part 1 "Ang Mantsa sa Kisame" E3 Interior Sets (Engine v4.1)
 *
 * ZERO trapped local builders (`validate_library.py --audit-episode` clean!):
 * Strictly composes from:
 *   - Cross-Theme Props Kit: `props_25d_kit.js` (incl. newly promoted `buildStepLadder`,
 *     `buildFlashlight`, `buildPaperStack`, `buildCeilingHatch`, `buildJalousieWindow`, `buildSketchSheet`!)
 *   - Environment Helpers: `env_25d_helpers.js`
 *   - Core PBR Textures & FX: `pbr_textures.js`, `story_fx.js`
 *   - Real Spatial Guard: `spatial_guard_25d.js`
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import {
  makeAcousticCeilingMat,
  makePlasterMat,
  makeTileFloorMat,
  makeWainscotMat,
  makeWoodMat,
} from '../../../../../engine/web/core/pbr_textures.js';
import { buildAmbientMotes } from '../../../../../engine/web/core/story_fx.js';
import {
  buildLightPoolDecal,
  buildPracticalBulb,
  buildWindowLightShaft,
  makeCanvasPBR,
  setup25DSet,
} from '../core/env_25d_helpers.js';
import {
  buildBed,
  buildCeilingHatch,
  buildChair,
  buildFlashlight,
  buildFramedPortrait,
  buildJalousieWindow,
  buildMovingBox,
  buildPaperStack,
  buildSketchSheet,
  buildStairwellModule,
  buildStepLadder,
  buildTable,
  makeYardPhotoBackdrop,
} from '../core/props_25d_kit.js';
import { drawLocked25DPortrait } from '../core/cutout_people_locked.js';
import { KISAME_CAST } from './ep03_kisame_cast.js';

const FAMILY_PHOTO_SUBJECTS = [
  { opts: KISAME_CAST.tatay, state: { expr: 'happy', pose: 'idle', t: 0.25 }, cx: 0.50, cy: 0.50, scale: 0.44 },
  { opts: KISAME_CAST.kid_narrator, state: { expr: 'happy', pose: 'idle', t: 0.35 }, cx: 0.22, cy: 0.65, scale: 0.36 },
  { opts: KISAME_CAST.kid_bea, state: { expr: 'happy', pose: 'idle', t: 0.40 }, cx: 0.78, cy: 0.64, scale: 0.36 },
];

const SLEEPING_KIDS_SUBJECTS = [
  { opts: KISAME_CAST.kid_narrator, state: { expr: 'neutral', pose: 'idle', blink: 0.98, t: 0.20 }, cx: 0.33, cy: 0.37, scale: 0.44 },
  { opts: KISAME_CAST.kid_bea, state: { expr: 'neutral', pose: 'idle', blink: 0.98, t: 0.25 }, cx: 0.68, cy: 0.38, scale: 0.44 },
];

const TATAY_SLEEPING_SUBJECTS = [
  { opts: KISAME_CAST.tatay, state: { expr: 'neutral', pose: 'idle', blink: 0.98, t: 0.15 }, cx: 0.50, cy: 0.44, scale: 0.86 },
];

const TATAY_MID_SKETCH_SUBJECTS = [
  { opts: KISAME_CAST.tatay, state: { expr: 'neutral', pose: 'idle', blink: 0.98, t: 0.20 }, cx: 0.50, cy: 0.46, scale: 0.64 },
];

// ============================================================================
// SET 1: ancestral_living_room (S01–S02) — Packing dim PH ancestral sala
// ============================================================================
export function buildAncestralLivingRoomSet(guard) {
  const g = new THREE.Group();
  g.name = 'ancestral_living_room';

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 11), makeAcousticCeilingMat(4, 4));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.2, 0.5); ceil.userData.isCeiling = true; ceil.name = 'sala_ceiling'; g.add(ceil);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 11), makeTileFloorMat(0xbba98e, 0x7c6a56, 6, 6));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 0.5; floor.receiveShadow = true; floor.name = 'sala_floor'; g.add(floor);

  const wallMat = makePlasterMat(0xc5b49b, 2, 2);
  const wainMat = makeWainscotMat(0x523522, 4, 1);
  const trimWood = makeWoodMat(0x432a19, 2, 1);

  const backW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.24), wallMat);
  backW.position.set(0, 2.6, -4.5); backW.receiveShadow = true; g.add(backW);
  const backWain = new THREE.Mesh(new THREE.BoxGeometry(10, 1.15, 0.28), wainMat);
  backWain.position.set(0, 0.575, -4.44); g.add(backWain);
  const chairRail = new THREE.Mesh(new THREE.BoxGeometry(10, 0.09, 0.10), trimWood);
  chairRail.position.set(0, 1.17, -4.34); g.add(chairRail);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(10, 0.14, 0.14), trimWood);
  crown.position.set(0, 5.08, -4.34); g.add(crown);
  guard.registerSolid(backW, 'sala_back_wall', { set: 'ancestral_living_room', margin: 0.05 });

  for (const sx of [-4.6, 4.6]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 11), wallMat);
    sw.position.set(sx, 2.6, 0.5); sw.receiveShadow = true; g.add(sw);
    guard.registerSolid(sw, `sala_side_${sx > 0 ? 'R' : 'L'}`, { set: 'ancestral_living_room', margin: 0.05 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.24), wallMat);
  revW.position.set(0, 2.6, 6.2); revW.name = 'sala_plus_z_wall'; g.add(revW);

  // Overcast PH Jalousie window on left back wall + dusty daylight shaft
  const jalWin = buildJalousieWindow({ w: 1.56, h: 1.44, slats: 10, skyHex: '#9cb0c4', skyDarkHex: '#63768a' });
  jalWin.position.set(-1.95, 2.55, -4.34);
  g.add(jalWin);
  const shaft = buildWindowLightShaft(1.85, 5.4, '#cfe0f2', 0.14);
  shaft.position.set(-1.55, 2.35, -3.5);
  shaft.rotation.y = 0.28;
  g.add(shaft);

  // Real Framed Family Portrait of Tatay & the kids on center-right wall
  const portrait = buildFramedPortrait({
    w: 0.92, h: 0.70, titleText: 'Tatay · Pamilya',
    subjects: FAMILY_PHOTO_SUBJECTS,
    drawBackdrop: makeYardPhotoBackdrop,
  });
  portrait.position.set(0.35, 2.78, -4.32);
  g.add(portrait);

  // Side wooden console table & chair on far right
  const table = buildTable({ w: 1.32, h: 0.86, d: 0.72, woodHex: 0x5c3a22, runner: true });
  table.position.set(2.35, 0, -3.45);
  g.add(table);
  guard.registerSolid(table, 'sala_console_table', { set: 'ancestral_living_room', margin: 0.04 });

  const chair = buildChair({ seatH: 0.50, woodHex: 0x52341e });
  chair.position.set(2.45, 0, -2.35);
  chair.rotation.y = -0.35;
  g.add(chair);
  guard.registerSolid(chair, 'sala_wooden_chair', { set: 'ancestral_living_room', margin: 0.04 });

  // Stacked cardboard moving boxes (back-left & foreground-right depth layer!)
  const boxBL1 = buildMovingBox({ w: 0.72, h: 0.56, d: 0.56, labelTop: 'TATAY' });
  boxBL1.position.set(-2.05, 0, -3.10);
  g.add(boxBL1);
  guard.registerSolid(boxBL1, 'sala_box_BL1', { set: 'ancestral_living_room', margin: 0.03 });

  const boxBL2 = buildMovingBox({ w: 0.62, h: 0.46, d: 0.48, labelTop: 'FRAGILE' });
  guard.placeOnTop(boxBL2, boxBL1);
  boxBL2.position.x = -2.02;
  boxBL2.position.z = -3.08;
  boxBL2.rotation.y = 0.14;
  g.add(boxBL2);

  const boxFG1 = buildMovingBox({ w: 0.74, h: 0.56, d: 0.56, labelTop: 'SALA' });
  boxFG1.position.set(1.22, 0, 0.62);
  boxFG1.rotation.y = -0.22;
  g.add(boxFG1);
  guard.registerSolid(boxFG1, 'sala_box_FG1', { set: 'ancestral_living_room', margin: 0.03 });

  const boxFG2 = buildMovingBox({ w: 0.62, h: 0.46, d: 0.46, labelTop: 'LIBRO' });
  guard.placeOnTop(boxFG2, boxFG1);
  boxFG2.position.x = 1.24;
  boxFG2.position.z = 0.60;
  boxFG2.rotation.y = 0.18;
  g.add(boxFG2);

  // Handheld moving box for Narrator during S02 carry walk
  const heldBox = buildMovingBox({ w: 0.48, h: 0.36, d: 0.38, labelTop: 'KAHON' });
  heldBox.name = 'narrator_held_box';
  heldBox.visible = false;
  g.add(heldBox);

  // Warm ancestral tungsten pendant & subtle wall fill sconces
  const bulb = buildPracticalBulb([0, 4.18, -1.2], { radius: 0.11, color: 0xffce84, intensity: 4.8, distance: 12.0, cordHeight: 1.02 });
  g.add(bulb);
  const sconceR = buildPracticalBulb([1.95, 3.25, -4.20], { radius: 0.075, color: 0xffd290, intensity: 3.4, distance: 9.0, cordHeight: 0 });
  g.add(sconceR);

  const motes = buildAmbientMotes(28, 0xffe6bd, { x: 7, y: 4.2, z: 6 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.heldBox = heldBox;
  g.userData.updateAmbient = (t, rawU) => {
    bulb.userData.update(t);
    sconceR.userData.update(t);
    shaft.rotation.z = Math.sin(t * 0.45) * 0.018;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 2: upstairs_hallway (S03–S07) — Packing photo, ceiling water stain, ladder & hatch!
// ============================================================================
export function buildUpstairsHallwaySet(guard) {
  const g = new THREE.Group();
  g.name = 'upstairs_hallway';

  // Textured white-cream plaster ceiling at y=4.85 (lowered slightly so stain & hatch frame dramatically!)
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 11), makeAcousticCeilingMat(4, 4));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.85, 0.5); ceil.userData.isCeiling = true; ceil.name = 'hall_up_ceiling'; g.add(ceil);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 11), makeWoodMat(0x634129, 5, 5));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 0.5; floor.receiveShadow = true; floor.name = 'hall_up_floor'; g.add(floor);

  const wallMat = makePlasterMat(0xcabca6, 2, 2);
  const wainMat = makeWainscotMat(0x5a3b26, 4, 1);
  const trimWood = makeWoodMat(0x472d1b, 2, 1);

  const backW = new THREE.Mesh(new THREE.BoxGeometry(10, 4.85, 0.24), wallMat);
  backW.position.set(0, 2.425, -4.6); backW.receiveShadow = true; g.add(backW);
  const backWain = new THREE.Mesh(new THREE.BoxGeometry(10, 1.05, 0.28), wainMat);
  backWain.position.set(0, 0.525, -4.54); g.add(backWain);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(10, 0.08, 0.10), trimWood);
  rail.position.set(0, 1.07, -4.44); g.add(rail);
  guard.registerSolid(backW, 'uphall_back_wall', { set: 'upstairs_hallway', margin: 0.05 });

  for (const sx of [-4.5, 4.5]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.85, 11), wallMat);
    sw.position.set(sx, 2.425, 0.5); sw.receiveShadow = true; g.add(sw);
    guard.registerSolid(sw, `uphall_side_${sx > 0 ? 'R' : 'L'}`, { set: 'upstairs_hallway', margin: 0.05 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(10, 4.85, 0.24), wallMat);
  revW.position.set(0, 2.425, 6.2); revW.name = 'uphall_plus_z_wall'; g.add(revW);

  // Foreground wooden doorframe posts on outer edges (z=+1.6, well clear of center actors)
  for (const sx of [-1.92, 1.92]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.85, 0.26), trimWood);
    jamb.position.set(sx, 2.425, 1.65);
    jamb.castShadow = true; jamb.receiveShadow = true;
    g.add(jamb);
  }

  // Overcast PH Jalousie window at back-left + daylight shaft
  const jalWin = buildJalousieWindow({ w: 1.56, h: 1.44, slats: 10, skyHex: '#9ab0c4', skyDarkHex: '#617488' });
  jalWin.position.set(-1.55, 2.38, -4.44);
  g.add(jalWin);
  const shaft = buildWindowLightShaft(1.80, 5.0, '#d4e2f0', 0.14);
  shaft.position.set(-1.15, 2.18, -3.55);
  shaft.rotation.y = 0.22;
  g.add(shaft);

  // HERO: Recessed Ceiling Access Hatch with huge spreading brown water stain!
  const hatch = buildCeilingHatch({ w: 1.32, d: 1.28, stainIntensity: 1.0, openAngle: 0 });
  hatch.position.set(0.0, 4.83, -1.75);
  g.add(hatch);

  // HERO: Wooden A-frame Step Ladder placed right beneath the stained ceiling hatch (visible S06–S07!)
  const ladder = buildStepLadder({ height: 1.92, width: 0.68, rungs: 5, woodHex: 0x7a5130 });
  ladder.position.set(0.0, 0, -2.18);
  ladder.name = 'attic_step_ladder';
  g.add(ladder);
  guard.registerSolid(ladder, 'uphall_step_ladder', {
    set: 'upstairs_hallway',
    margin: 0.04,
    ignoreActors: ['narrator'], // Narrator climbs directly onto ladder treads in S07!
  });

  // Moving boxes along back-left & back-right (well behind actors at z = -1.10..-1.40)
  const boxL = buildMovingBox({ w: 0.72, h: 0.56, d: 0.54, labelTop: 'ITAAS' });
  boxL.position.set(-1.85, 0, -3.35);
  g.add(boxL);
  guard.registerSolid(boxL, 'uphall_box_L', { set: 'upstairs_hallway', margin: 0.03 });

  const boxR = buildMovingBox({ w: 0.74, h: 0.56, d: 0.56, labelTop: 'ALAALA' });
  boxR.position.set(1.68, 0, -3.28);
  boxR.rotation.y = -0.18;
  g.add(boxR);
  guard.registerSolid(boxR, 'uphall_box_R', { set: 'upstairs_hallway', margin: 0.03 });

  const boxR2 = buildMovingBox({ w: 0.60, h: 0.44, d: 0.44, labelTop: 'FRAGILE' });
  guard.placeOnTop(boxR2, boxR);
  boxR2.position.x = 1.66;
  boxR2.position.z = -3.26;
  g.add(boxR2);

  // Handheld Framed Family Photo (Tatay + kids) for S03 packing beat!
  const heldPhoto = buildFramedPortrait({
    w: 0.56, h: 0.44, titleText: 'Pamilya',
    subjects: FAMILY_PHOTO_SUBJECTS,
    drawBackdrop: makeYardPhotoBackdrop,
  });
  heldPhoto.name = 'narrator_held_family_photo';
  heldPhoto.visible = false;
  g.add(heldPhoto);

  // Warm hallway sconces + upward fill to make the ceiling stain unmistakably clear!
  const sconceL = buildPracticalBulb([-2.05, 3.20, -4.25], { radius: 0.08, color: 0xffd28e, intensity: 4.0, distance: 10.5, cordHeight: 0 });
  g.add(sconceL);
  const sconceR = buildPracticalBulb([2.05, 3.20, -4.25], { radius: 0.08, color: 0xffd28e, intensity: 4.4, distance: 10.5, cordHeight: 0 });
  g.add(sconceR);
  const ceilFill = new THREE.PointLight(0xffe0b2, 3.4, 9.0, 1.4);
  ceilFill.position.set(0.0, 3.35, -0.45);
  g.add(ceilFill);

  const motes = buildAmbientMotes(26, 0xffe8c4, { x: 7, y: 4.3, z: 6 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.hatch = hatch;
  g.userData.ladder = ladder;
  g.userData.heldPhoto = heldPhoto;
  g.userData.updateAmbient = (t, rawU) => {
    sconceL.userData.update(t);
    sconceR.userData.update(t);
    shaft.rotation.z = Math.sin(t * 0.52) * 0.016;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 3: hidden_attic_room (S08–S13) — Dark hidden room above ceiling, trusses, flashlight & paper stack
// ============================================================================
export function buildHiddenAtticRoomSet(guard) {
  const g = new THREE.Group();
  g.name = 'hidden_attic_room';

  const roughTimber = makeWoodMat(0x5a412d, 3, 2);
  const darkTimber = makeWoodMat(0x46301f, 2, 2);
  const dustyPlanks = makeWoodMat(0x5e4530, 6, 6);
  const atticWallMat = makePlasterMat(0x6c665f, 3, 2);

  // Pitched roof ceiling deck (y=5.1, tagged isCeiling!)
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(11, 12), darkTimber);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.10, 0.2); ceil.userData.isCeiling = true; ceil.name = 'attic_roof_deck'; g.add(ceil);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 12), dustyPlanks);
  floor.rotation.x = -Math.PI / 2; floor.position.z = 0.2; floor.receiveShadow = true; floor.name = 'attic_floor'; g.add(floor);

  // Enclosed attic walls (back, left, right, +Z)
  const backW = new THREE.Mesh(new THREE.BoxGeometry(11, 5.2, 0.26), atticWallMat);
  backW.position.set(0, 2.6, -5.4); backW.receiveShadow = true; g.add(backW);
  guard.registerSolid(backW, 'attic_back_wall', { set: 'hidden_attic_room', margin: 0.05 });

  for (const sx of [-4.8, 4.8]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.26, 5.2, 12), atticWallMat);
    sw.position.set(sx, 2.6, 0.2); sw.receiveShadow = true; g.add(sw);
    guard.registerSolid(sw, `attic_side_${sx > 0 ? 'R' : 'L'}`, { set: 'hidden_attic_room', margin: 0.05 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(11, 5.2, 0.26), atticWallMat);
  revW.position.set(0, 2.6, 6.4); revW.name = 'attic_plus_z_wall'; g.add(revW);

  // Exposed wooden A-frame roof trusses & collar beams spanning the hidden attic!
  for (const tz of [-4.4, -2.6, -0.8, 1.0]) {
    const collar = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.20, 0.18), roughTimber);
    collar.position.set(0, 3.85, tz);
    collar.castShadow = true; collar.receiveShadow = true;
    g.add(collar);

    for (const sx of [-1, 1]) {
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.20, 4.2, 0.18), roughTimber);
      rafter.position.set(sx * 2.55, 3.65, tz);
      rafter.rotation.z = sx * 0.56;
      rafter.castShadow = true; rafter.receiveShadow = true;
      g.add(rafter);

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.20, 3.85, 0.20), darkTimber);
      post.position.set(sx * 3.65, 1.925, tz);
      post.castShadow = true; post.receiveShadow = true;
      g.add(post);
      if (tz === -2.6 || tz === -0.8) {
        guard.registerSolid(post, `attic_post_${sx > 0 ? 'R' : 'L'}_${Math.abs(tz)}`, { set: 'hidden_attic_room', margin: 0.04 });
      }
    }
  }

  // Jagged foreground ceiling-opening border (visible in S08 discovery shot!)
  const hatchFrameGrp = new THREE.Group();
  hatchFrameGrp.name = 'attic_jagged_opening_border';
  for (const [bx, by, bw, bh, rz] of [
    [-1.12, 2.05, 0.52, 4.4, 0.07],
    [1.12, 2.05, 0.52, 4.4, -0.06],
    [0, 3.68, 2.9, 0.58, 0.03],
    [0, 0.46, 2.9, 0.50, -0.03],
  ]) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.18), roughTimber);
    plank.position.set(bx, by, 2.15);
    plank.rotation.z = rz;
    plank.castShadow = true;
    hatchFrameGrp.add(plank);
  }
  g.add(hatchFrameGrp);

  // Subtle soft diagonal shaft of warm hallway light rising from the open ceiling hatch
  const hatchShaft = buildWindowLightShaft(1.85, 4.2, '#ffd996', 0.28);
  hatchShaft.position.set(-0.85, 1.35, -0.35);
  hatchShaft.rotation.x = -0.78;
  hatchShaft.rotation.y = 0.34;
  g.add(hatchShaft);

  // HERO: Thick, neat stack of yellowed papers on dusty attic floorboards (discovered in S12–S13!)
  const paperStack = buildPaperStack({ w: 0.58, d: 0.72, thickness: 0.25, sheets: 11, tintHex: '#ecdba8', weathered: true });
  paperStack.position.set(0.32, 0, -2.95);
  paperStack.rotation.y = 0.24;
  paperStack.name = 'attic_hero_paper_stack';
  g.add(paperStack);
  guard.registerSolid(paperStack, 'attic_paper_stack', { set: 'hidden_attic_room', margin: 0.02 });

  // Warm glowing light pool decal directly around the paper stack (toggled ON when flashlight hits it!)
  const stackPool = buildLightPoolDecal([0.32, 0.015, -2.95], { radius: 1.45, colorHex: '#fff0c2', opacity: 0.55 });
  g.add(stackPool);

  // Handheld flashlight (attached to Narrator's right hand in S10–S11)
  const handFlashlight = buildFlashlight({ length: 0.30, beamLength: 4.4, beamRadius: 1.15, withBeam: true, spotIntensity: 6.2 });
  handFlashlight.name = 'narrator_flashlight';
  handFlashlight.visible = false;
  g.add(handFlashlight);

  // Sweeping POV flashlight rig (mounted behind camera so ONLY its dramatic light cone sweeps across the floor!)
  const povFlashlight = buildFlashlight({ length: 0.28, beamLength: 6.2, beamRadius: 1.40, withBeam: true, spotIntensity: 7.8 });
  povFlashlight.position.set(-0.35, 1.95, 2.25);
  povFlashlight.visible = false;
  g.add(povFlashlight);

  // Calibrated E3 dark-attic atmospheric fill lights (moody indigo-slate & warm hatch spill so ZERO crushed black!)
  const hatchWarmFill = new THREE.PointLight(0xffcb84, 5.2, 12.0, 1.15);
  hatchWarmFill.position.set(0, 1.6, 1.2);
  g.add(hatchWarmFill);
  const leftTrussFill = new THREE.PointLight(0x88a8dc, 5.4, 13.0, 1.1);
  leftTrussFill.position.set(-2.4, 2.5, -1.6);
  g.add(leftTrussFill);
  const rightTrussFill = new THREE.PointLight(0x88a8dc, 5.4, 13.0, 1.1);
  rightTrussFill.position.set(2.4, 2.5, -1.6);
  g.add(rightTrussFill);
  const backTrussFill = new THREE.PointLight(0x7c9ad0, 4.6, 12.0, 1.1);
  backTrussFill.position.set(0.0, 2.7, -3.6);
  g.add(backTrussFill);
  const stackAccent = new THREE.PointLight(0xffe6b0, 3.6, 6.5, 1.3);
  stackAccent.position.set(0.30, 1.55, -2.55);
  g.add(stackAccent);

  const motes = buildAmbientMotes(38, 0xffe6b8, { x: 7, y: 4.2, z: 7 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.hatchFrameGrp = hatchFrameGrp;
  g.userData.paperStack = paperStack;
  g.userData.handFlashlight = handFlashlight;
  g.userData.povFlashlight = povFlashlight;
  g.userData.stackPool = stackPool;
  g.userData.stackAccent = stackAccent;
  g.userData.updateAmbient = (t, rawU) => {
    hatchShaft.rotation.z = Math.sin(t * 0.6) * 0.025;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 4: hallway_table_reveal (S14–S17, S20–S21, S26) — Warm bulb table, stairwell & horrified reactions
// ============================================================================
export function buildHallwayTableRevealSet(guard) {
  const g = new THREE.Group();
  g.name = 'hallway_table_reveal';

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), makeAcousticCeilingMat(4, 4));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.2, 0.5); ceil.userData.isCeiling = true; ceil.name = 'reveal_ceiling'; g.add(ceil);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), makeTileFloorMat(0xbdb2a0, 0x807567, 6, 6));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 0.5; floor.receiveShadow = true; g.add(floor);

  const wallMat = makePlasterMat(0xbdae98, 2, 2);
  const wainMat = makeWainscotMat(0x553926, 4, 1);
  const trimWood = makeWoodMat(0x452c1b, 2, 1);

  const backW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.24), wallMat);
  backW.position.set(0, 2.6, -5.2); backW.receiveShadow = true; g.add(backW);
  const backWain = new THREE.Mesh(new THREE.BoxGeometry(10, 1.05, 0.28), wainMat);
  backWain.position.set(0, 0.525, -5.14); g.add(backWain);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(10, 0.08, 0.10), trimWood);
  rail.position.set(0, 1.07, -5.04); g.add(rail);
  guard.registerSolid(backW, 'reveal_back_wall', { set: 'hallway_table_reveal', margin: 0.05 });

  for (const sx of [-4.6, 4.6]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 12), wallMat);
    sw.position.set(sx, 2.6, 0.5); sw.receiveShadow = true; g.add(sw);
    guard.registerSolid(sw, `reveal_side_${sx > 0 ? 'R' : 'L'}`, { set: 'hallway_table_reveal', margin: 0.05 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.24), wallMat);
  revW.position.set(0, 2.6, 6.2); revW.name = 'reveal_plus_z_wall'; g.add(revW);

  // Complete 2-Story Stairwell Module in the background (F-012 compliant — dual rails, landing, ajar door, warm sconce!)
  const stairwell = buildStairwellModule({
    steps: 8,
    width: 1.72,
    stepH: 0.24,
    stepD: 0.34,
    landingDepth: 1.32,
    woodHex: 0x5c3c24,
    doorOpenAngle: 0.28,
    withUpperSconce: true,
    sconceIntensity: 5.8,
    withRunner: true,
    runnerHex: '#7a2e2e',
  });
  stairwell.position.set(0.0, 0, -1.65);
  g.add(stairwell);
  guard.registerDoor(stairwell.userData.topDoor, 'reveal_stair_top_door', { set: 'hallway_table_reveal' });

  // Wall portrait flanking the stairwell
  const wallPortrait = buildFramedPortrait({
    w: 0.80, h: 0.62, titleText: 'Pamilya',
    subjects: FAMILY_PHOTO_SUBJECTS,
    drawBackdrop: makeYardPhotoBackdrop,
  });
  wallPortrait.position.set(-1.62, 3.28, -5.02);
  g.add(wallPortrait);

  // HERO Foreground Wooden Hallway Table (z=+0.28, back edge z=-0.10 -> actors at z=-0.78 have 0.68m clearance!)
  const table = buildTable({ w: 1.82, h: 0.90, d: 0.76, woodHex: 0x5e3c23, runner: true, apron: true });
  table.position.set(0.0, 0, 0.28);
  g.add(table);
  guard.registerSolid(table, 'reveal_hallway_table', { set: 'hallway_table_reveal', margin: 0.03 });

  // Thick yellowed paper stack placed cleanly on top of the wooden table
  const tableStack = buildPaperStack({ w: 0.44, d: 0.56, thickness: 0.16, sheets: 9, tintHex: '#ead8aa', weathered: true });
  guard.placeOnTop(tableStack, table);
  tableStack.position.x = -0.18;
  tableStack.position.z = 0.28;
  tableStack.rotation.y = 0.12;
  g.add(tableStack);

  // Open top sketch sheet lying right beside the stack on the table (real locked H1 sleeping kids!)
  const openPage = buildSketchSheet({
    w: 0.44, h: 0.54,
    subjects: SLEEPING_KIDS_SUBJECTS,
    mode: 'sleeping_kids',
    detailLevel: 1.0,
    paperHex: '#ecdbb0',
  });
  openPage.rotation.x = -Math.PI / 2;
  openPage.rotation.z = -0.14;
  openPage.position.set(0.36, table.userData.surfaceY + 0.015, 0.26);
  g.add(openPage);

  // Swaying warm tungsten pendant hanging directly over the table + stairwell sconce
  const bulb = buildPracticalBulb([0, 3.82, 0.18], { radius: 0.11, color: 0xffcc7e, intensity: 5.4, distance: 11.5, cordHeight: 1.38 });
  g.add(bulb);
  const leftSconce = buildPracticalBulb([-1.65, 3.95, -4.85], { radius: 0.08, color: 0xffcf88, intensity: 4.4, distance: 10.0, cordHeight: 0 });
  g.add(leftSconce);

  // Subtle dark ceiling water-stain cue overhead for S21 upward glance!
  const ceilHatch = buildCeilingHatch({ w: 1.18, d: 1.16, stainIntensity: 0.85, openAngle: 0 });
  ceilHatch.position.set(0.0, 5.18, -0.75);
  g.add(ceilHatch);

  const motes = buildAmbientMotes(26, 0xffe2b5, { x: 6, y: 4.2, z: 5 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.tableStack = tableStack;
  g.userData.openPage = openPage;
  g.userData.updateAmbient = (t, rawU) => {
    bulb.userData.update(t);
    bulb.position.x = Math.sin(t * 1.1) * 0.035;
    leftSconce.userData.update(t);
    stairwell.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 5: sketch_macro_table (S18–S19, S25, S27–S29) — Macro graphite drawings of kids & Tatay!
// ============================================================================
export function buildSketchMacroTableSet(guard) {
  const g = new THREE.Group();
  g.name = 'sketch_macro_table';

  const darkWood = makeWoodMat(0x40291a, 4, 4);
  const wallMat = makePlasterMat(0x524840, 2, 2);

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), makeAcousticCeilingMat(3, 3));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.0, 0.5); ceil.userData.isCeiling = true; ceil.name = 'macro_ceiling'; g.add(ceil);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), darkWood);
  floor.rotation.x = -Math.PI / 2; floor.position.z = 0.5; floor.receiveShadow = true; g.add(floor);

  // Tilted dark narra table surface acting as the macro camera backdrop (eliminates gimbal-lock!)
  const tableBackdrop = new THREE.Mesh(new THREE.BoxGeometry(6.4, 5.2, 0.24), darkWood);
  tableBackdrop.position.set(0, 2.35, -1.65);
  tableBackdrop.receiveShadow = true;
  tableBackdrop.castShadow = true;
  tableBackdrop.name = 'macro_table_surface';
  g.add(tableBackdrop);
  guard.registerSolid(tableBackdrop, 'macro_table_surface', { set: 'sketch_macro_table', margin: 0.04 });

  for (const sx of [-3.8, 3.8]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.0, 10), wallMat);
    sw.position.set(sx, 2.5, 0.5); g.add(sw);
    guard.registerSolid(sw, `macro_side_${sx > 0 ? 'R' : 'L'}`, { set: 'sketch_macro_table', margin: 0.04 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(8, 5.0, 0.24), wallMat);
  revW.position.set(0, 2.5, 5.5); revW.name = 'macro_plus_z_wall'; g.add(revW);

  // Subtle decorative stacked paper border underneath the hero sketches
  for (let i = 0; i < 4; i++) {
    const under = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 1.84, 0.015),
      makeCanvasPBR((ctx, w, h) => {
        ctx.fillStyle = i % 2 === 0 ? '#d8c599' : '#ccb78a';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(70,48,24,0.35)';
        ctx.lineWidth = 6;
        ctx.strokeRect(4, 4, w - 8, h - 8);
      }, { w: 128, h: 160, roughness: 0.94, bumpScale: 0.01 })
    );
    under.position.set((i - 1.5) * 0.025, 2.15 + (i % 2) * 0.02, -1.50 + i * 0.016);
    under.rotation.z = ((i % 3) - 1) * 0.038;
    under.castShadow = true; under.receiveShadow = true;
    g.add(under);
  }

  // HERO SHEET A (S18–S19): Graphite drawing of the two kids sleeping in bed
  const kidsSketch = buildSketchSheet({
    w: 1.44, h: 1.80,
    subjects: SLEEPING_KIDS_SUBJECTS,
    mode: 'sleeping_kids',
    detailLevel: 1.05,
    paperHex: '#ebdbb2',
    titleNote: 'Peb. 1998',
    withBedFrame: true,
  });
  kidsSketch.position.set(0, 2.16, -1.40);
  kidsSketch.rotation.z = -0.02;
  g.add(kidsSketch);

  // HERO SHEETS B (S25): 3 hinge-mounted rapidly flipping pages getting darker & closer to Tatay!
  const flipPivots = [];
  const flipConfigs = [
    { subjects: SLEEPING_KIDS_SUBJECTS, mode: 'montage_1', detailLevel: 1.15, paperHex: '#e7d5a8', note: 'Abr. 2004', bed: true },
    { subjects: TATAY_MID_SKETCH_SUBJECTS, mode: 'montage_2', detailLevel: 1.35, paperHex: '#e3cf9f', note: 'Nob. 2016', bed: true },
    { subjects: TATAY_SLEEPING_SUBJECTS, mode: 'montage_3', detailLevel: 1.50, paperHex: '#dfca96', note: 'Ene. 2024', bed: false },
  ];
  for (let i = 0; i < flipConfigs.length; i++) {
    const fc = flipConfigs[i];
    const pivot = new THREE.Group();
    // Reverse Z so page 0 (kids) sits ON TOP, flipping away to reveal page 1 -> page 2 (Tatay)!
    pivot.position.set(-0.72, 2.16, -1.30 - i * 0.020);
    const sh = buildSketchSheet({
      w: 1.44, h: 1.80,
      subjects: fc.subjects,
      mode: fc.mode,
      detailLevel: fc.detailLevel,
      paperHex: fc.paperHex,
      titleNote: fc.note,
      withBedFrame: fc.bed,
    });
    sh.position.set(0.72, 0, 0);
    pivot.add(sh);
    pivot.visible = false;
    g.add(pivot);
    flipPivots.push(pivot);
  }

  // HERO SHEET C (S27–S29): Hyper-detailed haunting graphite portrait of Tatay's sleeping face!
  const tataySketch = buildSketchSheet({
    w: 1.44, h: 1.80,
    subjects: TATAY_SLEEPING_SUBJECTS,
    mode: 'tatay_closeup',
    detailLevel: 1.65,
    paperHex: '#e6d3a3',
    titleNote: 'Peb. 2024',
    withBedFrame: false,
  });
  tataySketch.position.set(0, 2.16, -1.38);
  tataySketch.visible = false;
  g.add(tataySketch);

  // Warm overhead desk tungsten lamp + soft cool side fill (rich paper contrast, zero crushed black!)
  const deskLamp = buildPracticalBulb([0.15, 3.85, 0.35], { radius: 0.09, color: 0xffd28c, intensity: 5.4, distance: 10.0, cordHeight: 1.15 });
  g.add(deskLamp);
  const sideFillL = new THREE.PointLight(0x889ec4, 2.4, 8.0, 1.3);
  sideFillL.position.set(-2.0, 2.2, 0.8);
  g.add(sideFillL);
  const sideFillR = new THREE.PointLight(0xffcf88, 2.2, 8.0, 1.3);
  sideFillR.position.set(2.0, 2.2, 0.8);
  g.add(sideFillR);

  const motes = buildAmbientMotes(24, 0xffe4b8, { x: 4, y: 3.5, z: 3 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.kidsSketch = kidsSketch;
  g.userData.flipPivots = flipPivots;
  g.userData.tataySketch = tataySketch;
  g.userData.updateAmbient = (t, rawU) => {
    deskLamp.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 6: night_bedroom_pov (S22–S24) — High ceiling-crack POV looking straight down at sleeping bed!
// ============================================================================
export function buildNightBedroomPovSet(guard) {
  const g = new THREE.Group();
  g.name = 'night_bedroom_pov';

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 11), makeAcousticCeilingMat(4, 4));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.2, 0.5); ceil.userData.isCeiling = true; ceil.name = 'night_bed_ceiling'; g.add(ceil);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 11), makeWoodMat(0x4b3322, 5, 5));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 0.5; floor.receiveShadow = true; g.add(floor);

  const wallMat = makePlasterMat(0x5d677a, 2, 2);
  const wainMat = makeWainscotMat(0x3a2b22, 4, 1);

  const backW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.24), wallMat);
  backW.position.set(0, 2.6, -4.6); backW.receiveShadow = true; g.add(backW);
  const backWain = new THREE.Mesh(new THREE.BoxGeometry(10, 1.05, 0.28), wainMat);
  backWain.position.set(0, 0.525, -4.54); g.add(backWain);
  guard.registerSolid(backW, 'night_bed_back_wall', { set: 'night_bedroom_pov', margin: 0.05 });

  for (const sx of [-4.2, 4.2]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 11), wallMat);
    sw.position.set(sx, 2.6, 0.5); sw.receiveShadow = true; g.add(sw);
    guard.registerSolid(sw, `night_bed_side_${sx > 0 ? 'R' : 'L'}`, { set: 'night_bedroom_pov', margin: 0.05 });
  }
  const revW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.24), wallMat);
  revW.position.set(0, 2.6, 6.2); revW.name = 'night_bed_plus_z_wall'; g.add(revW);

  // Moonlit PH Jalousie window streaming cool blue-silver moonlight onto the bed
  const jalWin = buildJalousieWindow({ w: 1.62, h: 1.48, slats: 10, nightMode: true });
  jalWin.position.set(1.25, 2.45, -4.44);
  g.add(jalWin);
  const moonShaft = buildWindowLightShaft(2.25, 5.8, '#9bbce8', 0.22);
  moonShaft.position.set(0.75, 2.15, -3.25);
  moonShaft.rotation.y = -0.22;
  g.add(moonShaft);

  // HERO: Family Bedroom Bed seen from high bird's-eye ceiling POV!
  const bed = buildBed({
    w: 1.88, l: 2.32, h: 0.58,
    frameHex: 0x4d311d,
    blanketHex: '#465d7a',
    pillowHex: '#dbe4f0',
    unmade: false,
  });
  bed.position.set(0.0, 0, -1.70);
  g.add(bed);
  guard.registerSolid(bed, 'night_sleeping_bed', { set: 'night_bedroom_pov', margin: 0.04 });

  // Real locked H1_p1p4_bold sleeping children tucked under the moonlit quilt (top-down pillow portrait!)
  const sleepingTopMat = makeCanvasPBR((ctx, cw, ch) => {
    // Moonlit pillow + tucked blanket backdrop
    ctx.fillStyle = '#3c4f69';
    ctx.fillRect(0, 0, cw, ch);
    // Pillows at top
    ctx.fillStyle = '#d6dfec';
    ctx.fillRect(36, 28, cw * 0.41, ch * 0.34);
    ctx.fillRect(cw * 0.53, 28, cw * 0.41, ch * 0.34);
    ctx.strokeStyle = 'rgba(28,36,52,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 28, cw * 0.41, ch * 0.34);
    ctx.strokeRect(cw * 0.53, 28, cw * 0.41, ch * 0.34);
    // Composite real H1_p1p4_bold sleeping faces cleanly onto the pillows (downward sleeping eyelids!)
    drawLocked25DPortrait(ctx, 20, 12, cw - 40, ch * 0.58, [
      { opts: KISAME_CAST.kid_narrator, state: { expr: 'sleep', sleeping: true, blink: 0, t: 0.2 }, cx: 0.28, cy: 0.56, scale: 0.46 },
      { opts: KISAME_CAST.kid_bea, state: { expr: 'sleep', sleeping: true, blink: 0, t: 0.25 }, cx: 0.73, cy: 0.56, scale: 0.46 },
    ], () => {});
    // Tucked blue quilt folded organically across their chests with moonlit drapery folds
    const qGrad = ctx.createLinearGradient(0, ch * 0.44, 0, ch);
    qGrad.addColorStop(0, '#5a7394');
    qGrad.addColorStop(0.22, '#425874');
    qGrad.addColorStop(0.70, '#30425c');
    qGrad.addColorStop(1, '#233146');
    ctx.fillStyle = qGrad;
    ctx.fillRect(0, ch * 0.46, cw, ch * 0.54);
    // Curved folded blanket hem & soft draped creases
    ctx.fillStyle = '#c8d4e6';
    ctx.beginPath();
    ctx.moveTo(0, ch * 0.445);
    ctx.quadraticCurveTo(cw * 0.28, ch * 0.43, cw * 0.50, ch * 0.455);
    ctx.quadraticCurveTo(cw * 0.74, ch * 0.43, cw, ch * 0.448);
    ctx.lineTo(cw, ch * 0.485);
    ctx.quadraticCurveTo(cw * 0.74, ch * 0.465, cw * 0.50, ch * 0.49);
    ctx.quadraticCurveTo(cw * 0.28, ch * 0.465, 0, ch * 0.482);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(18, 28, 44, 0.34)';
    ctx.lineWidth = 6;
    for (const fy of [0.58, 0.72, 0.85]) {
      ctx.beginPath();
      ctx.moveTo(24, ch * fy);
      ctx.quadraticCurveTo(cw * 0.35, ch * (fy + 0.03), cw * 0.52, ch * (fy - 0.01));
      ctx.quadraticCurveTo(cw * 0.75, ch * (fy + 0.025), cw - 24, ch * fy);
      ctx.stroke();
    }
    // Soft moonlit blue wash
    ctx.fillStyle = 'rgba(120,160,220,0.14)';
    ctx.fillRect(0, 0, cw, ch);
  }, { w: 512, h: 640, roughness: 0.92, bumpScale: 0.015 });

  const sleepingLayer = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 2.08), sleepingTopMat);
  sleepingLayer.rotation.x = -Math.PI / 2;
  // Sit cleanly ABOVE buildBed's pillow (h+0.15 = 0.73m) & blanket (h+0.075 = 0.655m) so both sleeping faces shine!
  sleepingLayer.position.set(0.0, 0.745, -1.68);
  sleepingLayer.receiveShadow = true;
  sleepingLayer.name = 'sleeping_kids_bed_topdown';
  sleepingLayer.userData.portraitProp = { usesLockedCutout: true, subjectCount: 2, mode: 'night_bed_topdown' };
  g.add(sleepingLayer);

  // Nightstand with dim warm nightlight lamp (gives crisp warm-vs-cool E3 balance!)
  const stand = buildTable({ w: 0.68, h: 0.62, d: 0.56, woodHex: 0x4d311e, runner: false, apron: true });
  stand.position.set(-1.45, 0, -2.42);
  g.add(stand);
  guard.registerSolid(stand, 'night_bed_stand', { set: 'night_bedroom_pov', margin: 0.03 });

  const nightLamp = buildPracticalBulb([-1.45, 0.92, -2.42], { radius: 0.08, color: 0xffc67a, intensity: 3.4, distance: 8.5, cordHeight: 0 });
  g.add(nightLamp);

  // HERO Foreground Ceiling Crack / Attic Vent Slats framing high POV along camera->bed sightline!
  // Camera S22-S24 moves (0, 4.18, 2.65) -> (0, 3.35, 1.10) looking at (0, 0.65, -1.68).
  // Place dark jagged timber slats around the perimeter at z=0.45, y=2.35 so the voyeuristic ceiling gap frames the bed!
  const crackTimber = makeWoodMat(0x211710, 2, 2);
  const crackGrp = new THREE.Group();
  crackGrp.name = 'ceiling_crack_pov_frame';
  for (const [cx, cy, cz, cw, ch, rz] of [
    [-0.95, 2.38, 0.48, 0.52, 2.40, 0.08],
    [0.95, 2.38, 0.48, 0.52, 2.40, -0.07],
    [0.0, 3.38, 0.48, 2.45, 0.44, 0.025],
    [0.0, 1.48, 0.48, 2.45, 0.34, -0.025],
  ]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.14), crackTimber);
    slat.position.set(cx, cy, cz);
    slat.rotation.z = rz;
    slat.castShadow = false;
    crackGrp.add(slat);
  }
  g.add(crackGrp);

  // Calibrated cool moonlit bounce fills so mid-wall & floor read with crisp blue night detail!
  const moonFillL = new THREE.PointLight(0x7ca2dc, 3.4, 11.0, 1.2);
  moonFillL.position.set(-1.8, 3.2, -0.5);
  g.add(moonFillL);
  const moonFillR = new THREE.PointLight(0x88aee6, 3.8, 11.0, 1.2);
  moonFillR.position.set(1.8, 3.2, -1.2);
  g.add(moonFillR);

  const motes = buildAmbientMotes(26, 0xbfd8fa, { x: 6, y: 4.0, z: 6 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.crackGrp = crackGrp;
  g.userData.updateAmbient = (t, rawU) => {
    nightLamp.userData.update(t);
    moonShaft.rotation.z = Math.sin(t * 0.45) * 0.018;
    motes.update(t, rawU);
  };
  return g;
}
