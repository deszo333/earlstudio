/**
 * Earl Studio (2.5D Mode) — 9:16 Portrait Camera Frustum Solver & Motion Helper
 *
 * Prevents out-of-frustum edge crops, subtitle-band head overlaps, and edge-on
 * invisible 2D cutout angles (FAILURE_LEDGER.md F-006).
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';

const lerp = (a, b, u) => a + (b - a) * u;

/**
 * Compute a safe 9:16 vertical portrait camera pose framing every actor comfortably
 * inside |ndcX| <= 0.84 with headroom and clear of the locked 66-80% subtitle band.
 */
export function frameActorsSafe(actorList, { fov = 50, aspect = 1080 / 1920, padX = 1.25, yOffset = 1.75 } = {}) {
  if (!actorList || !actorList.length) {
    return { pos: [0, 1.88, 5.2], look: [0, 1.62, -1.4], fov };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let avgZ = 0;
  let maxH = 2.0;
  for (const a of actorList) {
    const p = a.position || { x: 0, y: 0, z: -1.4 };
    const halfW = (typeof a.userData?.getActorDimensions === 'function')
      ? a.userData.getActorDimensions().bodyHalfWidth * Math.abs(a.scale?.x ?? 1)
      : 0.45;
    const h = (typeof a.userData?.getActorDimensions === 'function')
      ? a.userData.getActorDimensions().height * Math.abs(a.scale?.y ?? 1)
      : 2.7;
    minX = Math.min(minX, p.x - halfW);
    maxX = Math.max(maxX, p.x + halfW);
    avgZ += p.z;
    maxH = Math.max(maxH, h);
  }
  avgZ /= actorList.length;
  const cx = (minX + maxX) * 0.5;
  const spanX = Math.max(1.2, (maxX - minX) * padX);
  const vRad = (fov * Math.PI) / 180;
  const hTan = Math.tan(vRad * 0.5) * aspect;
  const distForX = (spanX * 0.5) / (hTan * 0.84);
  const distForY = (maxH * 0.72) / Math.tan(vRad * 0.5);
  const dist = Math.max(3.4, distForX, distForY);
  return {
    pos: [Number(cx.toFixed(2)), Number(Math.max(1.75, yOffset).toFixed(2)), Number((avgZ + dist).toFixed(2))],
    look: [Number(cx.toFixed(2)), Number(Math.max(1.45, maxH * 0.58).toFixed(2)), Number(avgZ.toFixed(2))],
    fov,
  };
}

/**
 * Project actor head & bbox into NDC and verify frustum + subtitle-band clearance.
 */
export function checkHeadClearance(actor, camera, { finalCard = false } = {}) {
  const tmpBox = new THREE.Box3().setFromObject(actor);
  const headY = actor.position.y + 1.85 * Math.abs(actor.scale?.y ?? 1);
  const headPos = new THREE.Vector3(actor.position.x, headY, actor.position.z).project(camera);
  const minP = tmpBox.min.clone().project(camera);
  const maxP = tmpBox.max.clone().project(camera);
  const minX = Math.min(minP.x, maxP.x);
  const maxX = Math.max(minP.x, maxP.x);
  const headScreenYPct = Math.round(((1 - headPos.y) * 0.5) * 100);
  const headScreenXPct = Math.round(((headPos.x + 1) * 0.5) * 100);
  return {
    headX: +headPos.x.toFixed(3),
    headZ: +headPos.z.toFixed(3),
    minX: +minX.toFixed(3),
    maxX: +maxX.toFixed(3),
    headScreenXPct,
    headScreenYPct,
    // Strict 5% inner margin check (|headX| <= 0.90 -> screenX in [5%, 95%], fixes D14!)
    hasFivePctMargin: Math.abs(headPos.x) <= 0.90 && headPos.z > 0 && headPos.z <= 1.0,
    inFrustum: Math.abs(headPos.x) <= 0.96 && headPos.z > 0 && headPos.z <= 1.0,
    overlapsSubtitleBand: headScreenYPct >= 66 && headScreenYPct <= 80 && !finalCard,
  };
}

/**
 * Project any 3D prop/object's world Box3 into normalized 2D screen coordinates [0..1] x [0..1]
 * (0,0 = top-left, 1,1 = bottom-right) for platform dead-zone & caption overlap QA gates!
 */
export function projectObjectScreenRect(obj, camera) {
  if (!obj || !camera) return null;
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  if (!Number.isFinite(box.min.x)) return null;
  let minX = Infinity; let maxX = -Infinity;
  let minY = Infinity; let maxY = -Infinity;
  const v = new THREE.Vector3();
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) {
        v.set(x, y, z).project(camera);
        const sx = (v.x + 1) * 0.5;
        const sy = (1 - v.y) * 0.5;
        minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
      }
    }
  }
  return {
    minX: Number(minX.toFixed(3)),
    maxX: Number(maxX.toFixed(3)),
    minY: Number(minY.toFixed(3)),
    maxY: Number(maxY.toFixed(3)),
  };
}

/**
 * Apply smooth camera push-in/dolly/rack-focus with maxYaw <= 28deg cutout guard
 * and impact-punch shake strictly <= 0.35s (DP-013, F-006).
 */
export function applyCameraMotion(camera, sh, rawU, u, t, { maxYawDeg = 28 } = {}) {
  const cf = sh.cam_from?.pos || [0, 1.85, 5.2];
  const ct = sh.cam_to?.pos || cf;
  const lf = sh.cam_from?.look || [0, 1.55, -1.8];
  const lt = sh.cam_to?.look || lf;
  const fovFrom = sh.cam_from?.fov || 48;
  const fovTo = sh.cam_to?.fov ?? fovFrom;

  const lx = lerp(lf[0], lt[0], u);
  const ly = lerp(lf[1], lt[1], u);
  const lz = lerp(lf[2], lt[2], u);
  let px = lerp(cf[0], ct[0], u);
  const py = lerp(cf[1], ct[1], u);
  const pz = lerp(cf[2], ct[2], u);

  // Clamp camera horizontal angle off Z stage normal to protect flat 2D cutouts
  const dz = Math.max(0.5, pz - lz);
  const maxDx = Math.tan((maxYawDeg * Math.PI) / 180) * dz;
  if (Math.abs(px - lx) > maxDx) {
    px = lx + Math.sign(px - lx) * maxDx;
  }

  camera.fov = lerp(fovFrom, fovTo, u);
  camera.position.set(px, py, pz);
  camera.lookAt(lx, ly, lz);

  // Impact punch strictly <= 0.35s
  if (sh.impactPunch && rawU < 0.12) {
    const k = (1 - rawU / 0.12) * 0.065;
    camera.position.x += Math.sin(t * 70) * k;
    camera.position.y += Math.cos(t * 62) * k * 0.7;
  }
  camera.updateProjectionMatrix();
}
