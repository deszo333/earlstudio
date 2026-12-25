import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

/**
 * Earl Studio — Reusable Cinematic Story FX Module (v3 Masterpiece):
 *  1) Animated Flying Clothes & Suitcase Arc System (arcs cleanly AWAY from actor faces!)
 *  2) Decaying Impact Camera Punch (ZERO idle vibration — smooth cinema!)
 *  3) Subtle Ambient Floating Dust Motes / Warm Bokeh Depth Particles
 */

function matte(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.90, metalness: 0.0, ...extra });
}

/**
 * Builds an animated flying-clothes system where shirts, pants, and a duffel bag
 * launch out of the house front porch in clean side/low parabolic arcs that NEVER
 * cross in front of Tatay's face!
 */
export function buildFlyingClothesSystem() {
  const grp = new THREE.Group();
  const palette = ['#2563eb', '#e2e8f0', '#dc2626', '#16a34a', '#334155', '#f59e0b', '#7c3aed', '#0ea5e9'];
  const items = [];

  for (let i = 0; i < 10; i++) {
    const item = new THREE.Group();
    const isBag = i === 9;
    if (isBag) {
      const bag = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.50, 0.40, 2, 0.08), matte('#283548'));
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.14), matte('#0f172a'));
      strap.position.y = 0.26;
      item.add(bag, strap);
    } else {
      const col = palette[i % palette.length];
      const body = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.14, 0.54, 2, 0.05), matte(col));
      const slL = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.12, 0.22, 2, 0.04), matte(col));
      slL.position.set(-0.39, 0.01, -0.09);
      slL.rotation.y = 0.35;
      const slR = slL.clone();
      slR.position.x = 0.39;
      slR.rotation.y = -0.35;
      item.add(body, slL, slR);
    }
    item.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    grp.add(item);

    // Launch cleanly from Tatay's side/waist toward foreground ground — clear of head line!
    const spreadX = (i % 2 === 0 ? -1 : 1) * (0.65 + (i % 4) * 0.42);
    const distZ = 2.1 + (i % 4) * 0.65;
    items.push({
      mesh: item,
      startPos: new THREE.Vector3(spreadX > 0 ? 0.85 : -0.45, 1.35, -3.55),
      endPos: new THREE.Vector3(spreadX, isBag ? 0.25 : 0.08, -3.0 + distZ),
      delay: i * 0.075,
      flightDur: 0.38,
      spin: new THREE.Vector3((i % 2 ? 1 : -1) * 4.2, 3.2, (i % 3 - 1) * 3.8),
      endRotY: (i * 1.17) % (Math.PI * 2),
      peakH: 0.58 + (i % 3) * 0.22, // Low punchy arc so clothes stay below faces!
    });
  }

  grp.userData.update = (u, animateThrow = true) => {
    for (const it of items) {
      if (!animateThrow) {
        it.mesh.visible = true;
        it.mesh.position.copy(it.endPos);
        it.mesh.rotation.set(0, it.endRotY, 0);
        continue;
      }
      const local = (u - it.delay) / it.flightDur;
      if (local <= 0) {
        it.mesh.visible = false;
      } else if (local < 1) {
        it.mesh.visible = true;
        it.mesh.position.lerpVectors(it.startPos, it.endPos, local);
        it.mesh.position.y += 4 * it.peakH * local * (1 - local);
        it.mesh.rotation.set(it.spin.x * local, it.spin.y * local, it.spin.z * local);
      } else {
        it.mesh.visible = true;
        it.mesh.position.copy(it.endPos);
        it.mesh.rotation.set(0, it.endRotY, 0);
      }
    }
  };

  return grp;
}

/**
 * Decaying cinematic impact punch ONLY (returns 0 on normal shots so video NEVER vibrates!).
 * @param {number} localT - Time elapsed since shot start (seconds)
 * @param {number} strength - 0 for smooth tripod/dolly, 0.03-0.05 for physical slam/shout
 */
export function getImpactShake(localT, strength = 0) {
  if (strength <= 0 || localT < 0 || localT > 0.35) return { x: 0, y: 0 };
  const decay = Math.exp(-localT * 11.0);
  return {
    x: Math.sin(localT * 46.0) * strength * decay,
    y: Math.cos(localT * 52.0) * strength * decay * 0.75,
  };
}

/**
 * Subtle floating atmospheric dust motes / warm bokeh spheres for filmic depth.
 */
export function buildAmbientMotes(count = 28, colorHex = 0xffe8b8, spread = { x: 7, y: 4.5, z: 7 }) {
  const grp = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.32 });
  const geo = new THREE.SphereGeometry(0.032, 6, 6);
  const motes = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    const bx = ((i * 37) % 100 / 100 - 0.5) * spread.x;
    const by = 0.6 + ((i * 53) % 100 / 100) * spread.y;
    const bz = -5.5 + ((i * 71) % 100 / 100) * spread.z;
    m.position.set(bx, by, bz);
    grp.add(m);
    motes.push({ mesh: m, bx, by, bz, ph: i * 1.37 });
  }
  grp.userData.update = (t) => {
    for (const o of motes) {
      o.mesh.position.x = o.bx + Math.sin(t * 0.55 + o.ph) * 0.22;
      o.mesh.position.y = o.by + Math.cos(t * 0.42 + o.ph) * 0.18;
    }
  };
  return grp;
}
