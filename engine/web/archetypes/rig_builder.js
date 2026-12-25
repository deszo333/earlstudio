import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { drawFaceCanvas } from '../core/faces.js';

let cachedToonRamp = null;
function getToonRamp() {
  if (cachedToonRamp) return cachedToonRamp;
  // Crisp 3-step anime cel-shading ramp (deep shadow -> mid -> bright lit)
  const data = new Uint8Array([
    130, 130, 130, 255,
    215, 215, 215, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  cachedToonRamp = tex;
  return tex;
}

const OUTLINE_MAT = new THREE.MeshBasicMaterial({
  color: 0x161217,
  side: THREE.BackSide,
});

function withOutline(mesh, thickness = 0.032) {
  const out = new THREE.Mesh(mesh.geometry, OUTLINE_MAT);
  out.scale.set(1 + thickness, 1 + thickness, 1 + thickness);
  mesh.add(out);
  return mesh;
}

function makeOutfitTexture(archetype, styleName) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  if (archetype === 'baby') {
    ctx.fillStyle = styleName === 'chunky_toy' ? '#79c2ff' : '#65b4f6';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 46);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(0, 44, 512, 16);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(168, 178, 176, 146, 36);
    ctx.fill();
    ctx.fillStyle = '#ffb703';
    ctx.font = 'bold 92px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 256, 254);
  } else {
    ctx.fillStyle = styleName === 'beveled_r6_anime' ? '#2f5887' : styleName === 'chunky_toy' ? '#3d638e' : '#33557a';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#f2f5f8';
    ctx.beginPath();
    ctx.moveTo(156, 0);
    ctx.lineTo(256, 98);
    ctx.lineTo(356, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e3550';
    ctx.fillRect(242, 86, 28, 148);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(256, 126, 9, 0, Math.PI * 2);
    ctx.arc(256, 186, 9, 0, Math.PI * 2);
    ctx.fill();
    // Anime crisp shirt shadow line + pocket accent
    ctx.strokeStyle = 'rgba(20, 26, 40, 0.35)';
    ctx.lineWidth = 10;
    ctx.strokeRect(318, 172, 92, 96);
    if (styleName === 'beveled_r6_anime') {
      ctx.strokeStyle = '#141016';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(156, 0);
      ctx.lineTo(256, 98);
      ctx.lineTo(356, 0);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMaterial(color, opts = {}, isAnime = false) {
  if (isAnime) {
    return new THREE.MeshToonMaterial({
      color,
      gradientMap: getToonRamp(),
    });
  }
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.5,
    metalness: opts.metalness ?? 0.03,
  });
}

function addSculptedHair(headPivot, archetype, styleName, headSize, mat, isAnime) {
  const [hw, hh, hd] = headSize;
  const g = new THREE.Group();
  const addPiece = (mesh, outlineAmt = 0.045) => {
    mesh.castShadow = true;
    if (isAnime) withOutline(mesh, outlineAmt);
    g.add(mesh);
  };

  if (archetype === 'baby') {
    const base = new THREE.Mesh(new RoundedBoxGeometry(hw * 0.72, hh * 0.24, hd * 0.64, 4, 0.1), mat);
    base.position.set(0, hh * 0.46, -hd * 0.08);
    const curl1 = new THREE.Mesh(new THREE.SphereGeometry(hw * 0.18, 14, 12), mat);
    curl1.position.set(-hw * 0.12, hh * 0.56, hd * 0.16);
    const curl2 = new THREE.Mesh(new THREE.SphereGeometry(hw * 0.16, 14, 12), mat);
    curl2.position.set(hw * 0.10, hh * 0.60, hd * 0.06);
    const curl3 = new THREE.Mesh(new THREE.SphereGeometry(hw * 0.12, 12, 10), mat);
    curl3.position.set(0.02, hh * 0.66, hd * 0.14);
    addPiece(base, 0.04);
    addPiece(curl1, 0.07);
    addPiece(curl2, 0.07);
    addPiece(curl3, 0.08);
  } else {
    const seg = styleName === 'chunky_toy' ? 5 : 3;
    const bev = styleName === 'chunky_toy' ? 0.16 : 0.09;
    const crown = new THREE.Mesh(new RoundedBoxGeometry(hw * 1.12, hh * 0.42, hd * 1.12, seg, bev), mat);
    crown.position.set(0, hh * 0.40, -hd * 0.06);
    const back = new THREE.Mesh(new RoundedBoxGeometry(hw * 1.08, hh * 0.58, hd * 0.34, seg, bev), mat);
    back.position.set(0, hh * 0.12, -hd * 0.42);
    const sideL = new THREE.Mesh(new RoundedBoxGeometry(hw * 0.22, hh * 0.46, hd * 0.72, seg, bev * 0.8), mat);
    sideL.position.set(-hw * 0.49, hh * 0.20, -hd * 0.08);
    const sideR = sideL.clone();
    sideR.position.x = hw * 0.49;

    const bang1 = new THREE.Mesh(new RoundedBoxGeometry(hw * 0.54, hh * 0.26, hd * 0.36, seg, bev * 0.9), mat);
    bang1.position.set(-hw * 0.17, hh * 0.37, hd * 0.39);
    bang1.rotation.z = -0.22;
    bang1.rotation.x = 0.2;
    const bang2 = new THREE.Mesh(new RoundedBoxGeometry(hw * 0.40, hh * 0.22, hd * 0.30, seg, bev * 0.8), mat);
    bang2.position.set(hw * 0.25, hh * 0.38, hd * 0.37);
    bang2.rotation.z = 0.26;

    addPiece(crown, 0.032);
    addPiece(back, 0.032);
    addPiece(sideL, 0.04);
    addPiece(sideR, 0.04);
    addPiece(bang1, 0.04);
    addPiece(bang2, 0.04);

    // Anime hair halo highlight strip across front bangs!
    if (isAnime) {
      const shineMat = new THREE.MeshBasicMaterial({ color: 0x6b7794, transparent: true, opacity: 0.72 });
      const shine = new THREE.Mesh(new RoundedBoxGeometry(hw * 0.58, 0.045, 0.04, 2, 0.015), shineMat);
      shine.position.set(-hw * 0.06, hh * 0.49, hd * 0.47);
      shine.rotation.z = -0.06;
      g.add(shine);
    }
  }

  headPivot.add(g);
}

export function buildCharacterArchetype(archetype, styleName, tokens, expr = 'neutral', anim = {}) {
  const isAnime = styleName === 'beveled_r6_anime';
  const baseKey = isAnime ? 'beveled_r6' : styleName;
  const st = tokens.styles[baseKey];
  const prop = st.proportions[archetype];
  const isBaby = archetype === 'baby';
  const softVinyl = styleName === 'chunky_toy';

  const root = new THREE.Group();
  const skinHex = isBaby ? '#f0c7ac' : '#dea77d';
  const hairHex = isAnime ? '#20222e' : '#231b18';
  const legsHex = isBaby ? '#f5efe6' : '#243040';

  const skinMat = makeMaterial(skinHex, { roughness: st.material.skin_roughness, metalness: st.material.skin_metalness }, isAnime);
  const clothSideMat = makeMaterial(
    isBaby ? '#6bb9f7' : isAnime ? '#2f5887' : '#33557a',
    { roughness: st.material.cloth_roughness, metalness: st.material.cloth_metalness },
    isAnime,
  );
  const clothFrontMat = isAnime
    ? new THREE.MeshToonMaterial({ map: makeOutfitTexture(archetype, styleName), gradientMap: getToonRamp() })
    : new THREE.MeshStandardMaterial({
        map: makeOutfitTexture(archetype, styleName),
        roughness: st.material.cloth_roughness,
        metalness: st.material.cloth_metalness,
      });
  const legMat = makeMaterial(legsHex, { roughness: st.material.cloth_roughness, metalness: st.material.cloth_metalness }, isAnime);
  const hairMat = makeMaterial(hairHex, { roughness: st.material.hair_roughness, metalness: 0.04 }, isAnime);

  const [tw, th, td] = prop.torso_size;
  const [aw, ah, ad] = prop.arm_size;
  const [lw, lh, ld] = prop.leg_size;
  const [hw, hh, hd] = prop.head_size;
  const seg = st.bevel_segments;
  const outAmt = isBaby ? 0.045 : 0.036;

  // Legs
  const legGeo = new RoundedBoxGeometry(lw, lh, ld, seg, st.limb_bevel);
  const legGap = lw * 0.54;
  const legL = new THREE.Mesh(legGeo, legMat);
  legL.position.set(-legGap, lh / 2, 0);
  legL.castShadow = true;
  const legR = new THREE.Mesh(legGeo, legMat);
  legR.position.set(legGap, lh / 2, 0);
  legR.castShadow = true;
  if (isAnime) { withOutline(legL, outAmt); withOutline(legR, outAmt); }
  root.add(legL, legR);

  // Shoes
  const shoeMat = makeMaterial(isBaby ? '#ffd166' : '#f1f3f5', { roughness: 0.45 }, isAnime);
  const shoeGeo = new RoundedBoxGeometry(lw * 1.02, lh * 0.24, ld * 1.18, 3, 0.05);
  const shoeL = new THREE.Mesh(shoeGeo, shoeMat);
  shoeL.position.set(-legGap, lh * 0.12, ld * 0.1);
  const shoeR = shoeL.clone();
  shoeR.position.x = legGap;
  if (isAnime) { withOutline(shoeL, 0.05); withOutline(shoeR, 0.05); }
  root.add(shoeL, shoeR);

  // Torso
  const torsoY = lh + th / 2 - 0.02;
  const torsoMesh = new THREE.Mesh(new RoundedBoxGeometry(tw, th, td, seg, st.torso_bevel), clothSideMat);
  torsoMesh.position.y = torsoY;
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  if (isAnime) withOutline(torsoMesh, outAmt);
  root.add(torsoMesh);

  const frontDecal = new THREE.Mesh(
    new THREE.PlaneGeometry(tw * 0.88, th * 0.88),
    clothFrontMat,
  );
  frontDecal.position.set(0, torsoY, td / 2 + 0.005);
  root.add(frontDecal);

  // Arms
  const armGeo = new RoundedBoxGeometry(aw, ah, ad, seg, st.limb_bevel);
  const sleeveGeo = new RoundedBoxGeometry(aw * 1.04, ah * 0.46, ad * 1.04, seg, st.limb_bevel);
  const armX = tw / 2 + aw / 2 + 0.01;
  const armY = lh + th - ah / 2 - 0.02;

  const makeArm = (side) => {
    const grp = new THREE.Group();
    const arm = new THREE.Mesh(armGeo, skinMat);
    arm.castShadow = true;
    const sleeve = new THREE.Mesh(sleeveGeo, clothSideMat);
    sleeve.position.y = ah * 0.28;
    if (isAnime) { withOutline(arm, outAmt); withOutline(sleeve, outAmt); }
    grp.add(arm, sleeve);
    grp.position.set(side * armX, armY, 0);
    grp.rotation.z = side * (isBaby ? 0.16 : 0.06);
    return grp;
  };
  root.add(makeArm(-1), makeArm(1));

  // Head pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, lh + th + hh / 2 - 0.02, 0);

  const headMesh = new THREE.Mesh(new RoundedBoxGeometry(hw, hh, hd, seg + 1, st.head_bevel), skinMat);
  headMesh.castShadow = true;
  if (isAnime) withOutline(headMesh, outAmt);
  headPivot.add(headMesh);

  // Animated 1024px transparent 2D anime face decal!
  const faceMat = new THREE.MeshBasicMaterial({
    transparent: true,
    alphaTest: 0.02,
  });
  const updateFace = (e, a = {}) => {
    const tex = new THREE.CanvasTexture(
      drawFaceCanvas(e, { skinHex, isBaby, softVinyl, browHex: hairHex, transparent: true, anim: a }),
    );
    tex.colorSpace = THREE.SRGBColorSpace;
    if (faceMat.map) faceMat.map.dispose();
    faceMat.map = tex;
    faceMat.needsUpdate = true;
  };
  updateFace(expr, anim);

  const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(hw * 0.88, hh * 0.86), faceMat);
  facePlane.position.set(0, -hh * 0.01, hd / 2 + 0.008);
  headPivot.add(facePlane);

  // Ears
  const earGeo = new THREE.SphereGeometry(hw * 0.11, 10, 10);
  const earL = new THREE.Mesh(earGeo, skinMat);
  earL.position.set(-hw * 0.5, -hh * 0.04, 0);
  const earR = earL.clone();
  earR.position.x = hw * 0.5;
  if (isAnime) { withOutline(earL, 0.12); withOutline(earR, 0.12); }
  headPivot.add(earL, earR);

  addSculptedHair(headPivot, archetype, styleName, prop.head_size, hairMat, isAnime);

  root.add(headPivot);
  root.scale.setScalar(prop.scale);
  root.userData.setFaceState = updateFace;
  return root;
}
