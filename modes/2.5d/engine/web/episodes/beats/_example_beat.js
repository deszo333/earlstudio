/**
 * Reference Sandboxed Escape-Hatch Beat Contract (Engine v6 M3).
 *
 * Strict rules enforced by `engine/validate_episode_dsl.py`:
 *   - <= 150 lines of code
 *   - ZERO references to window, document, .style., Math.random, Date.now, performance.now, scene.add, renderer.
 *   - Pure deterministic function of normalized shot progress u in [0..1]
 *   - Must produce identical pixels for p=0.3 -> 0.9 -> 0.3!
 */
export default {
  id: 'example_macro_reveal',
  version: 1,
  build({ THREE, beatRoot }, params = {}) {
    const geo = new THREE.PlaneGeometry(params.width || 1.2, params.height || 0.85);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xd8cdb8,
      roughness: 0.92,
      metalness: 0.0,
    });
    const card = new THREE.Mesh(geo, mat);
    card.position.set(0, 1.35, -1.8);
    beatRoot.add(card);
    return { card, geo, mat };
  },
  evaluate(inst, u) {
    const clamped = Math.max(0, Math.min(1, Number(u) || 0));
    inst.card.position.z = -1.8 + clamped * 0.35;
    inst.card.rotation.z = (clamped - 0.5) * 0.04;
  },
  dispose(inst) {
    inst.geo?.dispose?.();
    inst.mat?.dispose?.();
  },
};
