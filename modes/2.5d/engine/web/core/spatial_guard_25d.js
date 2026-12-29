/**
 * Earl Studio (2.5D Mode) — Deterministic 2.5D Spatial Collision, Hand-Attach & QA Guard
 *
 * Adapts engine/web/core/spatial_guard.js specifically for vertical 2D paper-cutout actors
 * inside real 3D E3_cinematic_mood_25d worlds (FAILURE_LEDGER.md F-007 & F-008).
 *
 * Key Capabilities:
 *   - registerSolid(obj, name, opts)           : register tables, counters, fences, boxes, walls, balls, pots
 *   - registerGroundedProp(obj, name, sup, o)  : verify props sit flush on floor/surface (zero float/sink)
 *   - snapToFloor(obj, floorY = 0)             : flush-snap object min.y to floorY
 *   - placeOnTop(prop, surface, opts)          : honors surface.userData.surfaceY or Box3.max.y
 *   - attachToActorHand(actor, side, prop, ..) : locks held props to live animated hand world coords!
 *   - getActorSlabBox(actor)                   : true 2.5D cutout slab Box3 (width x height x thickness)
 *   - checkCollisions(actorMap, activeSet, o)  : detects Box3 overlap AND Z-plane clearance slicing (<0.25m)
 *   - resolveActorCollisions(actorMap, set, o) : deterministic Z-clearance & co-actor separation solver
 *   - checkActorOverlaps(actorMap, opts)       : prevents paper-plane intersection / z-fighting
 *   - checkFaceVisibility(actorMap, cam, opts) : catches edge-on cutout yaw (>32deg)
 *   - checkPropGrounding(activeSet, t)         : catches floating/sinking props (skips hand-attached props)
 *   - checkHairGenderSanity(actorMap)          : catches F-007 hair/gender mismatches
 *   - auditScene(actorMap, cam, activeSet, o)  : returns anti-stub payload with solidGuardActive: true
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { evalKickArc } from '../../../../../engine/web/core/spatial_guard.js';

export { evalKickArc };

function isObjectVisibleInTree(obj) {
  let cur = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

function boxOverlap3D(a, b) {
  const ox = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x);
  const oy = Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y);
  const oz = Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z);
  if (ox <= 0 || oy <= 0 || oz <= 0) return { hit: false, depth: 0, ox: 0, oy: 0, oz: 0 };
  return { hit: true, depth: Math.min(ox, oy, oz), ox, oy, oz };
}

function shrinkBox(box, margin) {
  if (!margin) return box.clone();
  const out = box.clone();
  out.min.x += margin;
  out.min.y += margin;
  out.min.z += margin;
  out.max.x -= margin;
  out.max.y -= margin;
  out.max.z -= margin;
  return out;
}

export function createSpatialGuard25D() {
  const solids = [];
  const groundedProps = [];
  const walkableSurfaces = [];
  const registeredDoors = [];
  const registeredSockets = [];
  const registeredAxes = [];
  let debugOverlayGroup = null;
  const _boxA = new THREE.Box3();
  const _boxB = new THREE.Box3();
  const _tmpV = new THREE.Vector3();
  const _tmpV2 = new THREE.Vector3();
  const _worldPos = new THREE.Vector3();
  const _fwd = new THREE.Vector3();
  const _camDir = new THREE.Vector3();
  const _quat = new THREE.Quaternion();

  const smoothstep = (e0, e1, x) => {
    const u = Math.max(0, Math.min(1, (x - e0) / Math.max(1e-5, e1 - e0)));
    return u * u * (3 - 2 * u);
  };

  /**
   * Register a solid 3D prop/furniture/wall so actors cannot slice through it.
   * Normalizes both { set, margin } and legacy { setName, shrink } option aliases!
   * @param {THREE.Object3D} obj
   * @param {string} name
   * @param {object} [opts]
   */
  function registerSolid(obj, name, opts = {}) {
    if (!obj) return null;
    obj.userData = obj.userData || {};
    obj.userData.solid = true;
    obj.userData.solidName = name;
    if (opts.surfaceY !== undefined) obj.userData.surfaceY = opts.surfaceY;
    const entry = {
      obj,
      name,
      set: opts.set ?? opts.setName ?? '*',
      kind: opts.kind || 'furniture',
      margin: opts.margin ?? opts.shrink ?? 0.02,
      minZClearance: opts.minZClearance ?? 0.25, // RATIONALE (F-008): keep 2.5D card >= 0.25m clear of solid edges
      ignoreActors: opts.ignoreActors || null,
    };
    solids.push(entry);
    return entry;
  }

  /**
   * Register a raised walkable surface (porch slab, step, ramp, platform, stage).
   * RATIONALE (F-010): prevents sunken ankles/feet inside concrete porches & raised floors.
   * Pure deterministic heightfield: smoothstep over `rampEdge` avoids vertical popping!
   */
  function registerWalkableSurface(obj, name, opts = {}) {
    if (!obj) return null;
    obj.userData = obj.userData || {};
    obj.userData.isWalkableSurface = true;
    obj.userData.walkableName = name;
    const entry = {
      obj,
      name,
      set: opts.set ?? opts.setName ?? '*',
      topYOverride: opts.topY,
      rampEdge: opts.rampEdge ?? 0.28,
      padXZ: opts.padXZ ?? 0.02,
    };
    walkableSurfaces.push(entry);
    return entry;
  }

  function registerDoor(doorObj, name, opts = {}) {
    if (!doorObj) return null;
    const entry = {
      obj: doorObj,
      name,
      set: opts.set ?? opts.setName ?? '*',
      dynamicId: opts.dynamicId || 'DOOR',
      blocksWalkWhenDegBelow: opts.blocksWalkWhenDegBelow ?? 45,
      boxOverride: opts.box || null,
    };
    registeredDoors.push(entry);
    return entry;
  }

  function registerSocket(name, pos, opts = {}) {
    const p = Array.isArray(pos) ? { x: pos[0], y: pos[1], z: pos[2] } : { x: pos.x || 0, y: pos.y || 0, z: pos.z || 0 };
    const entry = { name, pos: p, set: opts.set ?? opts.setName ?? '*' };
    registeredSockets.push(entry);
    return entry;
  }

  function registerAxis(name, origin, dir, len = 0.85, opts = {}) {
    const entry = {
      name,
      origin: Array.isArray(origin) ? origin : [origin.x || 0, origin.y || 0, origin.z || 0],
      dir: Array.isArray(dir) ? dir : [dir.x || 0, dir.y || 1, dir.z || 0],
      len,
      set: opts.set ?? opts.setName ?? '*',
    };
    registeredAxes.push(entry);
    return entry;
  }

  function getFreeWalkColliders(activeSet = null) {
    const out = [];
    const tmpBox = new THREE.Box3();
    for (const s of solids) {
      if (activeSet && s.set !== '*' && s.set !== activeSet) continue;
      if (!s.obj || !isObjectVisibleInTree(s.obj)) continue;
      s.obj.updateMatrixWorld(true);
      tmpBox.setFromObject(s.obj);
      if (tmpBox.isEmpty()) continue;
      out.push({
        name: s.name,
        dynamicId: s.obj.userData?.dynamicId || null,
        minX: tmpBox.min.x, maxX: tmpBox.max.x,
        minY: tmpBox.min.y, maxY: tmpBox.max.y,
        minZ: tmpBox.min.z, maxZ: tmpBox.max.z,
      });
    }
    for (const d of registeredDoors) {
      if (activeSet && d.set !== '*' && d.set !== activeSet) continue;
      if (d.boxOverride) {
        const b = d.boxOverride;
        out.push({
          name: d.name, dynamicId: d.dynamicId || 'DOOR',
          blocksWalkWhenDegBelow: d.blocksWalkWhenDegBelow ?? 45,
          minX: b.cx - b.sx / 2, maxX: b.cx + b.sx / 2,
          minY: b.cy - b.sy / 2, maxY: b.cy + b.sy / 2,
          minZ: b.cz - b.sz / 2, maxZ: b.cz + b.sz / 2,
        });
      } else if (d.obj && isObjectVisibleInTree(d.obj)) {
        d.obj.updateMatrixWorld(true);
        tmpBox.setFromObject(d.obj);
        if (!tmpBox.isEmpty()) {
          out.push({
            name: d.name, dynamicId: d.dynamicId || 'DOOR',
            blocksWalkWhenDegBelow: d.blocksWalkWhenDegBelow ?? 45,
            minX: tmpBox.min.x, maxX: tmpBox.max.x,
            minY: tmpBox.min.y, maxY: tmpBox.max.y,
            minZ: tmpBox.min.z, maxZ: tmpBox.max.z,
          });
        }
      }
    }
    return out;
  }

  function setDebugOverlayVisible(targetScene, visible) {
    if (!targetScene) return false;
    if (debugOverlayGroup && debugOverlayGroup.parent) {
      debugOverlayGroup.traverse((o) => {
        if (o.geometry) o.geometry.dispose?.();
        if (o.material) o.material.dispose?.();
      });
      debugOverlayGroup.parent.remove(debugOverlayGroup);
      debugOverlayGroup = null;
    }
    if (!visible) return false;
    const grp = new THREE.Group();
    grp.name = '__earl_debug_overlay';
    grp.userData.isDebugOverlay = true;
    const cols = getFreeWalkColliders(null);
    for (const c of cols) {
      const sx = Math.max(0.05, c.maxX - c.minX);
      const sy = Math.max(0.05, c.maxY - c.minY);
      const sz = Math.max(0.05, c.maxZ - c.minZ);
      const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(sx, sy, sz));
      const color = c.dynamicId === 'DOOR' ? 0xf59e0b : 0xff3b30;
      const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color }));
      line.position.set((c.minX + c.maxX) * 0.5, (c.minY + c.maxY) * 0.5, (c.minZ + c.maxZ) * 0.5);
      grp.add(line);
    }
    const sockMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    for (const sk of registeredSockets) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), sockMat);
      dot.position.set(sk.pos.x, sk.pos.y, sk.pos.z);
      grp.add(dot);
    }
    for (const ax of registeredAxes) {
      const dir = new THREE.Vector3(ax.dir[0], ax.dir[1], ax.dir[2]).normalize();
      const orig = new THREE.Vector3(ax.origin[0], ax.origin[1], ax.origin[2]);
      const arr = new THREE.ArrowHelper(dir, orig, ax.len, 0x38bdf8, 0.16, 0.09);
      grp.add(arr);
    }
    targetScene.add(grp);
    debugOverlayGroup = grp;
    return true;
  }

  /**
   * Pure deterministic walkable elevation query at world (x, z) — ZERO mutable frame state!
   * Inside core slab bounds returns exact topY; within `rampEdge` apron smoothly blends
   * from defaultY -> topY so stepping onto a porch is smooth and parallel-render deterministic.
   */
  function getWalkableElevationAt(x, z, activeSet, defaultY = 0) {
    let bestY = defaultY;
    let bestCoreTopY = null;
    let bestSurfaceName = 'ground';
    const activeSurfs = walkableSurfaces.filter((w) => (w.set === '*' || w.set === activeSet) && isObjectVisibleInTree(w.obj));
    for (const w of activeSurfs) {
      w.obj.updateMatrixWorld(true);
      _boxB.setFromObject(w.obj);
      if (!Number.isFinite(_boxB.max.y)) continue;
      const topY = w.topYOverride !== undefined ? w.topYOverride : _boxB.max.y;
      const minX = _boxB.min.x - w.padXZ;
      const maxX = _boxB.max.x + w.padXZ;
      const minZ = _boxB.min.z - w.padXZ;
      const maxZ = _boxB.max.z + w.padXZ;
      const dx = Math.max(minX - x, 0, x - maxX);
      const dz = Math.max(minZ - z, 0, z - maxZ);
      const distOut = Math.hypot(dx, dz);
      if (distOut <= 1e-4) {
        if (topY > bestY) {
          bestY = topY;
          bestSurfaceName = w.name;
        }
        if (bestCoreTopY === null || topY > bestCoreTopY) bestCoreTopY = topY;
      } else if (w.rampEdge > 0 && distOut < w.rampEdge) {
        const blend = 1 - smoothstep(0, w.rampEdge, distOut);
        const rampY = defaultY + (topY - defaultY) * blend;
        if (rampY > bestY) {
          bestY = rampY;
          bestSurfaceName = `${w.name}_step`;
        }
      }
    }
    return { y: bestY, coreTopY: bestCoreTopY, surfaceName: bestSurfaceName };
  }

  /**
   * Automatically snap a 2.5D actor's feet flush onto the highest walkable surface under (x, z).
   */
  function snapActorToSupport(actor, activeSet, { defaultY = 0, swayY = 0 } = {}) {
    if (!actor) return defaultY;
    const res = getWalkableElevationAt(actor.position.x, actor.position.z, activeSet, defaultY);
    actor.position.y = res.y + swayY;
    actor.updateMatrixWorld(true);
    return res.y;
  }

  /**
   * Automatically snap a 3D prop (e.g. porch table, flowerpot) onto the highest walkable surface under (x, z).
   */
  function snapPropToSupport(prop, activeSet, { defaultY = 0 } = {}) {
    if (!prop) return defaultY;
    const res = getWalkableElevationAt(prop.position.x, prop.position.z, activeSet, defaultY);
    snapToFloor(prop, res.y);
    return res.y;
  }

  /**
   * Pure deterministic doorway exit choreographer (100% function of u in [0, 1]).
   * Guides actor cleanly to threshold, pivots open/closed door leaf, clips cutout cleanly
   * inside the exact doorway jamb width via Three.js clippingPlanes, and fades into dark recess.
   */
  function applyDoorwayExit(actor, door, u, opts = {}) {
    if (!actor || !door) return;
    const tU = Math.max(0, Math.min(1, u));
    door.updateMatrixWorld(true);
    const doorW = door.userData?.doorWidth ?? 1.40;
    const doorPos = new THREE.Vector3();
    door.getWorldPosition(doorPos);

    const startPos = opts.startPos || [actor.position.x, actor.position.y, actor.position.z];
    const thresholdZ = doorPos.z + (opts.thresholdOffsetZ ?? 0.55);
    // Sit actor at doorPos.z + 0.03: strictly in front of dark interior recess (-0.02)
    // and strictly behind closed door leaf (+0.10) so the door physically shuts in front of them!
    const insideZ = doorPos.z + (opts.insideOffsetZ ?? 0.03);
    const openMax = opts.openAngle ?? 0.78;
    const enterStart = opts.enterStart ?? 0.52;
    const closeStart = opts.closeStart ?? 0.76;

    // 1. Two-phase path: walk cleanly to doorway threshold X, then step straight inside recess
    let px;
    let pz;
    if (tU < enterStart) {
      const k = smoothstep(0, enterStart, tU);
      px = startPos[0] + (doorPos.x - startPos[0]) * k;
      pz = startPos[2] + (thresholdZ - startPos[2]) * k;
    } else {
      const k = smoothstep(enterStart, 0.90, tU);
      px = doorPos.x;
      pz = thresholdZ + (insideZ - thresholdZ) * k;
    }
    actor.position.x = px;
    actor.position.z = pz;

    // 2. Door leaf smoothly opens to receive actor, then shuts silently behind them
    if (typeof door.userData?.setOpenAngle === 'function') {
      let angle;
      if (tU < enterStart) {
        angle = (opts.initialAngle ?? openMax) + (openMax - (opts.initialAngle ?? openMax)) * smoothstep(0, enterStart, tU);
      } else if (tU < closeStart) {
        angle = openMax;
      } else {
        angle = openMax * (1 - smoothstep(closeStart, 0.98, tU));
      }
      door.userData.setOpenAngle(angle);
    }

    // 3. Hardware aperture clipping + darkening inside interior void (zero exterior wall bleed!)
    const cardMat = actor.userData?.card?.material;
    if (cardMat) {
      if (tU >= enterStart) {
        const halfAp = doorW * 0.49;
        cardMat.clippingPlanes = [
          new THREE.Plane(new THREE.Vector3(1, 0, 0), -(doorPos.x - halfAp)),
          new THREE.Plane(new THREE.Vector3(-1, 0, 0), doorPos.x + halfAp),
        ];
        const fade = 1 - smoothstep(enterStart + 0.08, 0.88, tU);
        const shade = Math.max(0.08, fade);
        cardMat.color.setRGB(shade, shade, shade * 1.05);
        actor.visible = tU < 0.88;
      } else {
        cardMat.clippingPlanes = [];
      }
    }
    actor.updateMatrixWorld(true);
  }

  function clearSolidsForSet(setName) {
    for (let i = solids.length - 1; i >= 0; i--) {
      if (solids[i].set === setName) solids.splice(i, 1);
    }
    for (let i = walkableSurfaces.length - 1; i >= 0; i--) {
      if (walkableSurfaces[i].set === setName) walkableSurfaces.splice(i, 1);
    }
  }

  function registerGroundedProp(obj, name, supportObj = null, opts = {}) {
    if (!obj) return null;
    const entry = {
      obj,
      name,
      set: opts.set ?? opts.setName ?? '*',
      supportObj,
      floorY: opts.floorY ?? 0,
      tolerance: opts.tolerance ?? 0.06,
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
    const targetTopY = (surface.userData?.surfaceY !== undefined)
      ? surface.userData.surfaceY
      : surfBox.max.y;
    if (opts.x !== undefined) prop.position.x = opts.x;
    if (opts.z !== undefined) prop.position.z = opts.z;
    else if (opts.alignZ !== false && prop.parent === surface.parent) prop.position.z = surface.position.z;
    const dy = targetTopY - propBox.min.y + (opts.offsetY ?? 0);
    prop.position.y += dy;
    prop.updateMatrixWorld(true);
    // Auto-register stacked prop for world-space air-gap validation (fixes D10!)
    if (opts.autoRegister !== false) {
      const exists = groundedProps.some((gp) => gp.obj === prop);
      if (!exists) {
        groundedProps.push({
          obj: prop,
          name: opts.name || prop.name || 'stacked_prop',
          set: opts.set || surface.userData?.solidSet || '*',
          supportObj: surface,
          floorY: 0,
          tolerance: opts.tolerance ?? 0.025,
          ignoreDuring: opts.ignoreDuring || null,
        });
      }
    }
    return targetTopY;
  }

  /**
   * Lock a held prop (watering can, mug, letter, phone, gift bag, flashlight, umbrella)
   * directly to an actor's animated hand position in world space every frame!
   * Handles negative actor.scale.x (flipX) AND nested prop.parent transforms.
   */
  function attachToActorHand(actor, handSide = 'right', prop, offset = [0, 0, 0.06], rotOffset = null) {
    if (!actor || !prop) return false;
    actor.updateMatrixWorld(true);
    const getHand = actor.userData?.getHandWorldPos;
    if (typeof getHand !== 'function') {
      console.warn('[spatial_guard_25d] actor lacks getHandWorldPos() — update cutout rig!');
      return false;
    }
    const handW = getHand(handSide, _tmpV);
    const flipSign = actor.scale.x < 0 ? -1 : 1;
    // Mirror X offset & Y/Z rotation automatically when actor is horizontally flipped
    _tmpV2.set(
      handW.x + (offset[0] ?? 0) * flipSign,
      handW.y + (offset[1] ?? 0),
      handW.z + (offset[2] ?? 0.06),
    );
    if (prop.parent) {
      prop.parent.updateMatrixWorld(true);
      prop.parent.worldToLocal(_tmpV2);
    }
    prop.position.copy(_tmpV2);
    if (rotOffset) {
      prop.rotation.set(
        rotOffset[0] ?? 0,
        (rotOffset[1] ?? 0) * flipSign,
        (rotOffset[2] ?? 0) * flipSign,
      );
    }
    prop.userData = prop.userData || {};
    prop.userData.attachedToHand = true;
    prop.userData._handAttachment = {
      actor,
      handSide,
      twoHands: false,
      offsetDistM: Number(Math.hypot(offset[0] ?? 0, offset[1] ?? 0).toFixed(3)),
    };
    prop.updateMatrixWorld(true);
    return true;
  }

  /**
   * Lock a two-hand held prop (framed portrait, cardboard box, stack of papers) directly between
   * BOTH of an actor's gripped hands (eliminates D05 hand-in-box & D07 levitating portrait!).
   */
  function attachToActorTwoHands(actor, prop, offset = [0, 0, 0.08], rotOffset = null) {
    if (!actor || !prop) return false;
    actor.updateMatrixWorld(true);
    const getMid = actor.userData?.getCarryCenterWorldPos;
    if (typeof getMid !== 'function') {
      return attachToActorHand(actor, 'right', prop, offset, rotOffset);
    }
    const midW = getMid(_tmpV);
    const flipSign = actor.scale.x < 0 ? -1 : 1;
    _tmpV2.set(
      midW.x + (offset[0] ?? 0) * flipSign,
      midW.y + (offset[1] ?? 0),
      midW.z + (offset[2] ?? 0.08),
    );
    if (prop.parent) {
      prop.parent.updateMatrixWorld(true);
      prop.parent.worldToLocal(_tmpV2);
    }
    prop.position.copy(_tmpV2);
    if (rotOffset) {
      prop.rotation.set(
        rotOffset[0] ?? 0,
        (rotOffset[1] ?? 0) * flipSign,
        (rotOffset[2] ?? 0) * flipSign,
      );
    }
    prop.userData = prop.userData || {};
    prop.userData.attachedToHand = true;
    prop.userData._handAttachment = {
      actor,
      handSide: 'both',
      twoHands: true,
      offsetDistM: Number(Math.hypot(offset[0] ?? 0, offset[1] ?? 0).toFixed(3)),
    };
    prop.updateMatrixWorld(true);
    return true;
  }

  /**
   * Compute an accurate 2.5D cutout actor slab Box3 (body width x height x thickness).
   * Unlike raw PlaneGeometry Box3 (which includes wide transparent margins), this matches
   * the actual visible character silhouette so clearance checks stay exact and fair.
   */
  function getActorSlabBox(actor, outBox = new THREE.Box3()) {
    actor.updateMatrixWorld(true);
    actor.getWorldPosition(_worldPos);
    const dims = typeof actor.userData?.getActorDimensions === 'function'
      ? actor.userData.getActorDimensions()
      : { width: 1.8, height: 2.75, bodyHalfWidth: 0.42, thickness: 0.14 };
    const sx = Math.abs(actor.scale?.x ?? 1);
    const sy = Math.abs(actor.scale?.y ?? 1);
    const halfW = dims.bodyHalfWidth * sx;
    const halfT = Math.max(0.05, dims.thickness * 0.5 * sx);
    const h = dims.height * sy;
    outBox.min.set(_worldPos.x - halfW, _worldPos.y + 0.02, _worldPos.z - halfT);
    outBox.max.set(_worldPos.x + halfW, _worldPos.y + h, _worldPos.z + halfT);
    return outBox;
  }

  function checkCollisions(actorMap, activeSet, opts = {}) {
    const tolerance = opts.tolerance ?? 0.04;
    const excludePairs = opts.excludePairs || [];
    const isExcluded = (aid, sname) =>
      excludePairs.some(([ea, es]) => (ea === '*' || ea === aid) && (es === '*' || es === sname));

    const violations = [];
    const activeSolids = solids.filter((s) => (s.set === '*' || s.set === activeSet) && isObjectVisibleInTree(s.obj));

    for (const [aid, actor] of Object.entries(actorMap)) {
      if (!actor || !isObjectVisibleInTree(actor)) continue;
      const aBox = getActorSlabBox(actor, _boxA);

      for (const s of activeSolids) {
        if (isExcluded(aid, s.name)) continue;
        if (s.ignoreActors && s.ignoreActors.includes(aid)) continue;
        s.obj.updateMatrixWorld(true);
        _boxB.setFromObject(s.obj);
        if (!Number.isFinite(_boxB.min.x)) continue;
        const sBox = shrinkBox(_boxB, s.margin);

        // 1. Direct 3D slab-vs-Box3 overlap
        const ov = boxOverlap3D(aBox, sBox);
        if (ov.hit && ov.depth > tolerance) {
          violations.push({
            actorId: aid,
            part: 'cutout_slab',
            solidName: s.name,
            depth: Number(ov.depth.toFixed(3)),
            kind: 'overlap',
          });
          continue;
        }

        // 2. Z-plane clearance slicing check when X and Y overlap (prevents 2.5D card clipping solid edges).
        // RATIONALE (F-012): Actors hardware-clipped inside a flush-mounted buildWindowActorFrame()
        // intentionally sit at facadeFrontZ + 0.036m inside the window recess, so skip z_clearance
        // ONLY against backing wall solids while active hardware sill clippingPlanes are engaged.
        const isWindowSeatedAgainstWall =
          Boolean(actor.userData?.clippedToWindow) &&
          (actor.userData?.card?.material?.clippingPlanes?.length ?? 0) > 0 &&
          (s.kind === 'wall' || String(s.name || '').toLowerCase().includes('wall'));
        const xyOverlap =
          aBox.max.x > sBox.min.x && aBox.min.x < sBox.max.x &&
          aBox.max.y > sBox.min.y && aBox.min.y < sBox.max.y;
        if (xyOverlap && s.minZClearance > 0 && s.kind !== 'wall_backdrop' && !isWindowSeatedAgainstWall) {
          const distFront = aBox.min.z - sBox.max.z;
          const distBack = sBox.min.z - aBox.max.z;
          const zGap = Math.max(distFront, distBack);
          if (zGap >= 0 && zGap < s.minZClearance) {
            violations.push({
              actorId: aid,
              part: 'z_clearance',
              solidName: s.name,
              depth: Number((s.minZClearance - zGap).toFixed(3)),
              zGap: Number(zGap.toFixed(3)),
              minRequired: s.minZClearance,
              kind: 'z_slice_risk',
            });
          }
        }
      }
    }
    return violations;
  }

  /**
   * Deterministic push-out solver: keeps 2.5D actors cleanly outside registered solids
   * (respecting >= minZClearance along Z) and separated from co-actors.
   */
  function resolveActorCollisions(actorMap, activeSet, opts = {}) {
    const minDx = opts.minActorXSpacing ?? 0.85;
    const minDz = opts.minActorZSep ?? 0.22;
    const list = Object.entries(actorMap).filter(([, m]) => m && isObjectVisibleInTree(m));
    const activeSolids = solids.filter((s) => (s.set === '*' || s.set === activeSet) && isObjectVisibleInTree(s.obj));

    for (let pass = 0; pass < 3; pass++) {
      // 1. Co-actor separation
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const [, a] = list[i];
          const [, b] = list[j];
          const dx = b.position.x - a.position.x;
          const dz = b.position.z - a.position.z;
          if (Math.abs(dx) < minDx && Math.abs(dz) < minDz) {
            const signZ = dz >= 0 ? 1 : -1;
            const pushZ = (minDz - Math.abs(dz)) * 0.5 + 0.02;
            a.position.z -= signZ * pushZ;
            b.position.z += signZ * pushZ;
          }
        }
      }

      // 2. Actor slab vs solid Z-plane push-out
      for (const [aid, actor] of list) {
        const hasWindowClip =
          Boolean(actor.userData?.clippedToWindow) &&
          (actor.userData?.card?.material?.clippingPlanes?.length ?? 0) > 0;
        for (const s of activeSolids) {
          if (s.ignoreActors && s.ignoreActors.includes(aid)) continue;
          if (hasWindowClip && (s.kind === 'wall' || String(s.name || '').toLowerCase().includes('wall'))) continue;
          const aBox = getActorSlabBox(actor, _boxA);
          s.obj.updateMatrixWorld(true);
          _boxB.setFromObject(s.obj);
          const sBox = shrinkBox(_boxB, s.margin);
          const xyOverlap =
            aBox.max.x > sBox.min.x && aBox.min.x < sBox.max.x &&
            aBox.max.y > sBox.min.y && aBox.min.y < sBox.max.y;
          if (!xyOverlap) continue;
          const pad = s.minZClearance;
          const halfT = (aBox.max.z - aBox.min.z) * 0.5;
          const actorZ = (aBox.min.z + aBox.max.z) * 0.5;
          const solidMidZ = (sBox.min.z + sBox.max.z) * 0.5;
          const frontTarget = sBox.max.z + pad + halfT;
          const backTarget = sBox.min.z - pad - halfT;
          if (actorZ > backTarget && actorZ < frontTarget) {
            actor.position.z = actorZ >= solidMidZ ? frontTarget : backTarget;
            actor.updateMatrixWorld(true);
          }
        }
      }
    }
  }

  function checkActorOverlaps(actorMap, opts = {}) {
    const minDx = opts.minActorXSpacing ?? 0.75;
    const minDz = opts.minActorZSep ?? 0.20;
    const list = Object.entries(actorMap).filter(([, m]) => m && isObjectVisibleInTree(m));
    const violations = [];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const [na, a] = list[i];
        const [nb, b] = list[j];
        const dx = Math.abs(a.position.x - b.position.x);
        const dz = Math.abs(a.position.z - b.position.z);
        if (dx < minDx && dz < minDz) {
          violations.push({
            actorA: na,
            actorB: nb,
            centerDist: Number(Math.hypot(dx, dz).toFixed(3)),
            minAllowed: minDx,
          });
        }
      }
    }
    return violations;
  }

  function checkFaceVisibility(actorMap, camera, opts = {}) {
    const maxYawDeg = opts.maxYawDeg ?? 32;
    const skipActors = new Set(opts.skipActors || []);
    const violations = [];
    for (const [aid, actor] of Object.entries(actorMap)) {
      if (!actor || !isObjectVisibleInTree(actor) || skipActors.has(aid)) continue;
      actor.updateMatrixWorld(true);
      actor.getWorldPosition(_worldPos);
      actor.getWorldQuaternion(_quat);
      // Cutout planes face local +Z (or -Z since DoubleSide — measure acute angle to normal!)
      _fwd.set(0, 0, 1).applyQuaternion(_quat).setY(0).normalize();
      _camDir.subVectors(camera.position, _worldPos).setY(0).normalize();
      const absDot = Math.abs(_fwd.dot(_camDir));
      const yawDeg = Math.acos(Math.max(0, Math.min(1, absDot))) * (180 / Math.PI);
      if (yawDeg > maxYawDeg) {
        violations.push({
          actorId: aid,
          reason: 'cutout_edge_on_yaw',
          pitchDownDeg: Number(yawDeg.toFixed(1)),
          yawOffNormalDeg: Number(yawDeg.toFixed(1)),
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
      if (p.obj.userData?.attachedToHand) continue;
      if (typeof p.ignoreDuring === 'function' && p.ignoreDuring(t)) continue;
      p.obj.updateMatrixWorld(true);
      let minY;
      if (p.obj.isMesh && p.obj.geometry?.type === 'SphereGeometry') {
        // RATIONALE: AABB of a rotated sphere expands diagonally by (sqrt(2)-1)*r;
        // compute exact bottom from world center & scaled radius so rolling balls never false-alarm.
        p.obj.geometry.computeBoundingSphere();
        const bs = p.obj.geometry.boundingSphere;
        p.obj.getWorldPosition(_worldPos);
        const maxS = Math.max(Math.abs(p.obj.scale.x), Math.abs(p.obj.scale.y), Math.abs(p.obj.scale.z));
        minY = _worldPos.y - bs.radius * maxS;
      } else {
        _boxA.setFromObject(p.obj);
        minY = _boxA.min.y;
      }
      let expectedY = p.floorY;
      let supportName = 'floor';
      if (p.supportObj) {
        p.supportObj.updateMatrixWorld(true);
        _boxB.setFromObject(p.supportObj);
        expectedY = (p.supportObj.userData?.surfaceY !== undefined)
          ? p.supportObj.userData.surfaceY
          : _boxB.max.y;
        supportName = p.supportObj.userData?.solidName || p.supportObj.name || 'surface';
      }
      const gap = minY - expectedY;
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

  function checkHairGenderSanity(actorMap) {
    const mismatches = [];
    for (const [aid, actor] of Object.entries(actorMap)) {
      if (!actor || !isObjectVisibleInTree(actor)) continue;
      const hm = actor.userData?.hairGenderMismatch;
      if (hm) {
        mismatches.push({ actorId: aid, ...hm });
      }
    }
    return mismatches;
  }

  /**
   * Hard F-010 check: detects any visible actor whose feet sink > maxSink below a walkable surface.
   */
  function checkActorSunken(actorMap, activeSet, opts = {}) {
    const maxSink = opts.maxSink ?? 0.04;
    const violations = [];
    for (const [aid, actor] of Object.entries(actorMap)) {
      if (!actor || !isObjectVisibleInTree(actor)) continue;
      actor.updateMatrixWorld(true);
      const footPos = typeof actor.userData?.getFootWorldPos === 'function'
        ? actor.userData.getFootWorldPos(_worldPos)
        : actor.getWorldPosition(_worldPos);
      const res = getWalkableElevationAt(footPos.x, footPos.z, activeSet, 0);
      if (res.coreTopY !== null) {
        const sink = res.coreTopY - footPos.y;
        if (sink > maxSink) {
          violations.push({
            actorId: aid,
            surfaceName: res.surfaceName,
            footY: Number(footPos.y.toFixed(3)),
            surfaceTopY: Number(res.coreTopY.toFixed(3)),
            sinkDepthM: Number(sink.toFixed(3)),
          });
        }
      }
    }
    return violations;
  }

  /**
   * Camera-space NDC head-box occlusion check (prevents false positives from world-space proximity!).
   * Flags when a moving/walking actor passes directly behind another visible actor's head box.
   */
  function checkCameraSpaceWalkerOcclusions(actorMap, camera, opts = {}) {
    const movingSet = new Set(opts.movingActorIds || []);
    if (!movingSet.size || !camera) return [];
    const list = Object.entries(actorMap).filter(([, m]) => m && isObjectVisibleInTree(m));
    const heads = list.map(([id, a]) => {
      const dims = typeof a.userData?.getActorDimensions === 'function'
        ? a.userData.getActorDimensions()
        : { height: 2.75 };
      const headW = new THREE.Vector3(
        a.position.x,
        a.position.y + dims.height * 0.72 * Math.abs(a.scale?.y ?? 1),
        a.position.z,
      );
      const camDist = camera.position.distanceTo(headW);
      headW.project(camera);
      return { id, ndcX: headW.x, ndcY: headW.y, ndcZ: headW.z, camDist };
    });
    const warnings = [];
    for (const w of heads) {
      if (!movingSet.has(w.id)) continue;
      for (const fg of heads) {
        if (fg.id === w.id) continue;
        // Walker is behind foreground actor in camera depth AND head boxes overlap in screen space
        if (w.camDist > fg.camDist + 0.25) {
          const dx = Math.abs(w.ndcX - fg.ndcX);
          const dy = Math.abs(w.ndcY - fg.ndcY);
          if (dx < 0.22 && dy < 0.26) {
            warnings.push({
              walkerId: w.id,
              occluderId: fg.id,
              ndcDx: Number(dx.toFixed(3)),
              ndcDy: Number(dy.toFixed(3)),
            });
          }
        }
      }
    }
    return warnings;
  }

  /**
   * Verify every registered swing door that is currently open has a real dark interior recess!
   */
  function checkDoorRecesses(activeSet) {
    const violations = [];
    const activeDoors = registeredDoors.filter((d) => (d.set === '*' || d.set === activeSet) && isObjectVisibleInTree(d.obj));
    for (const d of activeDoors) {
      const openAngle = Math.abs(d.obj.userData?.openAngle ?? d.obj.userData?.pivot?.rotation?.y ?? 0);
      if (openAngle > 0.05 && !d.obj.userData?.hasInteriorRecess) {
        violations.push({
          doorName: d.name,
          openAngleRad: Number(openAngle.toFixed(2)),
          reason: 'missing_interior_recess',
        });
      }
    }
    return violations;
  }

  function _resolveActiveSetGroup(actorMap, activeSet, opts = {}) {
    if (opts.activeSetGroup) return opts.activeSetGroup;
    // Walk up from any registered solid or actor to the scene root and find the active set group
    let root = null;
    const probe = solids.find((s) => s.set === activeSet && s.obj)?.obj || Object.values(actorMap || {}).find(Boolean);
    if (probe) {
      root = probe;
      while (root.parent) root = root.parent;
    }
    if (!root) return null;
    if (activeSet) {
      const named = root.getObjectByName?.(activeSet);
      if (named) return named;
    }
    return root;
  }

  function _collectVisibleWindows(activeSetGroup) {
    const wins = [];
    if (!activeSetGroup) return wins;
    activeSetGroup.updateMatrixWorld(true);
    activeSetGroup.traverse((obj) => {
      if (!obj.userData?.isWindowProp || !isObjectVisibleInTree(obj)) return;
      const box = new THREE.Box3().setFromObject(obj);
      if (box.isEmpty()) return;
      wins.push({ obj, name: obj.name || 'window_prop', box });
    });
    return wins;
  }

  /**
   * Detect overlapping double-windows (F-012): catches both direct Box3 intersections AND
   * floating windows pasted in front of an existing facade window along the camera sightline!
   */
  function checkWindowOverlaps(activeSetGroup) {
    const wins = _collectVisibleWindows(activeSetGroup);
    const violations = [];
    for (let i = 0; i < wins.length; i++) {
      for (let j = i + 1; j < wins.length; j++) {
        const a = wins[i];
        const b = wins[j];
        const ovX = Math.min(a.box.max.x, b.box.max.x) - Math.max(a.box.min.x, b.box.min.x);
        const ovY = Math.min(a.box.max.y, b.box.max.y) - Math.max(a.box.min.y, b.box.min.y);
        const az = (a.box.min.z + a.box.max.z) * 0.5;
        const bz = (b.box.min.z + b.box.max.z) * 0.5;
        const dz = Math.abs(az - bz);
        if (ovX > 0.15 && ovY > 0.15 && dz < 4.5) {
          violations.push({
            windowA: a.name,
            windowB: b.name,
            overlapX: Number(ovX.toFixed(2)),
            overlapY: Number(ovY.toFixed(2)),
            dz: Number(dz.toFixed(2)),
          });
        }
      }
    }
    return violations;
  }

  /**
   * Detect full-body cutout actors standing inside/behind a window without lower-sill clipping (F-012):
   * prevents skirts, legs, and shoes from leaking underneath a window sill!
   */
  function checkWindowActorSillClip(actorMap, activeSetGroup) {
    const wins = _collectVisibleWindows(activeSetGroup);
    const violations = [];
    if (!wins.length) return violations;
    for (const [aid, actor] of Object.entries(actorMap || {})) {
      if (!actor || !isObjectVisibleInTree(actor)) continue;
      actor.updateMatrixWorld(true);
      actor.getWorldPosition(_worldPos);
      const planes = actor.userData?.card?.material?.clippingPlanes || [];
      const hasSillClip = planes.some((p) => p && p.normal && p.normal.y > 0.5);
      for (const w of wins) {
        const wcx = (w.box.min.x + w.box.max.x) * 0.5;
        const wcz = (w.box.min.z + w.box.max.z) * 0.5;
        const wHalf = (w.box.max.x - w.box.min.x) * 0.5;
        const sillY = w.obj.userData?.getWorldSillY ? w.obj.userData.getWorldSillY() : w.box.min.y;
        const inWindowX = Math.abs(_worldPos.x - wcx) < wHalf * 0.85;
        const behindPane = _worldPos.z <= wcz + 0.10 && _worldPos.z >= wcz - 1.15;
        const headAboveSill = _worldPos.y + (actor.userData?.getActorDimensions?.().height || 2.2) > sillY + 0.35;
        const feetBelowSill = _worldPos.y < sillY - 0.10;
        if (inWindowX && behindPane && headAboveSill && feetBelowSill && !hasSillClip) {
          violations.push({
            actorId: aid,
            windowName: w.name,
            footY: Number(_worldPos.y.toFixed(2)),
            sillY: Number(sillY.toFixed(2)),
            leakDepthM: Number((sillY - _worldPos.y).toFixed(2)),
          });
        }
      }
    }
    return violations;
  }

  /**
   * Engine v5 Hard Check (D07 — Tightened): Detects held props floating detached from an actor's hand socket
   * via BOTH strict center-offset cap (<= 0.14m) AND live palm-to-prop Box3 XY surface proximity (<= 0.09m),
   * or props carried while the actor is in a hanging-arms `idle` pose.
   */
  function checkHeldPropSockets(activeSetGroup) {
    const violations = [];
    if (!activeSetGroup) return violations;
    const _palmW = new THREE.Vector3();
    const _propBox = new THREE.Box3();
    activeSetGroup.traverse((o) => {
      if (!o.userData?.attachedToHand || !o.userData?._handAttachment || !isObjectVisibleInTree(o)) return;
      const att = o.userData._handAttachment;
      const actor = att.actor;
      if (!actor || !isObjectVisibleInTree(actor)) return;
      if ((att.offsetDistM ?? 0) > 0.14) {
        violations.push({
          propName: o.name || 'held_prop',
          offsetDistM: att.offsetDistM,
          reason: 'offset_exceeds_hand_socket_14cm',
        });
      }
      // Live world-space palm-to-prop Box3 XY surface proximity check (catches floating props even with small offsets!)
      o.updateMatrixWorld(true);
      actor.updateMatrixWorld(true);
      _propBox.setFromObject(o);
      if (Number.isFinite(_propBox.min.x)) {
        const hasPalm = att.twoHands && typeof actor.userData?.getCarryCenterWorldPos === 'function'
          ? Boolean(actor.userData.getCarryCenterWorldPos(_palmW))
          : (typeof actor.userData?.getHandWorldPos === 'function'
            ? Boolean(actor.userData.getHandWorldPos(att.handSide || 'right', _palmW))
            : false);
        if (hasPalm) {
          const dxGap = Math.max(0, _propBox.min.x - _palmW.x, _palmW.x - _propBox.max.x);
          const dyGap = Math.max(0, _propBox.min.y - _palmW.y, _palmW.y - _propBox.max.y);
          const xyGapM = Math.hypot(dxGap, dyGap);
          if (xyGapM > 0.09) {
            violations.push({
              propName: o.name || 'held_prop',
              offsetDistM: Number(xyGapM.toFixed(3)),
              reason: 'palm_to_prop_air_gap_exceeds_9cm',
            });
          }
        }
      }
      if (actor.userData?.lastPose === 'idle') {
        violations.push({
          propName: o.name || 'held_prop',
          offsetDistM: att.offsetDistM,
          reason: 'arms_hanging_idle_while_holding_prop',
        });
      }
    });
    return violations;
  }

  /**
   * Engine v5 Hard Checks (D13, D14):
   *  - hatchNoCavity: open ceiling hatch without a punched ceiling portal cutout (solid ceiling tiles across hole!)
   *  - unreachablePortals: actor climbing/reaching for a ceiling hatch who physically cannot reach it!
   */
  function checkCeilingHatchPortals(activeSetGroup, actorMap) {
    const hatchNoCavity = [];
    const unreachablePortals = [];
    if (!activeSetGroup) return { hatchNoCavity, unreachablePortals };

    const hatches = [];
    let hasSolidUnpunchedCeiling = false;
    let hasPortalCeiling = false;
    activeSetGroup.traverse((o) => {
      if (!isObjectVisibleInTree(o)) return;
      if (o.userData?.isCeilingHatch) hatches.push(o);
      if (o.userData?.isCeiling) {
        if (o.userData?.hasPortalCutout) hasPortalCeiling = true;
        else if (o.isMesh && !o.parent?.userData?.hasPortalCutout) hasSolidUnpunchedCeiling = true;
      }
    });

    for (const h of hatches) {
      h.updateMatrixWorld(true);
      const hp = new THREE.Vector3();
      h.getWorldPosition(hp);
      const isOpen = (h.userData.openAngle ?? 0) > 0.15;
      if (isOpen && (!h.userData.hasPortalCutout || (hasSolidUnpunchedCeiling && !hasPortalCeiling))) {
        hatchNoCavity.push({
          hatchName: h.name || 'ceiling_hatch',
          openAngleRad: Number((h.userData.openAngle ?? 0).toFixed(2)),
          reason: hasSolidUnpunchedCeiling && !hasPortalCeiling
            ? 'solid_unpunched_ceiling_occludes_open_hatch'
            : 'hatch_missing_portal_cavity',
        });
      }

      // Check reach envelope for any climbing/reaching actor directly beneath this hatch!
      for (const [aid, actor] of Object.entries(actorMap || {})) {
        if (!actor || !isObjectVisibleInTree(actor)) continue;
        const p = actor.userData?.lastPose || '';
        if (p !== 'climb' && p !== 'reach_up') continue;
        actor.updateMatrixWorld(true);
        const ap = new THREE.Vector3();
        actor.getWorldPosition(ap);
        if (Math.hypot(ap.x - hp.x, ap.z - hp.z) < 1.35) {
          const topReach = typeof actor.userData?.getTopReachWorldPos === 'function'
            ? actor.userData.getTopReachWorldPos(new THREE.Vector3()).y
            : ap.y + 2.4;
          if (topReach < hp.y - 0.18) {
            unreachablePortals.push({
              actorId: aid,
              hatchName: h.name || 'ceiling_hatch',
              actorReachY: Number(topReach.toFixed(2)),
              hatchY: Number(hp.y.toFixed(2)),
              shortfallM: Number((hp.y - topReach).toFixed(2)),
            });
          }
        }
      }
    }
    return { hatchNoCavity, unreachablePortals };
  }

  /**
   * Engine v5 Hard Check (D16): Verifies every visible flashlight's grip->emitter axis aligns
   * strictly with its real SpotLight forward vector (dot >= 0.98 — impossible to flip backwards!).
   */
  function checkFlashlightEmitters(activeSetGroup) {
    const violations = [];
    if (!activeSetGroup) return violations;
    activeSetGroup.traverse((o) => {
      if (!o.userData?.isFlashlight || !isObjectVisibleInTree(o)) return;
      if (typeof o.userData.getEmitterTelemetry !== 'function') return;
      const tel = o.userData.getEmitterTelemetry();
      if (tel.isOn && tel.alignmentDot < 0.98) {
        violations.push({
          flashlightName: o.name || 'flashlight',
          alignmentDot: tel.alignmentDot,
          reason: 'emitter_beam_misaligned_with_body',
        });
      }
    });
    return violations;
  }

  /**
   * Engine v5 Hard Checks (D04, D06, D24):
   *  - happyBlinkViolations: upward ^ ^ blink arcs during grief/fear/horror/angry moods
   *  - gogglesPoseViolations: stiff symmetrical crab-claw hand-to-face poses
   *  - missingContactAO: visible grounded actor without under-sole AO contact shadow
   */
  function checkActorRigInvariants(actorMap) {
    const happyBlinkViolations = [];
    const gogglesPoseViolations = [];
    const missingContactAO = [];
    const DARK_MOODS = new Set(['sad', 'heartbroken', 'worried', 'scared', 'shocked', 'angry']);
    for (const [aid, actor] of Object.entries(actorMap || {})) {
      if (!actor || !isObjectVisibleInTree(actor)) continue;
      const expr = String(actor.userData?.lastExpr || '').toLowerCase();
      if (actor.userData?.lastBlinkActive && actor.userData?.lastBlinkStyle === 'happy_arc' && DARK_MOODS.has(expr)) {
        happyBlinkViolations.push({ actorId: aid, expr, blinkStyle: actor.userData.lastBlinkStyle });
      }
      if (actor.userData?.gogglesPoseViolation) {
        gogglesPoseViolations.push({ actorId: aid, pose: actor.userData.lastPose });
      }
      if (actor.userData?.hasContactShadow !== true) {
        missingContactAO.push({ actorId: aid });
      }
    }
    return { happyBlinkViolations, gogglesPoseViolations, missingContactAO };
  }

  /**
   * Engine v5 Hard Check (D11, D24): Validates deictic pointing arm vectors against declared 3D
   * targets (`dot >= 0.80`) and bans pointing straight into a co-actor's torso/head unless accusing!
   */
  function checkPointingTargets(actorMap, pointingChecks = []) {
    const violations = [];
    for (const chk of (pointingChecks || [])) {
      const actor = actorMap?.[chk.actorId];
      if (!actor || !isObjectVisibleInTree(actor)) continue;
      if (typeof actor.userData?.getArmWorldDir !== 'function' || typeof actor.userData?.getShoulderWorldPos !== 'function') continue;
      const side = chk.side || 'right';
      const armDir = actor.userData.getArmWorldDir(side, new THREE.Vector3());
      const shW = actor.userData.getShoulderWorldPos(side, new THREE.Vector3());
      if (chk.targetWorld) {
        const tw = Array.isArray(chk.targetWorld)
          ? new THREE.Vector3(chk.targetWorld[0], chk.targetWorld[1], chk.targetWorld[2])
          : chk.targetWorld;
        // Compare in XY screen-plane (2.5D cutout arm lives in XY plane!)
        const a2 = new THREE.Vector2(armDir.x, armDir.y).normalize();
        const t2 = new THREE.Vector2(tw.x - shW.x, tw.y - shW.y).normalize();
        const dotVal = a2.dot(t2);
        if (dotVal < 0.80) {
          violations.push({
            actorId: chk.actorId,
            reason: 'arm_vector_misses_target',
            dot: Number(dotVal.toFixed(3)),
            targetLabel: chk.targetLabel || 'target',
          });
        }
      }
      if (!chk.allowAccuseActor) {
        for (const [oid, other] of Object.entries(actorMap || {})) {
          if (oid === chk.actorId || !other || !isObjectVisibleInTree(other)) continue;
          other.updateMatrixWorld(true);
          const op = other.getWorldPosition(new THREE.Vector3());
          op.y += 1.65;
          const dist = Math.hypot(op.x - shW.x, op.y - shW.y);
          if (dist < 2.6) {
            const a2 = new THREE.Vector2(armDir.x, armDir.y).normalize();
            const o2 = new THREE.Vector2(op.x - shW.x, op.y - shW.y).normalize();
            if (a2.dot(o2) > 0.92) {
              violations.push({
                actorId: chk.actorId,
                reason: `pointing_directly_at_coactor_${oid}`,
                dot: Number(a2.dot(o2).toFixed(3)),
              });
            }
          }
        }
      }
    }
    return violations;
  }

  /**
   * Engine v5 Hard Check (D19): Rejects unrealistically narrow doors (< 0.95m wide).
   */
  function checkDoorProportions(activeSet) {
    const violations = [];
    for (const d of registeredDoors) {
      if (d.set !== '*' && d.set !== activeSet) continue;
      if (!isObjectVisibleInTree(d.obj)) continue;
      const dw = d.obj.userData?.doorWidth;
      if (dw !== undefined && dw < 0.95) {
        violations.push({ doorName: d.name, doorWidthM: Number(dw.toFixed(2)), minWidthM: 0.95 });
      }
    }
    return violations;
  }

  function auditScene(actorMap, camera, activeSet, opts = {}) {
    const activeSetGroup = _resolveActiveSetGroup(actorMap, activeSet, opts);
    const activeSolidsCount = solids.filter((s) => (s.set === '*' || s.set === activeSet) && isObjectVisibleInTree(s.obj)).length;
    const activeWalkablesCount = walkableSurfaces.filter((w) => (w.set === '*' || w.set === activeSet) && isObjectVisibleInTree(w.obj)).length;
    const solidCollisions = checkCollisions(actorMap, activeSet, opts);
    const actorOverlaps = checkActorOverlaps(actorMap, opts);
    const faceHidden = checkFaceVisibility(actorMap, camera, opts);
    const propFloating = checkPropGrounding(activeSet, opts.t ?? 0);
    const hairGenderMismatches = checkHairGenderSanity(actorMap);
    const actorSunken = checkActorSunken(actorMap, activeSet, opts);
    const walkerOcclusions = checkCameraSpaceWalkerOcclusions(actorMap, camera, opts);
    const doorNoRecess = checkDoorRecesses(activeSet);
    const windowOverlaps = checkWindowOverlaps(activeSetGroup);
    const windowActorLeakedLimbs = checkWindowActorSillClip(actorMap, activeSetGroup);
    // Engine v5 Forensic Hard Audits
    const heldPropDetached = checkHeldPropSockets(activeSetGroup);
    const { hatchNoCavity, unreachablePortals } = checkCeilingHatchPortals(activeSetGroup, actorMap);
    const flashlightMismatches = checkFlashlightEmitters(activeSetGroup);
    const { happyBlinkViolations, gogglesPoseViolations, missingContactAO } = checkActorRigInvariants(actorMap);
    const misdirectedPointing = checkPointingTargets(actorMap, opts.pointingChecks || []);
    const narrowDoors = checkDoorProportions(activeSet);
    return {
      solidGuardActive: true,
      registeredSolidsCount: solids.length,
      activeSolidsCount,
      registeredWalkablesCount: walkableSurfaces.length,
      activeWalkablesCount,
      solidCollisions,
      actorOverlaps,
      faceHidden,
      propFloating,
      hairGenderMismatches,
      actorSunken,
      walkerOcclusions,
      doorNoRecess,
      windowOverlaps,
      windowActorLeakedLimbs,
      heldPropDetached,
      hatchNoCavity,
      unreachablePortals,
      flashlightMismatches,
      happyBlinkViolations,
      gogglesPoseViolations,
      missingContactAO,
      misdirectedPointing,
      narrowDoors,
      ok:
        solidCollisions.length === 0 &&
        actorOverlaps.length === 0 &&
        faceHidden.length === 0 &&
        propFloating.length === 0 &&
        hairGenderMismatches.length === 0 &&
        actorSunken.length === 0 &&
        doorNoRecess.length === 0 &&
        windowOverlaps.length === 0 &&
        windowActorLeakedLimbs.length === 0 &&
        heldPropDetached.length === 0 &&
        hatchNoCavity.length === 0 &&
        unreachablePortals.length === 0 &&
        flashlightMismatches.length === 0 &&
        happyBlinkViolations.length === 0 &&
        gogglesPoseViolations.length === 0 &&
        missingContactAO.length === 0 &&
        misdirectedPointing.length === 0 &&
        narrowDoors.length === 0,
    };
  }

  return {
    registerSolid,
    registerWalkableSurface,
    registerDoor,
    registerSocket,
    registerAxis,
    getFreeWalkColliders,
    setDebugOverlayVisible,
    clearSolidsForSet,
    registerGroundedProp,
    getWalkableElevationAt,
    snapActorToSupport,
    snapPropToSupport,
    applyDoorwayExit,
    snapToFloor,
    placeOnTop,
    attachToActorHand,
    attachToActorTwoHands,
    getActorSlabBox,
    checkCollisions,
    resolveActorCollisions,
    checkActorOverlaps,
    checkFaceVisibility,
    checkPropGrounding,
    checkHairGenderSanity,
    checkActorSunken,
    checkCameraSpaceWalkerOcclusions,
    checkDoorRecesses,
    checkWindowOverlaps,
    checkWindowActorSillClip,
    checkHeldPropSockets,
    checkCeilingHatchPortals,
    checkFlashlightEmitters,
    checkActorRigInvariants,
    checkPointingTargets,
    checkDoorProportions,
    auditScene,
    getSolidsCount: () => solids.length,
    getWalkablesCount: () => walkableSurfaces.length,
  };
}
