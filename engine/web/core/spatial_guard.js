/**
 * Earl Studio — Deterministic 3D Spatial Constraint & Collision Guard (DP-033)
 *
 * Replaces LLM "mental 3D math" with real Three.js Box3 geometry constraints:
 *   - registerSolid(obj, name, opts)     : mark tables, desks, sofas, lamps, frames, walls as solid
 *   - placeOnTop(prop, surface, opts)    : flush-snap prop.min.y to surface.max.y (zero floating/sinking)
 *   - snapToFloor(obj, floorY = 0)       : flush-snap object base/feet to floorY
 *   - standClearOf(actor, solid, side)   : place actor cleanly outside a solid Box3 with padding
 *   - evalKickArc(start, vel, t, opts)   : deterministic gravity + bounce trajectory (parallel-render safe!)
 *   - auditScene(actors, cam, set, opts) : returns solidCollisions, actorOverlaps, faceHidden, propFloating
 *
 * Zero external dependencies — built strictly on Three.js native Box3 & Vector3.
 */
import * as THREE from '../vendor/three.module.js';

function isObjectVisibleInTree(obj) {
  let cur = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

function boxOverlapDepth(a, b) {
  const ox = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x);
  const oy = Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y);
  const oz = Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z);
  if (ox <= 0 || oy <= 0 || oz <= 0) return 0;
  return Math.min(ox, oy, oz);
}

function shrinkBox(box, margin) {
  if (!margin) return box;
  const out = box.clone();
  out.min.x += margin;
  out.min.y += margin;
  out.min.z += margin;
  out.max.x -= margin;
  out.max.y -= margin;
  out.max.z -= margin;
  return out;
}

/**
 * Deterministic analytic ballistic + bounce trajectory (stateless wrt frame order!).
 * Safe for parallel multi-worker MP4 rendering where worker N starts mid-episode.
 */
export function evalKickArc(startPos, velocity, tLocal, opts = {}) {
  const gravity = opts.gravity ?? 9.81;
  const floorY = opts.floorY ?? 0;
  const radius = opts.radius ?? 0.1;
  const restitution = opts.restitution ?? 0.42;
  const friction = opts.friction ?? 0.62;
  const spinRate = opts.spinRate ?? [4.2, 2.1, -3.5];

  const t = Math.max(0, tLocal);
  const baseY = floorY + radius;
  const h0 = Math.max(0, startPos[1] - baseY);
  let vx = velocity[0];
  let vz = velocity[2];
  let vy = velocity[1];

  let x = startPos[0];
  let y = baseY + h0;
  let z = startPos[2];
  let rem = t;
  let bounce = 0;

  // Step analytically through up to 6 bounces
  while (rem > 0 && bounce < 6) {
    const disc = vy * vy + 2 * gravity * (y - baseY);
    const tHit = (vy + Math.sqrt(Math.max(0, disc))) / gravity;
    if (rem < tHit || tHit <= 1e-4) {
      x += vx * rem;
      z += vz * rem;
      y = Math.max(baseY, y + vy * rem - 0.5 * gravity * rem * rem);
      break;
    }
    x += vx * tHit;
    z += vz * tHit;
    y = baseY;
    rem -= tHit;
    const impactVy = Math.abs(vy - gravity * tHit);
    vy = impactVy * restitution;
    vx *= friction;
    vz *= friction;
    bounce++;
    if (vy < 0.35) {
      // Slide to rest on the floor
      const slideT = Math.min(rem, 0.8);
      x += vx * slideT * 0.5;
      z += vz * slideT * 0.5;
      vy = 0;
      break;
    }
  }

  const spinDecay = Math.exp(-t * 1.4);
  return {
    pos: [x, y, z],
    rot: [
      spinRate[0] * t * spinDecay,
      spinRate[1] * t * spinDecay,
      spinRate[2] * t * spinDecay,
    ],
    bounces: bounce,
  };
}

export function createSpatialGuard() {
  const solids = [];
  const groundedProps = [];
  const _boxA = new THREE.Box3();
  const _boxB = new THREE.Box3();
  const _tmpV = new THREE.Vector3();
  const _camDir = new THREE.Vector3();
  const _headFwd = new THREE.Vector3();
  const _headPos = new THREE.Vector3();
  const _headQ = new THREE.Quaternion();

  function registerSolid(obj, name, opts = {}) {
    if (!obj) return null;
    obj.userData = obj.userData || {};
    obj.userData.solid = true;
    obj.userData.solidName = name;
    const entry = {
      obj,
      name,
      set: opts.set || '*',
      kind: opts.kind || 'furniture',
      margin: opts.margin ?? 0.02, // small shrink to avoid kissing/touching false positives
    };
    solids.push(entry);
    return entry;
  }

  function registerGroundedProp(obj, name, supportObj = null, opts = {}) {
    if (!obj) return null;
    const entry = {
      obj,
      name,
      set: opts.set || '*',
      supportObj,
      floorY: opts.floorY ?? 0,
      tolerance: opts.tolerance ?? 0.045,
      ignoreDuring: opts.ignoreDuring || null,
    };
    groundedProps.push(entry);
    return entry;
  }

  function snapToFloor(obj, floorY = 0) {
    if (!obj) return 0;
    obj.updateMatrixWorld(true);
    _boxA.setFromObject(obj);
    if (!Number.isFinite(_boxA.min.y)) return 0;
    const dy = floorY - _boxA.min.y;
    obj.position.y += dy;
    obj.updateMatrixWorld(true);
    return dy;
  }

  function placeOnTop(prop, surface, opts = {}) {
    if (!prop || !surface) return 0;
    surface.updateMatrixWorld(true);
    prop.updateMatrixWorld(true);
    const surfBox = new THREE.Box3().setFromObject(surface);
    const propBox = new THREE.Box3().setFromObject(prop);
    if (opts.x !== undefined) prop.position.x = opts.x;
    if (opts.z !== undefined) prop.position.z = opts.z;
    const dy = surfBox.max.y - propBox.min.y + (opts.offsetY ?? 0);
    prop.position.y += dy;
    prop.updateMatrixWorld(true);
    return surfBox.max.y;
  }

  function standClearOf(actor, solidObj, side = 'front', padding = 0.28) {
    if (!actor || !solidObj) return;
    solidObj.updateMatrixWorld(true);
    const sBox = new THREE.Box3().setFromObject(solidObj);
    const cx = (sBox.min.x + sBox.max.x) * 0.5;
    const cz = (sBox.min.z + sBox.max.z) * 0.5;
    if (side === 'front') {
      actor.position.set(cx, 0, sBox.max.z + padding);
    } else if (side === 'back') {
      actor.position.set(cx, 0, sBox.min.z - padding);
    } else if (side === 'left') {
      actor.position.set(sBox.min.x - padding, 0, cz);
    } else if (side === 'right') {
      actor.position.set(sBox.max.x + padding, 0, cz);
    }
    actor.updateMatrixWorld(true);
  }

  function checkCollisions(actorMap, activeSet, opts = {}) {
    const tolerance = opts.tolerance ?? 0.06;
    const excludePairs = opts.excludePairs || [];
    const isExcluded = (aid, sname) =>
      excludePairs.some(([ea, es]) => (ea === '*' || ea === aid) && (es === '*' || es === sname));

    const violations = [];
    const activeSolids = solids.filter((s) => (s.set === '*' || s.set === activeSet) && isObjectVisibleInTree(s.obj));

    for (const [aid, mesh] of Object.entries(actorMap)) {
      if (!mesh || !isObjectVisibleInTree(mesh)) continue;
      mesh.updateMatrixWorld(true);
      const pts = mesh.userData?.parts || {};
      const limbs = [
        ['head', pts.head],
        ['torso', pts.torsoPivot || pts.torso],
        ['armL', pts.armL],
        ['armR', pts.armR],
        ['legL', pts.legL],
        ['legR', pts.legR],
      ].filter(([, o]) => o);

      for (const s of activeSolids) {
        if (isExcluded(aid, s.name)) continue;
        s.obj.updateMatrixWorld(true);
        _boxB.setFromObject(s.obj);
        const sBox = shrinkBox(_boxB, s.margin);
        for (const [limbName, limbObj] of limbs) {
          _boxA.setFromObject(limbObj);
          const depth = boxOverlapDepth(_boxA, sBox);
          if (depth > tolerance) {
            violations.push({
              actorId: aid,
              part: limbName,
              solidName: s.name,
              depth: Number(depth.toFixed(3)),
            });
          }
        }
      }
    }
    return violations;
  }

  function checkActorOverlaps(actorMap, opts = {}) {
    const minDist = opts.minCenterDist ?? 0.85;
    const armTol = opts.actorBoxTolerance ?? 0.08;
    const list = Object.entries(actorMap).filter(([, m]) => m && isObjectVisibleInTree(m));
    const violations = [];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const [idA, mA] = list[i];
        const [idB, mB] = list[j];
        mA.getWorldPosition(_tmpV);
        const ax = _tmpV.x;
        const az = _tmpV.z;
        mB.getWorldPosition(_tmpV);
        const dist = Math.hypot(ax - _tmpV.x, az - _tmpV.z);
        if (dist < minDist) {
          violations.push({
            actorA: idA,
            actorB: idB,
            centerDist: Number(dist.toFixed(3)),
            minAllowed: minDist,
          });
          continue;
        }
        // Check actual world Box3 overlap on the torso core + shoulders (excluding outstretched arm children)
        // so blocky r6_v4 rigs never silently overlap without false-positive 2m arm spans.
        const tA = mA.userData?.parts?.torso || mA.userData?.parts?.torsoMesh;
        const tB = mB.userData?.parts?.torso || mB.userData?.parts?.torsoMesh;
        if (tA && tB) {
          tA.updateMatrixWorld(true);
          tB.updateMatrixWorld(true);
          _boxA.setFromObject(tA);
          _boxB.setFromObject(tB);
          const depth = boxOverlapDepth(_boxA, _boxB);
          if (depth > armTol) {
            violations.push({
              actorA: idA,
              actorB: idB,
              centerDist: Number(dist.toFixed(3)),
              torsoOverlapDepth: Number(depth.toFixed(3)),
              minAllowed: minDist,
            });
          }
        }
      }
    }
    return violations;
  }

  function checkFaceVisibility(actorMap, camera, opts = {}) {
    const skipActors = new Set(opts.skipActors || []);
    const maxPitchDownDeg = opts.maxPitchDownDeg ?? 40;
    const violations = [];
    for (const [aid, mesh] of Object.entries(actorMap)) {
      if (!mesh || !isObjectVisibleInTree(mesh) || skipActors.has(aid)) continue;
      const head = mesh.userData?.parts?.head;
      if (!head) continue;
      head.getWorldPosition(_headPos);
      head.getWorldQuaternion(_headQ);
      // Local +Z is the front face direction on r6_v4 rigs
      _headFwd.set(0, 0, 1).applyQuaternion(_headQ).normalize();
      const pitchDownDeg = Math.asin(Math.max(-1, Math.min(1, -_headFwd.y))) * (180 / Math.PI);
      _camDir.subVectors(camera.position, _headPos).normalize();
      const facingDot = _headFwd.dot(_camDir);
      if (pitchDownDeg > maxPitchDownDeg) {
        violations.push({
          actorId: aid,
          reason: 'head_pitched_down',
          pitchDownDeg: Number(pitchDownDeg.toFixed(1)),
          facingDot: Number(facingDot.toFixed(2)),
        });
      }
    }
    return violations;
  }

  function checkPropGrounding(activeSet, t = 0) {
    const violations = [];
    for (const p of groundedProps) {
      if (p.set !== '*' && p.set !== activeSet) continue;
      if (!isObjectVisibleInTree(p.obj)) continue;
      if (typeof p.ignoreDuring === 'function' && p.ignoreDuring(t)) continue;
      p.obj.updateMatrixWorld(true);
      _boxA.setFromObject(p.obj);
      let expectedY = p.floorY;
      let supportName = 'floor';
      if (p.supportObj) {
        p.supportObj.updateMatrixWorld(true);
        _boxB.setFromObject(p.supportObj);
        expectedY = _boxB.max.y;
        supportName = p.supportObj.userData?.solidName || 'surface';
      }
      const gap = _boxA.min.y - expectedY;
      if (Math.abs(gap) > p.tolerance) {
        violations.push({
          propName: p.name,
          support: supportName,
          gapM: Number(gap.toFixed(3)),
        });
      }
    }
    return violations;
  }

  function auditScene(actorMap, camera, activeSet, opts = {}) {
    const solidCollisions = checkCollisions(actorMap, activeSet, opts);
    const actorOverlaps = checkActorOverlaps(actorMap, opts);
    const faceHidden = checkFaceVisibility(actorMap, camera, opts);
    const propFloating = checkPropGrounding(activeSet, opts.t ?? 0);
    return {
      solidCollisions,
      actorOverlaps,
      faceHidden,
      propFloating,
      ok:
        solidCollisions.length === 0 &&
        actorOverlaps.length === 0 &&
        faceHidden.length === 0 &&
        propFloating.length === 0,
    };
  }

  return {
    registerSolid,
    registerGroundedProp,
    snapToFloor,
    placeOnTop,
    standClearOf,
    checkCollisions,
    checkActorOverlaps,
    checkFaceVisibility,
    checkPropGrounding,
    auditScene,
  };
}
