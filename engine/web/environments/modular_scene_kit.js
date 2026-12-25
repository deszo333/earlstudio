import * as THREE from '../vendor/three.module.js';

function matte(color, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.94,
    metalness: 0.0,
    ...extra,
  });
}

function makeBrickTexture(base = '#9e4738', mortar = '#d2c8be') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const cols = 4;
  const bh = 256 / rows;
  const bw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw / 2);
    for (let col = -1; col <= cols; col++) {
      const shade = (r * 7 + col * 13) % 3 === 0 ? -12 : (r + col) % 2 === 0 ? 8 : 0;
      ctx.fillStyle = base;
      ctx.fillRect(col * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
      if (shade !== 0) {
        ctx.fillStyle = shade > 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
        ctx.fillRect(col * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function makeWindowPane(w = 1.4, h = 1.8) {
  const g = new THREE.Group();
  const frameMat = matte('#eef1f5');
  const glassMat = new THREE.MeshStandardMaterial({ color: '#9bb8d4', roughness: 0.35, metalness: 0.05 });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), glassMat));
  // Outer trim
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.14, 0.16), frameMat);
  top.position.y = h / 2;
  const bot = top.clone();
  bot.position.y = -h / 2;
  const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, h + 0.14, 0.16), frameMat);
  l.position.x = -w / 2;
  const r = l.clone();
  r.position.x = w / 2;
  const mH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.14), frameMat);
  const mV = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.14), frameMat);
  g.add(top, bot, l, r, mH, mV);
  return g;
}

function addSuburbanHouse(group, x, z, rotY = 0, sidingHex = '#ece8df', shutterHex = '#2c4166') {
  const h = new THREE.Group();
  const brickTex = makeBrickTexture();
  // First floor brick
  const lower = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.0, 5.8), matte(0xffffff, { map: brickTex }));
  lower.position.y = 1.5;
  lower.castShadow = true;
  lower.receiveShadow = true;
  // Second floor siding
  const upper = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 5.8), matte(sidingHex));
  upper.position.y = 4.6;
  upper.castShadow = true;
  upper.receiveShadow = true;
  // Pitched roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.2, 4), matte('#464e59'));
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.06, 1, 0.88);
  roof.position.y = 7.3;
  // Door + porch overhang
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.3, 0.14), matte('#29456b'));
  door.position.set(0, 1.15, 2.94);
  const porch = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 1.4), matte('#eef1f5'));
  porch.position.set(0, 2.65, 3.5);
  h.add(lower, upper, roof, door, porch);

  // Windows with navy shutters
  const wPositions = [[-2.1, 1.7], [2.1, 1.7], [-2.1, 4.6], [0, 4.6], [2.1, 4.6]];
  wPositions.forEach(([wx, wy]) => {
    const win = makeWindowPane(1.2, 1.5);
    win.position.set(wx, wy, 2.92);
    h.add(win);
    const shL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.5, 0.1), matte(shutterHex));
    shL.position.set(wx - 0.82, wy, 2.95);
    const shR = shL.clone();
    shR.position.x = wx + 0.82;
    h.add(shL, shR);
  });

  h.position.set(x, 0, z);
  h.rotation.y = rotY;
  group.add(h);
}

function addBlockyCar(group, x, z, colorHex = '#e6eef5', rotY = 0) {
  const car = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 4.1), matte(colorHex));
  body.position.y = 0.72;
  body.castShadow = true;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.8, 2.2), matte(colorHex));
  cab.position.set(0, 1.5, -0.2);
  cab.castShadow = true;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.56, 1.9), matte('#24303e'));
  glass.position.set(0, 1.52, -0.2);
  const wheelMat = matte('#181a20');
  [[-1.08, 0.36, 1.2], [1.08, 0.36, 1.2], [-1.08, 0.36, -1.2], [1.08, 0.36, -1.2]].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14), wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, wy, wz);
    car.add(w);
  });
  car.add(body, cab, glass);
  car.position.set(x, 0, z);
  car.rotation.y = rotY;
  group.add(car);
}

function addPineTree(group, x, z, s = 1.0) {
  const t = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 2.2, 8), matte('#69452a'));
  trunk.position.y = 1.1;
  t.add(trunk);
  [2.6, 3.8, 4.9].forEach((y, i) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.5 - i * 0.32, 1.8, 8), matte('#2d7d3f'));
    cone.position.y = y;
    cone.castShadow = true;
    t.add(cone);
  });
  t.scale.setScalar(s);
  t.position.set(x, 0, z);
  group.add(t);
}

function addStreetLamp(group, x, z) {
  const l = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.8, 0.18), matte('#2f3542'));
  pole.position.y = 2.9;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.18), matte('#2f3542'));
  arm.position.set(0.65, 5.7, 0);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.22), new THREE.MeshBasicMaterial({ color: 0xfff5d6 }));
  bulb.position.set(1.05, 5.6, 0);
  l.add(pole, arm, bulb);
  l.position.set(x, 0, z);
  group.add(l);
}

function addPicketFence(group, x, zStart, zEnd) {
  const mat = matte('#eef1f5');
  const len = Math.abs(zEnd - zStart);
  const rail1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, len), mat);
  rail1.position.set(x, 0.35, (zStart + zEnd) / 2);
  const rail2 = rail1.clone();
  rail2.position.y = 0.82;
  group.add(rail1, rail2);
  const step = 0.45;
  for (let z = Math.min(zStart, zEnd); z <= Math.max(zStart, zEnd); z += step) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.08, 0.14), mat);
    p.position.set(x, 0.54, z);
    group.add(p);
  }
}

export function buildSuburbanStreetScene(group) {
  // Lush grass base + background hill
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), matte('#539e4c'));
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.02;
  grass.receiveShadow = true;
  group.add(grass);

  // Dark asphalt road + double yellow center lines + white curbs
  const road = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.08, 90), matte('#354052'));
  road.position.set(0, 0.0, -24);
  road.receiveShadow = true;
  group.add(road);

  const yellowMat = matte('#f2c94c');
  const yL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 90), yellowMat);
  yL.position.set(-0.22, 0.01, -24);
  const yR = yL.clone();
  yR.position.x = 0.22;
  group.add(yL, yR);

  const swMat = matte('#c6cbd1');
  const swL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 90), swMat);
  swL.position.set(-6.1, 0.05, -24);
  swL.receiveShadow = true;
  const swR = swL.clone();
  swR.position.x = 6.1;
  group.add(swL, swR);

  // Brick & siding suburban houses lining both sides
  addSuburbanHouse(group, -11.4, -10.0, Math.PI / 2, '#f0ece1', '#2c4166');
  addSuburbanHouse(group, -11.4, -22.5, Math.PI / 2, '#d6cbe0', '#3d3454');
  addSuburbanHouse(group, 11.4, -11.5, -Math.PI / 2, '#e3e8d8', '#30543c');
  addSuburbanHouse(group, 11.4, -24.5, -Math.PI / 2, '#f5e1bf', '#69412d');

  // Fences, lamps, parked cars, distant green hill & pine trees
  addPicketFence(group, -7.5, -3, -28);
  addPicketFence(group, 7.5, -4, -28);
  addStreetLamp(group, -5.2, -7.0);
  addStreetLamp(group, 5.2, -16.5);
  addBlockyCar(group, -2.8, -14.5, '#e8eef4', 0);
  addBlockyCar(group, 2.8, -22.0, '#6bbf73', Math.PI);

  const hill = new THREE.Mesh(new THREE.BoxGeometry(68, 9.0, 14), matte('#468c41'));
  hill.position.set(0, 4.0, -48);
  group.add(hill);
  [-18, -11, -5, 2, 9, 16].forEach((tx, i) => addPineTree(group, tx, -44 - (i % 2) * 3, 1.15 + (i % 3) * 0.15));
  addPineTree(group, -8.2, -4.5, 0.9);
  addPineTree(group, 8.2, -5.2, 0.95);
}

/**
 * Modular brick-framed mullioned window looking into a clean matte indoor room
 * (great for POV / house drama / watching from outside shots like @PetersGang ref 6!).
 */
export function buildWindowInteriorScene(group) {
  const brickTex = makeBrickTexture('#964234', '#d4cbc2');
  const wallMat = matte(0xffffff, { map: brickTex });

  // Outer brick wall surrounding window opening
  const left = new THREE.Mesh(new THREE.BoxGeometry(3.2, 6.2, 0.45), wallMat);
  left.position.set(-4.1, 2.3, 1.2);
  const right = left.clone();
  right.position.x = 4.1;
  const bot = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.7, 0.45), wallMat);
  bot.position.set(0, 0.15, 1.2);
  const top = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.7, 0.45), wallMat);
  top.position.set(0, 4.65, 1.2);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 0.72), matte('#b8bcc2'));
  sill.position.set(0, 1.0, 1.28);
  group.add(left, right, bot, top, sill);

  // Dark blue window frame & clean mullions
  const frameMat = matte('#2a4569');
  const mulV1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.9, 0.26), frameMat);
  mulV1.position.set(-0.9, 2.42, 1.2);
  const mulV2 = mulV1.clone();
  mulV2.position.x = 0.9;
  const mulH = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.12, 0.26), frameMat);
  mulH.position.set(0, 2.55, 1.2);
  group.add(mulV1, mulV2, mulH);

  // Clean matte interior room behind window
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 7), matte('#b9c0c7'));
  floor.position.set(0, -0.1, -2.0);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 6.2, 0.2), matte('#98c2b9'));
  backWall.position.set(0, 2.9, -4.6);
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 6.2, 7), matte('#82aca3'));
  sideL.position.set(-4.8, 2.9, -2.0);
  const sideR = sideL.clone();
  sideR.position.x = 4.8;
  group.add(floor, backWall, sideL, sideR);

  // Wall poster / framed picture + subtle interior desk for lived-in house vibe
  const poster = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.3, 0.08), matte('#243852'));
  poster.position.set(-1.3, 3.1, -4.45);
  const desk = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.2, 1.4), matte('#7a573e'));
  desk.position.set(1.6, 0.6, -3.7);
  group.add(poster, desk);
}
