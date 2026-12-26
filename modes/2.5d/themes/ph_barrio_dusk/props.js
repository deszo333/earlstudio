/**
 * Earl Studio (2.5D Theme Pack) — PH Rural Barrio Props Kit
 * Authentic Philippine province props: wooden bangko bench, clay banga jar, bamboo lamp post.
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { makeCanvasPBR, buildPracticalBulb, buildLightPoolDecal } from '../../engine/web/core/env_25d_helpers.js';

export function buildWoodenBangko({ width = 1.45, height = 0.46, depth = 0.36, woodHex = '#6c492c' } = {}) {
  const grp = new THREE.Group();
  grp.name = 'barrio_wooden_bangko';
  const mat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = woodHex; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(32,18,10,0.34)'; ctx.lineWidth = 2;
    for (let y = 6; y < h; y += 10) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + Math.sin(y) * 2); ctx.stroke();
    }
  }, { w: 256, h: 128, roughness: 0.88, bumpScale: 0.022 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(width, 0.06, depth), mat);
  seat.position.y = height - 0.03;
  grp.add(seat);
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, height - 0.06, depth * 0.85), mat);
    leg.position.set(sx * (width * 0.40), (height - 0.06) * 0.5, 0);
    grp.add(leg);
  }
  const brace = new THREE.Mesh(new THREE.BoxGeometry(width * 0.78, 0.06, 0.05), mat);
  brace.position.y = height * 0.36;
  grp.add(brace);
  grp.userData.surfaceY = height;
  return grp;
}

export function buildClayBangaPot({ height = 0.56, clayHex = '#8d482d' } = {}) {
  const grp = new THREE.Group();
  grp.name = 'barrio_clay_banga';
  const mat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = clayHex; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(35,14,8,0.18)' : 'rgba(240,190,150,0.12)';
      ctx.fillRect((i * 47) % w, (i * 73) % h, 6, 4);
    }
  }, { w: 128, h: 128, roughness: 0.92, bumpScale: 0.025 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(height * 0.42, 14, 12), mat);
  body.scale.set(1, 1.05, 1);
  body.position.y = height * 0.42;
  grp.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(height * 0.24, height * 0.19, height * 0.22, 12), mat);
  neck.position.y = height * 0.86;
  grp.add(neck);
  return grp;
}

export function buildBarrioLampPost({ height = 3.8, bulbIntensity = 3.8 } = {}) {
  const grp = new THREE.Group();
  grp.name = 'barrio_lamp_post';
  const poleMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = '#5c4128'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(22,14,8,0.28)';
    for (let y = 0; y < h; y += 20) ctx.fillRect(0, y, w, 4);
  }, { w: 128, h: 256, roughness: 0.90, bumpScale: 0.026 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, height, 8), poleMat);
  pole.position.y = height * 0.5;
  grp.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.06), poleMat);
  arm.position.set(0.28, height - 0.14, 0);
  grp.add(arm);
  const bulb = buildPracticalBulb([0.55, height - 0.24, 0], {
    radius: 0.085,
    color: 0xffba66,
    intensity: bulbIntensity,
    distance: 9.8,
  });
  grp.add(bulb);
  const pool = buildLightPoolDecal([0.55, 0.02, 0], { radius: 2.4, colorHex: '#ffba66', opacity: 0.24 });
  grp.add(pool);
  grp.userData.update = (t) => bulb.userData.update?.(t);
  return grp;
}
