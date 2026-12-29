/**
 * Earl Studio (3D Vertical Slice — EP05 v5)
 * Connected 3-Lot 3D Manila Street Block + Blender Draco Hero GLBs
 *
 * Aesthetic: Warm, clean, simple-yet-detailed Kuwentong Barbero Storybook Matte 3D
 *   - Lot 1 CAFE_INT (z = -5.5..-0.5) + Blender cafe_counter.glb & hinged_glass_door.glb
 *   - Lot 2 STREET_EXT (z = -0.5..+9.5) + asphalt road, curbs, Meralco poles, Blender ph_jeepney.glb
 *   - Lot 3 TAPSILOG_EXT (z = +9.5..+14.5) + Blender ph_tapsilogan_stall.glb & ph_tapsilog_plate.glb
 *   - True 180-deg Reverse View looks straight across Lot 2 road at Lot 1 Kape sa Kanto!
 *   - Separate 3D FLASHBACK_CAFE lot (warm sepia vintage brick interior + swaying wooden CLOSED sign)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { buildConnectedManilaBlock3D } from '../core/city3d_stage.js';
import {
  buildHeroEspressoMachine,
  buildHeroMilkPitcherAndThermometer,
  buildHeroBaristaScale,
  buildHeroCoffeeBeanPouch,
  buildHeroIcedLatte,
  buildHeroLaptop,
  buildHeroPhp500Bill,
} from '../core/hero_cafe_street_kit.js';
import { makeCanvasPBR, buildPracticalBulb } from '../core/env_25d_helpers.js';
import { makeContactAOShadow } from '../core/lighting_engine_25d.js';
import { buildSteamingMug } from '../core/props_25d_kit.js';

export const EP05_SET_LIGHT_PRESETS = {
  MANILA_BLOCK: 'overcast_morning',
  FLASHBACK_CAFE: 'warm_interior',
};

function buildRentaNoticeMesh() {
  const mat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#f2e8d2';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6e5a42';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.fillStyle = '#2b2016';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KONTRATA SA RENTA', w * 0.5, 92);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#5c4b3a';
    ctx.fillText('HULING PAALALA · OVERDUE', w * 0.5, 134);
    ctx.save();
    ctx.translate(w * 0.5, 250);
    ctx.rotate(-0.12);
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 10;
    ctx.strokeRect(-175, -52, 350, 104);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText('RENTA DUE', 0, 18);
    ctx.restore();
  }, { w: 512, h: 420, roughness: 0.85, clamp: true });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.72), mat);
  m.name = 'renta_notice';
  return m;
}

function buildFairyLightStrand() {
  const grp = new THREE.Group();
  grp.name = 'fairy_lights_act3';
  const cordMat = makeCanvasPBR((ctx, w, h) => { ctx.fillStyle = '#261e1a'; ctx.fillRect(0, 0, w, h); }, { w: 32, h: 32, roughness: 0.85 });
  const bulbMat = makeCanvasPBR((ctx, w, h) => { ctx.fillStyle = '#ffe49c'; ctx.fillRect(0, 0, w, h); }, { w: 32, h: 32, roughness: 0.25, emissive: 0xffd278, emissiveIntensity: 0.85 });
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const x = -2.4 + u * 4.8;
    const y = 2.68 - Math.sin(u * Math.PI) * 0.28;
    pts.push(new THREE.Vector3(x, y, -3.45));
    if (i > 0 && i < 14) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), bulbMat);
      b.position.set(x, y - 0.06, -3.45);
      grp.add(b);
    }
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.012, 6, false), cordMat));
  grp.visible = false;
  return grp;
}

function buildFlashbackCafeLot(guard) {
  const grp = new THREE.Group();
  grp.name = 'set_FLASHBACK_CAFE';

  const brickMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#6e4e3b';
    ctx.fillRect(0, 0, w, h);
    const bh = 42, bw = 96;
    for (let y = 0; y < h; y += bh) {
      const off = ((y / bh) % 2) * (bw * 0.5);
      for (let x = -bw; x < w + bw; x += bw) {
        ctx.fillStyle = ((x + y) % 3 === 0) ? '#5e4131' : '#7a5742';
        ctx.fillRect(x + off + 3, y + 3, bw - 6, bh - 6);
      }
    }
  }, { w: 512, h: 512, roughness: 0.90 });

  const floorMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#5c4230';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      ctx.fillStyle = '#402c1e';
      ctx.fillRect(0, y, w, 4);
    }
  }, { w: 512, h: 512, roughness: 0.80 });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 7), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.name = 'flashback_floor';
  grp.add(floor);
  if (guard?.registerWalkable) {
    guard.registerWalkable(floor, 'flashback_floor', { setId: 'FLASHBACK_CAFE', topY: 0.0 });
  }

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8, 3.6, 0.2), brickMat);
  backWall.position.set(0, 1.8, -3.2);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 7), brickMat);
  leftWall.position.set(-3.8, 1.8, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 7), brickMat);
  rightWall.position.set(3.8, 1.8, 0);
  grp.add(backWall, leftWall, rightWall);

  // Vintage dark timber flashback counter
  const fbCounter = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 0.82, 0.65),
    floorMat
  );
  fbCounter.position.set(0, 0.41, -0.85);
  fbCounter.name = 'flashback_counter';
  fbCounter.add(makeContactAOShadow(1.8, 0.55, 0.62));
  grp.add(fbCounter);

  // Dress FLASHBACK_CAFE interior (chalkboard menu, espresso machine, wooden shelf w/ mugs, pendant bulb — ZERO bare wall!)
  const fbChalkMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#221e1a'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6e4e32'; ctx.lineWidth = 18; ctx.strokeRect(9, 9, w - 18, h - 18);
    ctx.fillStyle = '#efe2c6'; ctx.font = 'bold 38px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText("CAFE NI JUN", w * 0.5, 86);
    ctx.font = 'bold 24px sans-serif'; ctx.fillStyle = '#d4c3a3';
    ctx.fillText('BREWED COFFEE · P70', w * 0.5, 160);
    ctx.fillText('ICED LATTE · P90', w * 0.5, 210);
  }, { w: 512, h: 320, roughness: 0.90, clamp: true });
  const fbMenu = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.98), fbChalkMat);
  fbMenu.position.set(-0.75, 2.05, -3.05);
  grp.add(fbMenu);

  const fbShelf = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.24), floorMat);
  fbShelf.position.set(0.95, 1.95, -3.02);
  grp.add(fbShelf);
  for (let i = 0; i < 3; i++) {
    const mug = buildSteamingMug({ hex: i === 1 ? 0x8b6a4e : 0xe8dcc4 });
    mug.position.set(0.55 + i * 0.38, 1.98, -3.02);
    grp.add(mug);
  }
  const fbEsp = buildHeroEspressoMachine();
  fbEsp.scale.setScalar(0.82);
  fbEsp.position.set(0.82, 0.82, -0.88);
  grp.add(fbEsp);
  const fbPend = buildPracticalBulb({ cordLen: 0.85, bulbHex: 0xffd28a, lightIntensity: 0.0 });
  fbPend.position.set(-0.2, 3.4, -0.85);
  grp.add(fbPend);

  // Hanging wooden CLOSED sign on a brass hook (sways gently in S14c!)
  const closedMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d6bc8c';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#f6e9ce';
    ctx.font = 'bold 92px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLOSED', w * 0.5, h * 0.64);
  }, { w: 512, h: 240, roughness: 0.78, clamp: true });

  const closedPivot = new THREE.Group();
  closedPivot.position.set(0, 2.25, -0.20);
  const closedBoard = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.54, 0.05), closedMat);
  closedBoard.position.y = -0.45;
  closedBoard.name = 'closed_sign';
  closedPivot.add(closedBoard);
  closedPivot.visible = false;
  grp.add(closedPivot);

  grp.userData.closedPivot = closedPivot;
  return grp;
}

export async function preloadAndBuildEP05City3D(guard) {
  const tempScene = new THREE.Scene();
  const world = await buildConnectedManilaBlock3D(tempScene, guard);
  const manilaBlock = world.block;
  tempScene.remove(manilaBlock);

  // Register walkable floor collider across the entire 3-lot block so actors ground cleanly at y = 0!
  const masterWalkFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  masterWalkFloor.rotation.x = -Math.PI / 2;
  masterWalkFloor.position.set(0, 0, 4.0);
  masterWalkFloor.name = 'manila_walk_floor';
  manilaBlock.add(masterWalkFloor);
  if (guard?.registerWalkable) {
    guard.registerWalkable(masterWalkFloor, 'manila_walk_floor', { setId: 'MANILA_BLOCK', topY: 0.0 });
  }

  // Attach EP05 Hero Props cleanly onto cafe_counter.glb's oak top (y = 0.925, z = -3.15)!
  const COUNTER_Y = 0.925;
  const COUNTER_Z = -3.15;

  const icedLatte = buildHeroIcedLatte('burnt');
  icedLatte.position.set(-0.25, COUNTER_Y, COUNTER_Z + 0.08);
  icedLatte.visible = false;
  manilaBlock.add(icedLatte);

  const laptop = buildHeroLaptop();
  laptop.position.set(-0.20, COUNTER_Y, COUNTER_Z + 0.02);
  laptop.rotation.y = Math.PI;
  laptop.visible = false;
  manilaBlock.add(laptop);

  const beanPouch = buildHeroCoffeeBeanPouch();
  beanPouch.position.set(-0.20, COUNTER_Y, COUNTER_Z + 0.04);
  beanPouch.visible = false;
  manilaBlock.add(beanPouch);

  const baristaScale = buildHeroBaristaScale();
  baristaScale.position.set(-0.20, COUNTER_Y, COUNTER_Z + 0.04);
  baristaScale.visible = false;
  manilaBlock.add(baristaScale);

  const milkPitcher = buildHeroMilkPitcherAndThermometer();
  milkPitcher.position.set(-0.20, COUNTER_Y, COUNTER_Z + 0.04);
  milkPitcher.visible = false;
  manilaBlock.add(milkPitcher);

  const php500Bill = buildHeroPhp500Bill();
  php500Bill.position.set(-0.20, COUNTER_Y + 0.005, COUNTER_Z + 0.08);
  php500Bill.visible = false;
  manilaBlock.add(php500Bill);

  // Hand-held Stainless Fork with Glazed Beef Tapa Bite (S17b HOLD_FORK_BITE!)
  const heroForkBite = new THREE.Group();
  heroForkBite.name = 'hero_fork_bite';
  const forkMetal = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#d4dce4'; ctx.fillRect(0, 0, w, h);
  }, { w: 32, h: 32, roughness: 0.22, metalness: 0.88 });
  const tapaPieceMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#522210'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#8c4420'; ctx.fillRect(6, 6, 16, 12);
  }, { w: 32, h: 32, roughness: 0.26 });
  const fH = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.24, 0.008), forkMetal);
  fH.position.set(0, 0.08, 0);
  heroForkBite.add(fH);
  for (let i = -1.5; i <= 1.5; i += 1) {
    const tMesh = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.075, 0.006), forkMetal);
    tMesh.position.set(i * 0.011, 0.23, 0);
    heroForkBite.add(tMesh);
  }
  const bite = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), tapaPieceMat);
  bite.scale.set(1.25, 0.65, 0.85);
  bite.position.set(0, 0.255, 0.008);
  heroForkBite.add(bite);
  heroForkBite.visible = false;
  manilaBlock.add(heroForkBite);

  const rentaNotice = buildRentaNoticeMesh();
  rentaNotice.position.set(-1.35, 1.55, -5.45);
  rentaNotice.visible = false;
  manilaBlock.add(rentaNotice);

  // 5 cluttered test cups for Act 2 caffeine grind (S08e)
  const testCups = new THREE.Group();
  testCups.name = 'test_cups_row';
  for (let i = 0; i < 5; i++) {
    const c = buildHeroIcedLatte(i % 2 === 0 ? 'burnt' : 'good');
    c.scale.setScalar(0.85);
    c.position.set(-1.15 + i * 0.36, COUNTER_Y, COUNTER_Z + 0.14);
    testCups.add(c);
  }
  testCups.visible = false;
  manilaBlock.add(testCups);

  const fairyLights = buildFairyLightStrand();
  manilaBlock.add(fairyLights);

  const flashbackLot = buildFlashbackCafeLot(guard);

  const sets = {
    MANILA_BLOCK: manilaBlock,
    FLASHBACK_CAFE: flashbackLot,
  };

  // Ambient living motion (live steam wisps, subtle fairy glow, swaying CLOSED sign — ZERO snow dots!)
  manilaBlock.userData.updateAmbient = (t) => {
    if (world.updateAmbient) world.updateAmbient(t);
    if (milkPitcher.visible && milkPitcher.userData.updateSteam) {
      milkPitcher.userData.updateSteam(t);
    }
    if (icedLatte.visible && icedLatte.userData.update) {
      icedLatte.userData.update(t);
    }
  };
  flashbackLot.userData.updateAmbient = (t) => {
    if (flashbackLot.userData.closedPivot?.visible) {
      flashbackLot.userData.closedPivot.rotation.z = Math.sin(t * 1.9) * 0.045;
    }
  };

  function updateForShot(ctx, lights) {
    const { sh, t, rawU } = ctx;
    const actKey = sh.actMood || 'ACT1_OVERCAST_EMPTY';
    world.setActMood(actKey, lights.hemi, lights.keyLight, lights.interiorLamp);
    if (world.setAct4Visible) {
      world.setAct4Visible(Number(sh.act || 1) === 4);
    }

    // Hinged Glass Door synchronization (0..95 deg)
    if (Array.isArray(sh.doorOpenDeg)) {
      const d = sh.doorOpenDeg[0] + (sh.doorOpenDeg[1] - sh.doorOpenDeg[0]) * rawU;
      world.setDoorOpenDeg(d);
    } else {
      world.setDoorOpenDeg(Number(sh.doorOpenDeg || 0));
    }

    // Jeepney visibility & smooth curb stop in Lot 2 (show sculpted front hood + CUBAO-ORTIGAS livery!)
    const showJeep = Boolean(sh.showJeepney);
    world.heroes.jeepney.root.visible = showJeep;
    if (showJeep) {
      const stopU = Math.min(1, rawU * 1.45);
      const easeOut = 1 - Math.pow(1 - stopU, 3);
      world.heroes.jeepney.root.position.x = -1.6 + easeOut * 1.85;
    }

    // Hero cafe props
    laptop.visible = Boolean(sh.showLaptop);
    beanPouch.visible = Boolean(sh.showBeanPouch);
    baristaScale.visible = Boolean(sh.showBaristaScale);
    if (baristaScale.visible && baristaScale.userData.setWeight) {
      baristaScale.userData.setWeight(17.4 + rawU * 0.6);
    }
    milkPitcher.visible = Boolean(sh.showMilkPitcher);
    php500Bill.visible = Boolean(sh.showPhp500);
    rentaNotice.visible = Boolean(sh.showRentaNotice);
    testCups.visible = Boolean(sh.showTestCups);
    fairyLights.visible = Boolean(sh.showFairyLights);
    if (sh.latteVariant && icedLatte.userData.setVariant) {
      icedLatte.userData.setVariant(sh.latteVariant);
    }

    // Flashback CLOSED sign
    if (flashbackLot.userData.closedPivot) {
      flashbackLot.userData.closedPivot.visible = Boolean(sh.showClosedSign);
    }
  }

  return {
    sets,
    world,
    props: { icedLatte, laptop, beanPouch, baristaScale, milkPitcher, php500Bill, rentaNotice, heroForkBite },
    lightRig: { getActiveEmitters: () => [] },
    updateForShot,
  };
}
