/**
 * Earl Studio (2.5D Mode) — Engine v6 (M3) Clamped CC0 .glb Prop Loader (`glb_prop_loader.js`)
 *
 * Loads lightweight CC0 .glb meshes (< 2 MB) for curved/mechanical handheld props
 * (flashlights, phones, utility cutters, padlocks, mugs, fans) and enforces the
 * E3_cinematic_mood_25d house material clamp on every child mesh:
 *   - roughness >= 0.55 (no shiny plastic stock models!)
 *   - metalness <= 0.35
 *   - ~15% albedo desaturation so stock 3D assets unify with moody E3 architecture
 *   - castShadow = true, receiveShadow = true
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';

/**
 * Apply Earl Studio E3 house material clamp to any loaded 3D mesh/group.
 */
export function applyE3HouseMaterialClamp(root, {
  minRoughness = 0.55,
  maxMetalness = 0.35,
  desaturate = 0.15,
} = {}) {
  if (!root) return root;
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m) continue;
      if (typeof m.roughness === 'number') {
        m.roughness = Math.max(minRoughness, m.roughness);
      }
      if (typeof m.metalness === 'number') {
        m.metalness = Math.min(maxMetalness, m.metalness);
      }
      if (m.color && m.color.isColor && desaturate > 0) {
        const hsl = { h: 0, s: 0, l: 0 };
        m.color.getHSL(hsl);
        m.color.setHSL(hsl.h, hsl.s * (1 - desaturate), hsl.l);
      }
    }
  });
  return root;
}

/**
 * Load a CC0 .glb prop via Three.js GLTFLoader (when vendored) and clamp materials + normalize scale.
 */
export async function loadClampedGLBProp(glbUrl, {
  GLTFLoaderClass = null,
  targetHeight = null,
  minRoughness = 0.55,
  maxMetalness = 0.35,
  desaturate = 0.15,
  name = 'glb_prop',
} = {}) {
  if (!GLTFLoaderClass) {
    throw new Error('[glb_prop_loader] Pass vendored GLTFLoaderClass to loadClampedGLBProp()');
  }
  const loader = new GLTFLoaderClass();
  const gltf = await loader.loadAsync(glbUrl);
  const root = gltf.scene || new THREE.Group();
  root.name = name;
  applyE3HouseMaterialClamp(root, { minRoughness, maxMetalness, desaturate });

  if (targetHeight && targetHeight > 0) {
    const box = new THREE.Box3().setFromObject(root);
    const sz = new THREE.Vector3();
    box.getSize(sz);
    if (sz.y > 1e-4) {
      const sc = targetHeight / sz.y;
      root.scale.multiplyScalar(sc);
      root.updateMatrixWorld(true);
      const box2 = new THREE.Box3().setFromObject(root);
      root.position.y -= box2.min.y;
    }
  }
  return root;
}
