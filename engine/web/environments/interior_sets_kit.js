import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import {
  makePlasterMat,
  makeWoodMat,
  makeWainscotMat,
  makeTileFloorMat,
  makeConcreteMat,
  makeCorrugatedMat,
  makeFabricMat,
  makeAcousticCeilingMat,
  makeRugMat,
  makeMetalMat,
  makeGlassMat,
  makeFoliageMat,
  makeTerracottaMat,
  makeSoilMat,
  makeCeramicMat,
  makeLeatherMat,
  makePaperMat,
  makeEmissiveSolidMat,
  makeDecalMat,
  makeLampshadeMat,
  makeClockFaceTex,
  makeFramedArtTex,
  makeSignTex,
  makePaperPrintTex,
  makeLaptopScreenTex,
  makeKeyboardTex,
  makeShoppingBagTex,
  makeShoeBoxTex,
  makeCityMonitorTex,
  makeWindowExteriorTex,
  makeGuitarTopTex,
  makeDoormatTex,
  makeTVScreenTex,
  enableSetShadows,
} from '../core/pbr_textures.js';

/**
 * Earl Studio — A-Tier Masterpiece Living Interior & Porch Sets Kit (v4).
 *
 * ZERO plain solid-color structural or prop materials: every wall, floor, ceiling,
 * trim, curtain, window, furniture piece, sign, and prop uses cached procedural
 * Canvas2D PBR textures (`map` + `bumpMap` + `roughnessMap`) calibrated to harmonize
 * with locked matte `r6_v4` characters.
 *
 * Every set calls `enableSetShadows(group)` and exposes `group.userData.updateAmbient(t, rawU, ctx)`.
 */

// Tiny shared procedural canvas texture for soft steam puffs (no flat solid circles)
function makeSoftPuffMat(hex = '#f1f5f9', opacity = 0.24) {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, hex);
  g.addColorStop(0.55, hex);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

function makeGlowStreakMat(hex = '#fff3c4', opacity = 0.72, vertical = false) {
  const c = document.createElement('canvas');
  c.width = vertical ? 32 : 128;
  c.height = vertical ? 128 : 32;
  const ctx = c.getContext('2d');
  const g = vertical
    ? ctx.createLinearGradient(0, 0, 0, 128)
    : ctx.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, hex);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

function makeSteamWisps(count = 6, colorHex = '#f8fafc', maxH = 0.55, scale = 0.14) {
  const grp = new THREE.Group();
  grp.userData.isMote = true;
  const mat = makeSoftPuffMat(colorHex, 0.26);
  const geo = new THREE.PlaneGeometry(scale, scale);
  const puffs = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.userData.noShadow = true;
    grp.add(m);
    puffs.push({ m, phase: i / count, driftX: ((i % 3) - 1) * 0.04, driftZ: (((i * 2) % 3) - 1) * 0.03 });
  }
  grp.userData.update = (t) => {
    for (const p of puffs) {
      const u = (t * 0.42 + p.phase) % 1;
      p.m.position.set(
        Math.sin(t * 1.9 + p.phase * 6.28) * 0.035 + p.driftX * u,
        u * maxH,
        Math.cos(t * 1.5 + p.phase * 6.28) * 0.025 + p.driftZ * u,
      );
      const s = 0.65 + u * 1.35;
      p.m.scale.set(s, s * 1.1, s);
      p.m.rotation.z = t * 0.5 + p.phase * 4;
    }
  };
  return grp;
}

function addBaseboard(parent, w, d, x, z, y = 0.09, hex = '#4f3524') {
  const mat = makeWoodMat(hex, { planks: 2, repeat: [Math.max(1, Math.round(w / 2)), 1] });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, d), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

function addCrownMolding(parent, w, d, x, z, y = 5.95, hex = '#e9e2d4') {
  const mat = makeWoodMat(hex, { planks: 2, repeat: [Math.max(1, Math.round(w / 2)), 1] });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

function makeOutletOrSwitch(variant = 'outlet') {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(
    new RoundedBoxGeometry(0.16, 0.24, 0.025, 2, 0.006),
    makeDecalMat(makePaperPrintTex(variant), { roughness: 0.65 }),
  );
  g.add(plate);
  return g;
}

function makeMugMesh(hex = '#f1f5f9', coasterHex = '#7c5335') {
  const g = new THREE.Group();
  const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.12, 0.016, 16), makeWoodMat(coasterHex, { planks: 3 }));
  coaster.position.y = 0.008;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.076, 0.18, 18), makeCeramicMat(hex));
  body.position.y = 0.106;
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.078, 16), makeLeatherMat('#2a1810'));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.186;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.014, 8, 16, Math.PI * 1.15), makeCeramicMat(hex));
  handle.position.set(0.082, 0.11, 0);
  handle.rotation.z = -Math.PI * 0.55;
  g.add(coaster, body, coffee, handle);
  return g;
}

function makeSlippersPair(hex = '#1d4ed8') {
  const g = new THREE.Group();
  const soleMat = makeFabricMat(hex, { pattern: 'weave' });
  const strapMat = makeFabricMat('#f8fafc', { pattern: 'weave' });
  [-0.12, 0.12].forEach((ox, i) => {
    const s = new THREE.Group();
    const sole = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.032, 0.30, 2, 0.012), soleMat);
    sole.position.y = 0.016;
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 12, Math.PI), strapMat);
    strap.position.set(0, 0.03, 0.04);
    strap.rotation.y = Math.PI * 0.0;
    s.add(sole, strap);
    s.position.set(ox, 0, i === 0 ? 0.02 : -0.02);
    s.rotation.y = i === 0 ? 0.18 : -0.14;
    g.add(s);
  });
  return g;
}

function tickClock(clockHandles, t, baseHour = -0.35, baseMin = -1.1) {
  if (!clockHandles) return;
  clockHandles.secondHand.rotation.z = -(Math.floor(t) * (Math.PI * 2 / 60)) - (t % 1) * 0.04;
  clockHandles.minuteHand.rotation.z = baseMin - t * 0.008;
  clockHandles.hourHand.rotation.z = baseHour - t * 0.0006;
}

// =========================================================================
// SHARED DETAILED HERO PROPS
// =========================================================================

function makeClockMesh(hourAngle = -0.3, minAngle = -0.8, variant = 'home') {
  const g = new THREE.Group();
  const rimMat = variant === 'office' ? makeMetalMat('#334155', { roughnessVal: 120 }) : makeWoodMat('#4a3222', { planks: 3 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.045, 12, 32), rimMat);
  rim.position.z = 0.025;
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 28), rimMat);
  back.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.39, 32),
    makeDecalMat(makeClockFaceTex(variant), { roughness: 0.45 }),
  );
  face.position.z = 0.038;

  // Center-pivoted hands so rotation.z sweeps around exact dial center!
  const hourHand = new THREE.Group();
  hourHand.position.z = 0.048;
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.21, 0.015), makeMetalMat('#111827', { roughnessVal: 140 }));
  hBar.position.y = 0.08;
  hourHand.add(hBar);
  hourHand.rotation.z = hourAngle;

  const minuteHand = new THREE.Group();
  minuteHand.position.z = 0.056;
  const mBar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.29, 0.012), makeMetalMat('#1e293b', { roughnessVal: 130 }));
  mBar.position.y = 0.12;
  minuteHand.add(mBar);
  minuteHand.rotation.z = minAngle;

  const secondHand = new THREE.Group();
  secondHand.position.z = 0.064;
  const sBar = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.34, 0.008), makeMetalMat('#dc2626', { roughnessVal: 130 }));
  sBar.position.y = 0.11;
  secondHand.add(sBar);

  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.026, 12), makeMetalMat('#d4a359', { roughnessVal: 95 }));
  pin.rotation.x = Math.PI / 2;
  pin.position.z = 0.062;

  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.39, 32), makeGlassMat({ color: '#ffffff', opacity: 0.12 }));
  glass.position.z = 0.072;

  g.add(back, rim, face, hourHand, minuteHand, secondHand, pin, glass);
  g.userData.clockHandles = { hourHand, minuteHand, secondHand };
  return g;
}

function makeCurvedLeafGeometry(len = 0.65, width = 0.22) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(width * 0.62, len * 0.34, 0, len);
  shape.quadraticCurveTo(-width * 0.62, len * 0.34, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = y / len;
    // Gentle outward arch + slight central V-fold crease
    const arch = Math.sin(u * Math.PI) * 0.12 + u * u * 0.16;
    const crease = Math.abs(x) * 0.18;
    pos.setZ(i, arch - crease);
  }
  geo.computeVertexNormals();
  // Normalize UVs to [0,1] for leaf vein texture
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) / width) + 0.5, pos.getY(i) / len);
  }
  uv.needsUpdate = true;
  return geo;
}

function makePottedPlant(scale = 1.0, potHex = '#a45534') {
  const g = new THREE.Group();
  const terraMat = makeTerracottaMat(potHex);
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.055, 18), terraMat);
  saucer.position.y = 0.028;
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.44, 18), terraMat);
  pot.position.y = 0.26;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.036, 10, 20), terraMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.47;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.28, 0.05, 16), makeSoilMat());
  soil.position.y = 0.455;
  g.add(saucer, pot, rim, soil);

  const leafGroup = new THREE.Group();
  leafGroup.position.y = 0.46;
  const leafMatA = makeFoliageMat('#2e6f40');
  const leafMatB = makeFoliageMat('#3d8b52');
  const stemMat = makeWoodMat('#355c32', { planks: 2 });
  const leafGeoTall = makeCurvedLeafGeometry(0.72, 0.28);
  const leafGeoMed = makeCurvedLeafGeometry(0.56, 0.24);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.2;
    const isTall = i < 5;
    const holder = new THREE.Group();
    holder.position.set(Math.cos(a) * (isTall ? 0.06 : 0.12), 0.0, Math.sin(a) * (isTall ? 0.06 : 0.12));
    holder.rotation.y = -a + Math.PI / 2;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, isTall ? 0.28 : 0.18, 6), stemMat);
    stem.position.y = isTall ? 0.12 : 0.08;
    const leaf = new THREE.Mesh(isTall ? leafGeoTall : leafGeoMed, i % 2 ? leafMatA : leafMatB);
    leaf.position.y = isTall ? 0.18 : 0.12;
    leaf.rotation.x = isTall ? 0.26 + (i % 2) * 0.12 : 0.62 + (i % 3) * 0.1;
    holder.add(stem, leaf);
    leafGroup.add(holder);
  }
  g.add(leafGroup);
  g.scale.setScalar(scale);
  g.userData.leafGroup = leafGroup;
  return g;
}

function makeFramedPicture(w = 1.2, h = 0.9, variant = 'family_sala', frameHex = '#4a3222') {
  const g = new THREE.Group();
  const fMat = makeWoodMat(frameHex, { planks: 4 });
  const thick = 0.085;
  const depth = 0.08;
  // 4 separate miter-like frame bars framing recessed art!
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, thick, depth), fMat);
  top.position.y = h / 2 - thick / 2;
  const bot = top.clone(); bot.position.y = -h / 2 + thick / 2;
  const left = new THREE.Mesh(new THREE.BoxGeometry(thick, h - thick * 2, depth), fMat);
  left.position.x = -w / 2 + thick / 2;
  const right = left.clone(); right.position.x = w / 2 - thick / 2;
  const back = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, h - 0.06, 0.03), makeWoodMat('#2b1d14'));
  back.position.z = -0.015;
  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(w - thick * 1.9, h - thick * 1.9),
    makeDecalMat(makeFramedArtTex(variant), { roughness: 0.55 }),
  );
  art.position.z = 0.012;
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(w - thick * 1.9, h - thick * 1.9),
    makeGlassMat({ color: '#ffffff', opacity: 0.11 }),
  );
  glass.position.z = 0.025;
  g.add(back, art, glass, top, bot, left, right);
  return g;
}

// =========================================================================
// SET 1: FILIPINO HOUSE INTERIOR — SALA
// =========================================================================
export function buildHouseInterior(group) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.2, 16),
    makeTileFloorMat('#d9cbb8', '#ccbba5', '#8f816f', { repeat: [6, 6] }),
  );
  floor.position.set(0, -0.1, -2.0);

  // Woven Filipino geometric rug + fringe tassels
  const rug = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.036, 3.7, 2, 0.01), makeRugMat());
  rug.position.set(0.45, 0.018, -3.25);
  const fringeMat = makeFabricMat('#e9dcc4', { pattern: 'stripe' });
  [-2.82, 2.82].forEach((fx) => {
    const fringe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 3.55), fringeMat);
    fringe.position.set(0.45 + fx, 0.008, -3.25);
    group.add(fringe);
  });

  // Back wall + beaded wainscoting + chair rail + baseboards + crown molding
  const plasterCream = makePlasterMat('#d8cbb8', { grime: 0.20, repeat: [3, 1] });
  const plasterSide = makePlasterMat('#cbbda8', { grime: 0.22, repeat: [3, 1] });
  const wainscotMat = makeWainscotMat('#6e8577', { planks: 12, repeat: [5, 1] });
  const trimWhite = makeWoodMat('#ede6d8', { planks: 2, repeat: [4, 1] });

  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 0.3), plasterCream);
  wallBack.position.set(0, 3.1, -6.4);
  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(16, 1.5, 0.34), wainscotMat);
  wainscot.position.set(0, 0.75, -6.38);
  const chairRail = new THREE.Mesh(new THREE.BoxGeometry(16, 0.13, 0.40), trimWhite);
  chairRail.position.set(0, 1.52, -6.35);

  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 14), plasterSide);
  wallL.position.set(-5.8, 3.1, -1.5);
  const wainscotL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.5, 14), wainscotMat);
  wainscotL.position.set(-5.78, 0.75, -1.5);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 14), plasterSide);
  wallR.position.set(6.2, 3.1, -1.5);
  const wainscotR = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.5, 14), wainscotMat);
  wainscotR.position.set(6.18, 0.75, -1.5);

  addBaseboard(group, 16, 0.42, 0, -6.33, 0.09, '#ebe3d5');
  addCrownMolding(group, 16, 0.44, 0, -6.32, 6.02, '#eee8dc');
  addBaseboard(group, 0.42, 14, -5.73, -1.5, 0.09, '#ebe3d5');
  addBaseboard(group, 0.42, 14, 6.13, -1.5, 0.09, '#ebe3d5');

  // Ceiling + wood beams + central ceiling light/fan fixture
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(16, 0.25, 16), makePlasterMat('#eee8dc', { grime: 0.10, repeat: [4, 4] }));
  ceiling.position.set(0, 6.2, -2.0);
  const beamMat = makeWoodMat('#5e412c', { planks: 3, repeat: [3, 1] });
  [-4.2, -0.8].forEach((bz) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(13, 0.24, 0.26), beamMat);
    beam.position.set(0.2, 5.96, bz);
    group.add(beam);
  });
  const ceilFan = new THREE.Group();
  ceilFan.position.set(0.5, 5.75, -3.1);
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.14, 16), makeMetalMat('#475569'));
  canopy.position.y = 0.24;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 10), makeMetalMat('#334155'));
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16), makeWoodMat('#4a3222'));
  hub.position.y = -0.22;
  const bladeGrp = new THREE.Group();
  bladeGrp.position.y = -0.22;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.85), makeWoodMat('#6b472d'));
    bl.position.set(Math.sin(a) * 0.56, 0, Math.cos(a) * 0.56);
    bl.rotation.y = a;
    bladeGrp.add(bl);
  }
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), makeEmissiveSolidMat(0xffe8b0, 1.35));
  globe.position.y = -0.32;
  ceilFan.add(canopy, rod, hub, bladeGrp, globe);

  // Foreground Doorway Partition + casing + switch/outlet + hinged paneled door
  const partMat = makePlasterMat('#4f605a', { grime: 0.20, repeat: [2, 1] });
  const partL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 6.2, 0.35), partMat);
  partL.position.set(-3.4, 3.1, 0.55);
  const partR = new THREE.Mesh(new THREE.BoxGeometry(4.6, 6.2, 0.35), partMat);
  partR.position.set(4.1, 3.1, 0.55);
  const partTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 0.35), partMat);
  partTop.position.set(0.35, 5.2, 0.55);
  const casingMat = makeWoodMat('#4c3220', { planks: 3 });
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.35, 0.46), casingMat);
  jambL.position.set(-1.20, 2.18, 0.55);
  const jambR = jambL.clone(); jambR.position.x = 1.88;
  const header = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.22, 0.48), casingMat);
  header.position.set(0.34, 4.28, 0.55);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.78, 0, 0.52);
  const doorMat = makeWoodMat('#5f3e28', { planks: 5, vertical: true });
  const doorPanel = new THREE.Mesh(new RoundedBoxGeometry(2.74, 4.18, 0.14, 2, 0.025), doorMat);
  doorPanel.position.set(-1.37, 2.09, 0);
  doorPivot.add(doorPanel);
  // 4 recessed stile panels on BOTH faces
  [[-0.74, 2.95], [-1.98, 2.95], [-0.74, 1.18], [-1.98, 1.18]].forEach(([px, py]) => {
    const rec = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.24, 0.175), makeWoodMat('#4a2f1d'));
    rec.position.set(px, py, 0);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.06, 0.19), makeWoodMat('#6b4830'));
    inner.position.set(px, py, 0);
    doorPivot.add(rec, inner);
  });
  // 3 brass hinges
  const brassMat = makeMetalMat('#d9aa43', { roughnessVal: 92, metalness: 0.72 });
  [0.72, 2.08, 3.45].forEach((hy) => {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.18, 10), brassMat);
    hinge.position.set(-0.02, hy, 0.09);
    doorPivot.add(hinge);
  });
  // Brass lock plate + single clean lever handle + keyhole rosette
  const lockPlate = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.34, 0.21, 2, 0.01), brassMat);
  lockPlate.position.set(-2.38, 1.92, 0);
  const leverStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.08, 10), brassMat);
  leverStem.rotation.x = Math.PI / 2;
  leverStem.position.set(-2.38, 1.96, 0.125);
  const lever = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.036, 0.042, 2, 0.01), brassMat);
  lever.position.set(-2.30, 1.96, 0.165);
  const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 10), makeMetalMat('#1f262e', { roughnessVal: 140 }));
  keyhole.rotation.x = Math.PI / 2;
  keyhole.position.set(-2.38, 1.82, 0.108);
  doorPivot.add(lockPlate, leverStem, lever, keyhole);
  doorPivot.rotation.y = 0.72;

  // Light switch + duplex outlet + tsinelas near door
  const lightSw = makeOutletOrSwitch('switch');
  lightSw.position.set(-1.68, 1.95, 0.36);
  lightSw.rotation.y = Math.PI;
  const outletBack = makeOutletOrSwitch('outlet');
  outletBack.position.set(-3.15, 0.55, -6.20);
  const slippers = makeSlippersPair('#2563eb');
  slippers.position.set(1.95, 0.01, -0.35);

  // Cozy 3-seat Sofa (feet, piping, 3 cushions, throw blanket, patterned pillows)
  const sofa = new THREE.Group();
  const sofaMat = makeFabricMat('#35506b', { pattern: 'weave' });
  const sofaDark = makeFabricMat('#283d52', { pattern: 'weave' });
  const footMat = makeWoodMat('#3d281a');
  [[-1.95, -0.58], [1.95, -0.58], [-1.95, 0.58], [1.95, 0.58]].forEach(([fx, fz]) => {
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.16, 10), footMat);
    ft.position.set(fx, 0.08, fz);
    sofa.add(ft);
  });
  const sFrame = new THREE.Mesh(new RoundedBoxGeometry(4.24, 0.38, 1.48, 2, 0.06), sofaDark);
  sFrame.position.y = 0.32;
  [-1.24, 0, 1.24].forEach((cx) => {
    const seatC = new THREE.Mesh(new RoundedBoxGeometry(1.22, 0.32, 1.26, 3, 0.09), sofaMat);
    seatC.position.set(cx, 0.64, 0.08);
    const backC = new THREE.Mesh(new RoundedBoxGeometry(1.22, 0.92, 0.34, 3, 0.09), sofaMat);
    backC.position.set(cx, 1.24, -0.50);
    backC.rotation.x = -0.1;
    sofa.add(seatC, backC);
  });
  const sBackShell = new THREE.Mesh(new RoundedBoxGeometry(4.24, 1.22, 0.24, 2, 0.07), sofaDark);
  sBackShell.position.set(0, 1.12, -0.66);
  [-1.98, 1.98].forEach((ax) => {
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.96, 1.48, 3, 0.08), sofaDark);
    arm.position.set(ax, 0.64, 0);
    sofa.add(arm);
  });
  // Draped throw blanket over left arm
  const throwB = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.42, 0.72, 2, 0.06), makeFabricMat('#d97706', { pattern: 'stripe' }));
  throwB.position.set(-1.98, 0.95, 0.12);
  throwB.rotation.z = 0.08;
  sofa.add(throwB);
  [-1.35, 1.32].forEach((px, i) => {
    const pil = new THREE.Mesh(
      new RoundedBoxGeometry(0.62, 0.54, 0.22, 3, 0.09),
      makeFabricMat(i ? '#e9c46a' : '#d96b43', { pattern: i ? 'weave' : 'stripe' }),
    );
    pil.position.set(px, 1.04, -0.20);
    pil.rotation.set(-0.14, i ? -0.22 : 0.22, i ? -0.16 : 0.16);
    sofa.add(pil);
  });
  sofa.add(sFrame, sBackShell);
  sofa.position.set(0.6, 0, -5.28);

  // Wooden coffee table + lower shelf + coasters + handled mugs + steam + remote + tissue box
  const table = new THREE.Group();
  const top = new THREE.Mesh(new RoundedBoxGeometry(2.26, 0.12, 1.08, 2, 0.03), makeWoodMat('#6d4c36', { planks: 4 }));
  top.position.y = 0.68;
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.06, 0.80), makeWoodMat('#583c2a', { planks: 3 }));
  shelf.position.y = 0.26;
  table.add(top, shelf);
  [[-0.96, -0.42], [0.96, -0.42], [-0.96, 0.42], [0.96, 0.42]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.68, 0.11), makeWoodMat('#4a3121'));
    leg.position.set(lx, 0.34, lz);
    table.add(leg);
  });
  const mug1 = makeMugMesh('#f8fafc', '#8b5e3c');
  mug1.position.set(-0.48, 0.74, 0.12);
  mug1.rotation.y = 0.6;
  const mug2 = makeMugMesh('#d1435a', '#6b4226');
  mug2.position.set(0.42, 0.74, -0.14);
  mug2.rotation.y = -2.2;
  const mugSteam = makeSteamWisps(6, '#f8fafc', 0.48, 0.16);
  mugSteam.position.set(-0.48, 0.94, 0.12);

  // Detailed TV remote with button grid
  const remote = new THREE.Mesh(
    new RoundedBoxGeometry(0.12, 0.038, 0.36, 2, 0.01),
    makeDecalMat(makeKeyboardTex('laptop'), { roughness: 0.55 }),
  );
  remote.position.set(0.06, 0.76, 0.20);
  remote.rotation.y = 0.24;

  // Tissue box
  const tBox = new THREE.Mesh(new RoundedBoxGeometry(0.30, 0.14, 0.18, 2, 0.02), makePaperMat('#dbeafe'));
  tBox.position.set(-0.82, 0.81, -0.22);
  const tPuff = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 6), makePaperMat('#ffffff'));
  tPuff.position.set(-0.82, 0.92, -0.22);
  table.add(mug1, mug2, mugSteam, remote, tBox, tPuff);
  table.position.set(0.55, 0, -3.45);

  // Off-side TV Console + subtle glowing TV edge bounce
  const tvConsole = new THREE.Group();
  const consBody = new THREE.Mesh(new RoundedBoxGeometry(0.85, 0.92, 2.2, 2, 0.03), makeWoodMat('#4c3322', { planks: 4 }));
  consBody.position.y = 0.46;
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.32, 2.05), makeMetalMat('#181c22', { roughnessVal: 120 }));
  tvFrame.position.set(-0.08, 1.66, 0);
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.90, 1.16),
    makeDecalMat(makeTVScreenTex(), { glow: 0.75, roughness: 0.3 }),
  );
  tvScreen.rotation.y = -Math.PI / 2;
  tvScreen.position.set(-0.15, 1.66, 0);
  tvConsole.add(consBody, tvFrame, tvScreen);
  tvConsole.position.set(5.45, 0, -3.3);
  const tvGlow = new THREE.PointLight(0x60a5fa, 1.35, 9, 1.5);
  tvGlow.position.set(4.6, 1.85, -3.3);

  // Wall decor: Painted Filipino family portrait + diploma + calendar + live ticking clock!
  const photo = makeFramedPicture(1.65, 1.18, 'family_sala', '#4a3222');
  photo.position.set(0.6, 3.30, -6.22);
  const diploma = makeFramedPicture(0.95, 0.74, 'diploma', '#5c3c24');
  diploma.position.set(2.45, 3.45, -6.22);
  const cal = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.88, 0.03),
    makeDecalMat(makePaperPrintTex('calendar'), { roughness: 0.85 }),
  );
  cal.position.set(-2.25, 2.25, -6.22);
  const clock = makeClockMesh(0.8, 1.4, 'home');
  clock.position.set(-2.25, 3.72, -6.18);

  // Multi-mullion Night Window + sill + apron + blinds + curtain rod + pleated swaying curtains
  const winGroup = new THREE.Group();
  winGroup.position.set(4.15, 3.2, -6.18);
  const winExt = new THREE.Mesh(
    new THREE.PlaneGeometry(2.16, 1.96),
    makeDecalMat(makeWindowExteriorTex('house_night'), { glow: 0.38, roughness: 0.9 }),
  );
  winExt.position.z = -0.04;
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.16, 1.96), makeGlassMat({ color: '#8ab4e8', opacity: 0.18 }));
  winGlass.position.z = 0.01;
  const wfMat = makeWoodMat('#ebe3d5', { planks: 2 });
  const winTop = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.16, 0.18), wfMat); winTop.position.set(0, 1.04, 0.02);
  const winSill = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.14, 0.28), wfMat); winSill.position.set(0, -1.03, 0.06);
  const winApron = new THREE.Mesh(new THREE.BoxGeometry(2.40, 0.12, 0.14), wfMat); winApron.position.set(0, -1.16, 0.02);
  const winL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.1, 0.16), wfMat); winL.position.set(-1.14, 0, 0.02);
  const winR = winL.clone(); winR.position.x = 1.14;
  const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.98, 0.12), wfMat); mullV.position.z = 0.03;
  const mullH = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.07, 0.12), wfMat); mullH.position.set(0, 0.1, 0.03);
  winGroup.add(winExt, winGlass, winTop, winSill, winApron, winL, winR, mullV, mullH);
  // Venetian blinds slats at upper half
  for (let b = 0; b < 5; b++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.025, 0.10), makeWoodMat('#d8cbb5'));
    slat.position.set(0, 0.86 - b * 0.12, 0.04);
    slat.rotation.x = 0.42;
    winGroup.add(slat);
  }
  // Curtain rod + finials + pleated curtains
  const rodBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.0, 10), brassMat);
  rodBar.rotation.z = Math.PI / 2;
  rodBar.position.set(0, 1.24, 0.16);
  [-1.54, 1.54].forEach((fx) => {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), brassMat);
    fin.position.set(fx, 1.24, 0.16);
    winGroup.add(fin);
  });
  const curtMat = makeFabricMat('#b57c52', { pattern: 'curtain', repeat: [1, 1] });
  const curtainL = new THREE.Group();
  curtainL.position.set(-1.12, 1.22, 0.18);
  const cLMesh = new THREE.Mesh(new RoundedBoxGeometry(0.68, 2.48, 0.14, 3, 0.04), curtMat);
  cLMesh.position.set(0.08, -1.24, 0);
  curtainL.add(cLMesh);
  const curtainR = new THREE.Group();
  curtainR.position.set(1.12, 1.22, 0.18);
  const cRMesh = new THREE.Mesh(new RoundedBoxGeometry(0.68, 2.48, 0.14, 3, 0.04), curtMat);
  cRMesh.position.set(-0.08, -1.24, 0);
  curtainR.add(cRMesh);
  winGroup.add(rodBar, curtainL, curtainR);

  // Standing warm floor lamp with pleated fabric shade + harp + pull chain
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-2.35, 0, -5.2);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.12, 18), makeMetalMat('#2b333d', { roughnessVal: 120 }));
  lampBase.position.y = 0.06;
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.65, 12), makeMetalMat('#424c58', { roughnessVal: 112 }));
  lampPole.position.y = 1.42;
  const lampCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.10, 12), brassMat);
  lampCollar.position.y = 2.62;
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 0.62, 24, 1, true), makeLampshadeMat('#f7dfb0', 0.65));
  lampShade.position.y = 2.86;
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), makeEmissiveSolidMat(0xfff1c4, 1.8));
  lampBulb.position.y = 2.80;
  lampGroup.add(lampBase, lampPole, lampCollar, lampShade, lampBulb);
  const lampLight = new THREE.PointLight(0xffcb80, 3.6, 15, 1.3);
  lampLight.position.set(-1.6, 3.1, -4.4);

  const plant = makePottedPlant(1.12);
  plant.position.set(3.45, 0, -5.25);

  const hallFill = new THREE.PointLight(0x8aa8d8, 1.15, 10, 1.4);
  hallFill.position.set(-0.2, 2.8, 2.2);

  group.add(
    floor, rug, wallBack, wainscot, chairRail, wallL, wainscotL, wallR, wainscotR,
    ceiling, ceilFan, partL, partR, partTop, jambL, jambR, header, doorPivot,
    lightSw, outletBack, slippers, sofa, table, tvConsole, tvGlow,
    photo, diploma, cal, clock, winGroup, lampGroup, lampLight, plant, hallFill,
  );
  enableSetShadows(group);

  const clockHandles = clock.userData.clockHandles;
  const curtains = { left: curtainL, right: curtainR };
  const updateAmbient = (t) => {
    tickClock(clockHandles, t, 0.8, 1.4);
    curtainL.rotation.z = Math.sin(t * 0.95) * 0.032;
    curtainL.rotation.x = Math.cos(t * 0.72) * 0.024;
    curtainR.rotation.z = Math.sin(t * 0.88 + 1.1) * 0.032;
    curtainR.rotation.x = Math.sin(t * 0.68 + 0.6) * 0.022;
    lampLight.intensity = 3.55 + Math.sin(t * 3.1) * 0.14 + Math.sin(t * 7.3) * 0.05;
    tvGlow.intensity = 1.25 + Math.sin(t * 4.7) * 0.22 + Math.cos(t * 9.3) * 0.11;
    mugSteam.userData.update(t);
    if (plant.userData.leafGroup) {
      plant.userData.leafGroup.rotation.z = Math.sin(t * 1.1) * 0.028;
    }
    bladeGrp.rotation.y = t * 1.4;
  };
  group.userData.updateAmbient = updateAmbient;
  return { doorPivot, clockHandles, curtains, lampLight, mugSteam, tvGlow, plant, updateAmbient };
}

// =========================================================================
// SET 2: OFFICE / BPO WORKPLACE
// =========================================================================
export function buildOfficeWorkplace(group) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.2, 18),
    makeTileFloorMat('#495567', '#3f4b5c', '#2b3440', { repeat: [6, 6], grid: 4 }),
  );
  floor.position.set(0, -0.1, -2.5);

  const wallPlaster = makePlasterMat('#d4dce6', { grime: 0.14, repeat: [4, 1] });
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(18, 6.2, 0.3), wallPlaster);
  wallBack.position.set(0, 3.1, -8.0);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 16), wallPlaster);
  wallL.position.set(-6.5, 3.1, -1.5);
  const wallR = wallL.clone(); wallR.position.x = 6.5;

  // Complete Front (+Z = 4.8) Office Wall — safely 2.05m BEHIND S06 camera (z = 2.75) so S07 sees rich architecture!
  const wallFront = new THREE.Mesh(new THREE.BoxGeometry(13.6, 6.2, 0.3), makePlasterMat('#cfd8e3', { grime: 0.16, repeat: [4, 1] }));
  wallFront.position.set(0, 3.1, 4.8);
  const frontAlu = makeMetalMat('#334155', { roughnessVal: 112 });
  const frontTrim = makeMetalMat('#94a3b8', { roughnessVal: 105 });
  // Lower painted wainscoting/knee-wall below conference glass partition
  const kneeWall = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.96, 0.36), makeWoodMat('#5b6a7c', { planks: 8, vertical: true, repeat: [3, 1] }));
  kneeWall.position.set(-0.3, 0.48, 4.66);
  const kneeCap = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.08, 0.42), frontTrim);
  kneeCap.position.set(-0.3, 0.98, 4.66);
  // Frosted-glass conference room partition + blurred meeting room backdrop behind it
  const confBack = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 3.15),
    makeDecalMat(makeWindowExteriorTex('office_skyline'), { glow: 0.24, roughness: 0.92 }),
  );
  confBack.rotation.y = Math.PI;
  confBack.position.set(-0.3, 2.58, 4.64);
  const confFrost = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 3.15, 0.06),
    makeGlassMat({ color: '#dbeafe', opacity: 0.56 }),
  );
  confFrost.position.set(-0.3, 2.58, 4.56);
  // Horizontal frosted privacy band decal across glass center
  const confBand = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 0.46),
    makeDecalMat(makeSignTex('CONFERENCE ROOM A', 'OVERTIME BRIEFINGS • QUIET ZONE', { bg: '#334155', fg: '#e2e8f0', border: '#94a3b8', w: 960, h: 128 }), { roughness: 0.65 }),
  );
  confBand.rotation.y = Math.PI;
  confBand.position.set(-0.3, 2.15, 4.52);
  // Aluminum mullions & header framing conference partition + meeting door
  const confTop = new THREE.Mesh(new THREE.BoxGeometry(6.05, 0.14, 0.20), frontAlu);
  confTop.position.set(-0.3, 4.18, 4.56);
  [-3.22, -1.25, 0.72, 2.65].forEach((mx) => {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.26, 0.18), frontAlu);
    mull.position.set(mx, 2.58, 4.56);
    group.add(mull);
  });
  const doorHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 10), frontTrim);
  doorHandle.position.set(1.02, 2.02, 4.44);
  // Left side (clearly behind coworker1 / anak_office in S07): KPI / Notice Board + calendar + low filing credenza!
  const frontNotice = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 1.38, 0.07),
    makeDecalMat(makePaperPrintTex('kpi_board'), { roughness: 0.56 }),
  );
  frontNotice.rotation.y = Math.PI;
  frontNotice.position.set(-4.65, 3.25, 4.62);
  const frontCal = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.88, 0.03),
    makeDecalMat(makePaperPrintTex('calendar'), { roughness: 0.86 }),
  );
  frontCal.rotation.y = Math.PI;
  frontCal.position.set(-4.65, 1.85, 4.62);
  const frontNoteMat = makeDecalMat(makePaperPrintTex('sticky_note'), { roughness: 0.86 });
  ['#fef08a', '#93c5fd', '#fda4af'].forEach((col, i) => {
    const nm = frontNoteMat.clone();
    nm.color = new THREE.Color(col);
    const memo = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.02), nm);
    memo.position.set(-3.75 - i * 0.02, 3.65 - i * 0.36, 4.61);
    memo.rotation.z = (i - 1) * 0.08;
    group.add(memo);
  });
  const credenza = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1.02, 0.68, 2, 0.03), makeWoodMat('#4a5568', { planks: 3 }));
  credenza.position.set(-4.55, 0.51, 4.18);
  const credTop = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.07, 0.74), makeWoodMat('#c9a77e', { planks: 2 }));
  credTop.position.set(-4.55, 1.04, 4.18);
  // Right side: Fire Exit Doorway + Lever + Glowing EXIT Sign + Office Wall Clock + Light Switch
  const exitFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 3.25, 0.18), frontAlu);
  exitFrame.position.set(4.55, 1.63, 4.62);
  const exitSlab = new THREE.Mesh(new RoundedBoxGeometry(1.52, 3.06, 0.12, 2, 0.02), makeWoodMat('#4a5462', { planks: 4, vertical: true }));
  exitSlab.position.set(4.55, 1.54, 4.58);
  const exitBar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 0.08), frontTrim);
  exitBar.position.set(4.55, 1.56, 4.48);
  const frontExitSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.38, 0.09),
    makeDecalMat(makePaperPrintTex('fire_exit'), { glow: 0.95, roughness: 0.45 }),
  );
  frontExitSign.rotation.y = Math.PI;
  frontExitSign.position.set(4.55, 3.72, 4.58);
  const frontClock = makeClockMesh(0.28, 3.0, 'office');
  frontClock.rotation.y = Math.PI;
  frontClock.position.set(-0.3, 4.92, 4.60);
  const frontSwitch = makeOutletOrSwitch('switch');
  frontSwitch.rotation.y = Math.PI;
  frontSwitch.position.set(3.42, 1.65, 4.62);
  const frontPlant = makePottedPlant(1.1);
  frontPlant.position.set(3.15, 0, 4.05);
  const frontBounceL = new THREE.PointLight(0xdbeafe, 1.6, 11, 1.4);
  frontBounceL.position.set(-2.6, 3.8, 3.1);
  const frontBounceR = new THREE.PointLight(0xffe8cc, 1.15, 9, 1.4);
  frontBounceR.position.set(2.4, 3.4, 3.1);
  group.add(
    wallFront, kneeWall, kneeCap, confBack, confFrost, confBand, confTop, doorHandle,
    frontNotice, frontCal, credenza, credTop, exitFrame, exitSlab, exitBar, frontExitSign,
    frontClock, frontSwitch, frontPlant, frontBounceL, frontBounceR,
  );

  // Baseboards + crown molding + wall power/Ethernet raceway channel
  addBaseboard(group, 18, 0.42, 0, -7.88, 0.09, '#334155');
  addBaseboard(group, 13.6, 0.42, 0, 4.66, 0.09, '#334155');
  addBaseboard(group, 0.42, 16, -6.38, -1.5, 0.09, '#334155');
  addBaseboard(group, 0.42, 16, 6.38, -1.5, 0.09, '#334155');
  addCrownMolding(group, 13.6, 0.42, 0, 4.64, 5.88, '#dce3ec');
  const raceway = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.12, 0.09), makeMetalMat('#b8c2ce', { roughnessVal: 135 }));
  raceway.position.set(0, 0.72, -7.84);
  const racewayFront = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.12, 0.09), makeMetalMat('#b8c2ce', { roughnessVal: 135 }));
  racewayFront.position.set(0, 0.72, 4.62);
  group.add(raceway, racewayFront);

  // 2x2 Acoustic Ceiling Tile Grid + recessed fluorescent troffers + AC vents + sprinklers
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(18, 0.2, 18), makeAcousticCeilingMat({ repeat: [8, 8] }));
  ceiling.position.set(0, 6.0, -2.5);
  const trofferMats = [];
  [-2.8, 2.8].forEach((lx, xi) => {
    [-1.4, -5.0].forEach((lz, zi) => {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.15), makeMetalMat('#cbd5e1', { roughnessVal: 120 }));
      housing.position.set(lx, 5.9, lz);
      const isFlicker = xi === 1 && zi === 1;
      const diffMat = makeDecalMat(makePaperPrintTex('book_spine'), {
        glow: isFlicker ? 0.95 : 1.05,
        roughness: 0.4,
      });
      diffMat.color = new THREE.Color('#eef8ff');
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 0.94), diffMat);
      panel.rotation.x = Math.PI / 2;
      panel.position.set(lx, 5.84, lz);
      group.add(housing, panel);
      if (isFlicker) trofferMats.push(diffMat);
    });
  });
  // AC diffuser vents + tiny sprinkler heads
  [[0, -3.2], [0, -6.4]].forEach(([vx, vz]) => {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 1.1), makeMetalMat('#94a3b8', { roughnessVal: 135 }));
    vent.position.set(vx, 5.88, vz);
    const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.08, 8), makeMetalMat('#cbd5e1', { roughnessVal: 95 }));
    spk.position.set(vx + 1.5, 5.86, vz);
    group.add(vent, spk);
  });

  // Curtain-wall window replacing dead flat slab: frame, mullions, blinds, parallax city skyline, beacons & traffic!
  const winBox = new THREE.Group();
  winBox.position.set(0, 3.65, -7.68);
  const skylineBack = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 3.1),
    makeDecalMat(makeWindowExteriorTex('office_skyline'), { glow: 0.55, roughness: 0.9 }),
  );
  skylineBack.position.z = -0.14;
  winBox.add(skylineBack);

  const beacons = [];
  [[-2.2, 0.42], [0.4, 0.85], [2.05, 0.55]].forEach(([bx, by]) => {
    const bm = makeEmissiveSolidMat(0xef4444, 2.0);
    const bMesh = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), bm);
    bMesh.position.set(bx, by, -0.09);
    winBox.add(bMesh);
    beacons.push(bm);
  });
  // Distant traffic headlight/taillight streaks moving horizontally behind window
  const trafficStreaks = [];
  for (let i = 0; i < 3; i++) {
    const isRed = i === 1;
    const sm = makeGlowStreakMat(isRed ? '#f87171' : '#fff3c4', 0.88, false);
    const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.065), sm);
    streak.userData.noShadow = true;
    streak.position.set(-2.5 + i * 2.0, -1.12 + (i % 2) * 0.14, -0.10);
    winBox.add(streak);
    trafficStreaks.push({ mesh: streak, speed: isRed ? -1.1 : 1.35 + i * 0.25, offset: i * 2.1 });
  }
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 3.1), makeGlassMat({ color: '#bae6fd', opacity: 0.14 }));
  winGlass.position.z = 0.02;
  winBox.add(winGlass);
  // Aluminum curtain-wall frame, sill & mullions
  const aluMat = makeMetalMat('#334155', { roughnessVal: 112 });
  const wTop = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.16, 0.24), aluMat); wTop.position.set(0, 1.56, 0.04);
  const wBot = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 0.34), makeConcreteMat('#c8cfd8', { cracked: false, joints: false })); wBot.position.set(0, -1.56, 0.08);
  [-3.42, -1.15, 1.15, 3.42].forEach((mx) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.18, 0.18), aluMat);
    m.position.set(mx, 0, 0.05);
    winBox.add(m);
  });
  const transH = new THREE.Mesh(new THREE.BoxGeometry(6.88, 0.09, 0.14), aluMat);
  transH.position.set(0, 0.35, 0.04);
  winBox.add(wTop, wBot, transH);
  // Angled Venetian blinds gathered near upper glass
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(6.65, 0.03, 0.10), makeMetalMat('#cfd8e3', { roughnessVal: 140 }));
    slat.position.set(0, 1.38 - i * 0.10, 0.05);
    slat.rotation.x = 0.48;
    winBox.add(slat);
  }
  group.add(winBox);

  // Overtime wall clock, KPI whiteboard, Exit sign & calendar
  const officeClock = makeClockMesh(0.25, 2.9, 'office');
  officeClock.position.set(-4.65, 4.15, -7.80);
  const kpiBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 1.25, 0.07),
    makeDecalMat(makePaperPrintTex('kpi_board'), { roughness: 0.52 }),
  );
  kpiBoard.position.set(4.85, 3.45, -7.80);
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.36, 0.09),
    makeDecalMat(makePaperPrintTex('fire_exit'), { glow: 0.9, roughness: 0.45 }),
  );
  exitSign.position.set(-4.65, 5.25, -7.80);
  const officeCal = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.82, 0.03),
    makeDecalMat(makePaperPrintTex('calendar'), { roughness: 0.85 }),
  );
  officeCal.position.set(-4.65, 2.65, -7.82);

  // Reusable detailed cubicle workstation builder
  const sheetTex = makeCityMonitorTex('sheet');
  const kbMat = makeDecalMat(makeKeyboardTex('desktop'), { roughness: 0.65 });
  const fabDiv = makeFabricMat('#5c6c82', { pattern: 'weave' });
  const metalDark = makeMetalMat('#222b38', { roughnessVal: 118 });
  const capTrim = makeMetalMat('#94a3b8', { roughnessVal: 105 });
  const deskWood = makeWoodMat('#c9a77e', { planks: 3 });
  const monitors = [];

  const buildDeskStation = (dx, dz, rotY = 0, isHero = false) => {
    const st = new THREE.Group();
    const divBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.48, 0.12), fabDiv);
    divBack.position.set(0, 0.74, -0.95);
    const divBackCap = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.06, 0.14), capTrim);
    divBackCap.position.set(0, 1.50, -0.95);
    const divL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.82, 1.9), fabDiv);
    divL.position.set(-1.58, 0.91, 0);
    const divLCap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 1.94), capTrim);
    divLCap.position.set(-1.58, 1.84, 0);
    const divR = divL.clone(); divR.position.x = 1.58;
    const divRCap = divLCap.clone(); divRCap.position.x = 1.58;
    st.add(divBack, divBackCap, divL, divLCap, divR, divRCap);

    // Handwritten curled sticky notes on cubicle divider
    const noteMat = makeDecalMat(makePaperPrintTex('sticky_note'), { roughness: 0.85 });
    ['#fef08a', '#fda4af', '#93c5fd', '#86efac'].forEach((col, i) => {
      const nMat = noteMat.clone();
      nMat.color = new THREE.Color(col);
      const note = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.015), nMat);
      note.position.set(-1.05 + i * 0.34, 1.24 + (i % 2) * 0.08, -0.88);
      note.rotation.z = (i - 1.5) * 0.08;
      note.rotation.x = -0.06;
      st.add(note);
    });

    // Desk surface + steel legs
    const desk = new THREE.Mesh(new RoundedBoxGeometry(2.96, 0.12, 1.38, 2, 0.02), deskWood);
    desk.position.set(0, 1.15, -0.18);
    [-1.35, 1.35].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 1.15), metalDark);
      leg.position.set(lx, 0.57, -0.18);
      st.add(leg);
    });

    // Dual monitors with VESA arm, rear vents & glowing screens
    [-0.76, 0.76].forEach((mx, i) => {
      const vesa = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.38, 10), metalDark);
      vesa.position.set(mx, 1.38, -0.62);
      const bezel = new THREE.Mesh(new RoundedBoxGeometry(0.94, 0.58, 0.075, 2, 0.015), metalDark);
      bezel.position.set(mx, 1.66, -0.56);
      bezel.rotation.y = i === 0 ? 0.22 : -0.22;
      const scrMat = makeDecalMat(sheetTex, { glow: 0.78, roughness: 0.35 });
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.49), scrMat);
      scr.position.set(mx, 1.66, -0.52);
      scr.rotation.y = bezel.rotation.y;
      monitors.push(scrMat);
      // Monitor rear ventilation bar + cable loom
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 6), metalDark);
      cable.position.set(mx * 0.85, 1.38, -0.68);
      st.add(vesa, bezel, scr, cable);
    });

    // TUITION DUE printed slip: flat twin near front edge + prominent upright clip stand facing S07 (-Z) between monitors!
    const slipMat = makeDecalMat(makePaperPrintTex('tuition_due'), { roughness: 0.88, side: THREE.DoubleSide });
    const slip = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.40),
      slipMat,
    );
    slip.rotation.x = -Math.PI / 2;
    slip.rotation.z = -0.14;
    slip.position.set(isHero ? -0.34 : -0.98, 1.225, isHero ? 0.18 : 0.14);
    st.add(slip);
    if (isHero) {
      // Desktop acrylic/metal clip stand sitting cleanly in the 0.60m clear gap between dual monitors (x=±0.76)
      const stand = new THREE.Group();
      stand.position.set(-0.02, 1.21, -0.55); // world [-0.02, 1.21, -2.55]
      stand.rotation.y = Math.PI + 0.14; // faces S07 camera [-0.55, 2.52, -4.45]!
      const stBase = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.035, 0.16, 2, 0.008), metalDark);
      stBase.position.y = 0.018;
      const stCard = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.025), makePaperMat('#f8fafc'));
      stCard.position.set(0, 0.25, 0);
      stCard.rotation.x = -0.22;
      const stFace = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.40), slipMat);
      stFace.position.set(0, 0.25, 0.016);
      stFace.rotation.x = -0.22;
      const stClip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.048), capTrim);
      stClip.position.set(0, 0.46, -0.04);
      stand.add(stBase, stCard, stFace, stClip);
      st.add(stand);
    }

    // Detailed keyboard keycap grid, mouse, pad, handled coffee mug, headset, pen cup, folders
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.036, 0.28), kbMat);
    kb.position.set(-0.08, 1.228, 0.12);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.01, 0.26), makeFabricMat('#1e293b'));
    pad.position.set(0.54, 1.216, 0.12);
    const mouse = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.04, 0.17, 2, 0.02), metalDark);
    mouse.position.set(0.54, 1.236, 0.12);
    const mug = makeMugMesh('#f97316', '#334155');
    mug.position.set(1.06, 1.21, -0.04);
    // Desk lamp throwing warm side key on hero workstation!
    if (isHero) {
      const dlBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 12), metalDark);
      dlBase.position.set(1.18, 1.23, 0.28);
      const dlArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8), capTrim);
      dlArm.position.set(1.18, 1.54, 0.28);
      dlArm.rotation.z = 0.28;
      const dlHead = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.18, 12), makeMetalMat('#334155'));
      dlHead.position.set(1.06, 1.80, 0.28);
      dlHead.rotation.z = 0.65;
      st.add(dlBase, dlArm, dlHead);
    }
    ['#d97706', '#2563eb', '#e2e8f0'].forEach((fc, fi) => {
      const fld = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.046, 0.50), makePaperMat(fc));
      fld.position.set(-1.05, 1.24 + fi * 0.052, 0.02);
      fld.rotation.y = (fi - 1) * 0.14;
      st.add(fld);
    });
    // Trash bin under desk
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.44, 12), makeMetalMat('#334155', { roughnessVal: 145 }));
    bin.position.set(1.02, 0.22, 0.12);

    // Ergonomic desk chair pulled cleanly back (local z=0.96 -> world z=-1.04) for ZERO torso clipping!
    const chair = new THREE.Group();
    chair.position.set(0, 0, isHero ? 0.96 : 0.92);
    const chSeat = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.14, 0.76, 3, 0.05), makeFabricMat('#1e293b'));
    chSeat.position.y = 0.64;
    const chBack = new THREE.Mesh(new RoundedBoxGeometry(0.74, 0.86, 0.12, 3, 0.05), makeFabricMat('#1e293b'));
    chBack.position.set(0, 1.12, 0.36);
    const chPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.48, 10), capTrim);
    chPost.position.y = 0.36;
    // Armrests
    [-0.44, 0.44].forEach((ax) => {
      const aPost = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.06), metalDark);
      aPost.position.set(ax, 0.78, 0.02);
      const aPad = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.04, 0.42, 2, 0.01), makeLeatherMat('#0f172a'));
      aPad.position.set(ax, 0.92, 0.02);
      chair.add(aPost, aPad);
    });
    // 5-star base + caster wheels
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.42), metalDark);
      spoke.position.set(Math.sin(a) * 0.2, 0.11, Math.cos(a) * 0.2);
      spoke.rotation.y = a;
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 10), makeLeatherMat('#0f172a'));
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(Math.sin(a) * 0.39, 0.045, Math.cos(a) * 0.39);
      chair.add(spoke, wheel);
    }
    chair.add(chSeat, chBack, chPost);

    st.add(desk, kb, pad, mouse, mug, bin, chair);
    st.position.set(dx, 0, dz);
    st.rotation.y = rotY;
    group.add(st);
  };

  buildDeskStation(0.0, -2.0, 0, true);
  buildDeskStation(-3.4, -5.2, 0, false);
  buildDeskStation(3.4, -5.2, 0, false);

  // Water dispenser with animated rising bubbles!
  const cooler = new THREE.Group();
  const cBody = new THREE.Mesh(new RoundedBoxGeometry(0.68, 1.45, 0.68, 2, 0.03), makeCeramicMat('#e8edf2'));
  cBody.position.y = 0.72;
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.68, 16), makeGlassMat({ color: '#7dd3fc', opacity: 0.48 }));
  jug.position.y = 1.78;
  const coolerBubbles = [];
  const bubMat = makeEmissiveSolidMat(0xe0f2fe, 0.8, { transparent: true, opacity: 0.75 });
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), bubMat);
    b.userData.noShadow = true;
    cooler.add(b);
    coolerBubbles.push({ mesh: b, phase: i * 0.17, ox: ((i % 3) - 1) * 0.09, oz: ((i % 2) - 0.5) * 0.09 });
  }
  cooler.add(cBody, jug);
  cooler.position.set(4.6, 0, -7.0);

  const plant = makePottedPlant(1.15);
  plant.position.set(-4.8, 0, -7.0);

  const officeLight1 = new THREE.PointLight(0xe0f2fe, 2.5, 16, 1.2);
  officeLight1.position.set(0, 4.8, -1.2);
  const flickerLight = new THREE.PointLight(0xdbeafe, 1.4, 10, 1.4);
  flickerLight.position.set(2.8, 5.1, -5.0);
  const monitorGlow = new THREE.PointLight(0x60a5fa, 0.9, 6, 1.6);
  monitorGlow.position.set(0, 1.55, -2.5);
  // Warm side desk-lamp bounce so Anak's face stays warm & alive against cool office!
  const deskWarmKey = new THREE.PointLight(0xffcb80, 1.55, 6.5, 1.5);
  deskWarmKey.position.set(1.1, 2.0, -1.7);

  group.add(
    floor, wallBack, wallL, wallR, ceiling, officeClock, kpiBoard, exitSign, officeCal,
    cooler, plant, officeLight1, flickerLight, monitorGlow, deskWarmKey,
  );
  enableSetShadows(group);

  const clockHandles = officeClock.userData.clockHandles;
  const frontClockHandles = frontClock.userData.clockHandles;
  group.userData.officeAnchors = {
    frontWallZ: 4.8,
    heroDeskCenter: [0.0, 0.0, -2.0],
    heroChairSeatAnchor: [0.0, 0.0, -1.08], // rot_y = Math.PI facing desk (-Z)
    tuitionStandWorld: [-0.02, 1.46, -2.55],
    tuitionFlatSlipWorld: [-0.34, 1.225, -1.82],
  };
  const updateAmbient = (t) => {
    tickClock(clockHandles, t, 0.25, 2.9);
    tickClock(frontClockHandles, t, 0.28, 3.0);
    // Subtle realistic fluorescent hum flicker on back-right troffer
    const fl = (Math.sin(t * 17.3) > 0.93 && Math.sin(t * 4.1) > 0.2) ? 0.55 : 1.0;
    flickerLight.intensity = 1.35 * fl;
    for (const tm of trofferMats) tm.emissiveIntensity = 0.95 * fl;
    // Gentle monitor glow breathing
    monitors.forEach((mm, idx) => {
      mm.emissiveIntensity = 0.72 + Math.sin(t * 2.2 + idx * 0.9) * 0.09;
    });
    // Blinking red aviation beacons outside window
    beacons.forEach((bm, idx) => {
      bm.emissiveIntensity = 0.25 + (Math.sin(t * 3.0 + idx * 1.9) > 0.35 ? 2.1 : 0.0);
    });
    // Moving distant traffic headlight/taillight streaks behind glass
    for (const tr of trafficStreaks) {
      const span = 6.2;
      const raw = ((tr.offset + t * tr.speed) % span + span) % span;
      tr.mesh.position.x = raw - span / 2;
    }
    // Rising water-cooler bubbles
    for (const cb of coolerBubbles) {
      const u = (t * 0.65 + cb.phase) % 1;
      cb.mesh.position.set(cb.ox + Math.sin(t * 3 + cb.phase * 10) * 0.02, 1.48 + u * 0.58, cb.oz);
    }
    if (plant.userData.leafGroup) {
      plant.userData.leafGroup.rotation.z = Math.sin(t * 1.35) * 0.025;
    }
  };
  group.userData.updateAmbient = updateAmbient;
  return { clockHandles, frontClockHandles, flickerLight, monitors, beacons, trafficStreaks, coolerBubbles, plant, updateAmbient };
}

// =========================================================================
// SET 3: HOME DINING & STUDY ROOM
// =========================================================================
export function buildStudyDiningRoom(group) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.2, 14),
    makeTileFloorMat('#e2d4be', '#d4c3aa', '#a49580', { repeat: [5, 5] }),
  );
  floor.position.set(0, -0.1, -2.5);

  const wallMat = makePlasterMat('#ede1cb', { grime: 0.18, repeat: [3, 1] });
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(14, 6.2, 0.3), wallMat);
  wallBack.position.set(0, 3.1, -6.2);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 14), makePlasterMat('#e4d5bc', { grime: 0.20, repeat: [3, 1] }));
  wallL.position.set(-5.6, 3.1, -1.5);
  const wallR = wallL.clone(); wallR.position.x = 5.6;

  // CEILING MESH (was missing!) + wood ceiling beams + crown molding + baseboards
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(14, 0.24, 14), makePlasterMat('#efe9dc', { grime: 0.10, repeat: [4, 4] }));
  ceiling.position.set(0, 6.1, -2.5);
  [-4.4, -2.0, 0.4].forEach((bz) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(12, 0.22, 0.24), makeWoodMat('#68462d', { planks: 3 }));
    beam.position.set(0, 5.88, bz);
    group.add(beam);
  });
  addBaseboard(group, 14, 0.38, 0, -6.08, 0.09, '#5c3c24');
  addCrownMolding(group, 14, 0.42, 0, -6.08, 5.94, '#ede5d6');

  // Ceramic tiled kitchen backsplash behind counter
  const backsplash = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 1.45, 0.08),
    makeTileFloorMat('#eef2f6', '#dbe3ec', '#94a3b8', { repeat: [6, 2], grid: 4 }),
  );
  backsplash.position.set(-1.3, 2.15, -6.02);

  // Detailed Kitchen Counter & Paneled Upper/Lower Cabinets with brass knobs!
  const cabWood = makeWoodMat('#7a5338', { planks: 4 });
  const cabDoor = makeWoodMat('#8e6141', { planks: 3, vertical: true });
  const brass = makeMetalMat('#d9aa43', { roughnessVal: 95, metalness: 0.7 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.38, 1.1), cabWood);
  counter.position.set(-1.4, 0.69, -5.5);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.72, 0.12, 1.2), makeConcreteMat('#d6d0c6', { cracked: false, joints: false }));
  counterTop.position.set(-1.4, 1.44, -5.48);

  const upperCab = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.2, 0.72), cabWood);
  upperCab.position.set(-1.4, 3.45, -5.68);
  for (let i = 0; i < 4; i++) {
    const cx = -3.35 + i * 1.3;
    const uDoor = new THREE.Mesh(new RoundedBoxGeometry(1.16, 1.04, 0.08, 2, 0.015), cabDoor);
    uDoor.position.set(cx, 3.45, -5.29);
    const uKnob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), brass);
    uKnob.position.set(cx + (i % 2 === 0 ? 0.42 : -0.42), 3.16, -5.22);
    const lDoor = new THREE.Mesh(new RoundedBoxGeometry(1.16, 1.08, 0.08, 2, 0.015), cabDoor);
    lDoor.position.set(cx, 0.72, -4.92);
    const lKnob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), brass);
    lKnob.position.set(cx + (i % 2 === 0 ? 0.42 : -0.42), 1.06, -4.86);
    group.add(uDoor, uKnob, lDoor, lKnob);
  }
  // Sink + gooseneck faucet + dish rack + stove burner + rice cooker + steam!
  const sinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.56), makeMetalMat('#b8c2ce', { roughnessVal: 90, metalness: 0.7 }));
  sinkBasin.position.set(-0.2, 1.50, -5.48);
  const faucet = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 8, 16, Math.PI), makeMetalMat('#cbd5e1', { roughnessVal: 80, metalness: 0.8 }));
  faucet.position.set(-0.2, 1.72, -5.72);
  const dishRack = new THREE.Group();
  dishRack.position.set(0.75, 1.52, -5.48);
  const rackTray = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.46), makeMetalMat('#cbd5e1', { roughnessVal: 110 }));
  dishRack.add(rackTray);
  for (let p = 0; p < 4; p++) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.025, 14), makeCeramicMat('#f8fafc'));
    plate.rotation.z = Math.PI / 2 - 0.15;
    plate.position.set(-0.2 + p * 0.12, 0.18, 0);
    dishRack.add(plate);
  }

  // Rice cooker + lid + tiny red cooking LED + live steam!
  const rc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.27, 0.34, 16), makeCeramicMat('#f4f4f5'));
  rc.position.set(-2.2, 1.67, -5.42);
  const rcBand = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.09, 16), makeCeramicMat('#d13b4f'));
  rcBand.position.set(-2.2, 1.65, -5.42);
  const rcLid = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.08, 16), makeMetalMat('#cbd5e1', { roughnessVal: 100 }));
  rcLid.position.set(-2.2, 1.87, -5.42);
  const rcLed = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), makeEmissiveSolidMat(0xef4444, 1.8));
  rcLed.position.set(-2.2, 1.66, -5.12);
  const riceSteam = makeSteamWisps(7, '#f8fafc', 0.85, 0.24);
  riceSteam.position.set(-2.2, 1.94, -5.42);

  // Detailed Fridge with split doors, handles, lower vent, magnets & sticky notes!
  const fridgeGrp = new THREE.Group();
  fridgeGrp.position.set(3.15, 0, -5.35);
  const fridge = new THREE.Mesh(new RoundedBoxGeometry(1.58, 3.24, 1.32, 2, 0.08), makeCeramicMat('#d8e2ec'));
  fridge.position.y = 1.62;
  const fridgeSplit = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.06, 1.36), makeMetalMat('#8090a4'));
  fridgeSplit.position.y = 2.26;
  const hTop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.08), makeMetalMat('#94a3b8'));
  hTop.position.set(-0.62, 2.74, 0.69);
  const hBot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.84, 0.08), makeMetalMat('#94a3b8'));
  hBot.position.set(-0.62, 1.66, 0.69);
  const vent = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 0.04), makeMetalMat('#64748b'));
  vent.position.set(0, 0.16, 0.67);
  // Colorful fridge magnets & pinned note
  const noteF = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.36),
    makeDecalMat(makePaperPrintTex('sticky_note'), { roughness: 0.88 }),
  );
  noteF.position.set(0.24, 2.66, 0.67);
  noteF.rotation.z = -0.06;
  ['#ef4444', '#eab308', '#22c55e', '#3b82f6'].forEach((mc, i) => {
    const mag = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 10), makeCeramicMat(mc));
    mag.rotation.x = Math.PI / 2;
    mag.position.set(-0.2 + i * 0.2, 2.86 - (i % 2) * 0.12, 0.67);
    fridgeGrp.add(mag);
  });
  fridgeGrp.add(fridge, fridgeSplit, hTop, hBot, vent, noteF);

  // Dining / study table + runner + ruled notebooks + pencils + textbooks + TUITION envelope + pitcher/glasses
  const tblTop = new THREE.Mesh(new RoundedBoxGeometry(4.0, 0.14, 2.1, 2, 0.04), makeWoodMat('#6b442a', { planks: 4 }));
  tblTop.position.set(0, 1.22, -2.5);
  const runner = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.024, 0.68), makeFabricMat('#c97214', { pattern: 'stripe' }));
  runner.position.set(0, 1.30, -2.5);
  [[-1.75, -1.65], [1.75, -1.65], [-1.75, -3.35], [1.75, -3.35]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.22, 0.14), makeWoodMat('#4e301c'));
    leg.position.set(lx, 0.61, lz);
    group.add(leg);
  });
  const nbL = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.036, 0.50),
    makeDecalMat(makePaperPrintTex('notebook_ruled'), { roughness: 0.9 }),
  );
  nbL.position.set(-0.92, 1.31, -2.28); nbL.rotation.y = 0.12;
  const nbR = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.036, 0.50),
    makeDecalMat(makePaperPrintTex('notebook_yellow'), { roughness: 0.9 }),
  );
  nbR.position.set(0.86, 1.31, -2.30); nbR.rotation.y = -0.15;
  // Pencils resting by notebooks
  [[-0.52, -2.18, 0.42], [0.46, -2.22, -0.58]].forEach(([px, pz, ry]) => {
    const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 6), makeWoodMat('#eab308'));
    pencil.rotation.z = Math.PI / 2; pencil.rotation.y = ry;
    pencil.position.set(px, 1.31, pz);
    group.add(pencil);
  });
  // Textbooks with textured spines & cream page edges
  const pageMat = makeDecalMat(makePaperPrintTex('book_spine'), { roughness: 0.9 });
  ['#2563eb', '#c83232', '#168545'].forEach((bc, bi) => {
    const cov = makePaperMat(bc);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.085, 0.62), [pageMat, cov, cov, cov, pageMat, pageMat]);
    bk.position.set(0.05, 1.34 + bi * 0.09, -2.72);
    bk.rotation.y = (bi - 1) * 0.18;
    group.add(bk);
  });
  // Tilted standing "TUITION FEE" envelope propped clearly against textbook stack facing S08 camera!
  const tuitionEnvMat = makeDecalMat(makePaperPrintTex('tuition_env'), { roughness: 0.85, side: THREE.DoubleSide });
  const tuitionEnv = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.48, 0.025),
    [makePaperMat('#ede6d8'), makePaperMat('#ede6d8'), makePaperMat('#ede6d8'), makePaperMat('#ede6d8'), tuitionEnvMat, makePaperMat('#ede6d8')],
  );
  tuitionEnv.position.set(0.06, 1.50, -2.30);
  tuitionEnv.rotation.set(-0.32, 0.24, 0.0);
  // Water pitcher + 2 glasses on table corner
  const pitcher = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.36, 14), makeGlassMat({ color: '#bae6fd', opacity: 0.42 }));
  pitcher.position.set(1.52, 1.48, -2.55);
  [1.24, 1.72].forEach((gx, gi) => {
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.16, 12), makeGlassMat({ color: '#e0f2fe', opacity: 0.38 }));
    gl.position.set(gx, 1.38, -2.18 - gi * 0.12);
    group.add(gl);
  });

  // DINING CHAIRS WITH 4 GROUNDED LEGS + CROSS-BRACES (FIXED floating seats!)
  const chairWood = makeWoodMat('#5c3a23', { planks: 3 });
  [-1.0, 0.9].forEach((cx) => {
    const ch = new THREE.Group();
    ch.position.set(cx, 0, -3.56);
    const seat = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.09, 0.72, 2, 0.02), chairWood);
    seat.position.set(0, 0.72, 0);
    const backTop = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.24, 0.08, 2, 0.02), chairWood);
    backTop.position.set(0, 1.54, -0.32);
    const backMid = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.10, 0.06), chairWood);
    backMid.position.set(0, 1.24, -0.32);
    // 4 solid grounded legs reaching y = 0.0!
    [[-0.31, 0.29], [0.31, 0.29]].forEach(([lx, lz]) => {
      const fLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), chairWood);
      fLeg.position.set(lx, 0.36, lz);
      ch.add(fLeg);
    });
    [-0.31, 0.31].forEach((lx) => {
      const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.66, 0.08), chairWood);
      bLeg.position.set(lx, 0.83, -0.32);
      ch.add(bLeg);
    });
    // Cross-braces
    const braceF = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.06), chairWood);
    braceF.position.set(0, 0.28, 0.29);
    const braceB = braceF.clone(); braceB.position.z = -0.32;
    const braceL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.62), chairWood);
    braceL.position.set(-0.31, 0.28, -0.02);
    const braceR = braceL.clone(); braceR.position.x = 0.31;
    ch.add(seat, backTop, backMid, braceF, braceB, braceL, braceR);
    group.add(ch);
  });

  // Spinning AND Oscillating Electric Stand Fan with radial wire-spoke cage!
  const fan = new THREE.Group();
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.10, 18), makeMetalMat('#1e3a5f', { roughnessVal: 130 }));
  fBase.position.y = 0.05;
  const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 1.85, 12), makeMetalMat('#cbd5e1', { roughnessVal: 100 }));
  fPole.position.y = 0.96;
  const fanHead = new THREE.Group();
  fanHead.position.set(0, 1.98, 0);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.28, 14), makeMetalMat('#1e3a5f', { roughnessVal: 125 }));
  motor.rotation.x = Math.PI / 2;
  motor.position.z = -0.14;
  const fCageOuter = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.026, 8, 24), makeMetalMat('#94a3b8', { roughnessVal: 95 }));
  fCageOuter.position.z = 0.08;
  const fCageInner = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.014, 6, 20), makeMetalMat('#cbd5e1', { roughnessVal: 95 }));
  fCageInner.position.z = 0.12;
  // 8 radial wire cage spokes
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.90, 5), makeMetalMat('#94a3b8', { roughnessVal: 95 }));
    spoke.rotation.z = a;
    spoke.position.z = 0.12;
    fanHead.add(spoke);
  }
  const fanBlades = new THREE.Group();
  fanBlades.position.z = 0.04;
  const bladeMat = makeCeramicMat('#38bdf8', { roughnessVal: 130 });
  for (let i = 0; i < 3; i++) {
    const bl = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.36, 0.025, 2, 0.01), bladeMat);
    const ang = (i * 2 * Math.PI) / 3;
    bl.position.set(Math.cos(ang) * 0.19, Math.sin(ang) * 0.19, 0);
    bl.rotation.z = ang + Math.PI / 2;
    fanBlades.add(bl);
  }
  const fanCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 14), makeMetalMat('#1e3a5f'));
  fanCap.rotation.x = Math.PI / 2;
  fanCap.position.z = 0.14;
  fanHead.add(motor, fCageOuter, fCageInner, fanBlades, fanCap);
  fan.add(fBase, fPole, fanHead);
  fan.position.set(-3.1, 0, -4.15);
  fan.rotation.y = 0.62;

  // Wall clock, Filipino calendar, window with night sky & swaying curtain, framed landscape
  const clock = makeClockMesh(0.45, 2.2, 'home');
  clock.position.set(1.85, 3.85, -6.01);
  const cal = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.78, 0.03), makeDecalMat(makePaperPrintTex('calendar')));
  cal.position.set(4.35, 2.85, -6.01);
  const artL = makeFramedPicture(1.15, 0.85, 'landscape_ph', '#5c3c24');
  artL.position.set(-5.42, 3.2, -3.2);
  artL.rotation.y = Math.PI / 2;
  // Side night window on left wall with swaying curtain
  const winR = new THREE.Group();
  winR.position.set(5.42, 3.25, -3.1);
  winR.rotation.y = -Math.PI / 2;
  const wrExt = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.8), makeDecalMat(makeWindowExteriorTex('house_night'), { glow: 0.35 }));
  const wrTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.16), makeWoodMat('#ebe3d5')); wrTop.position.set(0, 0.96, 0.04);
  const wrBot = wrTop.clone(); wrBot.position.y = -0.96;
  const wrMull = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.84, 0.12), makeWoodMat('#ebe3d5')); wrMull.position.z = 0.04;
  const curtain = new THREE.Group();
  curtain.position.set(0.82, 1.0, 0.14);
  const curtMesh = new THREE.Mesh(new RoundedBoxGeometry(0.62, 2.15, 0.12, 2, 0.03), makeFabricMat('#c48c60', { pattern: 'curtain' }));
  curtMesh.position.y = -1.07;
  curtain.add(curtMesh);
  winR.add(wrExt, wrTop, wrBot, wrMull, curtain);

  // Hanging warm pendant lamp (pivoted so it gently sways in ceiling breeze!)
  const lampPivot = new THREE.Group();
  lampPivot.position.set(0, 5.95, -2.5);
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.10, 14), makeMetalMat('#334155'));
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.85, 8), makeMetalMat('#1e293b'));
  cord.position.y = -0.92;
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.44, 20, 1, true), makeLampshadeMat('#eab308', 0.45));
  shade.position.y = -1.85;
  const pBulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), makeEmissiveSolidMat(0xfff0b8, 1.7));
  pBulb.position.y = -1.92;
  const warmPt = new THREE.PointLight(0xffd79a, 3.6, 15, 1.3);
  warmPt.position.y = -2.2;
  lampPivot.add(canopy, cord, shade, pBulb, warmPt);

  group.add(
    floor, wallBack, wallL, wallR, ceiling, backsplash, counter, counterTop, upperCab,
    sinkBasin, faucet, dishRack, rc, rcBand, rcLid, rcLed, riceSteam, fridgeGrp,
    tblTop, runner, nbL, nbR, tuitionEnv, pitcher, fan, clock, cal, artL, winR, lampPivot,
  );
  enableSetShadows(group);

  const clockHandles = clock.userData.clockHandles;
  const updateAmbient = (t) => {
    fanBlades.rotation.z = t * 14.5;
    fanHead.rotation.y = Math.sin(t * 0.95) * 0.48;
    tickClock(clockHandles, t, 0.45, 2.2);
    riceSteam.userData.update(t);
    lampPivot.rotation.z = Math.sin(t * 0.72) * 0.018;
    warmPt.intensity = 3.55 + Math.sin(t * 3.4) * 0.12;
    curtain.rotation.z = Math.sin(t * 1.1) * 0.04;
  };
  group.userData.updateAmbient = updateAmbient;
  return { fanHead, fanBlades, clockHandles, lampPivot, riceSteam, curtain, updateAmbient };
}

// =========================================================================
// SET 4: FILIPINO PAWNSHOP — "SANGLAAN"
// =========================================================================
export function buildPawnshopInterior(group) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.2, 12),
    makeTileFloorMat('#d8dce2', '#b9c2ce', '#7c8796', { repeat: [5, 5] }),
  );
  floor.position.set(0, -0.1, -2.0);
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(12, 6.2, 0.3), makePlasterMat('#e6dec8', { grime: 0.24, repeat: [3, 1] }));
  wallBack.position.set(0, 3.1, -5.2);
  const wallAccent = new THREE.Mesh(new THREE.BoxGeometry(12, 1.85, 0.34), makePlasterMat('#166534', { grime: 0.20, repeat: [3, 1] }));
  wallAccent.position.set(0, 0.92, -5.18);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 12), makePlasterMat('#d8d0ba', { grime: 0.22, repeat: [3, 1] }));
  wallL.position.set(-4.8, 3.1, -1.5);
  const wallR = wallL.clone(); wallR.position.x = 4.8;
  addBaseboard(group, 12, 0.42, 0, -5.08, 0.09, '#113c21');
  addCrownMolding(group, 12, 0.42, 0, -5.08, 5.96, '#d6ccb4');

  // CEILING MESH (was missing!) + fluorescent bars + track spots + ceiling fan!
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(12, 0.22, 12), makeAcousticCeilingMat({ repeat: [6, 6] }));
  ceiling.position.set(0, 6.08, -2.0);
  const tubeMat = makeDecalMat(makePaperPrintTex('book_spine'), { glow: 1.0, roughness: 0.4 });
  tubeMat.color = new THREE.Color('#f0fdf4');
  [-1.9, 1.9].forEach((tx) => {
    const fix = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.26), makeMetalMat('#94a3b8'));
    fix.position.set(tx, 5.94, -2.2);
    const tube = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.06, 0.14), tubeMat);
    tube.position.set(tx, 5.88, -2.2);
    group.add(fix, tube);
  });
  const ceilingFan = new THREE.Group();
  ceilingFan.position.set(0, 5.65, -3.1);
  const cfRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 8), makeMetalMat('#334155'));
  cfRod.position.y = 0.22;
  const cfHub = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.10, 14), makeMetalMat('#14532d'));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.78), makeMetalMat('#cbd5e1', { roughnessVal: 120 }));
    bl.position.set(Math.sin(a) * 0.48, 0, Math.cos(a) * 0.48);
    bl.rotation.y = a;
    ceilingFan.add(bl);
  }
  ceilingFan.add(cfRod, cfHub);

  // Crisp uncropped "SANGLAAN" lightbox sign
  const signFrame = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.2, 0.16), makeMetalMat('#14532d', { roughnessVal: 120 }));
  signFrame.position.set(0, 4.30, -5.02);
  const signMat = makeDecalMat(
    makeSignTex('SANGLAAN', 'CASH • GADGETS • GOLD', { bg: '#14532d', fg: '#fde047', border: '#facc15', w: 896, h: 240 }),
    { glow: 0.72, roughness: 0.45 },
  );
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.28, 1.04), signMat);
  signMesh.position.set(0, 4.30, -4.93);

  // Official posters: GOLD RATES, NO ID NO TRANSACTION, BSP LICENSE + CCTV dome w/ blinking LED!
  const goldPoster = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.28, 0.03), makeDecalMat(makePaperPrintTex('gold_rates')));
  goldPoster.position.set(-3.95, 3.65, -5.02);
  const noIdPoster = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.18, 0.03), makeDecalMat(makePaperPrintTex('no_id')));
  noIdPoster.position.set(3.95, 3.65, -5.02);
  const bspPoster = new THREE.Mesh(new THREE.BoxGeometry(0.80, 1.06, 0.03), makeDecalMat(makePaperPrintTex('bsp_license')));
  bspPoster.position.set(2.55, 3.10, -5.02);

  const cctvGrp = new THREE.Group();
  cctvGrp.position.set(-4.35, 5.15, -4.65);
  const cctvMount = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.34), makeMetalMat('#cbd5e1'));
  const cctvDome = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), makeMetalMat('#0f172a', { roughnessVal: 70 }));
  cctvDome.position.set(0.06, -0.14, 0.12);
  const cctvLedMat = makeEmissiveSolidMat(0xef4444, 2.2);
  const cctvLed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), cctvLedMat);
  cctvLed.position.set(0.14, -0.11, 0.22);
  cctvGrp.add(cctvMount, cctvDome, cctvLed);

  // Back display shelves filled with realistic pawned goods!
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 0.65), makeWoodMat('#4a3222', { planks: 4 }));
  shelf.position.set(-2.5, 2.08, -4.7);
  [1.42, 2.12, 2.82].forEach((sy, row) => {
    for (let k = 0; k < 4; k++) {
      const bx = -3.75 + k * 0.82;
      if (row === 1 && k === 2) {
        // DSLR Camera silhouette with lens barrel!
        const camBody = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.22, 0.22, 2, 0.02), makeMetalMat('#1f2937'));
        camBody.position.set(bx, sy, -4.52);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.18, 12), makeMetalMat('#0f172a', { roughnessVal: 90 }));
        lens.rotation.x = Math.PI / 2;
        lens.position.set(bx, sy - 0.01, -4.38);
        group.add(camBody, lens);
      } else {
        const boxCol = ['#eab308', '#dc2626', '#1e293b', '#2563eb'][(row + k) % 4];
        const box = new THREE.Mesh(
          new RoundedBoxGeometry(0.46, 0.28, 0.36, 2, 0.03),
          makeDecalMat(makeShoeBoxTex(k % 2 ? 'WATCH' : 'PHONE', boxCol), { roughness: 0.72 }),
        );
        box.position.set(bx, sy, -4.52);
        group.add(box);
      }
    }
  });

  // Detailed Acoustic Guitar with soundhole, strings, bridge, fretboard & tuning pegs!
  const guitar = new THREE.Group();
  guitar.position.set(3.25, 1.55, -4.62);
  guitar.rotation.z = 0.08;
  const gTopMat = makeDecalMat(makeGuitarTopTex(), { roughness: 0.58 });
  const gWood = makeWoodMat('#7a3914', { planks: 3 });
  const gBodyLow = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.18, 20), gWood);
  gBodyLow.rotation.x = Math.PI / 2;
  const gTopPlane = new THREE.Mesh(new THREE.CircleGeometry(0.45, 20), gTopMat);
  gTopPlane.position.z = 0.095;
  const gNeck = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.32, 0.07), makeWoodMat('#3d1c08'));
  gNeck.position.set(0, 1.02, 0.03);
  const gHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.06), makeWoodMat('#2b1305'));
  gHead.position.set(0, 1.72, 0.03);
  for (let p = 0; p < 3; p++) {
    [-0.14, 0.14].forEach((px) => {
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.06, 8), makeMetalMat('#e5e7eb', { roughnessVal: 70 }));
      peg.rotation.z = Math.PI / 2;
      peg.position.set(px, 1.62 + p * 0.09, 0.03);
      guitar.add(peg);
    });
  }
  guitar.add(gBodyLow, gTopPlane, gNeck, gHead);

  // Mahogany Counter + Security Bars + Welded Cross-Bars + Aluminum Glass Frames!
  const counter = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.55, 1.56), makeWoodMat('#472d1f', { planks: 5 }));
  counter.position.set(0, 0.78, -1.65);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(8.56, 0.13, 1.68), makeConcreteMat('#d6c6b0', { cracked: false, joints: false }));
  counterTop.position.set(0, 1.58, -1.65);

  const barMat = makeMetalMat('#334155', { roughnessVal: 112, metalness: 0.65 });
  const alu = makeMetalMat('#b8c2ce', { roughnessVal: 100, metalness: 0.6 });
  for (let bx = -3.62; bx <= 3.62; bx += 0.44) {
    if (Math.abs(bx) < 1.66) continue;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.5, 8), barMat);
    bar.position.set(bx, 2.88, -1.72);
    group.add(bar);
  }
  // Welded horizontal cross-bars & aluminum glass panels leaving WIDE clear opening x in [-1.62, +1.62]!
  [-2.77, 2.77].forEach((cx) => {
    const panelW = 2.30; // inner edges at ±(2.77 - 1.15) = ±1.62!
    [2.15, 2.85, 3.55].forEach((hy) => {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(panelW, 0.045, 0.05), barMat);
      hBar.position.set(cx, hy, -1.72);
      group.add(hBar);
    });
    // Aluminum frame channel around glass panel
    const gL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.28, 0.10), alu); gL.position.set(cx - panelW / 2, 2.75, -1.72);
    const gR = gL.clone(); gR.position.x = cx + panelW / 2;
    const gB = new THREE.Mesh(new THREE.BoxGeometry(panelW + 0.06, 0.07, 0.10), alu); gB.position.set(cx, 1.64, -1.72);
    group.add(gL, gR, gB);
  });
  const glassLeft = new THREE.Mesh(new THREE.BoxGeometry(2.22, 2.2, 0.05), makeGlassMat({ color: '#bae6fd', opacity: 0.16 }));
  glassLeft.position.set(-2.77, 2.75, -1.72);
  const glassRight = glassLeft.clone(); glassRight.position.x = 2.77;
  const barTop = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.16, 0.18), barMat);
  barTop.position.set(0, 4.10, -1.72);

  // Countertop Props: jewelry scale, calculator, ledger book, stamp pad, pen cup, receipt printer!
  const scaleBase = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.06, 0.36, 2, 0.01), makeMetalMat('#94a3b8'));
  scaleBase.position.set(-1.35, 1.68, -2.02);
  const scalePan = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 14), makeMetalMat('#e5e7eb', { roughnessVal: 70 }));
  scalePan.position.set(-1.35, 1.72, -2.06);
  const ledger = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.055, 0.62),
    makeDecalMat(makePaperPrintTex('notebook_ruled'), { roughness: 0.88 }),
  );
  ledger.position.set(-2.05, 1.67, -1.96);
  ledger.rotation.y = 0.22;
  const calc = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.035, 0.34, 2, 0.008), makeDecalMat(makeKeyboardTex('laptop'), { roughness: 0.65 }));
  calc.position.set(1.55, 1.67, -2.02);
  calc.rotation.y = -0.25;
  const printer = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.22, 0.32, 2, 0.02), makeCeramicMat('#334155'));
  printer.position.set(2.12, 1.75, -1.98);
  const receiptPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.24), makeDecalMat(makePaperPrintTex('receipt')));
  receiptPaper.rotation.x = -0.35;
  receiptPaper.position.set(2.12, 1.92, -1.88);
  const stampPad = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.045, 0.16, 2, 0.01), makeMetalMat('#991b1b'));
  stampPad.position.set(-0.98, 1.67, -2.08);
  const penCup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.16, 12), makeCeramicMat('#166534'));
  penCup.position.set(1.18, 1.72, -2.14);

  // Detailed Hero Laptop with hinged lid pivot & full keycap grid!
  const laptop = new THREE.Group();
  const lapBase = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.07, 0.78, 2, 0.02), makeMetalMat('#334155', { roughnessVal: 118 }));
  const keyDeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.018, 0.44),
    makeDecalMat(makeKeyboardTex('laptop'), { roughness: 0.6 }),
  );
  keyDeck.position.set(0, 0.04, -0.06);
  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.18), makeMetalMat('#4b5563', { roughnessVal: 105 }));
  trackpad.position.set(0, 0.04, 0.24);
  const lapPivot = new THREE.Group();
  lapPivot.position.set(0, 0.04, -0.38);
  lapPivot.rotation.x = -0.22;
  const lapLid = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.74, 0.05, 2, 0.02), makeMetalMat('#1e293b', { roughnessVal: 112 }));
  lapLid.position.set(0, 0.37, 0);
  const lapScrMat = makeDecalMat(makeLaptopScreenTex('desktop'), { glow: 0.78, roughness: 0.32 });
  const laptopScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.00, 0.62), lapScrMat);
  laptopScreen.position.set(0, 0.37, 0.032);
  lapPivot.add(lapLid, laptopScreen);
  laptop.add(lapBase, keyDeck, trackpad, lapPivot);
  laptop.position.set(0.0, 1.68, -1.30);

  // Stack of PHP 1000 bills with crisp printed face!
  const cashStack = new THREE.Group();
  const billMat = makeDecalMat(makePaperPrintTex('cash_1000'), { roughness: 0.85 });
  for (let b = 0; b < 5; b++) {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.026, 0.28), billMat);
    bill.position.set(0, b * 0.028, 0);
    bill.rotation.y = (b - 2) * 0.05;
    cashStack.add(bill);
  }
  cashStack.position.set(0.76, 1.66, -1.94);

  const pLight = new THREE.PointLight(0xffe0a3, 3.4, 14, 1.3);
  pLight.position.set(0, 4.1, -0.4);
  const backLight = new THREE.PointLight(0xd9f99d, 1.65, 10, 1.4);
  backLight.position.set(0, 3.6, -3.5);

  group.add(
    floor, wallBack, wallAccent, wallL, wallR, ceiling, ceilingFan,
    signFrame, signMesh, goldPoster, noIdPoster, bspPoster, cctvGrp,
    shelf, guitar, counter, counterTop, glassLeft, glassRight, barTop,
    scaleBase, scalePan, ledger, calc, printer, receiptPaper, stampPad, penCup,
    laptop, cashStack, pLight, backLight,
  );
  enableSetShadows(group);
  group.userData.pawnAnchors = {
    openingHalfWidth: 1.62,
    postLeftX: -1.62,
    postRightX: 1.62,
    counterFrontZ: -0.81,
    counterBackZ: -2.49,
    cashStartPos: [0.76, 1.66, -1.94],
  };

  const updateAmbient = (t) => {
    ceilingFan.rotation.y = t * 2.1;
    cctvLedMat.emissiveIntensity = Math.sin(t * 5.2) > 0.05 ? 2.4 : 0.15;
    signMat.emissiveIntensity = 0.68 + Math.sin(t * 2.4) * 0.06 + (Math.sin(t * 21.0) > 0.96 ? -0.14 : 0);
    lapScrMat.emissiveIntensity = 0.72 + Math.sin(t * 3.1) * 0.08;
  };
  group.userData.updateAmbient = updateAmbient;
  return { laptop, signMesh, cctvLed, ceilingFan, laptopScreen, lapPivot, cashStack, updateAmbient };
}

// =========================================================================
// SET 5: MALL BOUTIQUE — "PAYDAY SALE"
// =========================================================================
export function buildMallStoreInterior(group) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.2, 16),
    makeTileFloorMat('#efe8dc', '#e5dccb', '#c2b6a3', { repeat: [6, 6], polished: true }),
  );
  floor.position.set(0, -0.1, -2.5);
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 0.3), makePlasterMat('#f4ede2', { grime: 0.08, repeat: [3, 1] }));
  wallBack.position.set(0, 3.1, -6.5);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 16), makePlasterMat('#ebe0d0', { grime: 0.08, repeat: [3, 1] }));
  wallL.position.set(-5.8, 3.1, -1.5);
  const wallR = wallL.clone(); wallR.position.x = 5.8;
  addBaseboard(group, 16, 0.40, 0, -6.34, 0.09, '#c8bba8');

  // CEILING MESH (was missing!) + track lighting rails + recessed cans + AC vents + hanging pennants!
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(16, 0.22, 16), makePlasterMat('#ece6dc', { grime: 0.08, repeat: [4, 4] }));
  ceiling.position.set(0, 6.1, -2.5);
  const trackMat = makeMetalMat('#1f2937', { roughnessVal: 112 });
  [-2.6, 2.6].forEach((tx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 9.0), trackMat);
    rail.position.set(tx, 5.88, -3.2);
    group.add(rail);
    [-5.2, -3.2, -1.2].forEach((tz) => {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.26, 12), trackMat);
      can.position.set(tx, 5.72, tz);
      can.rotation.x = 0.28;
      const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), makeEmissiveSolidMat(0xfff4d6, 1.5));
      bulb.rotation.x = Math.PI / 2 + 0.28;
      bulb.position.set(tx, 5.60, tz - 0.04);
      group.add(can, bulb);
    });
  });

  // Hanging promo pennants string across top background (4 alternating designs!)
  const pennants = [];
  const penVariants = ['pennant', 'pennant_payday', 'pennant_b1t1', 'pennant_new'];
  const penMats = penVariants.map((pv) => makeDecalMat(makePaperPrintTex(pv), { side: THREE.DoubleSide, roughness: 0.8 }));
  const cord = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.03, 0.03), makeMetalMat('#94a3b8'));
  cord.position.set(0, 5.22, -4.4);
  group.add(cord);
  for (let i = 0; i < 7; i++) {
    const pPivot = new THREE.Group();
    pPivot.position.set(-3.6 + i * 1.2, 5.20, -4.4);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.72), penMats[i % penMats.length]);
    flag.position.y = -0.38;
    pPivot.add(flag);
    group.add(pPivot);
    pennants.push(pPivot);
  }

  // Wood slat accent wall over recessed dark shadow backing!
  const shadowBack = new THREE.Mesh(new THREE.BoxGeometry(9.8, 5.6, 0.08), makeWoodMat('#2b2119', { planks: 3 }));
  shadowBack.position.set(0, 2.9, -6.34);
  group.add(shadowBack);
  const slatMat = makeWoodMat('#b68b60', { planks: 2, vertical: true });
  for (let sx = -4.5; sx <= 4.5; sx += 0.44) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.6, 0.14), slatMat);
    slat.position.set(sx, 2.9, -6.26);
    group.add(slat);
  }

  // Dimensional rigged "PAYDAY SALE" lightbox sign
  const signBox = new THREE.Mesh(new THREE.BoxGeometry(4.85, 1.32, 0.22), makeMetalMat('#9f1239', { roughnessVal: 115 }));
  signBox.position.set(0, 4.35, -6.12);
  const saleMat = makeDecalMat(
    makeSignTex('PAYDAY SALE', 'NEW ARRIVALS • 50% OFF', { bg: '#e11d48', fg: '#ffffff', border: '#fde047', w: 896, h: 240 }),
    { glow: 0.75, roughness: 0.42 },
  );
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.65, 1.15), saleMat);
  signMesh.position.set(0, 4.35, -6.00);

  // Detailed Garment Racks with caster wheels, hangers, contoured collared shirts & price tags!
  const racks = [];
  const makeClothingRack = (rx, rz, rotY = 0) => {
    const rk = new THREE.Group();
    const poleMat = makeMetalMat('#222a35', { roughnessVal: 95, metalness: 0.7 });
    const barTop = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 12), poleMat);
    barTop.rotation.z = Math.PI / 2;
    barTop.position.y = 2.15;
    [-1.25, 1.25].forEach((px) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.12, 10), poleMat);
      leg.position.set(px, 1.10, 0);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.86), poleMat);
      foot.position.set(px, 0.11, 0);
      [-0.36, 0.36].forEach((wz) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 10), makeLeatherMat('#0f172a'));
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(px, 0.048, wz);
        rk.add(wheel);
      });
      rk.add(leg, foot);
    });
    const shirtCols = ['#dc2626', '#2563eb', '#f59e0b', '#10b981', '#7c3aed', '#f1f5f9', '#ec4899'];
    const trimCols = ['#991b1b', '#1d4ed8', '#b45309', '#047857', '#5b21b6', '#cbd5e1', '#be185d'];
    const hangers = [];
    shirtCols.forEach((col, i) => {
      const hGrp = new THREE.Group();
      hGrp.position.set(-0.96 + i * 0.32, 2.13, 0);
      // Wire hanger hook
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.01, 6, 12, Math.PI * 1.4), makeMetalMat('#cbd5e1', { roughnessVal: 80 }));
      hook.position.y = 0.01;
      // Contoured garment shoulders + tapered torso + short sleeve drapes + collar rib + hem trim + tag
      const fMat = makeFabricMat(col, { pattern: i % 2 === 0 ? 'weave' : 'stripe' });
      const tMat = makeFabricMat(trimCols[i], { pattern: 'weave' });
      const shBody = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.82, 0.54, 3, 0.045), fMat);
      shBody.position.y = -0.54;
      const shShoulder = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.14, 0.66, 2, 0.05), fMat);
      shShoulder.position.y = -0.14;
      // Short draped side sleeves
      [-0.35, 0.35].forEach((sz, si) => {
        const slv = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.24, 0.14, 2, 0.04), fMat);
        slv.position.set(0, -0.24, sz);
        slv.rotation.x = si === 0 ? 0.18 : -0.18;
        hGrp.add(slv);
      });
      // Ribbed collar ring + contrasting hem cuff band
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 6, 14), tMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, -0.07, 0);
      const hem = new THREE.Mesh(new RoundedBoxGeometry(0.152, 0.065, 0.555, 2, 0.015), tMat);
      hem.position.set(0, -0.92, 0);
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.12), makeDecalMat(makePaperPrintTex('receipt')));
      tag.position.set(0.09, -0.42, 0.24);
      tag.rotation.y = Math.PI / 2;
      hGrp.add(hook, shShoulder, shBody, collar, hem, tag);
      rk.add(hGrp);
      hangers.push(hGrp);
    });
    rk.add(barTop);
    rk.position.set(rx, 0, rz);
    rk.rotation.y = rotY;
    rk.userData.hangers = hangers;
    group.add(rk);
    racks.push(rk);
  };
  makeClothingRack(-3.0, -4.4, 0.28);
  makeClothingRack(3.0, -4.4, -0.28);

  // Textured terrazzo & warm-wood sneaker display pedestal offset cleanly right of center (clear of Anak's legs!)
  const pedGrp = new THREE.Group();
  pedGrp.position.set(1.55, 0, -5.05);
  const pedPlinth = new THREE.Mesh(new RoundedBoxGeometry(2.12, 0.22, 1.18, 2, 0.025), makeWoodMat('#7a5338', { planks: 3 }));
  pedPlinth.position.y = 0.11;
  const pedBody = new THREE.Mesh(new RoundedBoxGeometry(1.98, 0.78, 1.08, 2, 0.04), makeTileFloorMat('#d8cec0', '#c9beaf', '#9e9281', { repeat: [2, 1], polished: true }));
  pedBody.position.y = 0.61;
  const pedTop = new THREE.Mesh(new RoundedBoxGeometry(2.08, 0.09, 1.16, 2, 0.02), makeWoodMat('#9a6f4b', { planks: 2 }));
  pedTop.position.y = 1.04;
  pedGrp.add(pedPlinth, pedBody, pedTop);
  const shoeBox1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.38), makeDecalMat(makeShoeBoxTex('APEX', '#f97316')));
  shoeBox1.position.set(1.06, 1.225, -5.00); shoeBox1.rotation.y = 0.24;
  const shoeBox2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.38), makeDecalMat(makeShoeBoxTex('VOLT', '#2563eb')));
  shoeBox2.position.set(2.02, 1.225, -5.08); shoeBox2.rotation.y = -0.26;
  // Two sculpted matte display sneakers sitting atop the branded boxes!
  const makeSneaker = (sx, sy, sz, rotY, upperHex) => {
    const sk = new THREE.Group();
    const sole = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.055, 0.14, 2, 0.016), makeCeramicMat('#f8fafc'));
    const upper = new THREE.Mesh(new RoundedBoxGeometry(0.23, 0.11, 0.115, 2, 0.032), makeFabricMat(upperHex, { pattern: 'weave' }));
    upper.position.set(-0.02, 0.06, 0);
    const collar = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.06, 0.105, 2, 0.02), makeFabricMat('#1e293b', { pattern: 'weave' }));
    collar.position.set(-0.08, 0.105, 0);
    sk.add(sole, upper, collar);
    sk.position.set(sx, sy, sz);
    sk.rotation.y = rotY;
    return sk;
  };
  const snk1 = makeSneaker(1.06, 1.395, -5.00, 0.42, '#ea580c');
  const snk2 = makeSneaker(2.02, 1.395, -5.08, -0.38, '#2563eb');

  // Side POS checkout counter + glowing POS screen + stacked shopping bags + floor mirror!
  const posCounter = new THREE.Group();
  posCounter.position.set(-4.65, 0, -2.5);
  posCounter.rotation.y = Math.PI / 2;
  const pcBase = new THREE.Mesh(new RoundedBoxGeometry(2.2, 1.05, 0.92, 2, 0.03), makeWoodMat('#e5d6c3', { planks: 3 }));
  pcBase.position.y = 0.52;
  const pcTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 1.02), makeConcreteMat('#f8fafc', { cracked: false, joints: false }));
  pcTop.position.y = 1.08;
  const pcMon = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.06), makeMetalMat('#1f2937'));
  pcMon.position.set(-0.35, 1.42, 0);
  const pcScr = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.38), makeDecalMat(makeCityMonitorTex('pos'), { glow: 0.7 }));
  pcScr.position.set(-0.35, 1.42, 0.035);
  const stackBag = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.22), makeDecalMat(makeShoppingBagTex('STYLE', '#f97316')));
  stackBag.position.set(0.58, 1.35, 0.08);
  posCounter.add(pcBase, pcTop, pcMon, pcScr, stackBag);

  const mirrorGrp = new THREE.Group();
  mirrorGrp.position.set(4.85, 1.55, -2.4);
  mirrorGrp.rotation.y = -Math.PI / 2;
  const mFrame = new THREE.Mesh(new RoundedBoxGeometry(1.15, 2.75, 0.09, 2, 0.02), makeMetalMat('#c9a252', { roughnessVal: 92, metalness: 0.7 }));
  const mGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 2.55), makeGlassMat({ color: '#e2e8f0', opacity: 0.65 }));
  mGlass.position.z = 0.05;
  mirrorGrp.add(mFrame, mGlass);

  const pL = makePottedPlant(1.2); pL.position.set(-4.4, 0, -5.55);
  const pR = makePottedPlant(1.2); pR.position.set(4.4, 0, -5.55);
  const plants = [pL, pR];

  const brightSpot1 = new THREE.PointLight(0xfff1d6, 3.6, 18, 1.2);
  brightSpot1.position.set(0, 4.9, -1.8);
  const brightSpot2 = new THREE.PointLight(0xffe4c4, 2.2, 14, 1.3);
  brightSpot2.position.set(0, 4.2, -4.5);

  group.add(
    floor, wallBack, wallL, wallR, ceiling, signBox, signMesh,
    pedGrp, shoeBox1, shoeBox2, snk1, snk2, posCounter, mirrorGrp,
    pL, pR, brightSpot1, brightSpot2,
  );
  enableSetShadows(group);
  group.userData.mallAnchors = {
    pedestalPos: [1.55, 0.0, -5.05],
  };

  const updateAmbient = (t) => {
    racks.forEach((rk, ri) => {
      (rk.userData.hangers ?? []).forEach((h, hi) => {
        h.rotation.z = Math.sin(t * 1.45 + ri * 1.2 + hi * 0.55) * 0.032;
      });
    });
    pennants.forEach((p, i) => {
      p.rotation.x = Math.sin(t * 1.85 + i * 0.75) * 0.095;
    });
    saleMat.emissiveIntensity = 0.72 + Math.sin(t * 2.8) * 0.08;
    plants.forEach((pl, i) => {
      if (pl.userData.leafGroup) pl.userData.leafGroup.rotation.z = Math.sin(t * 1.2 + i) * 0.024;
    });
  };
  group.userData.updateAmbient = updateAmbient;
  return { signMesh, racks, pennants, plants, updateAmbient };
}

// =========================================================================
// SET 6: FILIPINO HOUSE FRONT PORCH (BEHIND z = -5.0 — ZERO ROAD COLLISION!)
// =========================================================================
export function buildHouseFrontPorch(group) {
  const porch = new THREE.Group();

  // Exact geometry anchors documented for Worker M5 & QA scripts!
  porch.userData.anchors = {
    curbZ: -5.0,
    lotMinZ: -10.8,
    lotMaxZ: -5.0,
    yardTopY: 0.14,
    porchFloorY: 0.46,
    porchFrontZ: -6.95,
    porchBackZ: -9.15,
    porchCenterZ: -8.05,
    step1CenterZ: -6.18,
    step2CenterZ: -6.68,
    doorZ: -9.10,
    doorPivotPos: [0.88, 0.46, -9.10],
    gateZ: -5.18,
    streetCrouchPos: [-0.30, 0.04, -3.50],
  };

  // Concrete yard pad behind curb line z = -5.0 (ZERO overlap with road z > -5.0!)
  const concWeathered = makeConcreteMat('#858c96', { cracked: true, joints: true, repeat: [3, 2] });
  const concClean = makeConcreteMat('#a3aab3', { cracked: false, joints: true, repeat: [2, 2] });
  const curb = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.16, 0.32), makeConcreteMat('#b0b6be', { cracked: true, joints: true }));
  curb.position.set(0, 0.08, -5.08);
  const yard = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.14, 5.75), concWeathered);
  yard.position.set(0, 0.07, -7.95);
  // Stepping stone walkway leading from gate to porch stairs
  for (let i = 0; i < 2; i++) {
    const stone = new THREE.Mesh(new RoundedBoxGeometry(1.85, 0.03, 0.46, 2, 0.01), concClean);
    stone.position.set(0, 0.155, -5.55 - i * 0.48);
    porch.add(stone);
  }

  // Porch deck + 2 concrete steps with bullnose trim
  const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.46, 2.2), concClean);
  porchFloor.position.set(0, 0.23, -8.05);
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 0.54), concClean);
  step1.position.set(0, 0.21, -6.18);
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.26, 0.52), concClean);
  step2.position.set(0, 0.27, -6.68);

  // Two-story Filipino stucco hollow-block house facade (split around REAL doorway cutout!)
  const wallLowerMat = makePlasterMat('#d6c8b4', { grime: 0.32, streaks: true, repeat: [2, 1] });
  const wallUpperMat = makePlasterMat('#b6a590', { grime: 0.34, streaks: true, repeat: [3, 1] });
  const wallLowerL = new THREE.Mesh(new THREE.BoxGeometry(3.55, 3.65, 0.42), wallLowerMat);
  wallLowerL.position.set(-2.68, 2.15, -9.28);
  const wallLowerR = wallLowerL.clone(); wallLowerR.position.x = 2.68;
  const wallLowerTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.96, 0.42), wallLowerMat);
  wallLowerTop.position.set(0, 3.55, -9.28);
  const wallUpper = new THREE.Mesh(new THREE.BoxGeometry(9.0, 3.25, 2.8), wallUpperMat);
  wallUpper.position.set(0, 5.55, -10.55);
  const ledgeBand = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.26, 3.0), makeConcreteMat('#c8c2b8', { cracked: false, joints: false }));
  ledgeBand.position.set(0, 3.92, -10.45);
  // Upper parapet cornice + pitched corrugated GI main roof overhang (eliminates flat box top!)
  const upperCornice = new THREE.Mesh(new THREE.BoxGeometry(9.45, 0.22, 3.35), makeConcreteMat('#bfb8ad', { cracked: false, joints: false }));
  upperCornice.position.set(0, 7.18, -10.35);
  const upperRoofMat = makeCorrugatedMat('#3a424e', { rust: 0.28, repeat: [5, 2] });
  const roofSlopeF = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.14, 2.55), upperRoofMat);
  roofSlopeF.position.set(0, 7.82, -9.55);
  roofSlopeF.rotation.x = 0.44;
  const roofSlopeB = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.14, 2.55), upperRoofMat);
  roofSlopeB.position.set(0, 7.82, -11.55);
  roofSlopeB.rotation.x = -0.44;
  const ridgeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 10.0, 8), makeMetalMat('#2b333d', { roughnessVal: 130 }));
  ridgeCap.rotation.z = Math.PI / 2;
  ridgeCap.position.set(0, 8.42, -10.55);
  const upperFascia = new THREE.Mesh(new THREE.BoxGeometry(9.92, 0.24, 0.10), makeWoodMat('#422c1d', { planks: 2 }));
  upperFascia.position.set(0, 7.22, -8.38);
  const upperGutter = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 9.95, 10, 1, false, 0, Math.PI), makeMetalMat('#3f4854', { roughnessVal: 120 }));
  upperGutter.rotation.z = Math.PI / 2;
  upperGutter.rotation.y = Math.PI;
  upperGutter.position.set(0, 7.10, -8.32);
  // Gable attic fill triangles approximated cleanly with tapered prism
  const gableFill = new THREE.Mesh(new THREE.BoxGeometry(9.05, 0.95, 1.5), wallUpperMat);
  gableFill.position.set(0, 7.62, -10.55);
  porch.add(upperCornice, roofSlopeF, roofSlopeB, ridgeCap, upperFascia, upperGutter, gableFill);
  // Concrete corner quoins / side return walls
  [-4.42, 4.42].forEach((qx) => {
    const q = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.85, 3.2), makeConcreteMat('#b8b0a4', { cracked: true, joints: true }));
    q.position.set(qx, 2.0, -10.65);
    porch.add(q);
  });

  // Corrugated GI porch roof + wooden fascia + gutter + vertical downspout pipe!
  const roof = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 3.0), makeCorrugatedMat('#49525e', { rust: 0.30, repeat: [4, 1] }));
  roof.position.set(0, 3.82, -7.85);
  roof.rotation.x = 0.18;
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.22, 0.09), makeWoodMat('#4c3322', { planks: 2 }));
  fascia.position.set(0, 3.56, -6.38);
  const gutter = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 7.9, 10, 1, false, 0, Math.PI), makeMetalMat('#3f4854', { roughnessVal: 120 }));
  gutter.rotation.z = Math.PI / 2;
  gutter.rotation.y = Math.PI;
  gutter.position.set(0, 3.45, -6.34);
  const downspout = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.4, 8), makeMetalMat('#3f4854', { roughnessVal: 125 }));
  downspout.position.set(3.52, 1.85, -6.48);

  // Porch pillars with plinth bases & capital moldings!
  const colMat = makePlasterMat('#e6dfd2', { grime: 0.26, streaks: true });
  [-3.05, 3.05].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.15, 0.28), colMat);
    col.position.set(px, 2.04, -7.12);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.42), concClean);
    plinth.position.set(px, 0.60, -7.12);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.18, 0.40), concClean);
    cap.position.set(px, 3.58, -7.12);
    porch.add(col, plinth, cap);
  });

  // ACTUAL WROUGHT-IRON PORCH RAILINGS (front flanking steps + side returns!)
  const ironMat = makeMetalMat('#1f262e', { roughnessVal: 128, metalness: 0.72 });
  const buildRailing = (x0, z0, x1, z1, picketCount = 6) => {
    const dx = x1 - x0; const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const rg = new THREE.Group();
    rg.position.set((x0 + x1) / 2, 0.46, (z0 + z1) / 2);
    rg.rotation.y = ang;
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, len), ironMat);
    topRail.position.y = 0.92;
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, len), ironMat);
    botRail.position.y = 0.16;
    rg.add(topRail, botRail);
    for (let i = 1; i < picketCount; i++) {
      const pz = -len / 2 + (i / picketCount) * len;
      const pkt = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.76, 6), ironMat);
      pkt.position.set(0, 0.54, pz);
      rg.add(pkt);
      if (i % 2 === 1) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 6, 12), ironMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(0, 0.74, pz);
        rg.add(ring);
      }
    }
    porch.add(rg);
  };
  buildRailing(-3.05, -7.12, -1.32, -7.12, 7);
  buildRailing(1.32, -7.12, 3.05, -7.12, 7);
  buildRailing(-3.05, -9.12, -3.05, -7.12, 7);
  buildRailing(3.05, -9.12, 3.05, -7.12, 7);

  // RECESSED WARM INTERIOR HALLWAY behind open doorway (NO flat yellow square!)
  const hallFloor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 3.5), makeTileFloorMat('#d9cbb8', '#ccbba5', '#8c7d6b', { repeat: [3, 3] }));
  hallFloor.position.set(0, 0.42, -11.0);
  const hallBack = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.6, 0.25), makePlasterMat('#c99d68', { grime: 0.25 }));
  hallBack.position.set(0, 2.2, -12.6);
  const hallWain = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.15, 0.28), makeWainscotMat('#5c3d28'));
  hallWain.position.set(0, 1.0, -12.58);
  const hallL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 3.6), makePlasterMat('#b88b58', { grime: 0.25 }));
  hallL.position.set(-2.15, 2.2, -10.9);
  const hallR = hallL.clone(); hallR.position.x = 2.15;
  const hallCeil = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.2, 3.6), makePlasterMat('#e8cfad'));
  hallCeil.position.set(0, 3.9, -10.9);
  const hallArt = makeFramedPicture(0.95, 0.72, 'family_sala', '#4a3222');
  hallArt.position.set(0, 2.25, -12.42);
  const hallTable = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 0.42), makeWoodMat('#5c3c24'));
  hallTable.position.set(0, 0.88, -12.18);
  const hallBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), makeEmissiveSolidMat(0xffe4a8, 1.9));
  hallBulb.position.set(0, 3.32, -10.5);
  const doorLight = new THREE.PointLight(0xffb85c, 4.4, 15, 1.25);
  doorLight.position.set(0, 2.85, -8.4);

  // Molded casing + Hinged Paneled Front Door (`doorPivot`)
  const casingMat = makeWoodMat('#4c301e', { planks: 3 });
  const cL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.92, 0.50), casingMat); cL.position.set(-0.95, 1.92, -9.24);
  const cR = cL.clone(); cR.position.x = 0.95;
  const cTop = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.20, 0.52), casingMat); cTop.position.set(0, 3.28, -9.24);
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.88, 0.46, -9.10);
  const doorSlab = new THREE.Mesh(new RoundedBoxGeometry(1.76, 2.74, 0.13, 2, 0.02), makeWoodMat('#573722', { planks: 4, vertical: true }));
  doorSlab.position.set(-0.88, 1.37, 0);
  doorPivot.add(doorSlab);
  [[-0.48, 1.96], [-1.28, 1.96], [-0.48, 0.78], [-1.28, 0.78]].forEach(([px, py]) => {
    const rec = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.82, 0.16), makeWoodMat('#422717'));
    rec.position.set(px, py, 0);
    doorPivot.add(rec);
  });
  const brass = makeMetalMat('#d9aa43', { roughnessVal: 92, metalness: 0.72 });
  const dKnob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), brass);
  dKnob.position.set(-1.54, 1.28, 0.12);
  [0.5, 1.4, 2.3].forEach((hy) => {
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.14, 8), brass);
    h.position.set(-0.02, hy, 0.08);
    doorPivot.add(h);
  });
  doorPivot.add(dKnob);
  doorPivot.rotation.y = -0.96; // wide ajar spilling warm hallway light!

  // Recessed Jalousie & Wrought-Iron Grille Front Windows — 4 DISTINCT curtain/blinds/lit variants!
  const makePorchWindow = (wx, wy, wz, w = 1.48, h = 1.42, variantIdx = 0) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    const glowByVar = [0.62, 0.30, 0.08, 0.46];
    const slatColByVar = ['#fde68a', '#d4a373', '#475569', '#e6c28b'];
    const slatOpByVar = [0.42, 0.48, 0.72, 0.48];
    const vMode = ((variantIdx | 0) % 4 + 4) % 4;
    const backing = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      makeDecalMat(makeWindowExteriorTex('porch_curtain', vMode), { glow: glowByVar[vMode], roughness: 0.85 }),
    );
    backing.position.z = -0.02;
    const fTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.14, 0.22), casingMat); fTop.position.set(0, h / 2 + 0.05, 0.04);
    const fSill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.30, 0.14, 0.30), concClean); fSill.position.set(0, -h / 2 - 0.06, 0.08);
    const fL = new THREE.Mesh(new THREE.BoxGeometry(0.12, h + 0.1, 0.20), casingMat); fL.position.set(-w / 2 - 0.05, 0, 0.04);
    const fR = fL.clone(); fR.position.x = w / 2 + 0.05;
    wg.add(backing, fTop, fSill, fL, fR);
    // Jalousie horizontal louvers
    const slatAngle = vMode === 2 ? 0.16 : vMode === 3 ? 0.62 : 0.45;
    for (let l = 0; l < 6; l++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.03, 0.11), makeGlassMat({ color: slatColByVar[vMode], opacity: slatOpByVar[vMode] }));
      slat.position.set(0, h * 0.38 - l * (h * 0.15), 0.04);
      slat.rotation.x = slatAngle;
      wg.add(slat);
    }
    // Security iron grille vertical bars
    for (let gx = -w * 0.36; gx <= w * 0.36; gx += w * 0.24) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, h, 6), ironMat);
      bar.position.set(gx, 0, 0.10);
      wg.add(bar);
    }
    porch.add(wg);
  };
  makePorchWindow(-2.45, 2.25, -9.01, 1.44, 1.40, 0); // warm living room
  makePorchWindow(2.45, 2.25, -9.01, 1.44, 1.40, 3);  // warm ajar blinds
  makePorchWindow(-2.5, 5.45, -9.08, 1.32, 1.24, 2);  // dark sleeping bedroom
  makePorchWindow(0, 5.45, -9.08, 1.32, 1.24, 1);     // dim curtained bedroom
  makePorchWindow(2.5, 5.45, -9.08, 1.32, 1.24, 2);   // dark sleeping blinds

  // Filipino Porch Storytelling Props: 42-B house number moved cleanly RIGHT of door (zero lantern glare!)
  const houseNum = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.24, 0.04),
    makeDecalMat(makePaperPrintTex('house_number'), { roughness: 0.62 }),
  );
  houseNum.position.set(1.33, 2.48, -9.02);
  const meter = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.34, 0.16),
    makeDecalMat(makePaperPrintTex('meter_face'), { roughness: 0.65 }),
  );
  meter.position.set(-3.75, 2.28, -9.00);
  const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 8), makeMetalMat('#64748b'));
  conduit.position.set(-3.75, 3.65, -9.00);
  const doormat = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 0.03, 0.68, 2, 0.01),
    makeDecalMat(makeDoormatTex(), { roughness: 0.94 }),
  );
  doormat.position.set(0, 0.475, -8.55);
  const porchSlippers = makeSlippersPair('#dc2626');
  porchSlippers.position.set(-1.12, 0.46, -8.52);

  // Metal-cage Porch Lantern + Orbiting Night Moths!
  const lanternGrp = new THREE.Group();
  lanternGrp.position.set(-1.35, 3.12, -8.98);
  const lBracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.24), ironMat);
  lBracket.position.z = -0.08;
  const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.14, 4), ironMat);
  lCap.rotation.y = Math.PI / 4;
  lCap.position.y = 0.22;
  const lCore = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.15, 8), makeEmissiveSolidMat(0xfff1ba, 1.9));
  const lBot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.22), ironMat);
  lBot.position.y = -0.18;
  lanternGrp.add(lBracket, lCap, lCore, lBot);
  const lanternLight = new THREE.PointLight(0xffd27a, 1.95, 8.5, 1.5);
  lanternLight.position.set(-1.35, 3.05, -8.65);

  const moths = [];
  const mothMat = makeEmissiveSolidMat(0xfef3c7, 1.1);
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.025, 0.02), mothMat);
    m.userData.noShadow = true;
    porch.add(m);
    moths.push({ mesh: m, phase: i * 1.57, r: 0.26 + i * 0.08, speed: 2.8 + i * 0.45 });
  }

  // Front concrete hollow-block fence + coping stones + capped gate pillars + open wrought-iron gate!
  const fenceMat = makeConcreteMat('#8a9199', { cracked: true, joints: true, repeat: [2, 1] });
  [-3.25, 3.25].forEach((fx) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.25, 0.28), fenceMat);
    wall.position.set(fx, 0.625, -5.18);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(3.58, 0.10, 0.36), concClean);
    coping.position.set(fx, 1.28, -5.18);
    porch.add(wall, coping);
  });
  [-1.48, 1.48].forEach((px, idx) => {
    const gp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.58, 0.42), concClean);
    gp.position.set(px, 0.79, -5.18);
    const gCap = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.12, 0.50), fenceMat);
    gCap.position.set(px, 1.62, -5.18);
    porch.add(gp, gCap);
    // Open iron gate leaf swung inward into yard
    const leaf = new THREE.Group();
    leaf.position.set(px + (idx === 0 ? 0.18 : -0.18), 0.18, -5.22);
    leaf.rotation.y = idx === 0 ? 1.15 : -1.15;
    const gFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.05), ironMat);
    gFrame.position.set(idx === 0 ? 0.59 : -0.59, 1.15, 0);
    const gBot = gFrame.clone(); gBot.position.y = 0.08;
    leaf.add(gFrame, gBot);
    for (let k = 0; k < 5; k++) {
      const bx = (idx === 0 ? 1 : -1) * (0.14 + k * 0.23);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.12, 6), ironMat);
      bar.position.set(bx, 0.62, 0);
      leaf.add(bar);
    }
    porch.add(leaf);
  });

  // Two detailed potted plants on porch
  const p1 = makePottedPlant(1.0); p1.position.set(-2.35, 0.46, -7.65);
  const p2 = makePottedPlant(1.0); p2.position.set(2.35, 0.46, -7.65);
  const plants = [p1, p2];

  // Subtle light drizzle streaks pushed cleanly to outer flanks (|x| > 1.38) or behind porch plane
  // so NO sharp white vertical scratch cuts across Tatay's face/arm in S15 close-up!
  const rainGroup = new THREE.Group();
  rainGroup.userData.isMote = true;
  const rainMat = makeGlowStreakMat('#bae6fd', 0.22, true);
  const drops = [];
  for (let i = 0; i < 36; i++) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.42), rainMat);
    d.userData.noShadow = true;
    const rawX = ((i * 37) % 100 / 100 - 0.5) * 11;
    // Push any streak out of the central close-up actor corridor [-1.38, +1.38]
    const rx = Math.abs(rawX) < 1.38 ? (rawX < 0 ? -1.42 - (i % 5) * 0.45 : 1.42 + (i % 5) * 0.45) : rawX;
    const rz = i % 4 === 0 ? (-1.2 - (i % 7) * 0.48) : (-5.1 - ((i * 53) % 100 / 100) * 3.8);
    const ph = (i * 0.13) % 1;
    rainGroup.add(d);
    drops.push({ mesh: d, rx, rz, ph });
  }

  porch.add(
    curb, yard, porchFloor, step1, step2, wallLowerL, wallLowerR, wallLowerTop, wallUpper, ledgeBand,
    roof, fascia, gutter, downspout, hallFloor, hallBack, hallWain, hallL, hallR, hallCeil, hallArt, hallTable, hallBulb,
    doorLight, cL, cR, cTop, doorPivot, houseNum, meter, conduit, doormat, porchSlippers,
    lanternGrp, lanternLight, p1, p2, rainGroup,
  );
  group.add(porch);
  group.userData.porchAnchors = porch.userData.anchors;
  enableSetShadows(porch);

  const prevAmbient = group.userData?.updateAmbient;
  const updateAmbient = (t, rawU, ctx) => {
    if (prevAmbient && prevAmbient !== updateAmbient) prevAmbient(t, rawU, ctx);
    moths.forEach((mo) => {
      const a = t * mo.speed + mo.phase;
      mo.mesh.position.set(
        -1.35 + Math.cos(a) * mo.r,
        3.12 + Math.sin(a * 1.7) * 0.16,
        -8.92 + Math.sin(a) * mo.r * 0.65,
      );
      mo.mesh.rotation.y = a;
    });
    lanternLight.intensity = 1.9 + Math.sin(t * 4.2) * 0.18;
    doorLight.intensity = 4.3 + Math.sin(t * 2.1) * 0.22;
    plants.forEach((pl, i) => {
      if (pl.userData.leafGroup) pl.userData.leafGroup.rotation.z = Math.sin(t * 1.45 + i * 1.3) * 0.04;
    });
    drops.forEach((dr) => {
      const u = (t * 2.4 + dr.ph) % 1;
      dr.mesh.position.set(dr.rx, 6.2 - u * 6.4, dr.rz);
    });
  };
  group.userData.updateAmbient = updateAmbient;
  porch.userData.updateAmbient = updateAmbient;
  return { doorPivot, lanternLight, moths, plants, rainGroup, updateAmbient };
}
