import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { drawFaceV4 } from '../core/faces_v4.js';

/**
 * Classic matte Roblox R6 head (LatheGeometry cylinder with soft rounded rims).
 * ZERO glossy plastic shine: roughness 0.90-0.96, metalness 0.0!
 */
function createRobloxHeadGeometry(radius = 0.44, height = 0.78, radialSegs = 36) {
  const half = height / 2;
  const r = radius;
  const pts = [
    new THREE.Vector2(0.0, -half),
    new THREE.Vector2(r * 0.65, -half),
    new THREE.Vector2(r * 0.88, -half + 0.04),
    new THREE.Vector2(r * 0.97, -half + 0.10),
    new THREE.Vector2(r, -half + 0.17),
    new THREE.Vector2(r, half - 0.17),
    new THREE.Vector2(r * 0.97, half - 0.10),
    new THREE.Vector2(r * 0.88, half - 0.04),
    new THREE.Vector2(r * 0.65, half),
    new THREE.Vector2(0.0, half),
  ];
  return new THREE.LatheGeometry(pts, radialSegs);
}

/**
 * WIDER curved face arc (1.88 rad, 0.78 height) so BIG bold expressions hug the head naturally!
 */
function createBoldFaceArc(radius = 0.447, height = 0.62, arc = 1.88) {
  return new THREE.CylinderGeometry(radius, radius, height, 32, 1, true, -arc / 2, arc);
}

function makeMatteTex(drawFn, w = 512, h = 512) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function matteMat(opts) {
  return new THREE.MeshStandardMaterial({
    roughness: 0.92,
    metalness: 0.0,
    ...opts,
  });
}

function makePantsTex(isFront, style) {
  const pantsHex = style.pantsHex || '#262b33';
  const shoeHex = style.shoeHex || '#15171c';
  const stitchHex = style.stitchHex || '#8a94a0';
  const isSkirt = style.outfit === 'dress_glam' || style.outfit === 'school_girl';

  return makeMatteTex((ctx, w, h) => {
    if (isSkirt) {
      // Skirt upper half + skin legs + shoes
      ctx.fillStyle = style.skinHex || '#e6b898';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = pantsHex;
      ctx.fillRect(0, 0, w, h * 0.44);
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      for (let x = 32; x < w; x += 64) ctx.fillRect(x, 0, 12, h * 0.44);
      // White socks for school girl
      if (style.outfit === 'school_girl') {
        ctx.fillStyle = '#f2f4f7';
        ctx.fillRect(0, h - 145, w, 75);
      }
      ctx.fillStyle = shoeHex;
      ctx.fillRect(0, h - 72, w, 72);
      ctx.fillStyle = '#eceff3';
      ctx.fillRect(0, h - 18, w, 18);
      return;
    }

    ctx.fillStyle = pantsHex;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 24; i++) ctx.fillRect(0, i * 22, w, 6);

    if (isFront) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, w, 48);
      ctx.strokeStyle = stitchHex;
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(18, 12, w - 36, h - 24);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(22, 132);
      ctx.quadraticCurveTo(96, 128, 146, 56);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w - 22, 132);
      ctx.quadraticCurveTo(w - 96, 128, w - 146, 56);
      ctx.stroke();
    }
    ctx.fillStyle = shoeHex;
    ctx.fillRect(0, h - 76, w, 76);
    ctx.fillStyle = '#eceff3';
    ctx.fillRect(0, h - 22, w, 22);
  });
}

function makeShirtTex(style, face = 'front') {
  const outfit = style.outfit || 'varsity';
  const primary = style.shirtHex || '#1f7a38';
  const secondary = style.accentHex || '#f0f2f5';
  const skin = style.skinHex || '#dda981';

  return makeMatteTex((ctx, w, h) => {
    if (outfit === 'baby_overalls') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let y = 0; y < h; y += 78) ctx.fillRect(0, y, w, 26);
      if (face === 'front') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(w / 2, 0, 114, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = secondary;
        ctx.fillRect(92, 0, 56, h);
        ctx.fillRect(w - 148, 0, 56, h);
        ctx.fillRect(68, h * 0.48, w - 136, h * 0.52);
        ctx.fillStyle = '#f5cb5c';
        ctx.beginPath();
        ctx.arc(120, h * 0.54, 18, 0, Math.PI * 2);
        ctx.arc(w - 120, h * 0.54, 18, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (outfit === 'office_polo') {
      // Crisp collared work polo + ID lanyard badge (BPO/office worker)
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      if (face === 'front') {
        // Collar V
        ctx.fillStyle = secondary;
        ctx.beginPath();
        ctx.moveTo(w * 0.28, 0);
        ctx.lineTo(w * 0.5, 110);
        ctx.lineTo(w * 0.72, 0);
        ctx.closePath();
        ctx.fill();
        // Placket & buttons
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(w * 0.47, 80, w * 0.06, 130);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(w * 0.5, 125, 10, 0, Math.PI * 2);
        ctx.arc(w * 0.5, 175, 10, 0, Math.PI * 2);
        ctx.fill();
        // Blue/Gold ID Lanyard + Company Badge
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(w * 0.34, 0);
        ctx.lineTo(w * 0.5, 290);
        ctx.lineTo(w * 0.66, 0);
        ctx.stroke();
        // ID Card
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(w * 0.39, 285, w * 0.22, 132);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(w * 0.39, 285, w * 0.22, 30);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(w * 0.43, 330, w * 0.14, 46);
        ctx.fillStyle = '#334155';
        ctx.fillRect(w * 0.42, 388, w * 0.16, 14);
      }
      return;
    }

    if (outfit === 'sando_tatay') {
      // Classic Filipino home sando / open flannel look (Tatay)
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      if (face === 'front') {
        // Subtle vertical rib texture + scooped neck showing skin
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        for (let x = 0; x < w; x += 28) ctx.fillRect(x, 0, 8, h);
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.arc(w / 2, 0, 128, 0, Math.PI);
        ctx.fill();
        // Dark open overshirt lapels if accentHex set
        if (style.overshirtHex) {
          ctx.fillStyle = style.overshirtHex;
          ctx.fillRect(0, 0, w * 0.28, h);
          ctx.fillRect(w * 0.72, 0, w * 0.28, h);
          ctx.fillStyle = 'rgba(0,0,0,0.18)';
          ctx.fillRect(w * 0.26, 0, 16, h);
          ctx.fillRect(w * 0.72, 0, 16, h);
        }
        // Gold chain
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(w / 2, 12, 108, 0.18 * Math.PI, 0.82 * Math.PI);
        ctx.stroke();
      } else if (style.overshirtHex) {
        ctx.fillStyle = style.overshirtHex;
        ctx.fillRect(0, 0, w, h);
      }
      return;
    }

    if (outfit === 'dress_glam') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      if (face === 'front') {
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.arc(w / 2, 0, 124, 0, Math.PI);
        ctx.fill();
        // Pearl/gold necklace
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(w / 2, 10, 114, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        // Belt waist
        ctx.fillStyle = secondary;
        ctx.fillRect(0, h - 76, w, 40);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(w * 0.44, h - 82, w * 0.12, 52);
      }
      return;
    }

    if (outfit === 'school_girl' || outfit === 'school_boy') {
      ctx.fillStyle = '#f4f6f9';
      ctx.fillRect(0, 0, w, h);
      if (face === 'front') {
        // Sailor/school collar & ribbon/tie
        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.moveTo(w * 0.18, 0);
        ctx.lineTo(w * 0.5, 165);
        ctx.lineTo(w * 0.82, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = secondary;
        ctx.fillRect(w * 0.44, 118, w * 0.12, 145);
        // Pocket
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        ctx.fillRect(w * 0.65, 220, 88, 92);
      }
      return;
    }

    if (outfit === 'clerk_vest') {
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      if (face === 'front') {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(w * 0.3, 0);
        ctx.lineTo(w * 0.5, 200);
        ctx.lineTo(w * 0.7, 0);
        ctx.closePath();
        ctx.fill();
        // Tie
        ctx.fillStyle = secondary;
        ctx.fillRect(w * 0.46, 30, w * 0.08, 170);
        // Gold name tag
        ctx.fillStyle = '#facc15';
        ctx.fillRect(w * 0.62, 190, 110, 44);
      }
      return;
    }

    if (outfit === 'hoodie') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      if (face === 'front') {
        // Hoodie drawstrings + front kangaroo pocket
        ctx.fillStyle = secondary;
        ctx.fillRect(w * 0.38, 0, 14, 175);
        ctx.fillRect(w * 0.59, 0, 14, 175);
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fillRect(w * 0.18, h * 0.60, w * 0.64, h * 0.34);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 8;
        ctx.strokeRect(w * 0.18, h * 0.60, w * 0.64, h * 0.34);
      }
      return;
    }

    // Default: Crisp varsity jacket over clean white tee (locked r6_v4 default!)
    ctx.fillStyle = primary;
    ctx.fillRect(0, 0, w, h);
    if (face === 'front') {
      ctx.fillStyle = secondary;
      ctx.fillRect(w * 0.30, 0, w * 0.40, h);
      ctx.strokeStyle = '#cfd5dc';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(w / 2, 0, 74, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      ctx.fillRect(w * 0.28, 0, 20, h);
      ctx.fillRect(w * 0.68, 0, 20, h);
      ctx.fillStyle = secondary;
      [110, 200, 290, 380].forEach((by) => {
        ctx.fillRect(w * 0.21, by, 18, 18);
        ctx.fillRect(w * 0.75, by, 18, 18);
      });
      ctx.fillStyle = secondary;
      ctx.fillRect(0, 0, w * 0.29, 26);
      ctx.fillRect(w * 0.71, 0, w * 0.29, 26);
    }
  });
}

function makeSleeveTex(style) {
  const outfit = style.outfit || 'varsity';
  const primary = style.shirtHex || '#1f7a38';
  const secondary = style.accentHex || '#e8ebef';
  return makeMatteTex((ctx, w, h) => {
    if (outfit === 'baby_overalls') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let y = 0; y < h; y += 78) ctx.fillRect(0, y, w, 26);
      return;
    }
    if (outfit === 'office_polo' || outfit === 'hoodie' || outfit === 'school_girl' || outfit === 'school_boy') {
      ctx.fillStyle = outfit.startsWith('school_') ? '#f4f6f9' : primary;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = secondary;
      ctx.fillRect(0, h - 36, w, 36);
      return;
    }
    if (outfit === 'sando_tatay') {
      ctx.fillStyle = style.overshirtHex || primary;
      ctx.fillRect(0, 0, w, h);
      return;
    }
    if (outfit === 'dress_glam') {
      ctx.fillStyle = primary;
      ctx.fillRect(0, 0, w, h);
      return;
    }
    if (outfit === 'clerk_vest') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      return;
    }
    // Varsity default
    ctx.fillStyle = secondary;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = primary;
    ctx.fillRect(0, 0, w, 130);
    ctx.fillRect(0, h - 42, w, 42);
    ctx.fillStyle = '#f0f2f5';
    ctx.fillRect(0, h - 22, w, 10);
  });
}

function addHairStyle(headPivot, hairStyle, radius, height, hairMat, capHex = '#1b1d24') {
  const g = new THREE.Group();

  if (hairStyle === 'baby_curls') {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.94, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.36),
      hairMat,
    );
    cap.position.set(0, height * 0.22, -0.04);
    cap.scale.set(1.0, 0.65, 1.0);
    const curl1 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), hairMat);
    curl1.position.set(-0.1, height * 0.50, 0.14);
    const curl2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), hairMat);
    curl2.position.set(0.1, height * 0.52, 0.08);
    g.add(cap, curl1, curl2);
  } else if (hairStyle === 'parted') {
    // Clean youthful side-parted hair (Anak)
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.06, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.50),
      hairMat,
    );
    crown.position.set(0, height * 0.22, -0.03);
    crown.scale.set(1.02, 0.78, 1.05);
    const backHair = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.04, radius * 1.02, height * 0.44, 24, 1, false, Math.PI * 0.55, Math.PI * 0.90),
      hairMat,
    );
    backHair.position.set(0, height * 0.14, 0);
    const swoosh = new THREE.Mesh(new RoundedBoxGeometry(radius * 1.55, 0.18, 0.24, 2, 0.06), hairMat);
    swoosh.position.set(-0.08, height * 0.42, radius * 0.62);
    swoosh.rotation.z = -0.14;
    g.add(crown, backHair, swoosh);
  } else if (hairStyle === 'messy_dad') {
    // Swept-back older dad hair + sideburns + optional stubble feel (Tatay)
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.05, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.46),
      hairMat,
    );
    crown.position.set(0, height * 0.25, -0.05);
    crown.scale.set(1.04, 0.72, 1.06);
    const back = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.04, radius * 1.01, height * 0.52, 24, 1, false, Math.PI * 0.48, Math.PI * 1.04),
      hairMat,
    );
    back.position.set(0, height * 0.12, 0);
    // Sideburns
    [-1, 1].forEach((s) => {
      const sb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.14), hairMat);
      sb.position.set(s * radius * 0.99, 0.02, 0.05);
      g.add(sb);
    });
    // Slight slicked tufts
    const tuft = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.15, 0.34, 2, 0.05), hairMat);
    tuft.position.set(0.06, height * 0.48, 0.14);
    tuft.rotation.x = -0.2;
    g.add(crown, back, tuft);
  } else if (hairStyle === 'long_hair') {
    // Flowing long matte hair framing sides & back (Babae / Older Sister)
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.08, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
      hairMat,
    );
    crown.position.set(0, height * 0.20, -0.02);
    crown.scale.set(1.04, 0.80, 1.06);
    const backDrape = new THREE.Mesh(new RoundedBoxGeometry(radius * 2.15, height * 1.35, 0.34, 2, 0.08), hairMat);
    backDrape.position.set(0, -height * 0.12, -radius * 0.78);
    [-1, 1].forEach((s) => {
      const lock = new THREE.Mesh(new RoundedBoxGeometry(0.20, height * 1.05, 0.30, 2, 0.06), hairMat);
      lock.position.set(s * (radius * 0.98), -height * 0.02, -0.02);
      g.add(lock);
    });
    const bangs = new THREE.Mesh(new RoundedBoxGeometry(radius * 1.5, 0.16, 0.20, 2, 0.05), hairMat);
    bangs.position.set(0.12, height * 0.40, radius * 0.68);
    bangs.rotation.z = 0.15;
    g.add(crown, backDrape, bangs);
  } else if (hairStyle === 'pigtails') {
    // Cute schoolgirl bob + twin pigtails (Younger Sister)
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.06, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat,
    );
    crown.position.set(0, height * 0.22, -0.02);
    crown.scale.set(1.03, 0.78, 1.04);
    const back = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.05, radius * 1.03, height * 0.55, 22, 1, false, Math.PI * 0.52, Math.PI * 0.96),
      hairMat,
    );
    back.position.set(0, height * 0.06, 0);
    const tieMat = matteMat({ color: '#e11d48' });
    [-1, 1].forEach((s) => {
      const tie = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), tieMat);
      tie.position.set(s * (radius * 1.08), height * 0.18, -0.10);
      const puff = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.46, 0.24, 2, 0.09), hairMat);
      puff.position.set(s * (radius * 1.24), height * 0.02, -0.14);
      puff.rotation.z = -s * 0.24;
      g.add(tie, puff);
    });
    g.add(crown, back);
  } else if (hairStyle === 'clerk_neat') {
    // Neat parted clerk hair + glasses!
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.04, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.44),
      hairMat,
    );
    crown.position.set(0, height * 0.25, -0.02);
    crown.scale.set(1.02, 0.70, 1.04);
    // Matte rectangular glasses
    const frameMat = matteMat({ color: '#1e293b', roughness: 0.65 });
    [-0.17, 0.17].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 18), frameMat);
      rim.position.set(gx, 0.05, radius + 0.025);
      g.add(rim);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.025), frameMat);
    bridge.position.set(0, 0.06, radius + 0.03);
    g.add(crown, bridge);
  } else {
    // Default locked cap + matte hair
    const hair = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.03, radius * 1.01, height * 0.34, 28, 1, false, Math.PI * 0.45, Math.PI * 1.1),
      hairMat,
    );
    hair.position.set(0, height * 0.24, 0);
    const capMat = matteMat({ color: capHex, roughness: 0.94 });
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.07, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.45),
      capMat,
    );
    crown.position.set(0, height * 0.26, -0.02);
    crown.scale.set(1.0, 0.78, 1.04);
    const brim = new THREE.Mesh(new RoundedBoxGeometry(radius * 1.5, 0.07, radius * 1.15, 2, 0.02), capMat);
    brim.position.set(0, height * 0.30, radius * 0.68);
    brim.rotation.x = 0.08;
    g.add(hair, crown, brim);
  }

  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  headPivot.add(g);
}

/**
 * Locked Earl Studio v4 Rig — now with FULL articulated joints (hip, shoulder, waist, neck, hand sockets)
 * and customizable outfits/hair/skin so every cast member is distinct and alive!
 *
 * Backwards-compatible: buildR6V4('human', 'neutral') keeps the exact locked default appearance.
 */
export function buildR6V4(archetype, expr = 'neutral', anim = {}, styleOpts = {}) {
  const isBaby = archetype === 'baby';
  const root = new THREE.Group();

  const style = {
    skinHex: styleOpts.skinHex || (isBaby ? '#efc7aa' : '#dda981'),
    hairHex: styleOpts.hairHex || '#1a1b22',
    hairStyle: styleOpts.hairStyle || (isBaby ? 'baby_curls' : 'cap'),
    capHex: styleOpts.capHex || '#1b1d24',
    outfit: styleOpts.outfit || (isBaby ? 'baby_overalls' : 'varsity'),
    shirtHex: styleOpts.shirtHex || (isBaby ? '#6ab7f2' : '#1f7a38'),
    accentHex: styleOpts.accentHex || (isBaby ? '#47769e' : '#f0f2f5'),
    overshirtHex: styleOpts.overshirtHex || null,
    pantsHex: styleOpts.pantsHex || (isBaby ? '#4a7ba6' : '#262b33'),
    shoeHex: styleOpts.shoeHex || (isBaby ? '#f5cb5c' : '#15171c'),
    stitchHex: styleOpts.stitchHex || (isBaby ? '#d8b46c' : '#8a94a0'),
  };

  const skinMat = matteMat({ color: style.skinHex, roughness: 0.90 });
  const hairMat = matteMat({ color: style.hairHex, roughness: 0.94 });

  const scale = styleOpts.scale ?? (isBaby ? 0.60 : 1.0);
  const tw = 1.02;
  const th = isBaby ? 0.84 : 1.02;
  const td = 0.52;
  const aw = isBaby ? 0.42 : 0.49;
  const ah = isBaby ? 0.78 : 1.02;
  const ad = isBaby ? 0.42 : 0.50;
  const lw = isBaby ? 0.44 : 0.49;
  const lh = isBaby ? 0.70 : 1.02;
  const ld = 0.50;
  const headR = isBaby ? 0.49 : 0.44;
  const headH = isBaby ? 0.80 : 0.76;

  // Body container (allows crouch, jump, bounce, lean!)
  const body = new THREE.Group();
  root.add(body);

  // Legs with HIP PIVOTS at y = lh!
  const denimFront = matteMat({ map: makePantsTex(true, style) });
  const denimSide = matteMat({ map: makePantsTex(false, style) });
  const legGeo = new RoundedBoxGeometry(lw, lh, ld, 2, 0.014);
  const legMats = [denimSide, denimSide, denimSide, matteMat({ color: style.shoeHex }), denimFront, denimSide];

  const makeLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * lw * 0.51, lh, 0);
    const mesh = new THREE.Mesh(legGeo, legMats);
    mesh.position.y = -lh / 2;
    mesh.castShadow = true;
    hip.add(mesh);
    return hip;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  body.add(legL, legR);

  // UpperBody pivot at WAIST (y = lh) so torso + arms + head lean forward/twist together!
  const upperBody = new THREE.Group();
  upperBody.position.set(0, lh, 0);
  body.add(upperBody);

  // Torso
  const torsoFront = matteMat({ map: makeShirtTex(style, 'front') });
  const torsoOther = matteMat({ map: makeShirtTex(style, 'side') });
  const torso = new THREE.Mesh(new RoundedBoxGeometry(tw, th, td, 2, 0.016), [
    torsoOther, torsoOther, torsoOther, torsoOther, torsoFront, torsoOther,
  ]);
  torso.position.y = th / 2;
  torso.castShadow = true;
  torso.receiveShadow = true;
  upperBody.add(torso);

  // Arms with SHOULDER PIVOTS at y = th - 0.10, plus HAND PROP SOCKETS at wrist!
  const sleeveMat = matteMat({ map: makeSleeveTex(style) });
  const armX = tw / 2 + aw / 2 + 0.006;
  const shoulderY = th - 0.14;
  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * armX, shoulderY, 0);
    const armOffsetY = -(ah / 2 - 0.14);
    const skinPart = new THREE.Mesh(new RoundedBoxGeometry(aw, ah, ad, 2, 0.014), skinMat);
    skinPart.position.y = armOffsetY;
    skinPart.castShadow = true;
    shoulder.add(skinPart);

    // Sleeve coverage depends on outfit (sando = short/none, office_polo = half, varsity/hoodie = long)
    const slFrac = style.outfit === 'sando_tatay' && !style.overshirtHex
      ? 0.0
      : style.outfit === 'dress_glam'
        ? 0.24
        : (style.outfit === 'office_polo' || style.outfit.startsWith('school_') || isBaby)
          ? 0.44
          : 0.68;
    if (slFrac > 0.01) {
      const slH = ah * slFrac;
      const sleeve = new THREE.Mesh(new RoundedBoxGeometry(aw + 0.012, slH, ad + 0.012, 2, 0.014), sleeveMat);
      sleeve.position.y = armOffsetY + ah / 2 - slH / 2 + 0.004;
      sleeve.castShadow = true;
      shoulder.add(sleeve);
    }

    // Hand prop socket at bottom of arm
    const hand = new THREE.Group();
    hand.position.set(0, armOffsetY - ah / 2 + 0.06, 0.14);
    shoulder.add(hand);

    shoulder.rotation.z = side * (isBaby ? 0.12 : 0.04);
    return { shoulder, hand };
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  upperBody.add(leftArm.shoulder, rightArm.shoulder);

  // Head pivot at NECK (y = th)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, th + headH / 2 - 0.03, 0);

  const headMesh = new THREE.Mesh(createRobloxHeadGeometry(headR, headH, 36), skinMat);
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  const faceMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.02 });
  const updateFace = (e, a = {}) => {
    const tex = new THREE.CanvasTexture(drawFaceV4(e, { skinHex: style.skinHex, transparent: true, anim: a }));
    tex.colorSpace = THREE.SRGBColorSpace;
    if (faceMat.map) faceMat.map.dispose();
    faceMat.map = tex;
    faceMat.needsUpdate = true;
  };
  updateFace(expr, anim);

  const faceArc = new THREE.Mesh(createBoldFaceArc(headR + 0.007, headH * 0.78, 1.88), faceMat);
  faceArc.position.y = -0.02;
  headPivot.add(faceArc);

  addHairStyle(headPivot, style.hairStyle, headR, headH, hairMat, style.capHex);

  upperBody.add(headPivot);
  root.scale.setScalar(scale);

  root.userData.setFaceState = updateFace;
  root.userData.rig = {
    body,
    upperBody,
    torso,
    head: headPivot,
    armL: leftArm.shoulder,
    armR: rightArm.shoulder,
    handL: leftArm.hand,
    handR: rightArm.hand,
    legL,
    legR,
    isBaby,
    baseLh: lh,
  };
  return root;
}
