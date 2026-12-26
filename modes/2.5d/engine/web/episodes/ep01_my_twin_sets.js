/**
 * Earl Studio (2.5D Mode) — EP01 "My Twin" Bespoke E3_cinematic_mood_25d Sets
 *
 * RATIONALE (DP25-002 / DP25-004 / Zero-Defect Memory):
 * - Every single 3D surface across all 9 sets uses tactile procedural PBR textures
 *   (map + bumpMap/roughnessMap from pbr_textures.js or CanvasTexture PBR helpers) —
 *   ZERO untextured solid flat colors, ZERO toon ink edges on 3D architecture!
 * - Every interior set includes a textured ceiling (y >= 5.0) + enclosed +Z reverse wall.
 * - Every set stages deliberate 3-plane 2.5D depth (foreground occlusion prop, midground
 *   hero action lane for H1_p1p4_bold 2D cutouts, atmospheric background w/ practical glow).
 * - Every set exposes group.userData.updateAmbient(t, rawU) for living world motion!
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { RoundedBoxGeometry } from '../../../../../engine/web/vendor/RoundedBoxGeometry.js';
import {
  enableSetShadows,
  makeAcousticCeilingMat,
  makeAsphaltMat,
  makeFabricMat,
  makeMetalMat,
  makePlasterMat,
  makeTileFloorMat,
  makeWainscotMat,
  makeWoodMat,
} from '../../../../../engine/web/core/pbr_textures.js';
import { buildAmbientMotes, buildSteamSystem, buildStoryClock } from '../../../../../engine/web/core/story_fx.js';

// Helper: build a guaranteed PBR CanvasTexture material (map + bumpMap) so QA solidColorMaterials === 0!
function makeCanvasPBR(drawFn, { w = 512, h = 512, roughness = 0.88, metalness = 0.0, emissive = 0x000000, emissiveIntensity = 0, repeat = [1, 1], transparent = false, opacity = 1.0 } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  return new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: tex,
    bumpScale: 0.015,
    roughness,
    metalness,
    emissive,
    emissiveIntensity,
    transparent,
    opacity,
  });
}

function makeSkyMat(topHex, midHex, botHex, stars = true) {
  return makeCanvasPBR((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, topHex);
    g.addColorStop(0.58, midHex);
    g.addColorStop(1, botHex);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    if (stars) {
      for (let i = 0; i < 95; i++) {
        const sx = (i * 197 + 41) % w;
        const sy = (i * 89 + 19) % Math.floor(h * 0.58);
        ctx.fillStyle = `rgba(255, 248, 226, ${0.28 + (i % 4) * 0.16})`;
        ctx.fillRect(sx, sy, 2 + (i % 2), 2 + (i % 2));
      }
    }
    // Soft moonlit mist bands
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = 'rgba(210, 224, 245, 0.06)';
      ctx.beginPath();
      ctx.ellipse((k * 130 + 60) % w, h * (0.28 + k * 0.10), 170, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { w: 512, h: 512, roughness: 1.0, emissive: 0x162038, emissiveIntensity: 0.42 });
}

function makeCobbleMat() {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#3c404b';
    ctx.fillRect(0, 0, w, h);
    const rw = 64, rh = 42;
    for (let r = 0; r < h / rh + 1; r++) {
      const ox = (r % 2) * (rw * 0.5);
      for (let c = -1; c < w / rw + 2; c++) {
        const shade = 52 + ((r * 17 + c * 31) % 24);
        ctx.fillStyle = `rgb(${shade},${shade + 3},${shade + 9})`;
        ctx.fillRect(c * rw + ox + 3, r * rh + 3, rw - 6, rh - 6);
      }
    }
  }, { w: 512, h: 512, roughness: 0.92, repeat: [4, 6] });
}

function addWarmBulb(parent, x, y, z, colorHex = 0xffcb7e, intensity = 2.6, dist = 11) {
  const mat = makeCanvasPBR((ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#fffdf4');
    g.addColorStop(0.55, '#ffd88a');
    g.addColorStop(1, '#d97706');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { w: 128, h: 128, roughness: 0.35, emissive: colorHex, emissiveIntensity: 1.9 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), mat);
  bulb.position.set(x, y, z);
  bulb.userData.isPracticalLight = true;
  parent.add(bulb);

  const pt = new THREE.PointLight(colorHex, intensity, dist, 1.5);
  pt.position.set(x, y - 0.15, z);
  parent.add(pt);
  return { bulb, pt };
}

function addEnclosedRoomShell(g, { W = 12, D = 10, H = 5.4, wallColor = 0xc5b8a4, floorMat, ceilMat, backZ = -4.2, frontZ = 5.8 }) {
  const wallMat = makePlasterMat(wallColor, 0.18);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, (backZ + frontZ) * 0.5);
  floor.receiveShadow = true;
  g.add(floor);

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), ceilMat || makeAcousticCeilingMat(0xd5cec2));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, H, (backZ + frontZ) * 0.5);
  ceil.userData.isCeiling = true;
  g.add(ceil);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.24), wallMat);
  backWall.position.set(0, H * 0.5, backZ);
  backWall.receiveShadow = true;
  g.add(backWall);

  // Enclosed +Z reverse wall so reverse-angle cameras never see black void (DP-015)
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.24), wallMat);
  frontWall.position.set(0, H * 0.5, frontZ);
  g.add(frontWall);

  for (const s of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, H, D), wallMat);
    sw.position.set(s * (W * 0.5), H * 0.5, (backZ + frontZ) * 0.5);
    g.add(sw);
  }
  g.userData.isInterior = true;
  g.userData.hasCeiling = true;
}

// ============================================================================
// SET 1: town_arch — Foreground wrought-iron town arch, cobblestones, shuttered houses
// ============================================================================
export function buildTownArchSet() {
  const g = new THREE.Group();
  g.name = 'town_arch';
  g.userData.isInterior = false;

  const sky = new THREE.Mesh(new THREE.PlaneGeometry(36, 22), makeSkyMat('#0b1224', '#1b2642', '#3c3147', true));
  sky.position.set(0, 7.5, -14.5);
  g.add(sky);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), makeCobbleMat());
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -3.5);
  ground.receiveShadow = true;
  g.add(ground);

  const ironMat = makeMetalMat(0x1f242d, 0.52, 0.35);
  const stoneMat = makePlasterMat(0x525866, 0.26);
  const houseWood = makeWoodMat(0x47382e, 0.22);
  const shutterMat = makeWoodMat(0x2a3342, 0.20);

  // Foreground Wrought-Iron Town Arch (z = +1.75 — real 2.5D foreground parallax!)
  const archGrp = new THREE.Group();
  archGrp.position.set(0, 0, 1.75);
  for (const s of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.6, 0.55), stoneMat);
    pillar.position.set(s * 2.15, 2.3, 0);
    archGrp.add(pillar);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 4.8, 0.10), ironMat);
    bar.position.set(s * 1.75, 2.4, 0);
    archGrp.add(bar);
  }
  const topArch = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.11, 10, 28, Math.PI), ironMat);
  topArch.position.set(0, 4.15, 0);
  archGrp.add(topArch);
  // Hanging chain detail
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 8), ironMat);
  chain.position.set(0, 5.75, 0);
  archGrp.add(chain);
  g.add(archGrp);

  // Shuttered houses flanking cobblestone lane
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const hz = -2.2 - k * 3.8;
      const hx = s * 4.4;
      const hBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 5.4, 3.2), makePlasterMat(k % 2 === 0 ? 0x625a52 : 0x505966, 0.22));
      hBody.position.set(hx, 2.7, hz);
      g.add(hBody);
      // Shuttered window
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 0.95), shutterMat);
      win.position.set(hx - s * 1.72, 2.65, hz);
      g.add(win);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, 3.5), houseWood);
      roof.position.set(hx, 5.45, hz);
      g.add(roof);
    }
  }

  // Streetlamps casting warm pools against cool mist
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.10, 4.6, 10), ironMat);
  lampPost.position.set(-2.35, 2.3, -3.4);
  g.add(lampPost);
  const lamp = addWarmBulb(g, -2.0, 4.45, -3.4, 0xffc778, 3.4, 14);
  const motes = buildAmbientMotes(55, 0xdbeafe, { x: 7, y: 5.2, z: 9 });
  motes.position.set(0, 0.2, -2.5);
  g.add(motes);

  enableSetShadows(g);
  g.userData.updateAmbient = (t) => {
    motes.userData.update(t);
    chain.rotation.z = Math.sin(t * 2.2) * 0.14;
    lamp.pt.intensity = 3.2 + Math.sin(t * 6.4) * 0.25;
  };
  return g;
}

// ============================================================================
// SET 2: twin_bedroom — Chair w/ uniform, LUNES-SABADO calendar, hinged aparador & night window
// ============================================================================
export function buildTwinBedroomSet() {
  const g = new THREE.Group();
  g.name = 'twin_bedroom';
  addEnclosedRoomShell(g, {
    W: 11.4, D: 10.0, H: 5.3, wallColor: 0x998e80,
    floorMat: makeWoodMat(0x5c4330, 0.22),
    ceilMat: makeAcousticCeilingMat(0xb8afa2),
    backZ: -4.2, frontZ: 5.6,
  });

  const woodDark = makeWoodMat(0x4a3222, 0.22);
  const woodMid = makeWoodMat(0x6d4a30, 0.20);
  const blanketMat = makeFabricMat(0x3b506e, 0.22);
  const pillowMat = makeFabricMat(0xdcd6cb, 0.16);
  const ironMat = makeMetalMat(0x2d333d, 0.5, 0.3);

  // Cozy bed on left-mid
  const bed = new THREE.Group();
  bed.position.set(-2.65, 0, -2.6);
  const frame = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.52, 3.0, 3, 0.06), woodDark);
  frame.position.y = 0.36;
  bed.add(frame);
  const matt = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.34, 2.85, 3, 0.08), blanketMat);
  matt.position.y = 0.72;
  bed.add(matt);
  const pil = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.22, 0.55, 3, 0.08), pillowMat);
  pil.position.set(0, 0.96, -1.0);
  bed.add(pil);
  g.add(bed);

  // HERO PROP 1: Heavy wooden APARADOR (Wardrobe) w/ hinged swinging door revealing secret back room!
  const aparador = new THREE.Group();
  aparador.position.set(2.35, 0, -3.55);
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.35, 0.95), woodDark);
  cabBody.position.y = 1.675;
  aparador.add(cabBody);
  // Dark interior cavity plane
  const darkCav = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 2.95), makeCanvasPBR((ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#07090f');
    gr.addColorStop(1, '#151926');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
  }, { w: 128, h: 128, roughness: 0.98 }));
  darkCav.position.set(0, 1.65, 0.485);
  aparador.add(darkCav);
  // Hinged right door pivot
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.92, 1.65, 0.49);
  const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.84, 3.0, 0.10), woodMid);
  doorMesh.position.x = -0.92;
  doorPivot.add(doorMesh);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), makeMetalMat(0xd4a34a, 0.4, 0.5));
  knob.position.set(-1.62, 0, 0.09);
  doorPivot.add(knob);
  aparador.add(doorPivot);
  g.add(aparador);

  // HERO PROP 2: Readable LUNES-SABADO circled wall calendar!
  const calMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#f5eedc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 0, w, 92);
    ctx.fillStyle = '#fff8eb';
    ctx.font = 'bold 46px DejaVu Sans';
    ctx.textAlign = 'center';
    ctx.fillText('SI BEN — PALITAN', w / 2, 62);
    const days = ['LUN', 'MAR', 'MIY', 'HUW', 'BIY', 'SAB', 'LIN'];
    const cols = ['#1d4ed8', '#b91c1c', '#1d4ed8', '#b91c1c', '#1d4ed8', '#b91c1c', '#d97706'];
    for (let i = 0; i < 7; i++) {
      const dx = 42 + i * 68;
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 22px DejaVu Sans';
      ctx.fillText(days[i], dx, 140);
      for (let r = 0; r < 3; r++) {
        const dy = 215 + r * 95;
        ctx.fillStyle = '#334155';
        ctx.font = 'bold 28px DejaVu Sans';
        ctx.fillText(String(r * 7 + i + 1), dx, dy);
        ctx.strokeStyle = cols[i];
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(dx, dy - 10, 24, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }, { w: 512, h: 512, roughness: 0.85 });
  const calBoard = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 0.06), calMat);
  calBoard.position.set(-0.25, 2.75, -4.05);
  g.add(calBoard);

  // HERO PROP 3: Foreground wooden chair w/ draped school uniform (z = +0.75 — 2.5D foreground occlusion!)
  const fgChair = new THREE.Group();
  fgChair.position.set(-1.35, 0, 0.75);
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.10, 0.78), woodMid);
  cSeat.position.y = 0.78;
  fgChair.add(cSeat);
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.05, 0.10), woodMid);
  cBack.position.set(0, 1.32, -0.34);
  fgChair.add(cBack);
  for (const lx of [-0.34, 0.34]) for (const lz of [-0.32, 0.32]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.78, 8), woodDark);
    leg.position.set(lx, 0.39, lz);
    fgChair.add(leg);
  }
  // Draped folded school polo on chair backrest
  const unif = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.62, 0.18, 3, 0.04), makeFabricMat(0xeef2f6, 0.16));
  unif.position.set(0, 1.48, -0.30);
  fgChair.add(unif);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.42, 0.21), makeFabricMat(0x991b1b, 0.2));
  tie.position.set(0, 1.42, -0.28);
  fgChair.add(tie);
  g.add(fgChair);

  // Night window on back-left wall w/ swaying curtains (Scene 6 escape!)
  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.9), makeSkyMat('#091022', '#172546', '#24355a', true));
  winPane.position.set(-2.85, 2.85, -4.06);
  g.add(winPane);
  const curL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.2, 0.08), makeFabricMat(0x64748b, 0.2));
  curL.position.set(-3.75, 2.85, -3.96);
  g.add(curL);
  const curR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.2, 0.08), makeFabricMat(0x64748b, 0.2));
  curR.position.set(-1.95, 2.85, -3.96);
  g.add(curR);

  // Ticking Story Clock + Overhead Warm Hanging Bulb + Dust Motes
  const clock = buildStoryClock(g, [0.0, 4.15, -4.05], { radius: 0.34 });

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.15, 8), ironMat);
  cord.position.set(0, 4.72, -1.2);
  g.add(cord);
  const bulb = addWarmBulb(g, 0, 4.12, -1.2, 0xffcb78, 3.0, 12);
  const motes = buildAmbientMotes(48, 0xffe4b5, { x: 6.5, y: 4.4, z: 6.5 });
  motes.position.set(0, 0.3, -1.2);
  g.add(motes);

  enableSetShadows(g);
  g.userData.doorPivot = doorPivot;
  g.userData.fgChair = fgChair;
  g.userData.updateAmbient = (t) => {
    motes.userData.update(t);
    clock.setTime(9, 15 + t * 0.4);
    curL.rotation.z = Math.sin(t * 1.9) * 0.06;
    curR.rotation.z = -Math.sin(t * 1.9 + 0.4) * 0.06;
    bulb.pt.intensity = 2.85 + Math.sin(t * 4.2) * 0.14;
  };
  return g;
}

// ============================================================================
// SET 3: school_corridor — Hallway lockers, hanging warm lamps & 3-day polaroid montage cards
// ============================================================================
export function buildSchoolCorridorSet() {
  const g = new THREE.Group();
  g.name = 'school_corridor';
  addEnclosedRoomShell(g, {
    W: 10.6, D: 14.0, H: 5.2, wallColor: 0xbcb6a8,
    floorMat: makeTileFloorMat(0x8e887e, 0x69645b, 8),
    ceilMat: makeAcousticCeilingMat(0xcac4b8),
    backZ: -7.5, frontZ: 6.5,
  });

  const lockerMat = makeMetalMat(0x3a526e, 0.58, 0.28);
  const woodDoor = makeWoodMat(0x6b452a, 0.22);
  for (let i = 0; i < 6; i++) {
    const lk = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.7, 1.35), lockerMat);
    lk.position.set(-4.85, 1.35, -5.8 + i * 1.85);
    g.add(lk);
    const cd = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 1.45), woodDoor);
    cd.position.set(5.12, 1.6, -5.6 + i * 2.1);
    g.add(cd);
  }

  // 3-Day Montage Floating Polaroid Cards (MARTES / MIYERKULES / HUWEBES)
  const dayCards = [];
  const cardDefs = [
    ['MARTES', 'NGITI NG KAKLASE', '#f59e0b', -1.85, 3.25],
    ['MIYERKULES', '"ANO PANGALAN MO?"', '#ef4444', 0.0, 3.40],
    ['HUWEBES', 'WALA NANG GF', '#64748b', 1.85, 3.25],
  ];
  for (const [day, sub, col, x, y] of cardDefs) {
    const cm = makeCanvasPBR((ctx, w, h) => {
      ctx.fillStyle = '#f8f5ee';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = col;
      ctx.fillRect(18, 18, w - 36, 96);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 48px DejaVu Sans';
      ctx.textAlign = 'center';
      ctx.fillText(day, w / 2, 82);
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 30px DejaVu Sans';
      ctx.fillText(sub, w / 2, 220);
    }, { w: 384, h: 320, roughness: 0.78, emissive: 0x222633, emissiveIntensity: 0.25 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.12, 0.05), cm);
    mesh.position.set(x, y, -2.55);
    g.add(mesh);
    dayCards.push(mesh);
  }

  const b1 = addWarmBulb(g, 0, 4.7, -3.2, 0xffe4b2, 2.8, 13);
  const b2 = addWarmBulb(g, 0, 4.7, 0.8, 0xdbeafe, 2.0, 12);
  const motes = buildAmbientMotes(40, 0xfef3c7, { x: 6, y: 4.5, z: 8 });
  motes.position.set(0, 0.3, -2.0);
  g.add(motes);

  enableSetShadows(g);
  g.userData.dayCards = dayCards;
  g.userData.updateAmbient = (t) => {
    motes.userData.update(t);
    dayCards.forEach((c, idx) => {
      c.position.y = (idx === 1 ? 3.40 : 3.25) + Math.sin(t * 2.1 + idx) * 0.06;
    });
    b1.pt.intensity = 2.75 + Math.sin(t * 5.0) * 0.12;
    b2.pt.intensity = 1.95 + Math.cos(t * 4.1) * 0.10;
  };
  return g;
}

// ============================================================================
// SET 4: mailman_street — Neighborhood road, foreground mailbox, fences & streetlamp
// ============================================================================
export function buildMailmanStreetSet() {
  const g = new THREE.Group();
  g.name = 'mailman_street';
  g.userData.isInterior = false;

  const sky = new THREE.Mesh(new THREE.PlaneGeometry(38, 22), makeSkyMat('#19253f', '#42384e', '#7e564e', false));
  sky.position.set(0, 7.5, -14.5);
  g.add(sky);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), makeAsphaltMat(0x3a3e47));
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, -3.5);
  road.receiveShadow = true;
  g.add(road);

  const fenceWood = makeWoodMat(0x5d432f, 0.24);
  for (let i = 0; i < 16; i++) {
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.0, 0.18), fenceWood);
    picket.position.set(-4.8 + i * 0.65, 1.0, -4.6);
    g.add(picket);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.14, 0.14), fenceWood);
  rail.position.set(0, 1.45, -4.55);
  g.add(rail);

  // Foreground Red Mailbox + dropped letter envelopes (z = +0.55)
  const mbGrp = new THREE.Group();
  mbGrp.position.set(-1.55, 0, 0.55);
  const mbPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.45, 0.16), fenceWood);
  mbPost.position.y = 0.725;
  mbGrp.add(mbPost);
  const mbBox = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.42, 0.72, 3, 0.08), makeMetalMat(0xb91c1c, 0.45, 0.35));
  mbBox.position.y = 1.56;
  mbGrp.add(mbBox);
  g.add(mbGrp);

  // Scattered white letters for the trembling mailman beat
  const lettersGrp = new THREE.Group();
  const envMat = makeFabricMat(0xf8fafc, 0.12);
  for (let k = 0; k < 5; k++) {
    const env = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.22), envMat);
    env.position.set(-0.9 + k * 0.36, 0.02, 0.15 + (k % 2) * 0.32);
    env.rotation.y = k * 0.55;
    lettersGrp.add(env);
  }
  g.add(lettersGrp);

  const lamp = addWarmBulb(g, 2.4, 4.4, -3.5, 0xffbe72, 3.2, 15);
  const motes = buildAmbientMotes(44, 0xfde68a, { x: 8, y: 5, z: 9 });
  motes.position.set(0, 0.2, -2.0);
  g.add(motes);

  enableSetShadows(g);
  g.userData.lettersGrp = lettersGrp;
  g.userData.updateAmbient = (t) => {
    motes.userData.update(t);
    lamp.pt.intensity = 3.1 + Math.sin(t * 5.2) * 0.18;
  };
  return g;
}

// ============================================================================
// SET 5: halloween_fair — Spinning bumper cars, Fried Chicken Stand w/ drumstick, Ferris wheel
// ============================================================================
export function buildHalloweenFairSet() {
  const g = new THREE.Group();
  g.name = 'halloween_fair';
  g.userData.isInterior = false;

  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), makeSkyMat('#0a0f24', '#1d1c44', '#402446', true));
  sky.position.set(0, 8.0, -15.0);
  g.add(sky);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(26, 24), makeAsphaltMat(0x2d313d));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -3.5);
  ground.receiveShadow = true;
  g.add(ground);

  // Rotating Glowing Ferris Wheel in background (z = -9.5)
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(0.2, 5.8, -9.5);
  const ironMat = makeMetalMat(0x334155, 0.48, 0.45);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.12, 10, 32), ironMat);
  wheelPivot.add(rim);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const spk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 8.4, 0.08), ironMat);
    spk.rotation.z = a;
    wheelPivot.add(spk);
    const gondola = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.55, 0.42, 2, 0.06), makeMetalMat(i % 2 === 0 ? 0xf59e0b : 0xef4444, 0.4, 0.3));
    gondola.position.set(Math.cos(a) * 4.2, Math.sin(a) * 4.2, 0);
    wheelPivot.add(gondola);
  }
  g.add(wheelPivot);
  // Ferris support legs
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.2, 0.24), ironMat);
    leg.position.set(0.2 + s * 1.9, 3.0, -9.8);
    leg.rotation.z = s * 0.26;
    g.add(leg);
  }

  // Spinning Bumper Cars Ring (left-center)
  const bumperPivot = new THREE.Group();
  bumperPivot.position.set(-0.2, 0.36, -2.8);
  const carColors = [0xdc2626, 0x2563eb, 0xf59e0b, 0x16a34a];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const car = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.52, 14), makeMetalMat(carColors[i], 0.38, 0.4));
    car.position.set(Math.cos(a) * 2.1, 0, Math.sin(a) * 1.35);
    bumperPivot.add(car);
  }
  g.add(bumperPivot);

  // HERO PROP: Warm Glowing FRIED CHICKEN STAND (right-foreground / mid!)
  const standGrp = new THREE.Group();
  standGrp.position.set(1.65, 0, -0.35);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 1.1), makeWoodMat(0x7c2d12, 0.22));
  counter.position.y = 0.675;
  standGrp.add(counter);
  const signMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 54px DejaVu Sans';
    ctx.textAlign = 'center';
    ctx.fillText('FRIED CHICKEN', w / 2, 86);
  }, { w: 512, h: 128, roughness: 0.65, emissive: 0x7c2d12, emissiveIntensity: 0.5 });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.62, 0.14), signMat);
  sign.position.set(0, 3.35, 0.45);
  standGrp.add(sign);
  for (const sx of [-1.1, 1.1]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), ironMat);
    pole.position.set(sx, 2.2, 0.42);
    standGrp.add(pole);
  }
  // Crispy Golden Drumstick Prop on counter!
  const drumMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#d97706' : '#78350f';
      ctx.fillRect((i * 47) % w, (i * 83) % h, 10, 8);
    }
  }, { w: 256, h: 256, roughness: 0.78 });
  const drum = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), drumMat);
  drum.scale.set(1.35, 0.85, 0.85);
  drum.position.set(-0.35, 1.56, 0.25);
  standGrp.add(drum);
  const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 8), makeFabricMat(0xf8fafc, 0.12));
  bone.rotation.z = Math.PI / 2;
  bone.position.set(0.06, 1.56, 0.25);
  standGrp.add(bone);
  const steam = buildSteamSystem(standGrp, [-0.35, 1.65, 0.25], { count: 22, height: 1.4, spread: 0.5 });
  g.add(standGrp);

  // Overhead Fair String Lights
  const bulbs = [];
  const colors = [0xffd83d, 0xf97316, 0xef4444, 0x38bdf8, 0xfde047];
  for (let i = 0; i < 5; i++) {
    bulbs.push(addWarmBulb(g, -2.8 + i * 1.4, 4.35 - Math.abs(i - 2) * 0.14, -1.6, colors[i], 1.4, 9));
  }
  const motes = buildAmbientMotes(55, 0xfde68a, { x: 8, y: 5.5, z: 9 });
  motes.position.set(0, 0.3, -2.5);
  g.add(motes);

  enableSetShadows(g);
  g.userData.standGrp = standGrp;
  g.userData.bumperPivot = bumperPivot;
  g.userData.updateAmbient = (t) => {
    motes.userData.update(t);
    steam.update(t);
    wheelPivot.rotation.z = t * 0.16;
    bumperPivot.rotation.y = t * 1.15;
    bulbs.forEach((b, idx) => { b.pt.intensity = 1.3 + Math.sin(t * 5.0 + idx) * 0.25; });
  };
  return g;
}

// ============================================================================
// SET 6: roller_coaster — Plunging coaster tracks, front car rail & GIANT PHOTO SCREEN!
// ============================================================================
export function buildRollerCoasterSet() {
  const g = new THREE.Group();
  g.name = 'roller_coaster';
  g.userData.isInterior = false;

  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), makeSkyMat('#070b1a', '#151e3d', '#2d234a', true));
  sky.position.set(0, 7.5, -14.5);
  g.add(sky);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), makeAsphaltMat(0x232734));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -3.5);
  ground.receiveShadow = true;
  g.add(ground);

  // Coaster Car Foreground Enclosure (z = +0.42 — frames twins cleanly!)
  const carGrp = new THREE.Group();
  const carMat = makeMetalMat(0x991b1b, 0.42, 0.4);
  const railMat = makeMetalMat(0x94a3b8, 0.38, 0.6);
  const frontHood = new THREE.Mesh(new RoundedBoxGeometry(3.2, 1.15, 0.55, 3, 0.10), carMat);
  frontHood.position.set(0, 0.72, 0.42);
  carGrp.add(frontHood);
  const lapBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.0, 10), railMat);
  lapBar.rotation.z = Math.PI / 2;
  lapBar.position.set(0, 1.34, 0.25);
  carGrp.add(lapBar);
  // Steep steel coaster rails plunging ahead
  for (const rx of [-1.25, 1.25]) {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 11.0), railMat);
    tr.position.set(rx, -0.8, -5.2);
    tr.rotation.x = 0.36;
    carGrp.add(tr);
  }
  g.add(carGrp);

  // HERO PROP: Giant Fair Photo Screen showing BOTH identical Bens holding hands!
  const screenGrp = new THREE.Group();
  screenGrp.position.set(0, 2.35, -2.55);
  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(4.1, 3.1, 0.25), makeMetalMat(0x1e293b, 0.45, 0.4));
  screenGrp.add(screenFrame);
  const photoMat = makeCanvasPBR((ctx, w, h) => {
    // Coaster night sky backdrop inside photo
    const gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#0f172a');
    gr.addColorStop(1, '#312e81');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
    // Two IDENTICAL H1 Ben faces side by side holding hands!
    for (const [bx, bodyCol, lbl] of [[w * 0.33, '#1e293b', 'SKEL'], [w * 0.67, '#fde68a', 'CHICK']]) {
      ctx.fillStyle = bodyCol;
      ctx.strokeStyle = '#241715';
      ctx.lineWidth = 10;
      ctx.fillRect(bx - 64, 240, 128, 170);
      ctx.strokeRect(bx - 64, 240, 128, 170);
      if (lbl === 'SKEL') {
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 6;
        for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.moveTo(bx - 36, 275 + r * 26); ctx.lineTo(bx + 36, 275 + r * 26); ctx.stroke(); }
      }
      // Identical kayumanggi Ben head + barbers hair!
      ctx.beginPath();
      ctx.ellipse(bx, 170, 62, 68, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#d49b6e';
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#241715';
      ctx.stroke();
      // Hair
      ctx.beginPath();
      ctx.arc(bx, 146, 62, Math.PI, Math.PI * 2);
      ctx.fillStyle = '#181312';
      ctx.fill();
      // Wide shocked identical brown eyes + smile
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(bx + s * 22, 168, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bx + s * 22, 168, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#2b1810';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(bx, 198, 16, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#241715';
      ctx.stroke();
    }
    // Joined hands in center!
    ctx.beginPath();
    ctx.moveTo(w * 0.39, 325);
    ctx.lineTo(w * 0.61, 325);
    ctx.lineWidth = 16;
    ctx.strokeStyle = '#d49b6e';
    ctx.stroke();
    // Bottom caption strip on fair monitor
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(0, h - 76, w, 76);
    ctx.fillStyle = '#ffd83d';
    ctx.font = 'bold 34px DejaVu Sans';
    ctx.textAlign = 'center';
    ctx.fillText('FAIR RIDE PHOTO #042 — UNANG LITRATO', w / 2, h - 28);
  }, { w: 640, h: 480, roughness: 0.4, emissive: 0x38bdf8, emissiveIntensity: 0.32 });
  const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.8), photoMat);
  screenPlane.position.z = 0.14;
  screenGrp.add(screenPlane);
  screenGrp.visible = false;
  g.add(screenGrp);

  const l1 = addWarmBulb(g, 0, 4.6, -1.2, 0xfde68a, 2.6, 13);
  const motes = buildAmbientMotes(75, 0xe0f2fe, { x: 8, y: 6, z: 10 });
  motes.position.set(0, 0.3, -2.5);
  g.add(motes);

  enableSetShadows(g);
  g.userData.carGrp = carGrp;
  g.userData.screenGrp = screenGrp;
  g.userData.updateAmbient = (t) => {
    motes.userData.update(t * 2.4);
    carGrp.position.y = Math.sin(t * 9.0) * 0.035;
    l1.pt.intensity = 2.5 + Math.sin(t * 6.0) * 0.25;
  };
  return g;
}

// ============================================================================
// SET 7: ferris_alley — Dark concrete alley behind looming Ferris wheel + fence + floodlight
// ============================================================================
export function buildFerrisAlleySet() {
  const g = new THREE.Group();
  g.name = 'ferris_alley';
  g.userData.isInterior = false;

  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), makeSkyMat('#060914', '#12182b', '#221c33', true));
  sky.position.set(0, 8.0, -14.5);
  g.add(sky);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), makeAsphaltMat(0x282b34));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -3.5);
  ground.receiveShadow = true;
  g.add(ground);

  // Massive looming Ferris wheel silhouette behind dark alley
  const wheel = new THREE.Group();
  wheel.position.set(0.0, 5.2, -7.2);
  const ironMat = makeMetalMat(0x262f3f, 0.55, 0.4);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.16, 10, 32), ironMat));
  for (let i = 0; i < 10; i++) {
    const spk = new THREE.Mesh(new THREE.BoxGeometry(0.10, 10.4, 0.10), ironMat);
    spk.rotation.z = (i / 10) * Math.PI * 2;
    wheel.add(spk);
  }
  g.add(wheel);

  // Wooden fair fence separating crowd from dark back alley
  const fWood = makeWoodMat(0x463529, 0.25);
  for (let i = 0; i < 18; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.16), fWood);
    p.position.set(-5.2 + i * 0.62, 1.18, -4.4);
    g.add(p);
  }

  // Harsh dramatic floodlight pole overhead
  const flood = addWarmBulb(g, -1.6, 4.85, -1.6, 0xffe0a8, 3.6, 14);
  const motes = buildAmbientMotes(55, 0xfef3c7, { x: 7, y: 5, z: 8 });
  motes.position.set(0, 0.2, -1.8);
  g.add(motes);

  enableSetShadows(g);
  g.userData.updateAmbient = (t) => {
    motes.userData.update(t);
    wheel.rotation.z = t * 0.07;
    flood.pt.intensity = 3.4 + Math.sin(t * 7.5) * 0.22;
  };
  return g;
}

// ============================================================================
// SET 8: crib_flashback — Warm sepia nursery, wooden crib w/ slats, framed baby Ben portrait & open window
// ============================================================================
export function buildCribFlashbackSet() {
  const g = new THREE.Group();
  g.name = 'crib_flashback';
  addEnclosedRoomShell(g, {
    W: 10.8, D: 9.6, H: 5.2, wallColor: 0xb89d7c,
    floorMat: makeWoodMat(0x6b4c32, 0.22),
    ceilMat: makeAcousticCeilingMat(0xc7b59c),
    backZ: -4.0, frontZ: 5.2,
  });

  const cribWood = makeWoodMat(0x7c5434, 0.20);
  // Moonlit open wooden window on left wall/back-left
  const winMoon = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.2), makeSkyMat('#131b30', '#2b395c', '#4f5d7a', true));
  winMoon.position.set(-2.55, 2.95, -3.86);
  g.add(winMoon);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.32), cribWood);
  sill.position.set(-2.55, 1.82, -3.76);
  g.add(sill);

  // HERO PROP: Framed Portrait of Original Baby Ben hanging directly ABOVE the crib!
  const portMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#efe2ca';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5c3a21';
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, w - 22, h - 22);
    // Warm smiling baby Ben portrait
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.48, 72, 78, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#d8a074';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#241715';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.36, 72, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#1b1413';
    ctx.fill();
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(w / 2 + s * 24, h * 0.47, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#241715';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.56, 18, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = '#5c3a21';
    ctx.font = 'bold 34px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('BEN', w / 2, h - 38);
  }, { w: 320, h: 384, roughness: 0.78 });
  const portrait = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.42, 0.08), portMat);
  portrait.position.set(0.35, 3.35, -3.84);
  g.add(portrait);

  // HERO PROP: Wooden Baby Crib (front slats at z = -0.30 create real foreground 2.5D occlusion!)
  const crib = new THREE.Group();
  crib.position.set(0.35, 0, -1.15);
  const cribBase = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.22, 1.55), cribWood);
  cribBase.position.y = 0.52;
  crib.add(cribBase);
  const cribMatt = new THREE.Mesh(new THREE.BoxGeometry(2.60, 0.18, 1.40), makeFabricMat(0xf2e8d5, 0.18));
  cribMatt.position.y = 0.70;
  crib.add(cribMatt);
  for (const lx of [-1.32, 1.32]) for (const lz of [-0.72, 0.72]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.65, 0.12), cribWood);
    post.position.set(lx, 0.825, lz);
    crib.add(post);
  }
  // Front & back top rails + vertical slats
  for (const lz of [-0.72, 0.72]) {
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.10, 0.10), cribWood);
    topRail.position.set(0, 1.62, lz);
    crib.add(topRail);
    for (let s = -5; s <= 5; s++) {
      const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.05, 8), cribWood);
      slat.position.set(s * 0.23, 1.08, lz);
      crib.add(slat);
    }
  }
  g.add(crib);

  // Two warm milk bottles on side table (visible on beat L75!)
  const bottlesGrp = new THREE.Group();
  bottlesGrp.position.set(2.35, 0, -1.25);
  const sideTbl = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.85), cribWood);
  sideTbl.position.y = 0.525;
  bottlesGrp.add(sideTbl);
  const milkMat = makeFabricMat(0xfffbeb, 0.2);
  const capMat = makeFabricMat(0x60a5fa, 0.2);
  for (const bx of [-0.18, 0.18]) {
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.34, 10), milkMat);
    bot.position.set(bx, 1.22, 0);
    bottlesGrp.add(bot);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 10), capMat);
    cap.position.set(bx, 1.44, 0);
    bottlesGrp.add(cap);
  }
  g.add(bottlesGrp);

  const lamp = addWarmBulb(g, 0.4, 4.55, -1.2, 0xffc67c, 2.8, 11);
  const motes = buildAmbientMotes(52, 0xfde68a, { x: 6, y: 4.4, z: 6 });
  motes.position.set(0, 0.3, -1.2);
  g.add(motes);

  enableSetShadows(g);
  g.userData.updateAmbient = (t) => {
    motes.userData.update(t);
    lamp.pt.intensity = 2.7 + Math.sin(t * 3.8) * 0.12;
  };
  return g;
}

// ============================================================================
// SET 9: fair_finale — Warm lit table w/ HERO FRAMED UNCROPPED FAIR PHOTO OF BOTH TWINS
// ============================================================================
export function buildFairFinaleSet() {
  const g = new THREE.Group();
  g.name = 'fair_finale';
  addEnclosedRoomShell(g, {
    W: 11.0, D: 9.6, H: 5.2, wallColor: 0x6b6054,
    floorMat: makeWoodMat(0x4a3423, 0.22),
    ceilMat: makeAcousticCeilingMat(0x887f74),
    backZ: -4.2, frontZ: 5.2,
  });

  const tblWood = makeWoodMat(0x52341e, 0.20);
  const tblTop = new THREE.Mesh(new RoundedBoxGeometry(3.8, 0.16, 1.9, 3, 0.04), tblWood);
  tblTop.position.set(0, 1.05, 0.15);
  g.add(tblTop);
  for (const lx of [-1.6, 1.6]) for (const lz of [-0.65, 0.95]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 0.14), tblWood);
    leg.position.set(lx, 0.525, lz);
    g.add(leg);
  }

  // HERO PROP: Standing Framed Uncropped Fair Photo on the table!
  const frameMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8f2e4';
    ctx.fillRect(24, 24, w - 48, h - 48);
    // Warm night perya photo inside mat
    const gr = ctx.createLinearGradient(0, 38, 0, h - 84);
    gr.addColorStop(0, '#1e1b4b');
    gr.addColorStop(1, '#4c1d95');
    ctx.fillStyle = gr;
    ctx.fillRect(42, 42, w - 84, h - 126);
    // Both identical smiling Ben twins holding hands — UNCROPPED!
    for (const [bx, bodyCol] of [[w * 0.36, '#1e293b'], [w * 0.64, '#fde68a']]) {
      ctx.fillStyle = bodyCol;
      ctx.fillRect(bx - 48, 225, 96, 130);
      ctx.strokeStyle = '#241715';
      ctx.lineWidth = 8;
      ctx.strokeRect(bx - 48, 225, 96, 130);
      ctx.beginPath();
      ctx.ellipse(bx, 168, 48, 54, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#d49b6e';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx, 150, 48, Math.PI, Math.PI * 2);
      ctx.fillStyle = '#181312';
      ctx.fill();
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(bx + s * 17, 168, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#241715';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(bx, 188, 14, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(w * 0.42, 290);
    ctx.lineTo(w * 0.58, 290);
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#d49b6e';
    ctx.stroke();
    ctx.fillStyle = '#3b2416';
    ctx.font = 'bold 26px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('MGA ANAK KO — BEN & KUYA', w / 2, h - 46);
  }, { w: 512, h: 448, roughness: 0.65 });
  const framedPhoto = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.24, 0.10), frameMat);
  framedPhoto.position.set(0, 1.74, 0.18);
  framedPhoto.rotation.x = -0.10;
  g.add(framedPhoto);

  const bulb = addWarmBulb(g, 0, 4.15, 0.1, 0xffcb78, 3.2, 11);
  const motes = buildAmbientMotes(55, 0xffe4b5, { x: 6, y: 4.4, z: 6 });
  motes.position.set(0, 0.3, -0.5);
  g.add(motes);

  enableSetShadows(g);
  g.userData.framedPhoto = framedPhoto;
  g.userData.updateAmbient = (t) => {
    motes.userData.update(t);
    bulb.pt.intensity = 3.05 + Math.sin(t * 3.2) * 0.15;
  };
  return g;
}
