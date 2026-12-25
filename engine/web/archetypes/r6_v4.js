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

function makeDenimTex(isFront, isBaby) {
  return makeMatteTex((ctx, w, h) => {
    ctx.fillStyle = isBaby ? '#4a7ba6' : '#262b33';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let i = 0; i < 24; i++) ctx.fillRect(0, i * 22, w, 6);

    if (isFront) {
      ctx.fillStyle = isBaby ? '#3a6285' : '#181b20';
      ctx.fillRect(0, 0, w, 52);
      ctx.strokeStyle = isBaby ? '#d8b46c' : '#8a94a0';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(18, 12, w - 36, h - 24);
      ctx.setLineDash([]);
      // Hip pockets
      ctx.beginPath();
      ctx.moveTo(22, 132);
      ctx.quadraticCurveTo(96, 128, 146, 56);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w - 22, 132);
      ctx.quadraticCurveTo(w - 96, 128, w - 146, 56);
      ctx.stroke();
    }
    // Crisp matte sneakers
    ctx.fillStyle = isBaby ? '#f5cb5c' : '#15171c';
    ctx.fillRect(0, h - 76, w, 76);
    ctx.fillStyle = '#eceff3';
    ctx.fillRect(0, h - 22, w, 22);
  });
}

function makeShirtTex(archetype, face = 'front') {
  return makeMatteTex((ctx, w, h) => {
    if (archetype === 'baby') {
      ctx.fillStyle = '#6ab7f2';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let y = 0; y < h; y += 78) ctx.fillRect(0, y, w, 26);
      if (face === 'front') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(w / 2, 0, 114, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#47769e';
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

    // Crisp varsity / green jacket over clean white tee (inspired directly by @PetersGang ref 1!)
    ctx.fillStyle = '#1f7a38';
    ctx.fillRect(0, 0, w, h);
    if (face === 'front') {
      // Inner white tee
      ctx.fillStyle = '#f0f2f5';
      ctx.fillRect(w * 0.30, 0, w * 0.40, h);
      ctx.strokeStyle = '#cfd5dc';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(w / 2, 0, 74, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.stroke();
      // Jacket button trim & snaps
      ctx.fillStyle = '#114d22';
      ctx.fillRect(w * 0.28, 0, 20, h);
      ctx.fillRect(w * 0.68, 0, 20, h);
      ctx.fillStyle = '#f0f2f5';
      [110, 200, 290, 380].forEach((by) => {
        ctx.fillRect(w * 0.21, by, 18, 18);
        ctx.fillRect(w * 0.75, by, 18, 18);
      });
      // Collar stripe
      ctx.fillStyle = '#f0f2f5';
      ctx.fillRect(0, 0, w * 0.29, 26);
      ctx.fillRect(w * 0.71, 0, w * 0.29, 26);
    }
  });
}

function makeSleeveTex(archetype) {
  return makeMatteTex((ctx, w, h) => {
    if (archetype === 'baby') {
      ctx.fillStyle = '#6ab7f2';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let y = 0; y < h; y += 78) ctx.fillRect(0, y, w, 26);
      return;
    }
    // Crisp varsity cream sleeve + green cuff stripe!
    ctx.fillStyle = '#e8ebef';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1f7a38';
    ctx.fillRect(0, 0, w, 130);
    ctx.fillRect(0, h - 42, w, 42);
    ctx.fillStyle = '#f0f2f5';
    ctx.fillRect(0, h - 22, w, 10);
  });
}

function addMatteHairAndCap(headPivot, archetype, radius, height, hairMat) {
  const g = new THREE.Group();
  if (archetype === 'baby') {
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
  } else {
    // Sleek matte hair cap + clean backwards-styled or brimmed street cap!
    const hair = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.03, radius * 1.01, height * 0.34, 28, 1, false, Math.PI * 0.45, Math.PI * 1.1),
      hairMat,
    );
    hair.position.set(0, height * 0.24, 0);
    const capMat = matteMat({ color: '#1b1d24', roughness: 0.94 });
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

export function buildR6V4(archetype, expr = 'neutral', anim = {}) {
  const isBaby = archetype === 'baby';
  const root = new THREE.Group();

  const skinHex = isBaby ? '#efc7aa' : '#dda981';
  const skinMat = matteMat({ color: skinHex, roughness: 0.90 });
  const hairMat = matteMat({ color: '#1a1b22', roughness: 0.94 });

  const scale = isBaby ? 0.60 : 1.0;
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

  // Legs
  const denimFront = matteMat({ map: makeDenimTex(true, isBaby) });
  const denimSide = matteMat({ map: makeDenimTex(false, isBaby) });
  const legGeo = new RoundedBoxGeometry(lw, lh, ld, 2, 0.014);
  const legMats = [denimSide, denimSide, denimSide, matteMat({ color: '#15171c' }), denimFront, denimSide];

  const legL = new THREE.Mesh(legGeo, legMats);
  legL.position.set(-lw * 0.51, lh / 2, 0);
  legL.castShadow = true;
  const legR = new THREE.Mesh(legGeo, legMats);
  legR.position.set(lw * 0.51, lh / 2, 0);
  legR.castShadow = true;
  root.add(legL, legR);

  // Torso
  const torsoFront = matteMat({ map: makeShirtTex(archetype, 'front') });
  const torsoOther = matteMat({ map: makeShirtTex(archetype, 'side') });
  const torso = new THREE.Mesh(new RoundedBoxGeometry(tw, th, td, 2, 0.016), [
    torsoOther, torsoOther, torsoOther, torsoOther, torsoFront, torsoOther,
  ]);
  torso.position.y = lh + th / 2;
  torso.castShadow = true;
  torso.receiveShadow = true;
  root.add(torso);

  // Arms
  const sleeveMat = matteMat({ map: makeSleeveTex(archetype) });
  const armX = tw / 2 + aw / 2 + 0.004;
  const armY = lh + th - ah / 2;
  const makeArm = (side) => {
    const grp = new THREE.Group();
    const skinPart = new THREE.Mesh(new RoundedBoxGeometry(aw, ah, ad, 2, 0.014), skinMat);
    skinPart.castShadow = true;
    grp.add(skinPart);
    const slH = isBaby ? ah * 0.46 : ah * 0.68;
    const sleeve = new THREE.Mesh(new RoundedBoxGeometry(aw + 0.012, slH, ad + 0.012, 2, 0.014), sleeveMat);
    sleeve.position.y = ah / 2 - slH / 2 + 0.004;
    sleeve.castShadow = true;
    grp.add(sleeve);
    grp.position.set(side * armX, armY, 0);
    grp.rotation.z = side * (isBaby ? 0.12 : 0.03);
    return grp;
  };
  root.add(makeArm(-1), makeArm(1));

  // Classic matte Roblox curved head + BOLD animated 2D face arc!
  const headPivot = new THREE.Group();
  headPivot.position.set(0, lh + th + headH / 2 - 0.03, 0);

  const headMesh = new THREE.Mesh(createRobloxHeadGeometry(headR, headH, 36), skinMat);
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  const faceMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.02 });
  const updateFace = (e, a = {}) => {
    const tex = new THREE.CanvasTexture(drawFaceV4(e, { skinHex, transparent: true, anim: a }));
    tex.colorSpace = THREE.SRGBColorSpace;
    if (faceMat.map) faceMat.map.dispose();
    faceMat.map = tex;
    faceMat.needsUpdate = true;
  };
  updateFace(expr, anim);

  const faceArc = new THREE.Mesh(createBoldFaceArc(headR + 0.007, headH * 0.78, 1.88), faceMat);
  faceArc.position.y = -0.02;
  headPivot.add(faceArc);

  addMatteHairAndCap(headPivot, archetype, headR, headH, hairMat);

  root.add(headPivot);
  root.scale.setScalar(scale);
  root.userData.setFaceState = updateFace;
  return root;
}
