/**
 * Earl Studio (2.5D Mode v7) — EP05 "Ang Kritiko ng Alas-Siyete" Multi-Layer Plate Sets
 *
 * ZERO procedural rooms, ZERO procedural skies/clouds/bushes/watermelons,
 * ZERO snow-dots, ZERO brown restroom stickmen!
 * Every location loads real high-craft E3 matte-PBR PNG art plates from
 * `modes/2.5d/assets/sets/registry.json` via `plate_stage_25d.js`.
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { buildPlateLocationSet, Z_PLANES } from '../core/plate_stage_25d.js';
import {
  buildHeroEspressoMachine,
  buildHeroMilkPitcherAndThermometer,
  buildHeroBaristaScale,
  buildHeroCoffeeBeanPouch,
  buildHeroIcedLatte,
  buildHeroLaptop,
  buildHeroPhp500Bill,
  buildHeroJeepney,
  buildHeroTapsilogPlateAndUtensils,
} from '../core/hero_cafe_street_kit.js';
import { makeCanvasPBR } from '../core/env_25d_helpers.js';

export const EP05_SET_LIGHT_PRESETS = {
  CAFE_INT: 'ACT1_OVERCAST_EMPTY',
  STREET_EXT: 'ACT1_OVERCAST_EMPTY',
  FLASHBACK_CAFE: 'FLASHBACK_SEPIA',
  TAPSILOG_EXT: 'ACT4_BRIGHT_MORNING',
  STREET_REVERSE: 'ACT4_BRIGHT_MORNING',
};

const SET_SPECS = {
  CAFE_INT: {
    floorY: 0.0,
    bgWidth: 7.6,
    bgHeight: 13.5,
    bgY: 1.95,
    bgZ: Z_PLANES.L0_BG,
    defaultVariant: 'overcast',
    bgVariants: {
      overcast: 'cafe_int/L0_bg_overcast.png',
      midnight: 'cafe_int/L0_bg_midnight.png',
      golden: 'cafe_int/L0_bg_golden.png',
      grind_bench: 'cafe_int/L4_grind_table_bg.png',
    },
  },
  STREET_EXT: {
    floorY: 0.0,
    bgWidth: 7.6,
    bgHeight: 13.5,
    bgY: 1.95,
    bgZ: Z_PLANES.L0_BG,
    defaultVariant: 'overcast',
    bgVariants: {
      overcast: 'street_ext/L0_bg_street.png',
    },
  },
  FLASHBACK_CAFE: {
    floorY: 0.0,
    bgWidth: 7.6,
    bgHeight: 13.5,
    bgY: 1.95,
    bgZ: Z_PLANES.L0_BG,
    defaultVariant: 'interior',
    bgVariants: {
      interior: 'flashback_cafe/L0_bg_interior.png',
      closed_door: 'flashback_cafe/L0_bg_closed_door.png',
    },
  },
  TAPSILOG_EXT: {
    floorY: 0.0,
    bgWidth: 7.6,
    bgHeight: 13.5,
    bgY: 1.95,
    bgZ: Z_PLANES.L0_BG,
    defaultVariant: 'morning',
    bgVariants: {
      morning: 'tapsilog_ext/L0_bg_stall.png',
    },
  },
  STREET_REVERSE: {
    floorY: 0.0,
    bgWidth: 7.6,
    bgHeight: 13.5,
    bgY: 1.95,
    bgZ: Z_PLANES.L0_BG,
    defaultVariant: 'morning',
    bgVariants: {
      morning: 'street_reverse/L0_bg_kape_across_street.png',
    },
  },
};

function makeDarkWalnutMat() {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(28,16,8,0.22)' : 'rgba(92,62,38,0.16)';
      ctx.fillRect(0, (i * 19) % h, w, 2 + (i % 4));
    }
    // Subtle vertical slatted paneling
    for (let x = 0; x < w; x += 44) {
      ctx.fillStyle = 'rgba(18,10,6,0.34)';
      ctx.fillRect(x, 0, 3, h);
    }
  }, { w: 512, h: 256, roughness: 0.78, bumpScale: 0.02 });
}

function makeOakTopMat() {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#6c492b';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(42,24,12,0.18)' : 'rgba(136,96,58,0.16)';
      ctx.fillRect((i * 47) % w, (i * 13) % h, 90 + (i % 120), 2);
    }
  }, { w: 512, h: 256, roughness: 0.62, bumpScale: 0.015 });
}

function buildRentaNoticeInsert() {
  const mat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#ece0c6';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = 'rgba(120,96,64,0.08)';
      ctx.fillRect((i * 73) % w, (i * 97) % h, 3, 3);
    }
    ctx.strokeStyle = '#6e5a42';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.fillStyle = '#2b2016';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KONTRATA SA RENTA', w * 0.5, 92);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#5c4b3a';
    ctx.fillText('HULING PAALALA · OVERDUE', w * 0.5, 134);
    ctx.save();
    ctx.translate(w * 0.5, 250);
    ctx.rotate(-0.14);
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 10;
    ctx.strokeRect(-175, -52, 350, 104);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText('RENTA DUE', 0, 18);
    ctx.restore();
  }, { w: 512, h: 420, roughness: 0.88, clamp: true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.78), mat);
  mesh.name = 'renta_notice';
  return mesh;
}

export function buildEP05Sets(guard) {
  const sets = {
    CAFE_INT: buildPlateLocationSet('CAFE_INT', SET_SPECS.CAFE_INT, guard),
    STREET_EXT: buildPlateLocationSet('STREET_EXT', SET_SPECS.STREET_EXT, guard),
    FLASHBACK_CAFE: buildPlateLocationSet('FLASHBACK_CAFE', SET_SPECS.FLASHBACK_CAFE, guard),
    TAPSILOG_EXT: buildPlateLocationSet('TAPSILOG_EXT', SET_SPECS.TAPSILOG_EXT, guard),
    STREET_REVERSE: buildPlateLocationSet('STREET_REVERSE', SET_SPECS.STREET_REVERSE, guard),
  };

  // --- L4 Counter & Hero Barista Props inside CAFE_INT (strictly at Z = -0.35!) ---
  const counterGrp = new THREE.Group();
  counterGrp.name = 'barista_counter';
  const counterBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.84, 0.62), makeDarkWalnutMat());
  counterBody.position.set(0, 0.42, Z_PLANES.L4_COUNTER_FG);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.06, 0.72), makeOakTopMat());
  counterTop.position.set(0, 0.85, Z_PLANES.L4_COUNTER_FG);
  counterGrp.add(counterBody, counterTop);
  sets.CAFE_INT.add(counterGrp);

  const espressoMachine = buildHeroEspressoMachine();
  espressoMachine.position.set(1.02, 0.88, Z_PLANES.L4_COUNTER_FG - 0.02);
  espressoMachine.scale.setScalar(0.92);
  sets.CAFE_INT.add(espressoMachine);

  const icedLatte = buildHeroIcedLatte('burnt');
  icedLatte.position.set(0.0, 0.88, Z_PLANES.L4_COUNTER_FG + 0.08);
  icedLatte.visible = false;
  sets.CAFE_INT.add(icedLatte);

  const laptop = buildHeroLaptop();
  laptop.position.set(0.0, 0.88, Z_PLANES.L4_COUNTER_FG + 0.02);
  laptop.rotation.y = Math.PI;
  laptop.visible = false;
  sets.CAFE_INT.add(laptop);

  const beanPouch = buildHeroCoffeeBeanPouch();
  beanPouch.position.set(0.0, 0.88, Z_PLANES.L4_COUNTER_FG + 0.04);
  beanPouch.visible = false;
  sets.CAFE_INT.add(beanPouch);

  const baristaScale = buildHeroBaristaScale();
  baristaScale.position.set(0.0, 0.88, Z_PLANES.L4_COUNTER_FG + 0.04);
  baristaScale.visible = false;
  sets.CAFE_INT.add(baristaScale);

  const milkPitcher = buildHeroMilkPitcherAndThermometer();
  milkPitcher.position.set(0.0, 0.88, Z_PLANES.L4_COUNTER_FG + 0.04);
  milkPitcher.visible = false;
  sets.CAFE_INT.add(milkPitcher);

  const php500Bill = buildHeroPhp500Bill();
  php500Bill.position.set(0.0, 0.885, Z_PLANES.L4_COUNTER_FG + 0.08);
  php500Bill.visible = false;
  sets.CAFE_INT.add(php500Bill);

  const rentaNotice = buildRentaNoticeInsert();
  rentaNotice.position.set(0.0, 1.55, Z_PLANES.L4_COUNTER_FG + 0.05);
  rentaNotice.visible = false;
  sets.CAFE_INT.add(rentaNotice);

  // --- STREET_EXT: Hero Filipino Jeepney pulling up cleanly to the Manila curb! ---
  const jeepney = buildHeroJeepney();
  jeepney.position.set(1.2, 0.0, -2.20);
  jeepney.scale.setScalar(1.08);
  sets.STREET_EXT.add(jeepney);

  // --- TAPSILOG_EXT & STREET_REVERSE: Hero Tapsilog Plate + Full Spoon & Fork ---
  const tapsiTable = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.85), makeOakTopMat());
  tapsiTable.name = 'tapsi_table';
  tapsiTable.position.set(0, 0.78, 0.15);
  sets.TAPSILOG_EXT.add(tapsiTable);

  const tapsilogPlate = buildHeroTapsilogPlateAndUtensils();
  tapsilogPlate.position.set(0, 0.815, 0.15);
  tapsilogPlate.scale.setScalar(1.45);
  sets.TAPSILOG_EXT.add(tapsilogPlate);

  const revTable = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.85), makeOakTopMat());
  revTable.name = 'tapsi_table_reverse';
  revTable.position.set(0, 0.78, 0.92);
  sets.STREET_REVERSE.add(revTable);

  const revPlate = buildHeroTapsilogPlateAndUtensils();
  revPlate.position.set(0, 0.815, 0.92);
  revPlate.scale.setScalar(1.25);
  sets.STREET_REVERSE.add(revPlate);

  // Crisp "KAPE SA KANTO" wooden shop signboard across the street in STREET_REVERSE (zero stickmen!)
  const acrossSignMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d4a862';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#f8ecd4';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KAPE SA KANTO', w * 0.5, h * 0.65);
  }, { w: 640, h: 128, roughness: 0.72, clamp: true });
  const acrossSign = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 0.46), acrossSignMat);
  acrossSign.name = 'kape_sa_kanto_sign';
  acrossSign.position.set(0.0, 2.72, -3.55);
  sets.STREET_REVERSE.add(acrossSign);

  // Subtle deterministic ambient motion (live steam wisps + gentle sunbeam breathe, ZERO snow dots!)
  for (const s of Object.values(sets)) {
    s.userData.updateAmbient = (t) => {
      if (milkPitcher.visible && milkPitcher.userData.updateSteam) milkPitcher.userData.updateSteam(t);
      if (s.userData.sunbeam?.visible) {
        s.userData.sunbeam.material.opacity = 0.20 + Math.sin(t * 0.9) * 0.04;
      }
    };
  }

  function updateForShot(ctx) {
    const { sh, t, rawU } = ctx;
    const loc = sh.location_id || sh.set || 'CAFE_INT';
    const active = sets[loc];
    if (active?.userData?.applyActPreset) {
      active.userData.applyActPreset(sh.lightingPreset || EP05_SET_LIGHT_PRESETS[loc]);
    }
    if (loc === 'CAFE_INT') {
      if (sh.bgVariant) active.userData.setBgVariant(sh.bgVariant);
      const isBench = sh.bgVariant === 'grind_bench';
      counterGrp.visible = !sh.hideCounter;
      espressoMachine.visible = !sh.hideCounter && !isBench;
      laptop.visible = Boolean(sh.showLaptop);
      beanPouch.visible = Boolean(sh.showBeanPouch);
      baristaScale.visible = Boolean(sh.showBaristaScale);
      if (baristaScale.visible && baristaScale.userData.setWeight) {
        baristaScale.userData.setWeight(17.4 + rawU * 0.6);
      }
      milkPitcher.visible = Boolean(sh.showMilkPitcher);
      if (milkPitcher.visible && milkPitcher.userData.updateSteam) {
        milkPitcher.userData.updateSteam(t);
      }
      php500Bill.visible = Boolean(sh.showPhp500);
      rentaNotice.visible = Boolean(sh.showRentaNotice);
      if (sh.latteVariant && icedLatte.userData.setVariant) {
        icedLatte.userData.setVariant(sh.latteVariant);
      }
    } else if (loc === 'FLASHBACK_CAFE') {
      active.userData.setBgVariant(sh.bgVariant || 'interior');
    } else if (loc === 'STREET_EXT') {
      // Jeepney glides smoothly to a stop at the curb so Sir Noel boards cleanly
      const stopU = Math.min(1, rawU * 1.45);
      const easeOut = 1 - Math.pow(1 - stopU, 3);
      jeepney.position.x = 3.2 - easeOut * 2.55;
      jeepney.userData.setWheelSpin?.(stopU < 0.98 ? t * 7.5 : 0);
      jeepney.userData.updateExhaust?.(t);
    } else if (loc === 'TAPSILOG_EXT') {
      tapsiTable.visible = Boolean(sh.showTapsilogTable);
      tapsilogPlate.visible = Boolean(sh.showTapsilogTable);
      if (sh.showTapsilogFork && tapsilogPlate.userData.fork) {
        const lift = Math.sin(rawU * Math.PI) * 0.085;
        tapsilogPlate.userData.fork.position.y = 0.008 + lift;
        tapsilogPlate.userData.fork.rotation.x = -lift * 3.2;
      }
    }
  }

  return {
    sets,
    props: {
      icedLatte,
      espressoMachine,
      laptop,
      beanPouch,
      baristaScale,
      milkPitcher,
      php500Bill,
      jeepney,
      tapsilogPlate,
      rentaNotice,
    },
    lightRig: { getActiveEmitters: () => [] },
    updateForShot,
  };
}
