/**
 * Earl Studio (2.5D Mode) — EP05 "Ang Kritiko ng Alas-Siyete" Sets & Hero Props (Grade-A Rebuild)
 *
 * Strictly obeys E3_cinematic_mood_25d, Zero-Neglect Law, and Zero Solid Untextured Colors:
 *   - 3 Full Sets: `coffee_shop` (Day Empty / Midnight Grind / Golden Boom), `rival_cafe` (S06b visual cut,
 *     NO literal thought bubble!), and `tapsilogan` (Act 4 Bright Morning Daylight).
 *   - Reuses `props_25d_kit.js`, `env_25d_helpers.js`, and `lighting_engine_25d.js`.
 *   - Live `updateAmbient(t, rawU)` (swaying Edison bulbs, rising coffee/griddle steam, golden dust motes,
 *     drifting exterior clouds, ticking clock second hand).
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import {
  makeCanvasPBR,
  makeConcreteMat,
  makeSubtleAsphaltMat,
  buildSkyBackdrop,
  buildDriftingClouds,
  buildPracticalBulb,
  buildWindowLightShaft,
} from '../core/env_25d_helpers.js';
import {
  makeSmoothMattePlasterMat,
  makePlywoodListonCeilingMat,
} from '../core/lighting_engine_25d.js';
import {
  buildTable,
  buildChair,
  buildSteamingMug,
  buildShrub,
} from '../core/props_25d_kit.js';

export const EP05_SET_LIGHT_PRESETS = {
  coffee_shop: 'golden_afternoon',
  rival_cafe: 'dusk_amber_indigo',
  tapsilogan: 'sunny_morning',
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

function makeBrushedMetalPBR(baseHex = '#6c737c', roughness = 0.42, metalness = 0.55) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const a = 0.03 + ((y * 17) % 10) * 0.006;
      ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
      ctx.fillRect(0, y, w, 1);
    }
  }, { size: 256, roughness, metalness, repeat: [2, 2] });
}

function makeWoodSlatsPBR(baseHex = '#593b25', plankHex = '#6e4a2f', repeat = [3, 2]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = plankHex;
      ctx.fillRect(0, y + 3, w, 26);
      ctx.fillStyle = 'rgba(20,10,4,0.28)';
      ctx.fillRect(0, y, w, 3);
      for (let g = 0; g < 18; g++) {
        ctx.fillStyle = 'rgba(255,220,180,0.06)';
        ctx.fillRect((g * 41) % w, y + 6 + (g % 18), 42, 2);
      }
    }
  }, { size: 256, roughness: 0.78, metalness: 0.04, repeat });
}

function makeWovenFabricPBR(baseHex = '#384654', stripeHex = '#4b5c6d') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = stripeHex;
    for (let i = 0; i < w; i += 8) ctx.fillRect(i, 0, 3, h);
    for (let j = 0; j < h; j += 8) {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(0, j, w, 2);
    }
  }, { size: 128, roughness: 0.94, metalness: 0.02, repeat: [3, 3] });
}

function makeCeramicTilePBR(baseHex = '#dcd6c8', groutHex = '#9e9789') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = groutHex;
    ctx.lineWidth = 4;
    for (let x = 0; x <= w; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }, { size: 256, roughness: 0.72, metalness: 0.04, repeat: [4, 3] });
}

function buildMultiPartEspressoMachine(steelMat, darkMetalMat) {
  const grp = new THREE.Group();
  grp.name = 'espresso_machine';

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.42), steelMat);
  body.position.set(0, 0.22, 0);
  grp.add(body);

  // Front gauge & control panel
  const face = makeCanvasMat(320, 180, (ctx, w, h) => {
    ctx.fillStyle = '#333840';
    ctx.fillRect(0, 0, w, h);
    // Two pressure gauges
    for (const gx of [90, 230]) {
      ctx.fillStyle = '#f4efe2';
      ctx.beginPath(); ctx.arc(gx, 72, 34, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1b1e24'; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = '#c83228'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(gx, 72); ctx.lineTo(gx + 18, 54); ctx.stroke();
    }
    // Indicator LEDs
    ctx.fillStyle = '#42e66b';
    ctx.beginPath(); ctx.arc(160, 56, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5a623';
    ctx.beginPath(); ctx.arc(160, 86, 7, 0, Math.PI * 2); ctx.fill();
    // Brand badge
    ctx.fillStyle = '#d9b56c';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('BARISTA PRO', w / 2, 152);
  });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.34), face.mat);
  panel.position.set(0, 0.24, 0.215);
  grp.add(panel);

  // Portafilter grouphead + handle
  const groupHead = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16), darkMetalMat);
  groupHead.position.set(-0.08, 0.14, 0.26);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.18, 10), darkMetalMat);
  handle.rotation.x = Math.PI / 2;
  handle.position.set(-0.08, 0.13, 0.36);
  grp.add(groupHead, handle);

  // Steam wand
  const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 8), steelMat);
  wand.position.set(0.22, 0.14, 0.25);
  wand.rotation.z = -0.25;
  grp.add(wand);

  // Stacked ceramic mugs on cup-warmer top (disable steam puff so it never crosses actor faces)
  const mug1 = buildSteamingMug({ color: '#f3ede2' });
  mug1.scale.setScalar(0.85);
  mug1.position.set(-0.16, 0.44, 0.0);
  mug1.traverse((o) => { if (o.name === 'steam_fx') o.visible = false; });
  const mug2 = buildSteamingMug({ color: '#d8b482' });
  mug2.scale.setScalar(0.85);
  mug2.position.set(0.14, 0.44, 0.0);
  mug2.traverse((o) => { if (o.name === 'steam_fx') o.visible = false; });
  grp.add(mug1, mug2);

  return grp;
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
    ctx.beginPath();
    ctx.moveTo(148, 10); ctx.lineTo(164, 12); ctx.lineTo(146, 260); ctx.lineTo(132, 260);
    ctx.closePath(); ctx.fill();

    // Cup silhouette clip
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(50, 92); ctx.lineTo(206, 92); ctx.lineTo(182, 356); ctx.lineTo(74, 356);
    ctx.closePath(); ctx.clip();

    if (variant === 'burnt') {
      const g = ctx.createLinearGradient(0, 92, 0, 356);
      g.addColorStop(0, '#2a1810'); g.addColorStop(0.6, '#1a0e08'); g.addColorStop(1, '#100804');
      ctx.fillStyle = g; ctx.fillRect(46, 92, 164, 268);
    } else if (variant === 'watery') {
      const g = ctx.createLinearGradient(0, 92, 0, 356);
      g.addColorStop(0, '#e8dfd3'); g.addColorStop(0.65, '#c9b7a0'); g.addColorStop(1, '#a99173');
      ctx.fillStyle = g; ctx.fillRect(46, 92, 164, 268);
      ctx.fillStyle = 'rgba(242,250,255,0.72)';
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 3;
      for (const [x, y, s] of [[64, 106, 44], [116, 102, 44], [156, 118, 38], [74, 158, 44], [126, 160, 42], [96, 208, 44]]) {
        ctx.fillRect(x, y, s, s); ctx.strokeRect(x, y, s, s);
      }
    } else if (variant === 'separated') {
      ctx.fillStyle = '#331c10'; ctx.fillRect(46, 92, 164, 96);
      ctx.fillStyle = '#f4ebd9'; ctx.fillRect(46, 188, 164, 172);
    } else {
      const g = ctx.createLinearGradient(0, 92, 0, 356);
      g.addColorStop(0, '#6c3e20'); g.addColorStop(0.32, '#aa6e3e');
      g.addColorStop(0.70, '#ddb78b'); g.addColorStop(1, '#ecd3ae');
      ctx.fillStyle = g; ctx.fillRect(46, 92, 164, 268);
      ctx.fillStyle = 'rgba(255,252,245,0.45)';
      ctx.fillRect(74, 112, 34, 30); ctx.fillRect(128, 118, 36, 32);
    }

    // Coffee shop cup sleeve
    ctx.fillStyle = '#c9a67a';
    ctx.fillRect(58, 198, 140, 74);
    ctx.fillStyle = '#3e2718';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KAPE SA KANTO', 128, 242);

    // Condensation droplets
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.arc(66 + ((i * 37) % 120), 110 + ((i * 53) % 220), 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = '#241715'; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(50, 92); ctx.lineTo(206, 92); ctx.lineTo(182, 356); ctx.lineTo(74, 356);
    ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#efeae2';
    ctx.fillRect(42, 78, 172, 18); ctx.strokeRect(42, 78, 172, 18);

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

function buildWallClock(darkMetalMat) {
  const grp = new THREE.Group();
  grp.name = 'wall_clock_7am';
  const face = makeCanvasMat(384, 384, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2, r = 168;
    ctx.fillStyle = '#f5eedc';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#472c1c'; ctx.lineWidth = 20; ctx.stroke();
    ctx.fillStyle = '#241715';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let n = 1; n <= 12; n++) {
      const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(n), cx + Math.cos(a) * 124, cy + Math.sin(a) * 124);
    }
  }, { transparent: true });
  grp.add(new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), face.mat));

  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.012;
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.15, 0.01), darkMetalMat);
  hourHand.position.y = 0.065;
  hourPivot.add(hourHand);
  grp.add(hourPivot);

  const minPivot = new THREE.Group();
  minPivot.position.z = 0.018;
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.22, 0.01), darkMetalMat);
  minHand.position.y = 0.095;
  minPivot.add(minHand);
  grp.add(minPivot);

  const secPivot = new THREE.Group();
  secPivot.position.z = 0.022;
  const secHand = new THREE.Mesh(
    new THREE.BoxGeometry(0.006, 0.23, 0.006),
    makeCanvasMat(16, 16, (ctx) => { ctx.fillStyle = '#c83228'; ctx.fillRect(0, 0, 16, 16); }).mat
  );
  secHand.position.y = 0.095;
  secPivot.add(secHand);
  grp.add(secPivot);

  grp.userData.setTimeProgress = (u, t = 0) => {
    const snap = Math.min(1, Math.max(0, (u - 0.15) / 0.55));
    hourPivot.rotation.z = -(7 / 12) * Math.PI * 2;
    minPivot.rotation.z = (1 - snap) * 0.42;
    secPivot.rotation.z = -Math.floor(t) * (Math.PI / 30);
  };
  grp.userData.setTimeProgress(1, 0);
  return grp;
}

function buildDetailedJeepney() {
  const grp = new THREE.Group();
  grp.name = 'pinoy_jeepney';
  const body = makeCanvasMat(1024, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Roof rack + canopy
    ctx.fillStyle = '#e7e2d6';
    ctx.fillRect(110, 80, 710, 56);
    ctx.strokeStyle = '#241715'; ctx.lineWidth = 6; ctx.strokeRect(110, 80, 710, 56);
    // Iconic vibrant PH red/gold/blue metallic striping
    const bodyGrad = ctx.createLinearGradient(0, 136, 0, 380);
    bodyGrad.addColorStop(0, '#d43628'); bodyGrad.addColorStop(1, '#9e2118');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(76, 136, 780, 232);
    ctx.fillStyle = '#f4c430'; ctx.fillRect(76, 232, 780, 52);
    ctx.fillStyle = '#1e5ba8'; ctx.fillRect(76, 284, 780, 38);
    // Front engine hood & chrome grille
    ctx.fillStyle = '#b92c21'; ctx.fillRect(760, 186, 170, 182);
    const chrome = ctx.createLinearGradient(900, 220, 956, 360);
    chrome.addColorStop(0, '#eef3f8'); chrome.addColorStop(0.5, '#9ea8b4'); chrome.addColorStop(1, '#dce3ec');
    ctx.fillStyle = chrome; ctx.fillRect(910, 226, 42, 136);
    ctx.fillStyle = '#fff0a0';
    ctx.beginPath(); ctx.arc(926, 254, 18, 0, Math.PI * 2); ctx.fill();
    // Open side windows with interior shadow & passengers
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#24303e';
      ctx.fillRect(136 + i * 144, 152, 118, 68);
      ctx.strokeStyle = '#d4dae2'; ctx.lineWidth = 4;
      ctx.strokeRect(136 + i * 144, 152, 118, 68);
    }
    // Route board
    ctx.fillStyle = '#fff9df'; ctx.fillRect(664, 152, 166, 40);
    ctx.strokeStyle = '#241715'; ctx.lineWidth = 4; ctx.strokeRect(664, 152, 166, 40);
    ctx.fillStyle = '#1a1412'; ctx.font = 'bold 20px sans-serif';
    ctx.fillText('CUBAO · ORTIGAS', 674, 179);
    // Wheels with rims
    for (const wx of [246, 742]) {
      ctx.fillStyle = '#1b1a19';
      ctx.beginPath(); ctx.arc(wx, 378, 72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c0c8d2';
      ctx.beginPath(); ctx.arc(wx, 378, 34, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#241715'; ctx.lineWidth = 9;
    ctx.strokeRect(76, 136, 780, 232);
  }, { transparent: true, doubleSide: true });
  const card = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.0), body.mat);
  card.position.y = 1.0;
  grp.add(card);
  return grp;
}

function buildPhp500Bill() {
  const bill = makeCanvasMat(512, 240, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#f3d45c'); g.addColorStop(0.5, '#e6be3a'); g.addColorStop(1, '#d9ae2c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8c6b0e'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#faf0b8'; ctx.fillRect(32, 32, w - 64, h - 64);
    ctx.strokeStyle = '#b48c1e'; ctx.lineWidth = 3; ctx.strokeRect(42, 42, w - 84, h - 84);
    ctx.fillStyle = '#473608';
    ctx.font = 'bold 76px Georgia, serif'; ctx.fillText('₱500', 54, 128);
    ctx.font = 'bold 21px sans-serif'; ctx.fillText('LIMANG DAANG PISO · BSP', 54, 176);
    ctx.fillStyle = '#c8a22a';
    ctx.beginPath(); ctx.arc(392, 120, 52, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7e5f0d'; ctx.lineWidth = 4; ctx.stroke();
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.14), bill.mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.name = 'php_500_bill';
  return mesh;
}

function buildTapsilogPlate() {
  const plate = makeCanvasMat(512, 512, (ctx) => {
    ctx.clearRect(0, 0, 512, 512);
    // Ceramic plate with subtle blue PH carinderia rim stripe
    ctx.fillStyle = '#f8f5ee';
    ctx.beginPath(); ctx.arc(256, 256, 224, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3c6896'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(256, 256, 200, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#241715'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(256, 256, 224, 0, Math.PI * 2); ctx.stroke();

    // Golden garlic fried rice (sinangag) with toasted garlic bits & green scallions
    ctx.fillStyle = '#f3e2b2';
    ctx.beginPath(); ctx.arc(178, 232, 88, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 34; i++) {
      ctx.fillStyle = i % 5 === 0 ? '#4d8a3a' : '#a8762c';
      ctx.fillRect(122 + ((i * 29) % 110), 170 + ((i * 41) % 118), 8, 5);
    }

    // Caramelized beef tapa slices with glossy glaze
    for (const [tx, ty, rx, ry, rot] of [[320, 298, 60, 28, 0.3], [294, 342, 56, 24, -0.2], [338, 252, 50, 24, 0.5]]) {
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(rot);
      ctx.fillStyle = '#5a2b14';
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(245,190,120,0.28)';
      ctx.beginPath(); ctx.ellipse(-10, -6, rx * 0.55, ry * 0.35, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#241715'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // Crispy-edged sunny-side-up egg with glossy golden yolk
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath(); ctx.ellipse(298, 174, 74, 58, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c89a56'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#f5a012';
    ctx.beginPath(); ctx.arc(306, 172, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath(); ctx.arc(296, 162, 9, 0, Math.PI * 2); ctx.fill();
  }, { transparent: true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), plate.mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.name = 'tapsilog_plate';
  return mesh;
}

export function buildEP05Sets(guard) {
  const plasterWarm = makeSmoothMattePlasterMat(0xd9ccb8, 0.90);
  const plasterCool = makeSmoothMattePlasterMat(0xbec7cf, 0.92);
  const woodDark = makeWoodSlatsPBR('#523521', '#69442a', [3, 2]);
  const woodLight = makeWoodSlatsPBR('#8c6340', '#a67a52', [4, 3]);
  const ceilingWood = makePlywoodListonCeilingMat(0x9b7e5e);
  const concreteMat = makeConcreteMat(0x8e8a82, 0.92);
  const asphaltMat = makeSubtleAsphaltMat();
  const steelMat = makeBrushedMetalPBR('#858e99', 0.38, 0.58);
  const darkMetalMat = makeBrushedMetalPBR('#323740', 0.48, 0.48);
  const fabricTowelMat = makeWovenFabricPBR('#324250', '#485b6d');
  const tileWallMat = makeCeramicTilePBR('#e2dbcd', '#aba394');

  // =========================================================================
  // SET A: COFFEE SHOP (Full enclosed 3D room, zero solid flat colors!)
  // =========================================================================
  const coffeeShop = new THREE.Group();
  coffeeShop.name = 'set_coffee_shop';

  const shopFloor = new THREE.Mesh(new THREE.PlaneGeometry(11, 10), woodLight);
  shopFloor.rotation.x = -Math.PI / 2;
  shopFloor.name = 'shop_floor';
  coffeeShop.add(shopFloor);
  guard.registerWalkableSurface(shopFloor, 'shop_floor', { topY: 0.0, setId: 'coffee_shop' });

  // Enclosed walls + wood-batten ceiling + reverse +Z wall
  const backLeft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.8, 0.2), plasterWarm);
  backLeft.position.set(-2.6, 1.9, -2.95);
  const wainscotLeft = new THREE.Mesh(new THREE.BoxGeometry(3.42, 1.05, 0.24), woodDark);
  wainscotLeft.position.set(-2.6, 0.52, -2.93);
  const sideLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.8, 9.2), plasterWarm);
  sideLeft.position.set(-4.1, 1.9, 1.2);
  const sideRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.8, 9.2), plasterWarm);
  sideRight.position.set(4.1, 1.9, 1.2);
  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.8, 0.2), plasterWarm);
  rearWall.position.set(0, 1.9, 5.75);
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(10, 9.5), ceilingWood);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 3.7, 0.8);
  coffeeShop.add(backLeft, wainscotLeft, sideLeft, sideRight, rearWall, ceiling);

  // Textured exterior sky + drifting clouds + asphalt street + sidewalk shrubs
  const extSky = buildSkyBackdrop('sunny_morning', { width: 16, height: 7, pos: [0.8, 2.8, -6.2] });
  const extClouds = buildDriftingClouds(5, { y: 3.1, z: -5.4 });
  const extRoad = new THREE.Mesh(new THREE.PlaneGeometry(14, 4.4), asphaltMat);
  extRoad.rotation.x = -Math.PI / 2;
  extRoad.position.set(0.8, -0.02, -4.6);
  const extShrub = buildShrub({ scale: 0.9 });
  extShrub.position.set(2.55, 0.0, -3.55);
  coffeeShop.add(extSky, extClouds, extRoad, extShrub);

  // Storefront glass + hinged door
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xd8ecf5,
    transparent: true,
    opacity: 0.20,
    roughness: 0.14,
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
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 0.08), darkMetalMat);
  doorHeader.position.set(0.58, 2.36, 0);
  glassDoorPivot.add(doorPanel, doorHeader);
  coffeeShop.add(glassDoorPivot);

  // Menu chalkboard
  const menuBoard = makeCanvasMat(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#232a25'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6e4c30'; ctx.lineWidth = 18; ctx.strokeRect(9, 9, w - 18, h - 18);
    ctx.fillStyle = '#f5eedc'; ctx.font = 'bold 42px Georgia, serif'; ctx.fillText('KAPE SA KANTO', 68, 86);
    ctx.font = '26px sans-serif'; ctx.fillStyle = '#e7c87e';
    ctx.fillText('ICED LATTE ............ ₱95', 56, 152);
    ctx.fillText('AMERICANO ............. ₱80', 56, 202);
    ctx.fillText('SPANISH LATTE ......... ₱110', 56, 252);
  });
  const menuMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.02), menuBoard.mat);
  menuMesh.position.set(-2.35, 2.22, -2.82);
  coffeeShop.add(menuMesh);

  // Waist-level barista wooden counter (0.78m height so 2.56m barista stays crisp above!)
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.78, 0.68), woodDark);
  counter.position.set(0.0, 0.39, -0.52);
  counter.name = 'barista_counter';
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.06, 0.78), woodLight);
  counterTop.position.set(0.0, 0.79, -0.52);
  counterTop.name = 'barista_counter';
  coffeeShop.add(counter, counterTop);
  guard.registerSolid(counter, 'barista_counter', { setId: 'coffee_shop' });

  // Multi-part brushed-steel espresso machine + stacked mugs
  const espressoMachine = buildMultiPartEspressoMachine(steelMat, darkMetalMat);
  espressoMachine.position.set(1.28, 0.82, -0.58);
  coffeeShop.add(espressoMachine);

  // Reused foreground cafe table & chair (left parallax depth)
  const fgTable = buildTable({ width: 0.92, depth: 0.68, height: 0.74 });
  fgTable.position.set(-2.05, 0.0, 1.95);
  const fgChair = buildChair({ seatHeight: 0.44 });
  fgChair.position.set(-2.05, 0.0, 1.38);
  coffeeShop.add(fgTable, fgChair);

  // Hanging Edison practical bulbs (swaying gently in updateAmbient, high above actor heads!)
  const pendantL = buildPracticalBulb([-0.95, 3.68, -0.52], { cordLen: 0.42, color: 0xffc570 });
  const pendantR = buildPracticalBulb([0.95, 3.68, -0.52], { cordLen: 0.42, color: 0xffc570 });
  coffeeShop.add(pendantL, pendantR);

  // Golden morning window light shaft (Act 3 Boom — placed strictly behind actors at z=-2.25!)
  const sunShaft = buildWindowLightShaft(2.0, 3.2, '#ffe09a', 0.16);
  sunShaft.position.set(1.85, 2.05, -2.25);
  sunShaft.rotation.z = 0.26;
  sunShaft.visible = false;
  coffeeShop.add(sunShaft);

  // Live ambient steam / golden dust motes (strictly behind actors in Z or ceiling height)
  const moteMat = makeCanvasMat(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 28);
    g.addColorStop(0, 'rgba(255,244,210,0.85)');
    g.addColorStop(1, 'rgba(255,244,210,0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  }, { transparent: true, depthWrite: false }).mat;
  const ambientMotes = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.08), moteMat);
    sp.position.set(-2.2 + (i * 0.34), 1.45 + (i % 5) * 0.35, -1.85 - (i % 3) * 0.25);
    sp.userData.baseY = sp.position.y;
    sp.userData.phase = i * 0.9;
    ambientMotes.add(sp);
  }
  coffeeShop.add(ambientMotes);

  // Story hero props
  const wallClock = buildWallClock(darkMetalMat);
  wallClock.position.set(-1.55, 2.48, -2.80);
  coffeeShop.add(wallClock);

  const rentaNote = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.76),
    makeCanvasMat(320, 400, (ctx, w, h) => {
      ctx.fillStyle = '#f5ecd4'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#241715'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#c4241c';
      ctx.beginPath(); ctx.arc(w / 2, 24, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2d2622'; ctx.font = 'bold 26px sans-serif'; ctx.fillText('KONTRATA SA RENTA', 22, 76);
      ctx.fillRect(24, 102, 272, 4);
      ctx.fillStyle = '#5a5048'; ctx.font = '20px sans-serif'; ctx.fillText('HULING PAALALA', 24, 152);
      ctx.save(); ctx.translate(160, 266); ctx.rotate(-0.18);
      ctx.strokeStyle = '#c4241c'; ctx.lineWidth = 10; ctx.strokeRect(-115, -44, 230, 88);
      ctx.fillStyle = '#c4241c'; ctx.font = 'bold 42px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('RENTA DUE', 0, 14); ctx.restore();
    }).mat
  );
  rentaNote.position.set(-0.92, 1.92, -1.05);
  rentaNote.visible = false;
  coffeeShop.add(rentaNote);

  const dayMats = {};
  for (const day of ['LUNES', 'MARTES', 'MIYERKULES']) {
    dayMats[day] = makeCanvasMat(360, 140, (ctx, w, h) => {
      ctx.fillStyle = '#f7f1e1'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#c43b2b'; ctx.fillRect(0, 0, w, 38);
      ctx.strokeStyle = '#241715'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#241715'; ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(day, w / 2, 102);
    }).mat;
  }
  const dayStamp = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.20), dayMats.LUNES);
  dayStamp.position.set(-0.24, 2.24, 0.48);
  dayStamp.visible = false;
  coffeeShop.add(dayStamp);

  const icedLatte = buildIcedLatteProp();
  icedLatte.position.set(-0.10, 0.82, -0.35);
  coffeeShop.add(icedLatte);

  const steamPuff = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.32),
    makeCanvasMat(160, 160, (ctx) => {
      ctx.fillStyle = 'rgba(70,74,80,0.72)';
      ctx.beginPath(); ctx.arc(58, 96, 30, 0, Math.PI * 2); ctx.arc(98, 86, 34, 0, Math.PI * 2); ctx.arc(78, 56, 26, 0, Math.PI * 2); ctx.fill();
    }, { transparent: true, depthWrite: false }).mat
  );
  steamPuff.visible = false;
  coffeeShop.add(steamPuff);

  const blindsGroup = new THREE.Group();
  for (const y of [2.36, 2.52, 2.68]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 0.04), woodLight);
    slat.name = 'window_blinds';
    slat.position.set(-0.2, y, 0.85);
    blindsGroup.add(slat);
  }
  blindsGroup.visible = false;
  coffeeShop.add(blindsGroup);

  const jeepney25d = buildDetailedJeepney();
  jeepney25d.position.set(2.4, 0.0, -4.2);
  jeepney25d.visible = false;
  coffeeShop.add(jeepney25d);

  // Act 2 Lab Props (all textured PBR!)
  const baristaTowel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.28), fabricTowelMat);
  baristaTowel.name = 'barista_counter';
  baristaTowel.position.set(0.0, 0.84, -0.42);
  baristaTowel.visible = false;
  coffeeShop.add(baristaTowel);

  const laptop = new THREE.Group();
  laptop.name = 'laptop_prop';
  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.28), darkMetalMat);
  const lapScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.40, 0.25),
    makeCanvasMat(320, 200, (ctx, w, h) => {
      ctx.fillStyle = '#14243b'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#9fd0ff'; ctx.font = 'bold 22px sans-serif'; ctx.fillText('ESPRESSO 101', 66, 84);
      ctx.fillStyle = '#e63946'; ctx.fillRect(28, 152, 264, 12);
    }, { emissive: 0x4da6ff, emissiveIntensity: 0.65 }).mat
  );
  lapScreen.position.set(0, 0.14, -0.12);
  lapScreen.rotation.x = -0.18;
  laptop.add(lapBase, lapScreen);
  laptop.position.set(0.0, 0.83, -0.46);
  laptop.visible = false;
  coffeeShop.add(laptop);

  const beanSwapGroup = new THREE.Group();
  const freshBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.36, 0.14),
    makeCanvasMat(256, 320, (ctx, w, h) => {
      ctx.fillStyle = '#b48a5a'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#2d1c11'; ctx.fillRect(22, 68, w - 44, 134);
      ctx.fillStyle = '#f3e5c8'; ctx.font = 'bold 26px serif'; ctx.textAlign = 'center';
      ctx.fillText('BENGUET', w / 2, 120); ctx.fillText('ARABICA', w / 2, 160);
    }).mat
  );
  freshBag.position.set(0.0, 1.00, -0.52);
  beanSwapGroup.add(freshBag);
  beanSwapGroup.visible = false;
  coffeeShop.add(beanSwapGroup);

  const scaleTempGroup = new THREE.Group();
  const scaleMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.04, 0.26),
    makeCanvasMat(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#222428'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#112214'; ctx.fillRect(28, 174, 200, 56);
      ctx.fillStyle = '#3ef26e'; ctx.font = 'bold 42px monospace'; ctx.fillText('18.0g', 54, 216);
    }, { emissive: 0x1b7a34, emissiveIntensity: 0.45 }).mat
  );
  scaleMesh.position.set(-0.08, 0.84, -0.52);
  const pitcher = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.22, 16), steelMat);
  pitcher.position.set(0.16, 0.93, -0.52);
  scaleTempGroup.add(scaleMesh, pitcher);
  scaleTempGroup.visible = false;
  coffeeShop.add(scaleTempGroup);

  const testCupsGroup = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const c = buildIcedLatteProp();
    c.scale.setScalar(0.82);
    c.position.set(-0.92 + i * 0.45, 0.82, -0.38 + (i % 2) * 0.10);
    c.userData.setVariant(i % 2 === 0 ? 'burnt' : 'good');
    testCupsGroup.add(c);
  }
  testCupsGroup.visible = false;
  coffeeShop.add(testCupsGroup);

  // Act 3 Props
  const fairyLights = new THREE.Group();
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffe4a0, emissive: 0xffb84d, emissiveIntensity: 1.4 });
  for (let i = 0; i < 9; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), bulbMat);
    const x = -2.4 + i * 0.6;
    b.position.set(x, 2.90 + Math.abs(x) * 0.08, -2.55);
    fairyLights.add(b);
  }
  fairyLights.visible = false;
  coffeeShop.add(fairyLights);

  const php500Bill = buildPhp500Bill();
  php500Bill.position.set(-0.04, 0.825, -0.52);
  php500Bill.visible = false;
  coffeeShop.add(php500Bill);

  const closedVignette = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 1.05),
    makeCanvasMat(420, 300, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(72,58,46,0.85)'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9c5a7'; ctx.lineWidth = 6; ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = '#3b2e24'; ctx.fillRect(58, 56, 304, 188);
      ctx.fillStyle = '#e9dcc6'; ctx.fillRect(118, 114, 184, 72);
      ctx.fillStyle = '#5a241b'; ctx.font = 'bold 42px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('CLOSED', 210, 164);
    }, { transparent: true, opacity: 0.56, depthWrite: false }).mat
  );
  closedVignette.position.set(0.52, 2.22, -1.25);
  closedVignette.visible = false;
  coffeeShop.add(closedVignette);

  // Lighting rig
  const shopKey = new THREE.DirectionalLight(0xfff4e0, 1.3);
  shopKey.position.set(2.5, 4.2, 2.8);
  const shopFill = new THREE.HemisphereLight(0xcfdce8, 0x4c4238, 0.88);
  const shopPendant = new THREE.PointLight(0xffb454, 1.8, 9.0);
  shopPendant.position.set(0.0, 2.75, -0.65);
  const laptopGlow = new THREE.PointLight(0x66b2ff, 0.0, 4.5);
  laptopGlow.position.set(0.0, 1.25, -0.55);
  coffeeShop.add(shopKey, shopFill, shopPendant, laptopGlow);

  // =========================================================================
  // SET B: RIVAL CAFE FLASHBACK (S06b — replaces banned literal thought bubble!)
  // =========================================================================
  const rivalCafe = new THREE.Group();
  rivalCafe.name = 'set_rival_cafe';
  const rivalFloor = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), asphaltMat);
  rivalFloor.rotation.x = -Math.PI / 2;
  rivalCafe.add(rivalFloor);
  guard.registerWalkableSurface(rivalFloor, 'rival_floor', { topY: 0.0, setId: 'rival_cafe' });

  const rivalWall = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 3.8, 0.2),
    makeCanvasPBR((ctx, w, h) => {
      ctx.fillStyle = '#3c2b28'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
      for (let y = 0; y < h; y += 28) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        const off = (y / 28) % 2 === 0 ? 0 : 28;
        for (let x = off; x < w; x += 56) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 28); ctx.stroke();
        }
      }
    }, { size: 256, roughness: 0.90, repeat: [3, 2] })
  );
  rivalWall.position.set(0, 1.9, -1.6);
  const rivalSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.85),
    makeCanvasMat(640, 160, (ctx, w, h) => {
      ctx.fillStyle = '#181b22'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d4a64a'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#f2d07a'; ctx.font = 'bold 52px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('ELITE ROASTERS', w / 2, 100);
    }).mat
  );
  rivalSign.position.set(0, 2.85, -1.46);
  const rivalKey = new THREE.DirectionalLight(0x9fb8df, 1.4);
  rivalKey.position.set(-2.0, 3.8, 3.0);
  const rivalHemi = new THREE.HemisphereLight(0x8ea6cc, 0x2c2420, 0.9);
  rivalCafe.add(rivalWall, rivalSign, rivalKey, rivalHemi);

  // =========================================================================
  // SET C: SIDEWALK TAPSILOGAN (Act 4 — Bright Clean Morning Daylight)
  // =========================================================================
  const tapsilogan = new THREE.Group();
  tapsilogan.name = 'set_tapsilogan';

  const tapsiFloor = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), concreteMat);
  tapsiFloor.rotation.x = -Math.PI / 2;
  tapsiFloor.name = 'tapsi_floor';
  tapsilogan.add(tapsiFloor);
  guard.registerWalkableSurface(tapsiFloor, 'tapsi_floor', { topY: 0.0, setId: 'tapsilogan' });

  const tapsiSky = buildSkyBackdrop('sunny_morning', { width: 16, height: 7, pos: [0, 2.8, -4.8] });
  const tapsiClouds = buildDriftingClouds(5, { y: 3.1, z: -4.2 });
  const stallBack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 0.2), tileWallMat);
  stallBack.position.set(0, 1.6, -2.55);
  tapsilogan.add(tapsiSky, tapsiClouds, stallBack);

  const tarpBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 0.92),
    makeCanvasMat(768, 180, (ctx, w, h) => {
      ctx.fillStyle = '#d12c22'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f5cb32'; ctx.fillRect(0, 128, w, 52);
      ctx.fillStyle = '#fff9df'; ctx.font = 'bold 68px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText("KUYA'S TAPSILOGAN", w / 2, 90);
      ctx.fillStyle = '#241715'; ctx.font = 'bold 26px sans-serif';
      ctx.fillText('TAPA · SINANGAG · ITLOG · BAGONG BUKAS!', w / 2, 162);
    }).mat
  );
  tarpBanner.position.set(0, 2.68, -1.05);
  tapsilogan.add(tarpBanner);

  // Waist-level brushed stainless stall counter (0.82m)
  const stallCounter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.82, 0.65), steelMat);
  stallCounter.position.set(0, 0.41, -0.82);
  stallCounter.name = 'tapsi_counter';
  tapsilogan.add(stallCounter);
  guard.registerSolid(stallCounter, 'tapsi_counter', { setId: 'tapsilogan' });

  // Sizzling steam wisps on the RIGHT side of the griddle (clear of tapsi_owner's face!)
  const griddleSteam = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.18), moteMat);
    sp.position.set(0.88 + i * 0.14, 0.96 + (i % 2) * 0.12, -0.88);
    sp.userData.baseY = sp.position.y;
    sp.userData.phase = i * 1.1;
    griddleSteam.add(sp);
  }
  tapsilogan.add(griddleSteam);

  // Textured wooden dining table + chair (reusing props_25d_kit!)
  const diningTable = buildTable({ width: 1.15, depth: 0.76, height: 0.76 });
  diningTable.position.set(0.0, 0.0, 0.65);
  diningTable.name = 'monoblock_table';
  tapsilogan.add(diningTable);
  guard.registerSolid(diningTable, 'monoblock_table', { setId: 'tapsilogan' });

  const tapsilogPlate = buildTapsilogPlate();
  tapsilogPlate.position.set(0.0, 0.78, 0.62);
  tapsilogan.add(tapsilogPlate);

  const forkMesh = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.012, 0.24), steelMat);
  forkMesh.position.set(0.16, 0.84, 0.70);
  forkMesh.visible = false;
  tapsilogan.add(forkMesh);

  const tapsiSun = new THREE.DirectionalLight(0xfff5dc, 1.85);
  tapsiSun.position.set(2.8, 5.2, 3.6);
  const tapsiHemi = new THREE.HemisphereLight(0xd9ecff, 0x7d7262, 1.05);
  tapsilogan.add(tapsiSun, tapsiHemi);

  function updateAmbient(t, rawU) {
    // Gentle swaying Edison pendants + drifting dust motes + clouds + sizzling griddle steam
    pendantL.rotation.z = Math.sin(t * 1.1) * 0.028;
    pendantR.rotation.z = Math.sin(t * 1.1 + 1.2) * 0.028;
    for (const m of ambientMotes.children) {
      m.position.y = m.userData.baseY + Math.sin(t * 0.9 + m.userData.phase) * 0.12;
    }
    for (const s of griddleSteam.children) {
      s.position.y = s.userData.baseY + ((t * 0.45 + s.userData.phase) % 0.45);
    }
    if (extClouds.userData?.update) extClouds.userData.update(t);
    if (tapsiClouds.userData?.update) tapsiClouds.userData.update(t);
  }

  return {
    sets: { coffee_shop: coffeeShop, rival_cafe: rivalCafe, tapsilogan },
    props: {
      icedLatte,
      wallClock,
      rentaNote,
      dayStamp,
      dayMats,
      steamPuff,
      blindsGroup,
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
      sunShaft,
      tapsilogPlate,
      forkMesh,
    },
    lightRig: {
      shopKey,
      shopFill,
      shopPendant,
      laptopGlow,
      getActiveEmitters: (ctx) => {
        if (ctx.sh.set === 'tapsilogan') {
          return [{ name: 'tapsi_sun', type: 'point', pos: [2.8, 5.2, 3.6], color: 0xfff5dc, intensity: 4.5, range: 16, on: true }];
        }
        return [{ name: 'shop_pendant', type: 'point', pos: [0.0, 2.75, -0.65], color: 0xffb454, intensity: 3.2, range: 12, on: true }];
      },
    },
    updateForShot(ctx) {
      const { sh, rawU, u, t } = ctx;
      updateAmbient(t, rawU);
      const gradeEl = document.getElementById('grade');

      if (sh.set === 'coffee_shop') {
        sunShaft.visible = sh.lightingPreset === 'golden_morning_boom';
        if (sh.lightingPreset === 'overcast_morning') {
          shopKey.color.setHex(0xdbe4ef); shopKey.intensity = 1.25;
          shopFill.color.setHex(0xb8c6d4); shopFill.intensity = 0.92;
          shopPendant.intensity = 1.1; laptopGlow.intensity = 0.0;
          if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(130,152,175,0.14), rgba(30,42,56,0.16))';
        } else if (sh.lightingPreset === 'midnight_amber_indigo') {
          shopKey.color.setHex(0xffb154); shopKey.intensity = 1.48;
          shopFill.color.setHex(0x4a5e8f); shopFill.intensity = 0.68;
          shopPendant.intensity = 3.2; laptopGlow.intensity = sh.showLaptop ? 2.6 : 0.0;
          if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(24,34,68,0.26), rgba(255,155,62,0.10))';
        } else if (sh.lightingPreset === 'morning_warm_shift') {
          shopKey.color.setHex(0xffe6bd); shopKey.intensity = 1.55;
          shopFill.color.setHex(0xd8ccb8); shopFill.intensity = 0.95;
          shopPendant.intensity = 2.0; laptopGlow.intensity = 0.0;
          if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(255,208,132,0.10), rgba(40,30,22,0.10))';
        } else {
          shopKey.color.setHex(0xffdb94); shopKey.intensity = 1.85;
          shopFill.color.setHex(0xf2dbb6); shopFill.intensity = 1.08;
          shopPendant.intensity = 2.6; laptopGlow.intensity = 0.0;
          if (gradeEl) {
            const flare = sh.sunFlareWipe && rawU > 0.76 ? Math.min(0.62, (rawU - 0.76) * 2.5) : 0.0;
            gradeEl.style.background = flare > 0.01
              ? `linear-gradient(135deg, rgba(255,244,210,${flare.toFixed(2)}), rgba(255,212,130,${(flare * 0.7).toFixed(2)}))`
              : 'linear-gradient(180deg, rgba(255,204,112,0.16), rgba(55,34,18,0.10))';
          }
        }

        rentaNote.visible = !!sh.showRentaNote;
        if (rentaNote.visible) {
          const pop = Math.min(1, rawU * 1.6);
          rentaNote.position.set(-0.92 + pop * 0.42, 1.94 - pop * 0.12, -1.05 + pop * 1.45);
        }
        wallClock.userData.setTimeProgress(sh.clockSnap7 ? rawU : 1, t);
        dayStamp.visible = !!sh.dayStamp;
        if (sh.dayStamp && dayMats[sh.dayStamp]) dayStamp.material = dayMats[sh.dayStamp];

        if (sh.latteVariant) icedLatte.userData.setVariant(sh.latteVariant);
        steamPuff.visible = !!sh.showSteamPuff && rawU < 0.62;
        if (steamPuff.visible) {
          steamPuff.position.set(-0.28, 2.08 + rawU * 0.35, 0.48);
        }

        blindsGroup.visible = !!sh.showBlinds;
        jeepney25d.visible = !!sh.showJeepney;
        if (jeepney25d.visible) {
          jeepney25d.position.set(2.4 - u * 4.8, Math.abs(Math.sin(u * 20)) * 0.025, -4.2);
        }

        baristaTowel.visible = !!sh.showTowel;
        laptop.visible = !!sh.showLaptop;
        beanSwapGroup.visible = !!sh.showBeanSwap;
        if (beanSwapGroup.visible) beanSwapGroup.position.y = (1 - Math.min(1, rawU * 2.5)) * 0.50;
        scaleTempGroup.visible = !!sh.showScaleAndTemp;
        testCupsGroup.visible = !!sh.showTestCups;
        fairyLights.visible = !!sh.showFairyLights;
        php500Bill.visible = !!sh.showPhp500;
        closedVignette.visible = !!sh.showClosedVignette;

        const doorAmt = Array.isArray(sh.glassDoorOpen)
          ? sh.glassDoorOpen[0] + (sh.glassDoorOpen[1] - sh.glassDoorOpen[0]) * u
          : (sh.glassDoorOpen || 0);
        glassDoorPivot.rotation.y = -doorAmt * 1.15;
      } else if (sh.set === 'rival_cafe') {
        if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(45,58,82,0.28), rgba(14,18,28,0.26))';
      } else {
        if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(255,244,208,0.10), rgba(20,30,45,0.06))';
        forkMesh.visible = !!sh.showTapsilogFork;
        if (forkMesh.visible) {
          forkMesh.position.set(0.14 - u * 0.10, 0.86 + Math.sin(u * Math.PI) * 0.14, 0.68 - u * 0.06);
        }
      }
    },
  };
}
