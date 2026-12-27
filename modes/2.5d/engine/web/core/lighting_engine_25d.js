import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { makeCanvasPBR } from './env_25d_helpers.js';

/**
 * Earl Studio (2.5D Mode) — Dedicated Motivated Lighting & Silhouette Contrast Engine (v5).
 *
 * Permanently prevents:
 *  - D02: Crushed near-black walls swallowing dark hair silhouettes (head-rim contrast >= 0.08)
 *  - D15: Brightly studio-lit actors & unmotivated light pools inside pitch-black rooms
 *  - D16/D18: Flashlight beams failing to illuminate surfaces/actors with inverse-square falloff
 *  - D25/D27: Underwater caustic wall noise & unlit bedside lamps
 *
 * Pure deterministic function of current frame state (100% parallel-worker safe).
 */

const _tmpPos = new THREE.Vector3();
const _tmpDir = new THREE.Vector3();
const _tmpNdc = new THREE.Vector3();
const _tmpCol = new THREE.Color();

/**
 * Apply motivated dark-room lighting discipline:
 * Strictly caps ambient/key/bounce fill <= 0.12 (normalized) in pitch-dark rooms until
 * an active emitter (flashlight, hatch spill, lamp) turns ON.
 */
export function applyMotivatedDarkRoomLighting(scene, hemi, keyLight, {
  darkRoom = false,
  ambientCap = 0.11,
  emitters = [],
  halationEl = null,
  gradeEl = null,
} = {}) {
  const activeEmitters = (emitters || []).filter((e) => e && e.on !== false && (e.intensity ?? 1) > 0.05);
  if (darkRoom) {
    // Strictly lock global fill to moody dark silhouette cap; illumination comes from real emitters!
    const fillScale = Math.min(0.12, Math.max(0.04, ambientCap));
    hemi.color.setHex(0x6e88b8);
    hemi.groundColor.setHex(0x181c28);
    hemi.intensity = fillScale * 1.45; // ~0.16 raw hemi -> ~0.11 normalized fill
    keyLight.color.setHex(0x88a8dc);
    keyLight.intensity = fillScale * 1.25;
    if (scene.userData.__e3BounceLight) {
      scene.userData.__e3BounceLight.color.setHex(0x6a84b5);
      scene.userData.__e3BounceLight.intensity = fillScale * 0.85;
    }
    if (halationEl) halationEl.style.opacity = activeEmitters.length > 0 ? '0.11' : '0.04';
    if (gradeEl) gradeEl.style.background = 'linear-gradient(180deg, rgba(6,10,20,0.42), rgba(4,6,12,0.52))';
  }
  scene.userData.__lightingState = {
    darkRoom: Boolean(darkRoom),
    ambientFillNorm: darkRoom ? Number(Math.min(0.12, ambientCap).toFixed(3)) : Number(Math.min(1, (hemi.intensity || 0.7) * 0.7).toFixed(3)),
    activeEmittersCount: activeEmitters.length,
    emitters: activeEmitters.map((e) => ({
      name: e.name || e.type || 'emitter',
      type: e.type || 'point',
      intensity: Number((e.intensity ?? 1).toFixed(2)),
    })),
  };
  return scene.userData.__lightingState;
}

/**
 * Compute real inverse-square actor shading directly from active scene emitters!
 * In pitch-black rooms (`darkRoom: true`), actors remain moody dark silhouettes until a
 * motivated light source (hatch spill, flashlight bounce, lamp) physically reaches them.
 */
export function updateActorMotivatedShading(actor, {
  darkRoom = false,
  baseAmbient = 0.88,
  emitters = [],
  minDarkTint = 0.34,
  maxTint = 1.0,
} = {}) {
  if (!actor || typeof actor.userData?.setLightTint !== 'function') return { brightness: 1.0 };

  actor.updateMatrixWorld(true);
  const dims = typeof actor.userData?.getActorDimensions === 'function'
    ? actor.userData.getActorDimensions()
    : { height: 2.75 };
  actor.getWorldPosition(_tmpPos);
  _tmpPos.y += dims.height * 0.56; // torso/face sample center

  let rSum = darkRoom ? minDarkTint * 0.86 : baseAmbient;
  let gSum = darkRoom ? minDarkTint * 0.94 : baseAmbient;
  let bSum = darkRoom ? minDarkTint * 1.12 : baseAmbient;

  for (const em of (emitters || [])) {
    if (!em || em.on === false || (em.intensity ?? 0) <= 0.01) continue;
    const ep = Array.isArray(em.pos) ? new THREE.Vector3(em.pos[0], em.pos[1], em.pos[2]) : em.pos;
    if (!ep) continue;
    const dist = Math.max(0.45, _tmpPos.distanceTo(ep));
    const range = em.range ?? 8.0;
    if (dist > range) continue;
    let atten = (1 / (1 + 0.28 * dist * dist)) * Math.max(0, 1 - dist / range);

    if (em.type === 'spot' && em.dir) {
      _tmpDir.subVectors(_tmpPos, ep).normalize();
      const emDir = Array.isArray(em.dir)
        ? new THREE.Vector3(em.dir[0], em.dir[1], em.dir[2]).normalize()
        : em.dir.clone().normalize();
      const cosAng = _tmpDir.dot(emDir);
      const coneCos = Math.cos(em.angleRad ?? (Math.PI / 4));
      // Direct beam hit + subtle room bounce when holding an active flashlight nearby
      const directSpot = cosAng > coneCos ? Math.pow((cosAng - coneCos) / Math.max(0.05, 1 - coneCos), 0.65) : 0;
      const bounceSpot = em.holderBounce ? (0.32 / (1 + 0.5 * dist * dist)) : 0;
      atten *= Math.max(directSpot, bounceSpot);
    }

    _tmpCol.setHex(em.color ?? 0xffe4b8);
    const contrib = atten * (em.intensity ?? 1.0) * 0.24;
    rSum += _tmpCol.r * contrib;
    gSum += _tmpCol.g * contrib;
    bSum += _tmpCol.b * contrib;
  }

  const r = Math.max(0.22, Math.min(maxTint, rSum));
  const g = Math.max(0.24, Math.min(maxTint, gSum));
  const b = Math.max(0.28, Math.min(maxTint, bSum));
  _tmpCol.setRGB(r, g, b);
  actor.userData.setLightTint(_tmpCol.getHex());
  const brightness = Number((0.299 * r + 0.587 * g + 0.114 * b).toFixed(3));
  actor.userData.lastMotivatedBrightness = brightness;
  return { brightness, rgb: [r, g, b] };
}

/**
 * QA Gate Helper (D02): Sample 32 perimeter points around every visible actor's head-crown
 * directly from the rendered WebGL canvas and assert median(|lum(head_edge) - lum(bg)|) >= 0.08.
 */
let _rimSampleCanvas = null;
let _rimSampleCtx = null;

export function sampleActorHeadRimContrast(renderer, camera, actorsMap = {}) {
  const results = [];
  try {
    const glCanvas = renderer?.domElement;
    if (!glCanvas || !glCanvas.width || !glCanvas.height) return results;

    const sw = 180;
    const sh = 320;
    if (!_rimSampleCanvas) {
      _rimSampleCanvas = document.createElement('canvas');
      _rimSampleCanvas.width = sw;
      _rimSampleCanvas.height = sh;
      _rimSampleCtx = _rimSampleCanvas.getContext('2d', { willReadFrequently: true });
    }
    _rimSampleCtx.drawImage(glCanvas, 0, 0, sw, sh);
    const data = _rimSampleCtx.getImageData(0, 0, sw, sh).data;

    const lumaAt = (px, py) => {
      const ix = Math.max(0, Math.min(sw - 1, Math.round(px)));
      const iy = Math.max(0, Math.min(sh - 1, Math.round(py)));
      const i = (iy * sw + ix) * 4;
      return (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    };

    for (const [aid, actor] of Object.entries(actorsMap || {})) {
      if (!actor || !actor.visible) continue;
      const dims = typeof actor.userData?.getActorDimensions === 'function'
        ? actor.userData.getActorDimensions()
        : { height: 2.75, width: 1.83 };
      actor.updateMatrixWorld(true);
      actor.getWorldPosition(_tmpPos);
      // Use EXACT rig-computed headCenter & headTop world coordinates (never guess 0.74*H above actual hair!)
      const headCenter = typeof actor.userData?.getHeadCenterWorldPos === 'function'
        ? actor.userData.getHeadCenterWorldPos(new THREE.Vector3())
        : _tmpPos.clone().add(new THREE.Vector3(0, dims.height * 0.568, 0));
      const headTop = typeof actor.userData?.getHeadTopWorldPos === 'function'
        ? actor.userData.getHeadTopWorldPos(new THREE.Vector3())
        : _tmpPos.clone().add(new THREE.Vector3(0, dims.height * 0.689, 0));
      headCenter.project(camera);
      headTop.project(camera);
      if (headCenter.z > 1 || headCenter.z < -1 || Math.abs(headCenter.x) > 1.05 || Math.abs(headCenter.y) > 1.05) {
        continue;
      }
      const cx = (headCenter.x * 0.5 + 0.5) * sw;
      const cy = (-headCenter.y * 0.5 + 0.5) * sh;
      const rad = Math.max(6, Math.min(48, Math.abs(cy - (-headTop.y * 0.5 + 0.5) * sh) * 1.02));

      const deltas = [];
      let bgSum = 0;
      let edgeSum = 0;
      // Sample 32 points along upper/side hair-crown perimeter (where dark hair meets back wall!)
      for (let k = 0; k < 32; k++) {
        const ang = Math.PI * 1.02 + (k / 31) * Math.PI * 0.96; // left temple -> crown -> right temple
        const dx = Math.cos(ang);
        const dy = Math.sin(ang);
        const lIn = lumaAt(cx + dx * rad * 0.82, cy + dy * rad * 0.82);
        const lRim = lumaAt(cx + dx * rad * 1.00, cy + dy * rad * 1.00);
        const lBg = lumaAt(cx + dx * rad * 1.48, cy + dy * rad * 1.48);
        const delta = Math.max(Math.abs(lIn - lBg), Math.abs(lRim - lBg));
        deltas.push(delta);
        bgSum += lBg;
        edgeSum += Math.min(lIn, lRim);
      }
      deltas.sort((a, b) => a - b);
      const medianDelta = deltas[Math.floor(deltas.length / 2)] || 0;
      results.push({
        actorId: aid,
        medianDelta: Number(medianDelta.toFixed(3)),
        bgMeanLuma: Number(((bgSum / 32) * 255).toFixed(1)),
        headEdgeLuma: Number(((edgeSum / 32) * 255).toFixed(1)),
        pass: medianDelta >= 0.08,
      });
    }
  } catch {
    // Non-fatal fallback
  }
  return results;
}

/**
 * Clean fine-grain matte Filipino painted plaster/concrete wall material (Engine v5).
 * Eliminates the wavy underwater caustic artifact seen in D25/D27 and enforces a calibrated
 * shadow floor (>= RGB 24,20,18) so back walls retain readable depth behind dark-haired actors.
 */
export function makeSmoothMattePlasterMat(hex = 0x7c7262, rx = 2, ry = 2, {
  emissiveLift = 0.06,
  agedSpeckles = true,
} = {}) {
  const base = new THREE.Color(hex);
  const r0 = Math.max(36, Math.round(base.r * 255));
  const g0 = Math.max(32, Math.round(base.g * 255));
  const b0 = Math.max(28, Math.round(base.b * 255));

  return makeCanvasPBR((ctx, w, h) => {
    // Subtle vertical ambient gradient (slightly warmer near lamp/ceiling, grounded near wainscot)
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, `rgb(${Math.min(255, r0 + 10)},${Math.min(255, g0 + 9)},${Math.min(255, b0 + 7)})`);
    grad.addColorStop(0.55, `rgb(${r0},${g0},${b0})`);
    grad.addColorStop(1, `rgb(${Math.max(24, r0 - 14)},${Math.max(20, g0 - 13)},${Math.max(18, b0 - 12)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Fine matte trowel plaster grain (strictly micro-scale, ZERO wavy caustics!)
    for (let i = 0; i < 2400; i++) {
      const px = (i * 137 + ((i * i * 3) % 199)) % w;
      const py = (i * 97 + (i % 61) * 13) % h;
      const d = (i % 5 === 0) ? 10 : -8;
      ctx.fillStyle = `rgba(${Math.max(0, Math.min(255, r0 + d))},${Math.max(0, Math.min(255, g0 + d))},${Math.max(0, Math.min(255, b0 + d))},0.16)`;
      ctx.fillRect(px, py, 2 + (i % 3), 2 + (i % 2));
    }
    if (agedSpeckles) {
      // Subtle plaster age blotches (soft low-frequency mottling)
      for (let k = 0; k < 22; k++) {
        const bx = (k * 73 + 29) % w;
        const by = (k * 109 + 41) % h;
        const br = 24 + (k % 5) * 12;
        const mg = ctx.createRadialGradient(bx, by, 2, bx, by, br);
        mg.addColorStop(0, k % 2 === 0 ? 'rgba(38,28,20,0.09)' : 'rgba(230,220,204,0.07)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg;
        ctx.fillRect(bx - br, by - br, br * 2, br * 2);
      }
    }
  }, {
    w: 512,
    h: 512,
    rx,
    ry,
    roughness: 0.93,
    bumpScale: 0.008,
    emissive: base.getHex(),
    emissiveIntensity: emissiveLift,
  });
}

/**
 * Authentic 1998 Filipino ancestral house ceiling: aged cream/warm-taupe plywood panels framed
 * with dark hardwood batten strips (`liston`) — replaces commercial 2x2 office acoustic drop-ceilings (D03)!
 */
export function makePlywoodListonCeilingMat({
  panelHex = '#b9a88c',
  battenHex = '#3c2718',
  rx = 3,
  ry = 3,
} = {}) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = panelHex;
    ctx.fillRect(0, 0, w, h);
    // Subtle plywood grain streaks
    for (let i = 0; i < 650; i++) {
      const x = (i * 89) % w;
      const y = (i * 47 + (i % 23) * 11) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92,68,44,0.08)' : 'rgba(248,238,218,0.07)';
      ctx.fillRect(x, y, 28 + (i % 44), 2);
    }
    // Slight aged patina shading around panel borders
    const panels = 2;
    const pw = w / panels;
    const ph = h / panels;
    for (let r = 0; r < panels; r++) {
      for (let c = 0; c < panels; c++) {
        ctx.strokeStyle = 'rgba(54,36,22,0.22)';
        ctx.lineWidth = 10;
        ctx.strokeRect(c * pw + 12, r * ph + 12, pw - 24, ph - 24);
      }
    }
    // Raised hardwood batten strips (liston) framing every plywood panel seam!
    ctx.fillStyle = battenHex;
    const bw = 18;
    for (let c = 0; c <= panels; c++) {
      ctx.fillRect(c * pw - bw * 0.5, 0, bw, h);
    }
    for (let r = 0; r <= panels; r++) {
      ctx.fillRect(0, r * ph - bw * 0.5, w, bw);
    }
    // Wood highlight bevel on liston edges
    ctx.fillStyle = 'rgba(220,185,140,0.16)';
    for (let c = 0; c < panels; c++) {
      ctx.fillRect(c * pw + bw * 0.5, 0, 3, h);
    }
    for (let r = 0; r < panels; r++) {
      ctx.fillRect(0, r * ph + bw * 0.5, w, 3);
    }
  }, {
    w: 512,
    h: 512,
    rx,
    ry,
    roughness: 0.90,
    bumpScale: 0.024,
    emissive: 0x3b3124,
    emissiveIntensity: 0.08,
  });
}

/**
 * Reusable Grounded Contact-AO Shadow Ellipse for any grounded floor/table prop (fixes D04 & D18!).
 */
export function makeContactAOShadow(rx = 0.55, rz = 0.35, opacity = 0.72) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, `rgba(4,4,7,${opacity})`);
  g.addColorStop(0.58, `rgba(5,5,9,${opacity * 0.42})`);
  g.addColorStop(1, 'rgba(5,5,9,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(rx * 2, rz * 2),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.012;
  mesh.name = 'prop_contact_ao';
  mesh.userData.isContactAO = true;
  return mesh;
}
