/**
 * Earl Studio (2.5D Theme Pack) — PH Suburban Props Kit
 * Reuses props_25d_kit.js + adds cohesive subdivision exterior props (streetlamp, outdoor faucet, porch plants).
 */
import * as THREE from '../../../../engine/web/vendor/three.module.js';
import { makeCanvasPBR, buildPracticalBulb, buildLightPoolDecal } from '../../engine/web/core/env_25d_helpers.js';
import {
  buildTable,
  buildMailbox,
  buildMovingBox,
  buildWrappedGift,
  buildWateringCan,
  buildReadableProp,
} from '../../engine/web/core/props_25d_kit.js';

export {
  buildTable,
  buildMailbox,
  buildMovingBox,
  buildWrappedGift,
  buildWateringCan,
  buildReadableProp,
};

export function buildPottedPlant({ potHex = '#9c5234', leafHex = '#3f6e34', height = 0.72 } = {}) {
  const grp = new THREE.Group();
  grp.name = 'suburban_potted_plant';
  const potMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = potHex; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(30,14,8,0.16)' : 'rgba(255,215,180,0.12)';
      ctx.fillRect((i * 41) % w, (i * 67) % h, 6, 4);
    }
  }, { w: 128, h: 128, roughness: 0.90, bumpScale: 0.02 });
  const leafMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = leafHex; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(24,48,18,0.42)'; ctx.lineWidth = 3;
    for (let y = 16; y < h; y += 22) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + 6); ctx.stroke();
    }
  }, { w: 128, h: 128, roughness: 0.88, bumpScale: 0.018 });

  const potH = height * 0.44;
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, potH, 12), potMat);
  pot.position.y = potH * 0.5;
  grp.add(pot);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.19, 0.05, 12), potMat);
  rim.position.y = potH;
  grp.add(rim);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.15 + (i % 2) * 0.04, 8, 8), leafMat);
    leaf.scale.set(1.0, 1.35, 0.75);
    leaf.position.set(Math.cos(a) * 0.11, potH + 0.18 + (i % 2) * 0.08, Math.sin(a) * 0.10);
    grp.add(leaf);
  }
  return grp;
}

export function buildStreetLamp({ height = 4.6, bulbIntensity = 4.4 } = {}) {
  const grp = new THREE.Group();
  grp.name = 'suburban_streetlamp';
  const poleMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#3c434d'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect((i * 37) % w, (i * 59) % h, 10, 2);
    }
  }, { w: 128, h: 128, roughness: 0.55, metalness: 0.5 });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, height, 10), poleMat);
  pole.position.y = height * 0.5;
  grp.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.06), poleMat);
  arm.position.set(0.36, height - 0.12, 0);
  grp.add(arm);
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 10), poleMat);
  hood.position.set(0.70, height - 0.18, 0);
  grp.add(hood);
  const bulb = buildPracticalBulb([0.70, height - 0.28, 0], {
    radius: 0.09,
    color: 0xffd088,
    intensity: bulbIntensity,
    distance: 11.5,
  });
  grp.add(bulb);
  const pool = buildLightPoolDecal([0.70, 0.02, 0], { radius: 2.8, colorHex: '#ffd088', opacity: 0.22 });
  grp.add(pool);
  grp.userData.update = (t) => bulb.userData.update?.(t);
  return grp;
}
