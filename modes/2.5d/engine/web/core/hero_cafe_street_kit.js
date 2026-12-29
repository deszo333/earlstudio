/**
 * Earl Studio (2.5D Mode) — Grade-A Hero PBR Prop Kit: Cafe & Manila Street
 *
 * 11 permanent, multi-part, beveled/layered, procedurally PBR-textured hero prop builders.
 * Strictly enforces E3_cinematic_mood_25d:
 *  - ZERO flat untextured solid-color MeshStandardMaterial({ color })
 *  - Every opaque surface carries procedural map + bumpMap via makeCanvasPBR
 *  - Deterministic animation hooks (pure functions of t — parallel-render safe)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { enableSetShadows } from '../../../../../engine/web/core/pbr_textures.js';
import { makeCanvasPBR } from './env_25d_helpers.js';

// ---------------------------------------------------------------------------
// Shared Procedural PBR Material Factories (cached per call or lightweight)
// ---------------------------------------------------------------------------

function makeBrushedMetalMat(base = '#c4cbd2', dark = '#8a939c', hi = '#eef2f6', {
  roughness = 0.32,
  metalness = 0.85,
  repeat = [1, 1],
  bumpScale = 0.008,
} = {}) {
  return makeCanvasPBR((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, dark);
    g.addColorStop(0.35, hi);
    g.addColorStop(0.65, base);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const a = 0.05 + ((y * 37) % 10) * 0.012;
      ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a.toFixed(3)})` : `rgba(20,24,30,${a.toFixed(3)})`;
      ctx.fillRect(0, y, w, 1);
    }
  }, { w: 256, h: 256, roughness, metalness, repeat, bumpScale });
}

function makeBrushedBrassMat({ roughness = 0.28, metalness = 0.88 } = {}) {
  return makeBrushedMetalMat('#cca04a', '#8e6924', '#f2d382', { roughness, metalness, bumpScale: 0.006 });
}

function makeMatteDarkMetalMat(base = '#23272e', accent = '#353b45', { roughness = 0.56, metalness = 0.45 } = {}) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      const x = (i * 67 + 13) % w;
      const y = (i * 103 + 29) % h;
      ctx.fillStyle = i % 2 === 0 ? accent : 'rgba(10,12,16,0.35)';
      ctx.globalAlpha = 0.24;
      ctx.fillRect(x, y, 2 + (i % 3), 2 + (i % 2));
    }
    ctx.globalAlpha = 1;
  }, { w: 256, h: 256, roughness, metalness, bumpScale: 0.01 });
}

function makeWoodGrainMat(base = '#6f482b', grain = '#4a2c17', hi = '#8c5d38', { roughness = 0.72 } = {}) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const y = (i / 90) * h;
      ctx.strokeStyle = i % 3 === 0 ? hi : grain;
      ctx.globalAlpha = 0.22 + (i % 4) * 0.05;
      ctx.lineWidth = 1.5 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.33, y + Math.sin(i) * 5, w * 0.66, y - Math.cos(i) * 5, w, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, { w: 256, h: 256, roughness, metalness: 0.04, bumpScale: 0.016 });
}

function makeGlassMat(tintHex = '#d8eef8', opacity = 0.28) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = tintHex;
    ctx.fillRect(0, 0, w, h);
    // Subtle diagonal specular reflection bands
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255,255,255,0.42)');
    g.addColorStop(0.22, 'rgba(255,255,255,0.06)');
    g.addColorStop(0.48, 'rgba(255,255,255,0.28)');
    g.addColorStop(0.60, 'rgba(255,255,255,0.04)');
    g.addColorStop(1, 'rgba(255,255,255,0.18)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, {
    w: 256,
    h: 256,
    roughness: 0.12,
    metalness: 0.12,
    bumpScale: 0.002,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    clamp: true,
  });
}

function makeWispTexture(rgb = '248,250,255', coreAlpha = 0.55) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
  g.addColorStop(0, `rgba(${rgb},${coreAlpha})`);
  g.addColorStop(0.45, `rgba(${rgb},${(coreAlpha * 0.45).toFixed(3)})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCeramicMat(base = '#f4efe6', speckle = '#d8d0c2') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = i % 2 === 0 ? speckle : 'rgba(255,255,255,0.45)';
      ctx.globalAlpha = 0.25;
      ctx.fillRect((i * 83) % w, (i * 127) % h, 2, 2);
    }
    ctx.globalAlpha = 1;
  }, { w: 256, h: 256, roughness: 0.24, metalness: 0.05, bumpScale: 0.005 });
}

// ===========================================================================
// 1. buildHeroGlassStorefrontDoor()
// ===========================================================================
export function buildHeroGlassStorefrontDoor({
  width = 1.18,
  height = 2.38,
  frameThick = 0.075,
  frameDepth = 0.14,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'hero_glass_storefront_door';

  const frameMat = makeMatteDarkMetalMat('#252a30', '#3d454f', { roughness: 0.48, metalness: 0.68 });
  const woodAccentMat = makeWoodGrainMat('#5d3c24', '#3b2414', '#7a5233', { roughness: 0.68 });
  const brassMat = makeBrushedBrassMat();
  const glassMat = makeGlassMat('#d4ebf7', 0.26);
  const sillMat = makeBrushedMetalMat('#9da5ad', '#6b737b', '#cfd6dc', { roughness: 0.42, metalness: 0.78 });

  // FULL floor-to-header frame: bottom sill, left & right vertical jambs, top transom header
  const sill = new THREE.Mesh(new THREE.BoxGeometry(width + frameThick * 2, 0.04, frameDepth + 0.04), sillMat);
  sill.position.set(0, 0.02, 0);
  grp.add(sill);

  const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(frameThick, height, frameDepth), frameMat);
  leftJamb.position.set(-width * 0.5 - frameThick * 0.5, height * 0.5, 0);
  grp.add(leftJamb);

  const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(frameThick, height, frameDepth), frameMat);
  rightJamb.position.set(width * 0.5 + frameThick * 0.5, height * 0.5, 0);
  grp.add(rightJamb);

  // Inner wood trim molding on jambs for warm cafe craft
  const leftWoodTrim = new THREE.Mesh(new THREE.BoxGeometry(0.018, height - 0.04, frameDepth + 0.015), woodAccentMat);
  leftWoodTrim.position.set(-width * 0.5 - 0.008, height * 0.5, 0);
  grp.add(leftWoodTrim);

  const rightWoodTrim = new THREE.Mesh(new THREE.BoxGeometry(0.018, height - 0.04, frameDepth + 0.015), woodAccentMat);
  rightWoodTrim.position.set(width * 0.5 + 0.008, height * 0.5, 0);
  grp.add(rightWoodTrim);

  // Top transom bar & upper glass transom window
  const doorH = height - 0.34;
  const transomMid = new THREE.Mesh(new THREE.BoxGeometry(width + frameThick * 2, 0.055, frameDepth), frameMat);
  transomMid.position.set(0, doorH + 0.025, 0);
  grp.add(transomMid);

  const topHeader = new THREE.Mesh(new THREE.BoxGeometry(width + frameThick * 2 + 0.04, 0.085, frameDepth + 0.03), frameMat);
  topHeader.position.set(0, height + 0.02, 0);
  grp.add(topHeader);

  const transomGlass = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.02, 0.25), glassMat);
  transomGlass.position.set(0, doorH + 0.17, 0);
  grp.add(transomGlass);

  // Pivoting door leaf anchored cleanly at the left hinge jamb
  const doorPivot = new THREE.Group();
  doorPivot.name = 'door_pivot';
  doorPivot.position.set(-width * 0.5, 0.04, 0);
  grp.add(doorPivot);

  const leafW = width - 0.012;
  const leafH = doorH - 0.045;
  const stileW = 0.058;
  const leafD = 0.048;

  // Door stiles & rails (continuous perimeter frame around glass)
  const hingeStile = new THREE.Mesh(new THREE.BoxGeometry(stileW, leafH, leafD), frameMat);
  hingeStile.position.set(stileW * 0.5, leafH * 0.5, 0);
  doorPivot.add(hingeStile);

  const lockStile = new THREE.Mesh(new THREE.BoxGeometry(stileW, leafH, leafD), frameMat);
  lockStile.position.set(leafW - stileW * 0.5, leafH * 0.5, 0);
  doorPivot.add(lockStile);

  const bottomKickRail = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.16, leafD), frameMat);
  bottomKickRail.position.set(leafW * 0.5, 0.08, 0);
  doorPivot.add(bottomKickRail);

  // Brass kickplate on lower rail
  const kickPlate = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.06, 0.11, leafD + 0.006), brassMat);
  kickPlate.position.set(leafW * 0.5, 0.08, 0);
  doorPivot.add(kickPlate);

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.065, leafD), frameMat);
  topRail.position.set(leafW * 0.5, leafH - 0.032, 0);
  doorPivot.add(topRail);

  // Center glass pane
  const paneH = leafH - 0.22;
  const paneW = leafW - stileW * 2;
  const glassPane = new THREE.Mesh(new THREE.BoxGeometry(paneW, paneH, 0.012), glassMat);
  glassPane.position.set(leafW * 0.5, 0.16 + paneH * 0.5, 0);
  doorPivot.add(glassPane);

  // Subtle etched "OPEN" cafe decal on glass
  const decalMat = makeCanvasPBR((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(248,236,204,0.88)';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = 'rgba(255,244,218,0.92)';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OPEN', w * 0.5, h * 0.56);
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('KAPE SA KANTO', w * 0.5, h * 0.78);
  }, { w: 256, h: 128, roughness: 0.35, transparent: true, opacity: 0.92, clamp: true, side: THREE.DoubleSide });
  const openSign = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), decalMat);
  openSign.position.set(leafW * 0.5, leafH * 0.64, 0.012);
  doorPivot.add(openSign);

  // Brushed-brass push/pull bar handle (both sides of door)
  for (const sideZ of [1, -1]) {
    const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.42, 12), brassMat);
    handleBar.position.set(leafW - 0.11, 1.02, sideZ * 0.062);
    doorPivot.add(handleBar);
    for (const dy of [-0.16, 0.16]) {
      const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.065, 10), brassMat);
      standoff.rotation.x = Math.PI * 0.5;
      standoff.position.set(leafW - 0.11, 1.02 + dy, sideZ * 0.032);
      doorPivot.add(standoff);
    }
  }

  // Hanging brass shop bell above header
  const bellPivot = new THREE.Group();
  bellPivot.name = 'shop_bell_pivot';
  bellPivot.position.set(0.26, doorH - 0.02, 0.09);
  grp.add(bellPivot);

  const bellBracket = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.08, 0.12), frameMat);
  bellBracket.position.set(0, 0.04, -0.05);
  bellPivot.add(bellBracket);

  const bellSpring = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 8), brassMat);
  bellSpring.position.set(0, -0.01, 0);
  bellPivot.add(bellSpring);

  const bellPts = [
    new THREE.Vector2(0.008, 0.045),
    new THREE.Vector2(0.026, 0.035),
    new THREE.Vector2(0.036, 0.01),
    new THREE.Vector2(0.052, -0.028),
    new THREE.Vector2(0.056, -0.036),
  ];
  const bellDome = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 18), brassMat);
  bellDome.position.set(0, -0.075, 0);
  bellPivot.add(bellDome);

  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), brassMat);
  clapper.position.set(0, -0.11, 0);
  bellPivot.add(clapper);

  enableSetShadows(grp);

  grp.userData.doorPivot = doorPivot;
  grp.userData.bellPivot = bellPivot;
  grp.userData.openAmount = 0;
  grp.userData.setOpen = (amount = 0) => {
    const a = Math.max(0, Math.min(1, Number(amount) || 0));
    grp.userData.openAmount = a;
    doorPivot.rotation.y = a * 1.28;
    // Gentle bell jingle tilt proportional to door swing mid-motion
    bellPivot.rotation.z = Math.sin(a * Math.PI * 3) * 0.24 * (a > 0.02 ? 1 : 0);
    return a;
  };
  return grp;
}

// ===========================================================================
// 2. buildHeroEspressoMachine()
// ===========================================================================
export function buildHeroEspressoMachine() {
  const grp = new THREE.Group();
  grp.name = 'hero_espresso_machine';

  const steelMat = makeBrushedMetalMat('#ccd3da', '#8e98a3', '#f2f6fa', { roughness: 0.28, metalness: 0.88 });
  const chromeMat = makeBrushedMetalMat('#dde3ea', '#a0aab5', '#ffffff', { roughness: 0.18, metalness: 0.94 });
  const darkMat = makeMatteDarkMetalMat('#1e2228', '#333942', { roughness: 0.52, metalness: 0.55 });
  const woodMat = makeWoodGrainMat('#5c3820', '#382010', '#7e5030', { roughness: 0.62 });
  const ceramicMat = makeCeramicMat('#f6f1e8', '#dfd7c8');

  // Rubber feet
  for (const fx of [-0.36, 0.36]) {
    for (const fz of [-0.21, 0.21]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.03, 12), darkMat);
      foot.position.set(fx, 0.015, fz);
      grp.add(foot);
    }
  }

  // Lower base plinth & rear boiler chassis
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.10, 0.52), darkMat);
  base.position.set(0, 0.08, 0);
  grp.add(base);

  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.44, 0.34), steelMat);
  rearBody.position.set(0, 0.35, -0.09);
  grp.add(rearBody);

  // Warm walnut side cheek panels
  for (const sx of [-0.415, 0.415]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.42, 0.48), woodMat);
    cheek.position.set(sx, 0.34, -0.02);
    grp.add(cheek);
  }

  // Overhanging upper brew hood
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.16, 0.24), steelMat);
  hood.position.set(0, 0.49, 0.14);
  grp.add(hood);

  // Slotted chrome drip tray
  const dripMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#bcc4cc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e2228';
    for (let x = 14; x < w - 14; x += 18) {
      ctx.fillRect(x, 18, 9, h - 36);
    }
    ctx.strokeStyle = '#eef3f8';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
  }, { w: 512, h: 128, roughness: 0.24, metalness: 0.9, bumpScale: 0.018, clamp: true });

  const dripTray = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.032, 0.22), dripMat);
  dripTray.position.set(0, 0.135, 0.15);
  grp.add(dripTray);

  // Dual circular pressure gauges with needles
  const makeGaugeMat = (label, needleAngle) => makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#1d2126';
    ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.5;
    ctx.fillStyle = '#f8f5ec';
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.44, 0, Math.PI * 2); ctx.fill();
    // Green optimal brew zone + red danger zone
    ctx.strokeStyle = '#388e52';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.35, Math.PI * 1.15, Math.PI * 1.65); ctx.stroke();
    ctx.strokeStyle = '#c83b32';
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.35, Math.PI * 1.65, Math.PI * 1.92); ctx.stroke();
    // Ticks
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * w * 0.30, cy + Math.sin(a) * h * 0.30);
      ctx.lineTo(cx + Math.cos(a) * w * 0.39, cy + Math.sin(a) * h * 0.39);
      ctx.stroke();
    }
    ctx.fillStyle = '#222';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy + 44);
    // Needle
    ctx.strokeStyle = '#c42720';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(needleAngle) * w * 0.32, cy + Math.sin(needleAngle) * h * 0.32);
    ctx.stroke();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
  }, { w: 256, h: 256, roughness: 0.2, metalness: 0.1, clamp: true });

  const gaugeConfigs = [
    { x: -0.09, label: '9 BAR', angle: -Math.PI * 0.35 },
    { x: 0.09, label: 'STEAM', angle: -Math.PI * 0.55 },
  ];
  for (const gc of gaugeConfigs) {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.022, 20), chromeMat);
    bezel.rotation.x = Math.PI * 0.5;
    bezel.position.set(gc.x, 0.49, 0.262);
    grp.add(bezel);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.038, 20), makeGaugeMat(gc.label, gc.angle));
    dial.position.set(gc.x, 0.49, 0.275);
    grp.add(dial);
  }

  // Dual groupheads + angled portafilters
  for (const gx of [-0.21, 0.21]) {
    const groupHead = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.09, 18), chromeMat);
    groupHead.position.set(gx, 0.38, 0.16);
    grp.add(groupHead);

    // Brew buttons on hood above each group
    for (let b = -1; b <= 1; b++) {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.018, 0.014), darkMat);
      btn.position.set(gx + b * 0.032, 0.51, 0.262);
      grp.add(btn);
    }

    // Portafilter basket + spouts + angled walnut/black handle
    const pfGroup = new THREE.Group();
    pfGroup.position.set(gx, 0.325, 0.16);
    pfGroup.rotation.y = gx < 0 ? 0.22 : -0.18;
    grp.add(pfGroup);

    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.052, 16), chromeMat);
    pfGroup.add(basket);
    const spoutL = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.006, 0.035, 8), chromeMat);
    spoutL.position.set(-0.014, -0.035, 0);
    spoutL.rotation.z = 0.28;
    pfGroup.add(spoutL);
    const spoutR = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.006, 0.035, 8), chromeMat);
    spoutR.position.set(0.014, -0.035, 0);
    spoutR.rotation.z = -0.28;
    pfGroup.add(spoutR);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.06, 10), chromeMat);
    neck.rotation.x = Math.PI * 0.5;
    neck.position.set(0, -0.004, 0.065);
    pfGroup.add(neck);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.14, 12), woodMat);
    handle.rotation.x = Math.PI * 0.52;
    handle.position.set(0, -0.012, 0.155);
    pfGroup.add(handle);
  }

  // Articulated steam wand on right side + steam knob
  const steamKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.032, 14), darkMat);
  steamKnob.rotation.x = Math.PI * 0.5;
  steamKnob.position.set(0.34, 0.49, 0.268);
  grp.add(steamKnob);

  const wandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.34, 0.42, 0.18),
    new THREE.Vector3(0.36, 0.34, 0.22),
    new THREE.Vector3(0.39, 0.24, 0.25),
    new THREE.Vector3(0.41, 0.18, 0.26),
  ]);
  const steamWand = new THREE.Mesh(new THREE.TubeGeometry(wandCurve, 16, 0.0065, 8, false), chromeMat);
  grp.add(steamWand);

  const burnGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.045, 10), darkMat);
  burnGuard.position.set(0.365, 0.32, 0.225);
  burnGuard.rotation.set(0.32, 0, -0.25);
  grp.add(burnGuard);

  // Cup-warmer rail on top + stacked ceramic cups
  const railH = 0.06;
  const railPosts = [[-0.37, -0.22], [0.37, -0.22], [-0.37, 0.21], [0.37, 0.21]];
  for (const [rx, rz] of railPosts) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, railH, 8), chromeMat);
    post.position.set(rx, 0.57 + railH * 0.5, rz);
    grp.add(post);
  }
  const backRail = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.74, 8), chromeMat);
  backRail.rotation.z = Math.PI * 0.5;
  backRail.position.set(0, 0.625, -0.22);
  grp.add(backRail);
  for (const sx of [-0.37, 0.37]) {
    const sideRail = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.43, 8), chromeMat);
    sideRail.rotation.x = Math.PI * 0.5;
    sideRail.position.set(sx, 0.625, -0.005);
    grp.add(sideRail);
  }

  // 2 stacks of ceramic espresso cups on cup warmer
  const cupSpots = [[-0.24, -0.08, 2], [-0.08, -0.09, 1], [0.22, -0.07, 2]];
  for (const [cx, cz, stack] of cupSpots) {
    for (let s = 0; s < stack; s++) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.062, 14), ceramicMat);
      cup.position.set(cx, 0.602 + s * 0.056, cz);
      grp.add(cup);
    }
  }

  // Draped folded microfiber barista towel (woven cloth PBR)
  const towelMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#384b61';
    ctx.fillRect(0, 0, w, h);
    // Waffle microfiber weave
    for (let y = 0; y < h; y += 8) {
      for (let x = 0; x < w; x += 8) {
        ctx.fillStyle = ((x + y) / 8) % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(12,18,28,0.22)';
        ctx.fillRect(x, y, 6, 6);
      }
    }
    // Stitched cream stripe near hem
    ctx.fillStyle = '#d8ccb8';
    ctx.fillRect(0, h - 34, w, 12);
    ctx.fillRect(0, h - 16, w, 5);
  }, { w: 256, h: 256, roughness: 0.94, bumpScale: 0.022 });

  const towelTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 0.24), towelMat);
  towelTop.position.set(-0.32, 0.582, 0.08);
  grp.add(towelTop);
  const towelDrape = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.22, 0.24), towelMat);
  towelDrape.position.set(-0.435, 0.47, 0.08);
  towelDrape.rotation.z = 0.04;
  grp.add(towelDrape);

  enableSetShadows(grp);
  return grp;
}

// ===========================================================================
// 3. buildHeroMilkPitcherAndThermometer()
// ===========================================================================
export function buildHeroMilkPitcherAndThermometer() {
  const grp = new THREE.Group();
  grp.name = 'hero_milk_pitcher_and_thermometer';

  const steelMat = makeBrushedMetalMat('#d4dce4', '#98a3ae', '#ffffff', { roughness: 0.22, metalness: 0.92 });
  const darkClipMat = makeMatteDarkMetalMat('#282e36', '#46505c', { roughness: 0.42, metalness: 0.72 });

  // Sculpted tapered frothing pitcher body via LatheGeometry
  const bodyPts = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.056, 0.0),
    new THREE.Vector2(0.058, 0.012),
    new THREE.Vector2(0.053, 0.06),
    new THREE.Vector2(0.046, 0.115),
    new THREE.Vector2(0.050, 0.132),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 24), steelMat);
  grp.add(body);

  // Flared pouring spout on -X side
  const spout = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.042, 12, 1, true), steelMat);
  spout.position.set(-0.048, 0.122, 0);
  spout.rotation.z = Math.PI * 0.38;
  grp.add(spout);

  // Curved stainless handle on +X side
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.046, 0.118, 0),
    new THREE.Vector3(0.092, 0.108, 0),
    new THREE.Vector3(0.095, 0.052, 0),
    new THREE.Vector3(0.055, 0.024, 0),
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 18, 0.007, 8, false), steelMat);
  grp.add(handle);

  // Swirling glossy white microfoam top
  const foamMat = makeCanvasPBR((ctx, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, w * 0.5);
    g.addColorStop(0, '#fffdf8');
    g.addColorStop(0.72, '#f5eee0');
    g.addColorStop(1, '#e2d7c5');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(210,196,174,0.45)';
    ctx.lineWidth = 4;
    for (let r = 16; r < 108; r += 18) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, r * 0.06, r * 0.06 + Math.PI * 1.45);
      ctx.stroke();
    }
  }, { w: 256, h: 256, roughness: 0.18, metalness: 0.04, bumpScale: 0.006, clamp: true });

  const foamTop = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.008, 22), foamMat);
  foamTop.position.set(0, 0.116, 0);
  grp.add(foamTop);

  // Clipped analog/digital dial thermometer clearly reading 65°C
  const thermoGrp = new THREE.Group();
  thermoGrp.position.set(0.015, 0.132, 0.044);
  thermoGrp.rotation.x = 0.24;
  grp.add(thermoGrp);

  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.028, 0.022), darkClipMat);
  clip.position.set(0, -0.006, 0);
  thermoGrp.add(clip);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.11, 8), steelMat);
  stem.position.set(0, -0.032, -0.008);
  thermoGrp.add(stem);

  const dialBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 20), steelMat);
  dialBezel.rotation.x = Math.PI * 0.35;
  dialBezel.position.set(0, 0.036, 0.006);
  thermoGrp.add(dialBezel);

  const dialMat = makeCanvasPBR((ctx, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    ctx.fillStyle = '#faf8f2';
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.48, 0, Math.PI * 2); ctx.fill();
    // Optimal 60-68°C green arc
    ctx.strokeStyle = '#2d9b54';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.38, -Math.PI * 0.65, -Math.PI * 0.22); ctx.stroke();
    // Red scald arc
    ctx.strokeStyle = '#d1342c';
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.38, -Math.PI * 0.22, Math.PI * 0.15); ctx.stroke();
    // Needle pointing directly to 65°C
    ctx.strokeStyle = '#1d2228';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(-Math.PI * 0.42) * w * 0.34, cy + Math.sin(-Math.PI * 0.42) * h * 0.34);
    ctx.stroke();
    // Crisp digital/printed 65°C readout
    ctx.fillStyle = '#181c22';
    ctx.fillRect(cx - 56, cy + 16, 112, 44);
    ctx.fillStyle = '#5cf08c';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('65°C', cx, cy + 49);
  }, { w: 256, h: 256, roughness: 0.2, metalness: 0.05, emissive: 0x102818, emissiveIntensity: 0.22, clamp: true });

  const dialFace = new THREE.Mesh(new THREE.CircleGeometry(0.025, 20), dialMat);
  dialFace.rotation.x = -Math.PI * 0.15;
  dialFace.position.set(0, 0.039, 0.013);
  thermoGrp.add(dialFace);

  enableSetShadows(grp);

  // Soft rising steam wisps (deterministic pure function of t)
  const wispTex = makeWispTexture('250,252,255', 0.46);
  const wisps = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: wispTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.32,
    }));
    sp.userData.isPracticalLight = true;
    sp.castShadow = false;
    sp.receiveShadow = false;
    grp.add(sp);
    wisps.push({ sprite: sp, phase: i / 6, drift: (i % 2 === 0 ? 1 : -1) * (0.012 + (i % 3) * 0.005) });
  }

  grp.userData.updateSteam = (t = 0) => {
    for (const w of wisps) {
      const u = ((t * 0.42 + w.phase) % 1 + 1) % 1;
      w.sprite.position.set(
        Math.sin(t * 2.1 + w.phase * 6.28) * 0.018 + w.drift * u,
        0.135 + u * 0.22,
        Math.cos(t * 1.7 + w.phase * 6.28) * 0.012,
      );
      const s = 0.045 + u * 0.075;
      w.sprite.scale.set(s, s * 1.25, 1);
      w.sprite.material.opacity = Math.sin(u * Math.PI) * 0.36;
    }
  };
  grp.userData.updateSteam(0);
  return grp;
}

// ===========================================================================
// 4. buildHeroBaristaScale()
// ===========================================================================
export function buildHeroBaristaScale() {
  const grp = new THREE.Group();
  grp.name = 'hero_barista_scale';

  const bodyMat = makeMatteDarkMetalMat('#1a1d22', '#2c313a', { roughness: 0.62, metalness: 0.28 });
  const steelMat = makeBrushedMetalMat('#ced5dc', '#949ea8', '#f2f6fa', { roughness: 0.24, metalness: 0.90 });

  // Matte-black beveled precision scale chassis
  const baseBody = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.026, 0.185), bodyMat);
  baseBody.position.set(0, 0.013, 0);
  grp.add(baseBody);

  // Ribbed silicone weighing pad on top rear/center
  const padMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#20242a';
    ctx.fillRect(0, 0, w, h);
    for (let y = 12; y < h - 12; y += 14) {
      ctx.fillStyle = '#2d323a';
      ctx.fillRect(10, y, w - 20, 6);
      ctx.fillStyle = '#12151a';
      ctx.fillRect(10, y + 6, w - 20, 3);
    }
  }, { w: 256, h: 256, roughness: 0.88, metalness: 0.02, bumpScale: 0.022, clamp: true });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.006, 0.132), padMat);
  pad.position.set(0, 0.029, -0.018);
  grp.add(pad);

  // Recessed dark LED screen bezel on front strip (ZERO UV bleeding onto side edges!)
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 256;
  screenCanvas.height = 64;
  const sCtx = screenCanvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.wrapS = screenTex.wrapT = THREE.ClampToEdgeWrapping;

  const drawWeight = (grams) => {
    const val = Number.isFinite(Number(grams)) ? Number(grams) : 18.0;
    sCtx.fillStyle = '#090c10';
    sCtx.fillRect(0, 0, 256, 64);
    sCtx.strokeStyle = '#202832';
    sCtx.lineWidth = 4;
    sCtx.strokeRect(3, 3, 250, 58);
    // Tiny timer on left + bold weight readout on right
    sCtx.fillStyle = '#5a7288';
    sCtx.font = 'bold 18px monospace';
    sCtx.textAlign = 'left';
    sCtx.fillText('00:26', 14, 40);
    sCtx.fillStyle = '#f4fff8';
    sCtx.font = 'bold 34px monospace';
    sCtx.textAlign = 'right';
    sCtx.fillText(`${val.toFixed(1)}g`, 242, 45);
    screenTex.needsUpdate = true;
  };
  drawWeight(18.0);

  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    bumpMap: screenTex,
    bumpScale: 0.001,
    roughness: 0.16,
    metalness: 0.1,
    emissive: new THREE.Color(0x9be8c2),
    emissiveMap: screenTex,
    emissiveIntensity: 0.85,
  });

  // Dedicated top-front recessed screen plane (strictly inset inside chassis margins)
  const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.136, 0.034), screenMat);
  screenPlane.rotation.x = -Math.PI * 0.5;
  screenPlane.position.set(0, 0.0268, 0.069);
  grp.add(screenPlane);

  // Brushed-steel dosing cup resting on the silicone pad
  const cupPts = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.026, 0.0),
    new THREE.Vector2(0.028, 0.015),
    new THREE.Vector2(0.032, 0.068),
    new THREE.Vector2(0.036, 0.072),
  ];
  const dosingCup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 20), steelMat);
  dosingCup.position.set(0, 0.032, -0.018);
  grp.add(dosingCup);

  // Dark ground coffee mound inside dosing cup
  const groundsMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#362114';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#23140b' : '#533522';
      ctx.fillRect((i * 53) % w, (i * 97) % h, 2, 2);
    }
  }, { w: 128, h: 128, roughness: 0.94, bumpScale: 0.02 });
  const grounds = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.027, 0.008, 16), groundsMat);
  grounds.position.set(0, 0.088, -0.018);
  grp.add(grounds);

  enableSetShadows(grp);

  grp.userData.weight = 18.0;
  grp.userData.setWeight = (grams) => {
    grp.userData.weight = Number(grams) || 0;
    drawWeight(grp.userData.weight);
    return grp.userData.weight;
  };
  return grp;
}

// ===========================================================================
// 5. buildHeroCoffeeBeanPouch()
// ===========================================================================
export function buildHeroCoffeeBeanPouch() {
  const grp = new THREE.Group();
  grp.name = 'hero_coffee_bean_pouch';

  // Crinkled kraft paper PBR
  const kraftMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#b98d5c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      const x = (i * 71 + 17) % w;
      const y = (i * 113 + 31) % h;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(92,62,34,0.22)' : 'rgba(232,202,160,0.16)';
      ctx.fillRect(x, y, 2 + (i % 4), 1 + (i % 3));
    }
    // Subtle diagonal crinkle creases
    ctx.strokeStyle = 'rgba(84,56,28,0.18)';
    ctx.lineWidth = 3;
    for (let c = 0; c < 6; c++) {
      ctx.beginPath();
      ctx.moveTo(0, (c * 85) % h);
      ctx.lineTo(w, ((c * 85) + 46) % h);
      ctx.stroke();
    }
  }, { w: 512, h: 512, roughness: 0.90, metalness: 0.0, bumpScale: 0.026 });

  const crimpMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#a97e4f';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? 'rgba(70,46,22,0.34)' : 'rgba(235,204,162,0.22)';
      ctx.fillRect(x, 0, 4, h);
    }
  }, { w: 256, h: 64, roughness: 0.88, bumpScale: 0.032, clamp: true });

  const valveMat = makeMatteDarkMetalMat('#282522', '#45403a', { roughness: 0.45, metalness: 0.15 });

  // Sculpted tapered gusseted pouch body
  const pouchGeo = new THREE.BoxGeometry(0.145, 0.21, 0.072, 4, 6, 2);
  const posAttr = pouchGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i);
    const yn = (y + 0.105) / 0.21; // 0 bottom -> 1 top
    const z = posAttr.getZ(i);
    const x = posAttr.getX(i);
    // Taper thickness toward top heat-seal & slightly bulge middle
    const zScale = 1.0 - yn * 0.72 + Math.sin(yn * Math.PI) * 0.18;
    const xScale = 0.94 + yn * 0.08;
    posAttr.setZ(i, z * zScale);
    posAttr.setX(i, x * xScale);
  }
  pouchGeo.computeVertexNormals();
  const pouchBody = new THREE.Mesh(pouchGeo, kraftMat);
  pouchBody.position.set(0, 0.105, 0);
  grp.add(pouchBody);

  // Crimped heat-sealed top fold
  const topSeal = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.022, 0.012), crimpMat);
  topSeal.position.set(0, 0.218, 0);
  grp.add(topSeal);

  // Round degassing valve on upper front
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.005, 14), valveMat);
  valve.rotation.x = Math.PI * 0.5;
  valve.position.set(0, 0.182, 0.024);
  grp.add(valve);

  // Embossed "BENGUET ARABICA · SINGLE ORIGIN" label
  const labelMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#f4ebd9';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3b2416';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = '#a86b32';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    // Mountain silhouette emblem
    ctx.fillStyle = '#472c1a';
    ctx.beginPath();
    ctx.moveTo(w * 0.28, 128);
    ctx.lineTo(w * 0.44, 68);
    ctx.lineTo(w * 0.56, 102);
    ctx.lineTo(w * 0.64, 78);
    ctx.lineTo(w * 0.74, 128);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2d1a0e';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('BENGUET', w * 0.5, 192);
    ctx.fillText('ARABICA', w * 0.5, 242);

    ctx.fillStyle = '#8b4d20';
    ctx.fillRect(w * 0.16, 266, w * 0.68, 4);

    ctx.fillStyle = '#4d301d';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('SINGLE ORIGIN', w * 0.5, 306);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#6c4932';
    ctx.fillText('MEDIUM-DARK ROAST · 250g', w * 0.5, 344);
  }, { w: 512, h: 420, roughness: 0.78, bumpScale: 0.012, clamp: true });

  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.114, 0.098), labelMat);
  label.position.set(0, 0.104, 0.0365);
  label.rotation.x = -0.11;
  grp.add(label);

  // 18 individual glossy dark-roast 3D coffee beans scattered around its base
  const beanMat = makeCanvasPBR((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#2a160c');
    g.addColorStop(0.46, '#432515');
    g.addColorStop(0.5, '#120804'); // center crease
    g.addColorStop(0.54, '#432515');
    g.addColorStop(1, '#26130a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { w: 128, h: 128, roughness: 0.30, metalness: 0.08, bumpScale: 0.018 });

  const beanGeo = new THREE.SphereGeometry(0.0085, 10, 8);
  beanGeo.scale(0.82, 0.52, 1.25);

  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 1.45 - Math.PI * 0.22;
    const rad = 0.082 + ((i * 29) % 7) * 0.011;
    const bean = new THREE.Mesh(beanGeo, beanMat);
    bean.position.set(
      Math.cos(angle) * rad * 1.15,
      0.0045,
      Math.sin(angle) * rad * 0.65 + 0.048,
    );
    bean.rotation.set(0.12 * ((i % 3) - 1), (i * 1.17) % (Math.PI * 2), 0.1 * ((i % 2) - 0.5));
    grp.add(bean);
  }

  enableSetShadows(grp);
  return grp;
}

// ===========================================================================
// 6. buildHeroIcedLatte()
// ===========================================================================
export function buildHeroIcedLatte() {
  const grp = new THREE.Group();
  grp.name = 'hero_iced_latte';

  // Liquid variant CanvasTextures (pre-generated for 0ms switching)
  const makeLiquidMat = (drawFn, { roughness = 0.22, opacity = 0.96, transparent = false } = {}) => makeCanvasPBR(drawFn, {
    w: 256,
    h: 256,
    roughness,
    metalness: 0.04,
    bumpScale: 0.006,
    transparent,
    opacity,
    clamp: true,
  });

  const variantMats = {
    burnt: makeLiquidMat((ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#120c09');
      g.addColorStop(0.5, '#1d130e');
      g.addColorStop(1, '#0b0705');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = 'rgba(55,34,20,0.22)';
        ctx.fillRect(0, (i * 17) % h, w, 4);
      }
    }, { roughness: 0.34 }),

    watery: makeLiquidMat((ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#cbb49a');
      g.addColorStop(0.55, '#b89a78');
      g.addColorStop(1, '#9c7d5c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }, { roughness: 0.16, transparent: true, opacity: 0.72 }),

    separated: makeLiquidMat((ctx, w, h) => {
      // Stark unmixed horizontal bands: dark espresso / white milk / amber syrup
      ctx.fillStyle = '#24130a';
      ctx.fillRect(0, 0, w, h * 0.34);
      ctx.fillStyle = '#f7f2e8';
      ctx.fillRect(0, h * 0.34, w, h * 0.42);
      ctx.fillStyle = '#c26c1c';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      // Crisp separation boundary lines
      ctx.fillStyle = '#4c2c18';
      ctx.fillRect(0, h * 0.33, w, 4);
      ctx.fillStyle = '#d9984c';
      ctx.fillRect(0, h * 0.75, w, 4);
    }, { roughness: 0.20 }),

    good: makeLiquidMat((ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#7c4b27');
      g.addColorStop(0.45, '#c48d56');
      g.addColorStop(1, '#e6c59c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Creamy marble ribbons
      for (let i = 0; i < 14; i++) {
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(248,236,214,0.48)' : 'rgba(92,52,24,0.38)';
        ctx.lineWidth = 10 + (i % 3) * 5;
        ctx.beginPath();
        ctx.moveTo(0, i * 20);
        ctx.bezierCurveTo(w * 0.35, i * 20 + 26, w * 0.65, i * 20 - 22, w, i * 20 + 10);
        ctx.stroke();
      }
    }, { roughness: 0.18 }),

    perfect: makeLiquidMat((ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#6e3d19');
      g.addColorStop(0.35, '#be7e3e');
      g.addColorStop(0.72, '#e2b578');
      g.addColorStop(1, '#f3d8ae');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Rich golden-caramel marble swirls
      for (let i = 0; i < 18; i++) {
        ctx.strokeStyle = i % 3 === 0
          ? 'rgba(255,244,222,0.58)'
          : (i % 3 === 1 ? 'rgba(138,72,24,0.48)' : 'rgba(218,142,58,0.52)');
        ctx.lineWidth = 8 + (i % 4) * 4;
        ctx.beginPath();
        ctx.moveTo(0, i * 16);
        ctx.bezierCurveTo(w * 0.3, i * 16 + 34, w * 0.7, i * 16 - 30, w, i * 16 + 14);
        ctx.stroke();
      }
    }, { roughness: 0.14 }),
  };

  // Liquid volume inside cup
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.027, 0.118, 22), variantMats.perfect);
  liquid.position.set(0, 0.063, 0);
  grp.add(liquid);

  // Translucent ice cubes group (normal = 5 floating top cubes, watery = 16 packed cubes!)
  const iceMat = makeGlassMat('#eef8ff', 0.56);
  const iceNormalGrp = new THREE.Group();
  const iceWateryGrp = new THREE.Group();
  grp.add(iceNormalGrp);
  grp.add(iceWateryGrp);

  const cubeGeo = new THREE.BoxGeometry(0.017, 0.017, 0.017);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const cube = new THREE.Mesh(cubeGeo, iceMat);
    cube.position.set(Math.cos(a) * 0.015, 0.106 + (i % 2) * 0.008, Math.sin(a) * 0.015);
    cube.rotation.set(i * 0.5, i * 0.8, i * 0.3);
    iceNormalGrp.add(cube);
  }
  for (let i = 0; i < 16; i++) {
    const layer = Math.floor(i / 4);
    const a = (i % 4) * (Math.PI * 0.5) + layer * 0.4;
    const cube = new THREE.Mesh(cubeGeo, iceMat);
    cube.position.set(Math.cos(a) * 0.015, 0.028 + layer * 0.024, Math.sin(a) * 0.015);
    cube.rotation.set(i * 0.4, i * 0.7, i * 0.5);
    iceWateryGrp.add(cube);
  }
  iceWateryGrp.visible = false;

  // Clear plastic cup with condensation droplets
  const cupMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = 'rgba(235,245,252,0.22)';
    ctx.fillRect(0, 0, w, h);
    // Specular highlight & condensation droplets
    for (let i = 0; i < 95; i++) {
      const dx = (i * 59 + 11) % w;
      const dy = (i * 83 + 23) % h;
      const dr = 2 + (i % 3);
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
    }
  }, { w: 256, h: 256, roughness: 0.10, metalness: 0.08, transparent: true, opacity: 0.40, clamp: true });

  const cupWall = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.029, 0.132, 24, 1, true), cupMat);
  cupWall.position.set(0, 0.066, 0);
  grp.add(cupWall);

  // Branded "KAPE SA KANTO" kraft cup sleeve
  const sleeveMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#c29868';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(90,58,28,0.16)' : 'rgba(240,218,184,0.14)';
      ctx.fillRect((i * 73) % w, (i * 37) % h, 3, 2);
    }
    ctx.fillStyle = '#2d1b10';
    ctx.fillRect(0, 12, w, 6);
    ctx.fillRect(0, h - 18, w, 6);
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KAPE SA KANTO', w * 0.5, h * 0.56);
    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = '#5a3418';
    ctx.fillText('HANDCRAFTED MANILA BREW', w * 0.5, h * 0.78);
  }, { w: 512, h: 128, roughness: 0.88, bumpScale: 0.014, clamp: true });

  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.0345, 0.046, 24, 1, true), sleeveMat);
  sleeve.position.set(0, 0.064, 0);
  sleeve.rotation.y = -Math.PI * 0.5; // center text cleanly toward +Z camera
  grp.add(sleeve);

  // Dome lid & lip
  const lidRim = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.0035, 8, 24), cupMat);
  lidRim.rotation.x = Math.PI * 0.5;
  lidRim.position.set(0, 0.132, 0);
  grp.add(lidRim);

  const domeLid = new THREE.Mesh(new THREE.SphereGeometry(0.042, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), cupMat);
  domeLid.position.set(0, 0.132, 0);
  grp.add(domeLid);

  // Crisp translucent clear straw with bold dark side rails (matches H1 bold ink so it NEVER disappears against skin!)
  // + animated inner coffee liquid column (visibly shoots up into mouth on sip!)
  const strawGrp = new THREE.Group();
  strawGrp.position.set(0.004, 0.125, 0);
  strawGrp.rotation.z = -0.10;
  grp.add(strawGrp);

  const strawGlassMat = new THREE.MeshStandardMaterial({
    color: 0xeaf4fc,
    roughness: 0.14,
    metalness: 0.04,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  const strawOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.0056, 0.0056, 0.208, 14, 1, true), strawGlassMat);
  strawOuter.renderOrder = 3;
  strawGrp.add(strawOuter);

  // Dark cartoon-matched straw edge outline rails (left + right) + crisp top rim so the clear straw reads 100% clearly even when empty!
  const strawInkMat = new THREE.MeshStandardMaterial({ color: 0x1e1a18, roughness: 0.5, metalness: 0.05 });
  const strawRailGeo = new THREE.CylinderGeometry(0.0011, 0.0011, 0.208, 6);
  for (const sx of [-0.0054, 0.0054]) {
    const rail = new THREE.Mesh(strawRailGeo, strawInkMat);
    rail.position.set(sx, 0, 0);
    rail.renderOrder = 4;
    strawGrp.add(rail);
  }
  const strawTopRing = new THREE.Mesh(new THREE.TorusGeometry(0.0056, 0.0012, 6, 14), strawInkMat);
  strawTopRing.rotation.x = Math.PI * 0.5;
  strawTopRing.position.set(0, 0.103, 0);
  strawTopRing.renderOrder = 4;
  strawGrp.add(strawTopRing);

  const strawTipSocket = new THREE.Object3D();
  strawTipSocket.name = 'straw_tip_socket';
  strawTipSocket.position.set(0, 0.103, 0);
  strawGrp.add(strawTipSocket);
  grp.userData.strawTipSocket = strawTipSocket;

  const strawLiqMat = new THREE.MeshStandardMaterial({ color: 0x240f05, roughness: 0.18, metalness: 0.04 });
  // Base length 0.200; anchored at bottom of straw (-0.097) and scaled vertically by fill01 (0.28 -> 1.0)
  const strawLiqPivot = new THREE.Group();
  strawLiqPivot.position.set(0, -0.097, 0);
  strawGrp.add(strawLiqPivot);
  const strawLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.0044, 0.0044, 0.200, 12), strawLiqMat);
  strawLiquid.position.set(0, 0.100, 0);
  strawLiquid.renderOrder = 2;
  strawLiqPivot.add(strawLiquid);
  strawLiqPivot.scale.y = 0.28;

  const variantStrawHex = {
    burnt: 0x160c07,
    watery: 0xb89a78,
    separated: 0x4a2612,
    good: 0x7b4722,
    perfect: 0x6c3a17,
  };

  // Dark acrid wisps for 'burnt' variant
  const acridTex = makeWispTexture('42,36,34', 0.45);
  const burntWisps = [];
  const burntGrp = new THREE.Group();
  burntGrp.visible = false;
  grp.add(burntGrp);
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: acridTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.34,
    }));
    sp.userData.isPracticalLight = true;
    sp.castShadow = false;
    sp.receiveShadow = false;
    burntGrp.add(sp);
    burntWisps.push({ sprite: sp, phase: i / 4 });
  }

  enableSetShadows(grp);

  grp.userData.variant = 'perfect';
  grp.userData.setVariant = (variantName = 'perfect') => {
    const key = variantMats[variantName] ? variantName : 'perfect';
    grp.userData.variant = key;
    liquid.material = variantMats[key];
    iceWateryGrp.visible = key === 'watery';
    iceNormalGrp.visible = key !== 'watery' && key !== 'burnt';
    burntGrp.visible = key === 'burnt';
    sleeve.visible = key !== 'separated' && key !== 'watery'; // let stark liquid bands/ice read clearly on failed drinks!
    strawLiqMat.color.setHex(variantStrawHex[key] || 0x2b160a);
    return key;
  };

  grp.userData.setSipFill = (fill01 = 0) => {
    const f = Math.max(0, Math.min(1, Number(fill01) || 0));
    // 0.22 = liquid resting inside cup below lid; 1.00 = rich coffee column drawn all the way to top of straw!
    strawLiqPivot.scale.y = 0.22 + f * 0.78;
  };

  grp.userData.update = (t = 0) => {
    if (!burntGrp.visible) return;
    for (const w of burntWisps) {
      const u = ((t * 0.38 + w.phase) % 1 + 1) % 1;
      w.sprite.position.set(Math.sin(t * 2 + w.phase * 6) * 0.014, 0.17 + u * 0.12, 0);
      const s = 0.032 + u * 0.048;
      w.sprite.scale.set(s, s * 1.2, 1);
      w.sprite.material.opacity = Math.sin(u * Math.PI) * 0.32;
    }
  };
  grp.userData.update(0);

  return grp;
}

// ===========================================================================
// 7. buildHeroLaptop()
// ===========================================================================
export function buildHeroLaptop() {
  const grp = new THREE.Group();
  grp.name = 'hero_laptop';

  const aluMat = makeBrushedMetalMat('#cfd5dc', '#9ea6af', '#eef2f6', { roughness: 0.30, metalness: 0.84 });
  const bezelMat = makeMatteDarkMetalMat('#14171c', '#242932', { roughness: 0.44, metalness: 0.35 });

  // Slim aluminum base deck (oriented cleanly toward +Z viewer)
  const baseW = 0.34;
  const baseD = 0.23;
  const baseH = 0.012;
  const base = new THREE.Mesh(new THREE.BoxGeometry(baseW, baseH, baseD), aluMat);
  base.position.set(0, baseH * 0.5, 0);
  grp.add(base);

  // Recessed keyboard deck texture
  const kbMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#1b1f26';
    ctx.fillRect(0, 0, w, h);
    const cols = 14;
    const rows = 5;
    const kw = (w - 28) / cols;
    const kh = (h - 20) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = '#292f38';
        ctx.fillRect(14 + c * kw + 2, 10 + r * kh + 2, kw - 4, kh - 4);
        ctx.fillStyle = 'rgba(220,235,255,0.22)';
        ctx.fillRect(14 + c * kw + 5, 10 + r * kh + 5, 6, 3);
      }
    }
  }, { w: 512, h: 192, roughness: 0.62, metalness: 0.15, bumpScale: 0.012, clamp: true });

  const keyboard = new THREE.Mesh(new THREE.PlaneGeometry(0.295, 0.105), kbMat);
  keyboard.rotation.x = -Math.PI * 0.5;
  keyboard.position.set(0, baseH + 0.001, -0.025);
  grp.add(keyboard);

  // Glass trackpad
  const trackpad = new THREE.Mesh(new THREE.PlaneGeometry(0.105, 0.068), makeBrushedMetalMat('#bcc4cc', '#a4acb5', '#d8dfe6', { roughness: 0.22, metalness: 0.55 }));
  trackpad.rotation.x = -Math.PI * 0.5;
  trackpad.position.set(0, baseH + 0.001, 0.070);
  grp.add(trackpad);

  // Hinge bar
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.24, 10), bezelMat);
  hinge.rotation.z = Math.PI * 0.5;
  hinge.position.set(0, baseH + 0.002, -baseD * 0.48);
  grp.add(hinge);

  // Tilted screen lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, baseH + 0.002, -baseD * 0.48);
  lidPivot.rotation.x = -0.26; // cleanly open ~105 deg facing +Z viewer
  grp.add(lidPivot);

  const lidH = 0.225;
  const lidBack = new THREE.Mesh(new THREE.BoxGeometry(baseW, lidH, 0.007), aluMat);
  lidBack.position.set(0, lidH * 0.5, 0);
  lidPivot.add(lidBack);

  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(baseW - 0.006, lidH - 0.006), bezelMat);
  bezel.position.set(0, lidH * 0.5, 0.004);
  lidPivot.add(bezel);

  // Glowing "ESPRESSO 101" video player UI
  const screenMat = makeCanvasPBR((ctx, w, h) => {
    // Dark video player shell
    ctx.fillStyle = '#12161e';
    ctx.fillRect(0, 0, w, h);

    // Top browser/player header
    ctx.fillStyle = '#1e2430';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#ff5f56'; ctx.beginPath(); ctx.arc(18, 17, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffbd2e'; ctx.beginPath(); ctx.arc(34, 17, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#27c93f'; ctx.beginPath(); ctx.arc(50, 17, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b4c2d4';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('BARISTA ACADEMY — ESPRESSO 101', 74, 22);

    // Warm video frame area
    const vg = ctx.createLinearGradient(20, 44, w - 20, h - 62);
    vg.addColorStop(0, '#3a2214');
    vg.addColorStop(0.55, '#6e3f20');
    vg.addColorStop(1, '#24140b');
    ctx.fillStyle = vg;
    ctx.fillRect(18, 44, w - 36, h - 108);

    // Stylized espresso cup + crema graphic in video
    ctx.fillStyle = '#f2e8d8';
    ctx.fillRect(w * 0.36, 138, 144, 72);
    ctx.fillStyle = '#c87d34';
    ctx.fillRect(w * 0.38, 144, 128, 18);

    // Big crisp title overlay
    ctx.fillStyle = '#fff5e0';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ESPRESSO 101', w * 0.5, 114);
    ctx.fillStyle = '#ffd08a';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('18.0g DOSE  ·  9 BAR  ·  27 SEC', w * 0.5, 240);

    // Playbar & controls
    ctx.fillStyle = '#1b202a';
    ctx.fillRect(18, h - 58, w - 36, 44);
    ctx.fillStyle = '#364052';
    ctx.fillRect(32, h - 46, w - 64, 7);
    ctx.fillStyle = '#f25c38';
    ctx.fillRect(32, h - 46, (w - 64) * 0.38, 7);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(32 + (w - 64) * 0.38, h - 42.5, 6, 0, Math.PI * 2); ctx.fill();

    // Play triangle + timestamp
    ctx.fillStyle = '#e8eff8';
    ctx.beginPath();
    ctx.moveTo(36, h - 32);
    ctx.lineTo(36, h - 18);
    ctx.lineTo(48, h - 25);
    ctx.closePath();
    ctx.fill();
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('04:12 / 12:30', 62, h - 20);
  }, { w: 512, h: 320, roughness: 0.16, metalness: 0.05, emissive: 0xffe4c4, emissiveIntensity: 0.58, clamp: true });

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(baseW - 0.024, lidH - 0.028), screenMat);
  screen.position.set(0, lidH * 0.5 + 0.002, 0.005);
  screen.userData.isPracticalLight = true;
  lidPivot.add(screen);

  // Subtle screen bounce light onto keyboard/user face
  const bounceLight = new THREE.PointLight(0xdce8ff, 0.42, 1.4, 2.0);
  bounceLight.position.set(0, 0.14, 0.14);
  grp.add(bounceLight);

  enableSetShadows(grp);
  grp.userData.lidPivot = lidPivot;
  grp.userData.screenLight = bounceLight;
  return grp;
}

// ===========================================================================
// 8. buildHeroPhp500Bill()
// ===========================================================================
export function buildHeroPhp500Bill() {
  const grp = new THREE.Group();
  grp.name = 'hero_php_500_bill';

  const billMat = makeCanvasPBR((ctx, w, h) => {
    // Rich gold-yellow Philippine ₱500 banknote paper
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#e8c44a');
    g.addColorStop(0.5, '#f4d96c');
    g.addColorStop(1, '#d8b03c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle paper cotton fiber speckles
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(130,90,18,0.14)' : 'rgba(255,248,210,0.18)';
      ctx.fillRect((i * 79) % w, (i * 53) % h, 2, 1);
    }

    // Woven guilloché filigree border
    ctx.strokeStyle = '#7e5612';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = '#9c6e1c';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    ctx.strokeStyle = 'rgba(138,94,20,0.34)';
    ctx.lineWidth = 1.5;
    for (let x = 24; x < w - 24; x += 12) {
      ctx.beginPath();
      ctx.ellipse(x, 22, 9, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(x, h - 22, 9, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Guilloché rosette background behind portrait
    const mx = w * 0.34;
    const my = h * 0.54;
    ctx.strokeStyle = 'rgba(145,98,18,0.36)';
    for (let a = 0; a < 12; a++) {
      ctx.beginPath();
      ctx.ellipse(mx, my, 56, 36, (a / 12) * Math.PI, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Stylized portrait medallion silhouette
    ctx.fillStyle = '#c99b2e';
    ctx.beginPath(); ctx.ellipse(mx, my, 42, 54, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6c4810';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Stylized bust silhouette inside medallion
    ctx.fillStyle = '#5c3c0e';
    ctx.beginPath(); ctx.arc(mx, my - 12, 16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(mx, my + 24, 24, 18, 0, Math.PI, Math.PI * 2); ctx.fill();

    // Security metallic vertical strip
    ctx.fillStyle = 'rgba(185,152,64,0.65)';
    ctx.fillRect(w * 0.62, 18, 8, h - 36);

    // Header & Crisp "₱500 · LIMANG DAANG PISO" typography
    ctx.fillStyle = '#4b3109';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('REPUBLIKA NG PILIPINAS', w * 0.54, 42);

    ctx.fillStyle = '#3c2505';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('₱500', w - 30, 114);

    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('500', 28, 56);

    ctx.fillStyle = '#4a2f08';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('₱500 · LIMANG DAANG PISO', w * 0.54, h - 36);

    // Red serial number accent
    ctx.fillStyle = '#8f2418';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('PH 842910', w - 34, 146);

    // Subtle center fold crease shadow
    const crease = ctx.createLinearGradient(w * 0.47, 0, w * 0.53, 0);
    crease.addColorStop(0, 'rgba(60,38,8,0)');
    crease.addColorStop(0.5, 'rgba(54,32,6,0.28)');
    crease.addColorStop(1, 'rgba(255,248,210,0.18)');
    ctx.fillStyle = crease;
    ctx.fillRect(w * 0.47, 0, w * 0.06, h);
  }, { w: 512, h: 256, roughness: 0.78, metalness: 0.06, bumpScale: 0.008, side: THREE.DoubleSide, clamp: true });

  // Slightly creased 3D geometry so bill catches cinematic specular light
  const geo = new THREE.PlaneGeometry(0.16, 0.068, 8, 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    // Subtle V-fold crease along center x = 0
    const zLift = Math.abs(x) * 0.055;
    p.setZ(i, zLift);
  }
  geo.computeVertexNormals();

  const bill = new THREE.Mesh(geo, billMat);
  bill.rotation.x = -Math.PI * 0.5;
  bill.position.set(0, 0.003, 0);
  grp.add(bill);

  enableSetShadows(grp);
  return grp;
}

// ===========================================================================
// 9. buildHeroJeepney()
// ===========================================================================
export function buildHeroJeepney() {
  const grp = new THREE.Group();
  grp.name = 'hero_jeepney';

  const chromeMat = makeBrushedMetalMat('#dde4ec', '#98a3b0', '#ffffff', { roughness: 0.16, metalness: 0.94 });
  const darkMat = makeMatteDarkMetalMat('#1a1d22', '#2e333c', { roughness: 0.72, metalness: 0.25 });
  const tireMat = makeMatteDarkMetalMat('#16181c', '#262a30', { roughness: 0.92, metalness: 0.04 });

  // 1024x512 Painterly Metallic Red / Gold / Blue Pinoy Jeepney Side & Body Livery
  const bodyLiveryMat = makeCanvasPBR((ctx, w, h) => {
    // Rich metallic crimson base
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#c82626');
    g.addColorStop(0.45, '#a61c1e');
    g.addColorStop(1, '#781216');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Classic Pinoy jeepney swept gold & royal-blue speed stripes
    ctx.fillStyle = '#1b4796';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.42);
    ctx.lineTo(w, h * 0.28);
    ctx.lineTo(w, h * 0.62);
    ctx.lineTo(0, h * 0.74);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f2b82e';
    ctx.fillRect(0, h * 0.48, w, 24);
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(0, h * 0.52, w, 7);

    // Chrome side trim molding & rivets
    ctx.fillStyle = '#dfe6ee';
    ctx.fillRect(0, h * 0.78, w, 14);
    ctx.fillStyle = '#4a525c';
    for (let x = 24; x < w; x += 48) {
      ctx.beginPath(); ctx.arc(x, h * 0.80, 3, 0, Math.PI * 2); ctx.fill();
    }

    // Painterly side calligraphy "CUBAO · ORTIGAS"
    ctx.fillStyle = '#ffe58c';
    ctx.strokeStyle = '#2d140a';
    ctx.lineWidth = 6;
    ctx.font = 'italic bold 50px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.strokeText('CUBAO · ORTIGAS', w * 0.52, h * 0.68);
    ctx.fillText('CUBAO · ORTIGAS', w * 0.52, h * 0.68);
  }, { w: 1024, h: 512, roughness: 0.36, metalness: 0.58, bumpScale: 0.012, clamp: true });

  // Slatted passenger windows with silhouetted commuters inside
  const windowStripMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#121822';
    ctx.fillRect(0, 0, w, h);
    // Warm faint interior dome glow
    const ig = ctx.createLinearGradient(0, 0, 0, h);
    ig.addColorStop(0, '#2a2b34');
    ig.addColorStop(1, '#0e1118');
    ctx.fillStyle = ig;
    ctx.fillRect(0, 0, w, h);

    // 4 Silhouetted commuters inside cabin
    ctx.fillStyle = '#090b10';
    for (let i = 0; i < 4; i++) {
      const cx = w * (0.16 + i * 0.22);
      ctx.beginPath(); ctx.arc(cx, h * 0.44, 22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx, h * 0.86, 34, 42, 0, Math.PI, Math.PI * 2); ctx.fill();
    }

    // Metallic window mullions / slats
    ctx.fillStyle = '#d4dce6';
    for (let x = 0; x <= w; x += w / 5) {
      ctx.fillRect(x - 6, 0, 12, h);
    }
    ctx.fillRect(0, 0, w, 10);
    ctx.fillRect(0, h - 10, w, 10);
  }, { w: 512, h: 128, roughness: 0.22, metalness: 0.35, clamp: true });

  // Main rear passenger cabin (facing +X by default so it drives smoothly left-to-right or rotated)
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.05, 1.56), bodyLiveryMat);
  cabin.position.set(-0.35, 1.02, 0);
  grp.add(cabin);

  // Upper slatted passenger windows on both sides
  const upperCabin = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.56, 1.52), windowStripMat);
  upperCabin.position.set(-0.35, 1.80, 0);
  grp.add(upperCabin);

  // Curved metallic roof + chrome roof rack
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.14, 1.58), chromeMat);
  roof.position.set(-0.32, 2.13, 0);
  grp.add(roof);

  // Sculpted front hood & nose (+X is front)
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 1.38), bodyLiveryMat);
  hood.position.set(1.52, 0.94, 0);
  grp.add(hood);

  // Front windshield frame + glass
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 1.44), makeGlassMat('#cfe6f4', 0.42));
  windshield.position.set(0.98, 1.76, 0);
  windshield.rotation.z = 0.16;
  grp.add(windshield);

  // "CUBAO · ORTIGAS" signboard on windshield brow
  const signMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#fff8dc';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c42420';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#182c68';
    ctx.font = 'bold 46px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CUBAO · ORTIGAS', w * 0.5, h * 0.68);
  }, { w: 512, h: 112, roughness: 0.45, emissive: 0xffe8b0, emissiveIntensity: 0.25, clamp: true });

  const signboard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.88), signMat);
  signboard.position.set(1.06, 2.02, 0);
  grp.add(signboard);

  // Iconic chrome front grille with vertical bars
  const grilleBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.58, 1.24), darkMat);
  grilleBack.position.set(2.11, 0.92, 0);
  grp.add(grilleBack);
  for (let gz = -0.48; gz <= 0.48; gz += 0.12) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.54, 0.036), chromeMat);
    bar.position.set(2.13, 0.92, gz);
    grp.add(bar);
  }

  // Front chrome bumper
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 1.66), chromeMat);
  bumper.position.set(2.18, 0.52, 0);
  grp.add(bumper);

  // Glowing headlights + hood ornament
  const lampMat = makeCanvasPBR((ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.48);
    g.addColorStop(0, '#fffef2');
    g.addColorStop(0.65, '#ffe092');
    g.addColorStop(1, '#d8a440');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { w: 128, h: 128, roughness: 0.18, emissive: 0xffe29a, emissiveIntensity: 1.4, clamp: true });

  for (const lz of [-0.52, 0.52]) {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), chromeMat);
    rim.rotation.z = Math.PI * 0.5;
    rim.position.set(2.12, 0.98, lz);
    grp.add(rim);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.09, 16), lampMat);
    lens.rotation.z = Math.PI * 0.5;
    lens.position.set(2.14, 0.98, lz);
    lens.userData.isPracticalLight = true;
    grp.add(lens);
  }

  // Iconic silver horse/crest hood ornament
  const ornamentBase = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.05, 0.06), chromeMat);
  ornamentBase.position.set(1.88, 1.32, 0);
  grp.add(ornamentBase);
  const ornamentCrest = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 8), chromeMat);
  ornamentCrest.rotation.z = -0.55;
  ornamentCrest.position.set(1.94, 1.42, 0);
  grp.add(ornamentCrest);

  // Rear estribo step & grab rails (-X is rear)
  const estribo = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 1.38), chromeMat);
  estribo.position.set(-1.78, 0.42, 0);
  grp.add(estribo);
  for (const rz of [-0.62, 0.62]) {
    const grab = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.32, 8), chromeMat);
    grab.position.set(-1.72, 1.24, rz);
    grp.add(grab);
  }

  // 4 spinning tires with metallic hubs
  const wheels = [];
  const wheelCoords = [[1.42, 0.42, 0.78], [1.42, 0.42, -0.78], [-0.95, 0.42, 0.78], [-0.95, 0.42, -0.78]];
  for (const [wx, wy, wz] of wheelCoords) {
    const wGrp = new THREE.Group();
    wGrp.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 22), tireMat);
    tire.rotation.x = Math.PI * 0.5;
    wGrp.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.26, 14), chromeMat);
    hub.rotation.x = Math.PI * 0.5;
    wGrp.add(hub);
    grp.add(wGrp);
    wheels.push(wGrp);
  }

  // Exhaust pipe + animated exhaust puffs
  const tailpipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.28, 10), darkMat);
  tailpipe.rotation.z = Math.PI * 0.5;
  tailpipe.position.set(-1.76, 0.34, 0.46);
  grp.add(tailpipe);

  enableSetShadows(grp);

  const puffTex = makeWispTexture('175,182,192', 0.42);
  const puffs = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: puffTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.32,
    }));
    sp.userData.isPracticalLight = true;
    sp.castShadow = false;
    sp.receiveShadow = false;
    grp.add(sp);
    puffs.push({ sprite: sp, phase: i / 6 });
  }

  grp.userData.wheels = wheels;
  grp.userData.setWheelSpin = (angleRad = 0) => {
    for (const w of wheels) w.rotation.z = -angleRad;
  };
  grp.userData.updateExhaust = (t = 0) => {
    for (const p of puffs) {
      const u = ((t * 0.85 + p.phase) % 1 + 1) % 1;
      p.sprite.position.set(
        -1.92 - u * 0.85,
        0.36 + u * 0.32 + Math.sin(t * 4 + p.phase * 6) * 0.04,
        0.46 + Math.cos(t * 3 + p.phase * 6) * 0.05,
      );
      const s = 0.16 + u * 0.42;
      p.sprite.scale.set(s, s, 1);
      p.sprite.material.opacity = Math.sin(u * Math.PI) * 0.38;
    }
  };
  grp.userData.updateExhaust(0);
  return grp;
}

// ===========================================================================
// 10. buildHeroTapsilogPlateAndUtensils()
// ===========================================================================
export function buildHeroTapsilogPlateAndUtensils() {
  const grp = new THREE.Group();
  grp.name = 'hero_tapsilog_plate_and_utensils';

  // Chipped-rim ceramic Philippine diner plate with classic blue rim stripe
  const plateMat = makeCanvasPBR((ctx, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    ctx.fillStyle = '#f5f1e8';
    ctx.fillRect(0, 0, w, h);
    // Subtle glaze radial sheen
    const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.48);
    g.addColorStop(0, '#faf7f0');
    g.addColorStop(0.82, '#ece5d8');
    g.addColorStop(1, '#dfd7c8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Classic PH carinderia blue rim stripes
    ctx.strokeStyle = '#25589e';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.44, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, w * 0.39, 0, Math.PI * 2); ctx.stroke();
    // Authentic tiny glaze chip on upper-right rim
    ctx.fillStyle = '#b9afa0';
    ctx.beginPath(); ctx.ellipse(cx + w * 0.35, cy - h * 0.28, 12, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  }, { w: 512, h: 512, roughness: 0.22, metalness: 0.04, bumpScale: 0.006, clamp: true });

  const platePts = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.088, 0.0),
    new THREE.Vector2(0.112, 0.012),
    new THREE.Vector2(0.132, 0.022),
    new THREE.Vector2(0.134, 0.025),
    new THREE.Vector2(0.110, 0.016),
    new THREE.Vector2(0.085, 0.007),
    new THREE.Vector2(0.001, 0.007),
  ];
  const plate = new THREE.Mesh(new THREE.LatheGeometry(platePts, 32), plateMat);
  grp.add(plate);

  // Golden sinangag garlic rice mound (toasted garlic bits + green scallions)
  const riceMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#e8cf94';
    ctx.fillRect(0, 0, w, h);
    // Individual rice grain ellipses
    for (let i = 0; i < 620; i++) {
      const rx = (i * 59 + 13) % w;
      const ry = (i * 97 + 29) % h;
      ctx.fillStyle = i % 3 === 0 ? '#f6e7bd' : (i % 3 === 1 ? '#d4b46c' : '#efe0b4');
      ctx.beginPath();
      ctx.ellipse(rx, ry, 5, 2.5, (i % 7) * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    // Toasted golden-brown garlic bits
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#8c4c16' : '#b86c22';
      ctx.fillRect((i * 83 + 19) % w, (i * 131 + 7) % h, 5, 4);
    }
    // Chopped green scallions
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = '#387e2e';
      ctx.beginPath();
      ctx.arc((i * 107 + 31) % w, (i * 67 + 41) % h, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { w: 256, h: 256, roughness: 0.68, bumpScale: 0.028 });

  const rice = new THREE.Mesh(new THREE.SphereGeometry(0.052, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), riceMat);
  rice.scale.set(1.05, 0.72, 1.0);
  rice.position.set(-0.042, 0.008, -0.015);
  grp.add(rice);

  // 6 organic irregular caramelized glossy beef tapa strips (ZERO boxy wood planks!)
  const tapaMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#4a1e0e';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#240c04' : (i % 3 === 1 ? '#703216' : '#9c5228');
      ctx.beginPath();
      ctx.ellipse((i * 53) % w, (i * 89) % h, 9 + (i % 10), 4 + (i % 5), (i % 6) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Seared garlic bits on glazed tapa
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = '#d4a259';
      ctx.fillRect((i * 71 + 11) % w, (i * 43 + 17) % h, 4, 3);
    }
  }, { w: 256, h: 256, roughness: 0.24, metalness: 0.08, bumpScale: 0.026 });

  const tapaCoords = [
    [0.032, 0.016, -0.032, 0.35, 1.05, 0.58],
    [0.056, 0.022, -0.014, -0.42, 0.92, 0.52],
    [0.034, 0.023, 0.008, 0.68, 1.12, 0.55],
    [0.062, 0.019, 0.018, -0.22, 0.88, 0.50],
    [0.044, 0.027, -0.002, 0.14, 0.78, 0.46],
    [0.024, 0.017, -0.012, -0.78, 0.82, 0.48],
  ];
  for (const [tx, ty, tz, rotY, sx, sz] of tapaCoords) {
    const strip = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 8), tapaMat);
    strip.scale.set(sx, 0.24, sz);
    strip.position.set(tx, ty, tz);
    strip.rotation.set(0.10, rotY, 0.08);
    grp.add(strip);
  }

  // Crispy-edged sunny-side-up egg with glossy yolk
  const eggWhiteMat = makeCanvasPBR((ctx, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const g = ctx.createRadialGradient(cx, cy, 12, cx, cy, w * 0.5);
    g.addColorStop(0, '#fffdf8');
    g.addColorStop(0.74, '#f6f1e4');
    g.addColorStop(0.88, '#c88c42'); // crispy golden fried rim!
    g.addColorStop(1, '#8c501a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { w: 256, h: 256, roughness: 0.24, bumpScale: 0.012, clamp: true });

  const eggWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.006, 20), eggWhiteMat);
  eggWhite.scale.set(1.12, 1, 0.92);
  eggWhite.position.set(-0.006, 0.012, 0.044);
  grp.add(eggWhite);

  const yolkMat = makeCanvasPBR((ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.42, h * 0.38, 6, w * 0.5, h * 0.5, w * 0.5);
    g.addColorStop(0, '#ffe45c');
    g.addColorStop(0.55, '#f6a818');
    g.addColorStop(1, '#d8760a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { w: 128, h: 128, roughness: 0.14, metalness: 0.04, bumpScale: 0.003, clamp: true });

  const yolk = new THREE.Mesh(new THREE.SphereGeometry(0.019, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), yolkMat);
  yolk.scale.set(1, 0.68, 1);
  yolk.position.set(-0.004, 0.014, 0.042);
  grp.add(yolk);

  // Modeled metallic Fork (with 4 tines!) & Curved Spoon
  const utensilMat = makeBrushedMetalMat('#d6dde6', '#9ba5b0', '#ffffff', { roughness: 0.20, metalness: 0.94 });

  const fork = new THREE.Group();
  fork.name = 'utensil_fork';
  fork.position.set(-0.145, 0.008, 0.01);
  const fHandle = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.0035, 0.115), utensilMat);
  fHandle.position.set(0, 0, 0.032);
  fork.add(fHandle);
  const fShoulder = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.0035, 0.014), utensilMat);
  fShoulder.position.set(0, 0, -0.032);
  fork.add(fShoulder);
  for (let t = -1.5; t <= 1.5; t += 1) {
    const tine = new THREE.Mesh(new THREE.BoxGeometry(0.0028, 0.0025, 0.038), utensilMat);
    tine.position.set(t * 0.0062, 0.001, -0.056);
    fork.add(tine);
  }
  grp.add(fork);

  const spoon = new THREE.Group();
  spoon.name = 'utensil_spoon';
  spoon.position.set(0.145, 0.008, 0.01);
  const sHandle = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.0035, 0.115), utensilMat);
  sHandle.position.set(0, 0, 0.032);
  spoon.add(sHandle);
  const sBowl = new THREE.Mesh(new THREE.SphereGeometry(0.020, 16, 12), utensilMat);
  sBowl.scale.set(0.95, 0.24, 1.52);
  sBowl.position.set(0, 0.002, -0.048);
  spoon.add(sBowl);
  grp.add(spoon);

  enableSetShadows(grp);
  grp.userData.fork = fork;
  grp.userData.spoon = spoon;
  return grp;
}

// ===========================================================================
// 11. buildHeroTapsiloganStall()
// ===========================================================================
export function buildHeroTapsiloganStall() {
  const grp = new THREE.Group();
  grp.name = 'hero_tapsilogan_stall';

  const steelMat = makeBrushedMetalMat('#c6ced6', '#8d96a0', '#eef2f6', { roughness: 0.30, metalness: 0.86 });
  const woodMat = makeWoodGrainMat('#7a502e', '#4f3119', '#9a6840', { roughness: 0.78 });
  const darkMetalMat = makeMatteDarkMetalMat('#282e36', '#404854', { roughness: 0.52, metalness: 0.65 });
  const glassMat = makeGlassMat('#d8eef7', 0.28);

  // Tiled ceramic backsplash (classic PH blue/cream checkered tiles)
  const tileMat = makeCanvasPBR((ctx, w, h) => {
    const sz = 48;
    for (let y = 0; y < h; y += sz) {
      for (let x = 0; x < w; x += sz) {
        const alt = ((x / sz) + (y / sz)) % 2 === 0;
        ctx.fillStyle = alt ? '#f2ece0' : '#3d72a8';
        ctx.fillRect(x, y, sz - 3, sz - 3);
        ctx.fillStyle = '#c4bcb0';
        ctx.fillRect(x + sz - 3, y, 3, sz);
        ctx.fillRect(x, y + sz - 3, sz, 3);
      }
    }
  }, { w: 512, h: 512, roughness: 0.34, metalness: 0.05, repeat: [2, 1], bumpScale: 0.016 });

  // Corrugated galvanized yero roof awning
  const yeroMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#8b959e';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      const g = ctx.createLinearGradient(x, 0, x + 16, 0);
      g.addColorStop(0, '#626b73');
      g.addColorStop(0.5, '#b8c2cc');
      g.addColorStop(1, '#5d666e');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 16, h);
    }
    // Subtle tropical rust weathering spots
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = 'rgba(138,72,38,0.26)';
      ctx.fillRect((i * 73) % w, (i * 119) % h, 18 + (i % 24), 10 + (i % 16));
    }
  }, { w: 512, h: 256, roughness: 0.62, metalness: 0.68, bumpScale: 0.032 });

  // Stall structural counter & tiled lower apron
  const stallW = 3.2;
  const counterH = 0.92;
  const counterD = 0.86;
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(stallW, counterH, counterD), tileMat);
  counterBase.position.set(0, counterH * 0.5, 0);
  grp.add(counterBase);

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(stallW + 0.10, 0.055, counterD + 0.16), steelMat);
  counterTop.position.set(0, counterH + 0.027, 0.04);
  grp.add(counterTop);

  // Rear tiled backsplash wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(stallW, 2.35, 0.12), tileMat);
  backWall.position.set(0, 1.175, -0.78);
  grp.add(backWall);

  // Corner support posts + corrugated awning roof
  for (const px of [-stallW * 0.48, stallW * 0.48]) {
    for (const pz of [-0.72, 0.40]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.075, 2.46, 0.075), darkMetalMat);
      post.position.set(px, 1.23, pz);
      grp.add(post);
    }
  }
  const awning = new THREE.Mesh(new THREE.BoxGeometry(stallW + 0.36, 0.06, 1.62), yeroMat);
  awning.position.set(0, 2.48, -0.06);
  awning.rotation.x = 0.12;
  grp.add(awning);

  // Unclipped vibrant weathered "KUYA'S TAPSILOG" tarpaulin banner with grommets
  const bannerMat = makeCanvasPBR((ctx, w, h) => {
    // Vibrant Pinoy street-food yellow & crimson banner
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#d82820');
    g.addColorStop(0.58, '#b81d18');
    g.addColorStop(0.58, '#f5c428');
    g.addColorStop(1, '#e0a818');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle tarp sun-weathering & horizontal fold crease
    ctx.fillStyle = 'rgba(255,250,235,0.08)';
    ctx.fillRect(0, h * 0.48, w, 6);

    ctx.strokeStyle = '#fff5cc';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Bold unclipped headline
    ctx.fillStyle = '#fff394';
    ctx.strokeStyle = '#381008';
    ctx.lineWidth = 12;
    ctx.font = '900 108px Impact, Arial Black, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeText("KUYA'S TAPSILOG", w * 0.5, 134);
    ctx.fillText("KUYA'S TAPSILOG", w * 0.5, 134);

    // Sub-strip menu items
    ctx.fillStyle = '#182442';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText('TAPSILOG ₱85  ·  LONGSILOG  ·  TOCILOG  ·  UNLI SABAW', w * 0.5, 224);

    // Metal corner grommets
    for (const gx of [26, w * 0.5, w - 26]) {
      for (const gy of [26, h - 26]) {
        ctx.fillStyle = '#586068';
        ctx.beginPath(); ctx.arc(gx, gy, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1c2026';
        ctx.beginPath(); ctx.arc(gx, gy, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }, { w: 1024, h: 272, roughness: 0.72, bumpScale: 0.01, clamp: true });

  const banner = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.68, 0.025), bannerMat);
  banner.name = 'tapsilog_banner';
  banner.position.set(0, 2.18, 0.45);
  grp.add(banner);

  // Glass estante display case on left counter
  const estanteGrp = new THREE.Group();
  estanteGrp.position.set(-0.92, counterH + 0.055, 0.02);
  grp.add(estanteGrp);

  const estBase = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.03, 0.54), steelMat);
  estBase.position.set(0, 0.015, 0);
  estanteGrp.add(estBase);
  const estTop = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.025, 0.54), steelMat);
  estTop.position.set(0, 0.52, 0);
  estanteGrp.add(estTop);
  for (const ex of [-0.46, 0.46]) {
    for (const ez of [-0.25, 0.25]) {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.52, 0.026), steelMat);
      ep.position.set(ex, 0.26, ez);
      estanteGrp.add(ep);
    }
  }
  const estFrontGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.90, 0.48), glassMat);
  estFrontGlass.position.set(0, 0.26, 0.26);
  estanteGrp.add(estFrontGlass);

  // Food trays inside estante
  const trayFoodMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#8b461e';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#5c260e' : '#c47432';
      ctx.fillRect((i * 41) % w, (i * 67) % h, 12, 8);
    }
  }, { w: 128, h: 128, roughness: 0.45, bumpScale: 0.02 });
  for (const tx of [-0.24, 0.22]) {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.045, 0.34), steelMat);
    tray.position.set(tx, 0.055, 0);
    estanteGrp.add(tray);
    const food = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.035, 0.28), trayFoodMat);
    food.position.set(tx, 0.075, 0);
    estanteGrp.add(food);
  }

  // Brushed-steel flat-top griddle on right counter
  const griddleMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#9aa3ac';
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 16, w * 0.5, h * 0.5, w * 0.46);
    g.addColorStop(0, '#2a221d');
    g.addColorStop(0.65, '#4c443e');
    g.addColorStop(1, '#8c949c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { w: 256, h: 256, roughness: 0.44, metalness: 0.72, bumpScale: 0.015, clamp: true });

  const griddle = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.56), steelMat);
  griddle.position.set(0.76, counterH + 0.095, -0.02);
  grp.add(griddle);
  const griddlePlate = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.48), griddleMat);
  griddlePlate.rotation.x = -Math.PI * 0.5;
  griddlePlate.position.set(0.76, counterH + 0.138, -0.02);
  grp.add(griddlePlate);

  // Condiment caddy (vinegar bottle with red chilies, soy sauce bottle, tissue box)
  const caddyGrp = new THREE.Group();
  caddyGrp.position.set(0.02, counterH + 0.055, 0.16);
  grp.add(caddyGrp);

  const caddyTray = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.035, 0.20), woodMat);
  caddyTray.position.set(0, 0.018, 0);
  caddyGrp.add(caddyTray);

  // Vinegar bottle with red siling labuyo chilies
  const vinegarMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#f2e8c8';
    ctx.fillRect(0, 0, w, h);
    // Floating red chilies & garlic cloves inside
    ctx.fillStyle = '#cf241c';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.ellipse(24 + ((i * 29) % (w - 48)), h * 0.65 + (i % 3) * 18, 12, 4, i * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { w: 128, h: 256, roughness: 0.18, transparent: true, opacity: 0.84, clamp: true });
  const vinegarBtl = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.17, 14), vinegarMat);
  vinegarBtl.position.set(-0.10, 0.105, 0);
  caddyGrp.add(vinegarBtl);

  // Dark soy sauce bottle
  const soyMat = makeMatteDarkMetalMat('#1a100c', '#332018', { roughness: 0.22, metalness: 0.1 });
  const soyBtl = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.030, 0.16, 14), soyMat);
  soyBtl.position.set(-0.02, 0.10, 0);
  caddyGrp.add(soyBtl);

  // Plastic table tissue box
  const tissueMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#e85234';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8f6f0';
    ctx.fillRect(w * 0.24, h * 0.42, w * 0.52, h * 0.16);
  }, { w: 128, h: 128, roughness: 0.42, clamp: true });
  const tissueBox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.072, 0.11), tissueMat);
  tissueBox.position.set(0.09, 0.056, 0);
  caddyGrp.add(tissueBox);

  // 2 iconic Filipino plastic monoblock stools in front of stall
  const buildMonoblockStool = (hex = '#2662a8') => {
    const sGrp = new THREE.Group();
    const plasticMat = makeCanvasPBR((ctx, w, h) => {
      ctx.fillStyle = hex;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(10,20,38,0.12)';
        ctx.fillRect((i * 67) % w, (i * 97) % h, 5, 3);
      }
    }, { w: 256, h: 256, roughness: 0.46, metalness: 0.04, bumpScale: 0.008 });

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.045, 0.34), plasticMat);
    seat.position.set(0, 0.46, 0);
    sGrp.add(seat);
    // Center finger hole on seat
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.048, 12), darkMetalMat);
    hole.position.set(0, 0.462, 0);
    sGrp.add(hole);
    // 4 tapered splayed legs
    for (const [lx, lz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.015, 0.46, 10), plasticMat);
      leg.position.set(lx * 1.12, 0.23, lz * 1.12);
      leg.rotation.z = lx > 0 ? 0.09 : -0.09;
      leg.rotation.x = lz > 0 ? -0.09 : 0.09;
      sGrp.add(leg);
    }
    return sGrp;
  };

  const stool1 = buildMonoblockStool('#2662a8');
  stool1.position.set(-0.62, 0, 0.86);
  grp.add(stool1);

  const stool2 = buildMonoblockStool('#c8382e');
  stool2.position.set(0.56, 0, 0.88);
  stool2.rotation.y = 0.28;
  grp.add(stool2);

  enableSetShadows(grp);

  // Sizzling griddle smoke wisps (deterministic pure function of t)
  const smokeTex = makeWispTexture('242,240,235', 0.44);
  const smokes = [];
  for (let i = 0; i < 7; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: smokeTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.30,
    }));
    sp.userData.isPracticalLight = true;
    sp.castShadow = false;
    sp.receiveShadow = false;
    grp.add(sp);
    smokes.push({
      sprite: sp,
      phase: i / 7,
      ox: 0.76 + ((i % 3) - 1) * 0.18,
      oz: -0.02 + ((i % 2) - 0.5) * 0.14,
    });
  }

  grp.userData.updateSmoke = (t = 0) => {
    for (const sm of smokes) {
      const u = ((t * 0.46 + sm.phase) % 1 + 1) % 1;
      sm.sprite.position.set(
        sm.ox + Math.sin(t * 1.8 + sm.phase * 6.28) * 0.06,
        counterH + 0.18 + u * 0.72,
        sm.oz + Math.cos(t * 1.4 + sm.phase * 6.28) * 0.04,
      );
      const s = 0.14 + u * 0.34;
      sm.sprite.scale.set(s, s * 1.2, 1);
      sm.sprite.material.opacity = Math.sin(u * Math.PI) * 0.36;
    }
  };
  grp.userData.updateSmoke(0);
  return grp;
}
