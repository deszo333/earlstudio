import * as THREE from '../vendor/three.module.js';

function matte(color, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.90,
    metalness: 0.0,
    ...extra,
  });
}

/**
 * Detailed Fantasy Fire Sword (proves Earl Studio adapts cleanly to fantasy props).
 */
export function buildFireSword() {
  const g = new THREE.Group();

  // Pommel & grip
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), matte('#d4a644', { metalness: 0.45, roughness: 0.42 }));
  pommel.position.y = -0.34;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.52, 10), matte('#3c261b', { roughness: 0.88 }));
  grip.position.y = -0.06;
  // Leather wrap rings
  for (let i = -2; i <= 2; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 6, 12), matte('#24150e'));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.06 + i * 0.09;
    g.add(ring);
  }

  // Sculpted winged golden crossguard + glowing ruby core
  const guardMat = matte('#e0b34c', { metalness: 0.5, roughness: 0.36 });
  const guardCenter = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.18), guardMat);
  guardCenter.position.y = 0.24;
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.12), guardMat);
  wingL.position.set(-0.28, 0.29, 0);
  wingL.rotation.z = 0.32;
  const wingR = wingL.clone();
  wingR.position.x = 0.28;
  wingR.rotation.z = -0.32;
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.085, 0),
    new THREE.MeshBasicMaterial({ color: 0xff5a26 }),
  );
  gem.position.set(0, 0.24, 0.09);

  // Blade (dark forged steel with glowing molten fuller channel)
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 1.95, 0.055),
    matte('#4a505c', { metalness: 0.55, roughness: 0.42 }),
  );
  blade.position.y = 1.28;
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.142, 0.36, 4),
    matte('#4a505c', { metalness: 0.55, roughness: 0.42 }),
  );
  tip.rotation.y = Math.PI / 4;
  tip.position.y = 2.43;

  const fuller = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 1.75, 0.072),
    new THREE.MeshBasicMaterial({ color: 0xff8c2b }),
  );
  fuller.position.y = 1.26;

  // Layered roaring fire aura tongues around the blade
  const outerFlameMat = new THREE.MeshBasicMaterial({ color: 0xff4512, transparent: true, opacity: 0.72 });
  const midFlameMat = new THREE.MeshBasicMaterial({ color: 0xff9b1f, transparent: true, opacity: 0.85 });
  const coreFlameMat = new THREE.MeshBasicMaterial({ color: 0xffe966, transparent: true, opacity: 0.92 });

  const flameSpots = [
    [-0.12, 0.72, 0.16, 0.42, outerFlameMat, 0.28],
    [0.14, 0.95, 0.18, 0.50, outerFlameMat, -0.24],
    [-0.14, 1.38, 0.17, 0.56, midFlameMat, 0.22],
    [0.13, 1.62, 0.16, 0.52, midFlameMat, -0.26],
    [0.0, 2.02, 0.18, 0.62, outerFlameMat, 0.05],
    [0.0, 2.38, 0.14, 0.58, coreFlameMat, -0.06],
    [-0.08, 1.15, 0.10, 0.36, coreFlameMat, 0.12],
    [0.09, 1.48, 0.09, 0.38, coreFlameMat, -0.14],
  ];
  flameSpots.forEach(([fx, fy, r, h, mat, rz]) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat);
    f.position.set(fx, fy, (Math.random() - 0.5) * 0.08);
    f.rotation.z = rz;
    g.add(f);
  });

  // Floating embers
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xffd15c });
  [
    [-0.36, 1.1, 0.18, 0.045],
    [0.34, 1.55, -0.12, 0.04],
    [-0.28, 2.15, 0.22, 0.05],
    [0.24, 2.55, 0.08, 0.038],
    [0.08, 2.9, -0.1, 0.035],
    [-0.18, 0.82, -0.2, 0.035],
  ].forEach(([ex, ey, ez, er]) => {
    const e = new THREE.Mesh(new THREE.BoxGeometry(er, er, er), emberMat);
    e.position.set(ex, ey, ez);
    e.rotation.set(0.5, 0.7, 0.3);
    g.add(e);
  });

  // Warm orange fire light illuminating the hero & street
  const light = new THREE.PointLight(0xff7426, 3.2, 10, 1.4);
  light.position.set(0, 1.55, 0.35);
  g.add(pommel, grip, guardCenter, wingL, wingR, gem, blade, tip, fuller, light);
  return g;
}

/**
 * Detailed Horror Stalker Monster (matches dark eerie vibe from @PetersGang refs).
 */
export function buildHorrorMonster() {
  const g = new THREE.Group();
  const bodyMat = matte('#17151a', { roughness: 0.94 });
  const boneMat = matte('#352d30', { roughness: 0.88 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xff4026 });

  // Hunched ribbed torso
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.85), bodyMat);
  pelvis.position.y = 2.6;
  const chest = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.85, 1.3), bodyMat);
  chest.position.set(0, 4.0, 0.15);
  chest.rotation.x = 0.22;
  chest.castShadow = true;
  g.add(pelvis, chest);

  // Exposed rib ridges & glowing chest core
  for (let i = 0; i < 3; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(1.9 - i * 0.22, 0.18, 1.42), boneMat);
    rib.position.set(0, 3.6 + i * 0.42, 0.2);
    g.add(rib);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), glowMat);
  core.position.set(0, 4.05, 0.82);
  g.add(core);

  // Long bent creepy legs
  [-0.58, 0.58].forEach((lx) => {
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.6, 0.58), bodyMat);
    thigh.position.set(lx, 1.75, -0.1);
    thigh.rotation.x = 0.25;
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.5, 0.48), bodyMat);
    shin.position.set(lx, 0.72, 0.12);
    shin.rotation.x = -0.18;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.9), boneMat);
    foot.position.set(lx, 0.12, 0.26);
    g.add(thigh, shin, foot);
  });

  // Shoulder spikes
  [-1.32, 1.32].forEach((sx, idx) => {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.1, 6), boneMat);
    sp.position.set(sx, 5.15, 0.1);
    sp.rotation.z = idx === 0 ? 0.55 : -0.55;
    g.add(sp);
  });

  // Long spindly clawed arms
  [-1.55, 1.55].forEach((ax, idx) => {
    const sign = idx === 0 ? -1 : 1;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.48, 2.35, 0.48), bodyMat);
    arm.position.set(ax, 3.65, 0.35);
    arm.rotation.z = sign * 0.36;
    arm.rotation.x = -0.35;
    // Long sharp claws
    for (let c = -1; c <= 1; c++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.95, 5), boneMat);
      claw.position.set(ax + sign * 0.45 + c * 0.15, 2.35, 0.85);
      claw.rotation.x = Math.PI * 0.72;
      claw.rotation.z = c * 0.22;
      g.add(claw);
    }
    g.add(arm);
  });

  // Terrifying horned jagged head + glowing eyes & gaping maw
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.68, 1.25, 12), matte('#241d1c'));
  head.position.set(0, 5.35, 0.55);
  const maw = new THREE.Mesh(new THREE.SphereGeometry(0.54, 14, 12), new THREE.MeshBasicMaterial({ color: 0x090506 }));
  maw.scale.set(1.0, 1.15, 0.6);
  maw.position.set(0, 5.18, 1.05);
  const jawRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.13, 8, 14), matte('#7a4320'));
  jawRing.position.set(0, 5.18, 1.02);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), glowMat);
  eyeL.position.set(-0.28, 5.62, 1.15);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.28;
  // Curved horns
  [-0.58, 0.58].forEach((hx, idx) => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.15, 7), boneMat);
    horn.position.set(hx, 6.25, 0.42);
    horn.rotation.z = idx === 0 ? 0.42 : -0.42;
    horn.rotation.x = -0.25;
    g.add(horn);
  });
  g.add(head, maw, jawRing, eyeL, eyeR);
  return g;
}

/**
 * COLOSSAL City-Scale Titan Giant towering ABOVE skyscrapers & houses!
 */
export function buildCityGiant() {
  const g = new THREE.Group();
  const stoneMat = matte('#1e222b', { roughness: 0.96 });
  const armorMat = matte('#2f3542', { roughness: 0.92 });
  const crackGlow = new THREE.MeshBasicMaterial({ color: 0xff5126 });

  // Massive legs planting behind city skyline
  [-5.5, 5.5].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(5.6, 18, 6.2), stoneMat);
    leg.position.set(lx, 9, 0);
    g.add(leg);
  });
  // Towering colossal torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(18.5, 22, 10.5), armorMat);
  torso.position.set(0, 28, 0);
  g.add(torso);
  // Glowing lava/fantasy fissure cracks across chest
  for (let i = -1; i <= 1; i++) {
    const fissure = new THREE.Mesh(new THREE.BoxGeometry(1.1, 10.5, 11.0), crackGlow);
    fissure.position.set(i * 4.2, 28.5, 0);
    fissure.rotation.z = i * 0.25;
    g.add(fissure);
  }
  // Colossal shoulder monoliths
  [-12.5, 12.5].forEach((sx, idx) => {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(7.2, 8.2, 8.2), stoneMat);
    sh.position.set(sx, 36, 0);
    sh.rotation.z = idx === 0 ? 0.16 : -0.16;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(5.4, 24, 5.6), stoneMat);
    arm.position.set(sx * 1.08, 22, 2.2);
    arm.rotation.x = -0.18;
    g.add(sh, arm);
  });
  // Giant crown-horned head piercing the clouds
  const head = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 4.8, 9.5, 18), armorMat);
  head.position.set(0, 44.5, 1.2);
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 0.8), new THREE.MeshBasicMaterial({ color: 0xffdf4d }));
  eyeL.position.set(-2.0, 45.2, 6.0);
  const eyeR = eyeL.clone();
  eyeR.position.x = 2.0;
  // Jagged obsidian crown spikes
  [-3.8, -1.9, 0, 1.9, 3.8].forEach((cx, i) => {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(1.0, i === 2 ? 6.5 : 4.2, 6), stoneMat);
    sp.position.set(cx, 50.8 + (i === 2 ? 1.0 : 0), 1.0);
    g.add(sp);
  });
  g.add(head, eyeL, eyeR);
  return g;
}
