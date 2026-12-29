/**
 * Earl Studio (2.5D Mode) — EP05 v3 Sets & Hero Props (Grade-A Upgrade)
 *
 * Consumes permanent Phase 1 studio upgrades:
 *   - `createDynamicSkyRig()` from `env_25d_helpers.js` (true 4-Act Overcast / Midnight Indigo / Golden Boom / Bright Morning!)
 *   - All 11 Grade-A Hero PBR Props from `hero_cafe_street_kit.js` (ZERO raw untextured primitives!)
 *   - 5 cohesive sets: `coffee_shop`, `rival_cafe`, `son_flashback`, `tapsilogan`, and `tapsi_reverse` (180-deg reverse payoff!)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import {
  makeCanvasPBR,
  makeConcreteMat,
  makeSubtleAsphaltMat,
  createDynamicSkyRig,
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
  buildShrub,
} from '../core/props_25d_kit.js';
import {
  buildHeroGlassStorefrontDoor,
  buildHeroEspressoMachine,
  buildHeroMilkPitcherAndThermometer,
  buildHeroBaristaScale,
  buildHeroCoffeeBeanPouch,
  buildHeroIcedLatte,
  buildHeroLaptop,
  buildHeroPhp500Bill,
  buildHeroJeepney,
  buildHeroTapsilogPlateAndUtensils,
  buildHeroTapsiloganStall,
} from '../core/hero_cafe_street_kit.js';

export const EP05_SET_LIGHT_PRESETS = {
  coffee_shop: 'overcast_morning',
  rival_cafe: 'dusk_amber_indigo',
  son_flashback: 'warm_interior',
  tapsilogan: 'bright_morning_daylight',
  tapsi_reverse: 'bright_morning_daylight',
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
      opacity: opts.opacity ?? 1.0,
      depthWrite: opts.depthWrite ?? true,
    }),
  };
}

function makeWoodSlatsPBR(baseHex = '#523521', plankHex = '#69442a', repeat = [3, 2]) {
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

function buildWallClock() {
  const grp = new THREE.Group();
  grp.name = 'wall_clock_7am';
  const face = makeCanvasMat(384, 384, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2, r = 168;
    const grad = ctx.createRadialGradient(cx - 24, cy - 28, 20, cx, cy, r);
    grad.addColorStop(0, '#fcf7ec');
    grad.addColorStop(1, '#e8dec6');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a2e1b'; ctx.lineWidth = 22; ctx.stroke();
    ctx.fillStyle = '#241715';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let n = 1; n <= 12; n++) {
      const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(n), cx + Math.cos(a) * 122, cy + Math.sin(a) * 122);
    }
  }, { transparent: true });
  grp.add(new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), face.mat));

  const handMat = makeCanvasMat(16, 16, (ctx) => { ctx.fillStyle = '#1b1412'; ctx.fillRect(0, 0, 16, 16); }).mat;
  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.014;
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.15, 0.01), handMat);
  hourHand.position.y = 0.065;
  hourPivot.add(hourHand);

  const minPivot = new THREE.Group();
  minPivot.position.z = 0.018;
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.22, 0.01), handMat);
  minHand.position.y = 0.095;
  minPivot.add(minHand);

  const secPivot = new THREE.Group();
  secPivot.position.z = 0.022;
  const secHand = new THREE.Mesh(
    new THREE.BoxGeometry(0.006, 0.23, 0.006),
    makeCanvasMat(16, 16, (ctx) => { ctx.fillStyle = '#c83228'; ctx.fillRect(0, 0, 16, 16); }).mat
  );
  secHand.position.y = 0.095;
  secPivot.add(secHand);
  grp.add(hourPivot, minPivot, secPivot);

  grp.userData.setTimeProgress = (u, t = 0) => {
    const snap = Math.min(1, Math.max(0, (u - 0.12) / 0.55));
    hourPivot.rotation.z = -(7 / 12) * Math.PI * 2;
    minPivot.rotation.z = (1 - snap) * 0.42;
    secPivot.rotation.z = -Math.floor(t) * (Math.PI / 30);
  };
  grp.userData.setTimeProgress(1, 0);
  return grp;
}

export function buildEP05Sets(guard) {
  const plasterWarm = makeSmoothMattePlasterMat(0xd9ccb8, 0.90);
  const woodDark = makeWoodSlatsPBR('#4f3320', '#67432a', [3, 2]);
  const woodLight = makeWoodSlatsPBR('#8c6340', '#a67a52', [4, 3]);
  const ceilingWood = makePlywoodListonCeilingMat(0x9b7e5e);
  const concreteMat = makeConcreteMat(0x8e8a82, 0.92);
  const asphaltMat = makeSubtleAsphaltMat();

  // =========================================================================
  // SET 1: COFFEE SHOP (Dynamic 4-Act Sky + Hero PBR Props + Full Jamb Door)
  // =========================================================================
  const coffeeShop = new THREE.Group();
  coffeeShop.name = 'set_coffee_shop';

  const shopFloor = new THREE.Mesh(new THREE.PlaneGeometry(11, 10), woodLight);
  shopFloor.rotation.x = -Math.PI / 2;
  shopFloor.name = 'shop_floor';
  coffeeShop.add(shopFloor);
  guard.registerWalkableSurface(shopFloor, 'shop_floor', { topY: 0.0, setId: 'coffee_shop' });

  // Enclosed walls + wood-batten ceiling + reverse wall
  const backLeft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.8, 0.2), plasterWarm);
  backLeft.position.set(-2.55, 1.9, -2.95);
  const wainscotLeft = new THREE.Mesh(new THREE.BoxGeometry(3.42, 1.05, 0.24), woodDark);
  wainscotLeft.position.set(-2.55, 0.52, -2.93);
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

  // Dynamic 4-Act Sky Rig (switches overcast / midnight indigo bokeh / golden sunrise / bright morning!)
  const skyRig = createDynamicSkyRig({ width: 18, height: 8, pos: [0.8, 2.9, -6.2] });
  const extRoad = new THREE.Mesh(new THREE.PlaneGeometry(16, 4.8), asphaltMat);
  extRoad.rotation.x = -Math.PI / 2;
  extRoad.position.set(0.8, -0.02, -4.6);
  const extSidewalk = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.4), concreteMat);
  extSidewalk.rotation.x = -Math.PI / 2;
  extSidewalk.position.set(0.8, 0.01, -3.55);
  const extShrub = buildShrub({ scale: 0.9 });
  extShrub.position.set(2.55, 0.0, -3.45);
  coffeeShop.add(skyRig, extRoad, extSidewalk, extShrub);

  // Full Floor-to-Header Storefront Glass Door (ZERO floating brown bar!)
  const storefrontDoor = buildHeroGlassStorefrontDoor();
  storefrontDoor.position.set(0.75, 0.0, -2.85);
  coffeeShop.add(storefrontDoor);

  // Menu chalkboard (unclipped, centered neatly beside wall clock)
  const menuBoard = makeCanvasMat(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#202722'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6b472b'; ctx.lineWidth = 18; ctx.strokeRect(9, 9, w - 18, h - 18);
    ctx.fillStyle = '#f5eedc'; ctx.font = 'bold 40px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('KAPE SA KANTO', w / 2, 78);
    ctx.font = '25px sans-serif'; ctx.fillStyle = '#e7c87e'; ctx.textAlign = 'left';
    ctx.fillText('ICED LATTE ........ ₱95', 56, 148);
    ctx.fillText('AMERICANO ......... ₱80', 56, 198);
    ctx.fillText('SPANISH LATTE ..... ₱110', 56, 248);
  });
  const menuMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.96), menuBoard.mat);
  menuMesh.position.set(-2.35, 2.15, -2.82);
  menuMesh.name = 'menu_chalkboard';
  coffeeShop.add(menuMesh);

  const wallClock = buildWallClock();
  wallClock.position.set(-1.18, 2.44, -2.80);
  coffeeShop.add(wallClock);

  // Corkboard with weathered "RENTA DUE" bill (dedicated insert shot, NEVER over barista face!)
  const rentaBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.98),
    makeCanvasMat(420, 440, (ctx, w, h) => {
      // Corkboard texture
      ctx.fillStyle = '#9c7148'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#4e331f'; ctx.lineWidth = 18; ctx.strokeRect(9, 9, w - 18, h - 18);
      // Creased aged paper bill
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-0.04);
      ctx.fillStyle = '#f4ebd4'; ctx.fillRect(-146, -168, 292, 336);
      ctx.strokeStyle = '#2b221d'; ctx.lineWidth = 5; ctx.strokeRect(-146, -168, 292, 336);
      ctx.fillStyle = '#2d2622'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('KONTRATA SA RENTA', 0, -112);
      ctx.fillStyle = '#635950'; ctx.font = '18px sans-serif';
      ctx.fillText('HULING PAALALA · OVERDUE', 0, -76);
      ctx.rotate(-0.14);
      ctx.strokeStyle = '#b91f18'; ctx.lineWidth = 9; ctx.strokeRect(-114, -40, 228, 82);
      ctx.fillStyle = '#b91f18'; ctx.font = 'bold 38px sans-serif';
      ctx.fillText('RENTA DUE', 0, 14);
      ctx.restore();
    }).mat
  );
  rentaBoard.position.set(-2.35, 1.48, -2.81);
  rentaBoard.name = 'renta_notice';
  coffeeShop.add(rentaBoard);

  // Waist-level barista wooden counter (0.78m height)
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.78, 0.68), woodDark);
  counter.position.set(0.0, 0.39, -0.52);
  counter.name = 'barista_counter';
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.06, 0.78), woodLight);
  counterTop.position.set(0.0, 0.79, -0.52);
  counterTop.name = 'barista_counter';
  coffeeShop.add(counter, counterTop);
  guard.registerSolid(counter, 'barista_counter', { setId: 'coffee_shop' });

  // Hero Multi-Part Espresso Machine (brushed steel, gauges, portafilters, draped microfiber towel!)
  const espressoMachine = buildHeroEspressoMachine();
  espressoMachine.position.set(1.24, 0.82, -0.56);
  coffeeShop.add(espressoMachine);

  // Foreground cafe table & chair
  const fgTable = buildTable({ width: 0.92, depth: 0.68, height: 0.74 });
  fgTable.position.set(-2.05, 0.0, 1.95);
  const fgChair = buildChair({ seatHeight: 0.44 });
  fgChair.position.set(-2.05, 0.0, 1.38);
  coffeeShop.add(fgTable, fgChair);

  // Hanging Edison practical bulbs
  const pendantL = buildPracticalBulb([-0.95, 3.68, -0.52], { cordLen: 0.42, color: 0xffc570 });
  const pendantR = buildPracticalBulb([0.95, 3.68, -0.52], { cordLen: 0.42, color: 0xffc570 });
  coffeeShop.add(pendantL, pendantR);

  // Golden morning window light shaft (strictly behind actors at z=-2.25!)
  const sunShaft = buildWindowLightShaft(2.2, 3.4, '#ffe09a', 0.18);
  sunShaft.position.set(1.85, 2.05, -2.25);
  sunShaft.rotation.z = 0.26;
  sunShaft.visible = false;
  coffeeShop.add(sunShaft);

  // Floating golden dust motes (behind actors)
  const moteMat = makeCanvasMat(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 28);
    g.addColorStop(0, 'rgba(255,236,185,0.85)');
    g.addColorStop(1, 'rgba(255,236,185,0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  }, { transparent: true, depthWrite: false }).mat;
  const ambientMotes = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.075), moteMat);
    sp.position.set(-2.2 + i * 0.34, 1.45 + (i % 5) * 0.35, -1.95 - (i % 3) * 0.25);
    sp.userData.baseY = sp.position.y;
    sp.userData.phase = i * 0.9;
    ambientMotes.add(sp);
  }
  coffeeShop.add(ambientMotes);

  // Hero Fairy Lights WITH visible dark string cord!
  const fairyLights = new THREE.Group();
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.5, 3.02, -2.55),
    new THREE.Vector3(0.0, 2.74, -2.55),
    new THREE.Vector3(2.5, 3.02, -2.55),
  ]);
  const cordMat = makeCanvasMat(16, 16, (ctx) => { ctx.fillStyle = '#241e1b'; ctx.fillRect(0, 0, 16, 16); }).mat;
  fairyLights.add(new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 24, 0.01, 6, false), cordMat));
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffe4a0, emissive: 0xffb84d, emissiveIntensity: 1.4 });
  for (let i = 0; i <= 8; i++) {
    const pt = cordCurve.getPoint(i / 8);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), bulbMat);
    b.position.copy(pt).add(new THREE.Vector3(0, -0.04, 0));
    fairyLights.add(b);
  }
  fairyLights.visible = false;
  coffeeShop.add(fairyLights);

  // Tear-off desk calendar (dedicated clean upper-left placement, never clipping heads!)
  const dayMats = {};
  for (const [day, num] of [['LUNES', '12'], ['MARTES', '13'], ['MIYERKULES', '14'], ['BIYERNES', '24']]) {
    dayMats[day] = makeCanvasMat(320, 280, (ctx, w, h) => {
      ctx.fillStyle = '#f8f2e4'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#c43628'; ctx.fillRect(0, 0, w, 64);
      ctx.strokeStyle = '#241715'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#fff9ee'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(day, w / 2, 46);
      ctx.fillStyle = '#241715'; ctx.font = 'bold 116px Georgia, serif';
      ctx.fillText(num, w / 2, 198);
    }).mat;
  }
  const dayCalendar = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.36), dayMats.LUNES);
  dayCalendar.position.set(-0.55, 1.15, -0.45);
  dayCalendar.visible = false;
  coffeeShop.add(dayCalendar);

  // Hero Props from hero_cafe_street_kit.js!
  const icedLatte = buildHeroIcedLatte();
  icedLatte.position.set(-0.10, 0.82, -0.35);
  coffeeShop.add(icedLatte);

  // Dedicated macro hero iced latte on counter for crystal-clear close-up inserts!
  const heroLatteInsert = buildHeroIcedLatte();
  heroLatteInsert.scale.setScalar(1.35);
  heroLatteInsert.position.set(0.0, 0.82, -0.45);
  heroLatteInsert.visible = false;
  coffeeShop.add(heroLatteInsert);

  const jeepney25d = buildHeroJeepney();
  jeepney25d.position.set(1.8, 0.0, -4.35);
  jeepney25d.visible = false;
  coffeeShop.add(jeepney25d);

  // Hero Laptop oriented TOWARD the barista (rotated PI so screen faces -Z toward barista at z=-1.25!)
  const laptop = buildHeroLaptop();
  laptop.position.set(0.0, 0.82, -0.52);
  laptop.rotation.y = Math.PI * 0.78;
  laptop.visible = false;
  coffeeShop.add(laptop);

  const beanPouch = buildHeroCoffeeBeanPouch();
  beanPouch.position.set(0.0, 0.82, -0.52);
  beanPouch.visible = false;
  coffeeShop.add(beanPouch);

  const baristaScale = buildHeroBaristaScale();
  baristaScale.position.set(0.0, 0.82, -0.52);
  baristaScale.visible = false;
  coffeeShop.add(baristaScale);

  const milkPitcher = buildHeroMilkPitcherAndThermometer();
  milkPitcher.position.set(0.0, 0.82, -0.52);
  milkPitcher.visible = false;
  coffeeShop.add(milkPitcher);

  const testCupsGroup = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const c = buildHeroIcedLatte();
    c.scale.setScalar(0.84);
    c.position.set(-0.98 + i * 0.39, 0.82, -0.38 + (i % 2) * 0.12);
    c.userData.setVariant(i % 2 === 0 ? 'burnt' : 'good');
    testCupsGroup.add(c);
  }
  testCupsGroup.visible = false;
  coffeeShop.add(testCupsGroup);

  const php500Bill = buildHeroPhp500Bill();
  php500Bill.position.set(0.0, 0.825, -0.50);
  php500Bill.visible = false;
  coffeeShop.add(php500Bill);

  // Coffee Shop Lighting Rig
  const shopKey = new THREE.DirectionalLight(0xdbe4ef, 1.25);
  shopKey.position.set(2.5, 4.2, 2.8);
  const shopFill = new THREE.HemisphereLight(0xb8c6d4, 0x4c4238, 0.88);
  const shopPendant = new THREE.PointLight(0xffb454, 1.5, 9.0);
  shopPendant.position.set(0.0, 2.75, -0.65);
  coffeeShop.add(shopKey, shopFill, shopPendant);

  // =========================================================================
  // SET 2: RIVAL CAFE FLASHBACK (S06a — Unclipped "ELITE ROASTERS" signage!)
  // =========================================================================
  const rivalCafe = new THREE.Group();
  rivalCafe.name = 'set_rival_cafe';
  const rivalFloor = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), asphaltMat);
  rivalFloor.rotation.x = -Math.PI / 2;
  rivalCafe.add(rivalFloor);
  guard.registerWalkableSurface(rivalFloor, 'rival_floor', { topY: 0.0, setId: 'rival_cafe' });

  const rivalWall = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 4.2, 0.2),
    makeCanvasPBR((ctx, w, h) => {
      ctx.fillStyle = '#362724'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,0.38)'; ctx.lineWidth = 3;
      for (let y = 0; y < h; y += 28) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        const off = (y / 28) % 2 === 0 ? 0 : 28;
        for (let x = off; x < w; x += 56) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 28); ctx.stroke();
        }
      }
    }, { size: 256, roughness: 0.90, repeat: [3, 2] })
  );
  rivalWall.position.set(0, 2.1, -1.6);
  const rivalSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 0.62),
    makeCanvasMat(640, 180, (ctx, w, h) => {
      ctx.fillStyle = '#14171d'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d8aa4c'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#f2d07a'; ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('ELITE ROASTERS', w / 2, 110);
    }).mat
  );
  rivalSign.position.set(0, 2.75, -1.46);
  rivalSign.name = 'rival_sign';
  const rivalKey = new THREE.DirectionalLight(0x9fb8df, 1.4);
  rivalKey.position.set(-2.0, 3.8, 3.0);
  const rivalHemi = new THREE.HemisphereLight(0x8ea6cc, 0x2c2420, 0.9);
  rivalCafe.add(rivalWall, rivalSign, rivalKey, rivalHemi);

  // =========================================================================
  // SET 3: SON'S BARISTA SHOP FLASHBACK (S14b serving friends / S14c CLOSED!)
  // =========================================================================
  const sonFlashback = new THREE.Group();
  sonFlashback.name = 'set_son_flashback';
  const sonFloor = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), woodDark);
  sonFloor.rotation.x = -Math.PI / 2;
  sonFlashback.add(sonFloor);
  guard.registerWalkableSurface(sonFloor, 'son_floor', { topY: 0.0, setId: 'son_flashback' });

  const sonBackWall = new THREE.Mesh(new THREE.BoxGeometry(8, 3.8, 0.2), plasterWarm);
  sonBackWall.position.set(0, 1.9, -2.6);
  const sonCounter = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.78, 0.62), woodLight);
  sonCounter.position.set(-0.3, 0.39, -0.32);
  sonCounter.name = 'son_counter';
  sonFlashback.add(sonBackWall, sonCounter);
  guard.registerSolid(sonCounter, 'son_counter', { setId: 'son_flashback' });

  // S14c Closed door sign + stacked chairs
  const closedSignPivot = new THREE.Group();
  closedSignPivot.position.set(0, 2.15, -1.2);
  const closedSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 0.56),
    makeCanvasMat(420, 220, (ctx, w, h) => {
      ctx.fillStyle = '#4e3422'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9c5a7'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#f2e6d0'; ctx.font = 'bold 68px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('CLOSED', w / 2, 134);
    }).mat
  );
  closedSign.position.y = -0.35;
  closedSignPivot.add(closedSign);
  closedSignPivot.visible = false;
  sonFlashback.add(closedSignPivot);

  const sonLight = new THREE.DirectionalLight(0xf5d49c, 1.25);
  sonLight.position.set(1.5, 3.8, 2.5);
  const sonHemi = new THREE.HemisphereLight(0xd9be96, 0x3b2d22, 0.85);
  sonFlashback.add(sonLight, sonHemi);

  // =========================================================================
  // SET 4: SUNLIT FILIPINO TAPSILOGAN STALL (S16a, S16b, S17a, S18b)
  // =========================================================================
  const tapsilogan = new THREE.Group();
  tapsilogan.name = 'set_tapsilogan';
  const tapsiFloor = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), concreteMat);
  tapsiFloor.rotation.x = -Math.PI / 2;
  tapsiFloor.name = 'tapsi_floor';
  tapsilogan.add(tapsiFloor);
  guard.registerWalkableSurface(tapsiFloor, 'tapsi_floor', { topY: 0.0, setId: 'tapsilogan' });

  const tapsiSky = createDynamicSkyRig({ width: 18, height: 8, pos: [0, 3.0, -5.0] });
  tapsiSky.userData.setMood('bright_morning_daylight');
  tapsilogan.add(tapsiSky);

  const tapsiStall = buildHeroTapsiloganStall();
  tapsiStall.position.set(0, 0, -1.0);
  tapsilogan.add(tapsiStall);

  // Foreground dining table + HERO TAPSILOG PLATE placed via placeOnTop (100% VISIBLE!)
  const diningTable = buildTable({ width: 1.18, depth: 0.78, height: 0.76 });
  diningTable.position.set(0.0, 0.0, 0.65);
  diningTable.name = 'monoblock_table';
  tapsilogan.add(diningTable);
  guard.registerSolid(diningTable, 'monoblock_table', { setId: 'tapsilogan' });

  const tapsilogSet = buildHeroTapsilogPlateAndUtensils();
  tapsilogSet.name = 'tapsilog_plate';
  tapsilogan.add(tapsilogSet);
  guard.placeOnTop(tapsilogSet, diningTable, { offsetX: 0.0, offsetZ: -0.02, margin: 0.008 });

  const tapsiSun = new THREE.DirectionalLight(0xfff4d8, 1.85);
  tapsiSun.position.set(2.8, 5.2, 3.6);
  const tapsiHemi = new THREE.HemisphereLight(0xd9ecff, 0x7d7262, 1.05);
  tapsilogan.add(tapsiSun, tapsiHemi);

  // =========================================================================
  // SET 5: 180-DEG REVERSE STREET VIEW (S17b & S18a — Thriving Coffee Shop Across the Street!)
  // =========================================================================
  const tapsiReverse = new THREE.Group();
  tapsiReverse.name = 'set_tapsi_reverse';
  const revFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), concreteMat);
  revFloor.rotation.x = -Math.PI / 2;
  tapsiReverse.add(revFloor);
  guard.registerWalkableSurface(revFloor, 'tapsi_rev_floor', { topY: 0.0, setId: 'tapsi_reverse' });

  const revSky = createDynamicSkyRig({ width: 18, height: 8, pos: [0, 3.0, -5.8] });
  revSky.userData.setMood('bright_morning_daylight');
  const revRoad = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), asphaltMat);
  revRoad.rotation.x = -Math.PI / 2;
  revRoad.position.set(0, 0.01, -2.8);
  tapsiReverse.add(revSky, revRoad);

  // Thriving "KAPE SA KANTO" Coffee Shop Facade visible across the sunny street!
  const acrossShop = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 3.2),
    makeCanvasMat(768, 480, (ctx, w, h) => {
      ctx.fillStyle = '#e5d8c0'; ctx.fillRect(0, 0, w, h);
      // Striped warm awning
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#5c3822' : '#f4e8d2';
        ctx.fillRect(i * (w / 12), 118, w / 12 + 1, 56);
      }
      // Shop sign
      ctx.fillStyle = '#242b26'; ctx.fillRect(150, 28, 468, 76);
      ctx.strokeStyle = '#d9b56c'; ctx.lineWidth = 6; ctx.strokeRect(150, 28, 468, 76);
      ctx.fillStyle = '#f5eedc'; ctx.font = 'bold 42px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('KAPE SA KANTO', w / 2, 80);
      // Warm sunlit glass storefront + silhouettes of busy morning queue!
      ctx.fillStyle = '#ffe5ad'; ctx.fillRect(70, 186, 628, 250);
      ctx.fillStyle = '#4a382c';
      for (const qx of [160, 250, 340, 440, 540]) {
        ctx.beginPath(); ctx.arc(qx, 308, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(qx - 24, 332, 48, 96);
      }
    }).mat
  );
  acrossShop.position.set(0, 1.6, -4.45);
  tapsiReverse.add(acrossShop);

  // Foreground dining table + visible tapsilog plate in front of Narrator!
  const revTable = buildTable({ width: 1.18, depth: 0.78, height: 0.76 });
  revTable.position.set(0.0, 0.0, 0.65);
  revTable.name = 'monoblock_table';
  tapsiReverse.add(revTable);
  guard.registerSolid(revTable, 'monoblock_table', { setId: 'tapsi_reverse' });

  const revPlate = buildHeroTapsilogPlateAndUtensils();
  revPlate.name = 'tapsilog_plate';
  tapsiReverse.add(revPlate);
  guard.placeOnTop(revPlate, revTable, { offsetX: 0.0, offsetZ: -0.02, margin: 0.008 });

  const revSun = new THREE.DirectionalLight(0xfff4d8, 1.85);
  revSun.position.set(-2.5, 5.0, 3.6);
  const revHemi = new THREE.HemisphereLight(0xd9ecff, 0x7d7262, 1.05);
  tapsiReverse.add(revSun, revHemi);

  function updateAmbient(t, rawU) {
    pendantL.rotation.z = Math.sin(t * 1.1) * 0.025;
    pendantR.rotation.z = Math.sin(t * 1.1 + 1.2) * 0.025;
    for (const m of ambientMotes.children) {
      m.position.y = m.userData.baseY + Math.sin(t * 0.9 + m.userData.phase) * 0.12;
    }
    if (milkPitcher.userData?.updateSteam) milkPitcher.userData.updateSteam(t);
    if (icedLatte.userData?.update) icedLatte.userData.update(t);
    if (heroLatteInsert.userData?.update) heroLatteInsert.userData.update(t);
    if (jeepney25d.userData?.updateExhaust) jeepney25d.userData.updateExhaust(t);
    if (tapsiStall.userData?.updateSmoke) tapsiStall.userData.updateSmoke(t);
    if (closedSignPivot.visible) closedSignPivot.rotation.z = Math.sin(t * 1.6) * 0.08;
  }

  return {
    sets: {
      coffee_shop: coffeeShop,
      rival_cafe: rivalCafe,
      son_flashback: sonFlashback,
      tapsilogan,
      tapsi_reverse: tapsiReverse,
    },
    props: {
      icedLatte,
      heroLatteInsert,
      wallClock,
      dayCalendar,
      dayMats,
      jeepney25d,
      laptop,
      beanPouch,
      baristaScale,
      milkPitcher,
      testCupsGroup,
      fairyLights,
      php500Bill,
      storefrontDoor,
      sunShaft,
      closedSignPivot,
      tapsilogSet,
      revPlate,
    },
    lightRig: {
      shopKey,
      shopFill,
      shopPendant,
      skyRig,
      getActiveEmitters: (ctx) => {
        if (ctx.sh.set === 'tapsilogan' || ctx.sh.set === 'tapsi_reverse') {
          return [{ name: 'tapsi_sun', type: 'point', pos: [2.8, 5.2, 3.6], color: 0xfff4d8, intensity: 4.5, range: 16, on: true }];
        }
        return [{ name: 'shop_pendant', type: 'point', pos: [0.0, 2.75, -0.65], color: 0xffb454, intensity: 3.2, range: 12, on: true }];
      },
    },
    updateForShot(ctx) {
      const { sh, rawU, u, t } = ctx;
      updateAmbient(t, rawU);
      const gradeEl = document.getElementById('grade');

      if (sh.set === 'coffee_shop') {
        // Dynamic 4-Act Sky + Lighting Switch!
        if (sh.lightingPreset === 'overcast_morning') {
          skyRig.userData.setMood('overcast_morning');
          shopKey.color.setHex(0xcfd9e6); shopKey.intensity = 1.15;
          shopFill.color.setHex(0xa8b8c8); shopFill.intensity = 0.85;
          shopPendant.intensity = 0.85;
          sunShaft.visible = false;
          if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(110,132,158,0.18), rgba(26,38,52,0.18))';
        } else if (sh.lightingPreset === 'midnight_amber_indigo') {
          skyRig.userData.setMood('midnight_amber_indigo');
          shopKey.color.setHex(0xffad4c); shopKey.intensity = 1.35;
          shopFill.color.setHex(0x3a4d82); shopFill.intensity = 0.55;
          shopPendant.intensity = 3.4;
          sunShaft.visible = false;
          if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(16,24,56,0.34), rgba(255,148,54,0.12))';
        } else if (sh.lightingPreset === 'morning_warm_shift') {
          skyRig.userData.setMood('bright_morning_daylight');
          shopKey.color.setHex(0xffe6bd); shopKey.intensity = 1.50;
          shopFill.color.setHex(0xd8ccb8); shopFill.intensity = 0.94;
          shopPendant.intensity = 1.8;
          sunShaft.visible = false;
          if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(255,208,132,0.10), rgba(40,30,22,0.10))';
        } else {
          skyRig.userData.setMood('golden_morning_boom');
          shopKey.color.setHex(0xffd98a); shopKey.intensity = 1.85;
          shopFill.color.setHex(0xf2dbb6); shopFill.intensity = 1.08;
          shopPendant.intensity = 2.5;
          sunShaft.visible = true;
          if (gradeEl) {
            const flare = sh.sunFlareWipe && rawU > 0.72 ? Math.min(0.68, (rawU - 0.72) * 2.4) : 0.0;
            gradeEl.style.background = flare > 0.01
              ? `linear-gradient(135deg, rgba(255,244,210,${flare.toFixed(2)}), rgba(255,212,130,${(flare * 0.7).toFixed(2)}))`
              : 'linear-gradient(180deg, rgba(255,202,108,0.16), rgba(55,34,18,0.10))';
          }
        }

        wallClock.userData.setTimeProgress(sh.clockSnap7 ? rawU : 1, t);
        dayCalendar.visible = !!sh.dayStamp;
        if (sh.dayStamp && dayMats[sh.dayStamp]) dayCalendar.material = dayMats[sh.dayStamp];

        if (sh.latteVariant) {
          icedLatte.userData.setVariant(sh.latteVariant);
          heroLatteInsert.userData.setVariant(sh.latteVariant);
        }
        heroLatteInsert.visible = !!sh.showHeroLatteInsert;

        jeepney25d.visible = !!sh.showJeepney;
        if (jeepney25d.visible) {
          jeepney25d.position.set(1.8 - u * 3.2, 0.0, -4.35);
          if (jeepney25d.userData?.setWheelSpin) jeepney25d.userData.setWheelSpin(u * 14);
        }

        laptop.visible = !!sh.showLaptop;
        if (laptop.userData?.screenLight) laptop.userData.screenLight.intensity = sh.showLaptop ? 2.4 : 0.0;
        beanPouch.visible = !!sh.showBeanPouch;
        baristaScale.visible = !!sh.showBaristaScale;
        if (baristaScale.visible && baristaScale.userData?.setWeight) {
          baristaScale.userData.setWeight(17.2 + Math.min(1, rawU * 1.4) * 0.8);
        }
        milkPitcher.visible = !!sh.showMilkPitcher;
        testCupsGroup.visible = !!sh.showTestCups;
        fairyLights.visible = !!sh.showFairyLights;
        php500Bill.visible = !!sh.showPhp500;

        const doorAmt = Array.isArray(sh.glassDoorOpen)
          ? sh.glassDoorOpen[0] + (sh.glassDoorOpen[1] - sh.glassDoorOpen[0]) * u
          : (sh.glassDoorOpen || 0);
        if (storefrontDoor.userData?.setOpen) storefrontDoor.userData.setOpen(doorAmt);
      } else if (sh.set === 'rival_cafe') {
        if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(40,52,78,0.28), rgba(14,18,28,0.26))';
      } else if (sh.set === 'son_flashback') {
        closedSignPivot.visible = !!sh.showClosedSign;
        if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(168,128,82,0.28), rgba(54,36,20,0.34))';
      } else if (sh.set === 'tapsilogan') {
        if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(255,244,208,0.10), rgba(20,30,45,0.06))';
        if (tapsilogSet.userData?.fork) {
          tapsilogSet.userData.fork.position.y = sh.showTapsilogFork ? 0.08 + Math.sin(u * Math.PI) * 0.12 : 0.02;
        }
      } else if (sh.set === 'tapsi_reverse') {
        if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(255,244,208,0.10), rgba(20,30,45,0.06))';
      }
    },
  };
}
