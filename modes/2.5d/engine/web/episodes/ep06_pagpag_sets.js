/**
 * Earl Studio (2.5D Connected 3D Diorama — EP06: 'Yung Hindi Nag-Pagpag — Grade-A Polish Pass)
 * Fixes every Role-2 Visual QA defect (D1-D15):
 *   - D1: NormalBlending under_door_spill + renderOrder-elevated dark dragging-feet shadow blocker on floor & crack
 *   - D2/D9: High-contrast pale-slate mattress with deep -0.18m bowl sink + dark crease folds + softly draped curved quilt blanket (zero box-slab!)
 *   - D5: Realistic dark wet-water barefoot prints (#0b1018 core, subtle wet specular glints, ZERO neon-cyan cartoon outline!)
 *   - D7: Readable moonlit stormy night sky dome (clouds, pale moon, stars visible above lower barrio roofline!),
 *         mullioned curtained barrio house windows, covered lamay porch, strict exterior-only rain (z <= -2.4), true PH sidecar tricycle
 *   - D8: Layered curling candle-wax & old-flower smoke tendril wisps (opacity 0.42-0.58)
 *   - D13: Moonlit jalousie window + diagonal slat moonlight beams painted cleanly across bedroom wall & floor
 *   - D14: Delicate tapered horizontal wispy ice-blue breath plume trailing from behind narrator's ear (zero spotlight blob!)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import {
  makeCanvasPBR,
  makeConcreteMat,
  buildWindowLightShaft,
} from '../core/env_25d_helpers.js';
import {
  makeSmoothMattePlasterMat,
  makePlywoodListonCeilingMat,
  makeContactAOShadow,
} from '../core/lighting_engine_25d.js';

export const EP06_SET_LIGHT_PRESETS = {
  WAKE_EXT: 'stormy_wake_night',
  HOME_INT: 'moonlit_indigo_bedroom',
};

function makeSoftGlowTexture(rgbStr = '255,155,61', peakAlpha = 0.85, radial = true) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (radial) {
    const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    g.addColorStop(0, `rgba(${rgbStr},${peakAlpha})`);
    g.addColorStop(0.45, `rgba(${rgbStr},${(peakAlpha * 0.52).toFixed(2)})`);
    g.addColorStop(1, `rgba(${rgbStr},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, `rgba(${rgbStr},${peakAlpha})`);
    g.addColorStop(0.55, `rgba(${rgbStr},${(peakAlpha * 0.45).toFixed(2)})`);
    g.addColorStop(1, `rgba(${rgbStr},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.globalCompositeOperation = 'destination-in';
    const gx = ctx.createLinearGradient(0, 0, 256, 0);
    gx.addColorStop(0, 'rgba(0,0,0,0)');
    gx.addColorStop(0.10, 'rgba(0,0,0,1)');
    gx.addColorStop(0.90, 'rgba(0,0,0,1)');
    gx.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gx;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSmokeTendrilTexture(rgbStr = '212,208,196') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  // Delicate, thin, softly-feathered curling candle-smoke tendrils (ZERO straight quad edge, ZERO harsh glare bars!)
  for (let k = 0; k < 3; k++) {
    ctx.save();
    ctx.filter = 'blur(4px)';
    const g = ctx.createLinearGradient(0, 215, 0, 40);
    g.addColorStop(0.0, `rgba(${rgbStr},0.0)`);
    g.addColorStop(0.22, `rgba(${rgbStr},${(0.28 - k * 0.04).toFixed(2)})`);
    g.addColorStop(0.68, `rgba(${rgbStr},${(0.18 - k * 0.03).toFixed(2)})`);
    g.addColorStop(1.0, `rgba(${rgbStr},0.0)`);
    ctx.strokeStyle = g;
    ctx.lineWidth = 7 - k * 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(96 + k * 24, 214);
    ctx.bezierCurveTo(64 + k * 22, 162, 178 - k * 16, 114, 118 + k * 14, 46);
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBreathPlumeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 128);
  // Delicate wispy horizontal cold-breath tendrils (NOT a round spotlight!)
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.filter = 'blur(5px)';
    const g = ctx.createLinearGradient(16, 64, 240, 64);
    g.addColorStop(0.0, 'rgba(170,218,255,0.0)');
    g.addColorStop(0.25, 'rgba(186,228,255,0.52)');
    g.addColorStop(0.70, 'rgba(165,214,255,0.28)');
    g.addColorStop(1.0, 'rgba(155,208,255,0.0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 10 + i * 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const y0 = 46 + i * 11;
    ctx.moveTo(20, y0);
    ctx.bezierCurveTo(85, y0 - 14 + i * 5, 155, y0 + 14 - i * 4, 236, y0 - 4);
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSlipperShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  // Unmistakable dark standing pair-of-feet / slippers shadow blocking the under-door amber light!
  ctx.save();
  ctx.filter = 'blur(6px)';
  ctx.fillStyle = 'rgba(4,6,10,0.98)';
  // Left & right standing feet silhouettes blocking the amber gap + cast shadow forward
  ctx.beginPath();
  ctx.ellipse(92, 118, 34, 92, -0.05, 0, Math.PI * 2);
  ctx.ellipse(164, 118, 34, 92, 0.05, 0, Math.PI * 2);
  ctx.fill();
  // Connecting dark leg/body shadow bridge near door edge
  ctx.fillRect(58, 12, 140, 72);
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWoodPlankMat(baseHex = '#2b221c', grooveHex = '#1b1410', roughness = 0.85, rep = [3, 3]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const plankH = h / 8;
    for (let i = 0; i < 8; i++) {
      const y = i * plankH;
      const tone = (i % 3 === 0) ? 'rgba(255,235,215,0.04)' : ((i % 2 === 0) ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.02)');
      ctx.fillStyle = tone;
      ctx.fillRect(0, y, w, plankH - 2);
      for (let g = 0; g < 18; g++) {
        ctx.fillStyle = g % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,230,200,0.03)';
        ctx.fillRect(0, y + (g * 7) % (plankH - 3), w, 2);
      }
      ctx.fillStyle = grooveHex;
      ctx.fillRect(0, y + plankH - 3, w, 3);
      const jx = ((i * 173 + 91) % (w - 40)) + 20;
      ctx.fillRect(jx, y, 2, plankH);
    }
  }, { w: 512, h: 512, roughness, bumpScale: 0.018, repeat: rep });
}

function makeMicroGrainPBR(hexStr = '#3b4048', {
  roughness = 0.86,
  metalness = 0.05,
  transparent = false,
  opacity = 1.0,
  emissive = 0x000000,
  emissiveIntensity = 0.0,
  side = THREE.FrontSide,
  depthWrite = true,
  blending = THREE.NormalBlending,
} = {}) {
  const mat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = hexStr;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.065)';
      ctx.fillRect((i * 47) % w, (i * 29) % h, 4, 3);
    }
  }, { w: 128, h: 128, roughness, metalness, bumpScale: 0.008, transparent, opacity, emissive, emissiveIntensity });
  mat.side = side;
  mat.depthWrite = depthWrite;
  mat.blending = blending;
  return mat;
}

function buildStormyNightSkyDome() {
  const grp = new THREE.Group();
  grp.name = 'stormy_night_sky_dome';

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Rich high-contrast stormy midnight-indigo sky gradient (reads clearly above barrio roofline!)
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0.0, '#091124');
  grad.addColorStop(0.28, '#142340');
  grad.addColorStop(0.50, '#223960');
  grad.addColorStop(0.68, '#2d4870');
  grad.addColorStop(1.0, '#0d1422');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Crisp twinkling stars in upper-sky breaks
  for (let i = 0; i < 220; i++) {
    const sx = (i * 197 + 43) % c.width;
    const sy = 20 + ((i * 71) % 210);
    const r = (i % 4 === 0) ? 2.1 : 1.2;
    ctx.fillStyle = `rgba(232,242,255,${(0.38 + (i % 4) * 0.16).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Prominent Moonlit Silver-Blue Storm Cloud Banks + Glowing Moon right in the -Z view direction!
  // On SphereGeometry backSide, -Z corresponds to u = 0.75 (x = 768 on 1024 canvas)!
  const moonX = c.width * 0.73;
  const moonY = c.height * 0.36;
  const halo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 150);
  halo.addColorStop(0, 'rgba(235,244,255,0.92)');
  halo.addColorStop(0.20, 'rgba(170,202,248,0.48)');
  halo.addColorStop(0.58, 'rgba(84,122,182,0.18)');
  halo.addColorStop(1, 'rgba(20,30,50,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 160, moonY - 160, 320, 320);
  ctx.fillStyle = '#f2f7ff';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
  ctx.fill();

  // Dramatic silver-rimmed storm clouds across horizon and mid-sky
  for (let i = 0; i < 44; i++) {
    const cx = (i * 113 + 19) % c.width;
    const cy = 155 + ((i * 37) % 165);
    const rx = 64 + (i % 5) * 26;
    const ry = 20 + (i % 4) * 9;
    const cg = ctx.createRadialGradient(cx, cy - ry * 0.35, 6, cx, cy, rx);
    const lit = (i % 2 === 0) ? '88,118,162' : '32,48,76';
    cg.addColorStop(0, `rgba(${lit},0.78)`);
    cg.addColorStop(0.55, `rgba(${lit},0.38)`);
    cg.addColorStop(1, `rgba(${lit},0)`);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const skyTex = new THREE.CanvasTexture(c);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(42, 32, 18),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false }),
  );
  dome.name = 'stormy_sky_sphere';
  grp.add(dome);

  // Visible drifting silver-indigo storm cloud layers right above the barrio houses!
  const cloudTex = makeSoftGlowTexture('112,144,190', 0.62, true);
  const clouds = [];
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      fog: false,
    }));
    const bx = -12 + i * 3.6;
    const by = 3.2 + (i % 3) * 0.85;
    const bz = -13.5 - (i % 2) * 2.2;
    sp.position.set(bx, by, bz);
    sp.scale.set(5.4 + (i % 3) * 1.8, 1.45 + (i % 2) * 0.5, 1);
    grp.add(sp);
    clouds.push({ sp, bx, speed: 0.08 + (i % 3) * 0.025 });
  }

  grp.userData.update = (t = 0) => {
    dome.rotation.y = t * 0.003;
    for (const cl of clouds) {
      cl.sp.position.x = ((cl.bx + t * cl.speed + 15) % 30) - 15;
    }
  };
  return grp;
}

function buildLamayFuneralWreath() {
  const grp = new THREE.Group();
  grp.name = 'lamay_funeral_wreath';

  const woodMat = makeWoodPlankMat('#4e3828', '#332318', 0.88, [1, 1]);
  const legGeo = new THREE.CylinderGeometry(0.022, 0.024, 1.55, 8);
  const legL = new THREE.Mesh(legGeo, woodMat);
  legL.position.set(-0.24, 0.74, 0.04);
  legL.rotation.z = -0.14;
  grp.add(legL);

  const legR = new THREE.Mesh(legGeo, woodMat);
  legR.position.set(0.24, 0.74, 0.04);
  legR.rotation.z = 0.14;
  grp.add(legR);

  const legBack = new THREE.Mesh(legGeo, woodMat);
  legBack.position.set(0, 0.74, -0.26);
  legBack.rotation.x = 0.22;
  grp.add(legBack);

  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.03), woodMat);
  crossBar.position.set(0, 0.84, 0.08);
  grp.add(crossBar);

  const foliageMat = makeMicroGrainPBR('#264429', { roughness: 0.90, metalness: 0.0 });
  const wreathBase = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.095, 10, 24), foliageMat);
  wreathBase.position.set(0, 1.28, 0.10);
  grp.add(wreathBase);

  const whitePetalMat = makeMicroGrainPBR('#d8d2b8', { roughness: 0.86 });
  const yellowPetalMat = makeMicroGrainPBR('#cab976', { roughness: 0.86 });
  const flowerGeo = new THREE.DodecahedronGeometry(0.068, 0);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const fl = new THREE.Mesh(flowerGeo, i % 3 === 0 ? yellowPetalMat : whitePetalMat);
    const rad = 0.36 + ((i % 2) * 0.03 - 0.015);
    fl.position.set(Math.cos(a) * rad, 1.28 + Math.sin(a) * rad, 0.165 + (i % 2) * 0.02);
    fl.scale.set(1.0, 1.0, 0.65);
    grp.add(fl);
  }

  const sashMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#e5dfd0';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#7c6f52';
    ctx.fillRect(0, 6, w, 4);
    ctx.fillRect(0, h - 10, w, 4);
    ctx.fillStyle = '#2d261f';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAALAM LOLO', w * 0.5, h * 0.62);
  }, { w: 256, h: 64, roughness: 0.82, clamp: true });
  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.11, 0.015), sashMat);
  sash.position.set(0, 1.26, 0.22);
  sash.rotation.z = -0.24;
  grp.add(sash);

  const ao = makeContactAOShadow(0.45, 0.40, 0.52);
  ao.position.set(0, 0.005, -0.05);
  grp.add(ao);
  return grp;
}

function buildPhTricycle3D() {
  // Unmistakable Philippine sidecar tricycle: slim motorcycle front wheel + fork + round headlight + curved-roof sidecar!
  const grp = new THREE.Group();
  grp.name = 'tricycle_ph';

  const sidecarMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#1f4172';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d4b45c';
    ctx.fillRect(0, h * 0.46, w, 14);
    ctx.fillStyle = '#922626';
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
    ctx.fillStyle = '#f2ead8';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TODA 04', w * 0.5, h * 0.32);
  }, { w: 256, h: 256, roughness: 0.58, metalness: 0.18, clamp: true });
  const tankMat = makeMicroGrainPBR('#8f2525', { roughness: 0.52, metalness: 0.24 });
  const darkMetal = makeMicroGrainPBR('#22262e', { roughness: 0.55, metalness: 0.45 });
  const chromeMat = makeMicroGrainPBR('#c4ceda', { roughness: 0.28, metalness: 0.68 });
  const rubberMat = makeMicroGrainPBR('#15171c', { roughness: 0.90 });
  const roofMat = makeMicroGrainPBR('#283a52', { roughness: 0.78 });
  const glassMat = makeMicroGrainPBR('#9ab8d4', { roughness: 0.15, transparent: true, opacity: 0.45 });
  const seatMat = makeMicroGrainPBR('#2c221d', { roughness: 0.88 });

  // Faces -X (drives left from x = +0.5 -> x = -9.5!)
  // Compact Sidecar Cab (+Z side) with open side boarding step!
  const cabRear = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.74), sidecarMat);
  cabRear.position.set(0.30, 0.58, 0.38);
  grp.add(cabRear);

  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.10, 0.72), darkMetal);
  cabFloor.position.set(-0.08, 0.34, 0.38);
  grp.add(cabFloor);

  // Curved Sidecar Nose Cone
  const cabNose = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.72, 12, 1, false, 0, Math.PI), sidecarMat);
  cabNose.rotation.x = Math.PI * 0.5;
  cabNose.rotation.z = Math.PI * 0.5;
  cabNose.position.set(-0.56, 0.54, 0.38);
  grp.add(cabNose);

  // Curved Pinoy Sidecar Canopy Roof + Thin Chrome Stanchions
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 1.32), roofMat);
  roof.position.set(0.04, 1.56, 0.10);
  grp.add(roof);

  const pillarGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.84, 8);
  for (const [px, pz] of [[-0.50, 0.72], [0.58, 0.72], [-0.42, -0.44], [0.58, -0.44]]) {
    const p = new THREE.Mesh(pillarGeo, chromeMat);
    p.position.set(px, 1.15, pz);
    grp.add(p);
  }

  // Windshield on sidecar front
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.44, 0.68), glassMat);
  windshield.position.set(-0.52, 1.06, 0.38);
  windshield.rotation.z = 0.22;
  grp.add(windshield);

  // Exposed Motorcycle Half (-Z side) — makes the tricycle silhouette unmistakable!
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.24), tankMat);
  tank.position.set(-0.34, 0.84, -0.34);
  grp.add(tank);

  const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.24), darkMetal);
  engineBlock.position.set(-0.24, 0.54, -0.34);
  grp.add(engineBlock);

  const motoSeat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.26), seatMat);
  motoSeat.position.set(0.20, 0.78, -0.34);
  grp.add(motoSeat);

  // Extended slanted motorcycle front fork + front fender + handlebars!
  for (const fz of [-0.44, -0.24]) {
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.020, 0.86, 8), chromeMat);
    fork.position.set(-0.84, 0.68, fz);
    fork.rotation.z = -0.38;
    grp.add(fork);
  }
  const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.16), tankMat);
  frontFender.position.set(-0.98, 0.64, -0.34);
  frontFender.rotation.z = 0.22;
  grp.add(frontFender);

  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.64, 8), chromeMat);
  handleBar.rotation.x = Math.PI * 0.5;
  handleBar.position.set(-0.68, 1.06, -0.34);
  grp.add(handleBar);

  // Passenger silhouette inside open sidecar cab in S3 (Narrator riding away!)
  const passSilhouette = new THREE.Group();
  const silMat = makeMicroGrainPBR('#213452', { roughness: 0.88 });
  const skinSil = makeMicroGrainPBR('#9e6c4b', { roughness: 0.86 });
  const silHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), skinSil);
  silHead.position.set(0.12, 1.18, 0.38);
  passSilhouette.add(silHead);
  const silTorso = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.38, 0.34), silMat);
  silTorso.position.set(0.12, 0.88, 0.38);
  passSilhouette.add(silTorso);
  passSilhouette.visible = false;
  grp.add(passSilhouette);

  // Driver on motorcycle
  const drvHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), makeMicroGrainPBR('#282422', { roughness: 0.88 }));
  drvHead.position.set(0.06, 1.28, -0.34);
  grp.add(drvHead);
  const drvTorso = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.40, 0.28), makeMicroGrainPBR('#303c4e', { roughness: 0.9 }));
  drvTorso.position.set(0.06, 0.98, -0.34);
  grp.add(drvTorso);

  // 3 Spinning Wheels (spin_axis: Z!) — front motorcycle wheel sticks out cleanly in front!
  const wheels = [];
  const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.11, 16);
  const hubGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.12, 10);
  const spokeGeo = new THREE.BoxGeometry(0.42, 0.036, 0.125);
  for (const [wx, wz] of [[-1.02, -0.34], [0.58, -0.34], [0.18, 0.76]]) {
    const wPivot = new THREE.Group();
    wPivot.position.set(wx, 0.28, wz);
    const tire = new THREE.Mesh(wheelGeo, rubberMat);
    tire.rotation.x = Math.PI * 0.5;
    wPivot.add(tire);
    const hub = new THREE.Mesh(hubGeo, chromeMat);
    hub.rotation.x = Math.PI * 0.5;
    wPivot.add(hub);
    const spk = new THREE.Mesh(spokeGeo, darkMetal);
    wPivot.add(spk);
    grp.add(wPivot);
    wheels.push(wPivot);
  }

  // Warm Halogen Round Motorcycle Headlight + Additive Cone Mesh cutting through rain!
  const hlBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 10, 8),
    makeMicroGrainPBR('#fff2cc', { roughness: 0.25, emissive: 0xfff2cc, emissiveIntensity: 0.96 }),
  );
  hlBulb.position.set(-0.98, 0.92, -0.34);
  grp.add(hlBulb);

  const sideBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.062, 10, 8),
    makeMicroGrainPBR('#ffe4a8', { roughness: 0.25, emissive: 0xffe4a8, emissiveIntensity: 0.94 }),
  );
  sideBulb.position.set(-0.82, 0.62, 0.38);
  grp.add(sideBulb);

  // D1 FIX: Realistic wet-asphalt headlight glow pool ON THE ROAD SURFACE (y=0.015) — ZERO floating air-cone triangle that can EVER cross foreground characters' faces!
  const roadGlowMat = new THREE.MeshBasicMaterial({
    map: makeSoftGlowTexture('255,232,168', 0.52, true),
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const hlRoadPool = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.15), roadGlowMat);
  hlRoadPool.rotation.x = -Math.PI * 0.5;
  hlRoadPool.position.set(-2.15, 0.015, -0.15);
  hlRoadPool.renderOrder = -10;
  grp.add(hlRoadPool);

  const ao = makeContactAOShadow(1.35, 0.95, 0.62);
  ao.position.set(-0.08, 0.008, 0.10);
  grp.add(ao);

  grp.userData.setWheelSpin = (distM) => {
    const rad = distM / 0.28;
    for (const w of wheels) w.rotation.z = rad;
  };
  grp.userData.setPassengerVisible = (vis) => {
    passSilhouette.visible = Boolean(vis);
  };
  return grp;
}

function buildWetFootprintTexture() {
  // D5 FIX: Realistic dark wet water barefoot prints (#0b1018 core, ZERO neon-cyan clipart outline!)
  // Subtle crisp silvery-white specular rim glints catching the downward phone light!
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);

  const traceFoot = () => {
    // Heel
    ctx.beginPath();
    ctx.ellipse(128, 392, 44, 60, 0, 0, Math.PI * 2);
    ctx.fill();
    // Arch + ball
    ctx.beginPath();
    ctx.moveTo(86, 376);
    ctx.bezierCurveTo(74, 312, 64, 232, 76, 174);
    ctx.bezierCurveTo(92, 130, 170, 136, 182, 188);
    ctx.bezierCurveTo(190, 238, 166, 286, 152, 332);
    ctx.bezierCurveTo(148, 355, 164, 378, 168, 392);
    ctx.lineTo(86, 376);
    ctx.closePath();
    ctx.fill();
    // 5 anatomical toes
    const toes = [
      [162, 108, 21, 27],
      [126, 98, 14, 21],
      [98, 108, 12, 18],
      [76, 124, 11, 15],
      [58, 146, 9, 12],
    ];
    for (const [tx, ty, rx, ry] of toes) {
      ctx.beginPath();
      ctx.ellipse(tx, ty, rx, ry, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  // 1) Soft wet moisture bleed halo darkening wood around print
  ctx.save();
  ctx.filter = 'blur(8px)';
  ctx.fillStyle = 'rgba(8,12,18,0.52)';
  traceFoot();
  ctx.restore();

  // 2) Deep dark wet core (#0a0f18)
  ctx.fillStyle = 'rgba(9,14,22,0.94)';
  traceFoot();

  // 3) Subtle realistic wet-meniscus specular water glints (NOT a cartoon outline!)
  ctx.save();
  ctx.filter = 'blur(1.5px)';
  ctx.fillStyle = 'rgba(206,226,248,0.56)';
  ctx.beginPath(); ctx.ellipse(146, 174, 20, 7, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(158, 100, 10, 5, -0.20, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(124, 91, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(138, 382, 18, 7, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(98, 224, 6, 18, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildBarrioHouseWindowMat(lit = true) {
  return makeCanvasPBR((ctx, w, h) => {
    if (lit) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#c79a5a');
      g.addColorStop(1, '#75532b');
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = '#1b2230';
    }
    ctx.fillRect(0, 0, w, h);
    // Curtains + wooden muntins (ZERO plain solid yellow stickers!)
    ctx.fillStyle = lit ? 'rgba(240,224,194,0.28)' : 'rgba(12,16,24,0.42)';
    ctx.fillRect(0, 0, w * 0.20, h);
    ctx.fillRect(w * 0.80, 0, w * 0.20, h);
    ctx.strokeStyle = '#241a13';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#241a13';
    ctx.fillRect(w * 0.5 - 4, 0, 8, h);
    ctx.fillRect(0, h * 0.5 - 4, w, 8);
  }, {
    w: 128,
    h: 128,
    roughness: 0.45,
    emissive: lit ? 0xc49250 : 0x000000,
    emissiveIntensity: lit ? 0.55 : 0.0,
    clamp: true,
  });
}

function buildLotA_WakeExt(guard) {
  const grp = new THREE.Group();
  grp.name = 'set_WAKE_EXT';

  // 1. Damp Ceramic Porch Tiles (roughness 0.35, muted warm-gray #4A4D52)
  const porchTileMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#4e5258';
    ctx.fillRect(0, 0, w, h);
    const step = 64;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const shade = ((x + y) / step) % 2 === 0 ? '#585d64' : '#474b52';
        ctx.fillStyle = shade;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
    for (let i = 0; i < 14; i++) {
      const px = (i * 97 + 31) % w;
      const py = (i * 61 + 19) % h;
      const g = ctx.createRadialGradient(px, py, 4, px, py, 46);
      g.addColorStop(0, 'rgba(190,218,248,0.20)');
      g.addColorStop(1, 'rgba(190,218,248,0)');
      ctx.fillStyle = g;
      ctx.fillRect(px - 46, py - 46, 92, 92);
    }
  }, { w: 512, h: 512, roughness: 0.35, metalness: 0.08, bumpScale: 0.014, repeat: [3, 2] });

  const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.12, 3.4), porchTileMat);
  porchFloor.position.set(0, -0.06, 0.15);
  porchFloor.receiveShadow = true;
  porchFloor.name = 'wake_porch_floor';
  grp.add(porchFloor);
  if (guard?.registerWalkable) {
    guard.registerWalkable(porchFloor, 'wake_porch_floor', { setId: 'WAKE_EXT', topY: 0.0 });
  }

  // Porch Roof Awning & Ceiling Beams (y = 2.68 so covered porch roof & fluorescent tube read clearly!)
  const ceilingMat = makePlywoodListonCeilingMat({ baseHex: '#504b44', battenHex: '#332e28' });
  const awning = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 3.8), ceilingMat);
  awning.position.set(0, 2.72, 0.30);
  grp.add(awning);

  const concreteMat = makeConcreteMat('#6d6962', [2, 2]);
  for (const px of [-3.2, -1.55, 1.25, 3.2]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.72, 0.22), concreteMat);
    col.position.set(px, 1.36, -1.50);
    grp.add(col);
  }
  const lowWallL = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.78, 0.18), makeSmoothMattePlasterMat(0x5b5852, 2, 1));
  lowWallL.position.set(-2.35, 0.39, -1.50);
  grp.add(lowWallL);
  const lowWallR = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.78, 0.18), makeSmoothMattePlasterMat(0x5b5852, 2, 1));
  lowWallR.position.set(2.22, 0.39, -1.50);
  grp.add(lowWallR);

  // Rusted Dark Iron Gate Frame pivoted on LEFT pillar (open outward so S03 Cousin has 100% unobstructed view!)
  const ironMat = makeMicroGrainPBR('#352c28', { roughness: 0.84, metalness: 0.35 });
  const gateFrame = new THREE.Group();
  gateFrame.position.set(-1.52, 0, -1.50);
  gateFrame.rotation.y = -1.24;
  const gateTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.04), ironMat);
  gateTop.position.set(0.58, 1.48, 0);
  gateFrame.add(gateTop);
  const gateBot = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.04), ironMat);
  gateBot.position.set(0.58, 0.18, 0);
  gateFrame.add(gateBot);
  for (let i = 0; i <= 6; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.38, 6), ironMat);
    bar.position.set(0.08 + i * 0.16, 0.83, 0);
    gateFrame.add(bar);
  }
  grp.add(gateFrame);

  // Side lamay house wall on left with warm curtained vigil window
  const houseSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.85, 4.4), makeSmoothMattePlasterMat(0x5d574d, 2, 2));
  houseSideWall.position.set(-3.45, 1.42, 0.35);
  grp.add(houseSideWall);

  const wakeWinGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.05), buildBarrioHouseWindowMat(true));
  wakeWinGlow.position.set(-3.32, 1.54, -0.25);
  wakeWinGlow.rotation.y = Math.PI * 0.5;
  grp.add(wakeWinGlow);

  // Overhead Cold Flickering Fluorescent Tube (y: 2.58 so it reads clearly under porch awning!)
  const fluoHousing = new THREE.Mesh(
    new THREE.BoxGeometry(1.28, 0.06, 0.14),
    makeMicroGrainPBR('#3b4048', { roughness: 0.72 }),
  );
  fluoHousing.position.set(0, 2.62, -0.40);
  grp.add(fluoHousing);

  const fluoTubeMat = makeMicroGrainPBR('#d8eeff', { roughness: 0.25, emissive: 0xd8eeff, emissiveIntensity: 0.94 });
  const fluoTube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.18, 10), fluoTubeMat);
  fluoTube.rotation.z = Math.PI * 0.5;
  fluoTube.position.set(0, 2.57, -0.40);
  grp.add(fluoTube);

  const porchFluoLight = new THREE.PointLight(0xcbe6ff, 1.65, 7.8, 1.5);
  porchFluoLight.position.set(0, 2.48, -0.30);
  porchFluoLight.castShadow = false;
  grp.add(porchFluoLight);

  // Foreground Left: Lamay Funeral Wreath on wooden stand
  const wreath = buildLamayFuneralWreath();
  wreath.position.set(-0.78, 0.0, 0.36);
  wreath.rotation.y = 0.34;
  grp.add(wreath);

  // 2. Exterior Wet Asphalt Barrio Street (roughness: 0.22!)
  const wetAsphaltMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#1b2029';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect((i * 83) % w, (i * 47) % h, 4, 2);
    }
    for (let i = 0; i < 10; i++) {
      const px = (i * 119 + 40) % w;
      const py = (i * 73 + 30) % h;
      const g = ctx.createRadialGradient(px, py, 6, px, py, 68);
      g.addColorStop(0, 'rgba(148,184,234,0.26)');
      g.addColorStop(1, 'rgba(26,30,38,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(px, py, 78, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { w: 512, h: 512, roughness: 0.22, metalness: 0.14, bumpScale: 0.012, repeat: [4, 2] });

  const road = new THREE.Mesh(new THREE.PlaneGeometry(28, 12.5), wetAsphaltMat);
  road.rotation.x = -Math.PI * 0.5;
  road.position.set(0, -0.08, -7.6);
  road.receiveShadow = true;
  road.name = 'barrio_wet_asphalt';
  grp.add(road);

  const curb = new THREE.Mesh(new THREE.BoxGeometry(24, 0.14, 0.24), concreteMat);
  curb.position.set(0, -0.05, -1.62);
  grp.add(curb);

  // Richly Textured Across-the-Street Philippine Barrio Houses (hollow-block lower + wood clapboard upper + eaves/gutters + doors + fences + bushes — ZERO flat solid boxes!)
  const makeBarrioFacadeMat = (upperHex, lowerHex, trimHex) => makeCanvasPBR((ctx, w, h) => {
    // Upper painted wood clapboard siding (top 54%)
    ctx.fillStyle = upperHex;
    ctx.fillRect(0, 0, w, h * 0.54);
    for (let y = 0; y < h * 0.54; y += 18) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, y + 15, w, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(0, y, w, 2);
    }
    // Concrete horizontal belt course / trim band
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, h * 0.52, w, 14);
    // Lower concrete hollow-block / painted stucco masonry (bottom 46%)
    ctx.fillStyle = lowerHex;
    ctx.fillRect(0, h * 0.54, w, h * 0.46);
    for (let row = 0; row < 8; row++) {
      const y = h * 0.54 + row * 28;
      ctx.fillStyle = 'rgba(0,0,0,0.20)';
      ctx.fillRect(0, y, w, 3);
      const off = (row % 2) * 32;
      for (let x = off; x < w; x += 64) {
        ctx.fillRect(x, y, 3, 28);
      }
    }
    // Weathered rain streaks & corner plaster pilasters for crisp depth!
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.11)' : 'rgba(255,255,255,0.05)';
      ctx.fillRect((i * 47 + 19) % w, (i * 31) % h, 10, 44);
    }
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 0, 18, h);
    ctx.fillRect(w - 18, 0, 18, h);
  }, { w: 512, h: 512, roughness: 0.86, bumpScale: 0.022, clamp: true });

  const farHouseMats = [
    makeBarrioFacadeMat('#586578', '#464d59', '#778394'),
    makeBarrioFacadeMat('#6e5c4e', '#4d443c', '#8a7868'),
    makeBarrioFacadeMat('#52635d', '#3f4946', '#72827c'),
  ];
  const yeroRoofMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#3a4658';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 10) {
      ctx.fillStyle = x % 20 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.24)';
      ctx.fillRect(x, 0, 5, h);
    }
    // Subtle rust patina streaks on corrugated roof
    for (let r = 0; r < 14; r++) {
      ctx.fillStyle = 'rgba(130,78,52,0.18)';
      ctx.fillRect((r * 41) % w, (r * 23) % h, 18, 48);
    }
  }, { w: 256, h: 256, roughness: 0.72, bumpScale: 0.018 });
  const houseTrimWoodMat = makeWoodPlankMat('#4d3b2c', '#2a1f16', 0.82, [1, 1]);
  const fenceConcreteMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#5c636e';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, y, w, 3);
      for (let x = ((y / 32) % 2) * 32; x < w; x += 64) ctx.fillRect(x, y, 3, 32);
    }
  }, { w: 256, h: 128, roughness: 0.88, repeat: [2, 1] });
  const bushMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#253c2e';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = i % 5 === 0 ? '#3d6348' : (i % 9 === 0 ? '#8c3d59' : '#1a2d22');
      ctx.beginPath();
      ctx.arc((i * 37) % w, (i * 53) % h, 8 + (i % 6), 0, Math.PI * 2);
      ctx.fill();
    }
  }, { w: 128, h: 128, roughness: 0.90 });

  const litWinMat = buildBarrioHouseWindowMat(true);
  const dimWinMat = buildBarrioHouseWindowMat(false);
  const houseDoorMat = makeWoodPlankMat('#593f2d', '#2e1f15', 0.84, [1, 2]);

  for (let i = 0; i < 5; i++) {
    const hx = -10.5 + i * 5.2;
    const hh = 2.45 + (i % 2) * 0.42;
    const hw = 4.2;
    const houseGrp = new THREE.Group();
    houseGrp.position.set(hx, 0, -11.4);

    // Main richly textured house facade
    const hb = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, 2.1), farHouseMats[i % farHouseMats.length]);
    hb.position.set(0, hh * 0.5 - 0.08, 0);
    houseGrp.add(hb);

    // Overhanging wooden roof fascia / eaves + gutter + pitched corrugated yero roof
    const eave = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.55, 0.12, 2.55), houseTrimWoodMat);
    eave.position.set(0, hh - 0.06, 0.05);
    houseGrp.add(eave);
    const hr = new THREE.Mesh(new THREE.ConeGeometry(hw * 0.72, 0.86, 4), yeroRoofMat);
    hr.rotation.y = Math.PI * 0.25;
    hr.position.set(0, hh + 0.36, 0);
    houseGrp.add(hr);

    // Wooden front door + concrete porch step + doorway awning
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.56, 0.06), houseDoorMat);
    door.position.set(i % 2 === 0 ? 0.0 : -0.95, 0.72, 1.07);
    houseGrp.add(door);
    const doorAwning = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.06, 0.42), yeroRoofMat);
    doorAwning.position.set(door.position.x, 1.62, 1.24);
    doorAwning.rotation.x = 0.22;
    houseGrp.add(doorAwning);

    // Framed curtained windows with concrete sills & exterior wooden shutters
    const winXs = i % 2 === 0 ? [-1.25, 1.25] : [0.20, 1.35];
    for (const wx of winXs) {
      const isLit = (i === 1 && wx > 0) || (i === 2 && wx < 0) || (i === 3 && wx > 0.5);
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.86, 0.08), houseTrimWoodMat);
      winFrame.position.set(wx, 1.44, 1.05);
      houseGrp.add(winFrame);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.72), isLit ? litWinMat : dimWinMat);
      win.position.set(wx, 1.44, 1.10);
      houseGrp.add(win);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.16), fenceConcreteMat);
      sill.position.set(wx, 0.99, 1.11);
      houseGrp.add(sill);
    }

    // Low neighborhood hollow-block front fence + street plants/bougainvillea bushes!
    const fence = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.6, 0.68, 0.14), fenceConcreteMat);
    fence.position.set(0, 0.26, 2.25);
    houseGrp.add(fence);
    for (const bx of [-1.75, 1.65]) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), bushMat);
      bush.scale.set(1.15, 0.82, 0.95);
      bush.position.set(bx, 0.36, 2.52);
      houseGrp.add(bush);
    }

    grp.add(houseGrp);
  }

  // Porch Lived-In Lamay Dressing: Blue/White Striped Vigil Canopy Valance + Stacked White Monoblock Chairs!
  const canopyMat = makeCanvasPBR((ctx, w, h) => {
    for (let x = 0; x < w; x += 32) {
      ctx.fillStyle = (x / 32) % 2 === 0 ? '#2f4e78' : '#b8c4d4';
      ctx.fillRect(x, 0, 32, h);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, h - 10, w, 10);
  }, { w: 256, h: 64, roughness: 0.85, repeat: [3, 1] });
  const canopyValance = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.26, 0.06), canopyMat);
  canopyValance.position.set(0, 2.56, -1.56);
  grp.add(canopyValance);

  // Stacked white monoblock plastic chairs on right side of lamay porch
  const monoMat = makeMicroGrainPBR('#c7ccd4', { roughness: 0.52 });
  for (let c = 0; c < 3; c++) {
    const ch = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.42), monoMat);
    seat.position.set(0, 0.44, 0);
    ch.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.04), monoMat);
    back.position.set(0, 0.66, -0.19);
    ch.add(back);
    for (const [lx, lz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.44, 6), monoMat);
      leg.position.set(lx, 0.22, lz);
      ch.add(leg);
    }
    ch.position.set(1.78, c * 0.075, -0.58);
    ch.rotation.y = -0.35;
    grp.add(ch);
  }

  // Meralco concrete pole + warm amber streetlamp
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 5.2, 10), concreteMat);
  pole.position.set(-3.6, 2.5, -7.8);
  grp.add(pole);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.35, 8), makeMicroGrainPBR('#2b3038', { roughness: 0.7 }));
  arm.rotation.z = -1.25;
  arm.position.set(-3.0, 4.7, -7.8);
  grp.add(arm);
  const lampHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    makeMicroGrainPBR('#ffc876', { roughness: 0.25, emissive: 0xffc876, emissiveIntensity: 0.95 }),
  );
  lampHead.position.set(-2.4, 4.85, -7.8);
  grp.add(lampHead);
  const lampHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSoftGlowTexture('255,174,82', 0.65, true),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  lampHalo.position.set(-2.4, 4.85, -7.8);
  lampHalo.scale.set(2.2, 2.2, 1);
  grp.add(lampHalo);

  const streetAmberLight = new THREE.PointLight(0xffae52, 0.95, 11.0, 1.5);
  streetAmberLight.position.set(-2.4, 4.2, -6.5);
  streetAmberLight.castShadow = false;
  grp.add(streetAmberLight);

  // Power lines draped across street
  const wireMat = makeMicroGrainPBR('#10141c', { roughness: 0.5 });
  for (const wy of [4.35, 4.65]) {
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      pts.push(new THREE.Vector3(-12 + u * 24, wy - Math.sin(u * Math.PI) * 0.42, -7.8));
    }
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.012, 4, false), wireMat));
  }

  // 3. STRICT Exterior-Only Angled 3D Rain System (z: -2.40..-9.0 — NEVER overlaps characters on covered porch!)
  const rainCount = 220;
  const rainGeo = new THREE.PlaneGeometry(0.015, 0.42);
  const rainMat = makeMicroGrainPBR('#cbe4ff', {
    roughness: 0.25,
    emissive: 0xcbe4ff,
    emissiveIntensity: 0.92,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, rainCount);
  rainMesh.name = 'rain_system';
  rainMesh.frustumCulled = false;
  const rainSeeds = [];
  for (let i = 0; i < rainCount; i++) {
    rainSeeds.push({
      x: -8.0 + ((i * 1.93) % 16.0),
      y0: ((i * 2.71) % 6.2),
      z: -2.45 - ((i * 0.73) % 6.4), // strictly exterior past porch awning!
      speed: 6.2 + (i % 5) * 0.9,
    });
  }
  const _rainDummy = new THREE.Object3D();
  const updateRain = (t = 0) => {
    for (let i = 0; i < rainCount; i++) {
      const r = rainSeeds[i];
      const y = 5.6 - (((r.y0 + t * r.speed) % 5.8 + 5.8) % 5.8);
      _rainDummy.position.set(r.x - (5.6 - y) * 0.14, y, r.z);
      _rainDummy.rotation.set(0, 0, -0.21);
      _rainDummy.updateMatrix();
      rainMesh.setMatrixAt(i, _rainDummy.matrix);
    }
    rainMesh.instanceMatrix.needsUpdate = true;
  };
  updateRain(0);
  grp.add(rainMesh);

  // 4. Hero Philippine Sidecar Tricycle at Curb
  const tricycle = buildPhTricycle3D();
  tricycle.position.set(0.50, -0.06, -4.20);
  grp.add(tricycle);

  // 5. Stormy Night Sky Dome
  const skyDome = buildStormyNightSkyDome();
  grp.add(skyDome);

  return {
    group: grp,
    porchFluoLight,
    fluoTubeMat,
    streetAmberLight,
    tricycle,
    skyDome,
    updateRain,
  };
}

function buildDeformableBed3D() {
  const grp = new THREE.Group();
  grp.name = 'bed_root';

  const woodMat = makeWoodPlankMat('#3e2d22', '#241810', 0.84, [2, 2]);
  // Light pale-slate cotton sheet so the EMPTY REAR HALF contrasts clearly against dark plaid blanket & shows deep sinking fold!
  const sheetMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#7e8fa8';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 8) {
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(i, 0, 2, h);
      ctx.fillRect(0, i, w, 2);
    }
  }, { w: 512, h: 512, roughness: 0.90, bumpScale: 0.012 });

  const pillowMat = makeMicroGrainPBR('#c5cfe0', { roughness: 0.92 });
  const blanketMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#364866';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 44) {
      ctx.fillStyle = 'rgba(20,28,44,0.28)';
      ctx.fillRect(0, y, w, 9);
      ctx.fillStyle = 'rgba(185,205,232,0.12)';
      ctx.fillRect(0, y + 14, w, 4);
    }
    // Soft cloth drape vertical fold shading
    for (let x = 0; x < w; x += 64) {
      const g = ctx.createLinearGradient(x, 0, x + 64, 0);
      g.addColorStop(0, 'rgba(0,0,0,0.14)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.06)');
      g.addColorStop(1, 'rgba(0,0,0,0.14)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 64, h);
    }
  }, { w: 512, h: 512, roughness: 0.92, bumpScale: 0.018 });

  // Bed Frame
  const frameBase = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.22, 2.08), woodMat);
  frameBase.position.set(0, 0.22, 0);
  grp.add(frameBase);

  const legGeo = new THREE.BoxGeometry(0.08, 0.14, 0.08);
  for (const [lx, lz] of [[-0.66, -0.96], [0.66, -0.96], [-0.66, 0.96], [0.66, 0.96]]) {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(lx, 0.07, lz);
    grp.add(leg);
  }

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.96, 0.08), woodMat);
  headboard.position.set(0, 0.62, 1.00);
  grp.add(headboard);

  const footboard = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.44, 0.07), woodMat);
  footboard.position.set(0, 0.34, -1.00);
  grp.add(footboard);

  // Subdivided Deformable 3D Mattress (1.38m W x 0.26m H x 1.98m L, top at y = 0.57m)
  const mattGeo = new THREE.BoxGeometry(1.38, 0.26, 1.98, 24, 4, 30);
  const posAttr = mattGeo.attributes.position;
  const baseY = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) baseY[i] = posAttr.getY(i);

  const mattress = new THREE.Mesh(mattGeo, sheetMat);
  mattress.position.set(0, 0.44, 0);
  mattress.receiveShadow = true;
  mattress.name = 'deformable_mattress';
  grp.add(mattress);

  // D2 FIX: High-contrast radial fabric-fold crease shadow decal right inside the sinking empty mattress bowl!
  // Soft organic cloth-depression shading (smooth concave gradient + gentle blurred fabric creases — ZERO sharp spokes!)
  const sinkCreaseCanvas = document.createElement('canvas');
  sinkCreaseCanvas.width = 256;
  sinkCreaseCanvas.height = 256;
  const sctx = sinkCreaseCanvas.getContext('2d');
  const sg = sctx.createRadialGradient(128, 128, 12, 128, 128, 118);
  sg.addColorStop(0, 'rgba(14,22,40,0.72)');
  sg.addColorStop(0.45, 'rgba(20,32,56,0.48)');
  sg.addColorStop(0.78, 'rgba(26,40,68,0.18)');
  sg.addColorStop(1, 'rgba(26,40,68,0)');
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, 256, 256);
  sctx.save();
  sctx.filter = 'blur(5px)';
  sctx.strokeStyle = 'rgba(12,18,34,0.34)';
  sctx.lineWidth = 7;
  for (const [x0, y0, cx, cy, x1, y1] of [
    [62, 68, 112, 118, 198, 92],
    [54, 152, 118, 144, 206, 174],
    [88, 44, 126, 116, 142, 212],
    [164, 52, 134, 124, 96, 208],
  ]) {
    sctx.beginPath();
    sctx.moveTo(x0, y0);
    sctx.quadraticCurveTo(cx, cy, x1, y1);
    sctx.stroke();
  }
  sctx.restore();
  const sinkTex = new THREE.CanvasTexture(sinkCreaseCanvas);
  sinkTex.colorSpace = THREE.SRGBColorSpace;
  const sinkShadowMat = new THREE.MeshBasicMaterial({
    map: sinkTex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const sinkShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.18), sinkShadowMat);
  sinkShadow.rotation.x = -Math.PI * 0.5;
  sinkShadow.position.set(0.30, 0.576, 0.14);
  grp.add(sinkShadow);

  // Two Soft Rounded 3D Pillows at headboard (+Z)
  const pillowGeo = new THREE.SphereGeometry(0.28, 16, 12);
  for (const px of [-0.34, 0.34]) {
    const pil = new THREE.Mesh(pillowGeo, pillowMat);
    pil.scale.set(1.05, 0.34, 0.68);
    pil.position.set(px, 0.62, 0.74);
    pil.rotation.x = 0.14;
    grp.add(pil);
  }

  // D9 FIX: Softly Draped Curved Quilt Blanket (curved sculpted cylinder arc + rounded duvet hem — ZERO box-slab!)
  const blanketGrp = new THREE.Group();
  blanketGrp.name = 'foreground_blanket';
  const quiltGeo = new THREE.PlaneGeometry(0.76, 1.38, 14, 18);
  quiltGeo.rotateX(-Math.PI * 0.5);
  const qp = quiltGeo.attributes.position;
  for (let i = 0; i < qp.count; i++) {
    const qx = qp.getX(i);
    const qz = qp.getZ(i);
    const nx = qx / 0.38; // -1..+1 across width
    // Soft dome arch over legs/body + organic cloth fold ripples
    const arch = Math.cos(nx * Math.PI * 0.48) * 0.14;
    const ripple = Math.sin(qz * 11.0 + qx * 5.0) * 0.014;
    qp.setY(i, arch + ripple);
  }
  quiltGeo.computeVertexNormals();
  const blanketMain = new THREE.Mesh(quiltGeo, blanketMat);
  blanketMain.position.set(-0.30, 0.56, -0.18);
  blanketGrp.add(blanketMain);

  // Soft rounded folded top duvet roll hem (CylinderGeometry — soft rounded cloth edge, zero razor box!)
  const hemMat = makeMicroGrainPBR('#5a7296', { roughness: 0.90 });
  const blanketHem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.76, 14), hemMat);
  blanketHem.rotation.z = Math.PI * 0.5;
  blanketHem.position.set(-0.30, 0.69, 0.48);
  blanketGrp.add(blanketHem);
  grp.add(blanketGrp);

  const ao = makeContactAOShadow(1.05, 1.35, 0.55);
  ao.position.set(0, 0.005, 0);
  grp.add(ao);

  let lastSink = -1;
  grp.userData.setMattressSink = (sink01 = 0) => {
    const s = Math.max(0, Math.min(1, Number(sink01) || 0));
    if (Math.abs(s - lastSink) < 0.004) return;
    lastSink = s;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const by = baseY[i];
      if (by > 0.02) {
        // Deep unmistakable -0.24m depression centered on the exposed empty right/rear side (vx = +0.30, vz = +0.14)!
        const dx = (vx - 0.30) / 0.38;
        const dz = (vz - 0.14) / 0.56;
        const d2 = dx * dx + dz * dz;
        const bowl = Math.exp(-d2 * 1.45);
        posAttr.setY(i, by - s * 0.24 * bowl);
      } else {
        posAttr.setY(i, by);
      }
    }
    posAttr.needsUpdate = true;
    mattGeo.computeVertexNormals();
    sinkShadowMat.opacity = s * 0.96;
    sinkShadow.position.y = 0.576 - s * 0.165;
  };

  grp.userData.setBlanketYank = (yank01 = 0) => {
    const yk = Math.max(0, Math.min(1, Number(yank01) || 0));
    blanketGrp.position.set(0, yk * 0.44, yk * 0.24);
    blanketGrp.rotation.x = -yk * 0.16;
  };

  return grp;
}

function buildLaundryBasketAndBundle() {
  const grp = new THREE.Group();
  grp.name = 'laundry_basket_slot';

  const basketMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#5a6b7a';
    ctx.fillRect(0, 0, w, h);
    for (let y = 16; y < h - 16; y += 24) {
      for (let x = 16; x < w - 16; x += 28) {
        ctx.fillStyle = '#252d36';
        ctx.fillRect(x, y, 16, 12);
      }
    }
    ctx.fillStyle = '#788999';
    ctx.fillRect(0, 0, w, 18);
  }, { w: 256, h: 256, roughness: 0.78, bumpScale: 0.015 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.46, 16, 1, true), basketMat);
  body.position.set(0, 0.23, 0);
  grp.add(body);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 8, 20), makeMicroGrainPBR('#788999', { roughness: 0.74 }));
  rim.rotation.x = Math.PI * 0.5;
  rim.position.set(0, 0.46, 0);
  grp.add(rim);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 16), makeMicroGrainPBR('#3b4652', { roughness: 0.85 }));
  base.position.set(0, 0.015, 0);
  grp.add(base);

  const tossedBundle = new THREE.Group();
  const jacketMat = makeMicroGrainPBR('#223654', { roughness: 0.78 });
  const jCloth = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 1), jacketMat);
  jCloth.scale.set(1.15, 0.72, 1.05);
  jCloth.position.set(0.02, 0.42, 0.02);
  tossedBundle.add(jCloth);
  const shoeMat = makeMicroGrainPBR('#22262e', { roughness: 0.45 });
  const soleMat = makeMicroGrainPBR('#d8dee6', { roughness: 0.75 });
  for (const sx of [-0.09, 0.09]) {
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.20), shoeMat);
    shoe.position.set(sx, 0.50, -0.02);
    shoe.rotation.set(0.22, sx * 3.5, 0.14);
    tossedBundle.add(shoe);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.018, 0.205), soleMat);
    sole.position.set(sx, 0.47, -0.02);
    sole.rotation.copy(shoe.rotation);
    tossedBundle.add(sole);
  }
  tossedBundle.visible = false;
  grp.add(tossedBundle);

  const ao = makeContactAOShadow(0.32, 0.32, 0.52);
  ao.position.set(0, 0.005, 0);
  grp.add(ao);

  grp.userData.setTossedVisible = (vis) => {
    tossedBundle.visible = Boolean(vis);
  };
  return grp;
}

function buildLotB_HomeInt(guard) {
  const grp = new THREE.Group();
  grp.name = 'set_HOME_INT';

  // Richly Textured Lived-In Everyday Filipino Walls (visible matte stucco grain + wood dado wainscoting + crown trim — ZERO flat solid walls!)
  const makeWainscotWallMat = (upperHex, wainscotHex, railHex) => makeCanvasPBR((ctx, w, h) => {
    // Upper painted stucco plaster with visible warm/cool trowel variation (top 64%)
    ctx.fillStyle = upperHex;
    ctx.fillRect(0, 0, w, h * 0.64);
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.075)';
      ctx.fillRect((i * 73) % w, (i * 41) % (h * 0.64), 18 + (i % 24), 6 + (i % 10));
    }
    // Top ceiling crown molding strip
    ctx.fillStyle = railHex;
    ctx.fillRect(0, 0, w, 18);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, 18, w, 5);
    // Horizontal wooden dado chair rail
    ctx.fillStyle = railHex;
    ctx.fillRect(0, h * 0.62, w, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(0, h * 0.65, w, 5);
    // Lower vertical wooden beadboard wainscoting (bottom 36%)
    ctx.fillStyle = wainscotHex;
    ctx.fillRect(0, h * 0.66, w, h * 0.34);
    for (let x = 0; x < w; x += 28) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x, h * 0.66, 3, h * 0.34);
      ctx.fillStyle = 'rgba(255,235,210,0.06)';
      ctx.fillRect(x + 4, h * 0.66, 4, h * 0.34);
    }
  }, { w: 512, h: 512, roughness: 0.88, bumpScale: 0.020, repeat: [2, 1] });

  const hallWallMat = makeWainscotWallMat('#5a5147', '#382a20', '#4d3a2c');
  const bedWallMat = makeWainscotWallMat('#607089', '#3b3029', '#524135');
  const floorMat = makeWoodPlankMat('#3a2e25', '#1d1611', 0.84, [4, 5]);
  const trimMat = makeWoodPlankMat('#38291f', '#1c140f', 0.84, [1, 1]);
  const ceilingMat = makePlywoodListonCeilingMat({ baseHex: '#464e60', battenHex: '#282e3a' });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 8.2), floorMat);
  floor.rotation.x = -Math.PI * 0.5;
  floor.position.set(0, 0.0, 0.4);
  floor.receiveShadow = true;
  floor.name = 'home_int_floor';
  grp.add(floor);
  if (guard?.registerWalkable) {
    guard.registerWalkable(floor, 'home_int_floor', { setId: 'HOME_INT', topY: 0.0 });
  }

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 8.2), ceilingMat);
  ceil.rotation.x = Math.PI * 0.5;
  ceil.position.set(0, 2.65, 0.4);
  grp.add(ceil);

  // ---- ZONE 1: DARK HALLWAY / SALA ----
  const hallBack = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.65, 0.16), hallWallMat);
  hallBack.position.set(0, 1.325, -3.55);
  grp.add(hallBack);

  const hallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.65, 3.65), hallWallMat);
  hallLeft.position.set(-1.35, 1.325, -1.80);
  grp.add(hallLeft);

  const hallRight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.65, 3.65), hallWallMat);
  hallRight.position.set(1.35, 1.325, -1.80);
  grp.add(hallRight);

  const baseHGeo = new THREE.BoxGeometry(0.03, 0.12, 3.5);
  for (const hx of [-1.26, 1.26]) {
    const b = new THREE.Mesh(baseHGeo, trimMat);
    b.position.set(hx, 0.06, -1.80);
    grp.add(b);
  }
  const hallFrame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.04), trimMat);
  hallFrame.position.set(0.32, 1.56, -3.44);
  grp.add(hallFrame);

  // Far Amber Plug-In Nightlight
  const nlSocket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.04), makeMicroGrainPBR('#3b3834', { roughness: 0.8 }));
  nlSocket.position.set(-0.90, 0.56, -3.44);
  grp.add(nlSocket);
  const nlBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 8),
    makeMicroGrainPBR('#ffb35c', { roughness: 0.25, emissive: 0xffb35c, emissiveIntensity: 0.94 }),
  );
  nlBulb.position.set(-0.90, 0.56, -3.38);
  grp.add(nlBulb);
  const nlHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeSoftGlowTexture('255,155,61', 0.72, true),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  nlHalo.position.set(-0.90, 0.56, -3.34);
  nlHalo.scale.set(0.95, 0.95, 1);
  grp.add(nlHalo);

  const hallNightlight = new THREE.PointLight(0xff9b3d, 1.48, 5.2, 1.4);
  hallNightlight.position.set(-0.82, 0.62, -3.05);
  hallNightlight.castShadow = false;
  grp.add(hallNightlight);

  // D3 FIX: Hallway Laundry Basket positioned cleanly inside the visible open-doorway hallway sightline (x: -0.34, z: -1.55)!
  const laundryBasket = buildLaundryBasketAndBundle();
  laundryBasket.position.set(-0.34, 0.0, -1.55);
  grp.add(laundryBasket);
  if (guard?.registerSolid) {
    guard.registerSolid(laundryBasket, 'laundry_basket_slot', { setId: 'HOME_INT', passable: false });
  }

  // ---- ZONE 2: DIVIDING WALL & HINGED BEDROOM DOORWAY ----
  const divLeft = new THREE.Mesh(new THREE.BoxGeometry(1.70, 2.65, 0.16), bedWallMat);
  divLeft.position.set(-1.31, 1.325, 0.0);
  grp.add(divLeft);

  const divRight = new THREE.Mesh(new THREE.BoxGeometry(1.70, 2.65, 0.16), bedWallMat);
  divRight.position.set(1.31, 1.325, 0.0);
  grp.add(divRight);

  const divTransom = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.59, 0.16), bedWallMat);
  divTransom.position.set(0.0, 2.355, 0.0);
  grp.add(divTransom);

  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.08, 0.20), trimMat);
  jambL.position.set(-0.46, 1.04, 0.0);
  grp.add(jambL);
  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.08, 0.20), trimMat);
  jambR.position.set(0.46, 1.04, 0.0);
  grp.add(jambR);
  const jambTop = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 0.20), trimMat);
  jambTop.position.set(0.0, 2.08, 0.0);
  grp.add(jambTop);

  // Hinged Bedroom Door Pivot (swings INWARD +Z via +deg Y rotation)
  const doorPivot = new THREE.Group();
  doorPivot.name = 'bedroom_door_pivot';
  doorPivot.position.set(0.44, 0.0, 0.02);
  grp.add(doorPivot);

  const doorWoodMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#4a3527';
    ctx.fillRect(0, 0, w, h);
    const panels = [
      [34, 42, 82, 175], [140, 42, 82, 175],
      [34, 255, 82, 200], [140, 255, 82, 200],
    ];
    for (const [x, y, pw, ph] of panels) {
      ctx.fillStyle = '#38271c';
      ctx.fillRect(x, y, pw, ph);
      ctx.strokeStyle = '#624837';
      ctx.lineWidth = 5;
      ctx.strokeRect(x + 4, y + 4, pw - 8, ph - 8);
    }
  }, { w: 256, h: 512, roughness: 0.84, bumpScale: 0.018, clamp: true });

  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.02, 0.045), doorWoodMat);
  doorLeaf.position.set(-0.44, 1.03, 0);
  doorLeaf.name = 'door_leaf';
  doorPivot.add(doorLeaf);

  const brassMat = makeMicroGrainPBR('#c8a05c', { roughness: 0.36, metalness: 0.68 });
  const knobPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 14), brassMat);
  knobPlate.rotation.x = Math.PI * 0.5;
  knobPlate.position.set(-0.78, 0.96, 0.026);
  doorPivot.add(knobPlate);

  const knobPivot = new THREE.Group();
  knobPivot.name = 'door_knob';
  knobPivot.position.set(-0.78, 0.96, 0.056);
  const knobBall = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), brassMat);
  knobBall.scale.set(1.0, 1.0, 0.82);
  knobPivot.add(knobBall);
  const knobLever = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.018, 0.018), brassMat);
  knobLever.position.set(0.036, 0, 0.012);
  knobPivot.add(knobLever);
  doorPivot.add(knobPivot);

  if (guard?.registerAxis) {
    guard.registerAxis(doorPivot, 'bedroom_door', {
      type: 'hinge',
      axis: 'y',
      blocksWalkWhenDegBelow: 45,
      setId: 'HOME_INT',
    });
  }

  // ---- ZONE 3: BEDROOM INTERIOR ----
  const bedBackWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.65, 0.16), bedWallMat);
  bedBackWall.position.set(0, 1.325, 4.35);
  grp.add(bedBackWall);

  const bedRightWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.65, 4.4), bedWallMat);
  bedRightWall.position.set(2.15, 1.325, 2.18);
  grp.add(bedRightWall);

  // Left Wall with Moonlit Jalousie Window Cutout
  const leftFront = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.65, 1.38), bedWallMat);
  leftFront.position.set(-2.15, 1.325, 0.68);
  grp.add(leftFront);
  const leftRear = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.65, 1.52), bedWallMat);
  leftRear.position.set(-2.15, 1.325, 3.60);
  grp.add(leftRear);
  const leftBelowWin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 1.55), bedWallMat);
  leftBelowWin.position.set(-2.15, 0.525, 2.10);
  grp.add(leftBelowWin);
  const leftAboveWin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55, 1.55), bedWallMat);
  leftAboveWin.position.set(-2.15, 2.38, 2.10);
  grp.add(leftAboveWin);

  const winSill = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 1.62), trimMat);
  winSill.position.set(-2.10, 1.05, 2.10);
  grp.add(winSill);
  const slatMat = makeMicroGrainPBR('#9ac0f5', { roughness: 0.22, transparent: true, opacity: 0.44, emissive: 0x628bc8, emissiveIntensity: 0.48 });
  for (let i = 0; i < 9; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.09, 1.46), slatMat);
    slat.position.set(-2.14, 1.14 + i * 0.11, 2.10);
    slat.rotation.z = 0.28;
    grp.add(slat);
  }

  // D13 FIX: Visible diagonal moonlit jalousie slat light bands projected across bedroom floor & right wall!
  const slatProjCanvas = document.createElement('canvas');
  slatProjCanvas.width = 256;
  slatProjCanvas.height = 256;
  const spc = slatProjCanvas.getContext('2d');
  spc.clearRect(0, 0, 256, 256);
  for (let s = 0; s < 7; s++) {
    const sy = 20 + s * 32;
    const g = spc.createLinearGradient(0, sy, 256, sy);
    g.addColorStop(0, 'rgba(130,178,246,0.34)');
    g.addColorStop(0.75, 'rgba(116,162,232,0.16)');
    g.addColorStop(1, 'rgba(116,162,232,0)');
    spc.fillStyle = g;
    spc.fillRect(10, sy, 236, 14);
  }
  const slatProjTex = new THREE.CanvasTexture(slatProjCanvas);
  slatProjTex.colorSpace = THREE.SRGBColorSpace;
  const moonSlatFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.9),
    new THREE.MeshBasicMaterial({ map: slatProjTex, transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  moonSlatFloor.rotation.x = -Math.PI * 0.5;
  moonSlatFloor.position.set(-0.55, 0.005, 1.95);
  grp.add(moonSlatFloor);

  const moonShaft = buildWindowLightShaft(1.55, 3.4, '#8cb8f8', 0.16);
  moonShaft.position.set(-1.30, 1.25, 2.15);
  moonShaft.rotation.set(0, Math.PI * 0.5, -0.58);
  grp.add(moonShaft);

  // Bedroom wall decor — rich lived-in everyday Filipino bedroom details (curtains, framed wall art, calendar, electric fan, light switch, bookshelf + mug!)
  const baseR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 4.3), trimMat);
  baseR.position.set(2.06, 0.06, 2.18);
  grp.add(baseR);

  // Patterned curtains flanking the left moonlit jalousie window + wooden curtain rod
  const curtainMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#475773';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 24) {
      ctx.fillStyle = x % 48 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.18)';
      ctx.fillRect(x, 0, 12, h);
    }
  }, { w: 128, h: 256, roughness: 0.92 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.05, 8), trimMat);
  rod.rotation.x = Math.PI * 0.5;
  rod.position.set(-2.02, 2.24, 2.10);
  grp.add(rod);
  for (const cz of [1.24, 2.96]) {
    const curt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.48, 0.34), curtainMat);
    curt.position.set(-2.03, 1.50, cz);
    grp.add(curt);
  }

  // Two Framed Wall Art Pictures + Tear-Off Filipino Wall Calendar on Back Bedroom Wall (above headboard!)
  const makeFramedArt = (bgHex, accentHex, label) => {
    const fg = new THREE.Group();
    fg.add(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.035), trimMat));
    const artMat = makeCanvasPBR((ctx, w, h) => {
      ctx.fillStyle = '#d6cfc2';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = bgHex;
      ctx.fillRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.moveTo(14, h - 14);
      ctx.lineTo(w * 0.42, h * 0.46);
      ctx.lineTo(w * 0.72, h * 0.64);
      ctx.lineTo(w - 14, h * 0.42);
      ctx.lineTo(w - 14, h - 14);
      ctx.closePath();
      ctx.fill();
      if (label) {
        ctx.fillStyle = '#f2ece1';
        ctx.font = 'bold 20px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, w * 0.5, 42);
      }
    }, { w: 192, h: 144, roughness: 0.72, clamp: true });
    const art = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.36), artMat);
    art.position.set(0, 0, -0.02);
    art.rotation.y = Math.PI;
    fg.add(art);
    return fg;
  };
  const pic1 = makeFramedArt('#425673', '#27354a', '');
  pic1.position.set(0.35, 1.78, 4.24);
  grp.add(pic1);
  const pic2 = makeFramedArt('#685648', '#3c3028', '');
  pic2.position.set(1.12, 1.78, 4.24);
  grp.add(pic2);

  // Filipino wall calendar on right bedroom wall (clearly visible behind/beside bed!)
  const calMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#e5ded0';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#8c2d2d';
    ctx.fillRect(0, 0, w, 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NOV', w * 0.5, 29);
    ctx.fillStyle = '#222630';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText('02', w * 0.5, 108);
    ctx.fillStyle = '#6b7280';
    for (let r = 0; r < 3; r++) ctx.fillRect(16, 134 + r * 14, w - 32, 6);
  }, { w: 128, h: 192, roughness: 0.85, clamp: true });
  const calMesh = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.44, 0.30), calMat);
  calMesh.position.set(2.05, 1.66, 2.55);
  grp.add(calMesh);

  // Wall light switch plate beside doorway (x = -0.68, z = 0.09)
  const swPlate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.13, 0.015), makeMicroGrainPBR('#d2cec4', { roughness: 0.6 }));
  swPlate.position.set(-0.68, 1.24, 0.09);
  grp.add(swPlate);

  // Classic Filipino Stand Electric Fan in Bedroom Corner (x = -1.58, z = 3.55)
  const fanGrp = new THREE.Group();
  fanGrp.name = 'electric_fan';
  const fanPlastic = makeMicroGrainPBR('#aeb8c6', { roughness: 0.55 });
  const fanCageMat = makeMicroGrainPBR('#586375', { roughness: 0.45, metalness: 0.5 });
  fanGrp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.23, 0.05, 16), fanPlastic));
  const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.05, 10), fanCageMat);
  fPole.position.set(0, 0.54, 0);
  fanGrp.add(fPole);
  const fMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.16, 12), fanPlastic);
  fMotor.rotation.x = Math.PI * 0.5;
  fMotor.position.set(0, 1.12, 0);
  fanGrp.add(fMotor);
  const fRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.014, 8, 22), fanCageMat);
  fRim.position.set(0, 1.12, -0.06);
  fanGrp.add(fRim);
  for (let b = 0; b < 3; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.20, 0.012), makeMicroGrainPBR('#4c74a8', { roughness: 0.45 }));
    const a = (b / 3) * Math.PI * 2;
    blade.position.set(Math.cos(a) * 0.10, 1.12 + Math.sin(a) * 0.10, -0.05);
    blade.rotation.z = a;
    fanGrp.add(blade);
  }
  fanGrp.position.set(-1.55, 0.025, 3.55);
  fanGrp.rotation.y = 0.55;
  grp.add(fanGrp);

  const wallShelf = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.045, 0.22), trimMat);
  wallShelf.position.set(1.36, 1.65, 0.16);
  grp.add(wallShelf);
  for (let b = 0; b < 5; b++) {
    const bk = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.20 + (b % 2) * 0.04, 0.14),
      makeMicroGrainPBR(['#724840', '#3f5973', '#566848', '#7d6346', '#4a4568'][b], { roughness: 0.85 }),
    );
    bk.position.set(1.04 + b * 0.08, 1.78, 0.16);
    grp.add(bk);
  }
  const shelfMug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.10, 12), makeMicroGrainPBR('#c9b89c', { roughness: 0.55 }));
  shelfMug.position.set(1.62, 1.72, 0.16);
  grp.add(shelfMug);

  // D1 FIX: NormalBlending Under-Door Amber Floor Spill (renderOrder=1) + Opaque-Core Dark Slipper Shadow (renderOrder=6) ON TOP!
  const underDoorSpillMat = new THREE.MeshBasicMaterial({
    map: makeSoftGlowTexture('255,168,72', 0.86, false),
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  const underDoorSpill = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.84), underDoorSpillMat);
  underDoorSpill.rotation.x = -Math.PI * 0.5;
  underDoorSpill.position.set(0.0, 0.004, 0.44);
  underDoorSpill.renderOrder = 1;
  underDoorSpill.name = 'under_door_spill';
  grp.add(underDoorSpill);

  const doorCrackLine = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 0.036),
    makeMicroGrainPBR('#ffb85c', { roughness: 0.25, emissive: 0xffb85c, emissiveIntensity: 0.94, transparent: true, opacity: 0.92, depthWrite: false }),
  );
  doorCrackLine.position.set(0.0, 0.018, 0.048);
  doorCrackLine.renderOrder = 2;
  grp.add(doorCrackLine);

  // Unmistakable Dark Dragging-Slippers Shadow Silhouette blocking BOTH the floor spill AND door crack!
  const shadowMat = new THREE.MeshBasicMaterial({
    map: makeSlipperShadowTexture(),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const doorShadowSlide = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.86), shadowMat);
  doorShadowSlide.rotation.x = -Math.PI * 0.5;
  doorShadowSlide.position.set(-0.42, 0.009, 0.42);
  doorShadowSlide.renderOrder = 6;
  doorShadowSlide.name = 'door_shadow_slide';
  grp.add(doorShadowSlide);

  const doorCrackBlockerMat = makeMicroGrainPBR('#05070c', { roughness: 0.95, transparent: true, opacity: 0.0, depthWrite: false });
  const doorCrackBlocker = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.048), doorCrackBlockerMat);
  doorCrackBlocker.position.set(-0.42, 0.020, 0.056);
  doorCrackBlocker.renderOrder = 7;
  grp.add(doorCrackBlocker);

  // Bedside Table & Practical Lamp
  const nightstand = new THREE.Group();
  nightstand.position.set(1.64, 0.0, 3.32);
  const nsBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.46), trimMat);
  nsBody.position.set(0, 0.27, 0);
  nightstand.add(nsBody);
  const nsKnob = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), brassMat);
  nsKnob.position.set(-0.24, 0.38, 0);
  nightstand.add(nsKnob);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.16, 12), makeMicroGrainPBR('#3b3530', { roughness: 0.78 }));
  lampBase.position.set(0, 0.62, 0);
  nightstand.add(lampBase);
  const lampShadeMat = makeMicroGrainPBR('#e6d4b3', { roughness: 0.85, emissive: 0xffc874, emissiveIntensity: 0.0 });
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.20, 14), lampShadeMat);
  lampShade.position.set(0, 0.78, 0);
  nightstand.add(lampShade);
  // Everyday nightstand clutter: water glass + digital alarm clock (11:46)
  const glassMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.028, 0.09, 12),
    makeMicroGrainPBR('#a9cbe8', { roughness: 0.18, transparent: true, opacity: 0.65 }),
  );
  glassMesh.position.set(-0.14, 0.585, -0.10);
  nightstand.add(glassMesh);
  const clkBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.05), makeMicroGrainPBR('#1d2028', { roughness: 0.6 }));
  clkBody.position.set(-0.11, 0.57, 0.12);
  clkBody.rotation.y = -0.35;
  nightstand.add(clkBody);
  const clkFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.09, 0.036),
    makeMicroGrainPBR('#e8564a', { roughness: 0.2, emissive: 0xe8564a, emissiveIntensity: 0.88 }),
  );
  clkFace.position.set(-0.11, 0.57, 0.092);
  clkFace.rotation.y = Math.PI - 0.35;
  nightstand.add(clkFace);
  grp.add(nightstand);

  const bedsideLampLight = new THREE.PointLight(0xffd08a, 0.0, 5.4, 1.4);
  bedsideLampLight.position.set(1.52, 0.92, 3.22);
  bedsideLampLight.castShadow = false;
  grp.add(bedsideLampLight);

  // 3D Deformable Bed in 3/4 Profile
  const bed = buildDeformableBed3D();
  bed.position.set(0.86, 0.0, 2.68);
  bed.rotation.y = -0.314;
  grp.add(bed);

  // Floor-edge wet jacket & sneakers bundle (S4 & early S5)
  const floorWetBundle = new THREE.Group();
  floorWetBundle.position.set(0.06, 0.0, 1.68);
  const flJack = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 1), makeMicroGrainPBR('#1b2c44', { roughness: 0.72 }));
  flJack.scale.set(1.25, 0.45, 1.05);
  flJack.position.set(0, 0.08, 0);
  floorWetBundle.add(flJack);
  for (const sx of [-0.14, 0.04]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.07, 0.24), makeMicroGrainPBR('#20252e', { roughness: 0.42 }));
    sh.position.set(sx, 0.035, 0.22);
    sh.rotation.y = sx * 2.0;
    floorWetBundle.add(sh);
  }
  grp.add(floorWetBundle);

  // ---- HERO HORROR FX LAYERS ----
  // D5 FIX: Graceful, clearly visible curling candle-wax smoke tendrils placed in open air beside bed & doorway (readable in #13/#14/#17/#18, NEVER covering face!)
  const wispTex = makeSmokeTendrilTexture('226,222,212');
  const smellWisps = [];
  const smellGrp = new THREE.Group();
  smellGrp.name = 'smell_wisps';
  smellGrp.visible = false;
  const wispCoords = [
    [-0.18, 1.18, 2.02],
    [ 0.08, 1.28, 2.28],
    [-0.52, 1.12, 1.35],
    [ 1.12, 1.24, 2.15],
    [-0.28, 1.05, 0.82],
  ];
  for (let i = 0; i < wispCoords.length; i++) {
    const [wx, wy, wz] = wispCoords[i];
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: wispTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    }));
    sp.position.set(wx, wy, wz);
    sp.scale.set(0.72, 1.18, 1);
    sp.renderOrder = 4;
    smellGrp.add(sp);
    smellWisps.push({ sp, bx: wx, by: wy, phase: i * 1.3 });
  }
  grp.add(smellGrp);

  // Smartphone Face Light (S7) & Downward Floor SpotLight (S9)
  const phoneFaceLight = new THREE.PointLight(0xa6d4ff, 0.0, 2.4, 1.3);
  phoneFaceLight.position.set(0.32, 1.15, 2.15);
  phoneFaceLight.castShadow = false;
  grp.add(phoneFaceLight);

  const phoneFloorSpot = new THREE.SpotLight(0xdceeff, 0.0, 5.4, 0.52, 0.55, 1.2);
  phoneFloorSpot.position.set(0.55, 1.12, 2.25);
  phoneFloorSpot.target.position.set(0.06, 0.0, 1.05);
  phoneFloorSpot.castShadow = false;
  grp.add(phoneFloorSpot);
  grp.add(phoneFloorSpot.target);

  const phoneFloorPoolMat = new THREE.MeshBasicMaterial({
    map: makeSoftGlowTexture('210,232,255', 0.62, true),
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const phoneFloorPool = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 2.25), phoneFloorPoolMat);
  phoneFloorPool.rotation.x = -Math.PI * 0.5;
  phoneFloorPool.position.set(0.08, 0.003, 1.12);
  phoneFloorPool.renderOrder = 1;
  grp.add(phoneFloorPool);

  // D4 FIX: 5 Realistic Dark Glossy Wet Barefoot Prints strictly along the OPEN walkable doorway path (LEFT of the +54deg open door leaf — ZERO straddling/clipping!)
  const footTex = buildWetFootprintTexture();
  const footCoords = [
    [-0.32, 0.36, -1, 0.14],
    [-0.20, 0.78,  1, 0.18],
    [-0.12, 1.18, -1, 0.22],
    [ 0.04, 1.54,  1, 0.22],
    [ 0.16, 1.88, -1, 0.18],
  ];
  const wetFootprints = [];
  for (let i = 0; i < footCoords.length; i++) {
    const [fx, fz, sideSign, yaw] = footCoords[i];
    const fMat = new THREE.MeshStandardMaterial({
      map: footTex,
      transparent: true,
      opacity: 0.0,
      roughness: 0.12,
      metalness: 0.14,
      depthWrite: false,
      emissive: 0x0f1722,
      emissiveIntensity: 0.18,
    });
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.32), fMat);
    fm.rotation.x = -Math.PI * 0.5;
    fm.rotation.z = Math.PI + yaw;
    if (sideSign > 0) fm.scale.x = -1;
    fm.position.set(fx, 0.009, fz);
    fm.renderOrder = 5;
    fm.name = `foot_0${i + 1}`;
    grp.add(fm);
    wetFootprints.push(fm);
  }

  // D14 FIX: Delicate Wispy Horizontal Ice-Blue Cold Breath Ribbons (NOT a round spotlight smudge!)
  const breathTex = makeBreathPlumeTexture();
  const coldBreathSprites = [];
  const coldBreathGrp = new THREE.Group();
  coldBreathGrp.name = 'cold_breath_sprites';
  coldBreathGrp.visible = false;
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: breathTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    sp.position.set(0.74, 1.08, 2.52);
    sp.scale.set(0.32, 0.12, 1);
    sp.renderOrder = 6;
    coldBreathGrp.add(sp);
    coldBreathSprites.push({ sp, phase: i / 3 });
  }
  grp.add(coldBreathGrp);

  const skyDome = buildStormyNightSkyDome();
  grp.add(skyDome);

  return {
    group: grp,
    hallNightlight,
    bedsideLampLight,
    lampShadeMat,
    phoneFaceLight,
    phoneFloorSpot,
    phoneFloorPoolMat,
    doorPivot,
    knobPivot,
    underDoorSpill,
    underDoorSpillMat,
    doorCrackLine,
    doorShadowSlide,
    shadowMat,
    doorCrackBlocker,
    doorCrackBlockerMat,
    laundryBasket,
    floorWetBundle,
    bed,
    smellGrp,
    smellWisps,
    wetFootprints,
    coldBreathGrp,
    coldBreathSprites,
    moonShaft,
    moonSlatFloor,
    skyDome,
  };
}

export function preloadAndBuildEP06Sets(guard = null) {
  const lotA = buildLotA_WakeExt(guard);
  const lotB = buildLotB_HomeInt(guard);

  const setGroups = {
    WAKE_EXT: lotA.group,
    HOME_INT: lotB.group,
  };

  return {
    setGroups,
    lotA,
    lotB,
    setDoorOpenDeg(deg) {
      lotB.doorPivot.rotation.y = THREE.MathUtils.degToRad(Number(deg) || 0);
    },
    getDoorOpenDeg() {
      return THREE.MathUtils.radToDeg(lotB.doorPivot.rotation.y || 0);
    },
    disposeLotA() {
      lotA.group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
        for (const m of mats) {
          for (const k of ['map', 'normalMap', 'roughnessMap', 'bumpMap', 'emissiveMap']) {
            if (m[k] && typeof m[k].dispose === 'function') m[k].dispose();
          }
          if (typeof m.dispose === 'function') m.dispose();
        }
      });
    },
  };
}
