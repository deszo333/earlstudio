import * as THREE from '../vendor/three.module.js';

function matte(color, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.93,
    metalness: 0.0,
    ...extra,
  });
}

function makeBrickTex(base = '#964033', mortar = '#cbc2b8') {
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
      ctx.fillStyle = base;
      ctx.fillRect(col * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
      if ((r * 5 + col * 7) % 3 === 0) {
        ctx.fillStyle = 'rgba(0,0,0,0.14)';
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

function makeRoadTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2d3440';
  ctx.fillRect(0, 0, 512, 1024);
  // Subtle asphalt grit & dark patches
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(Math.random() * 512, Math.random() * 1024, 6 + Math.random() * 12, 6 + Math.random() * 14);
  }
  // White curb edge stripes
  ctx.fillStyle = 'rgba(235, 240, 245, 0.72)';
  ctx.fillRect(14, 0, 10, 1024);
  ctx.fillRect(488, 0, 10, 1024);
  // Double yellow center lines
  ctx.fillStyle = '#e8c046';
  ctx.fillRect(240, 0, 11, 1024);
  ctx.fillRect(261, 0, 11, 1024);
  // Crosswalk stripes near foreground
  ctx.fillStyle = 'rgba(230, 235, 240, 0.78)';
  for (let x = 44; x < 460; x += 62) {
    ctx.fillRect(x, 820, 38, 120);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  return tex;
}

function makeLitWindow(w = 1.2, h = 1.5, lit = true) {
  const g = new THREE.Group();
  const trim = matte('#e3e6ea');
  const pane = lit
    ? new THREE.MeshBasicMaterial({ color: 0xffd27a })
    : new THREE.MeshStandardMaterial({ color: '#2b394a', roughness: 0.55 });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), pane));
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.14, 0.18), trim);
  top.position.y = h / 2;
  const bot = top.clone();
  bot.position.y = -h / 2;
  bot.scale.z = 1.4; // projecting window sill!
  const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, h + 0.1, 0.16), trim);
  l.position.x = -w / 2;
  const r = l.clone();
  r.position.x = w / 2;
  const mH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.14), trim);
  const mV = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.14), trim);
  g.add(top, bot, l, r, mH, mV);
  return g;
}

function addDetailedHouse(group, x, z, rotY, sidingHex, shutterHex, brickTex) {
  const h = new THREE.Group();
  const lower = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.0, 5.8), matte(0xffffff, { map: brickTex }));
  lower.position.y = 1.5;
  lower.castShadow = true;
  lower.receiveShadow = true;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 5.8), matte(sidingHex));
  upper.position.y = 4.6;
  upper.castShadow = true;
  upper.receiveShadow = true;
  // White fascia band dividing floors
  const band = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.22, 5.95), matte('#eef1f4'));
  band.position.y = 3.02;
  // Pitched roof + chimney!
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.85, 2.35, 4), matte('#363c46'));
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.06, 1, 0.88);
  roof.position.y = 7.36;
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.1, 0.85), matte('#6d382e'));
  chimney.position.set(1.9, 7.6, -0.8);
  // Front porch with steps & railings
  const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 1.8), matte('#9ea5ad'));
  porchFloor.position.set(0, 0.18, 3.6);
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.18, 1.9), matte('#eef1f4'));
  porchRoof.position.set(0, 2.7, 3.6);
  [-1.4, 1.4].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.5, 0.16), matte('#eef1f4'));
    post.position.set(px, 1.45, 4.35);
    h.add(post);
  });
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.3, 0.14), matte('#284162'));
  door.position.set(0, 1.25, 2.94);

  // Windows with shutters (mix of lit & unlit!)
  [[-2.1, 1.65, true], [2.1, 1.65, false], [-2.1, 4.6, false], [0, 4.6, true], [2.1, 4.6, true]].forEach(([wx, wy, lit]) => {
    const win = makeLitWindow(1.18, 1.46, lit);
    win.position.set(wx, wy, 2.92);
    const shL = new THREE.Mesh(new THREE.BoxGeometry(0.30, 1.46, 0.1), matte(shutterHex));
    shL.position.set(wx - 0.8, wy, 2.94);
    const shR = shL.clone();
    shR.position.x = wx + 0.8;
    h.add(win, shL, shR);
  });

  // Front bushes & mailbox
  [-2.6, 2.6].forEach((bx) => {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 0), matte('#2c5c34'));
    bush.position.set(bx, 0.45, 3.45);
    h.add(bush);
  });
  const mbPost = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.1), matte('#4a3c32'));
  mbPost.position.set(2.4, 0.55, 4.8);
  const mbBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.52), matte('#2c3a4c'));
  mbBox.position.set(2.4, 1.12, 4.8);

  h.add(lower, upper, band, roof, chimney, porchFloor, porchRoof, door, mbPost, mbBox);
  h.position.set(x, 0, z);
  h.rotation.y = rotY;
  group.add(h);
}

function addSkyscraper(group, x, z, w, h, d, colorHex) {
  const b = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matte(colorHex));
  body.position.y = h / 2;
  b.add(body);
  // Glowing lit window grid on front face
  const winOn = new THREE.MeshBasicMaterial({ color: 0xffd580 });
  for (let y = 3.5; y < h - 2; y += 2.8) {
    for (let wx = -w * 0.36; wx <= w * 0.36; wx += 1.6) {
      if (Math.abs((Math.floor(y * 3 + wx * 7) % 5)) < 2) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.0, 0.12), winOn);
        win.position.set(wx, y, d / 2 + 0.04);
        b.add(win);
      }
    }
  }
  b.position.set(x, 0, z);
  group.add(b);
}

function addTrashBin(group, x, z, colorHex = '#3b6a4c') {
  const g = new THREE.Group();
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.95, 10), matte(colorHex));
  bin.position.y = 0.48;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.1, 10), matte('#22262e'));
  lid.position.y = 0.98;
  g.add(bin, lid);
  g.position.set(x, 0, z);
  group.add(g);
}

function addDetailedTree(group, x, z, s = 1.0) {
  const t = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 2.4, 8), matte('#543825'));
  trunk.position.y = 1.2;
  t.add(trunk);
  [2.6, 3.8, 4.9].forEach((y, i) => {
    const tier = new THREE.Mesh(new THREE.ConeGeometry(1.55 - i * 0.32, 1.9, 9), matte(i === 2 ? '#2f6d3c' : '#235630'));
    tier.position.y = y;
    tier.castShadow = true;
    t.add(tier);
  });
  t.scale.setScalar(s);
  t.position.set(x, 0, z);
  group.add(t);
}

function addLamp(group, x, z, glowColor = 0xffcf7a) {
  const l = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.2, 0.18), matte('#232830'));
  pole.position.y = 3.1;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.15, 0.18), matte('#232830'));
  arm.position.set(0.68, 6.08, 0);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.25), new THREE.MeshBasicMaterial({ color: glowColor }));
  bulb.position.set(1.12, 5.98, 0);
  const pt = new THREE.PointLight(glowColor, 2.1, 14, 1.5);
  pt.position.set(1.12, 5.6, 0);
  l.add(pole, arm, bulb, pt);
  l.position.set(x, 0, z);
  group.add(l);
}

/**
 * Rich, detailed city-edge street suitable for Fantasy + Horror + Titan Giant shots!
 */
export function buildDetailedCityStreet(group) {
  const brickTex = makeBrickTex();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), matte('#2f4f32'));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  ground.receiveShadow = true;
  group.add(ground);

  const road = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.08, 120), matte(0xffffff, { map: makeRoadTex() }));
  road.position.set(0, 0, -28);
  road.receiveShadow = true;
  group.add(road);

  // Subtle wet puddle patches reflecting eerie twilight
  const puddleMat = new THREE.MeshStandardMaterial({ color: 0x3b4d63, roughness: 0.18, metalness: 0.15 });
  [[-1.8, -5.2, 1.2], [1.9, -11.4, 1.4], [-0.8, -18.5, 1.0]].forEach(([px, pz, r]) => {
    const p = new THREE.Mesh(new THREE.CircleGeometry(r, 18), puddleMat);
    p.rotation.x = -Math.PI / 2;
    p.position.set(px, 0.05, pz);
    group.add(p);
  });

  // Sidewalks
  const swMat = matte('#969da6');
  const swL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.2, 120), swMat);
  swL.position.set(-6.2, 0.06, -28);
  swL.receiveShadow = true;
  const swR = swL.clone();
  swR.position.x = 6.2;
  group.add(swL, swR);

  // Detailed houses lining both sides
  addDetailedHouse(group, -11.2, -9.0, Math.PI / 2, '#d8d0c4', '#263854', brickTex);
  addDetailedHouse(group, -11.2, -21.5, Math.PI / 2, '#c5bed1', '#352e4a', brickTex);
  addDetailedHouse(group, 11.2, -10.5, -Math.PI / 2, '#ccd4c4', '#284534', brickTex);
  addDetailedHouse(group, 11.2, -23.0, -Math.PI / 2, '#dfc9ad', '#5e3c29', brickTex);

  // Street props: lamps, trash bins, trees
  addLamp(group, -5.1, -6.5);
  addLamp(group, 5.1, -15.5);
  addTrashBin(group, -5.5, -12.0, '#3a6b4e');
  addTrashBin(group, 5.5, -6.8, '#2d4e73');
  addDetailedTree(group, -8.2, -3.8, 1.0);
  addDetailedTree(group, 8.0, -4.6, 1.08);
  addDetailedTree(group, -8.5, -16.0, 0.95);
  addDetailedTree(group, 8.4, -17.5, 1.02);

  // Distant city skyline skyscrapers (sets scale for the COLOSSAL GIANT!)
  addSkyscraper(group, -16, -46, 7.5, 22, 7.5, '#252c3b');
  addSkyscraper(group, -7, -50, 6.8, 28, 7.2, '#2d3546');
  addSkyscraper(group, 3, -52, 8.2, 24, 8.0, '#232a38');
  addSkyscraper(group, 13, -47, 7.2, 30, 7.2, '#2b3242');
  addSkyscraper(group, 22, -45, 7.5, 19, 7.5, '#242b3a');
}
