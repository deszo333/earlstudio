/**
 * Earl Studio (2.5D Mode) — HITL Environment Design Candidates (DP25-001)
 *
 * Renders 3 signature 3D-World-for-2D-Cutout environments across 3 styles so the user
 * can compare and LOCK their favorite Environment Design in HITL review:
 *   - E1_toon_inked_3d    : Crisp dark ink edges on 3D architecture + painted cel textures (@jaonimations vibe)
 *   - E2_storybook_pbr_3d : Tactile matte PBR diorama using pbr_textures.js (woodgrain, plaster, tiles)
 *   - E3_cinematic_mood_25d: High-contrast warm-vs-cool lighting, practical halation glow, dust motes, depth mood
 *
 * Tested across the exact 3 reference setups:
 *   1. barrio_road     (Outdoor dirt road, bamboo fence, bougainvillea, coconut palm, long ground shadow)
 *   2. indoor_table    (Enclosed dining room, foreground chair & wood table occluding the 2D character!)
 *   3. front_gate_door (Stucco porch, red wooden front door, warm wall bulb, foreground iron gate bars!)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { RoundedBoxGeometry } from '../../../../../engine/web/vendor/RoundedBoxGeometry.js';
import {
  enableSetShadows,
  makeAcousticCeilingMat,
  makeFabricMat,
  makeMetalMat,
  makePlasterMat,
  makeTileFloorMat,
  makeWainscotMat,
  makeWoodMat,
} from '../../../../../engine/web/core/pbr_textures.js';
import { buildAmbientMotes } from '../../../../../engine/web/core/story_fx.js';

function addInkEdges(mesh, color = 0x1b1520, thresholdDeg = 22) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdDeg);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color }));
  mesh.add(line);
  return line;
}

function makePaintedDirtTex(baseHex = '#b59268', streakHex = '#96724b') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  // Subtle wheel tracks & dirt grit (ZERO flat solid colors!)
  ctx.fillStyle = streakHex;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(110, 0, 72, 512);
  ctx.fillRect(330, 0, 72, 512);
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#785a3a' : '#d8bc96';
    ctx.globalAlpha = 0.16;
    ctx.fillRect((i * 73) % 512, (i * 137) % 512, 6 + (i % 9), 4 + (i % 5));
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  return tex;
}

function makeGrassTex(baseHex = '#5d8a3c') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  // Soft organic grass mottling & scattered tufts (zero stripe tiling!)
  for (let i = 0; i < 420; i++) {
    const x = (i * 79 + (i * i * 13) % 97) % 256;
    const y = (i * 131 + (i * 29) % 83) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(42, 74, 24, 0.35)' : 'rgba(134, 184, 78, 0.32)';
    ctx.beginPath();
    ctx.ellipse(x, y, 8 + (i % 7), 4 + (i % 5), (i % 6) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function makeSkyDomeTex(topHex, midHex, horizonHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, topHex);
  g.addColorStop(0.55, midHex);
  g.addColorStop(1, horizonHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  // Soft wispy clouds
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(60 + i * 54, 150 + (i % 3) * 48, 85, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function applyEnvStyleToGroup(group, envStyle) {
  if (envStyle === 'E1_toon_inked_3d') {
    group.traverse((obj) => {
      if (obj.isMesh && !obj.userData?.noInk && !obj.userData?.isCutoutActor && obj.geometry?.type !== 'PlaneGeometry') {
        addInkEdges(obj, 0x1b1520, 24);
      }
    });
  }
}

export function build25DEnvironment(locationId, envStyle = 'E1_toon_inked_3d') {
  const grp = new THREE.Group();
  const isInk = envStyle === 'E1_toon_inked_3d';
  const isMood = envStyle === 'E3_cinematic_mood_25d';

  const ambientHandles = [];

  if (locationId === 'barrio_road') {
    // Sky backdrop (textured gradient + clouds)
    const skyTex = isMood
      ? makeSkyDomeTex('#1d2b4f', '#6b4c7a', '#f2a66b')
      : makeSkyDomeTex('#628ec9', '#9ab8df', '#dce8f4');
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 18),
      new THREE.MeshBasicMaterial({ map: skyTex })
    );
    sky.position.set(0, 7.2, -16);
    sky.userData.noInk = true;
    grp.add(sky);

    // Grass horizon + Dirt Barrio Road
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(32, 24),
      new THREE.MeshStandardMaterial({ map: makeGrassTex(isMood ? '#35522a' : '#5f8d3e'), roughness: 0.95 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(0, -0.02, -4);
    grass.receiveShadow = true;
    grp.add(grass);

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 22),
      new THREE.MeshStandardMaterial({
        map: makePaintedDirtTex(isMood ? '#7e6349' : '#be9b70', isMood ? '#5f4934' : '#9c7850'),
        roughness: 0.94,
      })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, -2.5);
    road.receiveShadow = true;
    grp.add(road);

    // Bamboo Picket Fence along right side (just like STORYAHE!)
    const bambooMat = makeWoodMat(isMood ? '#806d45' : '#c7b075', { planks: 3 });
    for (let i = 0; i < 16; i++) {
      const z = 1.6 - i * 0.72;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 1.38, 8), bambooMat);
      post.position.set(2.25, 0.69, z);
      grp.add(post);
    }
    for (const ry of [0.38, 1.05]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 11.4), bambooMat);
      rail.position.set(2.25, ry, -3.8);
      grp.add(rail);
    }

    // Bougainvillea magenta flower bushes behind fence
    const leafMat = makeFabricMat(isMood ? '#234a26' : '#3a7a36', { pattern: 'weave' });
    const flowerMat = makeFabricMat(isMood ? '#9d174d' : '#db2777', { pattern: 'weave' });
    for (let i = 0; i < 6; i++) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 + (i % 2) * 0.16, 0), i % 2 === 0 ? flowerMat : leafMat);
      bush.position.set(2.75 + (i % 2) * 0.25, 1.35 + (i % 3) * 0.22, -0.4 - i * 0.95);
      grp.add(bush);
    }

    // Cream Barrio House corner on right
    const houseWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.2, 4.8), makePlasterMat(isMood ? '#8e8678' : '#e6dec8'));
    houseWall.position.set(4.1, 2.1, -3.4);
    grp.add(houseWall);
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.28, 5.2), makeWoodMat('#5b3d28'));
    roofTrim.position.set(4.0, 4.3, -3.4);
    grp.add(roofTrim);

    // Towering Swaying Coconut Palm Tree (canopy framed cleanly inside 9:16 top third!)
    const palmGrp = new THREE.Group();
    palmGrp.position.set(1.35, 0, -7.8);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, 4.35, 10), makeWoodMat('#7c6248'));
    trunk.position.y = 2.18;
    palmGrp.add(trunk);
    const frondPivot = new THREE.Group();
    frondPivot.position.y = 4.32;
    for (let f = 0; f < 7; f++) {
      const a = (f / 7) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.1), leafMat);
      frond.position.set(Math.cos(a) * 0.95, -0.15, Math.sin(a) * 0.95);
      frond.rotation.y = -a + Math.PI / 2;
      frond.rotation.x = 0.36;
      frondPivot.add(frond);
    }
    palmGrp.add(frondPivot);
    grp.add(palmGrp);
    ambientHandles.push((t) => {
      frondPivot.rotation.z = Math.sin(t * 1.4) * 0.06;
    });
  } else if (locationId === 'indoor_table') {
    // Enclosed Filipino Dining Room (walls + ceiling + +Z reverse wall)
    const wallMat = makePlasterMat(isMood ? '#5c584a' : '#8f8b76');
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), makeTileFloorMat('#9c8a74', '#82715e'));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    grp.add(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), makeAcousticCeilingMat(isMood ? '#6a6558' : '#b8b29e'));
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = 5.1;
    grp.add(ceil);

    const bw = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.2), wallMat);
    bw.position.set(0, 2.6, -4.6);
    bw.receiveShadow = true;
    grp.add(bw);
    const wain = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.3), makeWainscotMat('#4a3829'));
    wain.position.set(0, 0.65, -4.58);
    grp.add(wain);
    for (const s of [-1, 1]) {
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.2), wallMat);
      sw.position.set(s * 5.2, 2.6, 0);
      sw.rotation.y = s === -1 ? Math.PI / 2 : -Math.PI / 2;
      grp.add(sw);
    }
    const fw = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.2), wallMat);
    fw.position.set(0, 2.6, 5.2);
    fw.rotation.y = Math.PI;
    grp.add(fw);

    // Foreground Wooden Dining Table + Green Placemat + Foreground Chair Backrest (REAL 2.5D OCCLUSION!)
    const tbl = new THREE.Group();
    const tTop = new THREE.Mesh(new RoundedBoxGeometry(2.65, 0.14, 1.35, 2, 0.025), makeWoodMat('#6b4429'));
    tTop.position.y = 1.02;
    tbl.add(tTop);
    for (const [lx, lz] of [[-1.15, -0.52], [1.15, -0.52], [-1.15, 0.52], [1.15, 0.52]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.0, 0.11), makeWoodMat('#4a2f1d'));
      leg.position.set(lx, 0.5, lz);
      tbl.add(leg);
    }
    const placemat = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.025, 24), makeFabricMat('#2f7a38'));
    placemat.position.set(-0.22, 1.105, 0.05);
    tbl.add(placemat);
    tbl.position.set(-0.15, 0, -0.15);
    grp.add(tbl);

    // Chair backrest in foreground-left & foreground-right framing the 2D cutout behind the table!
    const chairMat = makePlasterMat('#c7c5be');
    const chairBackL = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.72, 0.10, 2, 0.04), chairMat);
    chairBackL.position.set(-0.48, 1.48, -0.82);
    grp.add(chairBackL);
    const chairBackR = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.92, 0.12, 2, 0.04), chairMat);
    chairBackR.position.set(1.18, 1.15, 1.18);
    grp.add(chairBackR);

    // Swaying overhead tungsten bulb
    const bulbPivot = new THREE.Group();
    bulbPivot.position.set(0, 5.08, -1.4);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6), makeMetalMat('#1f2937'));
    cord.position.y = -0.6;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
    );
    bulb.position.y = -1.25;
    bulb.userData.noInk = true;
    const bLight = new THREE.PointLight(0xffd896, isMood ? 8.5 : 4.2, 14, 1.3);
    bLight.position.y = -1.35;
    bulbPivot.add(cord, bulb, bLight);
    grp.add(bulbPivot);
    ambientHandles.push((t) => {
      bulbPivot.rotation.z = Math.sin(t * 1.9) * 0.04;
    });
  } else if (locationId === 'front_gate_door') {
    // Exterior Porch + Vivid Red Wooden Door + Warm Porch Bulb + Foreground Iron Gate (STORYAHE Shot 3!)
    const lawn = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.MeshStandardMaterial({ map: makeGrassTex(isMood ? '#2d4d24' : '#4a7a2c'), roughness: 0.95 })
    );
    lawn.rotation.x = -Math.PI / 2;
    lawn.receiveShadow = true;
    grp.add(lawn);

    const facade = new THREE.Mesh(new THREE.BoxGeometry(11, 5.2, 0.4), makePlasterMat(isMood ? '#56736e' : '#85a39b'));
    facade.position.set(0, 2.6, -2.5);
    facade.receiveShadow = true;
    grp.add(facade);
    const upperWall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 2.6, 0.55), makePlasterMat(isMood ? '#52493f' : '#8a7e6e'));
    upperWall.position.set(0, 5.3, -2.42);
    grp.add(upperWall);

    // Door frame + Vivid Red Wooden Door
    const frameMat = makeWoodMat('#e5dec9');
    const doorTop = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.18, 0.22), frameMat);
    doorTop.position.set(0, 3.65, -2.26);
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.7, 0.22), frameMat);
    doorL.position.set(-1.0, 1.85, -2.26);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.7, 0.22), frameMat);
    doorR.position.set(1.0, 1.85, -2.26);
    const redDoor = new THREE.Mesh(new THREE.BoxGeometry(1.86, 3.56, 0.14), makeWoodMat(isMood ? '#7f1d1d' : '#a92424'));
    redDoor.position.set(0, 1.78, -2.28);
    grp.add(doorTop, doorL, doorR, redDoor);

    // Warm Practical Wall Bulb beside Door!
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 10), makeMetalMat('#1f2937'));
    mount.position.set(1.52, 3.42, -2.22);
    const porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), new THREE.MeshBasicMaterial({ color: 0xfff8d6 }));
    porchBulb.position.set(1.52, 3.24, -2.22);
    porchBulb.userData.noInk = true;
    const porchLight = new THREE.PointLight(0xffe19c, isMood ? 9.5 : 5.2, 11, 1.3);
    porchLight.position.set(1.52, 3.15, -1.9);
    grp.add(mount, porchBulb, porchLight);

    // Foreground Black Steel Picket Gate (stands at z = +0.55 IN FRONT of character at z = -1.35!)
    const gateGrp = new THREE.Group();
    const ironMat = makeMetalMat('#14171f');
    for (const ry of [0.32, 1.82]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.09, 0.08), ironMat);
      bar.position.set(0, ry, 0);
      gateGrp.add(bar);
    }
    for (let k = -5; k <= 5; k++) {
      const picket = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.92, 0.065), ironMat);
      picket.position.set(k * 0.23, 0.96, 0);
      gateGrp.add(picket);
    }
    gateGrp.position.set(0, 0, 0.55);
    grp.add(gateGrp);
    ambientHandles.push((t) => {
      porchLight.intensity = (isMood ? 9.5 : 5.2) + Math.sin(t * 7.2) * 0.4;
    });
  }

  // Optional floating atmospheric dust motes on E3 Cinematic Mood
  if (isMood) {
    const motes = buildAmbientMotes(grp, { count: 28, color: 0xffe4b5, spread: { x: 6, y: 4, z: 5 } });
    ambientHandles.push((t) => {
      motes.children.forEach((m, idx) => {
        m.position.y += Math.sin(t * 1.3 + idx) * 0.002;
      });
    });
  }

  enableSetShadows(grp);
  applyEnvStyleToGroup(grp, envStyle);

  grp.userData.updateAmbient = (t) => {
    for (const fn of ambientHandles) fn(t);
  };
  return grp;
}
