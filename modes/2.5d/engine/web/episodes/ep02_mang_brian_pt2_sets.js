/**
 * Earl Studio (2.5D Mode) — EP02 Part 2 "Ang Nawawalang Kurtina" E3_cinematic_mood_25d Sets
 *
 * Built strictly on reusable 2.5D Engine v2 core modules:
 *   - env_25d_helpers.js   (makeCanvasPBR, makeSubtleAsphaltMat, makeGrassMat, makeRoofTileMat,
 *                           makeConcreteMat, buildSkyBackdrop, buildPracticalBulb, setup25DSet)
 *   - props_25d_kit.js     (buildFramedPortrait, buildDetailedWindow, buildSwingDoor, buildTable,
 *                           buildChair, buildFence, buildSteamingMug, buildMailbox, buildReadableProp)
 *   - spatial_guard_25d.js (real registerSolid + placeOnTop — ZERO hardcoded empty stubs, F-008!)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { RoundedBoxGeometry } from '../../../../../engine/web/vendor/RoundedBoxGeometry.js';
import {
  makeAcousticCeilingMat,
  makeMetalMat,
  makePlasterMat,
  makeTileFloorMat,
  makeWainscotMat,
  makeWoodMat,
} from '../../../../../engine/web/core/pbr_textures.js';
import { buildAmbientMotes, buildStoryClock } from '../../../../../engine/web/core/story_fx.js';
import {
  buildLightPoolDecal,
  buildPracticalBulb,
  buildSkyBackdrop,
  makeCanvasPBR,
  makeConcreteMat,
  makeCurtainMat,
  makeGrassMat,
  makeRoofTileMat,
  makeSubtleAsphaltMat,
  setup25DSet,
} from '../core/env_25d_helpers.js';
import {
  buildChair,
  buildDetailedWindow,
  buildFence,
  buildFramedPortrait,
  buildMailbox,
  buildReadableProp,
  buildSteamingMug,
  buildSwingDoor,
  buildTable,
} from '../core/props_25d_kit.js';
import { loadThemePack } from '../../../themes/_schema/theme_loader.js';
import { MANG_BRIAN_CAST } from './ep02_mang_brian_cast.js';

function makePlaque(numStr, bg = '#1e293b', fg = '#f8e6a0') {
  const mat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = fg; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = fg; ctx.font = 'bold 118px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(numStr, w * 0.5, h * 0.52);
  }, { w: 256, h: 160, roughness: 0.55, metalness: 0.18, bumpScale: 0.01 });
  return new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.05), mat);
}

function makeShrub(scale = 1, flowerCol = null) {
  const g = new THREE.Group();
  const leafMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#264f22'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 85; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#396f30' : '#1a3817';
      ctx.beginPath(); ctx.ellipse((i * 53) % w, (i * 89) % h, 26, 14, i * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }, { w: 256, h: 256, roughness: 0.88, bumpScale: 0.025 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.32 * scale, 10, 8), leafMat);
    b.position.set(Math.cos(a) * 0.22 * scale, 0.28 * scale + (i % 2) * 0.12 * scale, Math.sin(a) * 0.18 * scale);
    b.scale.set(1.15, 0.85, 1.0);
    b.castShadow = true;
    g.add(b);
  }
  if (flowerCol) {
    const fMat = makeCanvasPBR((ctx, w, h) => {
      ctx.fillStyle = flowerCol; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.20)';
        ctx.beginPath(); ctx.arc((i * 47) % w, (i * 61) % h, 12, 0, Math.PI * 2); ctx.fill();
      }
    }, { w: 128, h: 128, roughness: 0.78 });
    for (let i = 0; i < 5; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.06 * scale, 7, 6), fMat);
      f.position.set(Math.cos(i * 1.3) * 0.30 * scale, (0.34 + (i % 3) * 0.09) * scale, Math.sin(i * 1.3) * 0.22 * scale + 0.10 * scale);
      g.add(f);
    }
  }
  return g;
}

function makeFamilyPhotoBackdrop(bctx, bw, bh) {
  const sg = bctx.createLinearGradient(0, 0, 0, bh);
  sg.addColorStop(0, '#85b8e3');
  sg.addColorStop(0.58, '#cbe2f5');
  sg.addColorStop(0.59, '#79a857');
  sg.addColorStop(1, '#58823c');
  bctx.fillStyle = sg;
  bctx.fillRect(0, 0, bw, bh);
  bctx.fillStyle = '#e7d9bf';
  bctx.fillRect(bw * 0.14, bh * 0.34, bw * 0.72, bh * 0.26);
  bctx.fillStyle = '#a0523d';
  bctx.beginPath();
  bctx.moveTo(bw * 0.08, bh * 0.36);
  bctx.lineTo(bw * 0.5, bh * 0.18);
  bctx.lineTo(bw * 0.92, bh * 0.36);
  bctx.closePath();
  bctx.fill();
}

// Custom helper: Brian's front window with LEFT curtain intact & RIGHT curtain MISSING (eerie black void!)
function buildMissingCurtainWindow(w = 1.92, h = 1.56) {
  const wg = new THREE.Group();
  wg.name = 'missing_curtain_window';
  const wood = makeWoodMat(0x3a2a1e, 1.5, 1.5);
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.10, 0.16), wood); top.position.y = h * 0.5 + 0.05; wg.add(top);
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.26, 0.11, 0.24), wood); bot.position.set(0, -h * 0.5 - 0.05, 0.04); wg.add(bot);
  const lx = new THREE.Mesh(new THREE.BoxGeometry(0.10, h, 0.14), wood); lx.position.x = -w * 0.5 - 0.05; wg.add(lx);
  const rx = new THREE.Mesh(new THREE.BoxGeometry(0.10, h, 0.14), wood); rx.position.x = w * 0.5 + 0.05; wg.add(rx);

  // Mullions front face at z = +0.04 -> curtain sits strictly at z = +0.068 (F-007!)
  const mv = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.08), wood); wg.add(mv);
  const mh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.08), wood); wg.add(mh);

  // Pitch-black interior void backing
  const voidMat = makeCanvasPBR((ctx, cw, ch) => {
    const g = ctx.createLinearGradient(0, 0, cw, ch);
    g.addColorStop(0, '#07090f');
    g.addColorStop(0.55, '#0b0e17');
    g.addColorStop(1, '#04050a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // Faint cold moon reflection streak on glass
    ctx.fillStyle = 'rgba(170, 200, 240, 0.11)';
    ctx.beginPath(); ctx.moveTo(cw * 0.52, 0); ctx.lineTo(cw * 0.72, 0); ctx.lineTo(cw * 0.45, ch); ctx.lineTo(cw * 0.34, ch); ctx.fill();
  }, { w: 256, h: 256, roughness: 0.22, bumpScale: 0.002 });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), voidMat);
  pane.position.z = -0.02;
  wg.add(pane);

  // Curtain rod clearly visible (right side BARE with two empty brass rings!)
  const rodMat = makeMetalMat(0x8c7755, 0.42, 0.72);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, w + 0.12, 8), rodMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, h * 0.44, 0.078);
  wg.add(rod);

  // LEFT lace curtain PRESENT (matches Part 1!)
  const leftCurt = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.38, h * 0.94), makeCurtainMat('#ddd6c8', '#b8b0a0', true));
  leftCurt.position.set(-w * 0.30, -0.02, 0.068);
  leftCurt.name = 'brian_remaining_curtain_L';
  wg.add(leftCurt);

  // Empty rings hanging on bare RIGHT side (visual clue: curtain was taken down!)
  for (const rxPos of [0.22, 0.48, 0.74]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 12), rodMat);
    ring.position.set(rxPos, h * 0.43, 0.078);
    wg.add(ring);
  }
  wg.userData.leftCurtain = leftCurt;
  return wg;
}

// ============================================================================
// SET 1: backyard_confront (S01–S03) — Dad pulls boy from fence & confronts Brian
// ============================================================================
export function buildBackyardConfrontSet(guard) {
  const g = new THREE.Group();
  g.name = 'backyard_confront';
  const sky = buildSkyBackdrop('dusk_amber_indigo');
  g.add(sky);

  const yard = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), makeGrassMat('#2d4224', '#1b2b15', '#425e34', [6, 5]));
  yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0, -2.5); yard.receiveShadow = true; g.add(yard);

  // Dark neighboring house silhouette behind Brian
  const darkHouse = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.6, 3.0), makePlasterMat(0x2a323e, 2, 2));
  darkHouse.position.set(2.4, 2.3, -6.8); darkHouse.castShadow = true; g.add(darkHouse);
  const darkRoof = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.28, 3.8), makeRoofTileMat('#2f2627', '#1c1718', '#443739', [5, 2]));
  darkRoof.position.set(2.4, 4.78, -6.4); darkRoof.rotation.x = 0.26; g.add(darkRoof);

  // Sightline-safe weathered plank fence (h = 1.32m, F-006!)
  const fence = buildFence({ length: 9.8, height: 1.32, style: 'plank', sightlineSafe: true });
  fence.position.set(0, 0, -1.45);
  g.add(fence);
  guard.registerSolid(fence, 'backyard_fence', { set: 'backyard_confront', margin: 0.04 });

  // Small kraft gift bag continuity prop by fence post
  const bagMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#c29b6c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(72,48,26,0.18)';
    for (let i = 0; i < 80; i++) ctx.fillRect((i * 41) % w, (i * 67) % h, 12, 3);
    ctx.fillStyle = '#991b1b'; ctx.fillRect(w * 0.35, h * 0.35, w * 0.30, h * 0.22);
  }, { w: 128, h: 160, roughness: 0.90, bumpScale: 0.014 });
  const giftBag = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.34, 0.16, 2, 0.02), bagMat);
  giftBag.position.set(-1.35, 0.17, -1.18); giftBag.rotation.y = 0.22; giftBag.castShadow = true;
  g.add(giftBag);
  guard.registerSolid(giftBag, 'gift_bag', { set: 'backyard_confront', margin: 0.02 });

  const fgBranch = new THREE.Group();
  fgBranch.position.set(-2.3, 3.75, 0.95);
  fgBranch.add(makeShrub(0.95, null));
  g.add(fgBranch);

  const rim = new THREE.PointLight(0xffb470, 5.8, 10.0, 1.4);
  rim.position.set(1.35, 2.85, -3.2); g.add(rim);
  const motes = buildAmbientMotes(26, 0xffd7a8, { x: 8, y: 4.5, z: 6 });
  g.add(motes);

  setup25DSet(g, { isInterior: false });
  g.userData.updateAmbient = (t, rawU) => {
    sky.position.x = Math.sin(t * 0.06) * 0.22;
    fgBranch.rotation.z = Math.sin(t * 1.25) * 0.045;
    rim.intensity = 5.6 + Math.sin(t * 2.5) * 0.30;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 2: brian_porch (S04–S08) — Upgraded on ph_suburban_home Theme Pack (F-010!)
// Features: raised walkable porch slab, architectural columns/railings/wainscot/gutter,
// recessed dark-interior swing doorway, warm porch spill light pool, snapped porch table.
// ============================================================================
export function buildBrianPorchSet(guard) {
  const g = new THREE.Group();
  g.name = 'brian_porch';
  const sky = buildSkyBackdrop('dusk_amber_indigo');
  g.add(sky);

  const theme = loadThemePack('ph_suburban_home', {
    wallHex: '#7d8e82',
    wainscotHex: '#5f6a63',
    roofHex: '#564139',
    porchHex: '#aba497',
  });

  // Cohesive street, curb, lawn & walkway from Theme Pack
  const yard = theme.architecture.buildSuburbanYard({
    set: 'brian_porch',
    roadZ: 2.6,
    roadDepth: 4.4,
    lawnZ: -4.8,
    lawnDepth: 10.5,
    walkwayX: -0.20,
    walkwayWidth: 1.55,
    walkwayZStart: -2.35,
    walkwayZEnd: 0.45,
  });
  g.add(yard);

  // Mang Brian's house "26" via ph_suburban_home Theme Pack:
  // Auto-registers raised porch slab (topY=0.22m) as walkable surface & recessed swing door!
  const facade = theme.architecture.buildSuburbanHouse(guard, {
    set: 'brian_porch',
    textures: theme.textures,
    houseX: 0,
    wallZ: -4.55,
    wallWidth: 9.2,
    wallHeight: 4.95,
    porchDepth: 2.25,
    porchHeight: 0.22,
    porchWidth: 7.4,
    doorOffsetX: -0.15,
    doorWidth: 1.32,
    doorHeight: 2.78,
    windowOffsetX: 1.82,
    windowWidth: 1.72,
    windowHeight: 1.44,
    houseNumber: '26',
    plaqueOffsetX: 0.72,
    withColumns: true,
    withRailings: true,
    railingGapX: [-1.10, 0.95], // wide unobstructed porch step & sightline gap!
    withPorchBulb: true,
    bulbIntensity: 5.2,
  });
  g.add(facade);
  const frontDoor = facade.userData.door;

  // Porch table (far right) snapped cleanly onto raised porch topY=0.22m (zero sunken legs!)
  const pTable = buildTable({ w: 0.96, h: 0.84, d: 0.64, woodHex: 0x5c3c24, runner: true, apron: true });
  pTable.position.set(2.55, 0, -3.15);
  g.add(pTable);
  guard.snapPropToSupport(pTable, 'brian_porch', { defaultY: 0 });
  guard.registerSolid(pTable, 'brian_porch_table', { set: 'brian_porch', margin: 0.04 });

  // Theme potted plant on left porch corner (also snapped to porch!)
  const plant = theme.props.buildPottedPlant({ height: 0.78 });
  plant.position.set(-2.35, 0, -2.90);
  g.add(plant);
  guard.snapPropToSupport(plant, 'brian_porch', { defaultY: 0 });

  const mailbox = buildMailbox({ postH: 1.15, boxHex: 0x3b4856 });
  mailbox.position.set(-2.45, 0, -1.45); g.add(mailbox);
  guard.registerSolid(mailbox, 'brian_mailbox', { set: 'brian_porch', margin: 0.04 });

  const motes = buildAmbientMotes(24, 0xffe0aa, { x: 8, y: 4.5, z: 6 });
  g.add(motes);

  setup25DSet(g, { isInterior: false });
  g.userData.frontDoor = frontDoor;
  g.userData.updateAmbient = (t, rawU) => {
    sky.position.x = Math.sin(t * 0.06) * 0.25;
    const curtains = facade.userData.window?.userData?.curtains;
    if (curtains && curtains.length >= 2) {
      curtains[0].rotation.z = Math.sin(t * 1.1) * 0.024;
      curtains[1].rotation.z = Math.sin(t * 1.25 + 0.8) * 0.024;
    }
    facade.userData.bulb?.userData?.update?.(t);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 3: kitchen_night (S09–S14) — Enclosed interior, real portrait, clock, guilt!
// ============================================================================
export function buildKitchenNightSet(guard) {
  const g = new THREE.Group();
  g.name = 'kitchen_night';

  // Mandatory ceiling + tile floor + +Z reverse wall
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), makeAcousticCeilingMat(4, 4));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5.2, 0); ceil.userData.isCeiling = true; ceil.name = 'kitchen_ceiling'; g.add(ceil);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), makeTileFloorMat(0xc8c0b2, 0x8e8476, 5, 5));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);

  const wallMat = makePlasterMat(0xbcae98, 2, 2);
  const wainMat = makeWainscotMat(0x523927, 3, 1);
  const backZ = -2.35;
  const wBot = new THREE.Mesh(new THREE.BoxGeometry(10, 1.12, 0.22), wainMat); wBot.position.set(0, 0.56, backZ); g.add(wBot);
  const wTop = new THREE.Mesh(new THREE.BoxGeometry(10, 1.60, 0.22), wallMat); wTop.position.set(0, 4.40, backZ); g.add(wTop);
  const wLeft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.50, 0.22), wallMat); wLeft.position.set(-3.3, 2.37, backZ); g.add(wLeft);
  const wRight = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.50, 0.22), wallMat); wRight.position.set(3.3, 2.37, backZ); g.add(wRight);
  guard.registerSolid(wBot, 'kitchen_back_wall', { set: 'kitchen_night', margin: 0.04 });

  for (const sx of [-4.8, 4.8]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 10), wallMat);
    sw.position.set(sx, 2.6, 0); sw.receiveShadow = true; g.add(sw);
    guard.registerSolid(sw, `kitchen_side_${sx > 0 ? 'R' : 'L'}`, { set: 'kitchen_night', margin: 0.04 });
  }
  const revWall = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.22), wallMat);
  revWall.position.set(0, 2.6, 4.8); revWall.name = 'kitchen_plus_z_wall'; g.add(revWall);

  // Window cutout + sill + mullions + parted curtains (z strictly clear!)
  const wood = makeWoodMat(0x523620, 1.5, 1.5);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.12, 0.34), wood); sill.position.set(0, 1.12, backZ + 0.06); g.add(sill);
  const head = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.12, 0.28), wood); head.position.set(0, 3.62, backZ + 0.04); g.add(head);
  const mull = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.50, 0.10), wood); mull.position.set(0, 2.37, backZ + 0.03); g.add(mull);
  const cMat = makeCurtainMat('#ece4d6', '#7b95a8', false);
  const cL = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 2.42), cMat); cL.position.set(-1.38, 2.37, backZ + 0.16); g.add(cL);
  const cR = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 2.42), cMat); cR.position.set(1.38, 2.37, backZ + 0.16); g.add(cR);

  // Dark night sky visible through window
  const extSky = buildSkyBackdrop('moonlit_night', { width: 14, height: 7, pos: [0, 3.4, -7.2] });
  g.add(extSky);

  // Hero wall props strictly within |x| <= 1.05m for 9:16 portrait framing (F-006!)
  const clockObj = buildStoryClock(g, [-0.88, 3.92, backZ + 0.14], { radius: 0.36, faceLabel: '10:45' });
  const wallPortrait = buildFramedPortrait({
    w: 0.86, h: 0.66, titleText: 'Pamilya',
    subjects: [
      { opts: MANG_BRIAN_CAST.dad, state: { expr: 'happy', pose: 'idle', t: 0.25 }, cx: 0.50, cy: 0.52, scale: 0.44 },
      { opts: MANG_BRIAN_CAST.boy, state: { expr: 'happy', pose: 'idle', t: 0.35 }, cx: 0.21, cy: 0.64, scale: 0.36 },
      { opts: MANG_BRIAN_CAST.girl, state: { expr: 'happy', pose: 'idle', t: 0.40 }, cx: 0.79, cy: 0.63, scale: 0.36 },
    ],
    drawBackdrop: makeFamilyPhotoBackdrop,
  });
  wallPortrait.position.set(0.76, 3.95, backZ + 0.14);
  g.add(wallPortrait);

  // Dining table on left side + chair behind table + steaming mug placed strictly via placeOnTop()!
  const table = buildTable({ w: 1.48, h: 0.86, d: 0.86, woodHex: 0x5c3c24, runner: true, apron: true });
  table.position.set(-0.98, 0, -0.35);
  g.add(table);
  guard.registerSolid(table, 'kitchen_dining_table', { set: 'kitchen_night', margin: 0.04 });

  const chair = buildChair({ seatH: 0.50, woodHex: 0x4b311e });
  chair.position.set(-0.98, 0, -1.08);
  g.add(chair);
  guard.registerSolid(chair, 'kitchen_chair', { set: 'kitchen_night', margin: 0.04 });

  const mug = buildSteamingMug({ bodyHex: '#ebe5d8', stripeHex: '#3e5f7c', withSteam: true });
  mug.position.set(-0.66, 0, -0.25);
  guard.placeOnTop(mug, table);
  g.add(mug);

  const bulb = buildPracticalBulb([0, 4.18, -0.35], { radius: 0.11, color: 0xffcb84, intensity: 3.9, distance: 9.2, cordHeight: 1.02 });
  g.add(bulb);
  const motes = buildAmbientMotes(22, 0xffe6b8, { x: 5, y: 3.8, z: 4 });
  g.add(motes);

  setup25DSet(g, { isInterior: true });
  g.userData.table = table;
  g.userData.updateAmbient = (t, rawU) => {
    clockObj.setTime(10, 45);
    clockObj.update(t);
    mug.userData.updateSteam(t, rawU);
    bulb.userData.update(t);
    cL.rotation.z = Math.sin(t * 1.1) * 0.022;
    cR.rotation.z = Math.sin(t * 1.2 + 0.7) * 0.022;
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 4: brian_night_street (S15–S18) — Empty driveway, pitch-black house, MISSING CURTAIN!
// ============================================================================
export function buildBrianNightStreetSet(guard) {
  const g = new THREE.Group();
  g.name = 'brian_night_street';
  const sky = buildSkyBackdrop('moonlit_night');
  g.add(sky);

  const street = new THREE.Mesh(new THREE.PlaneGeometry(24, 4.6), makeSubtleAsphaltMat(4, 1.5, '#2b2f38'));
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0, 2.5); street.receiveShadow = true; g.add(street);

  // Empty concrete driveway with faint tire tracks & oil spot (NO car!)
  const driveMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#5e6268'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(20,24,32,0.16)' : 'rgba(180,188,198,0.10)';
      ctx.fillRect((i * 67) % w, (i * 113) % h, 8, 5);
    }
    // Subtle dark tire streaks showing a car JUST left!
    ctx.fillStyle = 'rgba(22,24,28,0.28)';
    ctx.fillRect(w * 0.24, 0, 42, h);
    ctx.fillRect(w * 0.66, 0, 42, h);
    // Faint dark oil drip
    ctx.beginPath(); ctx.ellipse(w * 0.48, h * 0.56, 36, 22, 0.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(14,16,22,0.34)'; ctx.fill();
  }, { w: 512, h: 512, roughness: 0.94, bumpScale: 0.02 });
  const driveway = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 6.2), driveMat);
  driveway.rotation.x = -Math.PI / 2; driveway.position.set(-2.05, 0.01, -2.1); driveway.receiveShadow = true; driveway.name = 'empty_driveway'; g.add(driveway);

  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(24, 10.5), makeGrassMat('#1e2c22', '#121b15', '#2a3d2e', [6, 4]));
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, 0.005, -4.8); lawn.receiveShadow = true; g.add(lawn);

  // Mang Brian's pitch-black house "26" (with architectural wainscot & trim for moonlit texture readability!)
  const wall = new THREE.Mesh(new THREE.BoxGeometry(9.0, 4.8, 3.2), makePlasterMat(0x525e58, 2, 2));
  wall.position.set(0.35, 2.4, -6.2); wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
  guard.registerSolid(wall, 'dark_brian_house', { set: 'brian_night_street', margin: 0.05 });

  const nightWain = new THREE.Mesh(new THREE.BoxGeometry(9.04, 0.92, 0.06), makeConcreteMat('#3d4440', [4, 1]));
  nightWain.position.set(0.35, 0.46, -4.58); g.add(nightWain);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.28, 4.4), makeRoofTileMat('#2a2526', '#181516', '#3a3334', [6, 2]));
  roof.position.set(0.35, 5.02, -5.6); roof.rotation.x = 0.25; g.add(roof);

  const darkDoor = buildSwingDoor({ w: 1.40, h: 2.84, woodHex: 0x261d17, knobHex: 0x6b5d3b, withRecess: true });
  darkDoor.position.set(-1.05, 0.14, -4.55); g.add(darkDoor);
  guard.registerDoor(darkDoor, 'dark_brian_door', { set: 'brian_night_street' });

  // Positioned cleanly outside S18's tight window zoom while visible in S15-S17 (fixes QA-PT2-004!)
  const plaque = makePlaque('26', '#181a1c', '#b4bcc8');
  plaque.position.set(-0.48, 2.52, -4.55); g.add(plaque);

  // HERO PROP (S18): Brian's front window with MISSING RIGHT CURTAIN revealing black interior!
  const missWin = buildMissingCurtainWindow(2.02, 1.62);
  missWin.position.set(1.18, 2.38, -4.55);
  g.add(missWin);

  const mailbox = buildMailbox({ postH: 1.15, boxHex: 0x27313d });
  mailbox.position.set(-2.55, 0, -0.55); g.add(mailbox);
  guard.registerSolid(mailbox, 'dark_mailbox', { set: 'brian_night_street', margin: 0.04 });

  // Distant dim amber streetlamp on far left leaving Brian's house cold & dark
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 4.0, 8), makeMetalMat(0x1f242d, 0.55, 0.65));
  post.position.set(-3.45, 2.0, 0.25); g.add(post);
  const lamp = buildPracticalBulb([-3.22, 3.88, 0.25], { radius: 0.12, color: 0xffc478, intensity: 3.4, distance: 7.5 });
  g.add(lamp);

  // Swaying shadow tree branch
  const fgBranch = new THREE.Group();
  fgBranch.position.set(2.45, 3.95, 0.85);
  fgBranch.add(makeShrub(0.88, null));
  g.add(fgBranch);

  const motes = buildAmbientMotes(26, 0xbfd4f5, { x: 8, y: 4.5, z: 6 });
  g.add(motes);

  setup25DSet(g, { isInterior: false });
  g.userData.updateAmbient = (t, rawU) => {
    sky.position.x = Math.sin(t * 0.05) * 0.24;
    missWin.userData.leftCurtain.rotation.z = Math.sin(t * 1.15) * 0.025;
    fgBranch.rotation.z = Math.sin(t * 1.05) * 0.04;
    lamp.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}

// ============================================================================
// SET 5: front_gate_note (S19–S22) — Porch, iron gate & Mang Brian's chilling letter!
// ============================================================================
export function buildFrontGateNoteSet(guard) {
  const g = new THREE.Group();
  g.name = 'front_gate_note';
  const sky = buildSkyBackdrop('moonlit_night');
  g.add(sky);

  const street = new THREE.Mesh(new THREE.PlaneGeometry(24, 4.4), makeSubtleAsphaltMat(4, 1.5, '#2b2f38'));
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0, 2.8); street.receiveShadow = true; g.add(street);
  const walk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 5.2), makeConcreteMat('#7f7a70', [2, 3]));
  walk.position.set(0, 0.03, -1.8); walk.receiveShadow = true; g.add(walk);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(24, 10.5), makeGrassMat('#223322', '#141f14', '#314830', [6, 4]));
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, 0.005, -4.8); lawn.receiveShadow = true; g.add(lawn);

  // Dad's house porch "24" with ajar recessed front door + warm porch spill pool
  const wall = new THREE.Mesh(new THREE.BoxGeometry(8.8, 4.8, 3.2), makePlasterMat(0x8e8679, 2, 2));
  wall.position.set(0, 2.4, -6.2); wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
  guard.registerSolid(wall, 'dad_house_wall', { set: 'front_gate_note', margin: 0.05 });

  const dadWain = new THREE.Mesh(new THREE.BoxGeometry(8.84, 0.90, 0.06), makeConcreteMat('#6e685f', [4, 1]));
  dadWain.position.set(0, 0.45, -4.58); g.add(dadWain);

  const frontDoor = buildSwingDoor({ w: 1.40, h: 2.84, woodHex: 0x6b3e26, knobHex: 0xd4af37, withRecess: true, swingOut: true });
  frontDoor.position.set(-0.20, 0.14, -4.55);
  frontDoor.userData.setOpenAngle(0.32);
  g.add(frontDoor);
  guard.registerDoor(frontDoor, 'dad_front_door', { set: 'front_gate_note' });

  const plaque = makePlaque('24', '#1d3246', '#f7e5a8');
  plaque.position.set(1.02, 2.52, -4.55); g.add(plaque);

  const porchBulb = buildPracticalBulb([-0.20, 3.68, -3.75], { radius: 0.11, color: 0xffc97a, intensity: 5.0, distance: 10.5, cordHeight: 0.68 });
  g.add(porchBulb);
  g.add(buildLightPoolDecal([-0.15, 0.07, -3.45], { radius: 2.2, colorHex: '#ffc97a', opacity: 0.24 }));

  // Foreground iron gate & concrete brick pillars (sightline-safe height!)
  const ironMat = makeMetalMat(0x20262e, 0.45, 0.72);
  const pillarMat = makeConcreteMat('#6e685f', [1, 2]);
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.42, 0.42), pillarMat);
  pillarL.position.set(-1.32, 0.71, -0.35); pillarL.castShadow = true; pillarL.receiveShadow = true; g.add(pillarL);
  const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.42, 0.42), pillarMat);
  pillarR.position.set(1.32, 0.71, -0.35); pillarR.castShadow = true; pillarR.receiveShadow = true; g.add(pillarR);
  guard.registerSolid(pillarL, 'gate_pillar_L', { set: 'front_gate_note', margin: 0.03 });
  guard.registerSolid(pillarR, 'gate_pillar_R', { set: 'front_gate_note', margin: 0.03 });

  const capR = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.08, 0.50), makeConcreteMat('#857e73', [1, 1]));
  capR.position.set(1.32, 1.46, -0.35); capR.userData.surfaceY = 1.50; g.add(capR);

  // Delicate low wrought-iron gate bars spanning between pillars (keeps Dad readable behind gate!)
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.05, 0.05), ironMat);
  railTop.position.set(0, 1.12, -0.35); g.add(railTop);
  const railBot = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.05, 0.05), ironMat);
  railBot.position.set(0, 0.22, -0.35); g.add(railBot);
  for (let bx = -0.98; bx <= 0.98; bx += 0.28) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.02, 6), ironMat);
    bar.position.set(bx, 0.68, -0.35); g.add(bar);
  }

  // HERO PROP (S20–S22): Readable folded letter from Mang Brian!
  const brianNote = buildReadableProp({
    kind: 'letter',
    title: 'PARA SA\'YO',
    body: 'Huwag mo na siyang...',
    accentHex: '#7f1d1d',
  });
  brianNote.name = 'brian_chilling_note';
  brianNote.position.set(1.32, 1.65, -0.30);
  brianNote.rotation.set(-0.25, -0.18, 0.05);
  g.add(brianNote);

  const motes = buildAmbientMotes(26, 0xd4e2f7, { x: 8, y: 4.5, z: 6 });
  g.add(motes);

  setup25DSet(g, { isInterior: false });
  g.userData.brianNote = brianNote;
  g.userData.noteRestPos = [1.32, 1.65, -0.30];
  g.userData.noteRestRot = [-0.25, -0.18, 0.05];
  g.userData.updateAmbient = (t, rawU) => {
    sky.position.x = Math.sin(t * 0.05) * 0.20;
    porchBulb.userData.update(t);
    motes.update(t, rawU);
  };
  return g;
}
