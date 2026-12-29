/**
 * Earl Studio (3D Vertical Slice) — Connected 3-Lot 3D Storybook Block Engine (`city3d_stage.js`)
 *
 * Aesthetic: Warm, clean, simple-yet-detailed Kuwentong-style Storybook Matte 3D
 *   - Soft warm sage/cream walls, warm wood planks, beveled furniture, leafy potted plants
 *   - ZERO harsh photorealistic grime, ZERO snow dots, ZERO watermelon spheres, ZERO stickmen
 *   - Locked H1_p1p4_bold 3-angle characters fit seamlessly inside the real walkable 3D space!
 *
 * Connected Real 3D Manila Street Block Geography (Meters):
 *   Lot 1 — CAFE_INT     (z = -5.5 to -0.5) : Kape sa Kanto interior + counter + hinged glass door at z = -0.5
 *   Lot 2 — STREET_EXT   (z = -0.5 to +9.5) : Sidewalks + raised curbs + Manila asphalt road + Meralco poles + ph_jeepney.glb
 *   Lot 3 — TAPSILOG_EXT (z = +9.5 to +14.5): Kuya's Tapsilogan stall + dining table + ph_tapsilog_plate.glb physically ACROSS the road!
 *   -> Turning the camera 180 deg from Lot 3 (z=+11.0 looking toward -Z) naturally films Lot 2 road + Lot 1 Kape sa Kanto storefront!
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { GLTFLoader } from '../../../../../engine/web/vendor/GLTFLoader.js';
import { DRACOLoader } from '../../../../../engine/web/vendor/DRACOLoader.js';
import { makeCanvasPBR } from './env_25d_helpers.js';

const _gltfLoader = new GLTFLoader();
const _dracoLoader = new DRACOLoader();
_dracoLoader.setDecoderPath('../../../../engine/web/vendor/draco/');
_gltfLoader.setDRACOLoader(_dracoLoader);

export async function loadHeroGlbWithMeta(assetId, baseUrl = '../../assets/city3d/hero/') {
  const [gltf, metaRes] = await Promise.all([
    _gltfLoader.loadAsync(`${baseUrl}${assetId}.glb`),
    fetch(`${baseUrl}${assetId}.meta.json`),
  ]);
  const meta = await metaRes.json();
  const root = gltf.scene;
  root.name = assetId;
  root.userData.meta = meta;
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return { root, meta };
}

/**
 * Clean warm storybook matte textures (subtle organic warmth, zero photoreal grime, zero flat solid fills!)
 */
function makeStorybookWallMat(baseHex = '#dfd4bc', shadeHex = '#d1c3a5') {
  return makeCanvasPBR((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, baseHex);
    g.addColorStop(1, shadeHex);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92,74,52,0.04)' : 'rgba(255,250,238,0.05)';
      ctx.fillRect((i * 73) % w, (i * 97) % h, 6, 4);
    }
  }, { w: 512, h: 512, roughness: 0.88, bumpScale: 0.008 });
}

function makeStorybookWoodPlankMat(baseHex = '#9c6e46', lineHex = '#6e4a2c') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const plankH = 64;
    for (let y = 0; y < h; y += plankH) {
      ctx.fillStyle = (y / plankH) % 2 === 0 ? 'rgba(255,244,224,0.06)' : 'rgba(60,36,18,0.07)';
      ctx.fillRect(0, y, w, plankH);
      ctx.fillStyle = lineHex;
      ctx.fillRect(0, y, w, 3);
      const seamX = ((y / plankH) * 197 + 80) % w;
      ctx.fillRect(seamX, y, 3, plankH);
    }
  }, { w: 512, h: 512, roughness: 0.72, bumpScale: 0.012 });
}

function makeStorybookAsphaltMat() {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#535861';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(32,36,42,0.14)' : 'rgba(130,136,146,0.10)';
      ctx.fillRect((i * 67) % w, (i * 113) % h, 4, 4);
    }
    // Crisp soft dashed Manila center road stripe
    ctx.fillStyle = '#e5cf7c';
    for (let x = 24; x < w; x += 128) {
      ctx.fillRect(x, h * 0.48, 72, 16);
    }
  }, { w: 512, h: 512, roughness: 0.90, bumpScale: 0.015 });
}

function makeStorybookSidewalkMat() {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#b9b4a8';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = 'rgba(72,68,62,0.08)';
      ctx.fillRect((i * 89) % w, (i * 53) % h, 5, 5);
    }
    ctx.strokeStyle = 'rgba(72,68,62,0.34)';
    ctx.lineWidth = 4;
    for (let x = 0; x < w; x += 128) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
  }, { w: 512, h: 512, roughness: 0.88, bumpScale: 0.012 });
}

function makeChalkboardMat(title = 'KAPE SA KANTO') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#252c28';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6a472a';
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, w - 22, h - 22);
    ctx.fillStyle = '#f5ecd9';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w * 0.5, 96);
    ctx.fillStyle = 'rgba(245,236,217,0.84)';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ICED LATTE ............. P95', 56, 178);
    ctx.fillText('AMERICANO .............. P80', 56, 232);
    ctx.fillText('SPANISH LATTE ......... P110', 56, 286);
    ctx.fillText('CARAMEL MACCHIATO ..... P115', 56, 340);
  }, { w: 512, h: 420, roughness: 0.86, clamp: true });
}

function makeStorefrontSignMat(text = 'KAPE SA KANTO') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#3b2517';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#dfba74';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#fff5e0';
    ctx.font = 'bold 62px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, w * 0.5, h * 0.64);
  }, { w: 768, h: 144, roughness: 0.70, clamp: true });
}

/**
 * Real leafy potted tropical plant (curved blade leaves in terracotta pot — NEVER spheres!)
 */
function buildStorybookPottedPlant(scale = 1.0) {
  const grp = new THREE.Group();
  grp.name = 'storybook_potted_plant';
  const potMat = new THREE.MeshStandardMaterial({ color: 0xb6603c, roughness: 0.82 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b7844, roughness: 0.65, side: THREE.DoubleSide });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.30, 18), potMat);
  pot.position.y = 0.15;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 8, 20), potMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.295;
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.165, 16), soilMat);
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.285;
  grp.add(pot, rim, soil);

  // Curved tropical monstera/fern frond leaves
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.12, 0.16, 0.08, 0.38);
  shape.quadraticCurveTo(0.0, 0.48, 0.0, 0.50);
  shape.quadraticCurveTo(0.0, 0.48, -0.08, 0.38);
  shape.quadraticCurveTo(-0.12, 0.16, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(shape, 8);

  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const tilt = 0.32 + (i % 3) * 0.22;
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(Math.cos(a) * 0.04, 0.28, Math.sin(a) * 0.04);
    leaf.rotation.set(tilt, a, 0);
    leaf.scale.setScalar(0.85 + (i % 2) * 0.22);
    grp.add(leaf);
  }
  grp.scale.setScalar(scale);
  return grp;
}

/**
 * Cozy storybook woven rug (Kuwentong Barbero floor warmth!)
 */
function buildStorybookRug(w = 2.8, d = 1.6) {
  const mat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#9e3c2e';
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = '#ead9b8';
    ctx.lineWidth = 18;
    ctx.strokeRect(24, 24, cw - 48, ch - 48);
    ctx.strokeStyle = '#d49a4a';
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 48, cw - 96, ch - 96);
  }, { w: 512, h: 256, roughness: 0.94, clamp: true });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.008;
  m.name = 'cafe_rug';
  return m;
}

/**
 * Cozy round analog wall clock + warm hanging pendant lamp
 */
function buildStorybookWallClock() {
  const mat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#f5efe0';
    ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.46, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a281d';
    ctx.lineWidth = 18;
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(w / 2 + Math.cos(a) * w * 0.34, h / 2 + Math.sin(a) * h * 0.34);
      ctx.lineTo(w / 2 + Math.cos(a) * w * 0.40, h / 2 + Math.sin(a) * h * 0.40);
      ctx.lineWidth = 8;
      ctx.stroke();
    }
    // 7:00 hands
    ctx.strokeStyle = '#241715';
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(w / 2, h / 2); ctx.lineTo(w / 2, h * 0.22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w / 2, h / 2); ctx.lineTo(w * 0.36, h * 0.68); ctx.stroke();
  }, { w: 256, h: 256, roughness: 0.62, clamp: true });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 28), mat);
  mesh.rotation.x = Math.PI / 2;
  mesh.name = 'wall_clock';
  return mesh;
}

function buildStorybookPendantLamp(x, y, z) {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2c2926, roughness: 0.55, metalness: 0.4 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.65, 8), darkMat);
  cord.position.y = 0.32;
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 20, 1, true), darkMat);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 10), glowMat);
  bulb.position.y = -0.06;
  grp.add(cord, shade, bulb);
  return grp;
}

/**
 * Sky dome with 4 clean storybook Act moods (Overcast, Starry Midnight + Moon, Golden Hour, Bright Morning)
 */
function buildStorybookSkyDome() {
  const presets = {};
  const makeTex = (drawFn) => {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    drawFn(c.getContext('2d'), 1024, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  presets.ACT1_OVERCAST_EMPTY = makeTex((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#8ba0b5'); g.addColorStop(0.55, '#becbd6'); g.addColorStop(1, '#dce2e6');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  presets.ACT2_MIDNIGHT_AMBER_INDIGO = makeTex((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0c1530'); g.addColorStop(0.6, '#182852'); g.addColorStop(1, '#263254');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // Crisp Kuwentong-style twinkling stars + warm full moon!
    ctx.fillStyle = 'rgba(255,250,224,0.85)';
    for (let i = 0; i < 160; i++) {
      ctx.beginPath();
      ctx.arc((i * 137) % w, (i * 53) % (h * 0.65), 1.4 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f8f0cf';
    ctx.beginPath(); ctx.arc(w * 0.72, h * 0.24, 28, 0, Math.PI * 2); ctx.fill();
  });
  presets.ACT3_GOLDEN_SUNBEAM = makeTex((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#e39a58'); g.addColorStop(0.52, '#f7cb88'); g.addColorStop(1, '#ffebc2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  presets.ACT4_BRIGHT_MORNING = makeTex((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6baae0'); g.addColorStop(0.55, '#a8d4f2'); g.addColorStop(1, '#e8f4fc');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  const mat = new THREE.MeshBasicMaterial({ map: presets.ACT1_OVERCAST_EMPTY, side: THREE.BackSide, depthWrite: false });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(42, 24, 16), mat);
  dome.name = 'storybook_sky_dome';
  dome.userData.setActMood = (actKey) => {
    mat.map = presets[actKey] || presets.ACT1_OVERCAST_EMPTY;
    mat.needsUpdate = true;
  };
  return dome;
}

/**
 * Build a visual 1.70m human reference + red solid collider wireframe + green sockets + blue axis
 * for Gate-1 Scale & Collider Verification Cards!
 */
export function buildScaleColliderCardGroup(heroObj, meta) {
  const grp = new THREE.Group();
  grp.name = `card_${meta.asset_id}`;
  grp.add(heroObj);

  // 1. Red wireframe solid collider_aabb_m
  const aabb = meta.collider_aabb_m;
  const sx = aabb.size_m[0], sy = aabb.size_m[1], sz = aabb.size_m[2];
  const cx = 0.5 * (aabb.min[0] + aabb.max[0]);
  const cy = 0.5 * (aabb.min[1] + aabb.max[1]);
  const cz = 0.5 * (aabb.min[2] + aabb.max[2]);
  const boxGeo = new THREE.BoxGeometry(sx, sy, sz);
  const redWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(boxGeo),
    new THREE.LineBasicMaterial({ color: 0xff2a2a })
  );
  redWire.position.set(cx, cy, cz);
  grp.add(redWire);

  // 2. Green socket spheres
  const sockMat = new THREE.MeshBasicMaterial({ color: 0x22ee55 });
  for (const [sk, pt] of Object.entries(meta.sockets || {})) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), sockMat);
    sp.position.set(pt[0], pt[1], pt[2]);
    sp.name = `socket_${sk}`;
    grp.add(sp);
  }

  // 3. Blue hinge_axis / spin_axis arrow
  for (const mech of Object.values(meta.mechanisms || {})) {
    const axis = mech.hinge_axis || mech.spin_axis;
    const pivot = mech.hinge_pivot || [cx, cy, cz];
    if (axis) {
      const arrow = new THREE.ArrowHelper(
        new THREE.Vector3(axis[0], axis[1], axis[2]).normalize(),
        new THREE.Vector3(pivot[0], pivot[1], pivot[2]),
        0.75,
        0x2288ff,
        0.16,
        0.10
      );
      grp.add(arrow);
    }
  }

  // 4. Neutral 1.70m human reference dummy placed cleanly to the left of the asset
  const humanRef = new THREE.Group();
  humanRef.name = 'human_ref_170cm';
  const refMat = new THREE.MeshStandardMaterial({ color: 0x7d8a9a, roughness: 0.75 });
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.10, 0.82, 14), refMat);
  legs.position.y = 0.41;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.56, 14), refMat);
  torso.position.y = 1.10;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), refMat);
  head.position.y = 1.56;
  humanRef.add(legs, torso, head);
  humanRef.position.set(aabb.min[0] - 0.65, 0, 0);
  grp.add(humanRef);

  return grp;
}

/**
 * Build the COMPLETE Physically Connected 3-Lot 3D Manila Street Block!
 */
export async function buildConnectedManilaBlock3D(scene, guard) {
  const block = new THREE.Group();
  block.name = 'manila_3lot_block';
  scene.add(block);

  const sky = buildStorybookSkyDome();
  block.add(sky);

  // Load all 5 Blender-authored Draco GLBs + .meta.json contracts in parallel!
  const [jeepney, tapsiPlate, tapsiStall, cafeCounter, glassDoor] = await Promise.all([
    loadHeroGlbWithMeta('ph_jeepney'),
    loadHeroGlbWithMeta('ph_tapsilog_plate'),
    loadHeroGlbWithMeta('ph_tapsilogan_stall'),
    loadHeroGlbWithMeta('cafe_counter'),
    loadHeroGlbWithMeta('hinged_glass_door'),
  ]);

  const wallMat = makeStorybookWallMat('#e4d7be', '#d3c2a2');
  const woodFloorMat = makeStorybookWoodPlankMat('#996c45', '#6b472a');
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4b301c, roughness: 0.78 });
  const asphaltMat = makeStorybookAsphaltMat();
  const sidewalkMat = makeStorybookSidewalkMat();
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x9d988e, roughness: 0.90 });

  // =========================================================================
  // LOT 1: CAFE_INT ("Kape sa Kanto" — z = -5.5 to -0.5, storefront faces +Z road!)
  // =========================================================================
  const cafeFloor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.2), woodFloorMat);
  cafeFloor.rotation.x = -Math.PI / 2;
  cafeFloor.position.set(0, 0, -3.1);
  cafeFloor.receiveShadow = true;
  block.add(cafeFloor);
  const cafeRug = buildStorybookRug(2.6, 1.5);
  cafeRug.position.set(-0.2, 0.008, -1.55);
  block.add(cafeRug);

  // Back wall (-Z), Left wall (-X), Right wall (+X), Warm ceiling + beams
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.4, 0.18), wallMat);
  backWall.position.set(0, 1.7, -5.65);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.4, 5.2), wallMat);
  leftWall.position.set(-3.55, 1.7, -3.1);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.4, 5.2), wallMat);
  rightWall.position.set(3.55, 1.7, -3.1);
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.16, 5.4), makeStorybookWallMat('#d2c4aa', '#c2b296'));
  ceiling.position.set(0, 3.45, -3.1);
  block.add(backWall, leftWall, rightWall, ceiling);

  // Storefront wall at z = -0.5 with REAL open doorway (x = 1.1..2.2) & big picture window (x = -2.8..+0.9)!
  const frontTopHeader = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.98, 0.18), wallMat);
  frontTopHeader.position.set(0, 2.90, -0.50);
  const frontLowKnee = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.85, 0.18), wallMat);
  frontLowKnee.position.set(-0.95, 0.425, -0.50);
  const frontLeftPier = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.42, 0.18), wallMat);
  frontLeftPier.position.set(-3.18, 1.21, -0.50);
  const frontRightPier = new THREE.Mesh(new THREE.BoxGeometry(1.30, 2.42, 0.18), wallMat);
  frontRightPier.position.set(2.90, 1.21, -0.50);
  const frontMidMullion = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.42, 0.20), darkWoodMat);
  frontMidMullion.position.set(1.02, 1.21, -0.50);
  block.add(frontTopHeader, frontLowKnee, frontLeftPier, frontRightPier, frontMidMullion);

  // Real exterior "KAPE SA KANTO" wooden awning signboard above the storefront (visible in 180-deg reverse shot!)
  const cafeExtSign = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.68, 0.12), makeStorefrontSignMat('KAPE SA KANTO'));
  cafeExtSign.position.set(-0.1, 3.05, -0.34);
  const cafeAwning = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.10, 1.15), new THREE.MeshStandardMaterial({ color: 0x6b3e24, roughness: 0.82 }));
  cafeAwning.position.set(0, 2.66, 0.08);
  cafeAwning.rotation.x = 0.22;
  block.add(cafeExtSign, cafeAwning);

  // Real Blender Hinged Glass Door at doorway opening (x = 1.10, z = -0.50)
  const doorPivot = new THREE.Group();
  doorPivot.name = 'hinged_glass_door_pivot';
  doorPivot.position.set(1.10, 0.0, -0.50);
  doorPivot.add(glassDoor.root);
  block.add(doorPivot);

  // Real Blender Cafe Counter + Dual-Group Espresso Machine inside Lot 1 (z = -3.15)
  cafeCounter.root.position.set(-0.15, 0.0, -3.15);
  block.add(cafeCounter.root);

  // Interior Details (Zero Neglect!): Chalkboard Menu, Round Wall Clock, Potted Leafy Plants, Hanging Lamps
  const chalk = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.18, 0.05), makeChalkboardMat('KAPE SA KANTO'));
  chalk.position.set(-1.35, 2.02, -5.52);
  const clock = buildStorybookWallClock();
  clock.position.set(-2.55, 2.42, -5.52);
  const p1 = buildStorybookPottedPlant(1.15); p1.position.set(-2.85, 0, -4.65);
  const p2 = buildStorybookPottedPlant(0.95); p2.position.set(2.85, 0, -4.65);
  const p3 = buildStorybookPottedPlant(1.05); p3.position.set(-2.60, 0, 0.45);
  block.add(chalk, clock, p1, p2, p3);
  block.add(buildStorybookPendantLamp(-0.9, 2.75, -3.15));
  block.add(buildStorybookPendantLamp(0.8, 2.75, -3.15));

  // =========================================================================
  // LOT 2: STREET_EXT (Manila Sidewalks + Asphalt Road + Meralco Poles + Jeepney!)
  // =========================================================================
  const cafeSidewalk = new THREE.Mesh(new THREE.BoxGeometry(22, 0.14, 2.3), sidewalkMat);
  cafeSidewalk.position.set(0, -0.075, 0.65);
  const curbNorth = new THREE.Mesh(new THREE.BoxGeometry(22, 0.18, 0.22), curbMat);
  curbNorth.position.set(0, -0.06, 1.85);
  const asphaltRoad = new THREE.Mesh(new THREE.PlaneGeometry(22, 6.2), asphaltMat);
  asphaltRoad.rotation.x = -Math.PI / 2;
  asphaltRoad.position.set(0, -0.14, 5.00);
  const curbSouth = new THREE.Mesh(new THREE.BoxGeometry(22, 0.18, 0.22), curbMat);
  curbSouth.position.set(0, -0.06, 8.15);
  const tapsiSidewalk = new THREE.Mesh(new THREE.BoxGeometry(22, 0.14, 4.2), sidewalkMat);
  tapsiSidewalk.position.set(0, -0.07, 10.35);
  block.add(cafeSidewalk, curbNorth, asphaltRoad, curbSouth, tapsiSidewalk);

  // Meralco Concrete Utility Poles + Overhead Wires
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x8c8a84, roughness: 0.90 });
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x222226 });
  for (const px of [-4.6, 4.6]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 6.4, 12), poleMat);
    pole.position.set(px, 3.1, 1.65);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.10, 0.10), darkWoodMat);
    arm.position.set(px, 5.65, 1.65);
    block.add(pole, arm);
  }
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 9.4, 6), wireMat);
  wire.rotation.z = Math.PI / 2;
  wire.position.set(0, 5.62, 1.65);
  block.add(wire);

  // Real Blender Filipino Jeepney parked/driving along Lot 2 road (z = 3.25)
  jeepney.root.position.set(0.35, -0.14, 3.25);
  block.add(jeepney.root);

  // Apply crisp Canvas2D Filipino decals onto Blender GLB signage meshes (guaranteed crisp even without PIL in Blender!)
  const tapsiBannerMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#cc2c24';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f8d248';
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.fillStyle = '#ffe45c';
    ctx.font = 'bold 92px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("KUYA'S TAPSILOG", w * 0.5, 132);
    ctx.fillStyle = '#fff8e8';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('TAPSILOG P85  ·  LONGSILOG  ·  TOCILOG  ·  UNLI SABAW', w * 0.5, 224);
  }, { w: 1024, h: 300, roughness: 0.68, clamp: true });
  tapsiBannerMat.map.flipY = false;
  tapsiBannerMat.map.wrapS = THREE.RepeatWrapping;
  tapsiBannerMat.map.repeat.x = -1;
  tapsiBannerMat.map.offset.x = 1;
  tapsiBannerMat.map.needsUpdate = true;
  tapsiStall.root.traverse((obj) => {
    if (obj.isMesh && obj.name === 'tapsilog_banner') {
      obj.material = tapsiBannerMat;
      obj.material.side = THREE.DoubleSide;
    }
  });

  // Crisp "CUBAO - ORTIGAS" route board decal on ph_jeepney.glb
  const jeepRouteMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#f8e8a8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b42620';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#201816';
    ctx.font = 'bold 46px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CUBAO - ORTIGAS', w * 0.5, h * 0.65);
  }, { w: 512, h: 128, roughness: 0.55, clamp: true });
  jeepRouteMat.map.flipY = false;
  jeepney.root.traverse((obj) => {
    if (obj.isMesh && obj.name === 'route_board_front') {
      obj.material = jeepRouteMat;
      obj.material.side = THREE.DoubleSide;
    }
  });

  // =========================================================================
  // LOT 3: TAPSILOG_EXT (Physically ACROSS the road at z = 11.85, open front faces -Z toward Kape sa Kanto!)
  // =========================================================================
  tapsiStall.root.position.set(0.0, 0.0, 11.85);
  tapsiStall.root.rotation.y = 0; // Banner & open counter face -Z (directly toward the road & Kape sa Kanto!)
  block.add(tapsiStall.root);

  // Cozy wooden sidewalk dining table + stools + real Blender Tapsilog Plate & Spoon/Fork!
  const diningTable = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.06, 0.82), makeStorybookWoodPlankMat('#7b4f2b', '#523218'));
  diningTable.name = 'tapsi_dining_table';
  diningTable.position.set(0.0, 0.76, 9.55);
  for (const [lx, lz] of [[-0.58, -0.32], [0.58, -0.32], [-0.58, 0.32], [0.58, 0.32]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.76, 10), darkWoodMat);
    leg.position.set(lx, 0.38, 9.55 + lz);
    block.add(leg);
  }
  block.add(diningTable);

  tapsiPlate.root.position.set(0.0, 0.795, 9.55);
  tapsiPlate.root.scale.setScalar(1.35);
  block.add(tapsiPlate.root);

  // Register solid colliders into spatialGuard
  if (guard?.registerSolid) {
    guard.registerSolid(cafeCounter.root, 'cafe_counter', { setId: 'CAFE_INT' });
    guard.registerSolid(jeepney.root, 'ph_jeepney', { setId: 'STREET_EXT' });
    guard.registerSolid(tapsiStall.root, 'ph_tapsilogan_stall', { setId: 'TAPSILOG_EXT' });
  }

  return {
    block,
    sky,
    doorPivot,
    heroes: { jeepney, tapsiPlate, tapsiStall, cafeCounter, glassDoor },
    setDoorOpenDeg(deg) {
      doorPivot.rotation.y = THREE.MathUtils.degToRad(Math.max(0, Math.min(95, deg)));
    },
    setActMood(actKey, hemi, keyLight, interiorLamp) {
      sky.userData.setActMood(actKey);
      if (actKey === 'ACT2_MIDNIGHT_AMBER_INDIGO') {
        hemi.color.setHex(0x6c82b8);
        hemi.groundColor.setHex(0x2a2018);
        hemi.intensity = 0.65;
        keyLight.color.setHex(0xffb86c);
        keyLight.intensity = 1.15;
        if (interiorLamp) interiorLamp.intensity = 2.6;
      } else if (actKey === 'ACT3_GOLDEN_SUNBEAM') {
        hemi.color.setHex(0xffe6b8);
        hemi.groundColor.setHex(0x8c6848);
        hemi.intensity = 1.05;
        keyLight.color.setHex(0xffd088);
        keyLight.intensity = 1.45;
        if (interiorLamp) interiorLamp.intensity = 1.4;
      } else if (actKey === 'ACT4_BRIGHT_MORNING') {
        hemi.color.setHex(0xeef6ff);
        hemi.groundColor.setHex(0x9a8c78);
        hemi.intensity = 1.12;
        keyLight.color.setHex(0xfff6e2);
        keyLight.intensity = 1.40;
        if (interiorLamp) interiorLamp.intensity = 0.9;
      } else {
        // ACT1_OVERCAST_EMPTY — clean warm readable Kuwentong daylight!
        hemi.color.setHex(0xdce6f0);
        hemi.groundColor.setHex(0x8c7c68);
        hemi.intensity = 1.02;
        keyLight.color.setHex(0xfff2dc);
        keyLight.intensity = 1.22;
        if (interiorLamp) interiorLamp.intensity = 1.15;
      }
    },
  };
}
