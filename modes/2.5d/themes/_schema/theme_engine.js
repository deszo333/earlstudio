/**
 * Earl Studio (2.5D Mode) — Shared Parametric Theme Engine (v3)
 *
 * DRY architectural & environment builder driven by Theme Pack manifests + texture bundles.
 * Eliminates copy-pasting giant architecture files across themes while guaranteeing:
 *   1. E3 architectural richness (wainscot plinth, porch columns, railings, roof fascia/gutter,
 *      window sills/shutters/mullions, recessed dark-interior swing doorway, warm porch spill pool).
 *   2. Zero sunken feet (F-010): raised porch slabs auto-register via guard.registerWalkableSurface().
 *   3. Zero door-recess bugs: swing doors auto-build with interior recess & guard.registerDoor().
 *   4. Zero flat solid colors: every mesh uses guaranteed PBR map + bumpMap textures.
 */
import * as THREE from '../../../../engine/web/vendor/three.module.js';
import {
  makeCanvasPBR,
  buildPracticalBulb,
  buildLightPoolDecal,
} from '../../engine/web/core/env_25d_helpers.js';
import {
  buildSwingDoor,
  buildDetailedWindow,
  buildFence,
  buildCeilingWithPortal,
} from '../../engine/web/core/props_25d_kit.js';
import {
  makeSmoothMattePlasterMat,
  makePlywoodListonCeilingMat,
} from '../../engine/web/core/lighting_engine_25d.js';
import {
  makeTileFloorMat,
  makeWainscotMat,
  makeWoodMat,
} from '../../../../engine/web/core/pbr_textures.js';

function makePlaqueMat(text, bgHex = '#23303d', fgHex = '#f5ecd9', borderHex = '#d6b676') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = fgHex;
    ctx.font = 'bold 124px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(text), w * 0.5, h * 0.54);
  }, { w: 256, h: 160, roughness: 0.7, bumpScale: 0.01, clamp: true });
}

/**
 * Build a complete E3-rich Philippine house facade with raised porch, columns, railings,
 * wainscot plinth, roof overhang/fascia/gutter, shutters, recessed swing door, and porch spill light.
 */
export function buildThemeHouseFacade(textures, guard, {
  set = 'exterior',
  stories = 1, // 1 | 2 (true 2-story facade support — eliminates floating fake upper windows, F-012!)
  houseX = 0,
  wallZ = -4.2,
  wallWidth = 9.4,
  wallHeight = null,
  porchDepth = 2.1,
  porchHeight = 0.22,
  porchWidth = 8.4,
  doorOffsetX = -0.95,
  doorWidth = 1.24,
  doorHeight = 2.68,
  withWindow = true, // set false when mounting a custom buildWindowActorFrame() on the facade!
  windowOffsetX = 1.85,
  windowWidth = 1.85,
  windowHeight = 1.48,
  windowCurvedCurtain = true,
  windowMissingCurtain = false,
  windowGlowHex = '#ffe2a6',
  windowGlowIntensity = 0.72,
  windowShutters = true,
  upperWindowOffsetX = 1.65,
  withUpperWindow = true,
  houseNumber = '26',
  plaqueOffsetX = 0.32,
  withColumns = true,
  withRailings = true,
  withPorchBulb = true,
  bulbIntensity = 4.6,
  railingGapX = [-1.65, 0.25], // clear walkway opening in front of doorway & steps
  isBarrio = false,
} = {}) {
  const isTwoStory = stories >= 2;
  const effWallH = wallHeight ?? (isTwoStory ? 7.45 : 4.9);
  const grp = new THREE.Group();
  grp.name = `${set}_house_facade`;
  const frontWallZ = wallZ;
  const porchFrontZ = wallZ + porchDepth;

  // 1. Main Facade Wall
  const wall = new THREE.Mesh(new THREE.BoxGeometry(wallWidth, effWallH, 0.44), textures.wall);
  wall.position.set(houseX, effWallH * 0.5, frontWallZ - 0.22);
  wall.name = `${set}_facade_wall`;
  grp.add(wall);
  if (guard) guard.registerSolid(wall, `${set}_facade_wall`, { set, margin: 0.04 });

  // 2. Wainscot / Baseboard Plinth Band (breaks up flat stucco & catches warm/cool bounce!)
  const wainH = isBarrio ? 1.15 : 0.92;
  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(wallWidth + 0.04, wainH, 0.06), textures.wainscot);
  wainscot.position.set(houseX, porchHeight + wainH * 0.5, frontWallZ + 0.01);
  wainscot.name = `${set}_wainscot`;
  grp.add(wainscot);

  const wainCap = new THREE.Mesh(new THREE.BoxGeometry(wallWidth + 0.08, 0.08, 0.09), textures.trim);
  wainCap.position.set(houseX, porchHeight + wainH + 0.03, frontWallZ + 0.02);
  grp.add(wainCap);

  // Corner pilasters for architectural framing
  for (const sx of [-1, 1]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.24, effWallH, 0.09), textures.trim);
    pil.position.set(houseX + sx * (wallWidth * 0.5 - 0.12), effWallH * 0.5, frontWallZ + 0.02);
    grp.add(pil);
  }

  // Optional 2nd-story horizontal concrete belt-course trim & lower porch awning roof
  const porchRoofY = isTwoStory ? 4.05 : effWallH;
  if (isTwoStory) {
    const belt = new THREE.Mesh(new THREE.BoxGeometry(wallWidth + 0.18, 0.18, 0.14), textures.trim);
    belt.position.set(houseX, 3.92, frontWallZ + 0.05);
    grp.add(belt);
  }

  // 3. Pitched Roof Overhang + Fascia Board + Gutter
  const roofDepth = porchDepth + 1.15;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(wallWidth + 0.9, 0.26, roofDepth), textures.roof);
  roof.position.set(houseX, porchRoofY - 0.08, frontWallZ + porchDepth * 0.5 + 0.12);
  roof.rotation.x = 0.21;
  roof.name = `${set}_roof`;
  grp.add(roof);

  if (isTwoStory) {
    const topRoof = new THREE.Mesh(new THREE.BoxGeometry(wallWidth + 0.9, 0.26, 2.2), textures.roof);
    topRoof.position.set(houseX, effWallH - 0.06, frontWallZ + 0.35);
    topRoof.rotation.x = 0.20;
    grp.add(topRoof);
  }

  // Trim fascia & gutter along front overhang edge
  const fasciaZ = frontWallZ + porchDepth + 0.52;
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(wallWidth + 0.92, 0.18, 0.08), textures.trim);
  fascia.position.set(houseX, porchRoofY - 0.34, fasciaZ);
  grp.add(fascia);

  if (!isBarrio) {
    const gutter = new THREE.Mesh(new THREE.BoxGeometry(wallWidth + 0.96, 0.09, 0.11), textures.metal);
    gutter.position.set(houseX, porchRoofY - 0.42, fasciaZ + 0.06);
    grp.add(gutter);
    // Downspout on far right corner
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, porchRoofY - 0.5, 8), textures.metal);
    spout.position.set(houseX + wallWidth * 0.5 - 0.06, (porchRoofY - 0.5) * 0.5, frontWallZ + 0.14);
    grp.add(spout);
  }

  // 4. Raised Porch Slab (auto-registered as WALKABLE SURFACE so feet NEVER sink — F-010!)
  const porch = new THREE.Mesh(new THREE.BoxGeometry(porchWidth, porchHeight, porchDepth), textures.porch);
  porch.position.set(houseX, porchHeight * 0.5, frontWallZ + porchDepth * 0.5);
  porch.name = `${set}_porch_slab`;
  grp.add(porch);
  if (guard) {
    guard.registerWalkableSurface(porch, `${set}_porch_slab`, {
      set,
      topY: porchHeight,
      rampEdge: 0.30,
      padXZ: 0.06,
    });
  }

  // Contrasting front porch edge nosing + concrete/wood entry step
  const nosing = new THREE.Mesh(new THREE.BoxGeometry(porchWidth + 0.04, 0.055, 0.07), textures.trim);
  nosing.position.set(houseX, porchHeight - 0.02, porchFrontZ + 0.01);
  grp.add(nosing);

  const stepCenterX = houseX + (railingGapX[0] + railingGapX[1]) * 0.5;
  const stepW = Math.max(1.4, railingGapX[1] - railingGapX[0] + 0.15);
  const step = new THREE.Mesh(new THREE.BoxGeometry(stepW, porchHeight * 0.5, 0.46), textures.porch);
  step.position.set(stepCenterX, porchHeight * 0.25, porchFrontZ + 0.22);
  step.name = `${set}_porch_step`;
  grp.add(step);
  if (guard) {
    guard.registerWalkableSurface(step, `${set}_porch_step`, {
      set,
      topY: porchHeight * 0.5,
      rampEdge: 0.20,
      padXZ: 0.04,
    });
  }

  // 5. Porch Columns & Railings (outer corners only by default to keep center sightlines & plaque 100% clear!)
  const colPositions = [
    houseX - porchWidth * 0.5 + 0.24,
    houseX + porchWidth * 0.5 - 0.24,
  ];
  const colH = porchRoofY - 0.38 - porchHeight;
  if (withColumns) {
    for (const cx of colPositions) {
      const colGeo = isBarrio
        ? new THREE.CylinderGeometry(0.08, 0.09, colH, 10)
        : new THREE.BoxGeometry(0.18, colH, 0.18);
      const col = new THREE.Mesh(colGeo, isBarrio ? textures.wood : textures.trim);
      col.position.set(cx, porchHeight + colH * 0.5, porchFrontZ - 0.16);
      grp.add(col);
      if (!isBarrio) {
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 0.28), textures.wainscot);
        plinth.position.set(cx, porchHeight + 0.24, porchFrontZ - 0.16);
        grp.add(plinth);
      }
    }
  }

  if (withRailings) {
    const railH = 0.78;
    const segments = [];
    const leftEdge = houseX - porchWidth * 0.5 + 0.26;
    const rightEdge = houseX + porchWidth * 0.5 - 0.26;
    const gapL = houseX + railingGapX[0];
    const gapR = houseX + railingGapX[1];
    if (gapL - leftEdge > 0.55) segments.push([leftEdge, gapL]);
    if (rightEdge - gapR > 0.55) segments.push([gapR, rightEdge]);

    for (const [x0, x1] of segments) {
      const sw = x1 - x0;
      const sx = (x0 + x1) * 0.5;
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.07, 0.08), textures.wood);
      topRail.position.set(sx, porchHeight + railH, porchFrontZ - 0.16);
      grp.add(topRail);
      const botRail = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.055, 0.06), textures.wood);
      botRail.position.set(sx, porchHeight + 0.12, porchFrontZ - 0.16);
      grp.add(botRail);
      const numBal = Math.max(2, Math.floor(sw / 0.24));
      for (let i = 1; i < numBal; i++) {
        const bx = x0 + (i / numBal) * sw;
        const bal = new THREE.Mesh(
          isBarrio ? new THREE.CylinderGeometry(0.022, 0.022, railH - 0.12, 6) : new THREE.BoxGeometry(0.042, railH - 0.12, 0.042),
          isBarrio ? textures.wood : textures.trim,
        );
        bal.position.set(bx, porchHeight + 0.12 + (railH - 0.12) * 0.5, porchFrontZ - 0.16);
        grp.add(bal);
      }
    }
  }

  // 6. Recessed Swing Doorway (F-010: dark interior recess + outward swing + registered in guard!)
  const door = buildSwingDoor({
    width: doorWidth,
    height: doorHeight,
    woodHex: isBarrio ? '#5e3d24' : '#6c482f',
    trimHex: isBarrio ? '#3e2918' : '#d8d0c0',
    withRecess: true,
    swingOut: true,
    recessDepth: 0.72,
  });
  door.position.set(houseX + doorOffsetX, porchHeight, frontWallZ + 0.03);
  door.name = `${set}_front_door`;
  grp.add(door);
  if (guard) {
    guard.registerDoor(door, `${set}_front_door`, { set });
  }

  // 7. Detailed Ground-Floor Window (optional: set withWindow: false when mounting buildWindowActorFrame!)
  let win = null;
  if (withWindow) {
    win = buildDetailedWindow({
      w: windowWidth,
      h: windowHeight,
      curtainBase: isBarrio ? '#e8d9be' : '#ece6da',
      curtainStripe: isBarrio ? '#a8764c' : '#8aaac4',
      lace: !isBarrio && windowCurvedCurtain && !windowMissingCurtain,
      glassAlpha: windowMissingCurtain ? 0.15 : 0.58,
      frameHex: isBarrio ? 0x4d321d : 0xd8d0c0,
    });
    win.position.set(houseX + windowOffsetX, porchHeight + 1.65, frontWallZ + 0.05);
    win.name = `${set}_front_window`;
    win.userData.isWindowProp = true;
    grp.add(win);

    if (windowShutters) {
      const shW = 0.34;
      for (const sx of [-1, 1]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(shW, windowHeight + 0.04, 0.045), textures.shutter);
        sh.position.set(
          houseX + windowOffsetX + sx * (windowWidth * 0.5 + shW * 0.5 + 0.04),
          porchHeight + 1.65,
          frontWallZ + 0.06,
        );
        grp.add(sh);
      }
    }
  }

  // Optional 2nd-story window (cleanly above belt-course — zero overlap with ground floor!)
  let upperWin = null;
  if (isTwoStory && withUpperWindow) {
    upperWin = buildDetailedWindow({
      w: windowWidth,
      h: windowHeight * 0.96,
      curtainBase: isBarrio ? '#e8d9be' : '#f4efe4',
      curtainStripe: isBarrio ? '#a8764c' : '#c48f9c',
      lace: !isBarrio,
      glassAlpha: 0.45,
      frameHex: isBarrio ? 0x4d321d : 0xd8d0c0,
    });
    upperWin.position.set(houseX + upperWindowOffsetX, 5.45, frontWallZ + 0.05);
    upperWin.name = `${set}_upper_window`;
    upperWin.userData.isWindowProp = true;
    grp.add(upperWin);
  }

  // 8. House Number Plaque
  let plaque = null;
  if (houseNumber) {
    plaque = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.03), makePlaqueMat(houseNumber));
    plaque.position.set(houseX + plaqueOffsetX, porchHeight + 2.15, frontWallZ + 0.04);
    plaque.name = `${set}_house_plaque`;
    grp.add(plaque);
  }

  // 9. Warm Practical Porch Bulb + Ground Spill Light Pool Decal
  let bulb = null;
  let lightPool = null;
  if (withPorchBulb) {
    bulb = buildPracticalBulb([houseX + doorOffsetX + 0.15, porchHeight + doorHeight + 0.38, frontWallZ + 0.55], {
      radius: 0.095,
      color: 0xffc878,
      intensity: bulbIntensity,
      distance: 10.5,
      cordHeight: 0.22,
    });
    grp.add(bulb);
    lightPool = buildLightPoolDecal([houseX + doorOffsetX + 0.25, porchHeight + 0.016, frontWallZ + 0.95], {
      radius: 2.35,
      colorHex: '#ffc97a',
      opacity: 0.26,
    });
    grp.add(lightPool);
  }

  grp.userData = {
    door,
    porch,
    porchTopY: porchHeight,
    porchFrontZ,
    wallZ: frontWallZ,
    stories: isTwoStory ? 2 : 1,
    bulb,
    lightPool,
    window: win,
    upperWindow: upperWin,
    plaque,
  };
  return grp;
}

/**
 * Build cohesive ground (road + curb + lawn + front walkway) driven by theme textures.
 */
export function buildThemeGround(textures, {
  set = 'exterior',
  roadZ = 2.6,
  roadDepth = 5.4,
  lawnZ = -2.8,
  lawnDepth = 6.2,
  walkwayX = -0.75,
  walkwayWidth = 1.45,
  walkwayZStart = -2.2,
  walkwayZEnd = 0.55,
  width = 26,
  withCurb = true,
} = {}) {
  const grp = new THREE.Group();
  grp.name = `${set}_ground`;

  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(width, lawnDepth), textures.lawn);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(0, 0, lawnZ);
  grp.add(lawn);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(width, roadDepth), textures.road);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.004, roadZ);
  grp.add(road);

  if (withCurb) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(width, 0.10, 0.24), textures.curb);
    curb.position.set(0, 0.05, roadZ - roadDepth * 0.5 + 0.05);
    grp.add(curb);
  }

  const walkLen = Math.max(0.5, walkwayZEnd - walkwayZStart);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(walkwayWidth, walkLen), textures.walkway);
  walk.rotation.x = -Math.PI / 2;
  walk.position.set(walkwayX, 0.012, (walkwayZStart + walkwayZEnd) * 0.5);
  grp.add(walk);

  return grp;
}

/**
 * Build sightline-safe perimeter fence (height strictly <= 1.40m) registered in spatial guard.
 */
export function buildThemeFence(textures, guard, {
  set = 'exterior',
  x = 0,
  z = -0.35,
  length = 8.4,
  height = 1.08,
  style = 'concrete_picket', // 'concrete_picket' | 'wood_plank' | 'bamboo'
  gapRange = null, // optional [gapX0, gapX1] for gate opening
} = {}) {
  const safeH = Math.min(1.40, Math.max(0.65, height));
  const grp = new THREE.Group();
  grp.name = `${set}_fence`;

  const spans = [];
  if (gapRange && gapRange.length === 2) {
    const leftEnd = x - length * 0.5;
    const rightEnd = x + length * 0.5;
    if (gapRange[0] - leftEnd > 0.35) spans.push([leftEnd, gapRange[0]]);
    if (rightEnd - gapRange[1] > 0.35) spans.push([gapRange[1], rightEnd]);
  } else {
    spans.push([x - length * 0.5, x + length * 0.5]);
  }

  for (let idx = 0; idx < spans.length; idx++) {
    const [x0, x1] = spans[idx];
    const spanLen = x1 - x0;
    const cx = (x0 + x1) * 0.5;
    let seg;
    if (style === 'bamboo') {
      seg = new THREE.Group();
      const postCount = Math.max(2, Math.floor(spanLen / 0.16));
      for (let i = 0; i < postCount; i++) {
        const px = -spanLen * 0.5 + (i + 0.5) * (spanLen / postCount);
        const hVar = safeH * (0.94 + ((i * 7) % 5) * 0.025);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, hVar, 7), textures.fence);
        pole.position.set(px, hVar * 0.5, 0);
        seg.add(pole);
      }
      for (const ry of [safeH * 0.28, safeH * 0.76]) {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, spanLen, 7), textures.wood);
        rail.rotation.z = Math.PI / 2;
        rail.position.set(0, ry, 0.03);
        seg.add(rail);
      }
      seg.position.set(cx, 0, z);
    } else {
      seg = buildFence({
        length: spanLen,
        height: safeH,
        style: style === 'wood_plank' ? 'wood' : 'picket',
        colorHex: style === 'wood_plank' ? '#7a593d' : '#ded6c7',
      });
      seg.position.set(cx, 0, z);
    }
    seg.name = `${set}_fence_seg_${idx}`;
    grp.add(seg);
    if (guard) {
      guard.registerSolid(seg, seg.name, { set, margin: 0.02 });
    }
  }
  return grp;
}

/**
 * Reusable Enclosed PH Interior Room Shell (Engine v5 — promotes EP03 room architecture!).
 * Defaults to clean smooth matte plaster (ZERO underwater caustics!) + authentic PH plywood &
 * hardwood `liston` ceiling (ZERO commercial office drop-ceilings!), optional punched ceiling
 * portal cutout (`buildCeilingWithPortal`), wainscot/chair-rail/crown trim, enclosed `+Z` wall,
 * and automatic `guard.registerSolid()` for back and side walls!
 */
export function buildInteriorRoomShell(guard, {
  set = 'interior_room',
  width = 11,
  depth = 13,
  height = 3.85,
  centerZ = 0.5,
  backWallZ = -3.7,
  sideWallX = 4.6,
  plusZWallZ = 6.4,
  wallHex = 0x8c7b65,
  wallEmissiveLift = 0.10,
  wallAgedSpeckles = true,
  wallMat = null,
  ceilingPanelHex = '#b8a586',
  ceilingBattenHex = '#3c2617',
  ceilingMat = null,
  portalCutout = null, // optional { x, z, w, d } -> auto-builds 4-panel punched portal ceiling!
  floorType = 'tile', // 'tile' | 'wood'
  floorHex = 0xc0b098,
  floorGroutHex = 0x766756,
  floorRepeat = [6, 6],
  floorMat = null,
  withWainscot = true,
  withSideWainscot = false,
  wainscotH = 1.08,
  wainscotHex = 0x4b3322,
  withChairRail = true,
  withCrown = false,
  trimHex = 0x3a2415,
} = {}) {
  const grp = new THREE.Group();
  grp.name = `${set}_room_shell`;

  // 1. Ceiling (standard plywood+liston OR punched 4-panel portal cutout!)
  const cMat = ceilingMat || makePlywoodListonCeilingMat({
    panelHex: ceilingPanelHex,
    battenHex: ceilingBattenHex,
    rx: 3,
    ry: 3,
  });
  let ceilingObj;
  if (portalCutout) {
    ceilingObj = buildCeilingWithPortal({
      roomW: width,
      roomD: depth,
      centerZ,
      ceilingY: height,
      portalX: portalCutout.x ?? 0,
      portalZ: portalCutout.z ?? -1.65,
      portalW: portalCutout.w ?? 1.24,
      portalD: portalCutout.d ?? 1.18,
      ceilingMat: cMat,
    });
  } else {
    ceilingObj = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), cMat);
    ceilingObj.rotation.x = Math.PI / 2;
    ceilingObj.position.set(0, height, centerZ);
    ceilingObj.userData.isCeiling = true;
    ceilingObj.name = `${set}_plywood_liston_ceiling`;
  }
  grp.add(ceilingObj);

  // 2. Floor
  const fMat = floorMat || (
    floorType === 'wood'
      ? makeWoodMat(floorHex, floorRepeat[0], floorRepeat[1])
      : makeTileFloorMat(floorHex, floorGroutHex, floorRepeat[0], floorRepeat[1])
  );
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), fMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = centerZ;
  floor.receiveShadow = true;
  floor.name = `${set}_floor`;
  grp.add(floor);

  // 3. Matte Plaster Walls + Optional Wainscot, Chair Rail & Crown Molding
  const wMat = wallMat || makeSmoothMattePlasterMat(wallHex, 2, 2, {
    emissiveLift: wallEmissiveLift,
    agedSpeckles: wallAgedSpeckles,
  });
  const wainMat = withWainscot ? makeWainscotMat(wainscotHex, 4, 1) : null;
  const trimWood = (withChairRail || withCrown) ? makeWoodMat(trimHex, 3, 1) : null;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.24), wMat);
  backWall.position.set(0, height * 0.5, backWallZ);
  backWall.receiveShadow = true;
  backWall.name = `${set}_back_wall`;
  grp.add(backWall);
  if (guard) guard.registerSolid(backWall, `${set}_back_wall`, { set, margin: 0.05 });

  if (withWainscot && wainMat) {
    const backWain = new THREE.Mesh(new THREE.BoxGeometry(width, wainscotH, 0.28), wainMat);
    backWain.position.set(0, wainscotH * 0.5, backWallZ + 0.06);
    grp.add(backWain);
  }
  if (withChairRail && trimWood) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.075, 0.32), trimWood);
    rail.position.set(0, wainscotH + 0.02, backWallZ + 0.08);
    grp.add(rail);
  }
  if (withCrown && trimWood) {
    const crown = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, 0.32), trimWood);
    crown.position.set(0, height - 0.07, backWallZ + 0.08);
    grp.add(crown);
  }

  for (const sx of [-sideWallX, sideWallX]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, height, depth), wMat);
    sw.position.set(sx, height * 0.5, centerZ);
    sw.receiveShadow = true;
    sw.name = `${set}_side_${sx > 0 ? 'R' : 'L'}`;
    grp.add(sw);
    if (withWainscot && withSideWainscot && wainMat) {
      const swWain = new THREE.Mesh(new THREE.BoxGeometry(0.28, wainscotH, depth), wainMat);
      swWain.position.set(sx - Math.sign(sx) * 0.04, wainscotH * 0.5, centerZ);
      grp.add(swWain);
    }
    if (guard) guard.registerSolid(sw, sw.name, { set, margin: 0.05 });
  }

  const plusZWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.24), wMat);
  plusZWall.position.set(0, height * 0.5, plusZWallZ);
  plusZWall.name = `${set}_plus_z_wall`;
  grp.add(plusZWall);

  grp.userData = { ceiling: ceilingObj, floor, backWall, plusZWall, height, backWallZ };
  return grp;
}
