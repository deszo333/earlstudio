/**
 * Earl Studio (2.5D Mode) — Permanent Multi-Layer Parallax Plate Compositor (v7.0)
 *
 * Architectural Pivot: Art Generation is cleanly separated from Scene Engine Code.
 * Environments, streets, counters, vehicles, and background crowds are loaded as
 * real high-craft E3 matte-PBR 2.5D PNG/RGBA art plates registered in
 * `modes/2.5d/assets/sets/registry.json` — NEVER drawn from procedural boxes/spheres.
 *
 * Standardized Z-Depth Plane Architecture:
 *   L0_bg                (z = -5.80) : Full 9:16 act-variant background plate (generous parallax bleed)
 *   L1_far_exterior      (z = -4.20) : Optional parallax exterior/vehicle plane
 *   L2_door_leaf         (z = -2.90) : Optional pivoted door leaf for synchronized 3-step door transitions
 *   L3_actor_back_plane  (z = -1.35) : Walkable floor plane BEHIND the counter (barista/owner zone)
 *   L4_mid_counter_fg    (z = -0.35) : Alpha-matted RGBA counter/furniture/stall cutout
 *   L5_actor_front_plane (z = +0.55) : Walkable customer/street plane IN FRONT of counter (zero clipping!)
 *   L6_fg_parallax_fx    (z = +2.20) : Subtle foreground depth frame + act-locked atmospheric FX (ZERO snow dots)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';

export const Z_PLANES = {
  L0_BG: -5.80,
  L1_EXTERIOR: -4.20,
  L2_DOOR: -2.90,
  L3_ACTOR_BACK: -1.35,
  L4_COUNTER_FG: -0.35,
  L5_ACTOR_FRONT: 0.55,
  L6_FG_FX: 2.20,
};

export const ACT_LIGHTING_MAP = {
  1: 'ACT1_OVERCAST_EMPTY',
  2: 'ACT2_MIDNIGHT_AMBER_INDIGO',
  3: 'ACT3_GOLDEN_SUNBEAM',
  4: 'ACT4_BRIGHT_MORNING',
};

export const E3_PLATE_PRESETS = {
  ACT1_OVERCAST_EMPTY: {
    variant: 'overcast',
    actorTint: 0xdbe4ee,
    bgTint: 0xf4f7fa,
    gradeCss: 'linear-gradient(180deg, rgba(160,185,210,0.09) 0%, rgba(20,28,38,0.12) 100%)',
    sunbeamOpacity: 0.0,
  },
  ACT2_MIDNIGHT_AMBER_INDIGO: {
    variant: 'midnight',
    actorTint: 0xffd29e,
    bgTint: 0xffffff,
    gradeCss: 'linear-gradient(180deg, rgba(22,30,68,0.16) 0%, rgba(255,152,64,0.08) 100%)',
    sunbeamOpacity: 0.0,
  },
  ACT3_GOLDEN_SUNBEAM: {
    variant: 'golden',
    actorTint: 0xffe4b8,
    bgTint: 0xffffff,
    gradeCss: 'linear-gradient(135deg, rgba(255,204,112,0.14) 0%, rgba(255,150,70,0.04) 60%, rgba(30,18,10,0.10) 100%)',
    sunbeamOpacity: 0.22,
  },
  ACT4_BRIGHT_MORNING: {
    variant: 'morning',
    actorTint: 0xfff8ee,
    bgTint: 0xffffff,
    gradeCss: 'linear-gradient(180deg, rgba(255,244,214,0.07) 0%, rgba(18,24,32,0.04) 100%)',
    sunbeamOpacity: 0.08,
  },
  FLASHBACK_SEPIA: {
    variant: 'sepia',
    actorTint: 0xe6d4bc,
    bgTint: 0xf7eee0,
    gradeCss: 'radial-gradient(circle at 50% 45%, rgba(196,154,102,0.08) 35%, rgba(38,24,14,0.42) 100%)',
    sunbeamOpacity: 0.0,
  },
};

const _texLoader = new THREE.TextureLoader();
const _texCache = new Map();

export function loadPlateTexture(url) {
  if (_texCache.has(url)) return _texCache.get(url);
  const tex = _texLoader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  _texCache.set(url, tex);
  return tex;
}

/**
 * Create a matte-unlit 2.5D plate plane that preserves the exact E3 painterly
 * lighting baked into the art plate (never washed out or darkened by Three.js lights).
 */
export function makePlatePlane(url, width, height, opts = {}) {
  const tex = loadPlateTexture(url);
  const isTransparent = Boolean(opts.transparent);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    color: opts.tint ?? 0xffffff,
    transparent: isTransparent,
    alphaTest: isTransparent ? (opts.alphaTest ?? 0.12) : 0.0,
    depthWrite: opts.depthWrite ?? !isTransparent,
    side: THREE.FrontSide,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.name = opts.name || 'plate_layer';
  mesh.userData.plateUrl = url;
  mesh.userData.isArtPlate = true;
  if (opts.renderOrder !== undefined) mesh.renderOrder = opts.renderOrder;
  return mesh;
}

/**
 * Create a soft volumetric golden sunbeam overlay plane (strictly for Act 3 golden hour).
 * Zero snow-dots — uses a smooth diagonal alpha gradient canvas.
 */
function makeSunbeamOverlay() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  const beams = [
    [90, 0, 260, 512, 85],
    [240, 0, 420, 512, 110],
    [360, 0, 510, 512, 65],
  ];
  for (const [x0, y0, x1, y1, w] of beams) {
    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    grad.addColorStop(0.0, 'rgba(255, 224, 150, 0.34)');
    grad.addColorStop(0.55, 'rgba(255, 206, 120, 0.14)');
    grad.addColorStop(1.0, 'rgba(255, 196, 100, 0.0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 10.6), mat);
  mesh.name = 'act3_golden_sunbeam_fx';
  mesh.userData.isFxLayer = true;
  mesh.position.set(0, 2.2, Z_PLANES.L6_FG_FX);
  mesh.renderOrder = 20;
  return mesh;
}

/**
 * Build a complete multi-layer 2.5D parallax location set from a registered
 * `modes/2.5d/assets/sets/registry.json` entry.
 */
export function buildPlateLocationSet(locationId, spec, guard, baseUrlPrefix = '../../assets/sets/') {
  const grp = new THREE.Group();
  grp.name = `set_${locationId}`;
  grp.userData.locationId = locationId;
  grp.userData.isPlateSet = true;
  grp.userData.plateManifest = [];

  // Invisible walkable floor collider for spatialGuard sole grounding (zero visible procedural floor!)
  const floorCollider = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  floorCollider.rotation.x = -Math.PI / 2;
  floorCollider.position.y = spec.floorY ?? 0.0;
  floorCollider.name = `${locationId}_walkable_floor`;
  grp.add(floorCollider);
  if (guard?.registerWalkable) {
    guard.registerWalkable(floorCollider, `${locationId}_walkable_floor`, {
      setId: locationId,
      topY: spec.floorY ?? 0.0,
    });
  }

  // L0 Background Plate(s) — supports act lighting variants (`overcast`, `midnight`, `golden`, `default`, `closed`, etc.)
  const bgW = spec.bgWidth ?? 6.8;
  const bgH = spec.bgHeight ?? 12.1;
  const bgY = spec.bgY ?? 2.35;
  const bgZ = spec.bgZ ?? Z_PLANES.L0_BG;
  const bgVariants = {};
  const variantEntries = Object.entries(spec.bgVariants || {});
  for (const [vKey, relPath] of variantEntries) {
    const url = `${baseUrlPrefix}${relPath}`;
    const plane = makePlatePlane(url, bgW, bgH, {
      name: `${locationId}_L0_${vKey}`,
      transparent: false,
    });
    plane.position.set(0, bgY, bgZ);
    plane.visible = vKey === (spec.defaultVariant || variantEntries[0]?.[0]);
    grp.add(plane);
    bgVariants[vKey] = plane;
    grp.userData.plateManifest.push({ layer: `L0_${vKey}`, url });
  }

  // L4 Midground Counter / Furniture / Vehicle RGBA Cutout Plate(s)
  const fgLayers = {};
  for (const [fKey, fCfg] of Object.entries(spec.fgLayers || {})) {
    const url = `${baseUrlPrefix}${fCfg.path}`;
    const plane = makePlatePlane(url, fCfg.width ?? 4.8, fCfg.height ?? 2.7, {
      name: fCfg.name || `${locationId}_L4_${fKey}`,
      transparent: true,
      alphaTest: fCfg.alphaTest ?? 0.12,
      depthWrite: true,
    });
    const pos = fCfg.pos || [0, 1.05, Z_PLANES.L4_COUNTER_FG];
    plane.position.set(pos[0], pos[1], pos[2]);
    plane.visible = fCfg.visibleByDefault !== false;
    grp.add(plane);
    fgLayers[fKey] = plane;
    grp.userData.plateManifest.push({ layer: `L4_${fKey}`, url });
  }

  // Act-locked Golden Hour Sunbeam FX (ZERO snow-dots!)
  const sunbeam = makeSunbeamOverlay();
  grp.add(sunbeam);

  grp.userData.bgVariants = bgVariants;
  grp.userData.fgLayers = fgLayers;
  grp.userData.sunbeam = sunbeam;

  grp.userData.setBgVariant = (variantKey) => {
    const chosen = bgVariants[variantKey] ? variantKey : (spec.defaultVariant || Object.keys(bgVariants)[0]);
    for (const [k, m] of Object.entries(bgVariants)) {
      m.visible = (k === chosen);
    }
  };

  grp.userData.applyActPreset = (presetKey) => {
    const p = E3_PLATE_PRESETS[presetKey] || E3_PLATE_PRESETS.ACT1_OVERCAST_EMPTY;
    if (bgVariants[p.variant]) {
      grp.userData.setBgVariant(p.variant);
    }
    sunbeam.material.opacity = p.sunbeamOpacity;
    sunbeam.visible = p.sunbeamOpacity > 0.01;
    return p;
  };

  return grp;
}
