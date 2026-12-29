/**
 * Earl Studio (2.5D/3D Connected Diorama) — Connected 3-Lot E3 Matte-PBR Manila Street Block (`city3d_stage.js`)
 *
 * Aesthetic Lock: Upgraded "Ang Mantsa sa Kisame" Tactile Matte-PBR Diorama
 *   - Warm muted matte plaster walls (`makeSmoothMattePlasterMat`), walnut wainscoting, chair rail & crown molding
 *   - Authentic Filipino plywood & liston batten ceiling (`makePlywoodListonCeilingMat`)
 *   - Floor contact AO (`makeContactAOShadow`), practical Edison bulbs (`buildPracticalBulb`),
 *     warm light pools (`buildLightPoolDecal`), and volumetric window sunbeams (`buildWindowLightShaft`)
 *   - Rich matte-PBR hero assemblies (`hero_cafe_street_kit.js`, `props_25d_kit.js`, `pbr_textures.js`)
 *   - ZERO plastic Blender blocks, ZERO flat solid colors, ZERO snow dots, ZERO stickmen!
 *
 * Connected Real 3D Manila Street Block Geography (Meters):
 *   Lot 1 — CAFE_INT     (z = -5.5 to -0.5) : Kape sa Kanto interior + counter + hinged glass door at z = -0.5
 *   Lot 2 — STREET_EXT   (z = -0.5 to +9.5) : Sidewalks + curbs + Manila asphalt road + Meralco poles + Hero Jeepney
 *   Lot 3 — TAPSILOG_EXT (z = +9.5 to +14.5): Kuya's Tapsilogan stall + dining table + Hero Tapsilog Plate across the road!
 *   -> Turning camera 180 deg from Lot 3 naturally films Lot 2 road + Lot 1 Kape sa Kanto storefront!
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { makeWoodMat } from '../../../../../engine/web/core/pbr_textures.js';
import {
  makeCanvasPBR,
  makeConcreteMat,
  makeSubtleAsphaltMat,
  buildPracticalBulb,
  buildWindowLightShaft,
  buildLightPoolDecal,
} from './env_25d_helpers.js';
import {
  makeContactAOShadow,
  makePlywoodListonCeilingMat,
  makeSmoothMattePlasterMat,
} from './lighting_engine_25d.js';
import { buildTable, buildChair, buildSteamingMug } from './props_25d_kit.js';
import {
  buildHeroEspressoMachine,
  buildHeroJeepney,
  buildHeroTapsilogPlateAndUtensils,
  buildHeroTapsiloganStall,
} from './hero_cafe_street_kit.js';

function makeVintageTileFloorMat() {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#5c4d3e';
    ctx.fillRect(0, 0, w, h);
    const s = 128;
    for (let y = 0; y < h; y += s) {
      for (let x = 0; x < w; x += s) {
        const alt = ((x / s) + (y / s)) % 2 === 0;
        ctx.fillStyle = alt ? '#b9a68b' : '#96826a';
        ctx.fillRect(x + 4, y + 4, s - 8, s - 8);
        ctx.fillStyle = 'rgba(40,28,18,0.08)';
        ctx.fillRect(x + 6, y + 6, s - 12, 8);
      }
    }
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(32,22,14,0.07)' : 'rgba(255,248,235,0.05)';
      ctx.fillRect((i * 73) % w, (i * 109) % h, 4, 4);
    }
  }, { w: 512, h: 512, roughness: 0.86, bumpScale: 0.014, repeat: [4, 3] });
}

function makeChalkboardMat(title = 'KAPE SA KANTO') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#1f2521';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      ctx.fillStyle = 'rgba(255,250,240,0.03)';
      ctx.fillRect((i * 89) % w, (i * 61) % h, 6, 3);
    }
    ctx.strokeStyle = '#6e492b';
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, w - 22, h - 22);
    ctx.strokeStyle = 'rgba(233,196,106,0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.fillStyle = '#f5ecd9';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w * 0.5, 96);
    ctx.fillStyle = 'rgba(245,236,217,0.88)';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'left';
    const items = [
      ['ICED LATTE', 'P95'],
      ['AMERICANO', 'P80'],
      ['SPANISH LATTE', 'P110'],
      ['CARAMEL MACCHIATO', 'P115'],
    ];
    items.forEach(([name, price], i) => {
      const y = 165 + i * 54;
      ctx.fillStyle = '#efe5d0';
      ctx.fillText(name, 54, y);
      ctx.fillStyle = '#e9c46a';
      ctx.textAlign = 'right';
      ctx.fillText(price, w - 54, y);
      ctx.textAlign = 'left';
    });
  }, { w: 512, h: 420, roughness: 0.92, clamp: true });
}

function makeWallClockMat() {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#f6efe0';
    ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = w * 0.44;
    ctx.strokeStyle = '#3b2415';
    ctx.lineWidth = 22;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#241a14';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx + Math.sin(a) * (r * 0.80), cy - Math.cos(a) * (r * 0.80));
      ctx.rotate(a);
      ctx.fillRect(-5, -14, 10, 28);
      ctx.restore();
    }
    // Exact 7:00 hour hand (210 deg clockwise from 12: sin=-0.5, -cos=+0.866) + 12:00 minute hand!
    ctx.strokeStyle = '#1e1612';
    ctx.lineCap = 'round';
    ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - r * 0.25, cy + r * 0.43); ctx.stroke();
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - r * 0.66); ctx.stroke();
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();
  }, { w: 512, h: 512, roughness: 0.72, clamp: true });
}

function makeFasciaSignMat(text = 'KAPE SA KANTO') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#2a1c13';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e5be67';
    ctx.lineWidth = 12;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#faf0d7';
    ctx.font = 'bold 74px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, w * 0.5, h * 0.64);
  }, { w: 1024, h: 200, roughness: 0.80, clamp: true });
}

function makeOpenSignMat() {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#2c2017';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e9c46a';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#faf0d7';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OPEN', w * 0.5, h * 0.66);
  }, { w: 256, h: 128, roughness: 0.82, clamp: true });
}

function buildLeafyPottedPlant(x, z, scale = 1.0) {
  const grp = new THREE.Group();
  grp.name = 'potted_plant';
  const potMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#a85d3d';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#824328';
    ctx.fillRect(0, 0, w, 28);
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = 'rgba(40,18,8,0.10)';
      ctx.fillRect((i * 53) % w, (i * 37) % h, 5, 4);
    }
  }, { w: 128, h: 128, roughness: 0.90 });
  const soilMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#3d2a1c';
    ctx.fillRect(0, 0, w, h);
  }, { w: 64, h: 64, roughness: 0.96 });
  const leafMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#3c6b43';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#294c2e';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h); ctx.stroke();
  }, { w: 128, h: 256, roughness: 0.86, side: THREE.DoubleSide });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.40, 14), potMat);
  pot.position.y = 0.20; pot.castShadow = true; pot.receiveShadow = true;
  grp.add(pot);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 12), soilMat);
  soil.position.y = 0.39;
  grp.add(soil);

  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.54), leafMat);
    leaf.position.set(Math.cos(a) * 0.14, 0.62 + (i % 3) * 0.08, Math.sin(a) * 0.14);
    leaf.rotation.y = -a + Math.PI * 0.5;
    leaf.rotation.x = 0.38 + (i % 2) * 0.18;
    leaf.castShadow = true;
    grp.add(leaf);
  }
  grp.add(makeContactAOShadow(0.36, 0.36, 0.62));
  grp.scale.setScalar(scale);
  grp.position.set(x, 0, z);
  return grp;
}

function buildMatteCafeCounter() {
  const grp = new THREE.Group();
  grp.name = 'cafe_counter';

  const darkWalnut = makeWoodMat(0x4b3120, { roughness: 0.80 });
  const warmOak = makeWoodMat(0x825736, { roughness: 0.74 });
  const brassMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#c8a24e';
    ctx.fillRect(0, 0, w, h);
  }, { w: 64, h: 64, roughness: 0.38, metalness: 0.68 });

  // Solid walnut base with vertical architectural slats
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.88, 0.76), darkWalnut);
  base.position.set(0, 0.44, 0); base.castShadow = true; base.receiveShadow = true;
  grp.add(base);

  for (let x = -1.46; x <= 1.48; x += 0.16) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.82, 0.03), makeWoodMat(0x3a2416, { roughness: 0.84 }));
    slat.position.set(x, 0.44, 0.39);
    grp.add(slat);
  }

  // Beveled oak butcher-block top (y = 0.925 top surface)
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.36, 0.085, 0.88), warmOak);
  top.position.set(0, 0.885, 0); top.castShadow = true; top.receiveShadow = true;
  grp.add(top);

  // Brass footrail
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 3.10, 10), brassMat);
  rail.rotation.z = Math.PI / 2; rail.position.set(0, 0.18, 0.46);
  grp.add(rail);

  // Hero Espresso Machine on right counter wing (from hero_cafe_street_kit.js)
  const espresso = buildHeroEspressoMachine();
  espresso.position.set(0.95, 0.925, -0.02);
  espresso.scale.setScalar(0.92);
  grp.add(espresso);

  // Warm ceramic steaming mug beside espresso machine
  const mug = buildSteamingMug({ hex: 0xf4ece0 });
  mug.position.set(0.42, 0.925, 0.12);
  grp.add(mug);

  // Soft floor contact AO
  grp.add(makeContactAOShadow(2.15, 0.72, 0.68));
  grp.userData.surfaceY = 0.925;
  return grp;
}

function buildHingedGlassDoorE3() {
  const pivot = new THREE.Group();
  pivot.name = 'hinged_glass_door_pivot';

  const frameWood = makeWoodMat(0x3c2517, { roughness: 0.80 });
  const brassMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#d4ad52'; ctx.fillRect(0, 0, w, h);
  }, { w: 64, h: 64, roughness: 0.34, metalness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xd6e6f2, transparent: true, opacity: 0.22, roughness: 0.14, metalness: 0.08, side: THREE.DoubleSide,
  });

  const doorGrp = new THREE.Group();
  doorGrp.name = 'hinged_glass_door';
  // Left stile, right stile, top rail, bottom kickplate, mid rail
  const stL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.32, 0.08), frameWood); stL.position.set(0.045, 1.16, 0);
  const stR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.32, 0.08), frameWood); stR.position.set(0.995, 1.16, 0);
  const topR = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.11, 0.08), frameWood); topR.position.set(0.52, 2.265, 0);
  const botR = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.36, 0.08), frameWood); botR.position.set(0.52, 0.18, 0);
  const midR = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.07, 0.07), frameWood); midR.position.set(0.52, 1.02, 0);
  midR.name = 'rail_mid';
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.84), glassMat); pane.position.set(0.52, 1.28, 0);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 10), brassMat);
  handle.position.set(0.88, 1.12, 0.07);
  const openSign = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.18), makeOpenSignMat());
  openSign.position.set(0.52, 1.56, 0.05);
  openSign.material.side = THREE.DoubleSide;

  doorGrp.add(stL, stR, topR, botR, midR, pane, handle, openSign);
  pivot.add(doorGrp);
  return { pivot, doorGrp };
}

/**
 * Build the Connected 3-Lot E3 Matte-PBR Manila Street Block (Zero Blender Plastic Look!).
 */
export async function buildConnectedManilaBlock3D(scene, guard = null) {
  const block = new THREE.Group();
  block.name = 'manila_3lot_block';

  // Shared E3 Ang Mantsa tactile materials (exact hex args — NEVER pass object as hex!)
  const plasterMat = makeSmoothMattePlasterMat(0x9c8b73, 3, 2, { emissiveLift: 0.05, agedSpeckles: true });
  const trimWood = makeWoodMat(0x3a2415, { roughness: 0.82 });
  const wainscotWood = makeWoodMat(0x4d3321, { roughness: 0.80 });
  const ceilingMat = makePlywoodListonCeilingMat('#c0aa8b', '#3b2516');
  const floorTileMat = makeVintageTileFloorMat();
  const sidewalkMat = makeConcreteMat(0xb6b0a4, { roughness: 0.88, repeat: [5, 2] });
  const curbMat = makeConcreteMat(0x9a9488, { roughness: 0.90 });
  const asphaltMat = makeSubtleAsphaltMat();
  const facadeLeftMat = makeSmoothMattePlasterMat(0x8f7c66, 2, 2, { emissiveLift: 0.04, agedSpeckles: true });
  const facadeRightMat = makeSmoothMattePlasterMat(0x7c868a, 2, 2, { emissiveLift: 0.04, agedSpeckles: true });

  // =========================================================================
  // LOT 1: CAFE_INT (z = -5.5 to -0.5, width 8m, height 3.55m)
  // =========================================================================
  const cafeFloor = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 5.2), floorTileMat);
  cafeFloor.rotation.x = -Math.PI / 2;
  cafeFloor.position.set(0, 0.002, -3.0);
  cafeFloor.receiveShadow = true;
  cafeFloor.name = 'cafe_floor';
  block.add(cafeFloor);

  const cafeCeiling = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 5.2), ceilingMat);
  cafeCeiling.rotation.x = Math.PI / 2;
  cafeCeiling.position.set(0, 3.55, -3.0);
  block.add(cafeCeiling);

  // Back Wall + Wainscoting + Chair Rail + Crown Molding (Ang Mantsa Signature!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.55, 0.2), plasterMat);
  backWall.position.set(0, 1.775, -5.6); backWall.receiveShadow = true; backWall.name = 'cafe_back_wall';
  const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(8.05, 1.06, 0.06), wainscotWood);
  backWainscot.position.set(0, 0.53, -5.48); backWainscot.receiveShadow = true;
  const backChairRail = new THREE.Mesh(new THREE.BoxGeometry(8.08, 0.08, 0.09), trimWood);
  backChairRail.position.set(0, 1.08, -5.47);
  const backCrown = new THREE.Mesh(new THREE.BoxGeometry(8.08, 0.14, 0.12), trimWood);
  backCrown.position.set(0, 3.48, -5.46);
  block.add(backWall, backWainscot, backChairRail, backCrown);

  // Left & Right Walls + Wainscoting + Trim
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.55, 5.2), plasterMat);
  leftWall.position.set(-4.05, 1.775, -3.0); leftWall.receiveShadow = true; leftWall.name = 'cafe_left_wall';
  const leftWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.06, 5.1), wainscotWood);
  leftWainscot.position.set(-3.93, 0.53, -3.0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.55, 5.2), plasterMat);
  rightWall.position.set(4.05, 1.775, -3.0); rightWall.receiveShadow = true; rightWall.name = 'cafe_right_wall';
  const rightWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.06, 5.1), wainscotWood);
  rightWainscot.position.set(3.93, 0.53, -3.0);
  block.add(leftWall, leftWainscot, rightWall, rightWainscot);

  // Chalkboard Menu, Vintage Wall Clock & Floating Barista Wall Shelf (Ang Mantsa lived-in depth!)
  const chalk = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.38), makeChalkboardMat('KAPE SA KANTO'));
  chalk.position.set(-0.95, 2.15, -5.45); chalk.name = 'chalkboard_menu';
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.36, 28), makeWallClockMat());
  clock.position.set(-2.55, 2.42, -5.45); clock.name = 'wall_clock';
  block.add(chalk, clock);

  // Floating walnut barista shelf on right back wall with bean jars & ceramic cups
  const wallShelf = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.07, 0.28), wainscotWood);
  wallShelf.position.set(1.45, 2.12, -5.36); wallShelf.castShadow = true; wallShelf.receiveShadow = true;
  const wallShelf2 = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.07, 0.28), wainscotWood);
  wallShelf2.position.set(1.45, 2.66, -5.36); wallShelf2.castShadow = true; wallShelf2.receiveShadow = true;
  block.add(wallShelf, wallShelf2);
  const jarMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f0e4cc'; ctx.fillRect(10, h * 0.32, w - 20, h * 0.36);
    ctx.fillStyle = '#2d1c10'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ROAST', w * 0.5, h * 0.56);
  }, { w: 128, h: 128, roughness: 0.55 });
  const lidMat = makeWoodMat(0x8c623d, { roughness: 0.72 });
  for (let i = 0; i < 4; i++) {
    const jx = 0.78 + i * 0.44;
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 12), jarMat);
    jar.position.set(jx, 2.275, -5.36);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 12), lidMat);
    lid.position.set(jx, 2.41, -5.36);
    block.add(jar, lid);
  }
  for (let i = 0; i < 4; i++) {
    const cx = 0.80 + i * 0.42;
    const cup = buildSteamingMug({ hex: i % 2 === 0 ? 0xf2e7d5 : 0x5c7d78 });
    cup.position.set(cx, 2.695, -5.36);
    block.add(cup);
  }

  // Practical Edison Pendant Bulbs + Warm Floor/Counter Light Pools
  const pend1 = buildPracticalBulb({ cordLen: 0.72, bulbHex: 0xffdf9e, lightIntensity: 0.0 });
  pend1.position.set(-0.75, 3.55, -3.05);
  const pend2 = buildPracticalBulb({ cordLen: 0.72, bulbHex: 0xffdf9e, lightIntensity: 0.0 });
  pend2.position.set(0.85, 3.55, -3.05);
  const counterPool = buildLightPoolDecal(2.6, '#ffcf86', 0.22);
  counterPool.position.set(0, 0.014, -2.05);
  block.add(pend1, pend2, counterPool);

  // Volumetric Golden Window Sunbeam Shafts (Toggled in Act 3!)
  const sunShaft1 = buildWindowLightShaft(2.2, 4.4, '#ffd98a', 0.22);
  sunShaft1.position.set(-1.35, 1.75, -1.65); sunShaft1.rotation.y = 0.22; sunShaft1.visible = false;
  const sunShaft2 = buildWindowLightShaft(1.8, 4.0, '#ffd98a', 0.18);
  sunShaft2.position.set(0.45, 1.75, -1.65); sunShaft2.rotation.y = 0.22; sunShaft2.visible = false;
  block.add(sunShaft1, sunShaft2);

  // Hero E3 Matte Cafe Counter + Espresso Machine
  const cafeCounter = buildMatteCafeCounter();
  cafeCounter.position.set(0.0, 0.0, -3.15);
  block.add(cafeCounter);

  // Foreground Wooden Cafe Table + Chairs + Leafy Potted Plants (Ang Mantsa lived-in craft!)
  const fgTable = buildTable({ w: 0.92, h: 0.76, d: 0.84, woodHex: 0x5c3c24, runner: true, apron: true });
  fgTable.position.set(-2.55, 0, -1.65); fgTable.name = 'cafe_fg_table';
  fgTable.add(makeContactAOShadow(0.65, 0.62, 0.58));
  const fgChairL = buildChair({ woodHex: 0x4c301c });
  fgChairL.position.set(-3.18, 0, -1.65); fgChairL.rotation.y = Math.PI * 0.5;
  const fgChairR = buildChair({ woodHex: 0x4c301c });
  fgChairR.position.set(-1.92, 0, -1.65); fgChairR.rotation.y = -Math.PI * 0.5;
  block.add(fgTable, fgChairL, fgChairR);
  block.add(buildLeafyPottedPlant(-3.42, -4.85, 1.12));
  block.add(buildLeafyPottedPlant(3.32, -4.85, 1.05));

  // Storefront Wall (z = -0.5) + Glass Window + Real Hinged Glass Door (x = 1.15..2.19)
  const kneeWall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.78, 0.18), wainscotWood);
  kneeWall.position.set(-1.45, 0.39, -0.5); kneeWall.name = 'storefront_knee_wall';
  const headerWall = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.23, 0.22), trimWood);
  headerWall.position.set(0, 2.935, -0.5);
  const rightPier = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.32, 0.20), wainscotWood);
  rightPier.position.set(3.14, 1.16, -0.5); rightPier.name = 'storefront_right_pier';
  const mullionL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.56, 0.18), trimWood); mullionL.position.set(-3.95, 1.55, -0.5);
  const mullionM = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.56, 0.18), trimWood); mullionM.position.set(-1.40, 1.55, -0.5);
  const mullionR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.56, 0.18), trimWood); mullionR.position.set(1.12, 1.55, -0.5);
  const winGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(5.0, 1.54),
    new THREE.MeshStandardMaterial({ color: 0xd6e6f2, transparent: true, opacity: 0.18, roughness: 0.14, side: THREE.DoubleSide })
  );
  winGlass.position.set(-1.42, 1.55, -0.5);
  block.add(kneeWall, headerWall, rightPier, mullionL, mullionM, mullionR, winGlass);

  // Exterior KAPE SA KANTO Fascia Signboard (visible in 180-deg reverse shots!)
  const extFascia = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.86, 0.12), makeFasciaSignMat('KAPE SA KANTO'));
  extFascia.position.set(-0.55, 3.05, -0.34); extFascia.name = 'kape_fascia_sign';
  block.add(extFascia);

  // Real Hinged Glass Door on Left Jamb Pivot (x = 1.15, z = -0.5)
  const { pivot: doorPivot, doorGrp } = buildHingedGlassDoorE3();
  doorPivot.position.set(1.15, 0, -0.5);
  block.add(doorPivot);

  // =========================================================================
  // LOT 2: STREET_EXT (z = -0.5 to +9.5) — Manila Asphalt, Curbs, Meralco Poles, Hero Jeepney
  // =========================================================================
  const cafeSidewalk = new THREE.Mesh(new THREE.BoxGeometry(24, 0.15, 2.6), sidewalkMat);
  cafeSidewalk.position.set(0, -0.075, 0.80); cafeSidewalk.receiveShadow = true; cafeSidewalk.name = 'cafe_sidewalk';
  const cafeCurb = new THREE.Mesh(new THREE.BoxGeometry(24, 0.16, 0.16), curbMat);
  cafeCurb.position.set(0, -0.072, 2.12);
  const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 5.4), asphaltMat);
  roadMesh.rotation.x = -Math.PI / 2; roadMesh.position.set(0, -0.14, 4.80); roadMesh.receiveShadow = true; roadMesh.name = 'manila_road';
  const tapsiSidewalk = new THREE.Mesh(new THREE.BoxGeometry(24, 0.15, 7.2), sidewalkMat);
  tapsiSidewalk.position.set(0, -0.075, 11.10); tapsiSidewalk.receiveShadow = true; tapsiSidewalk.name = 'tapsi_sidewalk';
  const tapsiCurb = new THREE.Mesh(new THREE.BoxGeometry(24, 0.16, 0.16), curbMat);
  tapsiCurb.position.set(0, -0.072, 7.52);
  block.add(cafeSidewalk, cafeCurb, roadMesh, tapsiSidewalk, tapsiCurb);

  // Zebra pedestrian crossing stripes
  const stripeMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#e5e0d4'; ctx.fillRect(0, 0, w, h);
  }, { w: 64, h: 64, roughness: 0.90 });
  for (let z = 2.65; z <= 6.95; z += 0.72) {
    const st = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.34), stripeMat);
    st.rotation.x = -Math.PI / 2; st.position.set(1.65, -0.132, z);
    block.add(st);
  }

  // Neighboring Manila Storefront Volumes (closes horizon left/right)
  const nbLeft = new THREE.Mesh(new THREE.BoxGeometry(5.5, 5.4, 4.6), facadeLeftMat);
  nbLeft.position.set(-6.8, 2.7, -2.8);
  const nbRight = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.8, 4.6), facadeRightMat);
  nbRight.position.set(6.8, 2.4, -2.8);
  block.add(nbLeft, nbRight);

  // Meralco Concrete Utility Poles + Catenary Wires
  const poleMat = makeConcreteMat(0x7c7870, { roughness: 0.92 });
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x1b1a18 });
  const poles = [];
  for (const px of [-4.4, 4.9]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 5.6, 10), poleMat);
    pole.position.set(px, 2.8, 1.85); pole.castShadow = true; pole.name = `meralco_pole_${px > 0 ? 'R' : 'L'}`;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.11, 0.11), poleMat);
    arm.position.set(px, 5.05, 1.85);
    block.add(pole, arm);
    poles.push(pole);
  }
  for (let w = 0; w < 3; w++) {
    const yOff = 4.78 + w * 0.15;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.4, yOff, 1.85),
      new THREE.Vector3(0.25, yOff - 0.56 - w * 0.08, 1.85),
      new THREE.Vector3(4.9, yOff, 1.85),
    ]);
    block.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.015, 5, false), wireMat));
  }

  // Hero E3 Matte-PBR Filipino Jeepney (from hero_cafe_street_kit.js)
  const jeepney = buildHeroJeepney();
  jeepney.name = 'ph_jeepney';
  jeepney.position.set(0.35, -0.14, 4.45);
  jeepney.scale.setScalar(0.95);
  jeepney.visible = false;
  block.add(jeepney);

  // =========================================================================
  // LOT 3: TAPSILOG_EXT (z = +9.5 to +14.5, facing -Z back at Kape sa Kanto!)
  // =========================================================================
  const tapsiStall = buildHeroTapsiloganStall();
  tapsiStall.name = 'ph_tapsilogan_stall';
  tapsiStall.position.set(0.0, 0.0, 11.85);
  tapsiStall.rotation.y = Math.PI;
  block.add(tapsiStall);

  // Tapsilogan Dining Table + Stools + Hero Tapsilog Plate & Utensils
  const tapsiTable = buildTable({ w: 1.32, h: 0.76, d: 0.84, woodHex: 0x6e4a2e, runner: false, apron: true });
  tapsiTable.position.set(0.0, 0.0, 9.55); tapsiTable.name = 'tapsi_dining_table';
  tapsiTable.add(makeContactAOShadow(0.85, 0.60, 0.56));
  block.add(tapsiTable);

  const tapsiPlate = buildHeroTapsilogPlateAndUtensils();
  tapsiPlate.name = 'ph_tapsilog_plate';
  tapsiPlate.position.set(0.0, 0.805, 9.55);
  tapsiPlate.scale.setScalar(1.75);
  block.add(tapsiPlate);

  // =========================================================================
  // REAL 360° PAINTED 4-ACT SKY DOME + DRIFTING CLOUDS (ZERO PLAIN SOLID SKY!)
  // =========================================================================
  function makePaintedSkyDomeMat(stops, { stars = false, sunGlow = null, cloudTint = 'rgba(255,255,255,0.22)' } = {}) {
    const tex = makeCanvasPBR((ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      for (const [pos, col] of stops) g.addColorStop(pos, col);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Soft painterly atmospheric cloud strata across upper sky
      for (let i = 0; i < 48; i++) {
        const cx = ((i * 197 + 41) % w);
        const cy = h * (0.14 + ((i * 73) % 34) / 100);
        const rx = 55 + (i % 6) * 28;
        const ry = 14 + (i % 4) * 8;
        ctx.fillStyle = cloudTint;
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (sunGlow) {
        const sg = ctx.createRadialGradient(w * sunGlow[0], h * sunGlow[1], 10, w * sunGlow[0], h * sunGlow[1], w * 0.26);
        sg.addColorStop(0, sunGlow[2]);
        sg.addColorStop(1, 'rgba(255,220,160,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, w, h);
      }
      if (stars) {
        for (let i = 0; i < 160; i++) {
          const sx = (i * 137 + 29) % w;
          const sy = (i * 83 + 17) % Math.floor(h * 0.48);
          ctx.fillStyle = i % 3 === 0 ? 'rgba(255,248,225,0.92)' : 'rgba(205,225,255,0.75)';
          ctx.beginPath(); ctx.arc(sx, sy, 1.1 + (i % 3) * 0.7, 0, Math.PI * 2); ctx.fill();
        }
      }
    }, { w: 1024, h: 512, roughness: 1.0, clamp: true });
    return new THREE.MeshBasicMaterial({ map: tex.map, side: THREE.BackSide, fog: false, depthWrite: false });
  }

  const skyMats = {
    ACT1_OVERCAST_EMPTY: makePaintedSkyDomeMat(
      [[0, '#5a6f87'], [0.36, '#899eb3'], [0.56, '#c4ccd4'], [1, '#8c8880']],
      { cloudTint: 'rgba(235,240,245,0.26)' }
    ),
    ACT2_MIDNIGHT_AMBER_INDIGO: makePaintedSkyDomeMat(
      [[0, '#070c1a'], [0.38, '#14203b'], [0.55, '#2b314a'], [1, '#12151f']],
      { stars: true, sunGlow: [0.5, 0.54, 'rgba(255,175,90,0.22)'], cloudTint: 'rgba(42,56,92,0.18)' }
    ),
    ACT3_GOLDEN_SUNBEAM: makePaintedSkyDomeMat(
      [[0, '#4e78a8'], [0.32, '#c89b6e'], [0.52, '#f5c784'], [1, '#a8825a']],
      { sunGlow: [0.62, 0.44, 'rgba(255,235,170,0.68)'], cloudTint: 'rgba(255,232,190,0.34)' }
    ),
    ACT4_BRIGHT_MORNING: makePaintedSkyDomeMat(
      [[0, '#3e84c4'], [0.34, '#7bb8e6'], [0.54, '#d8ecf8'], [1, '#b5b8b6']],
      { sunGlow: [0.28, 0.36, 'rgba(255,250,220,0.55)'], cloudTint: 'rgba(255,255,255,0.38)' }
    ),
  };

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(46, 28, 18), skyMats.ACT1_OVERCAST_EMPTY);
  skyDome.name = 'e3_painted_sky_dome';
  skyDome.position.set(0, 2.0, 4.0);
  block.add(skyDome);

  // Soft 3D painterly drifting clouds (deterministic pure function of t!)
  const cloudTex = makeCanvasPBR((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const puffs = [[0.28, 0.58, 56, 32], [0.46, 0.44, 72, 42], [0.66, 0.54, 62, 34], [0.50, 0.64, 90, 28]];
    for (const [px, py, rx, ry] of puffs) {
      const g = ctx.createRadialGradient(w * px, h * py - 6, 6, w * px, h * py, rx);
      g.addColorStop(0, 'rgba(255,252,246,0.92)');
      g.addColorStop(0.7, 'rgba(240,244,248,0.62)');
      g.addColorStop(1, 'rgba(240,244,248,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w * px, h * py, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    }
  }, { w: 256, h: 128, roughness: 1.0, clamp: true });
  const cloudMat = new THREE.MeshBasicMaterial({ map: cloudTex.map, transparent: true, opacity: 0.85, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const cloudSpecs = [
    { x0: -14, y: 10.5, z: -16, s: 7.5, spd: 0.14 },
    { x0: -2,  y: 12.2, z: -18, s: 9.2, spd: 0.10 },
    { x0: 11,  y: 9.8,  z: -15, s: 6.8, spd: 0.16 },
    { x0: -10, y: 11.4, z: 24,  s: 8.4, spd: 0.12 },
    { x0: 4,   y: 10.2, z: 22,  s: 7.8, spd: 0.15 },
    { x0: 14,  y: 12.6, z: 26,  s: 9.0, spd: 0.11 },
  ];
  const cloudMeshes = cloudSpecs.map((cs, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(cs.s, cs.s * 0.48), cloudMat);
    m.position.set(cs.x0, cs.y, cs.z);
    m.name = `sky_cloud_${i}`;
    block.add(m);
    return { mesh: m, ...cs };
  });

  if (scene) scene.add(block);

  // Register Full Physical Contract onto spatialGuard (if provided)
  function registerContract(g) {
    if (!g) return;
    if (g.registerSolid) {
      g.registerSolid(backWall, 'Cafe Back Wall', { set: 'MANILA_BLOCK' });
      g.registerSolid(leftWall, 'Cafe Left Wall', { set: 'MANILA_BLOCK' });
      g.registerSolid(rightWall, 'Cafe Right Wall', { set: 'MANILA_BLOCK' });
      g.registerSolid(kneeWall, 'Cafe Storefront Glass', { set: 'MANILA_BLOCK' });
      g.registerSolid(rightPier, 'Cafe Right Pier', { set: 'MANILA_BLOCK' });
      g.registerSolid(cafeCounter, 'cafe_counter', { set: 'MANILA_BLOCK' });
      g.registerSolid(fgTable, 'Cafe Foreground Table', { set: 'MANILA_BLOCK' });
      g.registerSolid(tapsiStall, 'ph_tapsilogan_stall', { set: 'MANILA_BLOCK' });
      g.registerSolid(tapsiTable, 'tapsi_dining_table', { set: 'MANILA_BLOCK' });
      g.registerSolid(jeepney, 'ph_jeepney', { set: 'MANILA_BLOCK' });
      for (const p of poles) g.registerSolid(p, p.name, { set: 'MANILA_BLOCK' });
    }
    if (g.registerDoor) {
      g.registerDoor(doorPivot, 'Glass Entrance Door', {
        set: 'MANILA_BLOCK',
        dynamicId: 'DOOR',
        blocksWalkWhenDegBelow: 45,
        box: { cx: 1.67, cy: 1.16, cz: -0.5, sx: 1.04, sy: 2.32, sz: 0.28 },
      });
    }
    if (g.registerSocket) {
      g.registerSocket('serve_zone', [-0.20, 0.93, -3.05], { set: 'MANILA_BLOCK' });
      g.registerSocket('espresso_slot', [0.95, 0.93, -3.17], { set: 'MANILA_BLOCK' });
      g.registerSocket('portal_threshold', [1.67, 0.05, -0.50], { set: 'MANILA_BLOCK' });
      g.registerSocket('plate_slot', [0.0, 0.78, 9.55], { set: 'MANILA_BLOCK' });
    }
    if (g.registerAxis) {
      g.registerAxis('door_hinge_y', [1.15, 1.16, -0.50], [0, 1, 0], 0.95, { set: 'MANILA_BLOCK' });
      g.registerAxis('jeepney_wheel_z', [0.35, 0.32, 4.55], [0, 0, 1], 0.70, { set: 'MANILA_BLOCK' });
    }
  }
  registerContract(guard);

  let currentDoorDeg = 0;
  function setDoorOpenDeg(deg) {
    currentDoorDeg = Number(deg) || 0;
    doorPivot.rotation.y = THREE.MathUtils.degToRad(currentDoorDeg);
  }

  // Deterministic 4-Act E3 Cinematic Mood Presets (Zero lerp drift!)
  const ACT_MOODS = {
    ACT1_OVERCAST_EMPTY:        { sky: 0x8fa4b8, fogNear: 18, fogFar: 48, hemiSky: 0xc8daec, hemiGnd: 0x5c4a3a, hemiI: 0.92, keyCol: 0xedf2fa, keyI: 1.25, lampI: 1.35, sunShafts: false },
    ACT2_MIDNIGHT_AMBER_INDIGO: { sky: 0x10182b, fogNear: 14, fogFar: 42, hemiSky: 0x3b4d78, hemiGnd: 0x1e1812, hemiI: 0.48, keyCol: 0x6b84b8, keyI: 0.42, lampI: 2.85, sunShafts: false },
    ACT3_GOLDEN_SUNBEAM:        { sky: 0xe6ad6e, fogNear: 18, fogFar: 52, hemiSky: 0xffe4b8, hemiGnd: 0x6e4d32, hemiI: 1.05, keyCol: 0xffd28a, keyI: 1.75, lampI: 1.45, sunShafts: true },
    ACT4_BRIGHT_MORNING:        { sky: 0x92c4e6, fogNear: 20, fogFar: 56, hemiSky: 0xe8f3fc, hemiGnd: 0x6e5d48, hemiI: 1.15, keyCol: 0xfff3d8, keyI: 1.65, lampI: 0.85, sunShafts: false },
  };

  function setActMood(actKey, hemi, keyLight, interiorLamp) {
    const m = ACT_MOODS[actKey] || ACT_MOODS.ACT1_OVERCAST_EMPTY;
    if (block.parent && block.parent.isScene) {
      block.parent.background = new THREE.Color(m.sky);
      block.parent.fog = new THREE.Fog(m.sky, m.fogNear, m.fogFar);
    }
    if (hemi) {
      hemi.color.setHex(m.hemiSky);
      hemi.groundColor.setHex(m.hemiGnd);
      hemi.intensity = m.hemiI;
    }
    if (keyLight) {
      keyLight.color.setHex(m.keyCol);
      keyLight.intensity = m.keyI;
    }
    if (interiorLamp) interiorLamp.intensity = m.lampI;
    sunShaft1.visible = m.sunShafts;
    sunShaft2.visible = m.sunShafts;
    skyDome.material = skyMats[actKey] || skyMats.ACT1_OVERCAST_EMPTY;
    const isNight = actKey === 'ACT2_MIDNIGHT_AMBER_INDIGO';
    cloudMat.opacity = isNight ? 0.22 : (actKey === 'ACT3_GOLDEN_SUNBEAM' ? 0.78 : 0.88);
    cloudMat.color.setHex(actKey === 'ACT3_GOLDEN_SUNBEAM' ? 0xffe4b8 : (isNight ? 0x4c5e88 : 0xffffff));
  }

  return {
    block,
    heroes: {
      cafeCounter: { root: cafeCounter },
      jeepney: { root: jeepney },
      tapsiStall: { root: tapsiStall },
      tapsiPlate: { root: tapsiPlate },
      door: { root: doorGrp },
    },
    doorPivot,
    registerContract,
    setDoorOpenDeg,
    getDoorOpenDeg: () => currentDoorDeg,
    setAct4Visible: (isAct4) => {
      const v = Boolean(isAct4);
      tapsiStall.visible = v;
      tapsiTable.visible = v;
      tapsiPlate.visible = v;
    },
    setActMood,
    updateAmbient: (t) => {
      for (const c of cloudMeshes) {
        c.mesh.position.x = ((c.x0 + t * c.spd + 22) % 44) - 22;
      }
      if (tapsiStall.userData?.updateSmoke) tapsiStall.userData.updateSmoke(t);
      if (jeepney.visible && jeepney.userData?.update) jeepney.userData.update(t);
    },
  };
}
