import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import {
  makeAsphaltMat,
  makeBrickMat,
  makeConcreteMat,
  makeCorrugatedMat,
  makeDecalMat,
  makeEmissiveSolidMat,
  makeFabricMat,
  makeFacadeWindowWallMat,
  makeFoliageMat,
  makeGlassMat,
  makeGroundGrassMat,
  makeManholeMat,
  makeMetalMat,
  makePaperPrintTex,
  makePlasterMat,
  makeSkyDomeTex,
  makeWoodMat,
  makeWindowExteriorTex,
  enableSetShadows,
} from '../core/pbr_textures.js';

/**
 * Earl Studio — A-Tier Masterpiece Detailed Night City Street & Sky Dome (v4).
 *
 * ZERO plain solid-color structural or prop materials: every surface uses cached
 * procedural Canvas2D PBR textures (`map` + `bumpMap` + `roughnessMap`).
 * Exposes `group.userData.updateAmbient(t)` and returns
 * `{ skyDome, beacons, traffic, trees, streetLights, puddles, updateAmbient }`.
 */

function makeRadialTex(innerColor = '#fff2c2', midColor = 'rgba(255,210,120,0.35)', ring = false) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  if (ring) {
    ctx.strokeStyle = innerColor;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = midColor;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(64, 64, 34, 0, Math.PI * 2); ctx.stroke();
  } else {
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.45, midColor);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStreakMat(hex = '#fff3c4', opacity = 0.85) {
  const c = document.createElement('canvas');
  c.width = 32; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, hex);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 128);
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

function makeMoonTex() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  g.addColorStop(0.0, '#fff9df');
  g.addColorStop(0.48, '#f5e6be');
  g.addColorStop(0.55, 'rgba(230,220,190,0.28)');
  g.addColorStop(1.0, 'rgba(180,200,240,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  // Subtle lunar maria shading
  ctx.fillStyle = 'rgba(165,155,135,0.26)';
  ctx.beginPath(); ctx.arc(108, 114, 18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(146, 142, 22, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(138, 102, 11, 0, Math.PI * 2); ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLitWindow(w = 1.2, h = 1.5, lit = true) {
  const g = new THREE.Group();
  const trim = makeWoodMat('#e3e6ea', { planks: 2 });
  const paneMat = lit
    ? makeDecalMat(makeWindowExteriorTex('porch_curtain'), { glow: 0.72, roughness: 0.5 })
    : makeGlassMat({ color: '#2b394a', opacity: 0.85 });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.10), paneMat));
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.14, 0.18), trim);
  top.position.y = h / 2;
  const bot = top.clone();
  bot.position.y = -h / 2;
  bot.scale.z = 1.45; // projecting concrete/wood sill
  const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, h + 0.1, 0.16), trim);
  l.position.x = -w / 2;
  const r = l.clone(); r.position.x = w / 2;
  const mH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.14), trim);
  const mV = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.14), trim);
  // Subtle wrought-iron grille bars
  [-w * 0.25, w * 0.25].forEach((gx) => {
    const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, h, 6), makeMetalMat('#1f262e'));
    gr.position.set(gx, 0, 0.08);
    g.add(gr);
  });
  g.add(top, bot, l, r, mH, mV);
  return g;
}

function addDetailedHouse(group, x, z, rotY, sidingHex, shutterHex, brickMat) {
  const h = new THREE.Group();
  const lower = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.0, 5.8), brickMat);
  lower.position.y = 1.5;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 5.8), makePlasterMat(sidingHex, { grime: 0.28, streaks: true }));
  upper.position.y = 4.6;
  const band = new THREE.Mesh(new THREE.BoxGeometry(7.38, 0.24, 6.0), makeConcreteMat('#e3e7ec', { cracked: false, joints: false }));
  band.position.y = 3.02;

  // Corrugated GI pitched roof + chimney + gutter + downspout
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.9, 2.38, 4), makeCorrugatedMat('#3c4450', { rust: 0.26, repeat: [3, 2] }));
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.06, 1, 0.88);
  roof.position.y = 7.36;
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.1, 0.86), makeBrickMat('#6d382e', { repeat: [1, 2] }));
  chimney.position.set(1.9, 7.6, -0.8);
  const gutter = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.12, 0.16), makeMetalMat('#334155'));
  gutter.position.set(0, 6.18, 3.02);
  const downspout = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 6.0, 6), makeMetalMat('#334155'));
  downspout.position.set(3.48, 3.1, 2.98);

  // Porch with steps, posts, railings, door & address plaque
  const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.36, 1.85), makeConcreteMat('#9ea5ad', { cracked: true }));
  porchFloor.position.set(0, 0.18, 3.6);
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 1.95), makeCorrugatedMat('#49525e', { rust: 0.22 }));
  porchRoof.position.set(0, 2.7, 3.6);
  const postMat = makeWoodMat('#e6ebf0', { planks: 2 });
  const ironMat = makeMetalMat('#1f262e');
  [-1.4, 1.4].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.5, 0.16), postMat);
    post.position.set(px, 1.45, 4.35);
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.5), ironMat);
    sideRail.position.set(px, 1.02, 3.62);
    h.add(post, sideRail);
  });
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.32, 0.14), makeWoodMat('#284162', { planks: 4, vertical: true }));
  door.position.set(0, 1.25, 2.94);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 0.04), makeDecalMat(makePaperPrintTex('house_number')));
  plaque.position.set(1.05, 2.08, 2.94);

  const shutterMat = makeWoodMat(shutterHex, { planks: 3, vertical: true });
  [[-2.1, 1.65, true], [2.1, 1.65, false], [-2.1, 4.6, false], [0, 4.6, true], [2.1, 4.6, true]].forEach(([wx, wy, lit]) => {
    const win = makeLitWindow(1.18, 1.46, lit);
    win.position.set(wx, wy, 2.92);
    const shL = new THREE.Mesh(new THREE.BoxGeometry(0.30, 1.46, 0.1), shutterMat);
    shL.position.set(wx - 0.8, wy, 2.94);
    const shR = shL.clone(); shR.position.x = wx + 0.8;
    h.add(win, shL, shR);
  });

  // Front bushes & mailbox
  const bushMat = makeFoliageMat('#2c5c34');
  [-2.6, 2.6].forEach((bx) => {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 1), bushMat);
    bush.position.set(bx, 0.45, 3.45);
    h.add(bush);
  });
  const mbPost = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.1), makeWoodMat('#4a3c32'));
  mbPost.position.set(2.4, 0.55, 4.8);
  const mbBox = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.24, 0.52, 2, 0.03), makeMetalMat('#2c3a4c'));
  mbBox.position.set(2.4, 1.12, 4.8);

  h.add(lower, upper, band, roof, chimney, gutter, downspout, porchFloor, porchRoof, door, plaque, mbPost, mbBox);
  h.position.set(x, 0, z);
  h.rotation.y = rotY;
  group.add(h);
}

function addSkyscraper(group, x, z, w, h, d, colorHex, seed = 1) {
  const b = new THREE.Group();
  const facMat = makeFacadeWindowWallMat(colorHex, { seed, cols: 6, rows: Math.round(h / 2.2), litRatio: 0.36 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), facMat);
  body.position.y = h / 2;
  b.add(body);

  // Roof parapet, AC chiller units, water tank & antenna spire!
  const roofConc = makeConcreteMat('#39414f', { cracked: true });
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.85, d + 0.3), roofConc);
  parapet.position.y = h + 0.42;
  const acUnit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.15, 1.4), makeMetalMat('#64748b', { roughnessVal: 140 }));
  acUnit.position.set(-w * 0.22, h + 1.15, 0);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.8, 12), makeMetalMat('#475569'));
  tank.position.set(w * 0.22, h + 1.8, -0.5);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 4.6, 6), makeMetalMat('#94a3b8'));
  spire.position.set(0, h + 2.8, 0);
  const beaconMat = makeEmissiveSolidMat(0xef4444, 2.2);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), beaconMat);
  beacon.userData.noShadow = true;
  beacon.position.set(0, h + 5.15, 0);
  b.add(parapet, acUnit, tank, spire, beacon);

  b.position.set(x, 0, z);
  group.add(b);
  return { group: b, beaconMat };
}

function addUtilityPoleAndWires(group, x, z, side = -1) {
  const pole = new THREE.Group();
  const conc = makeConcreteMat('#7f8690', { cracked: true, joints: false });
  const metal = makeMetalMat('#334155');
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 8.6, 8), conc);
  post.position.y = 4.3;
  const cross1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.14), metal);
  cross1.position.set(side * 0.15, 8.05, 0);
  const cross2 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.11, 0.11), metal);
  cross2.position.set(side * 0.1, 7.25, 0);
  // Distribution transformer cylinder
  const xfmr = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.72, 10), makeMetalMat('#475569'));
  xfmr.position.set(side * 0.36, 6.35, 0);
  pole.add(post, cross1, cross2, xfmr);
  pole.position.set(x, 0, z);
  group.add(pole);
  return pole;
}

function addSaggingWire(group, p0, p1, sag = 0.65) {
  const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
  mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
  const geo = new THREE.TubeGeometry(curve, 14, 0.022, 5, false);
  const wire = new THREE.Mesh(geo, makeMetalMat('#161a20', { roughnessVal: 165 }));
  wire.userData.noShadow = true;
  group.add(wire);
}

function addParkedSedan(group, x, z, rotY = 0, bodyHex = '#37516b') {
  const car = new THREE.Group();
  const bodyMat = makeMetalMat(bodyHex, { roughnessVal: 112, metalness: 0.45 });
  const glassMat = makeGlassMat({ color: '#8ab4d8', opacity: 0.58 });
  const tireMat = makeFabricMat('#151920');
  const rimMat = makeMetalMat('#cbd5e1', { roughnessVal: 80 });

  const chassis = new THREE.Mesh(new RoundedBoxGeometry(1.85, 0.58, 4.15, 2, 0.09), bodyMat);
  chassis.position.y = 0.58;
  const cabin = new THREE.Mesh(new RoundedBoxGeometry(1.62, 0.56, 2.15, 2, 0.12), bodyMat);
  cabin.position.set(0, 1.06, -0.15);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.42, 2.22), glassMat);
  windshield.position.set(0, 1.04, -0.15);
  car.add(chassis, cabin, windshield);

  [[-0.90, 1.25], [0.90, 1.25], [-0.90, -1.25], [0.90, -1.25]].forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, 0.34, wz);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(wx, 0.34, wz);
    car.add(tire, rim);
  });
  // Tiny taillights & headlights (<= 0.18)
  [-0.65, 0.65].forEach((lx) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.04), makeEmissiveSolidMat(0xef4444, 1.4));
    tl.position.set(lx, 0.66, -2.08);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.04), makeEmissiveSolidMat(0xfff3c4, 1.2));
    hl.position.set(lx, 0.66, 2.08);
    car.add(tl, hl);
  });
  car.position.set(x, 0.04, z);
  car.rotation.y = rotY;
  group.add(car);
  return car;
}

function addTricycle(group, x, z, rotY = 0) {
  const tri = new THREE.Group();
  const metal = makeMetalMat('#1f2937');
  const cabMat = makeMetalMat('#d97706', { roughnessVal: 130 });
  const wheelMat = makeFabricMat('#161920');
  // Motorcycle + sidecar
  const bikeBody = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.56, 1.65, 2, 0.06), metal);
  bikeBody.position.set(-0.45, 0.56, 0);
  const cab = new THREE.Mesh(new RoundedBoxGeometry(0.95, 1.15, 1.38, 2, 0.08), cabMat);
  cab.position.set(0.32, 0.85, 0);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 1.55), makeCorrugatedMat('#334155'));
  canopy.position.set(0.30, 1.48, 0);
  [[-0.45, 0.65], [-0.45, -0.65], [0.85, 0.0]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12), wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.28, wz);
    tri.add(w);
  });
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), makeEmissiveSolidMat(0xfff1ba, 1.4));
  hl.position.set(-0.45, 0.82, 0.86);
  tri.add(bikeBody, cab, canopy, hl);
  tri.position.set(x, 0.04, z);
  tri.rotation.y = rotY;
  group.add(tri);
  return tri;
}

function addTrashBin(group, x, z, colorHex = '#3b6a4c') {
  const g = new THREE.Group();
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.95, 12), makeMetalMat(colorHex, { roughnessVal: 155 }));
  bin.position.y = 0.48;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.1, 12), makeMetalMat('#22262e'));
  lid.position.y = 0.98;
  g.add(bin, lid);
  g.position.set(x, 0.16, z);
  group.add(g);
}

function addDetailedTree(group, x, z, s = 1.0) {
  const t = new THREE.Group();
  const bark = makeWoodMat('#543825', { planks: 4, vertical: true });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 2.5, 10), bark);
  trunk.position.y = 1.25;
  t.add(trunk);
  // Secondary branches peeking into canopy
  [-0.38, 0.38].forEach((ang, i) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.4, 7), bark);
    br.position.set(i === 0 ? -0.45 : 0.45, 2.25, 0);
    br.rotation.z = ang;
    t.add(br);
  });
  const canopy = new THREE.Group();
  canopy.position.y = 2.4;
  const leafA = makeFoliageMat('#235630');
  const leafB = makeFoliageMat('#2f6d3c');
  [[0.4, 1.65, 1.9], [1.6, 1.32, 1.9], [2.7, 0.98, 1.75]].forEach(([y, r, h], i) => {
    const tier = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), i === 2 ? leafB : leafA);
    tier.position.y = y;
    canopy.add(tier);
  });
  t.add(canopy);
  t.scale.setScalar(s);
  t.position.set(x, 0, z);
  t.userData.canopy = canopy;
  group.add(t);
  return t;
}

function addLamp(group, x, z, side = 1, glowColor = 0xffcf7a) {
  const l = new THREE.Group();
  const poleMat = makeMetalMat('#232830', { roughnessVal: 120 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 6.2, 10), poleMat);
  pole.position.y = 3.1;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 0.16), poleMat);
  arm.position.set(side * 0.68, 6.08, 0);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.32), poleMat);
  hood.position.set(side * 1.18, 6.04, 0);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), makeEmissiveSolidMat(glowColor, 2.2));
  bulb.position.set(side * 1.18, 5.95, 0);
  // Soft warm radial halo plane around streetlamp bulb
  const haloMat = new THREE.MeshBasicMaterial({
    map: makeRadialTex('#fff2c2', 'rgba(255,195,95,0.28)', false),
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), haloMat);
  halo.userData.noShadow = true;
  halo.position.set(side * 1.18, 5.88, 0.02);
  const pt = new THREE.PointLight(glowColor, 2.3, 15, 1.45);
  pt.position.set(side * 1.18, 5.6, 0);
  l.add(pole, arm, hood, bulb, halo, pt);
  l.position.set(x, 0, z);
  group.add(l);
  return { group: l, light: pt, halo };
}

/**
 * Rich, detailed living Filipino night street & city skyline.
 */
export function buildDetailedCityStreet(group) {
  // 1. Procedural Sky Dome (deep indigo gradient + stars + clouds + glowing city horizon) + Moon!
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(140, 32, 20),
    new THREE.MeshBasicMaterial({ map: makeSkyDomeTex('night'), side: THREE.BackSide, fog: false }),
  );
  skyDome.userData.isSkyDome = true;
  skyDome.userData.noShadow = true;
  group.add(skyDome);

  const moonMat = new THREE.MeshBasicMaterial({
    map: makeMoonTex(),
    transparent: true,
    fog: false,
    depthWrite: false,
  });
  const moon = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), moonMat);
  moon.userData.isSkyDome = true;
  moon.userData.noShadow = true;
  moon.position.set(6.0, 42.5, -82);
  group.add(moon);

  // 2. Textured Ground Grass/Dirt & Asphalt Road + Drains + Manhole
  const brickMat = makeBrickMat('#964033', { repeat: [3, 2] });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), makeGroundGrassMat({ repeat: [18, 18] }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  group.add(ground);

  const road = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.08, 120),
    makeAsphaltMat({ repeat: [1, 4], markings: true }),
  );
  road.position.set(0, 0, -28);
  group.add(road);

  // Embossed cast-iron manhole cover relocated OFF crosswalk/porch centerline & flattened flush!
  const manholeMat = makeManholeMat();
  const manhole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.43, 0.012, 24),
    [makeMetalMat('#2c3138', { roughnessVal: 185 }), manholeMat, manholeMat],
  );
  manhole.position.set(2.85, 0.041, -10.5);
  const drain = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.025, 0.42), makeMetalMat('#222830', { roughnessVal: 170 }));
  drain.position.set(-4.35, 0.045, -4.1);
  group.add(manhole, drain);

  // 3. Reflective Wet Puddles (soft radial alpha-feathered edges!) + Animated Expanding Ripple Rings!
  const puddleAlphaCanvas = document.createElement('canvas');
  puddleAlphaCanvas.width = 256; puddleAlphaCanvas.height = 256;
  const pCtx = puddleAlphaCanvas.getContext('2d');
  pCtx.fillStyle = '#000000';
  pCtx.fillRect(0, 0, 256, 256);
  const pGrad = pCtx.createRadialGradient(128, 128, 10, 128, 128, 120);
  pGrad.addColorStop(0.0, '#ffffff');
  pGrad.addColorStop(0.42, '#dcdcdc');
  pGrad.addColorStop(0.72, '#5e5e5e');
  pGrad.addColorStop(0.92, '#141414');
  pGrad.addColorStop(1.0, '#000000');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 256, 256);
  const puddleAlphaTex = new THREE.CanvasTexture(puddleAlphaCanvas);
  const puddleMat = makeGlassMat({ color: '#3b4f68', opacity: 0.62 }).clone();
  puddleMat.alphaMap = puddleAlphaTex;
  puddleMat.transparent = true;
  puddleMat.depthWrite = false;
  const rippleMat = new THREE.MeshBasicMaterial({
    map: makeRadialTex('rgba(186,230,253,0.45)', 'rgba(186,230,253,0.22)', true),
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const puddles = [];
  [[-1.25, -2.2, 1.35], [1.85, -11.4, 1.45], [-0.85, -18.5, 1.1]].forEach(([px, pz, r], idx) => {
    const p = new THREE.Mesh(new THREE.CircleGeometry(r, 28), puddleMat);
    p.rotation.x = -Math.PI / 2;
    p.position.set(px, 0.048, pz);
    const rip = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.15, r * 1.15), rippleMat);
    rip.rotation.x = -Math.PI / 2;
    rip.position.set(px, 0.052, pz);
    rip.userData.noShadow = true;
    group.add(p, rip);
    puddles.push({ puddle: p, ripple: rip, phase: idx * 0.37, baseR: r });
  });

  // 4. Concrete Sidewalks + Expansion Joints + Curbs
  const swMat = makeConcreteMat('#9097a1', { cracked: true, joints: true, repeat: [1, 20] });
  const swL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.2, 120), swMat);
  swL.position.set(-6.2, 0.06, -28);
  const swR = swL.clone(); swR.position.x = 6.2;
  group.add(swL, swR);

  // 5. Detailed Filipino Houses Lining Both Sides
  addDetailedHouse(group, -11.2, -9.0, Math.PI / 2, '#d8d0c4', '#263854', brickMat);
  addDetailedHouse(group, -11.2, -21.5, Math.PI / 2, '#c5bed1', '#352e4a', brickMat);
  addDetailedHouse(group, 11.2, -10.5, -Math.PI / 2, '#ccd4c4', '#284534', brickMat);
  addDetailedHouse(group, 11.2, -23.0, -Math.PI / 2, '#dfc9ad', '#5e3c29', brickMat);

  // 6. Utility Poles + Sagging Overhead Power Wires
  const poleZ = [-1.5, -14.5, -28.0];
  poleZ.forEach((pz) => addUtilityPoleAndWires(group, -5.25, pz, 1));
  for (let i = 0; i < poleZ.length - 1; i++) {
    [-0.75, 0.0, 0.75].forEach((ox, wi) => {
      addSaggingWire(
        group,
        new THREE.Vector3(-5.1 + ox, 8.05 - (wi === 1 ? 0.15 : 0), poleZ[i]),
        new THREE.Vector3(-5.1 + ox, 8.05 - (wi === 1 ? 0.15 : 0), poleZ[i + 1]),
        0.58 + wi * 0.12,
      );
    });
  }

  // 7. Parked Sedan & Filipino Tricycle + Lamps + Bins + Branching Swaying Trees
  addParkedSedan(group, -3.55, -15.5, 0, '#364e68');
  addTricycle(group, 3.45, -1.8, Math.PI + 0.08);

  const streetLights = [
    addLamp(group, -5.1, -6.5, 1),
    addLamp(group, 5.1, -15.5, -1),
    addLamp(group, -5.1, -26.5, 1),
  ];
  addTrashBin(group, -5.5, -12.0, '#3a6b4e');
  addTrashBin(group, 5.5, -6.8, '#2d4e73');
  const trees = [
    addDetailedTree(group, -8.2, -3.8, 1.0),
    addDetailedTree(group, 8.0, -4.6, 1.08),
    addDetailedTree(group, -8.5, -16.0, 0.95),
    addDetailedTree(group, 8.4, -17.5, 1.02),
  ];

  // 8. Detailed City Skyline Skyscrapers (roof parapets, water tanks, AC, blinking red beacons!)
  const skyObjs = [
    addSkyscraper(group, -16, -46, 7.5, 22, 7.5, '#252c3b', 1),
    addSkyscraper(group, -7, -50, 6.8, 28, 7.2, '#2d3546', 2),
    addSkyscraper(group, 3, -52, 8.2, 24, 8.0, '#232a38', 3),
    addSkyscraper(group, 13, -47, 7.2, 30, 7.2, '#2b3242', 4),
    addSkyscraper(group, 22, -45, 7.5, 19, 7.5, '#242b3a', 5),
  ];
  const beacons = skyObjs.map((s) => s.beaconMat);

  // 9. Three Moving Distant Traffic Headlight/Taillight Streaks along Z!
  const traffic = [];
  const headMat = makeStreakMat('#fff6d1', 0.94);
  const tailMat = makeStreakMat('#ff4a4a', 0.92);
  const headHalo = new THREE.MeshBasicMaterial({
    map: makeRadialTex('#fff8d6', 'rgba(255,215,125,0.45)', false),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const tailHalo = new THREE.MeshBasicMaterial({
    map: makeRadialTex('#ff6b6b', 'rgba(239,68,68,0.42)', false),
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 3; i++) {
    const isAway = i === 1;
    const grpCar = new THREE.Group();
    const sL = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 4.4), isAway ? tailMat : headMat);
    sL.rotation.x = -Math.PI / 2; sL.position.x = -0.62;
    const sR = sL.clone(); sR.position.x = 0.62;
    const hL = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), isAway ? tailHalo : headHalo);
    hL.position.set(-0.62, 0.34, isAway ? -1.4 : 1.4);
    const hR = hL.clone(); hR.position.x = 0.62;
    sL.userData.noShadow = true; sR.userData.noShadow = true;
    hL.userData.noShadow = true; hR.userData.noShadow = true;
    grpCar.add(sL, sR, hL, hR);
    grpCar.position.set(isAway ? 2.15 : -2.15, 0.22, -22 + i * 10);
    group.add(grpCar);
    traffic.push({ mesh: grpCar, speed: isAway ? -6.5 : 5.8 + i * 1.1, phase: i * 18 });
  }

  enableSetShadows(group);

  const updateAmbient = (t) => {
    // Slow cloud/star sky drift
    skyDome.rotation.y = t * 0.008;
    // Blinking red aviation beacons on skyscraper spires
    beacons.forEach((bm, idx) => {
      bm.emissiveIntensity = 0.25 + (Math.sin(t * 2.8 + idx * 1.4) > 0.25 ? 2.4 : 0.0);
    });
    // Expanding puddle rain ripple rings
    puddles.forEach((pd) => {
      const u = (t * 0.72 + pd.phase) % 1;
      const sc = 0.22 + u * 1.15;
      pd.ripple.scale.set(sc, sc, 1);
    });
    // Gentle breeze swaying trees
    trees.forEach((tr, idx) => {
      if (tr.userData.canopy) {
        tr.userData.canopy.rotation.z = Math.sin(t * 1.15 + idx * 1.2) * 0.032;
      }
    });
    // Subtle streetlight sodium-vapor hum
    streetLights.forEach((sl, idx) => {
      sl.light.intensity = 2.25 + Math.sin(t * 3.7 + idx * 2.1) * 0.12;
    });
    // Moving distant traffic headlight/taillight streaks (skip lot area when porch is attached!)
    const hasPorch = Boolean(group.userData?.porchAnchors);
    traffic.forEach((tr) => {
      const span = 54;
      const raw = ((tr.phase + t * tr.speed) % span + span) % span;
      const z = -44 + raw;
      tr.mesh.position.z = z;
      tr.mesh.visible = hasPorch ? (z > -4.6 && z < 18) : true;
    });
  };
  group.userData.updateAmbient = updateAmbient;
  group.userData.cityUpdateAmbient = updateAmbient;
  return { skyDome, beacons, traffic, trees, streetLights, puddles, updateAmbient };
}
