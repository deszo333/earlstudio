import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { drawFaceCanvas } from '../core/faces.js';

function makeOutfitTexture(archetype, styleName) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  if (archetype === 'baby') {
    // Soft sky-blue Filipino toddler onesie with cute cloud pocket & collar trim
    ctx.fillStyle = styleName === 'chunky_toy' ? '#79c2ff' : '#65b4f6';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 46);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(0, 44, 512, 16);
    // Cute rounded pocket / star patch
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
    // Adult "human" casual smart polo tee (works for father, kuya, drama POV)
    ctx.fillStyle = styleName === 'chunky_toy' ? '#3d638e' : '#33557a';
    ctx.fillRect(0, 0, 512, 512);
    // Crisp white collar + subtle button placket
    ctx.fillStyle = '#f2f5f8';
    ctx.beginPath();
    ctx.moveTo(156, 0);
    ctx.lineTo(256, 98);
    ctx.lineTo(356, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#243c57';
    ctx.fillRect(242, 86, 28, 148);
    ctx.fillStyle = '#e5edf4';
    ctx.beginPath();
    ctx.arc(256, 126, 9, 0, Math.PI * 2);
    ctx.arc(256, 186, 9, 0, Math.PI * 2);
    ctx.fill();
    // Subtle chest pocket line
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 8;
    ctx.strokeRect(318, 172, 92, 96);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addSculptedHair(headPivot, archetype, styleName, headSize, mat) {
  const [hw, hh, hd] = headSize;
  const g = new THREE.Group();

  if (archetype === 'baby') {
    // Cute soft baby curls / sprout tuft on top
    const puffMat = mat;
    const base = new THREE.Mesh(new RoundedBoxGeometry(hw * 0.72, hh * 0.24, hd * 0.64, 4, 0.1), puffMat);
    base.position.set(0, hh * 0.46, -hd * 0.08);
    const curl1 = new THREE.Mesh(new THREE.SphereGeometry(hw * 0.18, 14, 12), puffMat);
    curl1.position.set(-hw * 0.12, hh * 0.56, hd * 0.16);
    const curl2 = new THREE.Mesh(new THREE.SphereGeometry(hw * 0.16, 14, 12), puffMat);
    curl2.position.set(hw * 0.10, hh * 0.60, hd * 0.06);
    const curl3 = new THREE.Mesh(new THREE.SphereGeometry(hw * 0.12, 12, 10), puffMat);
    curl3.position.set(0.02, hh * 0.66, hd * 0.14);
    g.add(base, curl1, curl2, curl3);
  } else {
    // Sculpted layered adult hair (no flat ugly slab!)
    const seg = styleName === 'chunky_toy' ? 5 : 3;
    const bev = styleName === 'chunky_toy' ? 0.16 : 0.09;
    const crown = new THREE.Mesh(new RoundedBoxGeometry(hw * 1.12, hh * 0.42, hd * 1.12, seg, bev), mat);
    crown.position.set(0, hh * 0.40, -hd * 0.06);
    const back = new THREE.Mesh(new RoundedBoxGeometry(hw * 1.08, hh * 0.58, hd * 0.34, seg, bev), mat);
    back.position.set(0, hh * 0.12, -hd * 0.42);
    const sideL = new THREE.Mesh(new RoundedBoxGeometry(hw * 0.2, hh * 0.42, hd * 0.72, seg, bev * 0.8), mat);
    sideL.position.set(-hw * 0.48, hh * 0.22, -hd * 0.1);
    const sideR = sideL.clone();
    sideR.position.x = hw * 0.48;
    // Swept front bangs tuft
    const bang1 = new THREE.Mesh(new RoundedBoxGeometry(hw * 0.52, hh * 0.24, hd * 0.34, seg, bev * 0.9), mat);
    bang1.position.set(-hw * 0.16, hh * 0.36, hd * 0.38);
    bang1.rotation.z = -0.18;
    bang1.rotation.x = 0.22;
    const bang2 = new THREE.Mesh(new RoundedBoxGeometry(hw * 0.38, hh * 0.2, hd * 0.28, seg, bev * 0.8), mat);
    bang2.position.set(hw * 0.24, hh * 0.38, hd * 0.36);
    bang2.rotation.z = 0.22;
    g.add(crown, back, sideL, sideR, bang1, bang2);
  }

  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  headPivot.add(g);
}

export function buildCharacterArchetype(archetype, styleName, tokens, expr = 'neutral') {
  const st = tokens.styles[styleName];
  const prop = st.proportions[archetype];
  const isBaby = archetype === 'baby';
  const softVinyl = styleName === 'chunky_toy';

  const root = new THREE.Group();
  const skinHex = isBaby ? '#ebbda0' : '#d59c72';
  const hairHex = '#231b18';
  const legsHex = isBaby ? '#f5efe6' : '#263241';

  const skinMat = new THREE.MeshStandardMaterial({
    color: skinHex,
    roughness: st.material.skin_roughness,
    metalness: st.material.skin_metalness,
  });
  const clothSideMat = new THREE.MeshStandardMaterial({
    color: isBaby ? '#6bb9f7' : '#33557a',
    roughness: st.material.cloth_roughness,
    metalness: st.material.cloth_metalness,
  });
  const clothFrontMat = new THREE.MeshStandardMaterial({
    map: makeOutfitTexture(archetype, styleName),
    roughness: st.material.cloth_roughness,
    metalness: st.material.cloth_metalness,
  });
  const legMat = new THREE.MeshStandardMaterial({
    color: legsHex,
    roughness: st.material.cloth_roughness,
    metalness: st.material.cloth_metalness,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: hairHex,
    roughness: st.material.hair_roughness,
    metalness: 0.04,
  });

  const [tw, th, td] = prop.torso_size;
  const [aw, ah, ad] = prop.arm_size;
  const [lw, lh, ld] = prop.leg_size;
  const [hw, hh, hd] = prop.head_size;
  const seg = st.bevel_segments;

  // Legs (beveled!)
  const legGeo = new RoundedBoxGeometry(lw, lh, ld, seg, st.limb_bevel);
  const legGap = lw * 0.54;
  const legL = new THREE.Mesh(legGeo, legMat);
  legL.position.set(-legGap, lh / 2, 0);
  legL.castShadow = true;
  const legR = new THREE.Mesh(legGeo, legMat);
  legR.position.set(legGap, lh / 2, 0);
  legR.castShadow = true;
  root.add(legL, legR);

  // Shoes / booties
  const shoeMat = new THREE.MeshStandardMaterial({
    color: isBaby ? '#ffd166' : '#f1f3f5',
    roughness: 0.45,
  });
  const shoeGeo = new RoundedBoxGeometry(lw * 1.02, lh * 0.24, ld * 1.18, 3, 0.05);
  const shoeL = new THREE.Mesh(shoeGeo, shoeMat);
  shoeL.position.set(-legGap, lh * 0.12, ld * 0.1);
  const shoeR = shoeL.clone();
  shoeR.position.x = legGap;
  root.add(shoeL, shoeR);

  // Torso (beveled!)
  const torsoY = lh + th / 2 - 0.02;
  const torsoMesh = new THREE.Mesh(new RoundedBoxGeometry(tw, th, td, seg, st.torso_bevel), clothSideMat);
  torsoMesh.position.y = torsoY;
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  root.add(torsoMesh);

  // Crisp flat front outfit plaque flush with torso front
  const frontDecal = new THREE.Mesh(
    new THREE.PlaneGeometry(tw * 0.88, th * 0.88),
    clothFrontMat,
  );
  frontDecal.position.set(0, torsoY, td / 2 + 0.004);
  root.add(frontDecal);

  // Arms (beveled!)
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
    grp.add(arm, sleeve);
    grp.position.set(side * armX, armY, 0);
    grp.rotation.z = side * (isBaby ? 0.16 : 0.06);
    return grp;
  };
  root.add(makeArm(-1), makeArm(1));

  // Head pivot (rounded beveled head + crisp 1024px decal face!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, lh + th + hh / 2 - 0.02, 0);

  const headMesh = new THREE.Mesh(new RoundedBoxGeometry(hw, hh, hd, seg + 1, st.head_bevel), skinMat);
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  const faceTex = new THREE.CanvasTexture(
    drawFaceCanvas(expr, { skinHex, isBaby, softVinyl, browHex: hairHex, transparent: true }),
  );
  faceTex.colorSpace = THREE.SRGBColorSpace;
  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(hw * 0.86, hh * 0.84),
    new THREE.MeshStandardMaterial({
      map: faceTex,
      transparent: true,
      alphaTest: 0.02,
      roughness: st.material.skin_roughness,
      metalness: 0.0,
    }),
  );
  facePlane.position.set(0, -hh * 0.02, hd / 2 + 0.006);
  headPivot.add(facePlane);

  // Cute tiny side ears for polished silhouette (both styles!)
  const earGeo = new THREE.SphereGeometry(hw * 0.11, 10, 10);
  const earL = new THREE.Mesh(earGeo, skinMat);
  earL.position.set(-hw * 0.5, -hh * 0.04, 0);
  const earR = earL.clone();
  earR.position.x = hw * 0.5;
  headPivot.add(earL, earR);

  addSculptedHair(headPivot, archetype, styleName, prop.head_size, hairMat);

  root.add(headPivot);
  root.scale.setScalar(prop.scale);
  return root;
}
