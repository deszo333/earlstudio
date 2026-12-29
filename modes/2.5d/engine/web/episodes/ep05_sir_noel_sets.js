/**
 * Earl Studio (2.5D Mode) — EP05 "Ang Kritiko ng Alas-Siyete" Sets & Props (E3_cinematic_mood_25d)
 *
 * 2 Reusable Sets (zero solid flat unlit geometry; matte PBR textures everywhere):
 *   - `coffee_shop`: Set A — Day Empty (Act 1) / Night Grind (Act 2) / Day Busy Boom (Act 3)
 *   - `tapsilogan`:  Set B — Bright Morning Sidewalk Tapsilogan (Act 4)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import {
  makeCanvasPBR,
  makeConcreteMat,
} from '../core/env_25d_helpers.js';

function makeSmoothMattePlasterMat(hex = 0xd4c8b4, roughness = 0.90) {
  const c = new THREE.Color(hex);
  const r = Math.round(c.r * 255), g = Math.round(c.g * 255), b = Math.round(c.b * 255);
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const d = ((i * 37) % 15) - 7;
      ctx.fillStyle = `rgba(${Math.max(0, Math.min(255, r + d))},${Math.max(0, Math.min(255, g + d))},${Math.max(0, Math.min(255, b + d))},0.35)`;
      ctx.fillRect((i * 73) % w, (i * 131) % h, 6, 4);
    }
  }, { size: 256, roughness, metalness: 0.02, repeat: [2, 2] });
}

function makeWoodPlankMat(hex = 0x6b472b, roughness = 0.78) {
  const c = new THREE.Color(hex);
  const r = Math.round(c.r * 255), g = Math.round(c.g * 255), b = Math.round(c.b * 255);
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = 'rgba(20,10,5,0.22)';
      ctx.fillRect(0, y, w, 2);
      ctx.fillStyle = `rgba(${Math.min(255, r + 14)},${Math.min(255, g + 10)},${Math.min(255, b + 6)},0.16)`;
      ctx.fillRect(0, y + 6, w, 10);
    }
  }, { size: 256, roughness, metalness: 0.04, repeat: [3, 3] });
}

export const EP05_SET_LIGHT_PRESETS = {
  coffee_shop: 'golden_afternoon',
  tapsilogan: 'golden_afternoon',
};

function makeCanvasMat(w, h, drawFn, opts = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return {
    tex,
    mat: new THREE.MeshStandardMaterial({
      map: tex,
      roughness: opts.roughness ?? 0.85,
      metalness: opts.metalness ?? 0.04,
      transparent: !!opts.transparent,
      alphaTest: opts.alphaTest ?? (opts.transparent ? 0.05 : 0),
      side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      opacity: opts.opacity ?? 1.0,
      depthWrite: opts.depthWrite ?? true,
    }),
  };
}

function buildIcedLatteProp() {
  const grp = new THREE.Group();
  grp.name = 'iced_latte_cup';

  const makeCupTex = (variant) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 384;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 384);

    // Black straw
    ctx.fillStyle = '#1b1918';
    ctx.strokeStyle = '#141110';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(148, 12);
    ctx.lineTo(164, 14);
    ctx.lineTo(146, 260);
    ctx.lineTo(132, 260);
    ctx.closePath();
    ctx.fill();

    // Cup body silhouette
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(52, 92);
    ctx.lineTo(204, 92);
    ctx.lineTo(182, 356);
    ctx.lineTo(74, 356);
    ctx.closePath();
    ctx.clip();

    if (variant === 'burnt') {
      const g = ctx.createLinearGradient(0, 92, 0, 356);
      g.addColorStop(0, '#2a1810');
      g.addColorStop(0.55, '#1d100a');
      g.addColorStop(1, '#120905');
      ctx.fillStyle = g;
      ctx.fillRect(48, 92, 160, 268);
    } else if (variant === 'watery') {
      const g = ctx.createLinearGradient(0, 92, 0, 356);
      g.addColorStop(0, '#e3d9cc');
      g.addColorStop(0.65, '#c7b59e');
      g.addColorStop(1, '#a78d70');
      ctx.fillStyle = g;
      ctx.fillRect(48, 92, 160, 268);
      // Overloaded big ice cubes!
      ctx.fillStyle = 'rgba(240,248,255,0.68)';
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3;
      const cubes = [[66, 108, 42], [116, 104, 44], [156, 120, 36], [76, 158, 44], [126, 162, 42], [96, 210, 44]];
      for (const [x, y, s] of cubes) {
        ctx.fillRect(x, y, s, s);
        ctx.strokeRect(x, y, s, s);
      }
    } else if (variant === 'separated') {
      // Distinct unmixed layers: pale milk bottom, dark espresso top
      ctx.fillStyle = '#331c10';
      ctx.fillRect(48, 92, 160, 96);
      ctx.fillStyle = '#f2e8d9';
      ctx.fillRect(48, 188, 160, 172);
    } else {
      // Creamy golden-caramel swirled latte (good / perfect)
      const g = ctx.createLinearGradient(0, 92, 0, 356);
      g.addColorStop(0, '#6a3e22');
      g.addColorStop(0.32, '#a46c3f');
      g.addColorStop(0.70, '#d7b288');
      g.addColorStop(1, '#e8cfa9');
      ctx.fillStyle = g;
      ctx.fillRect(48, 92, 160, 268);
      ctx.fillStyle = 'rgba(255,252,245,0.45)';
      ctx.fillRect(74, 114, 34, 30);
      ctx.fillRect(128, 120, 36, 32);
    }

    // Condensation droplets
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    for (let i = 0; i < 16; i++) {
      const dx = 66 + ((i * 37) % 120);
      const dy = 110 + ((i * 53) % 220);
      ctx.beginPath();
      ctx.arc(dx, dy, 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Crisp H1 outline around cup + dome lid
    ctx.strokeStyle = '#241715';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(52, 92);
    ctx.lineTo(204, 92);
    ctx.lineTo(182, 356);
    ctx.lineTo(74, 356);
    ctx.closePath();
    ctx.stroke();

    // Lid rim
    ctx.fillStyle = '#efeae2';
    ctx.fillRect(44, 78, 168, 18);
    ctx.strokeRect(44, 78, 168, 18);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const textures = {
    burnt: makeCupTex('burnt'),
    watery: makeCupTex('watery'),
    separated: makeCupTex('separated'),
    good: makeCupTex('good'),
    perfect: makeCupTex('perfect'),
  };
  const mat = new THREE.MeshStandardMaterial({
    map: textures.burnt,
    transparent: true,
    alphaTest: 0.08,
    roughness: 0.45,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.27), mat);
  mesh.position.y = 0.135;
  grp.add(mesh);
  grp.userData.setVariant = (v) => {
    mat.map = textures[v] || textures.good;
    mat.needsUpdate = true;
  };
  return grp;
}

function buildWallClock() {
  const grp = new THREE.Group();
  grp.name = 'wall_clock_7am';
  const face = makeCanvasMat(384, 384, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2, r = 168;
    ctx.fillStyle = '#f5eedc';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38251a';
    ctx.lineWidth = 18;
    ctx.stroke();
    ctx.fillStyle = '#241715';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let n = 1; n <= 12; n++) {
      const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(n), cx + Math.cos(a) * 126, cy + Math.sin(a) * 126);
    }
  }, { transparent: true });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), face.mat);
  grp.add(disc);

  const handMat = new THREE.MeshStandardMaterial({ color: 0x1c1512, roughness: 0.6 });
  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.012;
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.15, 0.01), handMat);
  hourHand.position.y = 0.065;
  hourPivot.add(hourHand);
  grp.add(hourPivot);

  const minPivot = new THREE.Group();
  minPivot.position.z = 0.018;
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.22, 0.01), handMat);
  minHand.position.y = 0.095;
  minPivot.add(minHand);
  grp.add(minPivot);

  // Set 7:00 (hour hand at 7 = +150 deg CCW or -210 deg)
  grp.userData.setTimeProgress = (u) => {
    const snap = Math.min(1, Math.max(0, (u - 0.15) / 0.55));
    hourPivot.rotation.z = -(7 / 12) * Math.PI * 2;
    minPivot.rotation.z = (1 - snap) * 0.42; // ticks up cleanly to straight 12 (0 rad)
  };
  grp.userData.setTimeProgress(1);
  return grp;
}

function buildJeepney25D() {
  const grp = new THREE.Group();
  grp.name = 'pinoy_jeepney';
  const body = makeCanvasMat(768, 384, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Main jeepney body (vibrant Pinoy red, yellow, blue stripes)
    ctx.fillStyle = '#c83428';
    ctx.fillRect(60, 108, 610, 178);
    ctx.fillStyle = '#f2be32';
    ctx.fillRect(60, 178, 610, 42);
    ctx.fillStyle = '#1f5aa6';
    ctx.fillRect(60, 220, 610, 32);
    // Roof & front hood
    ctx.fillStyle = '#e5e1d8';
    ctx.fillRect(92, 62, 540, 48);
    ctx.fillStyle = '#b42c21';
    ctx.fillRect(580, 146, 130, 140);
    // Chrome bumper & grille
    ctx.fillStyle = '#c5ccd4';
    ctx.fillRect(686, 186, 30, 92);
    ctx.fillStyle = '#f9e38c';
    ctx.beginPath();
    ctx.arc(698, 206, 14, 0, Math.PI * 2);
    ctx.fill();
    // Passenger windows
    ctx.fillStyle = '#2a3848';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(108 + i * 112, 118, 92, 54);
    }
    // Route signboard
    ctx.fillStyle = '#fff9df';
    ctx.fillRect(490, 118, 120, 32);
    ctx.fillStyle = '#1a1412';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('ORTIGAS', 506, 140);
    // Wheels
    for (const wx of [186, 565]) {
      ctx.fillStyle = '#1b1a19';
      ctx.beginPath();
      ctx.arc(wx, 294, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#adb4bc';
      ctx.beginPath();
      ctx.arc(wx, 294, 24, 0, Math.PI * 2);
      ctx.fill();
    }
    // Outline
    ctx.strokeStyle = '#241715';
    ctx.lineWidth = 8;
    ctx.strokeRect(60, 108, 610, 178);
  }, { transparent: true, doubleSide: true });
  const card = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.9), body.mat);
  card.position.y = 0.95;
  grp.add(card);
  return grp;
}

function buildPhp500Bill() {
  const bill = makeCanvasMat(512, 240, (ctx, w, h) => {
    ctx.fillStyle = '#ecc846';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9c7a14';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#f6df82';
    ctx.fillRect(34, 34, w - 68, h - 68);
    ctx.fillStyle = '#4e3c0b';
    ctx.font = 'bold 74px Georgia, serif';
    ctx.fillText('₱500', 46, 124);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('LIMANG DAANG PISO', 46, 176);
    ctx.fillStyle = '#c49d28';
    ctx.beginPath();
    ctx.arc(386, 120, 56, 0, Math.PI * 2);
    ctx.fill();
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.13), bill.mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.name = 'php_500_bill';
  return mesh;
}

function buildTapsilogPlate() {
  const plate = makeCanvasMat(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // White ceramic plate
    ctx.fillStyle = '#f6f3ec';
    ctx.beginPath();
    ctx.arc(256, 256, 224, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d3cdc0';
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.strokeStyle = '#241715';
    ctx.lineWidth = 7;
    ctx.stroke();

    // Garlic fried rice mound (sinangag)
    ctx.fillStyle = '#f2e4bd';
    ctx.beginPath();
    ctx.arc(178, 224, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b4873e';
    for (let i = 0; i < 24; i++) {
      ctx.fillRect(126 + ((i * 29) % 104), 166 + ((i * 41) % 112), 7, 5);
    }

    // Glazed beef tapa slices
    ctx.fillStyle = '#5a2d18';
    for (const [tx, ty, rx, ry, rot] of [[318, 294, 58, 28, 0.3], [296, 336, 54, 24, -0.2], [336, 248, 48, 24, 0.5]]) {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#241715';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }

    // Sunny-side-up egg (slightly runny glossy yolk!)
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.ellipse(298, 174, 72, 56, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d8cbb0';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#f5a616';
    ctx.beginPath();
    ctx.arc(306, 172, 29, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.arc(296, 162, 8, 0, Math.PI * 2);
    ctx.fill();
  }, { transparent: true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), plate.mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.name = 'tapsilog_plate';
  return mesh;
}

export function buildEP05Sets(guard) {
  const plasterWarm = makeSmoothMattePlasterMat(0xd4c8b4, 0.90);
  const plasterCool = makeSmoothMattePlasterMat(0xb7c0c8, 0.92);
  const woodDark = makeWoodPlankMat(0x5b3c26, 0.78);
  const woodLight = makeWoodPlankMat(0x8e6644, 0.76);
  const concreteMat = makeConcreteMat(0x8d8982, 0.92);
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.48, metalness: 0.42 });

  // =========================================================================
  // SET A: COFFEE SHOP (Day Empty / Night Grind / Day Busy Boom)
  // =========================================================================
  const coffeeShop = new THREE.Group();
  coffeeShop.name = 'set_coffee_shop';

  // Floor
  const shopFloor = new THREE.Mesh(new THREE.PlaneGeometry(11, 10), woodLight);
  shopFloor.rotation.x = -Math.PI / 2;
  shopFloor.name = 'shop_floor';
  coffeeShop.add(shopFloor);
  guard.registerWalkableSurface(shopFloor, 'shop_floor', { topY: 0.0, setId: 'coffee_shop' });

  // Back wall + storefront glass opening
  const backLeft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.8, 0.2), plasterWarm);
  backLeft.position.set(-2.6, 1.9, -2.95);
  coffeeShop.add(backLeft);
  const sideLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.8, 9.0), plasterWarm);
  sideLeft.position.set(-4.1, 1.9, 1.2);
  coffeeShop.add(sideLeft);
  const sideRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.8, 9.0), plasterWarm);
  sideRight.position.set(4.1, 1.9, 1.2);
  coffeeShop.add(sideRight);
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), makeSmoothMattePlasterMat(0xc5bba8, 0.94));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 3.7, 0.5);
  coffeeShop.add(ceiling);

  // Exterior street backdrop visible through glass storefront
  const extSkyMat = new THREE.MeshStandardMaterial({ color: 0x99aab8, roughness: 0.95 });
  const extBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), extSkyMat);
  extBackdrop.position.set(0.8, 2.4, -5.8);
  coffeeShop.add(extBackdrop);
  const extRoad = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), concreteMat);
  extRoad.rotation.x = -Math.PI / 2;
  extRoad.position.set(0.8, -0.02, -4.4);
  coffeeShop.add(extRoad);

  // Glass storefront frame + hinged swinging door
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xd8ecf5,
    transparent: true,
    opacity: 0.22,
    roughness: 0.15,
    metalness: 0.1,
    depthWrite: false,
  });
  const glassWindow = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), glassMat);
  glassWindow.position.set(2.4, 1.5, -2.85);
  coffeeShop.add(glassWindow);

  const glassDoorPivot = new THREE.Group();
  glassDoorPivot.position.set(0.15, 0, -2.85);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 0.05), glassMat);
  doorPanel.position.set(0.58, 1.18, 0);
  glassDoorPivot.add(doorPanel);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 0.08), metalMat);
  doorFrame.position.set(0.58, 2.36, 0);
  glassDoorPivot.add(doorFrame);
  coffeeShop.add(glassDoorPivot);

  // Menu chalkboard on back wall
  const menuBoard = makeCanvasMat(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#242b26';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6e4c30';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, w - 18, h - 18);
    ctx.fillStyle = '#f3ebd8';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('KAPE SA KANTO', 68, 86);
    ctx.font = '26px sans-serif';
    ctx.fillStyle = '#e7c87e';
    ctx.fillText('ICED LATTE ............ ₱95', 56, 152);
    ctx.fillText('AMERICANO ............. ₱80', 56, 202);
    ctx.fillText('SPANISH LATTE ......... ₱110', 56, 252);
  });
  const menuMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.02), menuBoard.mat);
  menuMesh.position.set(-2.35, 2.22, -2.82);
  coffeeShop.add(menuMesh);

  // Barista wooden counter (z = -0.52, waist height 0.90m so 2.56m barista chest & shoulders stay crisp above!)
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.90, 0.68), woodDark);
  counter.position.set(0.0, 0.45, -0.52);
  counter.name = 'barista_counter';
  coffeeShop.add(counter);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.06, 0.78), woodLight);
  counterTop.position.set(0.0, 0.91, -0.52);
  coffeeShop.add(counterTop);
  guard.registerSolid(counter, 'barista_counter', { setId: 'coffee_shop' });

  // Espresso machine on counter right
  const espressoBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.42), metalMat);
  espressoBody.position.set(1.12, 1.16, -0.56);
  coffeeShop.add(espressoBody);

  // Foreground empty cafe table (left parallax anchor for S02 & S11)
  const fgTable = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.76, 0.72), woodDark);
  fgTable.position.set(-1.85, 0.38, 1.95);
  coffeeShop.add(fgTable);

  // Wall clock (S03a)
  const wallClock = buildWallClock();
  wallClock.position.set(-1.55, 2.48, -2.80);
  coffeeShop.add(wallClock);

  // Corkboard + "RENTA / DUE" insert cutout (S02)
  const rentaCard = makeCanvasMat(320, 400, (ctx, w, h) => {
    ctx.fillStyle = '#f5ecd4';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#241715';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#2d2622';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('KONTRATA SA RENTA', 22, 68);
    ctx.fillRect(24, 96, 272, 4);
    ctx.fillStyle = '#5a5048';
    ctx.font = '20px sans-serif';
    ctx.fillText('HULING PAALALA', 24, 148);
    ctx.save();
    ctx.translate(160, 260);
    ctx.rotate(-0.18);
    ctx.strokeStyle = '#c4241c';
    ctx.lineWidth = 10;
    ctx.strokeRect(-115, -44, 230, 88);
    ctx.fillStyle = '#c4241c';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RENTA DUE', 0, 14);
    ctx.restore();
  });
  const rentaNote = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.76), rentaCard.mat);
  rentaNote.position.set(-0.95, 1.92, -1.05);
  rentaNote.visible = false;
  coffeeShop.add(rentaNote);

  // Day stamp desk calendar (LUNES / MARTES / MIYERKULES)
  const dayMats = {};
  for (const day of ['LUNES', 'MARTES', 'MIYERKULES']) {
    dayMats[day] = makeCanvasMat(360, 140, (ctx, w, h) => {
      ctx.fillStyle = '#f7f1e1';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#c43b2b';
      ctx.fillRect(0, 0, w, 38);
      ctx.strokeStyle = '#241715';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#241715';
      ctx.font = 'bold 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(day, w / 2, 102);
    }).mat;
  }
  const dayStamp = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.20), dayMats.LUNES);
  dayStamp.position.set(-0.24, 2.08, 0.48);
  dayStamp.visible = false;
  coffeeShop.add(dayStamp);

  // Iced latte prop
  const icedLatte = buildIcedLatteProp();
  icedLatte.position.set(-0.12, 1.04, -0.35);
  coffeeShop.add(icedLatte);

  // Comedic dark-gray steam puff above Sir Noel's brow (S04)
  const puffMat = makeCanvasMat(160, 160, (ctx) => {
    ctx.fillStyle = 'rgba(70,74,80,0.72)';
    ctx.beginPath();
    ctx.arc(58, 96, 30, 0, Math.PI * 2);
    ctx.arc(98, 86, 34, 0, Math.PI * 2);
    ctx.arc(78, 56, 26, 0, Math.PI * 2);
    ctx.fill();
  }, { transparent: true, depthWrite: false }).mat;
  const steamPuff = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.32), puffMat);
  steamPuff.visible = false;
  coffeeShop.add(steamPuff);

  // Window blinds framing top/bottom edges so Narrator's peeking eyes & street outside stay unobstructed
  const blindsGroup = new THREE.Group();
  for (const y of [1.05, 2.18, 2.34, 2.50]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 0.04), woodLight);
    slat.position.set(-0.2, y, 0.85);
    blindsGroup.add(slat);
  }
  blindsGroup.visible = false;
  coffeeShop.add(blindsGroup);

  const rivalBubble = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 0.82),
    makeCanvasMat(420, 300, (ctx, w, h) => {
      ctx.fillStyle = '#fbf7ec';
      ctx.beginPath();
      ctx.roundRect(16, 16, w - 32, h - 42, 36);
      ctx.fill();
      ctx.strokeStyle = '#241715';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.fillStyle = '#2a2a36';
      ctx.fillRect(140, 128, 140, 110);
      ctx.fillStyle = '#be8359';
      ctx.beginPath();
      ctx.arc(210, 96, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b92c22';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RIVAL COFFEE?!', 210, 56);
    }, { transparent: true }).mat
  );
  rivalBubble.position.set(0.35, 1.82, -0.75);
  rivalBubble.visible = false;
  coffeeShop.add(rivalBubble);

  const jeepney25d = buildJeepney25D();
  jeepney25d.position.set(3.2, 0.0, -4.1);
  jeepney25d.visible = false;
  coffeeShop.add(jeepney25d);

  // Act 2 Grind Props: towel, laptop, bean bags, digital scale 18.0g + milk pitcher, 5 test cups
  const baristaTowel = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.05, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x36434d, roughness: 0.92 })
  );
  baristaTowel.position.set(0.0, 0.96, -0.42);
  baristaTowel.visible = false;
  coffeeShop.add(baristaTowel);

  const laptop = new THREE.Group();
  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.28), metalMat);
  const lapScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.40, 0.25),
    makeCanvasMat(320, 200, (ctx, w, h) => {
      ctx.fillStyle = '#182b44';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#8ec5ff';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('ESPRESSO 101', 64, 88);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(28, 152, 264, 12);
    }, { emissive: 0x4da6ff, emissiveIntensity: 0.65 }).mat
  );
  lapScreen.position.set(0, 0.14, -0.12);
  lapScreen.rotation.x = -0.18;
  laptop.add(lapBase, lapScreen);
  laptop.position.set(0.0, 0.95, -0.46);
  laptop.visible = false;
  coffeeShop.add(laptop);

  const beanSwapGroup = new THREE.Group();
  const freshBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.36, 0.14),
    makeCanvasMat(256, 320, (ctx, w, h) => {
      ctx.fillStyle = '#b48a5a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#2d1c11';
      ctx.fillRect(24, 72, w - 48, 126);
      ctx.fillStyle = '#f3e5c8';
      ctx.font = 'bold 26px serif';
      ctx.textAlign = 'center';
      ctx.fillText('BENGUET', w / 2, 122);
      ctx.fillText('ARABICA', w / 2, 162);
    }).mat
  );
  freshBag.position.set(0.0, 1.12, -0.52);
  beanSwapGroup.add(freshBag);
  beanSwapGroup.visible = false;
  coffeeShop.add(beanSwapGroup);

  const scaleTempGroup = new THREE.Group();
  const scaleMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.04, 0.26),
    makeCanvasMat(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#222428';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#112214';
      ctx.fillRect(28, 174, 200, 56);
      ctx.fillStyle = '#3ef26e';
      ctx.font = 'bold 42px monospace';
      ctx.fillText('18.0g', 54, 216);
    }, { emissive: 0x1b7a34, emissiveIntensity: 0.45 }).mat
  );
  scaleMesh.position.set(-0.08, 0.96, -0.52);
  const pitcher = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.22, 16), metalMat);
  pitcher.position.set(0.16, 1.05, -0.52);
  scaleTempGroup.add(scaleMesh, pitcher);
  scaleTempGroup.visible = false;
  coffeeShop.add(scaleTempGroup);

  const testCupsGroup = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const c = buildIcedLatteProp();
    c.scale.setScalar(0.82);
    c.position.set(-0.92 + i * 0.45, 0.94, -0.38 + (i % 2) * 0.10);
    c.userData.setVariant(i % 2 === 0 ? 'burnt' : 'good');
    testCupsGroup.add(c);
  }
  testCupsGroup.visible = false;
  coffeeShop.add(testCupsGroup);

  // Act 3 Props: warm fairy lights, ₱500 bill, "CLOSED" sepia vignette
  const fairyLights = new THREE.Group();
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffe4a0, emissive: 0xffb84d, emissiveIntensity: 1.4 });
  for (let i = 0; i < 9; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), bulbMat);
    const x = -2.4 + i * 0.6;
    b.position.set(x, 2.85 + Math.abs(x) * 0.08, -2.55);
    fairyLights.add(b);
  }
  fairyLights.visible = false;
  coffeeShop.add(fairyLights);

  const php500Bill = buildPhp500Bill();
  php500Bill.position.set(-0.04, 0.945, -0.52);
  php500Bill.visible = false;
  coffeeShop.add(php500Bill);

  const closedVignette = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 1.05),
    makeCanvasMat(420, 300, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(72,58,46,0.82)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9c5a7';
      ctx.lineWidth = 6;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = '#3b2e24';
      ctx.fillRect(58, 56, 304, 188);
      ctx.fillStyle = '#e9dcc6';
      ctx.fillRect(118, 114, 184, 72);
      ctx.fillStyle = '#5a241b';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CLOSED', 210, 164);
    }, { transparent: true, opacity: 0.48, depthWrite: false }).mat
  );
  closedVignette.position.set(0.52, 2.18, -1.25);
  closedVignette.visible = false;
  coffeeShop.add(closedVignette);

  // Coffee shop lighting rig (4 distinct Act moods!)
  const shopKey = new THREE.DirectionalLight(0xfff4e0, 1.3);
  shopKey.position.set(2.5, 4.2, 2.8);
  const shopFill = new THREE.HemisphereLight(0xcfdce8, 0x4c4238, 0.85);
  const shopPendant = new THREE.PointLight(0xffb454, 1.8, 9.0);
  shopPendant.position.set(0.0, 2.75, -0.65);
  const laptopGlow = new THREE.PointLight(0x66b2ff, 0.0, 4.5);
  laptopGlow.position.set(0.0, 1.35, -0.55);
  coffeeShop.add(shopKey, shopFill, shopPendant, laptopGlow);

  // =========================================================================
  // SET B: SIDEWALK TAPSILOGAN (Act 4 — Bright Clean Morning Daylight)
  // =========================================================================
  const tapsilogan = new THREE.Group();
  tapsilogan.name = 'set_tapsilogan';

  const tapsiFloor = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), concreteMat);
  tapsiFloor.rotation.x = -Math.PI / 2;
  tapsiFloor.name = 'tapsi_floor';
  tapsilogan.add(tapsiFloor);
  guard.registerWalkableSurface(tapsiFloor, 'tapsi_floor', { topY: 0.0, setId: 'tapsilogan' });

  const morningSky = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 6),
    new THREE.MeshStandardMaterial({ color: 0xb7dcfa, roughness: 0.95 })
  );
  morningSky.position.set(0, 2.8, -4.2);
  tapsilogan.add(morningSky);

  const stallBack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 0.2), plasterCool);
  stallBack.position.set(0, 1.6, -2.55);
  tapsilogan.add(stallBack);

  // Bright red-and-yellow "TAPSILOGAN" tarpaulin banner
  const tarpBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 0.92),
    makeCanvasMat(768, 180, (ctx, w, h) => {
      ctx.fillStyle = '#d12c22';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f5cb32';
      ctx.fillRect(0, 128, w, 52);
      ctx.fillStyle = '#fff9df';
      ctx.font = 'bold 74px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TAPSILOGAN', w / 2, 92);
      ctx.fillStyle = '#241715';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('TAPA · SINANGAG · ITLOG · BAGONG BUKAS!', w / 2, 162);
    }).mat
  );
  tarpBanner.position.set(0, 2.58, -1.05);
  tapsilogan.add(tarpBanner);

  // Stainless stall counter
  const stallCounter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.96, 0.65), metalMat);
  stallCounter.position.set(0, 0.48, -0.82);
  stallCounter.name = 'tapsi_counter';
  tapsilogan.add(stallCounter);
  guard.registerSolid(stallCounter, 'tapsi_counter', { setId: 'tapsilogan' });

  // Plastic monoblock dining table (warm cream tint so white ceramic tapsilog plate pops cleanly!)
  const monoMat = new THREE.MeshStandardMaterial({ color: 0xc9b99e, roughness: 0.78 });
  const monoTable = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.76, 0.76), monoMat);
  monoTable.position.set(0.0, 0.38, 0.65);
  monoTable.name = 'monoblock_table';
  tapsilogan.add(monoTable);
  guard.registerSolid(monoTable, 'monoblock_table', { setId: 'tapsilogan' });

  const tapsilogPlate = buildTapsilogPlate();
  tapsilogPlate.position.set(0.0, 0.78, 0.62);
  tapsilogan.add(tapsilogPlate);

  const forkMesh = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.012, 0.24), metalMat);
  forkMesh.position.set(0.16, 0.84, 0.70);
  forkMesh.visible = false;
  tapsilogan.add(forkMesh);

  const tapsiSun = new THREE.DirectionalLight(0xfff5dc, 1.85);
  tapsiSun.position.set(2.8, 5.2, 3.6);
  const tapsiHemi = new THREE.HemisphereLight(0xd9ecff, 0x7d7262, 1.05);
  tapsilogan.add(tapsiSun, tapsiHemi);

  return {
    sets: { coffee_shop: coffeeShop, tapsilogan },
    props: {
      icedLatte,
      wallClock,
      rentaNote,
      dayStamp,
      dayMats,
      steamPuff,
      blindsGroup,
      rivalBubble,
      jeepney25d,
      baristaTowel,
      laptop,
      beanSwapGroup,
      scaleTempGroup,
      testCupsGroup,
      fairyLights,
      php500Bill,
      closedVignette,
      glassDoorPivot,
      tapsilogPlate,
      forkMesh,
    },
    lightRig: {
      shopKey,
      shopFill,
      shopPendant,
      laptopGlow,
      extSkyMat,
      getActiveEmitters: (ctx) => {
        if (ctx.sh.set === 'tapsilogan') {
          return [{ name: 'tapsi_sun', type: 'point', pos: [2.8, 5.2, 3.6], color: 0xfff5dc, intensity: 4.5, range: 16, on: true }];
        }
        return [
          { name: 'shop_pendant', type: 'point', pos: [0.0, 2.75, -0.65], color: 0xffb454, intensity: 3.2, range: 12, on: true },
        ];
      },
    },
    updateForShot(ctx) {
      const { sh, rawU, u } = ctx;
      const gradeEl = document.getElementById('grade');

      if (sh.set === 'coffee_shop') {
        // 4-Act Color & Lighting Shift
        if (sh.lightingPreset === 'overcast_morning') {
          shopKey.color.setHex(0xdbe4ef);
          shopKey.intensity = 1.25;
          shopFill.color.setHex(0xb8c6d4);
          shopFill.intensity = 0.92;
          shopPendant.intensity = 1.1;
          laptopGlow.intensity = 0.0;
          extSkyMat.color.setHex(0x9daab5);
          if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(130,152,175,0.16), rgba(30,42,56,0.18))';
        } else if (sh.lightingPreset === 'midnight_amber_indigo') {
          shopKey.color.setHex(0xffb154);
          shopKey.intensity = 1.45;
          shopFill.color.setHex(0x4a5e8f);
          shopFill.intensity = 0.65;
          shopPendant.intensity = 3.2;
          laptopGlow.intensity = sh.showLaptop ? 2.6 : 0.0;
          extSkyMat.color.setHex(0x1b243d);
          if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(24,34,68,0.28), rgba(255,155,62,0.10))';
        } else if (sh.lightingPreset === 'morning_warm_shift') {
          shopKey.color.setHex(0xffe6bd);
          shopKey.intensity = 1.55;
          shopFill.color.setHex(0xd8ccb8);
          shopFill.intensity = 0.95;
          shopPendant.intensity = 2.0;
          laptopGlow.intensity = 0.0;
          extSkyMat.color.setHex(0xc8d3dc);
          if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(255,208,132,0.10), rgba(40,30,22,0.12))';
        } else {
          // golden_morning_boom (Act 3)
          shopKey.color.setHex(0xffdb94);
          shopKey.intensity = 1.85;
          shopFill.color.setHex(0xf2dbb6);
          shopFill.intensity = 1.08;
          shopPendant.intensity = 2.6;
          laptopGlow.intensity = 0.0;
          extSkyMat.color.setHex(0xf5d69b);
          if (gradeEl) {
            const flare = sh.sunFlareWipe && rawU > 0.76 ? Math.min(0.65, (rawU - 0.76) * 2.6) : 0.0;
            gradeEl.style.background = flare > 0.01
              ? `linear-gradient(135deg, rgba(255,244,210,${flare.toFixed(2)}), rgba(255,212,130,${(flare * 0.7).toFixed(2)}))`
              : 'linear-gradient(180deg, rgba(255,204,112,0.16), rgba(55,34,18,0.12))';
          }
        }

        // Toggle bespoke props cleanly per shot (100% pure function of sh & u!)
        rentaNote.visible = !!sh.showRentaNote;
        if (rentaNote.visible) {
          const pop = Math.min(1, Math.max(0, (rawU - 0.52) / 0.25));
          rentaNote.position.set(-0.95 + pop * 0.42, 1.92 - pop * 0.14, -1.05 + pop * 1.45);
        }
        wallClock.userData.setTimeProgress(sh.clockSnap7 ? rawU : 1);
        dayStamp.visible = !!sh.dayStamp;
        if (sh.dayStamp && dayMats[sh.dayStamp]) dayStamp.material = dayMats[sh.dayStamp];

        if (sh.latteVariant) icedLatte.userData.setVariant(sh.latteVariant);
        steamPuff.visible = !!sh.showSteamPuff && rawU > 0.28 && rawU < 0.74;
        if (steamPuff.visible) {
          steamPuff.position.set(-0.28, 1.88 + (rawU - 0.28) * 0.45, 0.48);
        }

        blindsGroup.visible = !!sh.showBlinds;
        rivalBubble.visible = !!sh.showRivalBubble && rawU < 0.85;
        jeepney25d.visible = !!sh.showJeepney;
        if (jeepney25d.visible) {
          jeepney25d.position.set(2.4 - u * 4.8, Math.abs(Math.sin(u * 20)) * 0.025, -4.1);
        }

        baristaTowel.visible = !!sh.showTowel;
        laptop.visible = !!sh.showLaptop;
        beanSwapGroup.visible = !!sh.showBeanSwap;
        if (beanSwapGroup.visible) {
          beanSwapGroup.position.y = (1 - Math.min(1, rawU * 2.5)) * 0.55;
        }
        scaleTempGroup.visible = !!sh.showScaleAndTemp;
        testCupsGroup.visible = !!sh.showTestCups;
        fairyLights.visible = !!sh.showFairyLights;
        php500Bill.visible = !!sh.showPhp500;
        closedVignette.visible = !!sh.showClosedVignette && rawU > 0.22 && rawU < 0.88;

        const doorAmt = Array.isArray(sh.glassDoorOpen)
          ? sh.glassDoorOpen[0] + (sh.glassDoorOpen[1] - sh.glassDoorOpen[0]) * u
          : (sh.glassDoorOpen || 0);
        glassDoorPivot.rotation.y = -doorAmt * 1.15;
      } else {
        // Set B: Tapsilogan bright clean morning daylight
        if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(255,244,208,0.10), rgba(20,30,45,0.06))';
        forkMesh.visible = !!sh.showTapsilogFork;
        if (forkMesh.visible) {
          forkMesh.position.set(0.14 - u * 0.10, 0.86 + Math.sin(u * Math.PI) * 0.14, 0.68 - u * 0.06);
        }
      }
    },
  };
}
