import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

/**
 * Earl Studio — Reusable Story FX Module:
 *  1) 3D Memory / Thought Bubble (pops in with trailing spheres + live canvas graphic inside!)
 *  2) Animated Flying Clothes & Suitcase Arc System (for eviction / argument scenes)
 *  3) Handheld Camera Shake / Impact Punch helper
 */

function matte(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.90, metalness: 0.0, ...extra });
}

function makeBubbleIconTex(kind) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');

  // Soft pastel cloud interior
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 384);

  if (kind === 'affair_heart') {
    // Broken heart + two silhouettes + sneaking phone icon
    const grad = ctx.createRadialGradient(256, 192, 20, 256, 192, 220);
    grad.addColorStop(0, '#ffe4e6');
    grad.addColorStop(1, '#fecdd3');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 384);

    // Big red cracked heart
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.moveTo(256, 305);
    ctx.bezierCurveTo(105, 225, 95, 95, 185, 85);
    ctx.bezierCurveTo(225, 80, 248, 112, 256, 132);
    ctx.bezierCurveTo(264, 112, 287, 80, 327, 85);
    ctx.bezierCurveTo(417, 95, 407, 225, 256, 305);
    ctx.fill();

    // Jagged lightning crack down the middle
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(256, 115);
    ctx.lineTo(234, 175);
    ctx.lineTo(276, 208);
    ctx.lineTo(242, 268);
    ctx.lineTo(260, 315);
    ctx.stroke();

    // Small "KABIT?!" alert badge
    ctx.fillStyle = '#111827';
    ctx.font = '900 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GANUN PA RIN...', 256, 355);
  } else if (kind === 'tuition_peso') {
    // Graduation cap + glowing ₱ PESO Tuition bill!
    ctx.fillStyle = '#ecfdf5';
    ctx.fillRect(0, 0, 512, 384);

    // Graduation cap
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(256, 52);
    ctx.lineTo(395, 118);
    ctx.lineTo(256, 182);
    ctx.lineTo(117, 118);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(178, 145, 156, 56);
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(378, 124);
    ctx.lineTo(378, 205);
    ctx.stroke();
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(378, 212, 14, 0, Math.PI * 2);
    ctx.fill();

    // Peso bill banner
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(104, 228, 304, 108);
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 8;
    ctx.strokeRect(104, 228, 304, 108);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 66px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('₱ TUITION', 256, 303);
  } else if (kind === 'laptop_dream') {
    // Laptop + heartbreak arrow to pawnshop
    ctx.fillStyle = '#eff6ff';
    ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(126, 72, 260, 168);
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(142, 88, 228, 136);
    ctx.fillStyle = '#334155';
    ctx.fillRect(92, 240, 328, 28);
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ISASANGLA?!', 256, 336);
  } else {
    // Default question/thought
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = '#ca8a04';
    ctx.font = '900 180px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?!', 256, 255);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a 3D cartoon-matte Thought/Memory Bubble with animated pop-in & float!
 */
export function buildMemoryBubble(kind = 'affair_heart') {
  const root = new THREE.Group();
  const cloudMat = matte('#f8fafc', { roughness: 0.85, emissive: '#334155', emissiveIntensity: 0.14 });
  const rimMat = matte('#cbd5e1', { roughness: 0.88 });

  // Cloud cluster backing
  const puffPos = [
    [-0.78, 0.20, -0.08, 0.46],
    [0.78, 0.20, -0.08, 0.46],
    [-0.45, 0.54, -0.08, 0.44],
    [0.45, 0.54, -0.08, 0.44],
    [0.0, 0.62, -0.08, 0.48],
    [-0.48, -0.34, -0.08, 0.42],
    [0.48, -0.34, -0.08, 0.42],
    [0.0, -0.38, -0.08, 0.46],
  ];
  const cloudGrp = new THREE.Group();
  puffPos.forEach(([x, y, z, r]) => {
    const sph = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), cloudMat);
    sph.position.set(x, y, z);
    sph.scale.set(1.0, 1.0, 0.42);
    cloudGrp.add(sph);
  });

  // Main center panel displaying the vivid graphic cleanly in front of cloud puffs
  const backPanel = new THREE.Mesh(new RoundedBoxGeometry(1.76, 1.24, 0.16, 3, 0.08), rimMat);
  backPanel.position.set(0, 0.12, 0.10);
  const iconFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.58, 1.08),
    new THREE.MeshBasicMaterial({ map: makeBubbleIconTex(kind) }),
  );
  iconFace.position.set(0, 0.12, 0.20);
  cloudGrp.add(backPanel, iconFace);
  root.add(cloudGrp);

  // Trailing thought dots leading down to character's head
  const dot1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), cloudMat);
  dot1.position.set(-0.55, -0.82, 0);
  const dot2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), cloudMat);
  dot2.position.set(-0.82, -1.16, 0);
  root.add(dot1, dot2);

  root.userData.update = (t, progress) => {
    // Spring overshoot pop-in!
    const p = Math.max(0, Math.min(1, progress * 3.8));
    const pop = p < 1 ? 1 - Math.pow(1 - p, 3) * Math.cos(p * Math.PI * 1.4) : 1;
    root.scale.setScalar(Math.max(0.01, pop * 0.64));
    cloudGrp.position.y = Math.sin(t * 3.8) * 0.08;
    dot1.scale.setScalar(Math.min(1, progress * 6.0));
    dot2.scale.setScalar(Math.min(1, progress * 8.0));
  };
  return root;
}

/**
 * Builds an animated flying-clothes system where shirts, pants, and a duffel bag
 * launch out of the front door in real parabolic gravity arcs and scatter on the street!
 */
export function buildFlyingClothesSystem() {
  const grp = new THREE.Group();
  const palette = ['#2563eb', '#e2e8f0', '#dc2626', '#16a34a', '#1e293b', '#f59e0b', '#7c3aed', '#0ea5e9'];
  const items = [];

  for (let i = 0; i < 10; i++) {
    const item = new THREE.Group();
    const isBag = i === 9;
    if (isBag) {
      const bag = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.54, 0.42, 2, 0.08), matte('#283548'));
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.08, 0.14), matte('#0f172a'));
      strap.position.y = 0.28;
      item.add(bag, strap);
    } else {
      // Folded/crumpled shirt with collar/sleeves so it reads as real clothing!
      const col = palette[i % palette.length];
      const body = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.16, 0.58, 2, 0.05), matte(col));
      const slL = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.13, 0.24, 2, 0.04), matte(col));
      slL.position.set(-0.42, 0.01, -0.10);
      slL.rotation.y = 0.35;
      const slR = slL.clone();
      slR.position.x = 0.42;
      slR.rotation.y = -0.35;
      item.add(body, slL, slR);
    }
    item.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    grp.add(item);

    // Deterministic landing scatter & throw stagger
    const angle = -0.85 + (i % 5) * 0.42;
    const dist = 2.6 + (i % 4) * 0.78;
    items.push({
      mesh: item,
      startPos: new THREE.Vector3(0.4, 2.0, -3.5),
      endPos: new THREE.Vector3(Math.sin(angle) * dist * 0.85, isBag ? 0.27 : 0.09, -3.4 + dist),
      delay: (i * 0.095) % 0.65,
      flightDur: 0.42,
      spin: new THREE.Vector3((i % 2 ? 1 : -1) * 5.2, 3.8, (i % 3 - 1) * 4.5),
      endRotY: (i * 1.17) % (Math.PI * 2),
      peakH: 1.5 + (i % 3) * 0.55,
    });
  }

  /**
   * @param {number} u - Shot progress (0..1) or 1.0 for already-scattered clothes
   * @param {boolean} animateThrow - true during throw shot, false when already scattered on ground
   */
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
        // Parabolic gravity arc!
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
 * Computes subtle cinematic handheld camera tremor + impact shake!
 */
export function getCameraShake(t, amount = 0.025) {
  return {
    x: (Math.sin(t * 17.3) * 0.6 + Math.cos(t * 29.1) * 0.4) * amount,
    y: (Math.cos(t * 19.7) * 0.6 + Math.sin(t * 31.4) * 0.4) * amount,
  };
}
