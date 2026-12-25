import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { drawFaceCanvas } from '../core/faces.js';

/**
 * True classic Roblox R6 rounded-cylinder head using LatheGeometry.
 * Smooth circular curve horizontally + softly domed top & bottom rims.
 */
function createRobloxHeadGeometry(radius = 0.44, height = 0.78, radialSegs = 36) {
  const half = height / 2;
  const r = radius;
  const pts = [
    new THREE.Vector2(0.0, -half),
    new THREE.Vector2(r * 0.62, -half),
    new THREE.Vector2(r * 0.86, -half + 0.045),
    new THREE.Vector2(r * 0.96, -half + 0.11),
    new THREE.Vector2(r, -half + 0.19),
    new THREE.Vector2(r, half - 0.19),
    new THREE.Vector2(r * 0.96, half - 0.11),
    new THREE.Vector2(r * 0.86, half - 0.045),
    new THREE.Vector2(r * 0.62, half),
    new THREE.Vector2(0.0, half),
  ];
  return new THREE.LatheGeometry(pts, radialSegs);
}

/**
 * Curved face decal cylinder arc hugging the classic R6 rounded head seamlessly.
 */
function createCurvedFaceGeometry(radius = 0.445, height = 0.56, arc = 1.48) {
  return new THREE.CylinderGeometry(
    radius,
    radius,
    height,
    28,
    1,
    true,
    -arc / 2,
    arc,
  );
}

function makeCanvasTex(drawFn, w = 512, h = 512) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Detailed painted denim jeans texture (belt loops, seam stitching, pockets, subtle fabric folds).
 */
function makeDenimTexture(isFront = true, isBaby = false) {
  return makeCanvasTex((ctx, w, h) => {
    const base = isBaby ? '#4d7ea8' : '#2e4764';
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, isBaby ? '#3a6285' : '#1f334a');
    grad.addColorStop(0.5, base);
    grad.addColorStop(1, isBaby ? '#3a6285' : '#1f334a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle washed denim streaks
    ctx.fillStyle = 'rgba(200, 224, 255, 0.08)';
    for (let i = 0; i < 40; i++) {
      const y = (i * 17) % h;
      ctx.fillRect(Math.random() * w * 0.3, y, w * (0.4 + Math.random() * 0.5), 4 + Math.random() * 6);
    }

    // Center & outer soft fabric creases
    ctx.fillStyle = 'rgba(10, 18, 30, 0.22)';
    ctx.fillRect(w * 0.16, h * 0.32, w * 0.68, 12);
    ctx.fillRect(w * 0.2, h * 0.52, w * 0.6, 10);
    ctx.fillRect(w * 0.14, h * 0.72, w * 0.72, 12);
    ctx.fillStyle = 'rgba(190, 218, 250, 0.12)';
    ctx.fillRect(w * 0.16, h * 0.34, w * 0.68, 8);
    ctx.fillRect(w * 0.2, h * 0.54, w * 0.6, 6);

    // Golden-tan denim stitching along seams
    ctx.strokeStyle = '#c9a66b';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.setLineDash([]);

    if (isFront) {
      // Waistband & belt loops
      ctx.fillStyle = isBaby ? '#385d7e' : '#1c2f44';
      ctx.fillRect(0, 0, w, 58);
      ctx.fillStyle = '#253c56';
      [60, 240, 420].forEach((bx) => ctx.fillRect(bx, 0, 28, 66));

      // Subtle angled hip pocket seams near waistband
      ctx.strokeStyle = '#c9a66b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(22, 138);
      ctx.quadraticCurveTo(96, 134, 146, 58);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w - 22, 138);
      ctx.quadraticCurveTo(w - 96, 134, w - 146, 58);
      ctx.stroke();

      // Dark sneaker / cuff at bottom of leg
      ctx.fillStyle = isBaby ? '#ffd166' : '#15171c';
      ctx.fillRect(0, h - 78, w, 78);
      ctx.fillStyle = '#f2f4f7';
      ctx.fillRect(0, h - 22, w, 22);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(w * 0.25, h - 56);
      ctx.lineTo(w * 0.75, h - 56);
      ctx.stroke();
    } else {
      ctx.fillStyle = isBaby ? '#ffd166' : '#15171c';
      ctx.fillRect(0, h - 78, w, 78);
      ctx.fillStyle = '#f2f4f7';
      ctx.fillRect(0, h - 22, w, 22);
    }
  });
}

/**
 * Detailed wrapped plaid flannel + inner white tee texture (adult) OR striped onesie/bib (baby).
 */
function makeShirtTexture(archetype, face = 'front') {
  return makeCanvasTex((ctx, w, h) => {
    if (archetype === 'baby') {
      // Cozy pastel sky-blue striped baby shirt + white pocket/star
      ctx.fillStyle = '#6dbef7';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let y = 0; y < h; y += 76) {
        ctx.fillRect(0, y, w, 26);
      }
      if (face === 'front') {
        // White collar trim
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(w / 2, 0, 118, 0, Math.PI);
        ctx.fill();
        // Little overall straps + yellow buttons
        ctx.fillStyle = '#4d7ea8';
        ctx.fillRect(88, 0, 56, h);
        ctx.fillRect(w - 144, 0, 56, h);
        ctx.fillRect(68, h * 0.48, w - 136, h * 0.52);
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(116, h * 0.54, 18, 0, Math.PI * 2);
        ctx.arc(w - 116, h * 0.54, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe066';
        ctx.font = 'bold 120px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', w / 2, h * 0.78);
      }
      return;
    }

    // Adult: Crisp dark charcoal-navy plaid flannel shirt over white tee!
    ctx.fillStyle = '#2d3540';
    ctx.fillRect(0, 0, w, h);
    // Horizontal & vertical plaid stripes
    const drawPlaid = () => {
      for (let i = 0; i < w; i += 96) {
        ctx.fillStyle = 'rgba(220, 230, 242, 0.22)';
        ctx.fillRect(i, 0, 24, h);
        ctx.fillStyle = 'rgba(18, 22, 28, 0.35)';
        ctx.fillRect(i + 48, 0, 18, h);
      }
      for (let j = 0; j < h; j += 96) {
        ctx.fillStyle = 'rgba(220, 230, 242, 0.22)';
        ctx.fillRect(0, j, w, 22);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.fillRect(0, j + 50, w, 8);
      }
    };
    drawPlaid();

    if (face === 'front') {
      // Soft shadows under open flannel flaps
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(w * 0.28, 0, w * 0.44, h);
      // Clean crisp white inner t-shirt
      const teeGrad = ctx.createLinearGradient(w * 0.31, 0, w * 0.69, 0);
      teeGrad.addColorStop(0, '#c7ccd4');
      teeGrad.addColorStop(0.5, '#f2f4f7');
      teeGrad.addColorStop(1, '#c7ccd4');
      ctx.fillStyle = teeGrad;
      ctx.fillRect(w * 0.31, 0, w * 0.38, h);
      // Crew neck shadow
      ctx.strokeStyle = '#9aa3af';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(w / 2, 0, 74, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.stroke();
      // Flannel collar trim edges
      ctx.fillStyle = '#1d242d';
      ctx.fillRect(w * 0.295, 0, 12, h);
      ctx.fillRect(w * 0.695, 0, 12, h);
    }
  });
}

function makeSleeveTexture(archetype) {
  return makeCanvasTex((ctx, w, h) => {
    if (archetype === 'baby') {
      ctx.fillStyle = '#6dbef7';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let y = 0; y < h; y += 76) {
        ctx.fillRect(0, y, w, 26);
      }
      return;
    }
    ctx.fillStyle = '#2d3540';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 96) {
      ctx.fillStyle = 'rgba(220, 230, 242, 0.22)';
      ctx.fillRect(i, 0, 24, h);
      ctx.fillStyle = 'rgba(18, 22, 28, 0.35)';
      ctx.fillRect(i + 48, 0, 18, h);
    }
    for (let j = 0; j < h; j += 96) {
      ctx.fillStyle = 'rgba(220, 230, 242, 0.22)';
      ctx.fillRect(0, j, w, 22);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(0, j + 50, w, 8);
    }
    // Rolled cuff shadow near elbow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, h - 24, w, 24);
  });
}

/**
 * Sculpted layered organic hair hugging the curved Roblox cylinder head (NOT boxy!).
 */
function addOrganicRobloxHair(headPivot, archetype, radius, height, hairMat) {
  const g = new THREE.Group();

  if (archetype === 'baby') {
    // Cute wispy curved toddler tuft/curls sitting right on the curved dome
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.94, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42),
      hairMat,
    );
    cap.position.set(0, height * 0.14, -0.04);
    cap.scale.set(1.0, 0.72, 1.0);
    g.add(cap);

    const curlData = [
      [-0.12, height * 0.50, 0.16, 0.14],
      [0.10, height * 0.53, 0.10, 0.12],
      [0.0, height * 0.58, 0.04, 0.10],
      [-0.22, height * 0.42, 0.05, 0.10],
    ];
    curlData.forEach(([x, y, z, r]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), hairMat);
      m.position.set(x, y, z);
      m.scale.set(1.15, 0.85, 1.05);
      g.add(m);
    });
  } else {
    // Sleek, authentic sculpted Roblox hair sitting high above the eyebrows (shows 100% of face!)
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.07, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.44),
      hairMat,
    );
    dome.position.set(0, height * 0.25, -0.02);
    dome.scale.set(1.0, 0.62, 1.02);
    g.add(dome);

    // Neat tapered back hair hugging the rear half of the cylinder head
    const back = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.03, radius * 0.99, height * 0.52, 24, 1, false, Math.PI * 0.58, Math.PI * 0.84),
      hairMat,
    );
    back.position.set(0, height * 0.14, 0);
    g.add(back);

    // Subtle sculpted side-swept top wave tufts sitting high at the hairline (never blocking eyes!)
    const waveSpecs = [
      // [x, y, z, sx, sy, sz, rx, ry, rz]
      [-0.14, height * 0.47, radius * 0.48, 0.26, 0.11, 0.28, -0.10, 0.25, -0.14],
      [0.16, height * 0.46, radius * 0.42, 0.24, 0.10, 0.26, -0.08, -0.22, 0.16],
      [-0.02, height * 0.49, radius * 0.12, 0.34, 0.11, 0.32, -0.04, 0.05, 0.0],
      // Neat sideburns tucked tightly behind temples
      [-radius * 0.95, height * 0.22, -0.04, 0.08, 0.24, 0.20, 0.0, 0.0, 0.0],
      [radius * 0.95, height * 0.22, -0.04, 0.08, 0.24, 0.20, 0.0, 0.0, 0.0],
    ];
    waveSpecs.forEach(([x, y, z, sx, sy, sz, rx, ry, rz]) => {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), hairMat);
      tuft.scale.set(sx, sy, sz);
      tuft.position.set(x, y, z);
      tuft.rotation.set(rx, ry, rz);
      g.add(tuft);
    });
  }

  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  headPivot.add(g);
}

/**
 * Unified builder supporting:
 *   - classic_r6_curved  (v3 NEW — true Roblox curved cylinder head + wrapped textures + sculpted hair + anime 2D faces!)
 *   - beveled_r6_anime   (v2 for side-by-side comparison)
 */
export function buildClassicCurvedR6(archetype, expr = 'neutral', anim = {}) {
  const isBaby = archetype === 'baby';
  const root = new THREE.Group();

  const skinHex = isBaby ? '#f0c7ac' : '#e0b08d';
  const hairHex = '#191a20';

  const skinMat = new THREE.MeshStandardMaterial({
    color: skinHex,
    roughness: 0.42,
    metalness: 0.02,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: hairHex,
    roughness: 0.56,
    metalness: 0.05,
  });

  // Proportions matching classic authentic Roblox R6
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
  const headR = isBaby ? 0.50 : 0.44;
  const headH = isBaby ? 0.82 : 0.76;

  // Wrapped Denim Legs
  const denimFront = new THREE.MeshStandardMaterial({ map: makeDenimTexture(true, isBaby), roughness: 0.72, metalness: 0.02 });
  const denimSide = new THREE.MeshStandardMaterial({ map: makeDenimTexture(false, isBaby), roughness: 0.72, metalness: 0.02 });
  const shoeBottom = new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: 0.8 });
  const legGeo = new RoundedBoxGeometry(lw, lh, ld, 2, 0.018);
  const legMats = [denimSide, denimSide, denimSide, shoeBottom, denimFront, denimSide];

  const legL = new THREE.Mesh(legGeo, legMats);
  legL.position.set(-lw * 0.52, lh / 2, 0);
  legL.castShadow = true;
  const legR = new THREE.Mesh(legGeo, legMats);
  legR.position.set(lw * 0.52, lh / 2, 0);
  legR.castShadow = true;
  root.add(legL, legR);

  // Wrapped Torso (crisp plaid flannel over white tee OR baby overalls!)
  const torsoFront = new THREE.MeshStandardMaterial({ map: makeShirtTexture(archetype, 'front'), roughness: 0.66, metalness: 0.02 });
  const torsoOther = new THREE.MeshStandardMaterial({ map: makeShirtTexture(archetype, 'side'), roughness: 0.66, metalness: 0.02 });
  const torsoGeo = new RoundedBoxGeometry(tw, th, td, 2, 0.02);
  const torso = new THREE.Mesh(torsoGeo, [torsoOther, torsoOther, torsoOther, torsoOther, torsoFront, torsoOther]);
  const torsoY = lh + th / 2;
  torso.position.y = torsoY;
  torso.castShadow = true;
  torso.receiveShadow = true;
  root.add(torso);

  // Arms with wrapped sleeves (no blocky box seam gap)
  const sleeveMat = new THREE.MeshStandardMaterial({ map: makeSleeveTexture(archetype), roughness: 0.66, metalness: 0.02 });
  const armX = tw / 2 + aw / 2 + 0.005;
  const armY = lh + th - ah / 2;
  const makeArm = (side) => {
    const grp = new THREE.Group();
    const skinPart = new THREE.Mesh(new RoundedBoxGeometry(aw, ah, ad, 2, 0.018), skinMat);
    skinPart.castShadow = true;
    grp.add(skinPart);
    // Longer flannel sleeve on adult, short cute sleeve on baby
    const slH = isBaby ? ah * 0.48 : ah * 0.62;
    const sleeve = new THREE.Mesh(new RoundedBoxGeometry(aw + 0.012, slH, ad + 0.012, 2, 0.018), sleeveMat);
    sleeve.position.y = ah / 2 - slH / 2 + 0.004;
    sleeve.castShadow = true;
    grp.add(sleeve);
    grp.position.set(side * armX, armY, 0);
    grp.rotation.z = side * (isBaby ? 0.12 : 0.04);
    return grp;
  };
  root.add(makeArm(-1), makeArm(1));

  // TRUE CURVED CLASSIC ROBLOX R6 HEAD (LatheGeometry cylinder-dome!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, lh + th + headH / 2 - 0.03, 0);

  const headMesh = new THREE.Mesh(createRobloxHeadGeometry(headR, headH, 36), skinMat);
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  // Animated 1024px anime 2D face mapped onto a CURVED cylinder arc hugging the head!
  const faceMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.02 });
  const updateFace = (e, a = {}) => {
    const tex = new THREE.CanvasTexture(
      drawFaceCanvas(e, { skinHex, isBaby, browHex: hairHex, transparent: true, anim: a }),
    );
    tex.colorSpace = THREE.SRGBColorSpace;
    if (faceMat.map) faceMat.map.dispose();
    faceMat.map = tex;
    faceMat.needsUpdate = true;
  };
  updateFace(expr, anim);

  const faceArc = new THREE.Mesh(createCurvedFaceGeometry(headR + 0.006, headH * 0.72, 1.52), faceMat);
  faceArc.position.y = -0.02;
  headPivot.add(faceArc);

  addOrganicRobloxHair(headPivot, archetype, headR, headH, hairMat);

  root.add(headPivot);
  root.scale.setScalar(scale);
  root.userData.setFaceState = updateFace;
  return root;
}
