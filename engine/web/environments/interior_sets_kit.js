import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

/**
 * Earl Studio — Full-Blown Detailed Interior & Exterior Sets Kit (Locked Matte r6_v4 Aesthetic).
 * Every set is richly dressed with layered furniture, textures, signage, props, and practical lighting
 * so zero shots look empty or PowerPoint-flat.
 */

function matte(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0.0, ...extra });
}

function makeCanvasTex(drawFn, w = 512, h = 512, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

function makeTileTex(c1 = '#d6cfc2', c2 = '#c5bdb0', grout = '#9b9488', rx = 4, ry = 4) {
  return makeCanvasTex((ctx, w, h) => {
    ctx.fillStyle = grout;
    ctx.fillRect(0, 0, w, h);
    const n = 4;
    const s = w / n;
    for (let r = 0; r < n; r++) {
      for (let col = 0; col < n; col++) {
        ctx.fillStyle = (r + col) % 2 === 0 ? c1 : c2;
        ctx.fillRect(col * s + 4, r * s + 4, s - 8, s - 8);
      }
    }
  }, 512, 512, rx, ry);
}

function makeSignTex(title, subtitle, bg = '#14532d', fg = '#fde047', border = '#facc15') {
  return makeCanvasTex((ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = border;
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = fg;
    ctx.font = '900 92px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, h * 0.56);
    if (subtitle) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 36px sans-serif';
      ctx.fillText(subtitle, w / 2, h * 0.84);
    }
  }, 768, 224);
}

function makeMonitorTex(variant = 'sheet') {
  return makeCanvasTex((ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, w, 44);
    ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(28 + i * 26, 22, 7, 0, Math.PI * 2);
      ctx.fill();
    });
    if (variant === 'sheet') {
      // Spreadsheet / BPO dashboard bars
      for (let r = 0; r < 7; r++) {
        ctx.fillStyle = r % 2 === 0 ? '#1e293b' : '#162033';
        ctx.fillRect(20, 62 + r * 32, w - 40, 26);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(28, 68 + r * 32, 95 + (r * 37) % 150, 14);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(320, 68 + r * 32, 70 + (r * 29) % 80, 14);
      }
    } else {
      // Laptop colorful desktop & folders
      const g = ctx.createLinearGradient(0, 44, w, h);
      g.addColorStop(0, '#1d4ed8');
      g.addColorStop(1, '#38bdf8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 44, w, h - 44);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(76, 86, 360, 175);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(76, 86, 360, 32);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(96, 134 + i * 28, 220 + (i % 2) * 80, 14);
      }
    }
  }, 512, 320);
}

function makeClockMesh(hourAngle = -0.3, minAngle = -0.8) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 24), matte('#1e293b'));
  rim.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.09, 24), matte('#f8fafc'));
  face.rotation.x = Math.PI / 2;
  const hHand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.02), matte('#111827'));
  hHand.position.set(0, 0.06, 0.06);
  hHand.rotation.z = hourAngle;
  const mHand = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.25, 0.02), matte('#dc2626'));
  mHand.position.set(0, 0.08, 0.07);
  mHand.rotation.z = minAngle;
  g.add(rim, face, hHand, mHand);
  return g;
}

function makePottedPlant(scale = 1.0) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.48, 12), matte('#9a5233'));
  pot.position.y = 0.24;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.06, 12), matte('#3d2b1f'));
  soil.position.y = 0.46;
  g.add(pot, soil);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.65 + (i % 2) * 0.22, 0.05, 2, 0.02), matte(i % 2 ? '#2e6f40' : '#3d8b52'));
    leaf.position.set(Math.cos(a) * 0.12, 0.78, Math.sin(a) * 0.12);
    leaf.rotation.set(Math.sin(a) * 0.25, -a, Math.cos(a) * 0.28);
    g.add(leaf);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeFramedPicture(w = 1.2, h = 0.9, bg = '#8ecae6') {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), matte('#4a3222'));
  const canvasTex = makeCanvasTex((ctx, cw, ch) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#52b788';
    ctx.fillRect(0, ch * 0.65, cw, ch * 0.35);
    // Stylized family silhouettes!
    ['#1d3557', '#e63946', '#457b9d'].forEach((col, i) => {
      const cx = cw * (0.28 + i * 0.22);
      const hh = i === 2 ? 44 : 62;
      ctx.fillStyle = col;
      ctx.fillRect(cx - 22, ch * 0.65 - hh, 44, hh);
      ctx.fillStyle = '#e6b898';
      ctx.beginPath();
      ctx.arc(cx, ch * 0.65 - hh - 20, 20, 0, Math.PI * 2);
      ctx.fill();
    });
  }, 256, 192);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.16, h - 0.16), new THREE.MeshBasicMaterial({ map: canvasTex }));
  art.position.z = 0.04;
  g.add(frame, art);
  return g;
}

/**
 * 1) FULL-BLOWN FILIPINO HOUSE INTERIOR (Sala + Hallway Doorway for Child Sneak-Peek & Affair!)
 */
export function buildHouseInterior(group) {
  // Tiled floor + cozy sala rug
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.2, 16),
    matte('#ffffff', { map: makeTileTex('#d9cbb8', '#ccbba5', '#968877', 6, 6) }),
  );
  floor.position.set(0, -0.1, -2.0);
  floor.receiveShadow = true;

  const rug = new THREE.Mesh(new RoundedBoxGeometry(5.4, 0.04, 3.6, 2, 0.01), matte('#7f3f3c'));
  rug.position.set(0.4, 0.02, -3.2);
  const rugBorder = new THREE.Mesh(new RoundedBoxGeometry(4.8, 0.045, 3.0, 2, 0.01), matte('#a8584d'));
  rugBorder.position.set(0.4, 0.025, -3.2);

  // Back wall + left/right walls with wainscoting trim!
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 0.3), matte('#d8cbb8'));
  wallBack.position.set(0, 3.1, -6.4);
  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(16, 1.5, 0.34), matte('#758c7d'));
  wainscot.position.set(0, 0.75, -6.38);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(16, 0.12, 0.38), matte('#f2efe9'));
  trim.position.set(0, 1.52, -6.36);

  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 14), matte('#cbbda8'));
  wallL.position.set(-5.8, 3.1, -1.5);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 14), matte('#cbbda8'));
  wallR.position.set(6.2, 3.1, -1.5);

  // Ceiling
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(16, 0.25, 16), matte('#eeeae2'));
  ceiling.position.set(0, 6.2, -2.0);

  // Foreground Doorway Partition (for Child Sneak-Peek POV!)
  const partL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 6.2, 0.35), matte('#4c5c56'));
  partL.position.set(-3.4, 3.1, 0.55);
  const partR = new THREE.Mesh(new THREE.BoxGeometry(4.6, 6.2, 0.35), matte('#4c5c56'));
  partR.position.set(4.1, 3.1, 0.55);
  const partTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 0.35), matte('#4c5c56'));
  partTop.position.set(0.35, 5.2, 0.55);
  // Molded wooden door jamb + ajar paneled wooden door with brass knob
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.3, 0.44), matte('#4f3524'));
  jambL.position.set(-1.18, 2.15, 0.55);
  const jambR = jambL.clone();
  jambR.position.x = 1.85;
  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.78, 0, 0.52);
  const doorPanel = new THREE.Mesh(new RoundedBoxGeometry(2.7, 4.15, 0.16, 2, 0.03), matte('#5c3d28'));
  doorPanel.position.set(-1.35, 2.08, 0);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), matte('#e5b84b', { roughness: 0.45 }));
  knob.position.set(-2.35, 1.95, 0.14);
  doorPivot.add(doorPanel, knob);
  doorPivot.rotation.y = 0.72; // Ajar door opening into sala!

  // Cozy 3-seat Sofa + pillows against back wall
  const sofa = new THREE.Group();
  const sBase = new THREE.Mesh(new RoundedBoxGeometry(4.2, 0.72, 1.45, 2, 0.08), matte('#37516b'));
  sBase.position.y = 0.44;
  const sBack = new THREE.Mesh(new RoundedBoxGeometry(4.2, 1.25, 0.38, 2, 0.08), matte('#2e455c'));
  sBack.position.set(0, 1.15, -0.54);
  [-1.95, 1.95].forEach((ax) => {
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.36, 1.05, 1.48, 2, 0.06), matte('#2e455c'));
    arm.position.set(ax, 0.65, 0);
    sofa.add(arm);
  });
  [-1.3, 1.25].forEach((px, i) => {
    const pil = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.56, 0.24, 2, 0.09), matte(i ? '#e9c46a' : '#e76f51'));
    pil.position.set(px, 1.02, -0.22);
    pil.rotation.z = i ? -0.18 : 0.18;
    sofa.add(pil);
  });
  sofa.add(sBase, sBack);
  sofa.position.set(0.6, 0, -5.3);

  // Wooden coffee table + two mugs + TV remote
  const table = new THREE.Group();
  const top = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.12, 1.05, 2, 0.03), matte('#6d4c36'));
  top.position.y = 0.68;
  table.add(top);
  [[-0.95, -0.4], [0.95, -0.4], [-0.95, 0.4], [0.95, 0.4]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.68, 0.11), matte('#4e3524'));
    leg.position.set(lx, 0.34, lz);
    table.add(leg);
  });
  const mug1 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 12), matte('#f8fafc'));
  mug1.position.set(-0.45, 0.82, 0.1);
  const mug2 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 12), matte('#e11d48'));
  mug2.position.set(0.38, 0.82, -0.12);
  const remote = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.34), matte('#1e293b'));
  remote.position.set(0.05, 0.76, 0.18);
  table.add(mug1, mug2, remote);
  table.position.set(0.55, 0, -3.45);

  // Wall decor: Framed family portrait + clock + curtained night window!
  const photo = makeFramedPicture(1.5, 1.05, '#a8dadc');
  photo.position.set(0.6, 3.25, -6.22);
  const clock = makeClockMesh(0.8, 1.4);
  clock.position.set(-2.3, 3.6, -6.20);

  // Night Window with warm curtains
  const winPane = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.0, 0.08), new THREE.MeshBasicMaterial({ color: 0x1e3a5f }));
  winPane.position.set(4.1, 3.2, -6.20);
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.14), matte('#f1f5f9'));
  winFrame.position.set(4.1, 4.2, -6.16);
  [-1.08, 1.08].forEach((cx) => {
    const curt = new THREE.Mesh(new RoundedBoxGeometry(0.52, 2.35, 0.18, 2, 0.05), matte('#b5835a'));
    curt.position.set(4.1 + cx, 3.1, -6.10);
    group.add(curt);
  });

  // Standing warm floor lamp in corner + potted plant
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.1, 14), matte('#334155'));
  lampBase.position.set(-2.4, 0.05, -5.2);
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.8, 10), matte('#475569'));
  lampPole.position.set(-2.4, 1.45, -5.2);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.46, 0.56, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffe4a8, side: THREE.DoubleSide }),
  );
  lampShade.position.set(-2.4, 2.85, -5.2);
  const lampLight = new THREE.PointLight(0xffcb80, 3.4, 15, 1.3);
  lampLight.position.set(-1.6, 3.1, -4.4);

  const plant = makePottedPlant(1.1);
  plant.position.set(3.5, 0, -5.3);

  const hallFill = new THREE.PointLight(0x8aa8d8, 1.1, 10, 1.4);
  hallFill.position.set(-0.2, 2.8, 2.2);

  group.add(
    floor, rug, rugBorder, wallBack, wainscot, trim, wallL, wallR, ceiling,
    partL, partR, partTop, jambL, jambR, doorPivot,
    sofa, table, photo, clock, winPane, winFrame,
    lampBase, lampPole, lampShade, lampLight, plant, hallFill,
  );
  return { doorPivot };
}

/**
 * 2) FULL-BLOWN OFFICE / BPO WORKPLACE (Cubicles, Dual Glowing Monitors, Overtime Clock, Coworkers!)
 */
export function buildOfficeWorkplace(group) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.2, 18),
    matte('#ffffff', { map: makeTileTex('#495567', '#3f4b5c', '#2c3542', 6, 6) }),
  );
  floor.position.set(0, -0.1, -2.5);
  floor.receiveShadow = true;

  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(18, 6.2, 0.3), matte('#d9e0e8'));
  wallBack.position.set(0, 3.1, -8.0);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 16), matte('#cdd6e0'));
  wallL.position.set(-6.5, 3.1, -1.5);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 16), matte('#cdd6e0'));
  wallR.position.set(6.5, 3.1, -1.5);
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(18, 0.2, 18), matte('#e5ebf2'));
  ceiling.position.set(0, 6.0, -2.5);

  // Glowing overhead fluorescent office light panels!
  [-2.6, 2.6].forEach((lx) => {
    [-1.5, -5.2].forEach((lz) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.0), new THREE.MeshBasicMaterial({ color: 0xf0f9ff }));
      panel.position.set(lx, 5.88, lz);
      group.add(panel);
    });
  });

  // Back office window showing late-night city skyline!
  const winGlass = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.8, 0.1), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  winGlass.position.set(0, 3.6, -7.82);
  group.add(winGlass);
  // Distant building lights through window
  for (let i = 0; i < 18; i++) {
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.05), new THREE.MeshBasicMaterial({ color: i % 3 ? 0xfde68a : 0x7dd3fc }));
    dot.position.set(-2.7 + (i % 9) * 0.65, 2.6 + Math.floor(i / 9) * 0.8 + (i % 3) * 0.2, -7.75);
    group.add(dot);
  }
  const officeClock = makeClockMesh(0.25, 2.9); // Late night!
  officeClock.position.set(-4.3, 4.1, -7.80);

  // Reusable cubicle desk builder
  const sheetTex = makeMonitorTex('sheet');
  const buildDeskStation = (dx, dz, rotY = 0) => {
    const st = new THREE.Group();
    // Sleek open-office half-height divider wall (lets cameras shoot clean reverse close-ups!)
    const divBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.52, 0.12), matte('#64748b'));
    divBack.position.set(0, 0.76, -0.95);
    const divL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.85, 1.9), matte('#64748b'));
    divL.position.set(-1.58, 0.92, 0);
    const divR = divL.clone();
    divR.position.x = 1.58;
    // Sticky notes on corkboard!
    ['#fef08a', '#fda4af', '#93c5fd', '#86efac'].forEach((col, i) => {
      const note = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.02), matte(col));
      note.position.set(-1.0 + i * 0.34, 1.32 + (i % 2) * 0.10, -0.87);
      st.add(note);
    });
    // Desk surface + legs
    const desk = new THREE.Mesh(new RoundedBoxGeometry(2.95, 0.12, 1.35, 2, 0.02), matte('#c9a77e'));
    desk.position.set(0, 1.15, -0.18);
    [-1.35, 1.35].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 1.15), matte('#334155'));
      leg.position.set(lx, 0.57, -0.18);
      st.add(leg);
    });
    // Dual glowing monitors angled slightly wider for clean face sightline!
    [-0.78, 0.78].forEach((mx, i) => {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.30, 0.12), matte('#1e293b'));
      stand.position.set(mx, 1.33, -0.58);
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.58, 0.07), matte('#1e293b'));
      bezel.position.set(mx, 1.66, -0.56);
      bezel.rotation.y = i === 0 ? 0.24 : -0.24;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.50), new THREE.MeshBasicMaterial({ map: sheetTex }));
      scr.position.set(mx, 1.66, -0.52);
      scr.rotation.y = bezel.rotation.y;
      st.add(stand, bezel, scr);
    });
    // Printed TUITION DUE slip right beside keyboard for authentic cinematic storytelling!
    const slipTex = makeSignTex('TUITION', '₱ DUE TODAY', '#fef2f2', '#dc2626', '#dc2626');
    const slip = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.32), new THREE.MeshBasicMaterial({ map: slipTex }));
    slip.rotation.x = -Math.PI / 2;
    slip.rotation.z = -0.18;
    slip.position.set(-0.98, 1.225, 0.12);
    st.add(slip);
    // Keyboard, mouse, coffee mug, folder stack
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.28), matte('#1e293b'));
    kb.position.set(-0.08, 1.23, 0.10);
    const mouse = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.04, 0.18, 2, 0.02), matte('#334155'));
    mouse.position.set(0.52, 1.23, 0.12);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.19, 12), matte('#f97316'));
    mug.position.set(1.05, 1.30, -0.05);
    ['#f59e0b', '#3b82f6', '#e2e8f0'].forEach((fc, fi) => {
      const fld = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.52), matte(fc));
      fld.position.set(-1.05, 1.24 + fi * 0.055, 0.02);
      fld.rotation.y = (fi - 1) * 0.14;
      st.add(fld);
    });
    // Ergonomic desk chair behind desk
    const chSeat = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.14, 0.78, 2, 0.05), matte('#1e293b'));
    chSeat.position.set(0, 0.65, 0.85);
    const chBack = new THREE.Mesh(new RoundedBoxGeometry(0.76, 1.05, 0.14, 2, 0.05), matte('#1e293b'));
    chBack.position.set(0, 1.25, 1.22);
    const chPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.62, 10), matte('#475569'));
    chPost.position.set(0, 0.32, 0.85);
    st.add(divBack, divL, divR, desk, kb, mouse, mug, chSeat, chBack, chPost);
    st.position.set(dx, 0, dz);
    st.rotation.y = rotY;
    group.add(st);
  };

  // Hero workstation + 2 background workstations!
  buildDeskStation(0.0, -2.0, 0);
  buildDeskStation(-3.4, -5.2, 0);
  buildDeskStation(3.4, -5.2, 0);

  // Water dispenser + potted plant + cool office lighting
  const cooler = new THREE.Group();
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.45, 0.68), matte('#f1f5f9'));
  cBody.position.y = 0.72;
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.68, 14), matte('#7dd3fc', { transparent: true, opacity: 0.72 }));
  jug.position.y = 1.78;
  cooler.add(cBody, jug);
  cooler.position.set(4.6, 0, -7.0);

  const plant = makePottedPlant(1.15);
  plant.position.set(-4.8, 0, -7.0);

  const officeLight1 = new THREE.PointLight(0xe0f2fe, 2.8, 16, 1.2);
  officeLight1.position.set(0, 4.8, -1.2);
  const monitorGlow = new THREE.PointLight(0x60a5fa, 0.85, 6, 1.6);
  monitorGlow.position.set(0, 1.55, -2.5);

  group.add(floor, wallBack, wallL, wallR, ceiling, officeClock, cooler, plant, officeLight1, monitorGlow);
}

/**
 * 3) FULL-BLOWN HOME DINING & STUDY ROOM (Younger Siblings Studying + Tuition Envelope + Spinning Fan!)
 */
export function buildStudyDiningRoom(group) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.2, 14),
    matte('#ffffff', { map: makeTileTex('#e2d4be', '#d4c3aa', '#a49580', 5, 5) }),
  );
  floor.position.set(0, -0.1, -2.5);
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 0.3), matte('#f0e5d1'));
  wallBack.position.set(0, 3, -6.2);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 14), matte('#e5d7be'));
  wallL.position.set(-5.6, 3, -1.5);
  const wallR = wallL.clone();
  wallR.position.x = 5.6;

  // Kitchen cabinets + fridge in background so it screams "Filipino family home"!
  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.4, 1.1), matte('#7c573c'));
  counter.position.set(-1.4, 0.7, -5.5);
  const upperCab = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.2, 0.75), matte('#8c6345'));
  upperCab.position.set(-1.4, 3.4, -5.65);
  const fridge = new THREE.Mesh(new RoundedBoxGeometry(1.55, 3.2, 1.3, 2, 0.08), matte('#dbe4ee'));
  fridge.position.set(3.2, 1.6, -5.35);
  const fridgeSplit = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.05, 1.32), matte('#94a3b8'));
  fridgeSplit.position.set(3.2, 2.25, -5.35);
  // Rice cooker on kitchen counter
  const rc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.34, 14), matte('#f8fafc'));
  rc.position.set(-2.2, 1.58, -5.4);
  const rcBand = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.08, 14), matte('#e11d48'));
  rcBand.position.set(-2.2, 1.56, -5.4);

  // Wooden dining/study table with table runner + books + open notebooks + TUITION envelope!
  const tblTop = new THREE.Mesh(new RoundedBoxGeometry(4.0, 0.14, 2.1, 2, 0.04), matte('#6b442a'));
  tblTop.position.set(0, 1.22, -2.5);
  const runner = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.02, 0.65), matte('#d97706'));
  runner.position.set(0, 1.30, -2.5);
  [[-1.75, -1.65], [1.75, -1.65], [-1.75, -3.35], [1.75, -3.35]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.22, 0.14), matte('#4e301c'));
    leg.position.set(lx, 0.61, lz);
    group.add(leg);
  });

  // Open notebooks, textbooks, tuition bill!
  const nbL = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.48), matte('#f8fafc'));
  nbL.position.set(-0.95, 1.31, -2.25);
  nbL.rotation.y = 0.12;
  const nbR = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.48), matte('#fef9c3'));
  nbR.position.set(0.85, 1.31, -2.30);
  nbR.rotation.y = -0.15;
  ['#2563eb', '#dc2626', '#16a34a'].forEach((bc, bi) => {
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.60), matte(bc));
    bk.position.set(0.05, 1.34 + bi * 0.085, -2.65);
    bk.rotation.y = (bi - 1) * 0.18;
    group.add(bk);
  });
  const envTex = makeSignTex('TUITION', 'DUE TODAY', '#fef2f2', '#dc2626', '#dc2626');
  const tuitionEnv = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.38), new THREE.MeshBasicMaterial({ map: envTex }));
  tuitionEnv.rotation.x = -Math.PI / 2;
  tuitionEnv.position.set(0.0, 1.315, -1.92);

  // Dining chairs
  [-1.0, 0.9].forEach((cx) => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.72), matte('#5c3a23'));
    seat.position.set(cx, 0.72, -3.55);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.95, 0.1), matte('#5c3a23'));
    back.position.set(cx, 1.22, -3.88);
    group.add(seat, back);
  });

  // Electric Stand Fan (animated blades!)
  const fan = new THREE.Group();
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.1, 14), matte('#1e3a5f'));
  const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.85, 10), matte('#cbd5e1'));
  fPole.position.y = 0.95;
  const fCage = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 8, 20), matte('#94a3b8'));
  fCage.position.set(0, 2.0, 0.08);
  const fanBlades = new THREE.Group();
  fanBlades.position.set(0, 2.0, 0.05);
  for (let i = 0; i < 3; i++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.03), matte('#38bdf8'));
    bl.position.set(Math.cos((i * 2 * Math.PI) / 3) * 0.18, Math.sin((i * 2 * Math.PI) / 3) * 0.18, 0);
    bl.rotation.z = (i * 2 * Math.PI) / 3 + Math.PI / 2;
    fanBlades.add(bl);
  }
  fan.add(fBase, fPole, fCage, fanBlades);
  fan.position.set(-3.6, 0, -4.0);
  fan.rotation.y = 0.55;

  // Hanging warm pendant lamp
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.8, 8), matte('#1e293b'));
  cord.position.set(0, 5.1, -2.5);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.42, 16, 1, true), matte('#eab308', { side: THREE.DoubleSide }));
  shade.position.set(0, 4.15, -2.5);
  const warmPt = new THREE.PointLight(0xffd79a, 3.6, 15, 1.3);
  warmPt.position.set(0, 3.8, -2.1);

  group.add(
    floor, wallBack, wallL, wallR, counter, upperCab, fridge, fridgeSplit, rc, rcBand,
    tblTop, runner, nbL, nbR, tuitionEnv, fan, cord, shade, warmPt,
  );
  return { fanBlades };
}

/**
 * 4) FULL-BLOWN FILIPINO PAWNSHOP ("SANGLAAN") — Security Bars, Signage, Shelved Items, Detailed Laptop + Cash!
 */
export function buildPawnshopInterior(group) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.2, 12),
    matte('#ffffff', { map: makeTileTex('#d8dce2', '#b9c2ce', '#7c8796', 5, 5) }),
  );
  floor.position.set(0, -0.1, -2.0);
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 0.3), matte('#e6dec8'));
  wallBack.position.set(0, 3, -5.2);
  const wallAccent = new THREE.Mesh(new THREE.BoxGeometry(12, 1.8, 0.34), matte('#166534'));
  wallAccent.position.set(0, 0.9, -5.18);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 12), matte('#d8d0ba'));
  wallL.position.set(-4.8, 3, -1.5);
  const wallR = wallL.clone();
  wallR.position.x = 4.8;

  // Big Glowing "SANGLAAN" Pawnshop Sign on Back Wall!
  const signFrame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 0.14), matte('#14532d'));
  signFrame.position.set(0, 4.25, -5.02);
  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 1.0),
    new THREE.MeshBasicMaterial({ map: makeSignTex('SANGLAAN', 'CASH • GADGETS • GOLD', '#14532d', '#fde047', '#facc15') }),
  );
  signFace.position.set(0, 4.25, -4.94);

  // Back display shelves filled with pawned items (guitar, watch boxes, cameras!)
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 0.65), matte('#4a3222'));
  shelf.position.set(-2.5, 2.1, -4.7);
  [1.45, 2.15, 2.85].forEach((sy, row) => {
    for (let k = 0; k < 4; k++) {
      const box = new THREE.Mesh(
        new RoundedBoxGeometry(0.45, 0.28, 0.36, 2, 0.03),
        matte(['#eab308', '#dc2626', '#1e293b', '#2563eb'][(row + k) % 4]),
      );
      box.position.set(-3.75 + k * 0.82, sy, -4.55);
      group.add(box);
    }
  });
  // Acoustic guitar leaning on right shelf!
  const gBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.18, 16), matte('#b45309'));
  gBody.rotation.x = Math.PI / 2;
  gBody.position.set(3.2, 1.6, -4.65);
  const gNeck = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 0.08), matte('#451a03'));
  gNeck.position.set(3.2, 2.55, -4.65);

  // Mahogany Pawnshop Counter + Security Bars + Glass Divider + Pass-Through Slot!
  const counter = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.55, 1.55), matte('#472d1f'));
  counter.position.set(0, 0.78, -1.65);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(8.35, 0.12, 1.65), matte('#d6c6b0'));
  counterTop.position.set(0, 1.58, -1.65);

  // Steel security bars on left/right with central customer pass-through opening!
  for (let bx = -3.4; bx <= 3.4; bx += 0.42) {
    if (Math.abs(bx) < 0.95) continue; // open pass-through window so laptop & faces are 100% clear!
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.5, 8), matte('#334155', { roughness: 0.5 }));
    bar.position.set(bx, 2.88, -1.72);
    group.add(bar);
  }
  const glassLeft = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.2, 0.06),
    new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.16, roughness: 0.3 }),
  );
  glassLeft.position.set(-2.3, 2.75, -1.72);
  const glassRight = glassLeft.clone();
  glassRight.position.x = 2.3;
  const barTop = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.14, 0.16), matte('#1e293b'));
  barTop.position.set(0, 4.10, -1.72);

  // Detailed Hero Laptop (animated group so Anak slides it across counter!)
  const laptop = new THREE.Group();
  const lapBase = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.07, 0.78, 2, 0.02), matte('#334155', { roughness: 0.6 }));
  const keyDeck = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.015, 0.42), matte('#0f172a'));
  keyDeck.position.set(0, 0.04, -0.06);
  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 0.18), matte('#475569'));
  trackpad.position.set(0, 0.04, 0.24);
  const lapLid = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.74, 0.05, 2, 0.02), matte('#1e293b', { roughness: 0.55 }));
  lapLid.position.set(0, 0.36, -0.37);
  lapLid.rotation.x = -0.18;
  const lapScr = new THREE.Mesh(new THREE.PlaneGeometry(1.00, 0.62), new THREE.MeshBasicMaterial({ map: makeMonitorTex('laptop') }));
  lapScr.position.set(0, 0.36, -0.335);
  lapScr.rotation.x = -0.18;
  laptop.add(lapBase, keyDeck, trackpad, lapLid, lapScr);
  laptop.position.set(0.0, 1.68, -1.30);

  // Stack of PHP 1000 Peso bills!
  const cashStack = new THREE.Group();
  const billTex = makeSignTex('₱1000', 'PILIPINAS', '#1d4ed8', '#dbeafe', '#93c5fd');
  for (let b = 0; b < 4; b++) {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.28), matte('#3b82f6'));
    bill.position.set(0, b * 0.028, 0);
    bill.rotation.y = (b - 1.5) * 0.07;
    cashStack.add(bill);
  }
  const topBill = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.26), new THREE.MeshBasicMaterial({ map: billTex }));
  topBill.rotation.x = -Math.PI / 2;
  topBill.position.y = 0.11;
  cashStack.add(topBill);
  cashStack.position.set(0.95, 1.66, -1.75);

  const pLight = new THREE.PointLight(0xffe0a3, 3.4, 14, 1.3);
  pLight.position.set(0, 4.1, -0.4);
  const backLight = new THREE.PointLight(0xd9f99d, 1.6, 10, 1.4);
  backLight.position.set(0, 3.6, -3.5);

  group.add(
    floor, wallBack, wallAccent, wallL, wallR, signFrame, signFace,
    shelf, gBody, gNeck, counter, counterTop, glassLeft, glassRight, barTop,
    laptop, cashStack, pLight, backLight,
  );
  return { laptop, cashStack };
}

/**
 * 5) FULL-BLOWN MALL BOUTIQUE / STORE (Bright Payday Shopping Spree!)
 */
export function buildMallStoreInterior(group) {
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.2, 16),
    matte('#ffffff', { map: makeTileTex('#efe8dc', '#e5dccb', '#c2b6a3', 6, 6) }),
  );
  floor.position.set(0, -0.1, -2.5);
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 0.3), matte('#f5efe6'));
  wallBack.position.set(0, 3.1, -6.5);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.2, 16), matte('#ebe1d2'));
  wallL.position.set(-5.8, 3.1, -1.5);
  const wallR = wallL.clone();
  wallR.position.x = 5.8;

  // Decorative wood wall slats behind checkout
  for (let sx = -4.5; sx <= 4.5; sx += 0.45) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.6, 0.12), matte('#b68b60'));
    slat.position.set(sx, 2.9, -6.30);
    group.add(slat);
  }

  // Bright "PAYDAY SALE!" boutique neon-matte banner!
  const saleSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 1.15),
    new THREE.MeshBasicMaterial({ map: makeSignTex('PAYDAY SALE', 'NEW ARRIVALS • 50% OFF', '#e11d48', '#ffffff', '#fde047') }),
  );
  saleSign.position.set(0, 4.35, -6.18);

  // Clothing Racks with Colorful Hanging Shirts!
  const makeClothingRack = (rx, rz, rotY = 0) => {
    const rk = new THREE.Group();
    const poleMat = matte('#1e293b', { roughness: 0.55 });
    const barTop = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 10), poleMat);
    barTop.rotation.z = Math.PI / 2;
    barTop.position.y = 2.15;
    [-1.25, 1.25].forEach((px) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.15, 10), poleMat);
      leg.position.set(px, 1.08, 0);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.85), poleMat);
      foot.position.set(px, 0.04, 0);
      rk.add(leg, foot);
    });
    const shirtCols = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#f8fafc', '#ec4899'];
    shirtCols.forEach((col, i) => {
      const sh = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.92, 0.58, 2, 0.04), matte(col));
      sh.position.set(-0.96 + i * 0.32, 1.62, 0);
      rk.add(sh);
    });
    rk.add(barTop);
    rk.position.set(rx, 0, rz);
    rk.rotation.y = rotY;
    group.add(rk);
  };
  makeClothingRack(-2.9, -4.4, 0.25);
  makeClothingRack(2.9, -4.4, -0.25);

  // Center sneaker & bag display pedestal
  const ped = new THREE.Mesh(new RoundedBoxGeometry(2.1, 1.05, 1.2, 2, 0.05), matte('#ffffff'));
  ped.position.set(0, 0.52, -4.8);
  const shoeBox1 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.26, 0.36), matte('#f97316'));
  shoeBox1.position.set(-0.48, 1.18, -4.75);
  shoeBox1.rotation.y = 0.2;
  const shoeBox2 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.26, 0.36), matte('#2563eb'));
  shoeBox2.position.set(0.45, 1.18, -4.82);
  shoeBox2.rotation.y = -0.3;

  const pL = makePottedPlant(1.2);
  pL.position.set(-4.4, 0, -5.6);
  const pR = makePottedPlant(1.2);
  pR.position.set(4.4, 0, -5.6);

  const brightSpot1 = new THREE.PointLight(0xfff1d6, 3.6, 18, 1.2);
  brightSpot1.position.set(0, 4.9, -1.8);
  const brightSpot2 = new THREE.PointLight(0xffe4c4, 2.2, 14, 1.3);
  brightSpot2.position.set(0, 4.2, -4.5);

  group.add(floor, wallBack, wallL, wallR, saleSign, ped, shoeBox1, shoeBox2, pL, pR, brightSpot1, brightSpot2);
}

/**
 * 6) FULL-BLOWN FILIPINO HOUSE FRONT PORCH (Hero Eviction / Rage Doorway right on the Night Street!)
 */
export function buildHouseFrontPorch(group) {
  const porch = new THREE.Group();

  // Concrete front yard pad & porch steps
  const yard = new THREE.Mesh(new THREE.BoxGeometry(10, 0.16, 6.2), matte('#7f8690'));
  yard.position.set(0, 0.08, -2.5);
  const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.45, 2.4), matte('#9ca3af'));
  porchFloor.position.set(0, 0.22, -4.4);
  const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 0.8), matte('#9ca3af'));
  step.position.set(0, 0.11, -2.9);

  // Two-story Filipino residential facade
  const wallLower = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.8, 1.8), matte('#d8cbb8'));
  wallLower.position.set(0, 1.9, -6.4);
  const wallUpper = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.2, 1.8), matte('#b8a894'));
  wallUpper.position.set(0, 5.4, -6.4);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.35, 3.4), matte('#374151'));
  roof.position.set(0, 3.85, -4.7);
  roof.rotation.x = 0.16;

  // Porch pillars + metal railings
  [-2.9, 2.9].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.4, 0.28), matte('#f1f5f9'));
    col.position.set(px, 2.1, -3.4);
    porch.add(col);
  });

  // WIDE-OPEN FRONT DOOR spilling warm golden interior light into the dark night!
  const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.85), new THREE.MeshBasicMaterial({ color: 0xffd180 }));
  doorGlow.position.set(0, 1.85, -5.48);
  const openDoor = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.82, 0.14), matte('#4e3222'));
  openDoor.position.set(1.22, 1.85, -4.92);
  openDoor.rotation.y = -0.85;
  const doorLight = new THREE.PointLight(0xffb85c, 4.2, 14, 1.3);
  doorLight.position.set(0, 2.8, -4.2);

  // Shuttered front windows flanking the door
  [-2.4, 2.4].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 0.12), new THREE.MeshBasicMaterial({ color: 0xffe0a3 }));
    win.position.set(wx, 2.2, -5.47);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 0.18), matte('#4e3222'));
    frame.position.set(wx, 2.92, -5.44);
    porch.add(win, frame);
  });

  // Front low concrete fence & open metal gate + potted plants
  [-3.8, 3.8].forEach((fx) => {
    const fence = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.25, 0.24), matte('#8e959e'));
    fence.position.set(fx, 0.62, -0.8);
    porch.add(fence);
  });
  const p1 = makePottedPlant(1.0);
  p1.position.set(-2.3, 0.44, -3.7);
  const p2 = makePottedPlant(1.0);
  p2.position.set(2.3, 0.44, -3.7);

  // Porch warm lantern
  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.28), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  lantern.position.set(-1.35, 3.15, -5.36);

  porch.add(yard, porchFloor, step, wallLower, wallUpper, roof, doorGlow, openDoor, doorLight, p1, p2, lantern);
  group.add(porch);
  return porch;
}
