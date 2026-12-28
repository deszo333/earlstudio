/**
 * Earl Studio (2.5D Mode) — Reusable PBR + Painted PH Prop Kit (E3_cinematic_mood_25d)
 *
 * Every prop obeys all locked studio invariants out of the box:
 *   - ZERO solid flat colors (always map + bumpMap via makeCanvasPBR / pbr_textures.js)
 *   - Framed portraits ALWAYS use drawLocked25DPortrait() (F-001) & tag userData.portraitProp
 *   - Windows ALWAYS enforce curtainZ >= mullionFrontZ + 0.025 (F-007)
 *   - Fences clamp height <= 1.40m when sightlineSafe === true (F-006)
 *   - Tables expose userData.surfaceY for spatial_guard_25d.placeOnTop() (F-008)
 *   - Watering can parents dropsGrp inside itself so droplets track hand-attached cans (F-007/F-008)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { RoundedBoxGeometry } from '../../../../../engine/web/vendor/RoundedBoxGeometry.js';
import { makeFabricMat, makeMetalMat, makeWoodMat } from '../../../../../engine/web/core/pbr_textures.js';
import { buildSteamSystem } from '../../../../../engine/web/core/story_fx.js';
import { drawLocked25DPortrait, LOCKED_PEOPLE_STYLE_ID } from './cutout_people_locked.js';
import { paintPHCutout } from './cutout_people_v2_ph.js';
import { buildLightPoolDecal, buildPracticalBulb, buildWindowLightShaft, makeCanvasPBR, makeConcreteMat, makeCurtainMat } from './env_25d_helpers.js';
import { makeContactAOShadow } from './lighting_engine_25d.js';

export function buildFramedPortrait({
  w = 0.66,
  h = 0.50,
  tiltX = 0,
  titleText = '',
  frameHex = 0x4b2f1d,
  subjects = [],
  drawBackdrop = null,
  mourningRibbon = false,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'real_framed_portrait';
  grp.userData.portraitProp = { usesLockedCutout: true, subjectCount: subjects.length, mourningRibbon: Boolean(mourningRibbon) };

  const frameWood = makeWoodMat(frameHex, 1.5, 1.5);
  const back = new THREE.Mesh(new RoundedBoxGeometry(w + 0.09, h + 0.09, 0.055, 2, 0.012), frameWood);
  back.name = 'photo_frame_border';
  back.castShadow = true;
  back.receiveShadow = true;
  grp.add(back);

  const photoMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#f5f1e6';
    ctx.fillRect(0, 0, cw, ch);
    const pad = 26;
    const pw = cw - pad * 2;
    const ph = ch - pad * 2 - (titleText ? 26 : 0);
    drawLocked25DPortrait(ctx, pad, pad, pw, ph, subjects, drawBackdrop);
    if (titleText) {
      ctx.fillStyle = '#473628';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(titleText, cw * 0.5, ch - 14);
    }
    ctx.strokeStyle = 'rgba(54, 34, 20, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(pad, pad, pw, ph);
    if (mourningRibbon) {
      // Authentic Filipino black cloth mourning ribbon draped diagonally across top-right corner!
      ctx.save();
      ctx.fillStyle = '#141316';
      ctx.beginPath();
      ctx.moveTo(cw - 145, 0);
      ctx.lineTo(cw - 85, 0);
      ctx.lineTo(cw, 85);
      ctx.lineTo(cw, 145);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  }, { w: 640, h: 496, roughness: 0.38, metalness: 0.02, bumpScale: 0.004 });

  const print = new THREE.Mesh(new THREE.PlaneGeometry(w, h), photoMat);
  print.name = 'photo_frame_print';
  print.position.z = 0.030;
  grp.add(print);
  grp.rotation.x = tiltX;
  return grp;
}

export function buildDetailedWindow({
  w = 1.6,
  h = 1.45,
  curtainBase = '#efeae0',
  curtainStripe = '#7fa6c4',
  lace = false,
  interiorGlow = false,
  glassAlpha = 0.36,
} = {}) {
  const wg = new THREE.Group();
  wg.name = 'detailed_window';
  const wood = makeWoodMat(0x5b3b24, 1.5, 1.5);
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.09, 0.16), wood); top.position.y = h * 0.5 + 0.04; wg.add(top);
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.10, 0.24), wood); bot.position.set(0, -h * 0.5 - 0.04, 0.04); wg.add(bot);
  const lx = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.14), wood); lx.position.x = -w * 0.5 - 0.04; wg.add(lx);
  const rx = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.14), wood); rx.position.x = w * 0.5 + 0.04; wg.add(rx);

  // Mullions half-depth = 0.04 -> front face at z = +0.04
  const mullionDepth = 0.08;
  const mullionFrontZ = mullionDepth * 0.5;
  const mv = new THREE.Mesh(new THREE.BoxGeometry(0.045, h, mullionDepth), wood); wg.add(mv);
  const mh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, mullionDepth), wood); wg.add(mh);

  const glassMat = makeCanvasPBR((ctx, cw, ch) => {
    const gg = ctx.createLinearGradient(0, 0, cw, ch);
    if (interiorGlow) {
      gg.addColorStop(0, '#ffd48a');
      gg.addColorStop(0.6, '#d99a48');
      gg.addColorStop(1, '#7a4b24');
    } else {
      gg.addColorStop(0, '#3a4f66');
      gg.addColorStop(0.5, '#1e2b3c');
      gg.addColorStop(1, '#141e2a');
    }
    ctx.fillStyle = gg; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.moveTo(0, ch * 0.25); ctx.lineTo(cw * 0.35, 0); ctx.lineTo(cw * 0.55, 0); ctx.lineTo(0, ch * 0.45); ctx.fill();
  }, { w: 256, h: 256, roughness: 0.18, emissive: interiorGlow ? 0xffa84d : 0x0a1420, emissiveIntensity: interiorGlow ? 0.65 : 0.1, transparent: true, opacity: interiorGlow ? 0.92 : glassAlpha, bumpScale: 0.002 });

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
  pane.name = 'window_glass_pane';
  pane.position.z = -0.02;
  wg.add(pane);

  // RATIONALE (F-007): guarantee curtainZ >= mullionFrontZ + 0.025 (zero z-fighting!)
  const curtainZ = mullionFrontZ + 0.025;
  const cMat = makeCurtainMat(curtainBase, curtainStripe, lace);
  const cLeft = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.34, h * 0.96), cMat);
  cLeft.position.set(-w * 0.33, 0, curtainZ);
  cLeft.name = 'window_curtain_L';
  const cRight = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.34, h * 0.96), cMat);
  cRight.position.set(w * 0.33, 0, curtainZ);
  cRight.name = 'window_curtain_R';
  wg.add(cLeft, cRight);
  wg.userData.curtains = [cLeft, cRight];
  wg.userData.curtainZ = curtainZ;
  wg.userData.mullionFrontZ = mullionFrontZ;
  wg.userData.isWindowProp = true;
  wg.userData.windowSize = { w, h };
  return wg;
}

export function buildSwingDoor({
  w = 1.36,
  h = 2.80,
  woodHex = 0x7c4a2d,
  knobHex = 0xd4af37,
  withRecess = true,
  recessDepth = 0.55,
  interiorTint = '#0b0f18',
  swingOut = true,
  hingeSide = 'left',
} = {}) {
  const root = new THREE.Group();
  root.name = 'swing_door';
  const frameMat = makeWoodMat(0x523422, 1.2, 2);
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.12, h + 0.14, 0.24), frameMat); jambL.position.set(-w * 0.5 - 0.06, (h + 0.14) * 0.5, 0.02); root.add(jambL);
  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.12, h + 0.14, 0.24), frameMat); jambR.position.set(w * 0.5 + 0.06, (h + 0.14) * 0.5, 0.02); root.add(jambR);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.14, 0.24), frameMat); lintel.position.set(0, h + 0.07, 0.02); root.add(lintel);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.20, 0.05, 0.26), makeConcreteMat('#8d867a', [2, 1]));
  sill.position.set(0, 0.025, 0.04); sill.receiveShadow = true; root.add(sill);

  // RATIONALE (F-010): Real dark interior vestibule recess behind every swing door
  // so opening the door reveals believable dark interior depth rather than flat exterior wall!
  if (withRecess) {
    const voidMat = makeCanvasPBR((ctx, cw, ch) => {
      const g = ctx.createLinearGradient(0, 0, 0, ch);
      g.addColorStop(0, '#04060a');
      g.addColorStop(0.55, interiorTint);
      g.addColorStop(1, '#0e1319');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);
      // Subtle interior floorboard / hallway depth hint at bottom
      ctx.fillStyle = 'rgba(255, 222, 168, 0.04)';
      ctx.fillRect(0, ch * 0.78, cw, ch * 0.22);
      ctx.strokeStyle = 'rgba(255, 224, 178, 0.06)';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, cw - 20, ch - 20);
    }, { w: 256, h: 512, roughness: 0.96, bumpScale: 0.004 });

    // Sit recess backing strictly at z = -0.02 for outward doors, or -recessDepth for inward doors
    const voidZ = swingOut ? -0.02 : -Math.max(0.44, recessDepth - 0.08);
    const backVoid = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.04, h + 0.02), voidMat);
    backVoid.name = 'door_interior_recess_void';
    backVoid.position.set(0, h * 0.5, voidZ);
    root.add(backVoid);

    const revealMat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.fillStyle = '#14110f'; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = 'rgba(255,230,190,0.05)'; ctx.fillRect(0, 0, cw * 0.25, ch);
    }, { w: 64, h: 256, roughness: 0.92, bumpScale: 0.005 });
    const revDepth = swingOut ? 0.16 : Math.abs(voidZ) + 0.10;
    const revCenterZ = swingOut ? 0.05 : voidZ * 0.5 + 0.03;
    const revL = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, revDepth), revealMat);
    revL.position.set(-w * 0.5 + 0.025, h * 0.5, revCenterZ); root.add(revL);
    const revR = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, revDepth), revealMat);
    revR.position.set(w * 0.5 - 0.025, h * 0.5, revCenterZ); root.add(revR);
    if (!swingOut) {
      const revTop = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, revDepth), revealMat);
      revTop.position.set(0, h - 0.025, revCenterZ); root.add(revTop);
    }
    root.userData.hasInteriorRecess = true;
    root.userData.recessDepth = recessDepth;
  } else {
    root.userData.hasInteriorRecess = false;
  }

  const isRightHinge = hingeSide === 'right';
  const dirSign = isRightHinge ? -1 : 1;
  const pivot = new THREE.Group();
  pivot.position.set(isRightHinge ? w * 0.5 : -w * 0.5, 0, 0.10);
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), makeWoodMat(woodHex, 1, 2));
  leaf.position.set(dirSign * w * 0.5, h * 0.5, 0);
  leaf.castShadow = true;
  leaf.receiveShadow = true;
  pivot.add(leaf);
  // Subtle recessed door panels for architectural craft
  const panelMat = makeWoodMat(woodHex - 0x0c0805, 1, 1);
  for (const py of [h * 0.28, h * 0.70]) {
    const pan = new THREE.Mesh(new THREE.BoxGeometry(w * 0.66, h * 0.28, 0.02), panelMat);
    pan.position.set(dirSign * w * 0.5, py, 0.045);
    pivot.add(pan);
  }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), makeMetalMat(knobHex, 0.3, 0.85));
  knob.position.set(dirSign * (w - 0.16), 1.18, 0.075);
  pivot.add(knob);
  root.add(pivot);

  root.userData.pivot = pivot;
  root.userData.doorWidth = w;
  root.userData.doorHeight = h;
  root.userData.openAngle = 0;
  root.userData.setOpenAngle = (rad) => {
    root.userData.openAngle = rad;
    // RATIONALE (F-010): outward swing (-rad for left hinge, +rad for right hinge) never slices through
    // interior recess or exterior wall, and inward swing opens cleanly into recessed vestibule when space allows.
    const a = Math.abs(rad);
    pivot.rotation.y = (swingOut ? -a : a) * dirSign;
  };
  return root;
}

export function buildTable({ w = 1.20, h = 0.88, d = 0.78, woodHex = 0x6b442a, runner = false, apron = true } = {}) {
  const grp = new THREE.Group();
  grp.name = 'table_25d';
  const tWood = makeWoodMat(woodHex, 1.5, 1.5);
  const topThick = 0.08;
  const top = new THREE.Mesh(new RoundedBoxGeometry(w, topThick, d, 2, 0.02), tWood);
  top.position.y = h;
  top.castShadow = true;
  top.receiveShadow = true;
  grp.add(top);

  if (apron) {
    // RATIONALE (F-008): subtle lower apron/shelf hides awkward glimpses between table legs
    const ap = new THREE.Mesh(new THREE.BoxGeometry(w - 0.14, 0.18, d - 0.14), makeWoodMat(woodHex - 0x0b0805, 1.5, 1));
    ap.position.y = h - 0.12;
    ap.castShadow = true;
    grp.add(ap);
  }
  const lxOff = w * 0.5 - 0.10;
  const lzOff = d * 0.5 - 0.09;
  for (const [lx, lz] of [[-lxOff, -lzOff], [lxOff, -lzOff], [-lxOff, lzOff], [lxOff, lzOff]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, h - 0.02, 0.08), tWood);
    leg.position.set(lx, (h - 0.02) * 0.5, lz);
    leg.castShadow = true;
    grp.add(leg);
  }
  let topY = h + topThick * 0.5;
  if (runner) {
    const rMesh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.014, d * 0.58), makeFabricMat(0xdfd3be, 0xb8a388, 2, 2));
    rMesh.position.y = topY + 0.007;
    rMesh.receiveShadow = true;
    grp.add(rMesh);
    topY += 0.014;
  }
  grp.userData.surfaceY = topY;
  return grp;
}

export function buildChair({ seatH = 0.52, woodHex = 0x5c3c24 } = {}) {
  const grp = new THREE.Group();
  grp.name = 'chair_25d';
  const mat = makeWoodMat(woodHex, 1.2, 1.2);
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.06, 0.52, 2, 0.015), mat);
  seat.position.y = seatH;
  seat.castShadow = true; seat.receiveShadow = true;
  grp.add(seat);
  for (const [lx, lz] of [[-0.22, -0.20], [0.22, -0.20], [-0.22, 0.20], [0.22, 0.20]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, seatH, 0.055), mat);
    leg.position.set(lx, seatH * 0.5, lz);
    leg.castShadow = true;
    grp.add(leg);
  }
  const back = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.52, 0.05, 2, 0.012), mat);
  back.position.set(0, seatH + 0.30, -0.23);
  back.castShadow = true;
  grp.add(back);
  grp.userData.surfaceY = seatH + 0.03;
  return grp;
}

export function buildFence({ length = 9.0, height = 1.32, style = 'picket', sightlineSafe = true } = {}) {
  const grp = new THREE.Group();
  grp.name = 'fence_25d';
  // RATIONALE (F-006): clamp height <= 1.40m whenever character faces appear behind it
  const effH = sightlineSafe ? Math.min(1.40, height) : height;
  const slatMat = makeWoodMat(style === 'plank' ? 0x4a3524 : 0x7a5b3e, 1, 2);
  if (style === 'picket') {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(length, 0.26, 0.24), makeConcreteMat('#9a9285', [5, 1]));
    foot.position.y = 0.13; foot.castShadow = true; foot.receiveShadow = true; grp.add(foot);
    const slatH = Math.max(0.4, effH - 0.34);
    for (let x = -length * 0.48; x <= length * 0.48; x += 0.34) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.20, slatH, 0.06), slatMat);
      slat.position.set(x, 0.26 + slatH * 0.5, 0); slat.castShadow = true; grp.add(slat);
    }
    const cap = new THREE.Mesh(new RoundedBoxGeometry(length, 0.08, 0.22, 2, 0.02), makeWoodMat(0x5b3f29, 4, 1));
    cap.position.y = 0.26 + slatH + 0.04; cap.castShadow = true; grp.add(cap);
    grp.userData.surfaceY = cap.position.y + 0.04;
  } else {
    for (let x = -length * 0.48; x <= length * 0.48; x += 0.36) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.30, effH, 0.07), slatMat);
      p.position.set(x, effH * 0.5, 0); p.castShadow = true; p.receiveShadow = true; grp.add(p);
    }
    for (const ry of [effH * 0.3, effH * 0.78]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.10, 0.09), makeWoodMat(0x3a281a, 4, 1));
      rail.position.set(0, ry, -0.05); grp.add(rail);
    }
    grp.userData.surfaceY = effH;
  }
  return grp;
}

export function buildWateringCan({ metalHex = 0xc6d4e2, roseHex = 0xd9a84e, withDrops = true } = {}) {
  const waterGrp = new THREE.Group();
  waterGrp.name = 'watering_can_25d';
  const bodyMat = makeMetalMat(metalHex, 0.32, 0.68);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.30, 14), bodyMat);
  body.rotation.z = -0.52;
  body.castShadow = true;
  waterGrp.add(body);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 16, Math.PI * 1.4), bodyMat);
  handle.position.set(-0.14, 0.06, 0);
  handle.rotation.z = 0.65;
  waterGrp.add(handle);

  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.048, 0.36, 10), bodyMat);
  spout.position.set(0.19, -0.02, 0);
  spout.rotation.z = -1.08;
  waterGrp.add(spout);

  const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.032, 0.05, 10), makeMetalMat(roseHex, 0.35, 0.72));
  rose.position.set(0.35, -0.10, 0);
  rose.rotation.z = -1.08;
  waterGrp.add(rose);

  // RATIONALE (F-007/F-008): parent droplets INSIDE waterGrp so they track the hand-attached can!
  const dropsGrp = new THREE.Group();
  dropsGrp.name = 'watering_drops_group';
  const drops = [];
  if (withDrops) {
    const dropMat = makeCanvasPBR((ctx, w, h) => {
      const dg = ctx.createRadialGradient(w * 0.5, h * 0.5, 2, w * 0.5, h * 0.5, w * 0.45);
      dg.addColorStop(0, 'rgba(230,248,255,0.95)');
      dg.addColorStop(1, 'rgba(120,198,245,0.2)');
      ctx.fillStyle = dg; ctx.fillRect(0, 0, w, h);
    }, { w: 64, h: 64, roughness: 0.15, emissive: 0x93d5f7, emissiveIntensity: 0.45, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 12; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), dropMat);
      d.userData.isPracticalLight = true;
      dropsGrp.add(d);
      drops.push(d);
    }
  }
  waterGrp.add(dropsGrp);
  waterGrp.userData.dropsGrp = dropsGrp;
  waterGrp.userData.updateDrops = (t) => {
    for (let i = 0; i < drops.length; i++) {
      const ph = (t * 2.3 + i / drops.length) % 1;
      drops[i].position.set(
        0.38 + ph * 0.42 - Math.sin(i) * 0.04,
        -0.12 - ph * ph * 0.95 + 0.08 * ph,
        Math.cos(i * 2.1) * 0.06,
      );
      const sc = 0.7 + ph * 0.45;
      drops[i].scale.set(sc, sc * 1.4, sc);
    }
  };
  return waterGrp;
}

export function buildSteamingMug({ bodyHex = '#ebe5d8', stripeHex = '#3e5f7c', withSteam = true } = {}) {
  const grp = new THREE.Group();
  grp.name = 'steaming_mug_25d';
  const mugMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = bodyHex; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = stripeHex; ctx.fillRect(0, h * 0.65, w, h * 0.35);
    ctx.fillStyle = '#5c3c24'; ctx.fillRect(0, 0, w, 14);
  }, { w: 128, h: 128, roughness: 0.32, bumpScale: 0.005 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.14, 14), mugMat);
  body.position.y = 0.07; body.castShadow = true; grp.add(body);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 6, 12, Math.PI * 1.3), mugMat);
  handle.position.set(0.075, 0.07, 0); handle.rotation.z = -Math.PI * 0.65; grp.add(handle);
  const steam = withSteam ? buildSteamSystem(grp, [0, 0.15, 0], { count: 8, height: 0.42 }) : null;
  if (steam) steam.update(0, 0); // Initialize steam strictly above mug rim so placeOnTop() measures ceramic base (never floats!)
  grp.userData.updateSteam = (t, rawU) => { if (steam) steam.update(t, rawU); };
  return grp;
}

export function buildWrappedGift({ w = 0.38, h = 0.34, d = 0.34, wrapHex = '#c9e0d4', ribbonHex = 0xb91c1c, tagText = "Para sa'yo :)" } = {}) {
  const grp = new THREE.Group();
  grp.name = 'wrapped_gift_25d';
  const wrapMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = wrapHex; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(84,132,110,0.28)';
    for (let y = 0; y < ch; y += 36) {
      for (let x = 0; x < cw; x += 36) {
        ctx.beginPath(); ctx.arc(x + ((y / 36) % 2) * 18, y + 18, 6, 0, Math.PI * 2); ctx.fill();
      }
    }
  }, { w: 256, h: 256, roughness: 0.72, bumpScale: 0.01 });
  const ribbonMat = makeFabricMat(ribbonHex, 0x8f1212, 1, 2);
  const box = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.02), wrapMat); box.position.y = h * 0.5; box.castShadow = true; grp.add(box);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(w + 0.03, 0.075, d + 0.03, 2, 0.015), wrapMat); lid.position.y = h - 0.01; lid.castShadow = true; grp.add(lid);
  const rA = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.05, 0.055), ribbonMat); rA.position.y = h * 0.51; grp.add(rA);
  const rB = new THREE.Mesh(new THREE.BoxGeometry(0.055, h + 0.05, d + 0.04), ribbonMat); rB.position.y = h * 0.51; grp.add(rB);
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 16), ribbonMat);
    loop.position.set(s * 0.06, h + 0.07, 0); loop.rotation.set(0.4, 0.2, s * 0.6); grp.add(loop);
  }
  if (tagText) {
    const tagMat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.fillStyle = '#faf3e0'; ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = '#a18666'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, cw - 12, ch - 12);
      ctx.fillStyle = '#291c14'; ctx.font = 'italic bold 32px Georgia, serif';
      ctx.textAlign = 'center'; ctx.fillText(tagText, cw * 0.52, ch * 0.58);
    }, { w: 256, h: 128, roughness: 0.85, bumpScale: 0.008 });
    const tag = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.010), tagMat);
    tag.position.set(w * 0.45, h * 0.82, d * 0.62); tag.rotation.set(-0.32, 0.22, -0.18); grp.add(tag);
  }
  return grp;
}

export function buildMovingBox({ w = 0.86, h = 0.66, d = 0.70, labelTop = 'FRAGILE', labelSub = 'BAHAY', tapeCol = '#d8b778' } = {}) {
  const mat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#b48756'; ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92,62,32,0.16)' : 'rgba(218,184,132,0.14)';
      ctx.fillRect((i * 53) % cw, (i * 97) % ch, 14 + (i % 24), 2);
    }
    ctx.fillStyle = tapeCol; ctx.globalAlpha = 0.72;
    ctx.fillRect(0, ch * 0.08, cw, 34); ctx.fillRect(cw * 0.44, 0, 56, ch * 0.42);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#2d1c10'; ctx.font = 'bold 46px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(labelTop, cw * 0.5, ch * 0.56);
    ctx.fillStyle = '#991b1b'; ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText(labelSub, cw * 0.5, ch * 0.68);
  }, { w: 512, h: 512, roughness: 0.90, bumpScale: 0.018 });
  const box = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.03), mat);
  box.name = `moving_box_${labelTop.toLowerCase()}`;
  box.castShadow = true; box.receiveShadow = true;
  box.userData.surfaceY = h;
  return box;
}

export function buildMailbox({ postH = 1.15, boxHex = 0x3b4856 } = {}) {
  const grp = new THREE.Group();
  grp.name = 'mailbox_25d';
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, postH, 0.11), makeWoodMat(0x4b3526, 1, 2));
  post.position.y = postH * 0.5; post.castShadow = true; grp.add(post);
  const box = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.24, 0.48, 2, 0.05), makeMetalMat(boxHex, 0.48, 0.65));
  box.position.y = postH + 0.08; box.castShadow = true; grp.add(box);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.07), makeMetalMat(0xb91c1c, 0.4, 0.4));
  flag.position.set(0.17, postH + 0.14, 0.04); grp.add(flag);
  return grp;
}

/**
 * Reusable readable handheld story props: 'letter' | 'phone' | 'id_card' | 'note'.
 */
export function buildReadableProp({
  kind = 'letter',
  title = 'PAALALA',
  body = 'Mag-ingat sa gabi.',
  accentHex = '#991b1b',
} = {}) {
  const isPhone = kind === 'phone';
  const w = isPhone ? 0.14 : (kind === 'id_card' ? 0.20 : 0.26);
  const h = isPhone ? 0.26 : (kind === 'id_card' ? 0.13 : 0.30);
  const d = isPhone ? 0.024 : 0.014;
  const mat = makeCanvasPBR((ctx, cw, ch) => {
    if (isPhone) {
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(14, 24, cw - 28, ch - 48);
      ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 28px Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(title, cw * 0.5, ch * 0.36);
      ctx.fillStyle = '#f8fafc'; ctx.font = '22px Arial, sans-serif';
      ctx.fillText(body, cw * 0.5, ch * 0.54);
    } else {
      ctx.fillStyle = kind === 'note' ? '#fef3c7' : '#f7f1e3';
      ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = accentHex; ctx.lineWidth = 8; ctx.strokeRect(8, 8, cw - 16, ch - 16);
      ctx.fillStyle = accentHex; ctx.font = 'bold 34px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(title, cw * 0.5, ch * 0.32);
      ctx.fillStyle = '#291c14'; ctx.font = '24px Georgia, serif';
      ctx.fillText(body, cw * 0.5, ch * 0.58);
      ctx.fillStyle = 'rgba(41,28,20,0.28)';
      ctx.fillRect(cw * 0.16, ch * 0.72, cw * 0.68, 6);
      ctx.fillRect(cw * 0.16, ch * 0.80, cw * 0.50, 6);
    }
  }, {
    w: 256,
    h: isPhone ? 420 : 256,
    roughness: isPhone ? 0.25 : 0.88,
    emissive: isPhone ? 0x224466 : 0x000000,
    emissiveIntensity: isPhone ? 0.55 : 0,
    bumpScale: 0.005,
  });
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.006), mat);
  mesh.name = `readable_${kind}`;
  mesh.castShadow = true;
  return mesh;
}

/**
 * Reusable house-number or name plaque with framed metal/enamel border.
 * Harvested from EP02 Pt 2 (v4 Asset Promotion).
 */
export function buildHousePlaque({
  text = '24',
  bgHex = '#1e293b',
  fgHex = '#f8e6a0',
  w = 0.56,
  h = 0.34,
  d = 0.05,
} = {}) {
  const mat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = bgHex; ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = fgHex; ctx.lineWidth = 10; ctx.strokeRect(10, 10, cw - 20, ch - 20);
    ctx.fillStyle = fgHex; ctx.font = 'bold 118px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(text), cw * 0.5, ch * 0.52);
  }, { w: 256, h: 160, roughness: 0.55, metalness: 0.18, bumpScale: 0.01, clamp: true });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.name = `house_plaque_${text}`;
  mesh.castShadow = true;
  return mesh;
}

/**
 * Reusable textured garden shrub / bush cluster with optional tropical blossoms.
 * Harvested from EP02 Pt 2 (v4 Asset Promotion).
 */
export function buildShrub({
  scale = 1.0,
  flowerHex = null,
  baseHex = '#264f22',
  lightHex = '#396f30',
  darkHex = '#1a3817',
} = {}) {
  const g = new THREE.Group();
  g.name = 'garden_shrub';
  const leafMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 85; i++) {
      ctx.fillStyle = i % 2 === 0 ? lightHex : darkHex;
      ctx.beginPath(); ctx.ellipse((i * 53) % cw, (i * 89) % ch, 26, 14, i * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }, { w: 256, h: 256, roughness: 0.88, bumpScale: 0.025 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.32 * scale, 10, 8), leafMat);
    b.position.set(Math.cos(a) * 0.22 * scale, 0.28 * scale + (i % 2) * 0.12 * scale, Math.sin(a) * 0.18 * scale);
    b.scale.set(1.15, 0.85, 1.0);
    b.castShadow = true;
    g.add(b);
  }
  if (flowerHex) {
    const fMat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.fillStyle = flowerHex; ctx.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.20)';
        ctx.beginPath(); ctx.arc((i * 47) % cw, (i * 61) % ch, 12, 0, Math.PI * 2); ctx.fill();
      }
    }, { w: 128, h: 128, roughness: 0.78 });
    for (let i = 0; i < 5; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.06 * scale, 7, 6), fMat);
      f.position.set(Math.cos(i * 1.3) * 0.30 * scale, (0.34 + (i % 3) * 0.09) * scale, Math.sin(i * 1.3) * 0.22 * scale + 0.10 * scale);
      g.add(f);
    }
  }
  return g;
}

/**
 * Reusable sunny yard + PH house backdrop callback for buildFramedPortrait() / drawLocked25DPortrait().
 * Harvested from EP02 Pt 1 & Pt 2 (v4 Asset Promotion).
 */
export function makeYardPhotoBackdrop(bctx, bw, bh) {
  const sg = bctx.createLinearGradient(0, 0, 0, bh);
  sg.addColorStop(0, '#85b8e3');
  sg.addColorStop(0.58, '#cbe2f5');
  sg.addColorStop(0.59, '#79a857');
  sg.addColorStop(1, '#58823c');
  bctx.fillStyle = sg;
  bctx.fillRect(0, 0, bw, bh);
  bctx.fillStyle = '#e7d9bf';
  bctx.fillRect(bw * 0.14, bh * 0.34, bw * 0.72, bh * 0.26);
  bctx.fillStyle = '#a0523d';
  bctx.beginPath();
  bctx.moveTo(bw * 0.08, bh * 0.36);
  bctx.lineTo(bw * 0.5, bh * 0.18);
  bctx.lineTo(bw * 0.92, bh * 0.36);
  bctx.closePath();
  bctx.fill();
}

/**
 * Reusable horror/mystery window with one curtain panel missing, bare curtain rod, hanging brass rings,
 * pitch-black interior glass void, and guaranteed curtainZ >= mullionFrontZ + 0.025 (F-007).
 * Harvested from EP02 Pt 2 (v4 Asset Promotion).
 */
export function buildMissingCurtainWindow({
  w = 1.92,
  h = 1.56,
  missingSide = 'right', // 'right' | 'left'
  curtainBase = '#ddd6c8',
  curtainStripe = '#b8b0a0',
  lace = true,
  woodHex = 0x3a2a1e,
} = {}) {
  const wg = new THREE.Group();
  wg.name = 'missing_curtain_window';
  const wood = makeWoodMat(woodHex, 1.5, 1.5);
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.10, 0.16), wood); top.position.y = h * 0.5 + 0.05; wg.add(top);
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.26, 0.11, 0.24), wood); bot.position.set(0, -h * 0.5 - 0.05, 0.04); wg.add(bot);
  const lx = new THREE.Mesh(new THREE.BoxGeometry(0.10, h, 0.14), wood); lx.position.x = -w * 0.5 - 0.05; wg.add(lx);
  const rx = new THREE.Mesh(new THREE.BoxGeometry(0.10, h, 0.14), wood); rx.position.x = w * 0.5 + 0.05; wg.add(rx);

  const mv = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.08), wood); wg.add(mv);
  const mh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.08), wood); wg.add(mh);

  const voidMat = makeCanvasPBR((ctx, cw, ch) => {
    const g = ctx.createLinearGradient(0, 0, cw, ch);
    g.addColorStop(0, '#07090f');
    g.addColorStop(0.55, '#0b0e17');
    g.addColorStop(1, '#04050a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(170, 200, 240, 0.11)';
    ctx.beginPath(); ctx.moveTo(cw * 0.52, 0); ctx.lineTo(cw * 0.72, 0); ctx.lineTo(cw * 0.45, ch); ctx.lineTo(cw * 0.34, ch); ctx.fill();
  }, { w: 256, h: 256, roughness: 0.22, bumpScale: 0.002 });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), voidMat);
  pane.position.z = -0.02;
  wg.add(pane);

  const rodMat = makeMetalMat(0x8c7755, 0.42, 0.72);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, w + 0.12, 8), rodMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, h * 0.44, 0.078);
  wg.add(rod);

  const sPresent = missingSide === 'left' ? 1 : -1;
  const sBare = -sPresent;
  const curt = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.38, h * 0.94), makeCurtainMat(curtainBase, curtainStripe, lace));
  curt.position.set(sPresent * w * 0.30, -0.02, 0.068);
  curt.name = `remaining_curtain_${sPresent < 0 ? 'L' : 'R'}`;
  wg.add(curt);

  for (const frac of [0.12, 0.26, 0.40]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 12), rodMat);
    ring.position.set(sBare * w * frac, h * 0.43, 0.078);
    wg.add(ring);
  }
  wg.userData.remainingCurtain = curt;
  wg.userData.leftCurtain = curt;
  wg.userData.isWindowProp = true;
  wg.userData.windowSize = { w, h };
  return wg;
}

/**
 * Reusable textured kraft/paper gift bag (can sit on ground or attach to actor hand).
 * Harvested from EP02 Pt 2 (v4 Asset Promotion).
 */
export function buildGiftBag({
  w = 0.28,
  h = 0.34,
  d = 0.16,
  bagHex = '#c29b6c',
  badgeHex = '#991b1b',
} = {}) {
  const mat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = bagHex; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(72,48,26,0.18)';
    for (let i = 0; i < 80; i++) ctx.fillRect((i * 41) % cw, (i * 67) % ch, 12, 3);
    ctx.fillStyle = badgeHex; ctx.fillRect(cw * 0.35, ch * 0.35, cw * 0.30, ch * 0.22);
  }, { w: 128, h: 160, roughness: 0.90, bumpScale: 0.014 });
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.02), mat);
  mesh.name = 'kraft_gift_bag';
  mesh.castShadow = true;
  mesh.userData.surfaceY = h;
  return mesh;
}

/**
 * Reusable sightline-safe PH wrought-iron front gate with concrete pillars & flat cap surfaceY.
 * Exposes userData.pillarL, userData.pillarR, userData.capR (for placeOnTop note/prop placement!).
 * Harvested from EP02 Pt 2 (v4 Asset Promotion).
 */
export function buildWroughtIronGate({
  span = 2.64,
  pillarH = 1.42,
  railTopY = 1.12,
  pillarHex = '#6e685f',
  capHex = '#857e73',
  ironHex = 0x20262e,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'wrought_iron_gate';
  const safePillarH = Math.min(1.45, Math.max(0.95, pillarH));
  const halfSpan = span * 0.5;
  const ironMat = makeMetalMat(ironHex, 0.45, 0.72);
  const pillarMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = pillarHex; ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 450; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(30,28,25,0.14)' : 'rgba(225,220,210,0.12)';
      ctx.fillRect((i * 59) % cw, (i * 97) % ch, 6, 4);
    }
  }, { w: 256, h: 256, roughness: 0.92, bumpScale: 0.02 });
  const capMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = capHex; ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = 'rgba(30,28,25,0.12)'; ctx.fillRect((i * 47) % cw, (i * 79) % ch, 8, 5);
    }
  }, { w: 128, h: 128, roughness: 0.90, bumpScale: 0.016 });

  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.42, safePillarH, 0.42), pillarMat);
  pillarL.position.set(-halfSpan, safePillarH * 0.5, 0);
  pillarL.castShadow = true; pillarL.receiveShadow = true;
  pillarL.name = 'gate_pillar_L';
  grp.add(pillarL);

  const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.42, safePillarH, 0.42), pillarMat);
  pillarR.position.set(halfSpan, safePillarH * 0.5, 0);
  pillarR.castShadow = true; pillarR.receiveShadow = true;
  pillarR.name = 'gate_pillar_R';
  grp.add(pillarR);

  const capL = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.08, 0.50), capMat);
  capL.position.set(-halfSpan, safePillarH + 0.04, 0);
  capL.userData.surfaceY = safePillarH + 0.08;
  capL.name = 'gate_pillar_cap_L';
  grp.add(capL);

  const capR = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.08, 0.50), capMat);
  capR.position.set(halfSpan, safePillarH + 0.04, 0);
  capR.userData.surfaceY = safePillarH + 0.08;
  capR.name = 'gate_pillar_cap_R';
  grp.add(capR);

  const innerW = Math.max(0.8, span - 0.38);
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.05, 0.05), ironMat);
  railTop.position.set(0, railTopY, 0); grp.add(railTop);
  const railBot = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.05, 0.05), ironMat);
  railBot.position.set(0, 0.22, 0); grp.add(railBot);

  const barH = Math.max(0.4, railTopY - 0.10);
  const barCount = Math.max(4, Math.floor(innerW / 0.28));
  for (let i = 0; i <= barCount; i++) {
    const bx = -innerW * 0.44 + (i / barCount) * (innerW * 0.88);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, barH, 6), ironMat);
    bar.position.set(bx, 0.22 + barH * 0.45, 0);
    grp.add(bar);
  }

  grp.userData = { pillarL, pillarR, capR, railTopY };
  return grp;
}

/**
 * Reusable PBR bedroom bed (frame, headboard, footboard, mattress, blanket, pillow).
 * Exposes `userData.surfaceY` for spatial_guard_25d.placeOnTop() / snapPropToSupport().
 */
export function buildBed({
  w = 1.48,
  l = 2.05,
  h = 0.54,
  frameHex = 0x5c3c24,
  blanketHex = '#6d8299',
  pillowHex = '#f1ece2',
  unmade = false,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'bed_25d';
  const wood = makeWoodMat(frameHex, 1.5, 1.5);

  const base = new THREE.Mesh(new RoundedBoxGeometry(w, 0.24, l, 2, 0.02), wood);
  base.position.y = 0.24; base.castShadow = true; base.receiveShadow = true; grp.add(base);
  const hb = new THREE.Mesh(new RoundedBoxGeometry(w + 0.06, 0.96, 0.10, 2, 0.02), wood);
  hb.position.set(0, 0.56, -l * 0.5 + 0.04); hb.castShadow = true; hb.receiveShadow = true; grp.add(hb);
  const fb = new THREE.Mesh(new RoundedBoxGeometry(w + 0.06, 0.42, 0.08, 2, 0.02), wood);
  fb.position.set(0, 0.29, l * 0.5 - 0.04); fb.castShadow = true; grp.add(fb);

  const mattMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#ebe6dc'; ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(130,120,108,0.22)'; ctx.lineWidth = 4;
    for (let y = 32; y < ch; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
  }, { w: 256, h: 256, roughness: 0.92, bumpScale: 0.015 });
  const matt = new THREE.Mesh(new RoundedBoxGeometry(w - 0.08, 0.22, l - 0.14, 2, 0.04), mattMat);
  matt.position.y = h - 0.08; matt.castShadow = true; matt.receiveShadow = true; grp.add(matt);

  const blMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = blanketHex; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 6; i++) ctx.fillRect(0, i * 44, cw, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let i = 0; i < 160; i++) ctx.fillRect((i * 59) % cw, (i * 83) % ch, 18, 4);
  }, { w: 256, h: 256, roughness: 0.94, bumpScale: 0.024 });
  const blanket = new THREE.Mesh(new RoundedBoxGeometry(w + 0.02, 0.09, l * (unmade ? 0.56 : 0.72), 3, 0.03), blMat);
  blanket.position.set(unmade ? 0.07 : 0, h + 0.03, l * (unmade ? 0.18 : 0.11));
  blanket.rotation.y = unmade ? -0.14 : 0;
  blanket.rotation.x = unmade ? 0.04 : 0;
  blanket.castShadow = true; blanket.receiveShadow = true;
  grp.add(blanket);

  const pilMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = pillowHex; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(120,112,102,0.12)';
    for (let i = 0; i < 60; i++) ctx.fillRect((i * 41) % cw, (i * 67) % ch, 16, 4);
  }, { w: 128, h: 128, roughness: 0.94, bumpScale: 0.014 });
  const pillow = new THREE.Mesh(new RoundedBoxGeometry(w * 0.52, 0.14, 0.42, 3, 0.06), pilMat);
  pillow.position.set(unmade ? -0.14 : 0, h + 0.08, -l * 0.31);
  pillow.rotation.y = unmade ? 0.18 : 0;
  pillow.castShadow = true; grp.add(pillow);

  grp.userData.surfaceY = h + 0.04;
  return grp;
}

/**
 * Reusable PBR indoor wooden staircase (risers, treads, handrail & balusters).
 * Exposes `userData.topY` and `userData.totalRun`.
 */
export function buildStairs({
  steps = 8,
  width = 1.65,
  stepH = 0.24,
  stepD = 0.32,
  woodHex = 0x5c3c24,
  railSide = 'left',
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'stairs_25d';
  const treadMat = makeWoodMat(woodHex, 1.5, 1.0);
  const riserMat = makeWoodMat(woodHex - 0x0e0a07, 1.5, 1.0);
  const totalH = steps * stepH;
  const totalRun = steps * stepD;

  for (let i = 0; i < steps; i++) {
    const sy = (i + 1) * stepH;
    const sz = -i * stepD;
    const riser = new THREE.Mesh(new THREE.BoxGeometry(width, sy, stepD), riserMat);
    riser.position.set(0, sy * 0.5, sz);
    riser.castShadow = true; riser.receiveShadow = true;
    grp.add(riser);
    const tread = new THREE.Mesh(new RoundedBoxGeometry(width + 0.06, 0.045, stepD + 0.06, 1, 0.01), treadMat);
    tread.position.set(0, sy + 0.015, sz + 0.02);
    tread.castShadow = true; tread.receiveShadow = true;
    grp.add(tread);
  }

  const sides = railSide === 'both' ? [-1, 1] : [railSide === 'left' ? -1 : 1];
  const railLen = Math.hypot(totalRun, totalH) + 0.2;
  for (const s of sides) {
    const rx = s * width * 0.46;
    for (let i = 0; i <= steps; i += 2) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.92, 0.065), riserMat);
      post.position.set(rx, i * stepH + 0.46, -i * stepD + stepD * 0.4);
      post.castShadow = true;
      grp.add(post);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, railLen), treadMat);
    rail.position.set(rx, totalH * 0.5 + 0.92, -totalRun * 0.5 + stepD * 0.4);
    rail.rotation.x = Math.atan2(totalH, totalRun);
    rail.castShadow = true;
    grp.add(rail);
  }

  grp.userData.topY = totalH;
  grp.userData.totalRun = totalRun;
  return grp;
}

/**
 * Reusable Hero Window Frame for Actors Watching From Inside (fixes F-012 permanently!):
 *   - Opaque recessed interior room backdrop behind the actor (no exterior wall bleed-through!)
 *   - Wide unobstructed center viewing aperture (NO face-bisecting vertical center mullion!)
 *   - Hardware THREE.Plane clipping (`userData.clipActorToWindow(actor)`) + opaque lower wall apron
 *     guaranteeing ZERO leaked skirt/legs/shoes below the sill!
 *   - Curtains strictly at curtainZ >= mullionFrontZ + 0.025 (F-007).
 */
export function buildWindowActorFrame({
  w = 1.84,
  h = 1.46,
  recessDepth = 0.72,
  frameHex = 0x4b3322,
  curtainBase = '#f4efe4',
  curtainStripe = '#c48f9c',
  lace = false,
  interiorHex = '#2a222d',
  apronWallHex = null,
  apronHeight = 1.25,
  withShutters = false,
  shutterHex = '#4f6258',
} = {}) {
  const wg = new THREE.Group();
  wg.name = 'window_actor_frame';
  const wood = makeWoodMat(frameHex, 1.5, 1.5);

  // 1. Opaque Recessed Dark/Warm Interior Room Backing (sits at z=+0.008 so it masks solid facade walls cleanly!)
  const roomMat = makeCanvasPBR((ctx, cw, ch) => {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, interiorHex);
    g.addColorStop(0.65, '#191420');
    g.addColorStop(1, '#0e0c14');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // Subtle warm indoor ambient bounce & bedroom shadow vignette
    const vg = ctx.createRadialGradient(cw * 0.5, ch * 0.45, 16, cw * 0.5, ch * 0.5, cw * 0.65);
    vg.addColorStop(0, 'rgba(255,220,175,0.12)');
    vg.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,235,205,0.05)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect((i * 59) % cw, (i * 97) % ch, 8, 5);
    }
  }, { w: 256, h: 256, roughness: 0.95, bumpScale: 0.01 });
  const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.04, h + 0.04), roomMat);
  backPlane.position.z = 0.008;
  backPlane.name = 'window_interior_recess';
  wg.add(backPlane);

  // Subtle side/top/bottom shadow frame depth reveals between backPlane (+0.008) and outer casing (+0.085)
  const revealD = 0.08;
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.05, h + 0.04, revealD), roomMat);
  sideL.position.set(-w * 0.5 + 0.01, 0, 0.045); wg.add(sideL);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.05, h + 0.04, revealD), roomMat);
  sideR.position.set(w * 0.5 - 0.01, 0, 0.045); wg.add(sideR);

  // 2. Outer Wooden Casing + Deep Sill + Upper Transom Only (ZERO center bar over actor's face!)
  // Actor stands cleanly at local z = +0.036 (in front of dark interior backPlane, behind sill/casing/curtains!)
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.11, 0.12), wood);
  topBar.position.set(0, h * 0.5 + 0.05, 0.075); wg.add(topBar);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.30, 0.12, 0.20), wood);
  sill.position.set(0, -h * 0.5 - 0.05, 0.105); wg.add(sill);
  const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(0.11, h, 0.12), wood);
  leftJamb.position.set(-w * 0.5 - 0.05, 0, 0.075); wg.add(leftJamb);
  const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(0.11, h, 0.12), wood);
  rightJamb.position.set(w * 0.5 + 0.05, 0, 0.075); wg.add(rightJamb);

  // High transom bar (well above actor's eyes!) — keeps classic PH window silhouette without splitting face
  const transom = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, 0.04), wood);
  transom.position.set(0, h * 0.35, 0.078); wg.add(transom);

  // 3. Widely Parted Curtains (strictly clear of transom z + wide center opening >= 56% of w!)
  const cMat = makeCurtainMat(curtainBase, curtainStripe, lace);
  const cW = w * 0.21;
  const cL = new THREE.Mesh(new THREE.PlaneGeometry(cW, h * 0.94), cMat);
  cL.position.set(-w * 0.5 + cW * 0.5 + 0.02, -0.01, 0.115); wg.add(cL);
  const cR = new THREE.Mesh(new THREE.PlaneGeometry(cW, h * 0.94), cMat);
  cR.position.set(w * 0.5 - cW * 0.5 - 0.02, -0.01, 0.115); wg.add(cR);

  // Optional decorative exterior shutters flanking frame
  if (withShutters) {
    const shMat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.fillStyle = shutterHex; ctx.fillRect(0, 0, cw, ch);
      for (let y = 20; y < ch - 16; y += 22) {
        ctx.fillStyle = 'rgba(15,22,18,0.34)'; ctx.fillRect(14, y, cw - 28, 8);
      }
    }, { w: 128, h: 256, roughness: 0.86, bumpScale: 0.024 });
    for (const sx of [-1, 1]) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.32, h + 0.06, 0.045), shMat);
      sh.position.set(sx * (w * 0.5 + 0.26), 0, 0.045);
      wg.add(sh);
    }
  }

  // Optional opaque stucco wall apron below sill (extra physical guard against limb leakage!)
  if (apronWallHex) {
    const apMat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.fillStyle = apronWallHex; ctx.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 400; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(30,28,24,0.12)' : 'rgba(255,250,240,0.10)';
        ctx.fillRect((i * 61) % cw, (i * 89) % ch, 6, 4);
      }
    }, { w: 256, h: 256, roughness: 0.92, bumpScale: 0.02 });
    const apron = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, apronHeight, 0.08), apMat);
    apron.position.set(0, -h * 0.5 - 0.10 - apronHeight * 0.5, 0.045);
    apron.name = 'window_lower_apron';
    wg.add(apron);
  }

  const _wPos = new THREE.Vector3();
  function getWorldSillY() {
    wg.updateMatrixWorld(true);
    wg.getWorldPosition(_wPos);
    return _wPos.y - h * 0.5;
  }

  function getActorSlotWorldPos(outVec = new THREE.Vector3()) {
    wg.updateMatrixWorld(true);
    wg.getWorldPosition(_wPos);
    return outVec.set(_wPos.x, _wPos.y - h * 0.5 - 0.56, _wPos.z + 0.036);
  }

  /**
   * Hardware-clip any cutout actor inside this window so ZERO skirt/legs/shoes can leak below sillY
   * or outside the left/right jambs! Requires renderer.localClippingEnabled = true.
   */
  function clipActorToWindow(actor) {
    if (!actor?.userData?.card?.material) return;
    wg.updateMatrixWorld(true);
    wg.getWorldPosition(_wPos);
    const sillY = _wPos.y - h * 0.5 + 0.01;
    const topY = _wPos.y + h * 0.5 - 0.01;
    const minX = _wPos.x - w * 0.5 + 0.03;
    const maxX = _wPos.x + w * 0.5 - 0.03;
    actor.userData.card.material.clippingPlanes = [
      new THREE.Plane(new THREE.Vector3(0, 1, 0), -sillY),
      new THREE.Plane(new THREE.Vector3(0, -1, 0), topY),
      new THREE.Plane(new THREE.Vector3(1, 0, 0), -minX),
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), maxX),
    ];
    actor.userData.clippedToWindow = wg.name;
    actor.userData.windowSillY = sillY;
  }

  wg.userData = {
    curtains: [cL, cR],
    isWindowProp: true,
    isWindowActorFrame: true,
    windowSize: { w, h },
    getWorldSillY,
    getActorSlotWorldPos,
    clipActorToWindow,
  };
  return wg;
}

/**
 * Reusable Complete Indoor 2-Story Stairwell Module (fixes F-012 dead-end dark stairwell!):
 * Includes dual-rail wooden staircase, elevated upper landing deck with balustrade, recessed
 * 2nd-floor wooden bedroom door (can open/crack ajar!), hallway chair-rail wall trim, and
 * calibrated warm upper stairwell wall sconce lighting!
 */
export function buildStairwellModule({
  steps = 8,
  width = 1.76,
  stepH = 0.24,
  stepD = 0.34,
  landingDepth = 1.35,
  woodHex = 0x5c3c24,
  doorOpenAngle = 0.28,
  withUpperSconce = true,
  sconceIntensity = 4.2,
  withRunner = false, // Default matte natural narra wood (ZERO red nightclub LED strips — fixes D19!)
  runnerHex = '#593d2b',
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'stairwell_module_25d';
  const totalH = steps * stepH;
  const totalRun = steps * stepD;
  const woodMat = makeWoodMat(woodHex, 1.5, 1.0);
  const darkWoodMat = makeWoodMat(woodHex - 0x0e0a07, 1.5, 1.0);

  // 1. Dual-handrail wooden stairs
  const stairs = buildStairs({ steps, width, stepH, stepD, woodHex, railSide: 'both' });
  grp.add(stairs);

  // Optional warm woven stair runner carpet down the center of the treads
  if (withRunner) {
    const runMat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.fillStyle = runnerHex; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#d4a359';
      ctx.fillRect(14, 0, 12, ch); ctx.fillRect(cw - 26, 0, 12, ch);
      for (let y = 0; y < ch; y += 16) {
        ctx.fillStyle = 'rgba(20,8,8,0.16)'; ctx.fillRect(0, y, cw, 3);
      }
    }, { w: 128, h: 256, roughness: 0.94, bumpScale: 0.018 });
    for (let i = 0; i < steps; i++) {
      const sy = (i + 1) * stepH;
      const sz = -i * stepD;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.54, 0.016, stepD + 0.04), runMat);
      strip.position.set(0, sy + 0.045, sz + 0.02);
      grp.add(strip);
    }
  }

  // 2. Elevated Upper Landing Deck + Supporting Under-Stair Bulkhead
  const landingCenterZ = -totalRun - landingDepth * 0.5 + stepD * 0.5;
  const landingDeck = new THREE.Mesh(new THREE.BoxGeometry(width + 1.85, 0.16, landingDepth), woodMat);
  landingDeck.position.set(0, totalH - 0.04, landingCenterZ);
  landingDeck.receiveShadow = true; landingDeck.castShadow = true;
  landingDeck.name = 'stairwell_upper_landing';
  grp.add(landingDeck);

  // Supporting timber columns & paneled under-landing fascia
  const bulkhead = new THREE.Mesh(new THREE.BoxGeometry(width + 1.80, totalH - 0.12, landingDepth - 0.08), darkWoodMat);
  bulkhead.position.set(0, (totalH - 0.12) * 0.5, landingCenterZ);
  bulkhead.receiveShadow = true;
  grp.add(bulkhead);

  // Upper landing safety balustrades flanking the stair opening
  const landingFrontZ = -totalRun + stepD * 0.5;
  for (const sx of [-1, 1]) {
    const segW = 0.88;
    const cx = sx * (width * 0.5 + segW * 0.5);
    const topR = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.07, 0.08), woodMat);
    topR.position.set(cx, totalH + 0.92, landingFrontZ); grp.add(topR);
    for (let b = 0; b < 4; b++) {
      const bx = cx - segW * 0.42 + (b / 3) * (segW * 0.84);
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.88, 0.045), darkWoodMat);
      bal.position.set(bx, totalH + 0.46, landingFrontZ); grp.add(bal);
    }
  }

  // 3. Recessed Full-Width 2nd-Floor Bedroom Doorway (>= 1.6x actor shoulder width + thick jambs/lintel — fixes D19!)
  const backZ = landingCenterZ - landingDepth * 0.5 + 0.08;
  const doorW = Math.max(1.32, width * 0.74);
  const topDoor = buildSwingDoor({
    w: doorW,
    h: 2.48,
    woodHex: 0x6b452e,
    knobHex: 0xd4af37,
    withRecess: true,
    swingOut: true,
    recessDepth: 0.72,
  });
  topDoor.position.set(0, totalH + 0.04, backZ);
  topDoor.userData.setOpenAngle(doorOpenAngle);
  topDoor.userData.doorWidth = doorW;
  topDoor.userData.hasProperJamb = true;
  topDoor.name = 'stairwell_upper_door';
  grp.add(topDoor);

  // 4. Warm Practical Upper Stairwell Wall Sconce (illuminates back wall, landing & ajar door!)
  let sconce = null;
  if (withUpperSconce) {
    sconce = buildPracticalBulb([1.22, totalH + 1.85, backZ + 0.24], {
      radius: 0.09,
      color: 0xffcf88,
      intensity: sconceIntensity,
      distance: 11.0,
      cordHeight: 0,
    });
    sconce.name = 'stairwell_upper_sconce';
    grp.add(sconce);
  }

  grp.userData = {
    stairs,
    landingDeck,
    topDoor,
    sconce,
    topY: totalH,
    totalRun: totalRun + landingDepth,
    update: (t) => sconce?.userData?.update?.(t),
  };
  return grp;
}

/**
 * Reusable wooden A-frame step ladder for attic/ceiling inspection & maintenance beats.
 */
export function buildStepLadder({
  height = 1.92,
  width = 0.64,
  rungs = 5,
  woodHex = 0x7c5432,
  metalHex = 0x4b5563,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'step_ladder_25d';
  const wood = makeWoodMat(woodHex, 1.5, 2.5);
  const darkWood = makeWoodMat(woodHex - 0x16100a, 1.5, 1.5);
  const metal = makeMetalMat(metalHex, 0.45, 0.72);
  const spread = height * 0.24;
  const legLen = Math.hypot(height, spread);
  const tilt = Math.atan2(spread, height);

  // Front climbing rails & back support rails
  for (const sx of [-1, 1]) {
    const fLeg = new THREE.Mesh(new THREE.BoxGeometry(0.065, legLen, 0.055), wood);
    fLeg.position.set(sx * width * 0.46, height * 0.5, spread * 0.5);
    fLeg.rotation.x = -tilt;
    fLeg.castShadow = true; fLeg.receiveShadow = true;
    grp.add(fLeg);

    const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.055, legLen, 0.048), darkWood);
    bLeg.position.set(sx * width * 0.44, height * 0.5, -spread * 0.5);
    bLeg.rotation.x = tilt;
    bLeg.castShadow = true; bLeg.receiveShadow = true;
    grp.add(bLeg);

    // Folding steel spreader hinges
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.028, spread * 1.15), metal);
    brace.position.set(sx * width * 0.45, height * 0.46, 0);
    grp.add(brace);
  }

  // Horizontal treads / steps on front side + rear cross-braces
  for (let i = 0; i < rungs; i++) {
    const frac = (i + 1) / (rungs + 1);
    const ry = frac * height;
    const rz = (1 - frac) * spread;
    const tread = new THREE.Mesh(new RoundedBoxGeometry(width * 0.94, 0.042, 0.13, 2, 0.008), wood);
    tread.position.set(0, ry, rz);
    tread.castShadow = true; tread.receiveShadow = true;
    grp.add(tread);

    if (i % 2 === 1) {
      const rBrace = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, 0.036, 0.036), darkWood);
      rBrace.position.set(0, ry, -rz);
      grp.add(rBrace);
    }
  }

  // Top cap platform + grounded Contact-AO shadow (fixes D04/D13!)
  const topCap = new THREE.Mesh(new RoundedBoxGeometry(width * 1.06, 0.058, 0.24, 2, 0.01), darkWood);
  topCap.position.set(0, height + 0.01, 0);
  topCap.castShadow = true; topCap.receiveShadow = true;
  grp.add(topCap);

  const ao = makeContactAOShadow(width * 0.68, spread * 1.38, 0.66);
  grp.add(ao);

  grp.userData.isAFrameLadder = true;
  grp.userData.surfaceY = height + 0.04;
  grp.userData.topRungY = ((rungs - 1) / (rungs + 1)) * height;
  grp.userData.standingRungY = ((rungs - 2) / (rungs + 1)) * height;
  return grp;
}

/**
 * Reusable Unified-Socket Handheld Flashlight (Engine v5 — fixes D16 backwards flashlight!).
 *
 * Rig contract:
 *  - Local origin (0,0,0) IS `gripSocket` (the dark knurled handle held in actor's hand).
 *  - Local `-Z` IS `emitterSocket.forward` (barrel -> bezel -> glowing lens -> volumetric cone -> SpotLight).
 *  - Call `userData.aimAt(worldTarget)` to aim the entire unified assembly cleanly toward any target;
 *    impossible for bulb and beam to ever point in opposite directions!
 */
export function buildFlashlight({
  length = 0.28,
  bodyHex = '#2a303a',
  beamLength = 4.6,
  beamRadius = 1.25,
  beamColor = 0xfff0cc,
  withBeam = true,
  spotIntensity = 6.8,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'handheld_flashlight_25d';

  const bodyMat = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = bodyHex;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(12,15,20,0.48)';
    for (let y = 20; y < h - 20; y += 12) ctx.fillRect(0, y, w, 4);
    ctx.fillStyle = 'rgba(220,230,245,0.24)';
    ctx.fillRect(0, h * 0.06, w, 12);
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(w * 0.42, h * 0.34, w * 0.16, h * 0.12);
  }, { w: 128, h: 256, roughness: 0.48, metalness: 0.38, bumpScale: 0.015 });

  // gripSocket sits at (0,0,0); barrel extends FORWARD along -Z to emitterSocket at (0,0,-length)
  const gripSocket = new THREE.Object3D();
  gripSocket.name = 'flashlight_grip_socket';
  grp.add(gripSocket);

  const emitterSocket = new THREE.Object3D();
  emitterSocket.name = 'flashlight_emitter_socket';
  emitterSocket.position.set(0, 0, -length * 0.85);
  grp.add(emitterSocket);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, length, 14), bodyMat);
  barrel.rotation.x = -Math.PI / 2;
  barrel.position.z = -length * 0.36; // Handle centered at gripSocket (z=0), front extends along -Z!
  barrel.castShadow = true;
  grp.add(barrel);

  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.030, 0.065, 16), bodyMat);
  bezel.rotation.x = -Math.PI / 2;
  bezel.position.z = -length * 0.85 - 0.025;
  bezel.castShadow = true;
  grp.add(bezel);

  const lensMat = new THREE.MeshBasicMaterial({ color: beamColor });
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.042, 14), lensMat);
  lens.position.z = -length * 0.85 - 0.060;
  lens.rotation.y = Math.PI; // Faces -Z (emitter forward!)
  lens.userData.allowEmissiveSolid = true;
  lens.userData.isPracticalLight = true;
  grp.add(lens);

  let beamCone = null;
  let spot = null;
  let spotTarget = null;
  if (withBeam) {
    const beamMat = makeCanvasPBR((ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(255,248,220,0.44)');
      grad.addColorStop(0.35, 'rgba(255,238,190,0.20)');
      grad.addColorStop(0.75, 'rgba(255,228,165,0.06)');
      grad.addColorStop(1, 'rgba(255,228,165,0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }, {
      w: 128, h: 256, roughness: 1.0, transparent: true, opacity: 0.72,
      emissive: beamColor, emissiveIntensity: 1.0, side: THREE.DoubleSide,
    });
    beamMat.depthWrite = false;
    beamMat.blending = THREE.AdditiveBlending;

    // Tip at z=0, opens outward along -Z from emitterSocket!
    const coneGeo = new THREE.ConeGeometry(beamRadius, beamLength, 20, 1, true);
    coneGeo.translate(0, -beamLength * 0.5, 0);
    coneGeo.rotateX(Math.PI / 2);
    beamCone = new THREE.Mesh(coneGeo, beamMat);
    beamCone.position.z = -0.058;
    beamCone.userData.allowEmissiveSolid = true;
    beamCone.userData.isPracticalLight = true;
    beamCone.name = 'flashlight_beam_cone';
    emitterSocket.add(beamCone);

    spot = new THREE.SpotLight(beamColor, spotIntensity, beamLength * 2.8, Math.PI / 4.8, 0.58, 1.05);
    spot.position.set(0, 0, -0.04);
    spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, 0, -beamLength);
    emitterSocket.add(spot, spotTarget);
    spot.target = spotTarget;
  }

  let isOnState = true;
  const _wGrip = new THREE.Vector3();
  const _wEmit = new THREE.Vector3();
  const _wTgt = new THREE.Vector3();
  const _wDir = new THREE.Vector3();

  grp.userData.isFlashlight = true;
  grp.userData.gripSocket = gripSocket;
  grp.userData.emitterSocket = emitterSocket;
  grp.userData.beamCone = beamCone;
  grp.userData.spot = spot;
  grp.userData.lens = lens;
  grp.userData.setOn = (on, intensityScale = 1.0) => {
    isOnState = Boolean(on);
    if (beamCone) beamCone.visible = isOnState;
    if (spot) spot.intensity = isOnState ? spotIntensity * intensityScale : 0;
    lensMat.color.setHex(isOnState ? beamColor : 0x2b3038);
  };
  grp.userData.aimAt = (worldTarget) => {
    const tVec = Array.isArray(worldTarget)
      ? new THREE.Vector3(worldTarget[0], worldTarget[1], worldTarget[2])
      : worldTarget;
    // Standard Three.js Object3D.lookAt points +Z toward target — point opposite so -Z (emitter) aims at target!
    grp.updateMatrixWorld(true);
    grp.getWorldPosition(_wGrip);
    const away = _wGrip.clone().multiplyScalar(2).sub(tVec);
    grp.lookAt(away);
    grp.updateMatrixWorld(true);
  };
  grp.userData.getEmitterTelemetry = () => {
    grp.updateMatrixWorld(true);
    gripSocket.getWorldPosition(_wGrip);
    emitterSocket.getWorldPosition(_wEmit);
    const bodyFwd = _wDir.subVectors(_wEmit, _wGrip).normalize().clone();
    let spotFwd = bodyFwd.clone();
    if (spotTarget) {
      spotTarget.getWorldPosition(_wTgt);
      spotFwd = _wTgt.clone().sub(_wEmit).normalize();
    }
    return {
      isOn: isOnState,
      gripWorldPos: _wGrip.clone(),
      emitterWorldPos: _wEmit.clone(),
      bodyForward: bodyFwd,
      spotForward: spotFwd,
      alignmentDot: Number(bodyFwd.dot(spotFwd).toFixed(4)),
    };
  };
  return grp;
}

/**
 * Reusable weathered stack of aged yellowed hand-drawn sketches / archived dossiers with
 * dog-eared curled top corner, charcoal smudges, & grounded Contact-AO shadow (fixes D18!).
 */
export function buildPaperStack({
  w = 0.42,
  d = 0.54,
  thickness = 0.16,
  sheets = 9,
  tintHex = '#d8c18b',
  weathered = true,
  withContactAO = true,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'weathered_paper_stack_25d';

  const paperMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = tintHex;
    ctx.fillRect(0, 0, cw, ch);
    if (weathered) {
      // Deep aged tea-stain mottling, dust & foxing blotches
      for (let i = 0; i < 620; i++) {
        const x = (i * 89 + ((i * i) % 137)) % cw;
        const y = (i * 127 + (i % 31) * 13) % ch;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(116,80,38,0.22)' : 'rgba(244,230,192,0.14)';
        ctx.fillRect(x, y, 4 + (i % 12), 2 + (i % 6));
      }
      // Darkened oxidized age-brown borders & dog-eared crease line
      const vig = ctx.createRadialGradient(cw * 0.5, ch * 0.5, cw * 0.18, cw * 0.5, ch * 0.5, cw * 0.66);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(0.68, 'rgba(104,70,32,0.22)');
      vig.addColorStop(1, 'rgba(66,42,18,0.56)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, cw, ch);

      // Subtle hand-drawn charcoal sketch smudges & bent corner crease on top sheet
      ctx.strokeStyle = 'rgba(34,28,22,0.42)';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(cw * 0.14, ch * 0.14, cw * 0.72, ch * 0.72);
      // Faint overhead bed & sketchy charcoal cross-hatching (matches downstairs sketches!)
      ctx.strokeStyle = 'rgba(34,28,22,0.34)';
      ctx.lineWidth = 1.8;
      for (let k = 0; k < 16; k++) {
        ctx.beginPath();
        ctx.moveTo(cw * (0.18 + (k % 5) * 0.08), ch * (0.20 + k * 0.036));
        ctx.lineTo(cw * (0.34 + (k % 4) * 0.12), ch * (0.26 + k * 0.035));
        ctx.stroke();
      }
      // Dog-eared folded corner shadow
      ctx.fillStyle = 'rgba(72,48,22,0.34)';
      ctx.beginPath();
      ctx.moveTo(cw - 44, ch);
      ctx.lineTo(cw, ch - 44);
      ctx.lineTo(cw, ch);
      ctx.closePath();
      ctx.fill();
    }
  }, { w: 256, h: 320, roughness: 0.96, bumpScale: 0.018 });

  const layerH = thickness / sheets;
  for (let i = 0; i < sheets; i++) {
    const yaw = ((i % 5) - 2) * 0.042 + Math.sin(i * 1.9) * 0.022;
    const ox = Math.sin(i * 2.3) * 0.018;
    const oz = Math.cos(i * 1.7) * 0.018;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, layerH * 0.94, d), paperMat);
    slab.position.set(ox, (i + 0.5) * layerH, oz);
    slab.rotation.y = yaw;
    slab.castShadow = true;
    slab.receiveShadow = true;
    grp.add(slab);
  }

  // Slightly curled loose top sheet resting crookedly on the dusty stack
  const curledTop = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.98, d * 0.98, 4, 4), paperMat);
  const posAttr = curledTop.geometry.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    if (vx > w * 0.25 && vy < -d * 0.25) posAttr.setZ(i, 0.026);
  }
  curledTop.geometry.computeVertexNormals();
  curledTop.rotation.x = -Math.PI / 2;
  curledTop.rotation.z = 0.06;
  curledTop.position.set(0.008, thickness + 0.006, 0.005);
  curledTop.receiveShadow = true;
  grp.add(curledTop);

  if (withContactAO) {
    const ao = makeContactAOShadow(w * 0.72, d * 0.72, 0.78);
    grp.add(ao);
  }

  grp.userData.surfaceY = thickness + 0.01;
  grp.userData.hasContactShadow = Boolean(withContactAO);
  return grp;
}

/**
 * Reusable recessed ceiling access hatch with organic multi-octave procedural water seepage stain
 * (ZERO geometric concentric ellipses — fixes D12!), real deep pitch-black attic cavity box with
 * roof joists inside (fixes D14!), and animated hinged plywood lid!
 *
 * Pair with `buildCeilingWithPortal()` so NO unbroken ceiling tiles ever span across the open hole.
 */
export function buildCeilingHatch({
  w = 1.28,
  d = 1.24,
  frameHex = 0x452d1b,
  stainIntensity = 0.95,
  openAngle = 0,
  cavityDepth = 1.55,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'ceiling_access_hatch_25d';
  const frameWood = makeWoodMat(frameHex, 1.5, 1.0);

  // 1. Deep pitch-black recessed attic cavity box extending UPWARD (+Y) above ceiling portal
  const voidMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#06070b';
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = 'rgba(20,24,34,0.22)';
      ctx.fillRect((i * 53) % cw, (i * 89) % ch, 14, 4);
    }
  }, { w: 256, h: 256, roughness: 0.99, side: THREE.BackSide, bumpScale: 0.01 });
  const voidBox = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, cavityDepth, d - 0.04), voidMat);
  voidBox.position.set(0, cavityDepth * 0.5, 0);
  voidBox.name = 'hatch_attic_void_cavity';
  grp.add(voidBox);

  // Dark silhouette attic rafters/joists visible deep INSIDE the open hatch cavity!
  const joistMat = makeWoodMat(0x1b1410, 1, 1);
  for (const jz of [-d * 0.22, d * 0.20]) {
    const joist = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.09, 0.08), joistMat);
    joist.position.set(0, 0.55, jz);
    grp.add(joist);
  }

  // 2. Outer perimeter recessed wooden hatch collar + casing molding
  const trimT = 0.095;
  const trimH = 0.085;
  const barN = new THREE.Mesh(new THREE.BoxGeometry(w + trimT * 2, trimH, trimT), frameWood);
  barN.position.set(0, -0.02, -d * 0.5 - trimT * 0.5);
  const barS = new THREE.Mesh(new THREE.BoxGeometry(w + trimT * 2, trimH, trimT), frameWood);
  barS.position.set(0, -0.02, d * 0.5 + trimT * 0.5);
  const barW = new THREE.Mesh(new THREE.BoxGeometry(trimT, trimH, d), frameWood);
  barW.position.set(-w * 0.5 - trimT * 0.5, -0.02, 0);
  const barE = new THREE.Mesh(new THREE.BoxGeometry(trimT, trimH, d), frameWood);
  barE.position.set(w * 0.5 + trimT * 0.5, -0.02, 0);
  for (const b of [barN, barS, barW, barE]) {
    b.castShadow = true; b.receiveShadow = true;
    grp.add(b);
  }

  // Procedural multi-octave organic water seepage noise helper (ZERO smooth geometric ellipses!)
  const fbmWater = (nx, ny) => {
    const h = (ix, iy) => {
      const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453;
      return n - Math.floor(n);
    };
    const vnoise = (x, y) => {
      const ix = Math.floor(x); const iy = Math.floor(y);
      const fx = x - ix; const fy = y - iy;
      const ux = fx * fx * (3 - 2 * fx);
      const uy = fy * fy * (3 - 2 * fy);
      const a = h(ix, iy); const b = h(ix + 1, iy);
      const c = h(ix, iy + 1); const e = h(ix + 1, iy + 1);
      return a + (b - a) * ux + (c - a) * uy + (a - b - c + e) * ux * uy;
    };
    return (
      0.52 * vnoise(nx * 2.2, ny * 2.2) +
      0.28 * vnoise(nx * 4.8 + 7.1, ny * 4.8 + 3.4) +
      0.14 * vnoise(nx * 9.6 + 13.2, ny * 9.6 + 9.7) +
      0.06 * vnoise(nx * 19.0 + 2.5, ny * 19.0 + 18.1)
    );
  };

  // 3. Water-damaged plywood hatch lid (with organic seepage, capillary edge-ring, mold & peeling cracks!)
  const lidMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#b9a88c';
    ctx.fillRect(0, 0, cw, ch);
    const img = ctx.getImageData(0, 0, cw, ch);
    const dd = img.data;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const ux = (x / cw) * 2 - 1;
        const uy = (y / ch) * 2 - 1;
        const n = fbmWater(ux + 2.4, uy + 1.8);
        const dist = Math.hypot((ux - 0.12) * 1.05, (uy + 0.08) * 1.15) - (n - 0.45) * 0.72;
        if (stainIntensity > 0 && dist < 0.78) {
          const i = (y * cw + x) * 4;
          const tide = Math.exp(-Math.pow((dist - 0.68) / 0.055, 2)); // dark capillary mineral tide-ring!
          const mold = n > 0.66 && dist < 0.52 ? (n - 0.66) * 2.4 : 0;
          const damp = Math.max(0, Math.min(1, (0.78 - dist) * 1.45)) * stainIntensity;
          const darken = Math.min(0.76, damp * 0.52 + tide * 0.34 * stainIntensity + mold * 0.35);
          dd[i] = Math.max(24, Math.round(dd[i] * (1 - darken) + 56 * darken * 0.55));
          dd[i + 1] = Math.max(18, Math.round(dd[i + 1] * (1 - darken) + 34 * darken * 0.45));
          dd[i + 2] = Math.max(12, Math.round(dd[i + 2] * (1 - darken) + 18 * darken * 0.32));
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    // Damp peeling paint cracks & rusted screw corners on plywood panel
    ctx.strokeStyle = 'rgba(32,20,10,0.68)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cw * 0.28, ch * 0.36); ctx.lineTo(cw * 0.44, ch * 0.52);
    ctx.lineTo(cw * 0.61, ch * 0.47); ctx.lineTo(cw * 0.72, ch * 0.62);
    ctx.stroke();
    ctx.fillStyle = 'rgba(24,18,14,0.75)';
    for (const [sx, sy] of [[28, 28], [cw - 28, 28], [28, ch - 28], [cw - 28, ch - 28]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
    }
  }, { w: 256, h: 256, roughness: 0.95, bumpScale: 0.028 });

  // Animated hinged ceiling lid pivoting upward/inward on -Z edge into the dark void
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.01, -d * 0.5);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.055, d - 0.04), lidMat);
  lid.position.set(0, 0, d * 0.5);
  lid.castShadow = true; lid.receiveShadow = true;
  lid.name = 'ceiling_hatch_lid';
  hinge.add(lid);
  grp.add(hinge);

  // 4. Organic creeping water-seepage stain decal AROUND the hatch (punched-out center so open hole stays 100% dark!)
  const haloW = w * 2.95;
  const haloD = d * 2.75;
  const haloMat = makeCanvasPBR((ctx, cw, ch) => {
    const img = ctx.createImageData(cw, ch);
    const dd = img.data;
    const holeHalfU = (w / haloW) * 0.96;
    const holeHalfV = (d / haloD) * 0.96;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const ux = (x / cw) * 2 - 1;
        const uy = (y / ch) * 2 - 1;
        // Punch clean transparent hole strictly matching hatch opening so stain NEVER occludes dark cavity!
        if (Math.abs(ux) < holeHalfU && Math.abs(uy) < holeHalfV) continue;

        const n = fbmWater(ux * 1.4 + 4.1, uy * 1.4 + 2.7);
        const lobeA = Math.hypot((ux - 0.14) * 1.05, (uy + 0.06) * 1.15);
        const lobeB = Math.hypot((ux + 0.28) * 1.35, (uy - 0.18) * 1.25);
        const dist = Math.min(lobeA, lobeB) - (n - 0.44) * 0.58;
        if (dist < 0.72) {
          const edgeMask = Math.max(0, Math.min(1, (0.72 - dist) * 6.5));
          const tide = Math.exp(-Math.pow((dist - 0.63) / 0.048, 2)); // organic capillary tide-ring!
          const speckles = (n > 0.65 && dist < 0.54) ? 0.35 : 0;
          const alpha = Math.min(0.92, (edgeMask * 0.62 + tide * 0.42 + speckles) * stainIntensity);
          const i = (y * cw + x) * 4;
          dd[i] = Math.round(78 - tide * 34 - speckles * 42);
          dd[i + 1] = Math.round(48 - tide * 24 - speckles * 30);
          dd[i + 2] = Math.round(22 - tide * 14 - speckles * 16);
          dd[i + 3] = Math.round(alpha * 255);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }, { w: 256, h: 256, roughness: 0.96, transparent: true, opacity: 0.96, bumpScale: 0.020 });
  haloMat.depthWrite = false;
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(haloW, haloD), haloMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.set(0, -0.012, 0);
  halo.name = 'ceiling_water_stain_halo';
  grp.add(halo);

  grp.userData.isCeilingHatch = true;
  grp.userData.hasPortalCutout = true;
  grp.userData.cavityDepthM = cavityDepth;
  grp.userData.hatchAperture = { w, d };
  grp.userData.hinge = hinge;
  grp.userData.openAngle = openAngle;
  grp.userData.setOpenAngle = (rad) => {
    const clamped = Math.max(0, rad);
    hinge.rotation.x = -clamped;
    grp.userData.openAngle = clamped;
  };
  grp.userData.setOpenAngle(openAngle);
  return grp;
}

/**
 * Reusable 4-Panel Ceiling with a REAL Punched-Through Rectangular Portal Cutout (fixes D14!).
 * Guarantees ZERO unbroken ceiling tiles can ever run across an open ceiling hatch or skylight.
 */
export function buildCeilingWithPortal({
  roomW = 10,
  roomD = 12,
  centerZ = 0.5,
  ceilingY = 3.45,
  portalX = 0,
  portalZ = -1.65,
  portalW = 1.28,
  portalD = 1.24,
  ceilingMat = null,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'ceiling_with_portal_25d';
  grp.userData.isCeiling = true;
  grp.userData.hasPortalCutout = true;
  grp.userData.portalRect = {
    minX: portalX - portalW * 0.5,
    maxX: portalX + portalW * 0.5,
    minZ: portalZ - portalD * 0.5,
    maxZ: portalZ + portalD * 0.5,
  };

  const mat = ceilingMat || makeConcreteMat('#b9a88c');
  const minX = -roomW * 0.5;
  const maxX = roomW * 0.5;
  const minZ = centerZ - roomD * 0.5;
  const maxZ = centerZ + roomD * 0.5;
  const pMinX = portalX - portalW * 0.5;
  const pMaxX = portalX + portalW * 0.5;
  const pMinZ = portalZ - portalD * 0.5;
  const pMaxZ = portalZ + portalD * 0.5;

  const addPanel = (x0, x1, z0, z1, name) => {
    const pw = x1 - x0;
    const pd = z1 - z0;
    if (pw <= 0.02 || pd <= 0.02) return;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd), mat);
    m.rotation.x = Math.PI / 2;
    m.position.set((x0 + x1) * 0.5, ceilingY, (z0 + z1) * 0.5);
    m.receiveShadow = true;
    m.userData.isCeiling = true;
    m.name = name;
    grp.add(m);
  };

  // 4 non-overlapping panels cleanly surrounding the punched rectangular portal!
  addPanel(minX, maxX, minZ, pMinZ, 'ceiling_panel_north');
  addPanel(minX, maxX, pMaxZ, maxZ, 'ceiling_panel_south');
  addPanel(minX, pMinX, pMinZ, pMaxZ, 'ceiling_panel_west');
  addPanel(pMaxX, maxX, pMinZ, pMaxZ, 'ceiling_panel_east');
  return grp;
}

/**
 * Reusable Filipino "FOR SALE / BAHAY NA IBINEBENTA" cardboard/plywood house sale placard
 * (communicates selling the ancestral home visually even with captions OFF!).
 */
export function buildForSaleSign({
  w = 0.72,
  h = 0.52,
  title = 'FOR SALE',
  sub = 'IBINEBENTA ANG BAHAY',
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'for_sale_sign_25d';
  const mat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#f2eadc';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 0, cw, ch * 0.56);
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, cw - 20, ch - 20);
    ctx.fillStyle = '#fffaf0';
    ctx.font = '900 84px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, cw * 0.5, ch * 0.39);
    ctx.fillStyle = '#1f2937';
    ctx.font = '800 32px "DejaVu Sans", sans-serif';
    ctx.fillText(sub, cw * 0.5, ch * 0.78);
    // Subtle weathering scuffs
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = 'rgba(84,62,38,0.08)';
      ctx.fillRect((i * 73) % cw, (i * 41) % ch, 8, 3);
    }
  }, { w: 512, h: 360, roughness: 0.88, bumpScale: 0.008 });
  const board = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.032, 2, 0.006), mat);
  board.position.y = h * 0.5;
  board.castShadow = true;
  board.receiveShadow = true;
  grp.add(board);
  grp.add(makeContactAOShadow(w * 0.52, 0.16, 0.62));
  return grp;
}

/**
 * Reusable faded rectangular wall dust outline + bare rusted nail where a framed photo
 * was taken down during packing (enforces cross-cut prop continuity — fixes D19!).
 */
export function buildEmptyWallNailMark({ w = 0.72, h = 0.54 } = {}) {
  const grp = new THREE.Group();
  grp.name = 'empty_wall_nail_mark_25d';
  const mat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(235, 224, 200, 0.24)';
    ctx.fillRect(14, 14, cw - 28, ch - 28);
    ctx.strokeStyle = 'rgba(42, 32, 24, 0.36)';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, cw - 28, ch - 28);
    // Bare rusted nail head + tiny downward shadow
    ctx.fillStyle = '#2d241e';
    ctx.beginPath();
    ctx.arc(cw * 0.5, 42, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(18,14,12,0.45)';
    ctx.fillRect(cw * 0.5 - 2, 48, 5, 16);
  }, { w: 256, h: 192, roughness: 0.95, transparent: true, opacity: 0.88, bumpScale: 0.006 });
  mat.depthWrite = false;
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  grp.add(mark);
  return grp;
}

/**
 * Reusable authentic Filipino glass-blade jalousie window with overcast/moonlit glass slats & wood frame.
 */
export function buildJalousieWindow({
  w = 1.56,
  h = 1.44,
  frameHex = 0x523622,
  slats = 10,
  skyHex = '#8ea2b8',
  skyDarkHex = '#4b5e75',
  nightMode = false,
} = {}) {
  const wg = new THREE.Group();
  wg.name = 'ph_jalousie_window_25d';
  const wood = makeWoodMat(frameHex, 1.5, 1.5);
  const metal = makeMetalMat(0x7c8590, 0.35, 0.72);

  // Outer timber frame & deep Filipino wooden sill
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.09, 0.16), wood); top.position.y = h * 0.5 + 0.04; wg.add(top);
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.11, 0.24), wood); bot.position.set(0, -h * 0.5 - 0.045, 0.04); wg.add(bot);
  const lx = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.15), wood); lx.position.x = -w * 0.5 - 0.04; wg.add(lx);
  const rx = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.15), wood); rx.position.x = w * 0.5 + 0.04; wg.add(rx);

  // Aluminum side louver tracks + crank handle
  for (const sx of [-1, 1]) {
    const track = new THREE.Mesh(new THREE.BoxGeometry(0.036, h - 0.04, 0.07), metal);
    track.position.set(sx * (w * 0.5 - 0.025), 0, 0.01);
    wg.add(track);
  }
  const crank = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.12, 0.06), metal);
  crank.position.set(w * 0.5 - 0.02, -h * 0.28, 0.06);
  wg.add(crank);

  // Back overcast/night exterior sky backing pane
  const backMat = makeCanvasPBR((ctx, cw, ch) => {
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, nightMode ? '#1c2b48' : skyHex);
    g.addColorStop(0.65, nightMode ? '#293d61' : skyDarkHex);
    g.addColorStop(1, nightMode ? '#18243a' : '#6c7c8c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // Faint distant tropical foliage / clouds silhouette
    ctx.fillStyle = nightMode ? 'rgba(12,18,30,0.45)' : 'rgba(225,235,244,0.22)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(cw * (0.14 + i * 0.16), ch * (nightMode ? 0.82 : 0.35 + (i % 2) * 0.14), 56, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }, {
    w: 256, h: 256, roughness: 0.45,
    emissive: nightMode ? 0x263c66 : 0x8da4ba,
    emissiveIntensity: nightMode ? 0.52 : 0.62,
    bumpScale: 0.004,
  });
  const backPane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, h - 0.04), backMat);
  backPane.position.z = -0.055;
  wg.add(backPane);

  // Individual angled frosted glass jalousie louver blades
  const bladeMat = makeCanvasPBR((ctx, cw, ch) => {
    const g = ctx.createLinearGradient(0, 0, cw, ch);
    g.addColorStop(0, nightMode ? 'rgba(130,165,215,0.42)' : 'rgba(235,244,252,0.52)');
    g.addColorStop(0.5, nightMode ? 'rgba(65,92,135,0.26)' : 'rgba(185,204,220,0.34)');
    g.addColorStop(1, nightMode ? 'rgba(155,185,230,0.38)' : 'rgba(240,248,255,0.48)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(0, ch - 6, cw, 6);
  }, { w: 256, h: 64, roughness: 0.22, transparent: true, opacity: 0.72, bumpScale: 0.003 });

  const bladeStep = (h - 0.08) / slats;
  const bladeMeshes = [];
  for (let i = 0; i < slats; i++) {
    const by = -h * 0.5 + 0.04 + (i + 0.5) * bladeStep;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(w - 0.09, bladeStep * 0.82, 0.012), bladeMat);
    blade.position.set(0, by, 0.005);
    blade.rotation.x = 0.28;
    wg.add(blade);
    bladeMeshes.push(blade);
  }
  wg.userData.blades = bladeMeshes;
  return wg;
}

/**
 * Reusable graphite/charcoal sketch sheet on aged yellowed paper.
 * Composites REAL locked H1_p1p4_bold character cutouts (`paintPHCutout`) through a charcoal/graphite
 * hatching shader pass — 100% F-001 compliant (`usesLockedCutout: true`)!
 */
export function buildSketchSheet({
  w = 0.78,
  h = 1.02,
  subjects = [],
  mode = 'sleeping_kids',
  detailLevel = 1.0,
  paperHex = '#e7d7b2',
  titleNote = '',
  withBedFrame = true,
} = {}) {
  const grp = new THREE.Group();
  grp.name = `graphite_sketch_${mode}`;
  grp.userData.portraitProp = { usesLockedCutout: true, subjectCount: subjects.length, mode };

  const mat = makeCanvasPBR((ctx, cw, ch) => {
    // 1. Aged yellowed paper base + organic stains & fibers
    ctx.fillStyle = paperHex;
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 950; i++) {
      const px = (i * 97 + ((i * i * 7) % 149)) % cw;
      const py = (i * 131 + (i % 53) * 19) % ch;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(128,96,54,0.12)' : 'rgba(255,250,235,0.14)';
      ctx.fillRect(px, py, 3 + (i % 9), 2 + (i % 4));
    }
    // Crease fold & aged vignette around paper border
    const vig = ctx.createRadialGradient(cw * 0.5, ch * 0.5, cw * 0.24, cw * 0.5, ch * 0.5, cw * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.75, 'rgba(116,84,44,0.14)');
    vig.addColorStop(1, 'rgba(72,48,22,0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, cw, ch);

    // 2. Hand-drawn graphite bed / room perspective lines (bird's-eye ceiling POV!)
    const pad = 44;
    if (withBedFrame) {
      ctx.save();
      ctx.strokeStyle = 'rgba(26,24,22,0.72)';
      ctx.lineWidth = 4;
      // Overhead perspective room walls converging inward toward bed
      ctx.beginPath();
      ctx.moveTo(pad, pad); ctx.lineTo(cw * 0.14, ch * 0.16);
      ctx.moveTo(cw - pad, pad); ctx.lineTo(cw * 0.86, ch * 0.16);
      ctx.moveTo(pad, ch - pad); ctx.lineTo(cw * 0.14, ch * 0.86);
      ctx.moveTo(cw - pad, ch - pad); ctx.lineTo(cw * 0.86, ch * 0.86);
      ctx.stroke();

      // Overhead bed frame & headboard
      ctx.lineWidth = 5;
      ctx.strokeRect(cw * 0.14, ch * 0.15, cw * 0.72, ch * 0.71);
      ctx.fillStyle = 'rgba(42,38,34,0.10)';
      ctx.fillRect(cw * 0.16, ch * 0.17, cw * 0.68, ch * 0.22);
      // Pillows drawn in shaky graphite
      ctx.lineWidth = 3.5;
      if (mode === 'sleeping_kids') {
        ctx.strokeRect(cw * 0.18, ch * 0.20, cw * 0.28, ch * 0.16);
        ctx.strokeRect(cw * 0.54, ch * 0.20, cw * 0.28, ch * 0.16);
      } else {
        ctx.strokeRect(cw * 0.22, ch * 0.18, cw * 0.56, ch * 0.22);
      }
      // Blanket fold lines across lower half
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cw * 0.14, ch * 0.52);
      ctx.quadraticCurveTo(cw * 0.50, ch * 0.47, cw * 0.86, ch * 0.54);
      ctx.moveTo(cw * 0.14, ch * 0.66);
      ctx.quadraticCurveTo(cw * 0.45, ch * 0.72, cw * 0.86, ch * 0.64);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Composite REAL H1_p1p4_bold characters into an offscreen buffer, convert to high-contrast charcoal/graphite!
    const scratch = document.createElement('canvas');
    scratch.width = 1024;
    scratch.height = 1536;
    const sctx = scratch.getContext('2d');

    const sketchLayer = document.createElement('canvas');
    sketchLayer.width = cw;
    sketchLayer.height = ch;
    const kctx = sketchLayer.getContext('2d');

    for (const subj of subjects) {
      sctx.clearRect(0, 0, 1024, 1536);
      paintPHCutout(sctx, LOCKED_PEOPLE_STYLE_ID, subj.opts || {}, {
        expr: 'sleep',
        sleeping: true,
        pose: 'idle',
        talk: 0,
        blink: 0,
        t: 0.15,
        ...(subj.state || {}),
      });
      const isChild = (subj.opts?.ageGroup === 'child') || (subj.opts?.role === 'bata');
      const srcX = 200;
      const srcY = isChild ? 570 : 370;
      const srcW = 624;
      const srcH = isChild ? 620 : 680;
      const sc = subj.scale ?? 0.58;
      const dw = cw * sc;
      const dh = dw * (srcH / srcW);
      const dx = (subj.cx ?? 0.5) * cw - dw * 0.5;
      const dy = (subj.cy ?? 0.48) * ch - dh * 0.5;
      kctx.drawImage(scratch, srcX, srcY, srcW, srcH, dx, dy, dw, dh);
    }

    // Transform composited H1 character pixels into gritty charcoal/graphite strokes on transparent layer
    const img = kctx.getImageData(0, 0, cw, ch);
    const d = img.data;
    const contrast = 1.25 + detailLevel * 0.65;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const idx = (y * cw + x) * 4;
        const a = d[idx + 3];
        if (a < 20) continue;
        const luma = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
        // Diagonal pencil hatching grain modulates midtones
        const hatch = (((x + y) % 7) < 2 || ((x - y + 1024) % 11) < 2) ? -22 : 10;
        let gVal = (luma - 128) * contrast + 118 + hatch;
        gVal = Math.max(16, Math.min(228, gVal));
        // Dark ink outlines & shadows stay rich charcoal, light skin becomes paper-blended shaded graphite
        const inkAlpha = Math.min(255, Math.round((1 - gVal / 245) * 255 * (0.76 + detailLevel * 0.24)));
        d[idx] = 28;
        d[idx + 1] = 25;
        d[idx + 2] = 24;
        d[idx + 3] = Math.round((a / 255) * inkAlpha);
      }
    }
    kctx.putImageData(img, 0, 0);
    ctx.drawImage(sketchLayer, 0, 0);

    // 4. Expressive diagonal graphite cross-hatching & frantic shadow strokes around the edges
    ctx.save();
    const strokes = Math.round(70 + detailLevel * 130);
    for (let i = 0; i < strokes; i++) {
      const side = i % 4;
      let sx; let sy;
      if (side === 0) { sx = 24 + ((i * 37) % (cw - 48)); sy = 20 + ((i * 19) % 110); }
      else if (side === 1) { sx = 24 + ((i * 43) % (cw - 48)); sy = ch - 130 + ((i * 23) % 110); }
      else if (side === 2) { sx = 18 + ((i * 17) % 95); sy = 30 + ((i * 59) % (ch - 60)); }
      else { sx = cw - 115 + ((i * 29) % 95); sy = 30 + ((i * 61) % (ch - 60)); }
      ctx.strokeStyle = `rgba(22,20,19,${(0.16 + (i % 4) * 0.07) * Math.min(1.2, detailLevel)})`;
      ctx.lineWidth = 1.5 + (i % 3) * 0.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 38 + (i % 34), sy + 26 + (i % 28));
      ctx.stroke();
    }

    // Subtle hand-scrawled date/note in corner if requested
    if (titleNote) {
      ctx.fillStyle = 'rgba(32,26,22,0.72)';
      ctx.font = 'italic 28px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(titleNote, cw - 36, ch - 30);
    }

    // Crisp graphite border
    ctx.strokeStyle = 'rgba(42,32,22,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, cw - 24, ch - 24);
    ctx.restore();
  }, { w: 768, h: 960, roughness: 0.92, bumpScale: 0.014, side: THREE.DoubleSide });

  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  sheet.name = 'graphite_sketch_plane';
  sheet.castShadow = true;
  sheet.receiveShadow = true;
  grp.add(sheet);

  grp.userData.sheet = sheet;
  return grp;
}

/**
 * Reusable Reciprocal Open Floor Entry Hatch (Engine v5 — promoted from EP03 attic!).
 * Includes framed floor opening, hinged propped wooden lid (opening clear of walking lane),
 * peeking top ladder rails/rung, glowing floor spill pool, upward light shaft, and optional
 * motivated warm PointLight illuminating emerging actors from below.
 */
export function buildFloorEntryHatch({
  w = 1.24,
  d = 1.12,
  frameHex = 0x47301e,
  ladderHex = 0x7c5332,
  lidSide = 'left', // 'left' | 'right' | 'back'
  glowHex = '#ffd28a',
  glowOpacity = 0.72,
  withUpLight = true,
  upLightIntensity = 5.4,
  upLightPos = [0.10, 1.04, 0.64],
  withShaft = true,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'floor_entry_hatch_25d';
  const hatchRimMat = makeWoodMat(frameHex, 2, 1);

  for (const [rx, rz, rw, rd] of [
    [0, -d * 0.5, w, 0.10],
    [0, d * 0.5, w, 0.10],
    [-w * 0.5 + 0.05, 0, 0.10, d - 0.06],
    [w * 0.5 - 0.05, 0, 0.10, d - 0.06],
  ]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.08, rd), hatchRimMat);
    rim.position.set(rx, 0.04, rz);
    rim.castShadow = true;
    rim.receiveShadow = true;
    grp.add(rim);
  }

  const openLid = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.055, d - 0.06), hatchRimMat);
  if (lidSide === 'right') {
    openLid.position.set(w * 0.78, 0.14, 0);
    openLid.rotation.z = -0.24;
  } else if (lidSide === 'back') {
    openLid.position.set(0, 0.42, -d * 0.68);
    openLid.rotation.x = -1.18;
  } else {
    openLid.position.set(-w * 0.78, 0.14, 0);
    openLid.rotation.z = 0.24;
  }
  openLid.castShadow = true;
  openLid.receiveShadow = true;
  grp.add(openLid);

  const hatchGlowPool = buildLightPoolDecal([0, 0.015, 0], { radius: Math.max(w, d) * 0.58, colorHex: glowHex, opacity: glowOpacity });
  grp.add(hatchGlowPool);

  const ladderTopMat = makeWoodMat(ladderHex, 1, 1);
  for (const sx of [-0.24, 0.24]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.42, 0.052), ladderTopMat);
    rail.position.set(sx, 0.19, -0.22);
    rail.rotation.x = 0.22;
    rail.castShadow = true;
    grp.add(rail);
  }
  const topRung = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.038, 0.09), ladderTopMat);
  topRung.position.set(0, 0.30, -0.19);
  topRung.castShadow = true;
  grp.add(topRung);

  let hatchUpLight = null;
  if (withUpLight) {
    hatchUpLight = new THREE.PointLight(0xffcb80, upLightIntensity, 6.8, 1.35);
    hatchUpLight.position.set(upLightPos[0], upLightPos[1], upLightPos[2]);
    grp.add(hatchUpLight);
  }

  let hatchShaft = null;
  if (withShaft) {
    hatchShaft = buildWindowLightShaft(1.45, 3.2, '#ffd696', 0.22);
    hatchShaft.position.set(0, 1.54, 0);
    hatchShaft.rotation.x = 0.14;
    hatchShaft.rotation.y = 0.18;
    grp.add(hatchShaft);
  }

  grp.userData = {
    openLid,
    hatchGlowPool,
    hatchUpLight,
    hatchShaft,
    update: (t) => {
      if (hatchShaft) hatchShaft.rotation.z = Math.sin(t * 0.65) * 0.02;
    },
  };
  return grp;
}

/**
 * Reusable Exposed Pitched Timber Roof Trusses & Collar Beams (Engine v5 — promoted from EP03!).
 * Gives attics, barns, bahay-kubo lofts, and abandoned warehouses architectural silhouette depth.
 */
export function buildPitchedAtticTrusses({
  zPositions = [-3.6, -2.0, -0.4, 1.2],
  spanWidth = 9.2,
  tieY = 3.65,
  rafterHeight = 4.3,
  rafterOffsetX = 2.55,
  rafterSlopeRad = 0.44,
  woodHex = 0x3b291c,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'pitched_attic_trusses_25d';
  const beamMat = makeWoodMat(woodHex, 2, 2);
  for (const bz of zPositions) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(spanWidth, 0.20, 0.20), beamMat);
    tie.position.set(0, tieY, bz);
    tie.castShadow = true;
    tie.receiveShadow = true;
    grp.add(tie);
    for (const sx of [-1, 1]) {
      const raf = new THREE.Mesh(new THREE.BoxGeometry(0.20, rafterHeight, 0.18), beamMat);
      raf.position.set(sx * rafterOffsetX, rafterHeight * 0.5, bz);
      raf.rotation.z = sx * rafterSlopeRad;
      raf.castShadow = true;
      raf.receiveShadow = true;
      grp.add(raf);
    }
  }
  return grp;
}

/**
 * Reusable Foreground Overhead Wooden Ceiling-Crack / Vent Slat Frame (Engine v5 — promoted from EP03!).
 * Frames steep ~70 deg top-down surveillance/voyeur POV cameras without obstructing center subjects.
 */
export function buildCeilingCrackPovFrame({
  woodHex = 0x1a120d,
  slats = null,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'ceiling_crack_pov_frame_25d';
  const crackTimber = makeWoodMat(woodHex, 2, 2);
  const spec = slats || [
    [-0.96, 3.05, -0.78, 0.34, 2.15, 0.95, 0.06],
    [0.96, 3.05, -0.78, 0.34, 2.15, 0.95, -0.06],
    [0.0, 3.44, -1.18, 2.35, 0.32, 0.95, 0.02],
    [0.0, 2.54, -0.32, 2.35, 0.34, 0.95, -0.025],
  ];
  for (const [cx, cy, cz, cw, ch, rx, rz] of spec) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.12), crackTimber);
    slat.position.set(cx, cy, cz);
    slat.rotation.set(rx, 0, rz);
    slat.castShadow = false;
    grp.add(slat);
  }
  return grp;
}

/**
 * Reusable Animated Spinning PH Bedroom Ceiling Fan (EP03 Pt 2+ / domestic interiors).
 * Exposes `userData.update(t, speed)` for pure `t`-driven parallel-safe rotation.
 */
export function buildCeilingFan({
  blades = 3,
  span = 1.24,
  dropH = 0.42,
  bladeHex = '#6c5a46',
  hubHex = 0x3b3d42,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'ceiling_fan_25d';
  const metalMat = makeMetalMat(hubHex, 0.55);
  const bladeMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = bladeHex;
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, (i / 16) * ch, cw, ch / 32);
    }
    ctx.fillStyle = 'rgba(20,16,14,0.22)';
    ctx.fillRect(0, 0, 28, ch);
  }, { w: 256, h: 64, roughness: 0.72, bumpScale: 0.01 });

  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.08, 12), metalMat);
  canopy.position.y = -0.04;
  grp.add(canopy);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, dropH, 8), metalMat);
  rod.position.y = -dropH * 0.5;
  grp.add(rod);

  const rotor = new THREE.Group();
  rotor.position.y = -dropH;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.09, 14), metalMat);
  hub.castShadow = true;
  rotor.add(hub);

  const bladeLen = span * 0.5 - 0.08;
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.rotation.y = a;
    const bMesh = new THREE.Mesh(new THREE.BoxGeometry(bladeLen, 0.018, 0.14), bladeMat);
    bMesh.position.set(0.10 + bladeLen * 0.5, 0, 0);
    bMesh.rotation.x = 0.12;
    bMesh.castShadow = true;
    arm.add(bMesh);
    rotor.add(arm);
  }
  grp.add(rotor);
  grp.userData.rotor = rotor;
  grp.userData.update = (t, speed = 2.6) => {
    rotor.rotation.y = t * speed;
  };
  return grp;
}

/**
 * Reusable Half-Empty Torn Plastic PH Sliced Bread Bag (`tasty`).
 * Exposes `userData.surfaceY`.
 */
/**
 * Reusable Handcrafted PH Sliced Bread Loaf in Torn Striped Bakery Plastic Bag (`tasty`).
 * Hero-quality: rounded golden-crust slices, exposed porous crumb, translucent crinkled bag, twist-tie & crumbs.
 */
export function buildTornBreadBag({
  w = 0.36,
  h = 0.17,
  d = 0.21,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'torn_bread_bag_25d';

  const crustMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#9c632b';
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(66,36,12,0.34)' : 'rgba(222,172,96,0.28)';
      ctx.fillRect((i * 47) % cw, (i * 83) % ch, 4 + (i % 7), 3 + (i % 5));
    }
  }, { w: 256, h: 128, roughness: 0.90, bumpScale: 0.022 });

  const crumbMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#f2e4c4';
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 420; i++) {
      const r = 1.2 + (i % 4) * 0.9;
      ctx.fillStyle = i % 4 === 0 ? 'rgba(182,148,96,0.32)' : 'rgba(222,196,144,0.26)';
      ctx.beginPath(); ctx.arc((i * 37) % cw, (i * 61) % ch, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#9c632b';
    ctx.lineWidth = 14;
    ctx.strokeRect(4, 4, cw - 8, ch - 8);
  }, { w: 128, h: 128, roughness: 0.94, bumpScale: 0.020 });

  const bagMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(248,246,238,0.34)';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(176,34,34,0.88)';
    ctx.fillRect(0, ch * 0.12, cw * 0.80, ch * 0.24);
    ctx.fillStyle = 'rgba(235,192,84,0.92)';
    ctx.fillRect(0, ch * 0.36, cw * 0.80, ch * 0.05);
    ctx.fillStyle = '#fef6dc';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TASTY', cw * 0.40, ch * 0.30);
    for (let i = 0; i < 18; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.48)' : 'rgba(210,204,190,0.26)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(i * 15, 0);
      ctx.quadraticCurveTo(i * 15 + 10, ch * 0.45, i * 15 - 6, ch);
      ctx.stroke();
    }
  }, { w: 256, h: 128, roughness: 0.24, transparent: true, opacity: 0.72, bumpScale: 0.015 });

  const sliceMats = [crumbMat, crumbMat, crustMat, crustMat, crustMat, crustMat];
  for (let s = 0; s < 6; s++) {
    const sl = new THREE.Mesh(new RoundedBoxGeometry(0.031, h * 0.82, d * 0.76, 2, 0.008), sliceMats);
    sl.position.set(-w * 0.32 + s * 0.033, h * 0.41, (s % 2 === 0 ? 0.003 : -0.002));
    sl.castShadow = true; sl.receiveShadow = true;
    grp.add(sl);
  }
  for (const [ox, oz, ry, rz] of [[w * 0.14, 0.02, 0.22, -0.34], [w * 0.28, -0.04, -0.36, -1.02]]) {
    const sl = new THREE.Mesh(new RoundedBoxGeometry(0.026, h * 0.78, d * 0.74, 2, 0.006), sliceMats);
    sl.position.set(ox, h * (rz < -0.6 ? 0.16 : 0.35), oz);
    sl.rotation.set(0.08, ry, rz);
    sl.castShadow = true; sl.receiveShadow = true;
    grp.add(sl);
  }
  const wrap = new THREE.Mesh(new RoundedBoxGeometry(w * 0.70, h * 0.96, d * 0.90, 2, 0.018), bagMat);
  wrap.position.set(-w * 0.12, h * 0.48, 0);
  wrap.receiveShadow = true;
  grp.add(wrap);
  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.092, 8), bagMat);
  knot.rotation.z = Math.PI * 0.5;
  knot.position.set(-w * 0.50, h * 0.42, 0);
  grp.add(knot);
  const twistTie = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.004, 6, 12), makeMetalMat(0xc83232, 0.55));
  twistTie.rotation.y = Math.PI * 0.5;
  twistTie.position.set(-w * 0.45, h * 0.42, 0);
  grp.add(twistTie);
  for (let c = 0; c < 10; c++) {
    const cr = new THREE.Mesh(new THREE.BoxGeometry(0.009 + (c % 3) * 0.004, 0.006, 0.009), crumbMat);
    cr.position.set(w * 0.16 + ((c * 37) % 100) * 0.0018, 0.004, -0.09 + ((c * 53) % 100) * 0.0018);
    cr.rotation.y = c * 0.7;
    grp.add(cr);
  }

  grp.userData.surfaceY = h;
  return grp;
}

/**
 * Reusable Hero Vintage Square PH Biscuit Tin (`biskwit`) — hollowed open rim, uneven cracker stacks,
 * tilted lid leaning beside tin & broken crumbs!
 */
export function buildBiscuitTin({
  w = 0.28,
  h = 0.22,
  d = 0.24,
  tinHex = '#8c2323',
  accentHex = '#e6c87a',
  lidOpen = true,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'biscuit_tin_25d';
  const tinMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = tinHex;
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,224,180,0.06)' : 'rgba(24,8,8,0.18)';
      ctx.fillRect((i * 41) % cw, (i * 67) % ch, 8 + (i % 10), 4);
    }
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, cw - 28, ch - 28);
    ctx.strokeStyle = 'rgba(72,48,18,0.65)';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, cw - 48, ch - 48);
    ctx.fillStyle = '#f8eed5';
    ctx.fillRect(34, ch * 0.28, cw - 68, ch * 0.42);
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 4;
    ctx.strokeRect(34, ch * 0.28, cw - 68, ch * 0.42);
    ctx.fillStyle = '#4c1d1d';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('BISKWIT', cw * 0.5, ch * 0.54);
    ctx.fillStyle = '#7c2d12';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('SODA CRACKERS', cw * 0.5, ch * 0.65);
  }, { w: 256, h: 192, roughness: 0.36, metalness: 0.52, bumpScale: 0.010 });

  const innerTinMat = makeMetalMat(0xb8bcc2, 0.38);
  const crackerMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#d9ad68';
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,244,210,0.22)' : 'rgba(138,88,32,0.22)';
      ctx.fillRect((i * 29) % cw, (i * 47) % ch, 4, 4);
    }
    ctx.fillStyle = '#7a4d20';
    for (let x = 18; x < cw; x += 24) {
      for (let y = 18; y < ch; y += 24) {
        ctx.beginPath(); ctx.arc(x, y, 3.8, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.strokeStyle = '#b47d3e'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, cw - 4, ch - 4);
  }, { w: 128, h: 128, roughness: 0.88, bumpScale: 0.016 });

  if (lidOpen) {
    const t = 0.012;
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), innerTinMat);
    base.position.y = t * 0.5; grp.add(base);
    const wN = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), tinMat);
    wN.position.set(0, h * 0.5, -d * 0.5 + t * 0.5);
    const wS = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), tinMat);
    wS.position.set(0, h * 0.5, d * 0.5 - t * 0.5);
    const wW = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), tinMat);
    wW.position.set(-w * 0.5 + t * 0.5, h * 0.5, 0);
    const wE = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), tinMat);
    wE.position.set(w * 0.5 - t * 0.5, h * 0.5, 0);
    for (const wall of [wN, wS, wW, wE]) { wall.castShadow = true; wall.receiveShadow = true; grp.add(wall); }
    for (const [rw, rd, rx, rz] of [
      [w + 0.008, 0.015, 0, -d * 0.5], [w + 0.008, 0.015, 0, d * 0.5],
      [0.015, d + 0.008, -w * 0.5, 0], [0.015, d + 0.008, w * 0.5, 0],
    ]) {
      const lip = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.012, rd), innerTinMat);
      lip.position.set(rx, h + 0.004, rz); grp.add(lip);
    }
    for (const [sx, sz, n] of [[-0.068, -0.052, 9], [0.066, -0.050, 5], [-0.062, 0.052, 7]]) {
      for (let i = 0; i < n; i++) {
        const cr = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.014, 0.088), crackerMat);
        cr.position.set(sx + Math.sin(i * 1.4) * 0.004, 0.02 + i * 0.017, sz + Math.cos(i * 1.1) * 0.003);
        cr.rotation.y = Math.sin(i * 2.1) * 0.08;
        cr.castShadow = true; cr.receiveShadow = true;
        grp.add(cr);
      }
    }
    const lid = new THREE.Mesh(new RoundedBoxGeometry(w + 0.014, 0.028, d + 0.014, 2, 0.008), tinMat);
    lid.position.set(w * 0.62, 0.062, 0.04);
    lid.rotation.set(0.08, 0.34, -0.64);
    lid.castShadow = true; grp.add(lid);
    for (const [cx, cz, ry, sc] of [[w * 0.24, d * 0.54, 0.4, 1], [-w * 0.22, d * 0.50, -0.3, 0.72], [0.02, d * 0.56, 1.1, 0.48]]) {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(0.065 * sc, 0.012, 0.052 * sc), crackerMat);
      cr.position.set(cx, 0.007, cz); cr.rotation.y = ry; grp.add(cr);
    }
  } else {
    const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.012), tinMat);
    body.position.y = h * 0.5; body.castShadow = true; body.receiveShadow = true; grp.add(body);
    const lid = new THREE.Mesh(new RoundedBoxGeometry(w + 0.014, 0.032, d + 0.014, 2, 0.008), tinMat);
    lid.position.y = h + 0.01; lid.castShadow = true; grp.add(lid);
  }
  grp.userData.surfaceY = h;
  return grp;
}

/**
 * Reusable Hero-Quality Ceramic Platter with Golden-Crispy PH Roast Chicken (`litsong manok`) —
 * sculpted glazed torso, tucked wing, crispy blistered skin, ragged shredded white breast meat,
 * exposed rib bone stubs, drumstick w/ knuckle cap, veined banana leaf & toyomansi saucer!
 */
export function buildRoastChickenPlatter({
  radius = 0.28,
  halfMissing = true,
  plateHex = '#ece6da',
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'roast_chicken_platter_25d';

  const plateMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = plateHex;
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = '#314c69';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cw * 0.5, ch * 0.5, cw * 0.44, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#7b8fa6';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cw * 0.5, ch * 0.5, cw * 0.37, 0, Math.PI * 2); ctx.stroke();
    if (halfMissing) {
      ctx.fillStyle = 'rgba(138,78,24,0.16)';
      ctx.beginPath(); ctx.ellipse(cw * 0.62, ch * 0.50, cw * 0.16, ch * 0.19, 0.2, 0, Math.PI * 2); ctx.fill();
    }
  }, { w: 256, h: 256, roughness: 0.22, bumpScale: 0.005 });

  const platterBase = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.78, 0.028, 28), plateMat);
  platterBase.scale.set(1.26, 1, 0.90);
  platterBase.position.y = 0.014;
  platterBase.castShadow = true; platterBase.receiveShadow = true;
  grp.add(platterBase);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.96, 0.016, 10, 32), plateMat);
  rim.rotation.x = Math.PI * 0.5;
  rim.scale.set(1.26, 0.90, 1);
  rim.position.y = 0.026;
  grp.add(rim);

  const leafMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#335922';
    ctx.fillRect(0, 0, cw, ch);
    for (let y = 0; y < ch; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(132,182,78,0.22)' : 'rgba(18,38,12,0.22)';
      ctx.fillRect(0, y, cw, 3);
    }
    ctx.fillStyle = 'rgba(148,186,88,0.55)';
    ctx.fillRect(0, ch * 0.47, cw, ch * 0.06);
    const e = ctx.createRadialGradient(cw * 0.5, ch * 0.5, cw * 0.28, cw * 0.5, ch * 0.5, cw * 0.56);
    e.addColorStop(0, 'rgba(0,0,0,0)');
    e.addColorStop(1, 'rgba(54,32,14,0.48)');
    ctx.fillStyle = e; ctx.fillRect(0, 0, cw, ch);
  }, { w: 256, h: 256, roughness: 0.42, bumpScale: 0.018 });
  const leaf = new THREE.Mesh(new THREE.PlaneGeometry(radius * 1.95, radius * 1.32, 8, 6), leafMat);
  const lp = leaf.geometry.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const px = lp.getX(i) / radius;
    const py = lp.getY(i) / radius;
    lp.setZ(i, Math.sin(px * 4.5 + py * 2.2) * 0.008 + Math.max(0, px * px * 0.014));
  }
  leaf.geometry.computeVertexNormals();
  leaf.rotation.x = -Math.PI * 0.5;
  leaf.position.y = 0.033;
  leaf.receiveShadow = true;
  grp.add(leaf);

  const roastMat = makeCanvasPBR((ctx, cw, ch) => {
    const bg = ctx.createLinearGradient(0, 0, 0, ch);
    bg.addColorStop(0, '#c26922');
    bg.addColorStop(0.45, '#8f3b10');
    bg.addColorStop(1, '#4d1b06');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 140; i++) {
      const r = 3 + (i % 13);
      ctx.fillStyle = i % 4 === 0 ? 'rgba(232,158,64,0.34)' : (i % 3 === 0 ? 'rgba(42,14,4,0.42)' : 'rgba(166,78,22,0.28)');
      ctx.beginPath(); ctx.arc((i * 53) % cw, (i * 37) % ch, r, 0, Math.PI * 2); ctx.fill();
    }
  }, { w: 256, h: 256, roughness: 0.30, metalness: 0.05, bumpScale: 0.032 });

  const meatMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#e8d4b4';
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(164,122,82,0.32)' : 'rgba(248,240,224,0.45)';
      ctx.fillRect(0, (i * 5) % ch, cw, 2 + (i % 2));
    }
    ctx.strokeStyle = '#6c2a0a'; ctx.lineWidth = 10; ctx.strokeRect(2, 2, cw - 4, ch - 4);
  }, { w: 128, h: 128, roughness: 0.68, bumpScale: 0.022 });

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.148, 22, 16, 0, halfMissing ? Math.PI : Math.PI * 2),
    roastMat
  );
  body.scale.set(1.28, 0.78, 0.94);
  body.position.set(halfMissing ? -0.025 : 0, 0.095, -0.01);
  body.rotation.y = Math.PI * 0.5;
  body.castShadow = true; body.receiveShadow = true;
  grp.add(body);

  const wing = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.048, 0.068, 2, 0.018), roastMat);
  wing.position.set(-0.105, 0.105, -0.075);
  wing.rotation.set(0.22, -0.35, -0.32);
  wing.castShadow = true; grp.add(wing);

  if (halfMissing) {
    const cutCore = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.128, 0.024, 16), meatMat);
    cutCore.scale.set(1.16, 1, 0.72);
    cutCore.rotation.z = Math.PI * 0.5;
    cutCore.position.set(-0.012, 0.095, -0.01);
    grp.add(cutCore);
    for (const [oy, oz, sx, sy] of [[0.118, -0.03, 0.05, 0.028], [0.072, 0.04, 0.06, 0.032], [0.092, -0.07, 0.04, 0.024]]) {
      const shred = new THREE.Mesh(new RoundedBoxGeometry(0.035, sy, sx, 2, 0.008), meatMat);
      shred.position.set(0.004, oy, oz); shred.rotation.set(oy * 3, oz * 4, 0.15);
      grp.add(shred);
    }
    const boneMat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.fillStyle = '#ede4d2'; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = 'rgba(138,108,78,0.28)'; ctx.fillRect(0, ch * 0.4, cw, ch * 0.2);
    }, { w: 64, h: 64, roughness: 0.48 });
    for (let r = 0; r < 3; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.005, 6, 12, Math.PI * 0.75), boneMat);
      rib.position.set(0.042 + r * 0.022, 0.068, -0.035 + r * 0.028);
      rib.rotation.set(0.45, Math.PI * 0.45, -0.35);
      grp.add(rib);
    }
    const bareBone = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.13, 8), boneMat);
    bareBone.position.set(0.135, 0.048, 0.055);
    bareBone.rotation.set(0.05, 0.52, 1.50);
    bareBone.castShadow = true; grp.add(bareBone);
    for (const side of [-1, 1]) {
      const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), boneMat);
      knuckle.position.set(0.135 + side * 0.055, 0.049, 0.055 - side * 0.032);
      grp.add(knuckle);
    }
  }
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.050, 0.16, 12), roastMat);
  drum.position.set(-0.088, 0.082, 0.105);
  drum.rotation.set(0.32, 0.28, 1.24);
  drum.castShadow = true; grp.add(drum);
  const drumCap = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), makeCanvasPBR((c, w2, h2) => {
    c.fillStyle = '#efe6d5'; c.fillRect(0, 0, w2, h2);
  }, { w: 32, h: 32, roughness: 0.5 }));
  drumCap.position.set(-0.020, 0.068, 0.145);
  grp.add(drumCap);

  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.022, 16), plateMat);
  saucer.position.set(-radius * 1.15, 0.011, 0.14);
  saucer.castShadow = true; saucer.receiveShadow = true; grp.add(saucer);
  const sauce = new THREE.Mesh(
    new THREE.CircleGeometry(0.056, 16),
    makeCanvasPBR((ctx, cw, ch) => {
      ctx.fillStyle = '#1f0e06'; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = 'rgba(218,162,72,0.34)'; ctx.beginPath(); ctx.arc(cw * 0.42, ch * 0.40, 12, 0, Math.PI * 2); ctx.fill();
    }, { w: 64, h: 64, roughness: 0.12 })
  );
  sauce.rotation.x = -Math.PI * 0.5;
  sauce.position.set(-radius * 1.15, 0.023, 0.14);
  grp.add(sauce);

  grp.userData.surfaceY = 0.04;
  return grp;
}

/**
 * Reusable Thick Rolled Insulation Foam Bundle (handheld two-hand carry prop).
 */
export function buildInsulationRoll({
  length = 0.88,
  radius = 0.21,
  foamHex = '#d89a9e',
  wrapHex = '#d6cfc4',
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'insulation_roll_25d';
  const swirlMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = foamHex;
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(130,68,72,0.58)';
    ctx.lineWidth = 8;
    const cx = cw * 0.5; const cy = ch * 0.5;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 10; a += 0.2) {
      const r = a * 3.8;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }, { w: 256, h: 256, roughness: 0.94, bumpScale: 0.025 });

  const sideMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = wrapHex;
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#263342';
    ctx.fillRect(0, ch * 0.42, cw, ch * 0.16);
    ctx.fillStyle = '#f8e6a0';
    ctx.font = 'bold 28px "DejaVu Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('INSULATION', cw * 0.5, ch * 0.53);
  }, { w: 256, h: 256, roughness: 0.86, bumpScale: 0.014 });

  const cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, length, 20),
    [sideMat, swirlMat, swirlMat]
  );
  cyl.rotation.z = Math.PI * 0.5;
  cyl.castShadow = true;
  cyl.receiveShadow = true;
  grp.add(cyl);
  grp.userData.surfaceY = radius;
  return grp;
}

/**
 * Reusable Heavy Dark-Iron Sliding Barrel Bolt Lock (for ceiling hatches, doors, sheds).
 * Exposes `userData.setLocked(u)` (`0 = open`, `1 = snapped shut`).
 */
export function buildMetalSlideBolt({
  scale = 1.0,
  plateHex = 0x3b4048,
  boltHex = 0x5c6470,
  open = true,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'metal_slide_bolt_25d';
  const plateMat = makeMetalMat(plateHex, 0.52);
  const boltMat = makeMetalMat(boltHex, 0.36);
  const screwMat = makeMetalMat(0x23262b, 0.65);

  const mainPlate = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.16, 0.024, 2, 0.005), plateMat);
  mainPlate.position.set(-0.08, 0, 0);
  mainPlate.castShadow = true; mainPlate.receiveShadow = true;
  grp.add(mainPlate);

  const keeperPlate = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.16, 0.024, 2, 0.005), plateMat);
  keeperPlate.position.set(0.28, 0, 0);
  keeperPlate.castShadow = true; keeperPlate.receiveShadow = true;
  grp.add(keeperPlate);

  // Corner mounting screws
  for (const [sx, sy] of [
    [-0.26, 0.052], [-0.26, -0.052], [0.10, 0.052], [0.10, -0.052],
    [0.28, 0.052], [0.28, -0.052],
  ]) {
    const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.016, 8), screwMat);
    sc.rotation.x = Math.PI * 0.5;
    sc.position.set(sx, sy, 0.014);
    grp.add(sc);
  }

  // Barrel guides + keeper loop
  for (const gx of [-0.18, 0.06, 0.28]) {
    const loop = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.048, 12), plateMat);
    loop.rotation.z = Math.PI * 0.5;
    loop.position.set(gx, 0, 0.030);
    grp.add(loop);
  }

  // Sliding steel rod + handle knob
  const rodGrp = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.44, 12), boltMat);
  rod.rotation.z = Math.PI * 0.5;
  rod.position.set(-0.08, 0, 0.030);
  rod.castShadow = true;
  rodGrp.add(rod);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.068, 10), boltMat);
  knob.rotation.x = Math.PI * 0.5;
  knob.position.set(-0.22, -0.032, 0.048);
  rodGrp.add(knob);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), boltMat);
  ball.position.set(-0.22, -0.062, 0.068);
  rodGrp.add(ball);
  grp.add(rodGrp);

  grp.scale.setScalar(scale);
  grp.userData.rodGrp = rodGrp;
  grp.userData.setLocked = (u) => {
    const c = Math.max(0, Math.min(1, u));
    rodGrp.position.x = c * 0.20;
    grp.userData.lockedAmount = c;
  };
  grp.userData.setLocked(open ? 0 : 1);
  return grp;
}

/**
 * Reusable Handheld Cordless Power Drill (grip-socket attached via `attachToActorHand`).
 */
export function buildPowerDrill({
  length = 0.26,
  bodyHex = 0xd99b26,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'power_drill_25d';
  const bodyMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = `#${bodyHex.toString(16).padStart(6, '0')}`;
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(20,22,26,0.65)';
    ctx.fillRect(0, ch * 0.72, cw, ch * 0.28);
    for (let x = 24; x < cw - 24; x += 22) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(x, 18, 8, 22);
    }
  }, { w: 256, h: 128, roughness: 0.45, bumpScale: 0.01 });
  const darkMat = makeMetalMat(0x23262d, 0.50);

  const housing = new THREE.Mesh(new RoundedBoxGeometry(length * 0.78, 0.095, 0.088, 2, 0.016), bodyMat);
  housing.position.set(0.03, 0.08, 0);
  housing.castShadow = true;
  grp.add(housing);
  const handle = new THREE.Mesh(new RoundedBoxGeometry(0.056, 0.145, 0.064, 2, 0.014), bodyMat);
  handle.position.set(-0.02, -0.02, 0);
  handle.rotation.z = 0.18;
  handle.castShadow = true;
  grp.add(handle);
  const battery = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.054, 0.082, 2, 0.010), darkMat);
  battery.position.set(-0.035, -0.10, 0);
  grp.add(battery);
  const chuck = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.038, 0.064, 12), darkMat);
  chuck.rotation.z = -Math.PI * 0.5;
  chuck.position.set(length * 0.52, 0.08, 0);
  grp.add(chuck);
  const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.11, 8), makeMetalMat(0x9ea7b4, 0.25));
  bit.rotation.z = -Math.PI * 0.5;
  bit.position.set(length * 0.52 + 0.08, 0.08, 0);
  grp.add(bit);
  return grp;
}

/**
 * Reusable Thin Curled Yellowed Paper Sheet (replaces thick wooden slab props for held sketches/letters!).
 * Features subtle curved edge geometry, aged foxing speckles & optional faint graphite bleed-through.
 */
export function buildCurledPaperSheet({
  w = 0.44,
  h = 0.56,
  paperHex = '#e6d3a5',
  curl = 0.032,
  withBackBleed = true,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'curled_paper_sheet_25d';
  const mat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = paperHex;
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 480; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(116,82,42,0.12)' : 'rgba(255,248,228,0.14)';
      ctx.fillRect((i * 53) % cw, (i * 97) % ch, 4 + (i % 6), 3);
    }
    const edge = ctx.createRadialGradient(cw * 0.5, ch * 0.5, cw * 0.26, cw * 0.5, ch * 0.5, cw * 0.72);
    edge.addColorStop(0, 'rgba(0,0,0,0)');
    edge.addColorStop(1, 'rgba(92,62,28,0.34)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, cw, ch);
  // Only show reverse hatch hint when subtle
  if (withBackBleed) {
      // Subtle ghostly reverse bleed-through suggesting a dark charcoal figure on the other side!
      ctx.fillStyle = 'rgba(38,30,24,0.12)';
      ctx.beginPath(); ctx.ellipse(cw * 0.5, ch * 0.48, cw * 0.16, ch * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(84,58,30,0.40)';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, cw - 16, ch - 16);
  }, { w: 256, h: 320, roughness: 0.94, bumpScale: 0.010, side: THREE.DoubleSide });

  const geo = new THREE.PlaneGeometry(w, h, 8, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i) / (w * 0.5);
    const py = pos.getY(i) / (h * 0.5);
    pos.setZ(i, curl * (px * px * 0.55 + Math.max(0, py) * py * 0.45) - curl * 0.25);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  grp.add(mesh);
  return grp;
}

/**
 * Reusable Hero Ceramic Plate with Layered Diagonal Toasted Sandwich & Glazed Roast Chicken Piece.
 */
export function buildSandwichPlate({
  radius = 0.19,
  plateHex = '#ece6da',
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'sandwich_plate_25d';
  const plateMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = plateHex; ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = '#334e6b'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cw * 0.5, ch * 0.5, cw * 0.43, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#8b99ab'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cw * 0.5, ch * 0.5, cw * 0.36, 0, Math.PI * 2); ctx.stroke();
  }, { w: 128, h: 128, roughness: 0.24, bumpScale: 0.004 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.72, 0.024, 24), plateMat);
  plate.position.y = 0.012; plate.castShadow = true; plate.receiveShadow = true; grp.add(plate);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.96, 0.010, 8, 24), plateMat);
  rim.rotation.x = Math.PI * 0.5; rim.position.y = 0.021; grp.add(rim);

  const toastMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#a3682e'; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#eed9ad'; ctx.fillRect(10, 10, cw - 20, ch - 20);
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = 'rgba(160,118,68,0.22)'; ctx.fillRect((i * 23) % cw, (i * 37) % ch, 4, 4);
    }
  }, { w: 128, h: 128, roughness: 0.90, bumpScale: 0.016 });
  const fillingMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#6c3818'; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(192,138,76,0.34)'; ctx.fillRect(8, 8, 48, 28);
  }, { w: 64, h: 64, roughness: 0.65 });
  const lettuceMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#4e7c30'; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(162,202,94,0.32)'; ctx.fillRect(0, 12, cw, 16);
  }, { w: 64, h: 64, roughness: 0.72 });

  // Stacked layered sandwich halves (bread -> lettuce -> dark roast filling -> bread)
  for (const [oy, rotY, ox] of [[0.032, 0.16, -0.032], [0.064, 0.42, -0.018]]) {
    const b1 = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.014, 0.11, 2, 0.004), toastMat);
    b1.position.set(ox, oy, 0.01); b1.rotation.y = rotY; b1.castShadow = true; grp.add(b1);
    const letL = new THREE.Mesh(new THREE.BoxGeometry(0.134, 0.006, 0.114), lettuceMat);
    letL.position.set(ox, oy + 0.009, 0.01); letL.rotation.y = rotY; grp.add(letL);
    const fill = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.008, 0.102), fillingMat);
    fill.position.set(ox, oy + 0.014, 0.01); fill.rotation.y = rotY; grp.add(fill);
    const b2 = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.014, 0.11, 2, 0.004), toastMat);
    b2.position.set(ox, oy + 0.022, 0.01); b2.rotation.y = rotY; b2.castShadow = true; grp.add(b2);
  }

  const chickMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#8b3a10'; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(222,148,58,0.42)'; ctx.fillRect(10, 10, 62, 42);
  }, { w: 128, h: 128, roughness: 0.34, bumpScale: 0.022 });
  const piece = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), chickMat);
  piece.scale.set(1.22, 0.72, 0.90); piece.position.set(0.072, 0.044, -0.024); piece.castShadow = true; grp.add(piece);

  grp.userData.surfaceY = 0.03;
  return grp;
}

/**
 * Reusable Glossy Viscous Black-Brown Liquid Droplet (ceiling leak / horror drip!).
 */
export function buildDarkDripDrop({ radius = 0.048, hex = 0x100c0a } = {}) {
  const mat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = `#${hex.toString(16).padStart(6, '0')}`;
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(220,218,215,0.40)';
    ctx.beginPath(); ctx.ellipse(cw * 0.35, ch * 0.30, cw * 0.14, ch * 0.10, -0.5, 0, Math.PI * 2); ctx.fill();
  }, { w: 64, h: 64, roughness: 0.12, metalness: 0.18 });
  const drop = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), mat);
  drop.scale.set(0.88, 1.45, 0.88);
  drop.name = 'dark_drip_drop_25d';
  drop.userData.allowEmissiveSolid = true;
  return drop;
}

/**
 * Reusable Animated Blooming Wet Dark Ceiling Stain w/ Cracked Bulging Plaster,
 * Optional Pushed-In Dark Monster Handprint Impression & Stretched Viscous Droplet!
 * Exposes `userData.setSpread(u)`.
 */
export function buildSpreadingCeilingStain({ w = 2.8, d = 2.8, showHandprint = true } = {}) {
  const grp = new THREE.Group();
  grp.name = 'spreading_ceiling_stain_25d';
  const mat = makeCanvasPBR((ctx, cw, ch) => {
    const img = ctx.createImageData(cw, ch);
    const dd = img.data;
    const hash = (x, y) => {
      const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    const vnoise = (x, y) => {
      const ix = Math.floor(x); const iy = Math.floor(y);
      const fx = x - ix; const fy = y - iy;
      const ux = fx * fx * (3 - 2 * fx); const uy = fy * fy * (3 - 2 * fy);
      return hash(ix, iy) * (1 - ux) * (1 - uy) + hash(ix + 1, iy) * ux * (1 - uy) + hash(ix, iy + 1) * (1 - ux) * uy + hash(ix + 1, iy + 1) * ux * uy;
    };
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const ux = (x / cw) * 2 - 1;
        const uy = (y / ch) * 2 - 1;
        const n = 0.50 * vnoise(ux * 3.8 + 3.1, uy * 3.8 + 1.9) + 0.30 * vnoise(ux * 8.5 + 7, uy * 8.5 + 2) + 0.20 * vnoise(ux * 18, uy * 18);
        const dist = Math.hypot(ux * 1.05, uy * 1.0) - (n - 0.46) * 0.56;
        if (dist < 0.78) {
          const edge = Math.max(0, Math.min(1, (0.78 - dist) * 5.8));
          const tide = Math.exp(-Math.pow((dist - 0.66) / 0.048, 2)); // dark capillary ring!
          const core = Math.exp(-dist * dist * 5.0);
          const alpha = Math.min(0.97, edge * 0.72 + tide * 0.38 + core * 0.42);
          const i = (y * cw + x) * 4;
          dd[i] = Math.round(12 + (1 - core) * 34 - tide * 14);
          dd[i + 1] = Math.round(8 + (1 - core) * 22 - tide * 10);
          dd[i + 2] = Math.round(6 + (1 - core) * 14 - tide * 6);
          dd[i + 3] = Math.round(Math.max(0, alpha) * 255);
        }
      }
    }
    ctx.putImageData(img, 0, 0);

    // Jagged sagging drywall cracks radiating outward across the damp stain!
    ctx.strokeStyle = 'rgba(8,6,6,0.92)';
    ctx.lineCap = 'round';
    const cracks = [
      [[0.50, 0.50], [0.42, 0.38], [0.34, 0.28], [0.22, 0.16]],
      [[0.50, 0.50], [0.60, 0.42], [0.72, 0.32], [0.84, 0.24]],
      [[0.50, 0.50], [0.44, 0.64], [0.36, 0.78], [0.28, 0.88]],
      [[0.50, 0.50], [0.62, 0.62], [0.76, 0.74]],
    ];
    for (const pts of cracks) {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(pts[0][0] * cw, pts[0][1] * ch);
      for (let p = 1; p < pts.length; p++) ctx.lineTo(pts[p][0] * cw, pts[p][1] * ch);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(205,192,168,0.28)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(8,6,6,0.92)';
    }

    // Subtle terrifying dark 5-fingered handprint pressed DOWN into the wet ceiling from ABOVE!
    if (showHandprint) {
      ctx.save();
      ctx.translate(cw * 0.50, ch * 0.50);
      ctx.scale(0.68, 0.68);
      ctx.rotate(-0.18);
      // Hollow sunken palm
      ctx.fillStyle = 'rgba(4,3,3,0.90)';
      ctx.beginPath(); ctx.ellipse(0, 14, 34, 42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(182,168,142,0.34)'; ctx.lineWidth = 4; ctx.stroke();
      // 5 elongated splayed claw-finger indentations pushing into the plaster
      const fp = [
        [-42, -16, -66, -54, 14], [-22, -34, -36, -104, 15], [0, -40, -2, -122, 15],
        [22, -32, 34, -102, 14], [38, -14, 60, -64, 12],
      ];
      for (const [bx, by, tx, ty, fw] of fp) {
        ctx.fillStyle = 'rgba(3,2,2,0.94)';
        ctx.beginPath();
        ctx.moveTo(bx - fw * 0.5, by);
        ctx.quadraticCurveTo((bx + tx) * 0.5 - fw * 0.35, (by + ty) * 0.5, tx, ty);
        ctx.quadraticCurveTo((bx + tx) * 0.5 + fw * 0.35, (by + ty) * 0.5, bx + fw * 0.5, by);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(176,162,138,0.28)'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
    }
  }, { w: 512, h: 512, roughness: 0.28, transparent: true, opacity: 0.98, bumpScale: 0.036 });
  mat.depthWrite = false;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  plane.rotation.x = Math.PI / 2;
  grp.add(plane);

  // Subtle dark wet dripping tendrils stretching downward off the sagging ceiling seam!
  const tendrilMat = makeMetalMat(0x0c0908, 0.16);
  const tendrils = [];
  for (const [tx, tz, len] of [[0, 0, 0.24], [-0.26, 0.14, 0.14], [0.22, -0.16, 0.18]]) {
    const td = new THREE.Mesh(new THREE.ConeGeometry(0.022, len, 10), tendrilMat);
    td.rotation.x = Math.PI;
    td.position.set(tx, -len * 0.5, tz);
    grp.add(td);
    tendrils.push({ mesh: td, len });
  }

  const centerDrop = buildDarkDripDrop({ radius: 0.056 });
  centerDrop.position.set(0, -0.06, 0);
  grp.add(centerDrop);

  grp.userData.setSpread = (u) => {
    const c = Math.max(0.18, Math.min(1.45, u));
    plane.scale.set(c, c, 1);
    for (const td of tendrils) {
      const s = Math.max(0.05, Math.min(1.35, (u - 0.32) * 1.65));
      td.mesh.visible = u > 0.35;
      td.mesh.scale.set(0.85, s, 0.85);
      td.mesh.position.y = -td.len * 0.5 * s;
    }
    const dropScale = Math.max(0.1, Math.min(1.45, (u - 0.38) * 1.9));
    centerDrop.visible = u > 0.42;
    centerDrop.scale.set(0.88 * dropScale, 1.65 * dropScale, 0.88 * dropScale);
    centerDrop.position.y = -0.08 - Math.max(0, u - 0.55) * 0.18;
  };
  grp.userData.setSpread(0.35);
  return grp;
}

/**
 * Reusable Hero Oversized Corrugated Cardboard Box with crooked crimson `RETURN TO SENDER` stamp,
 * packing tape, articulated openable flaps, crushed corner dent, bottom seepage stain & hollow interior mode.
 */
export function buildReturnToSenderBox({
  w = 0.88,
  h = 0.68,
  d = 0.72,
  stampText = 'RETURN TO SENDER',
  dented = false,
  stained = false,
  flapOpen = 0,
  interiorMode = false,
  carriedGrip = false,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'return_to_sender_box_25d';

  const drawCardboardBase = (ctx, cw, ch, dark = false) => {
    ctx.fillStyle = dark ? '#7e5934' : '#b48655';
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = dark
        ? (i % 2 === 0 ? 'rgba(42,26,12,0.20)' : 'rgba(154,114,72,0.14)')
        : (i % 2 === 0 ? 'rgba(78,48,22,0.18)' : 'rgba(222,188,136,0.14)');
      ctx.fillRect((i * 53) % cw, (i * 97) % ch, 14 + (i % 26), 2 + (i % 2));
    }
    // Corrugated flute edge striations
    ctx.fillStyle = dark ? 'rgba(28,16,8,0.18)' : 'rgba(84,54,28,0.12)';
    for (let y = 0; y < ch; y += 12) {
      ctx.fillRect(0, y, cw, 2);
    }
  };

  const drawCrookedStamp = (ctx, cx, cy, scale = 1.0, angleRad = -0.11, clearPaperFlecks = true) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleRad);
    ctx.scale(scale, scale);
    // Double rectangular crimson rubber-stamp border with generous padding so text never overflows
    ctx.strokeStyle = 'rgba(174, 14, 18, 0.96)';
    ctx.lineWidth = 10;
    ctx.strokeRect(-226, -54, 452, 108);
    ctx.lineWidth = 4;
    ctx.strokeRect(-212, -40, 424, 80);
    // Bold crimson ink lettering, auto-scaled cleanly inside inner border [-212..212] -> max 382px
    ctx.fillStyle = 'rgba(182, 12, 16, 0.98)';
    let fontSize = 36;
    ctx.font = `900 ${fontSize}px "Arial Black", Impact, sans-serif`;
    const measured = ctx.measureText(stampText).width;
    if (measured > 382) {
      fontSize = Math.max(20, Math.floor(fontSize * (382 / measured)));
      ctx.font = `900 ${fontSize}px "Arial Black", Impact, sans-serif`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(stampText, 0, 2);
    if (clearPaperFlecks) {
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = 'rgba(178, 132, 84, 0.16)';
        ctx.fillRect(-200 + ((i * 43) % 400), -36 + ((i * 29) % 72), 3 + (i % 3), 2);
      }
    }
    ctx.restore();
  };

  const outerSideMat = makeCanvasPBR((ctx, cw, ch) => {
    drawCardboardBase(ctx, cw, ch, false);
    // Packing tape along top perimeter
    ctx.fillStyle = 'rgba(218, 186, 122, 0.78)';
    ctx.fillRect(0, 0, cw, 44);
    ctx.strokeStyle = 'rgba(120, 88, 42, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, cw, 44);
    // Shipping label + barcode on side
    ctx.fillStyle = '#efe8d8';
    ctx.fillRect(cw * 0.10, ch * 0.24, cw * 0.34, ch * 0.26);
    ctx.strokeStyle = '#33281e';
    ctx.lineWidth = 3;
    ctx.strokeRect(cw * 0.10, ch * 0.24, cw * 0.34, ch * 0.26);
    ctx.fillStyle = '#1f1a16';
    for (let bx = 0; bx < 14; bx++) {
      ctx.fillRect(cw * 0.13 + bx * 8, ch * 0.36, bx % 3 === 0 ? 4 : 2, ch * 0.09);
    }
    drawCrookedStamp(ctx, cw * 0.54, ch * 0.62, 0.66, -0.09);
  }, { w: 512, h: 512, roughness: 0.90, bumpScale: 0.022 });

  const innerWallMat = makeCanvasPBR((ctx, cw, ch) => {
    drawCardboardBase(ctx, cw, ch, true);
    ctx.strokeStyle = 'rgba(34, 20, 10, 0.42)';
    ctx.lineWidth = 10;
    ctx.strokeRect(4, 4, cw - 8, ch - 8);
  }, { w: 256, h: 256, roughness: 0.95, bumpScale: 0.024, side: THREE.DoubleSide });

  const makeFlapMat = (isLeft) => makeCanvasPBR((ctx, cw, ch) => {
    drawCardboardBase(ctx, cw, ch, false);
    // Subtle kraft edge crease along the center meeting seam (top crimson stamp sits ABOVE tape on decal layer!)
    ctx.fillStyle = 'rgba(218, 184, 118, 0.48)';
    ctx.fillRect(isLeft ? cw - 28 : 0, 0, 28, ch);
    ctx.strokeStyle = 'rgba(116, 84, 38, 0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(isLeft ? cw - 28 : 28, 0);
    ctx.lineTo(isLeft ? cw - 28 : 28, ch);
    ctx.stroke();
  }, { w: 512, h: 512, roughness: 0.88, bumpScale: 0.020, side: THREE.DoubleSide, clamp: true });

  // Crisp crimson stamp overlay decals layered strictly ABOVE center packing tape (Cut 04!)
  const makeTopStampDecalMat = (isLeft) => {
    const mat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.clearRect(0, 0, cw, ch);
      const seamX = isLeft ? cw : 0;
      drawCrookedStamp(ctx, seamX, ch * 0.52, 0.92, -0.12, false);
    }, { w: 512, h: 512, roughness: 0.62, bumpScale: 0.004, transparent: false, side: THREE.DoubleSide, clamp: true });
    mat.alphaTest = 0.35;
    mat.depthWrite = true;
    mat.polygonOffset = true;
    mat.polygonOffsetFactor = -4;
    return mat;
  };

  const tapeMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#d8b674';
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,244,216,0.16)' : 'rgba(110,78,34,0.14)';
      ctx.fillRect((i * 19) % cw, (i * 41) % ch, 8, 18);
    }
  }, { w: 128, h: 256, roughness: 0.36, bumpScale: 0.008, transparent: true, opacity: 0.84 });

  const stainMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.clearRect(0, 0, cw, ch);
    const g = ctx.createRadialGradient(cw * 0.72, ch * 0.82, 8, cw * 0.64, ch * 0.72, cw * 0.56);
    g.addColorStop(0, 'rgba(20, 10, 6, 0.90)');
    g.addColorStop(0.55, 'rgba(42, 22, 12, 0.65)');
    g.addColorStop(0.84, 'rgba(56, 32, 16, 0.25)');
    g.addColorStop(1, 'rgba(56, 32, 16, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
    // Dark capillary tide ring
    ctx.strokeStyle = 'rgba(26, 12, 6, 0.45)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cw * 0.66, ch * 0.76, cw * 0.34, Math.PI * 0.85, Math.PI * 1.95);
    ctx.stroke();
  }, { w: 256, h: 256, roughness: 0.48, bumpScale: 0.012, transparent: true, clamp: true });
  stainMat.depthWrite = false;
  stainMat.polygonOffset = true;
  stainMat.polygonOffsetFactor = -2;

  const tWall = 0.018;
  const deformableWalls = [];
  const dentCornersBox = [
    new THREE.Vector3(w * 0.5, h, d * 0.5),
    new THREE.Vector3(-w * 0.5, h, d * 0.5),
  ];
  const registerDentable = (mesh, radius = 0.30, crushScale = 1.0) => {
    mesh.updateMatrix();
    const matM = mesh.matrix.clone();
    const invM = matM.clone().invert();
    const pos = mesh.geometry.attributes.position;
    const baseArr = new Float32Array(pos.array.length);
    const dentArr = new Float32Array(pos.array.length);
    baseArr.set(pos.array);
    const tmp = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      tmp.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(matM);
      for (const c of dentCornersBox) {
        const dist = tmp.distanceTo(c);
        if (dist < radius) {
          const k = Math.pow(1 - dist / radius, 1.45) * crushScale;
          tmp.x -= Math.sign(c.x) * 0.095 * k;
          tmp.y -= 0.125 * k;
          tmp.z -= Math.sign(c.z) * 0.095 * k;
        }
      }
      tmp.applyMatrix4(invM);
      dentArr[i * 3] = tmp.x;
      dentArr[i * 3 + 1] = tmp.y;
      dentArr[i * 3 + 2] = tmp.z;
    }
    deformableWalls.push({ mesh, baseArr, dentArr });
  };

  // Hollow corrugated cardboard walls (outer shell hidden in Cut 15 interiorMode)
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(w, tWall, d), innerWallMat);
  bottom.position.y = tWall * 0.5;
  bottom.receiveShadow = true;
  grp.add(bottom);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, tWall, 12, 10, 1), outerSideMat);
  frontWall.position.set(0, h * 0.5, d * 0.5 - tWall * 0.5);
  frontWall.castShadow = true;
  frontWall.receiveShadow = true;
  grp.add(frontWall);
  registerDentable(frontWall);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, tWall), outerSideMat);
  backWall.position.set(0, h * 0.5, -d * 0.5 + tWall * 0.5);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  grp.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(tWall, h, d - tWall * 2, 1, 10, 12), outerSideMat);
  leftWall.position.set(-w * 0.5 + tWall * 0.5, h * 0.5, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  grp.add(leftWall);
  registerDentable(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(tWall, h, d - tWall * 2, 1, 10, 12), outerSideMat);
  rightWall.position.set(w * 0.5 - tWall * 0.5, h * 0.5, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  grp.add(rightWall);
  registerDentable(rightWall);

  // Inner wall liners (subdivided & crushed slightly deeper so zero liner poke-through occurs)
  const linerOffset = tWall + 0.004;
  const frontLiner = new THREE.Mesh(new THREE.PlaneGeometry(w - tWall * 2, h - tWall, 12, 10), innerWallMat);
  frontLiner.position.set(0, h * 0.5, d * 0.5 - linerOffset);
  grp.add(frontLiner);
  registerDentable(frontLiner, 0.30, 1.06);
  const backLiner = new THREE.Mesh(new THREE.PlaneGeometry(w - tWall * 2, h - tWall), innerWallMat);
  backLiner.position.set(0, h * 0.5, -d * 0.5 + linerOffset);
  grp.add(backLiner);
  const leftLiner = new THREE.Mesh(new THREE.PlaneGeometry(d - tWall * 2, h - tWall, 12, 10), innerWallMat);
  leftLiner.rotation.y = Math.PI * 0.5;
  leftLiner.position.set(-w * 0.5 + linerOffset, h * 0.5, 0);
  grp.add(leftLiner);
  registerDentable(leftLiner, 0.30, 1.06);
  const rightLiner = new THREE.Mesh(new THREE.PlaneGeometry(d - tWall * 2, h - tWall, 12, 10), innerWallMat);
  rightLiner.rotation.y = -Math.PI * 0.5;
  rightLiner.position.set(w * 0.5 - linerOffset, h * 0.5, 0);
  grp.add(rightLiner);
  registerDentable(rightLiner, 0.30, 1.06);

  // Subtle dent fold crease decals conforming to crushed corners (Cuts 09-10!)
  const dentCreaseMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.clearRect(0, 0, cw, ch);
    const cg = ctx.createRadialGradient(cw * 0.5, ch * 0.45, 4, cw * 0.5, ch * 0.5, cw * 0.48);
    cg.addColorStop(0, 'rgba(32, 16, 6, 0.52)');
    cg.addColorStop(0.65, 'rgba(48, 24, 10, 0.20)');
    cg.addColorStop(1, 'rgba(48, 24, 10, 0)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(26, 13, 5, 0.72)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cw * 0.18, ch * 0.30);
    ctx.lineTo(cw * 0.82, ch * 0.62);
    ctx.moveTo(cw * 0.34, ch * 0.18);
    ctx.lineTo(cw * 0.68, ch * 0.78);
    ctx.stroke();
  }, { w: 128, h: 128, roughness: 0.95, transparent: true, side: THREE.DoubleSide, clamp: true });
  dentCreaseMat.depthWrite = false;
  dentCreaseMat.polygonOffset = true;
  dentCreaseMat.polygonOffsetFactor = -3;

  const dentCreaseR = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24, 6, 6), dentCreaseMat);
  dentCreaseR.position.set(w * 0.5 - 0.11, h - 0.12, d * 0.5 + 0.004);
  dentCreaseR.visible = false;
  grp.add(dentCreaseR);
  registerDentable(dentCreaseR);

  const dentCreaseL = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24, 6, 6), dentCreaseMat);
  dentCreaseL.position.set(-w * 0.5 + 0.11, h - 0.12, d * 0.5 + 0.004);
  dentCreaseL.visible = false;
  grp.add(dentCreaseL);
  registerDentable(dentCreaseL);

  const dentCreaseSideL = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24, 6, 6), dentCreaseMat);
  dentCreaseSideL.rotation.y = -Math.PI * 0.5;
  dentCreaseSideL.position.set(-w * 0.5 - 0.004, h - 0.12, d * 0.5 - 0.11);
  dentCreaseSideL.visible = false;
  grp.add(dentCreaseSideL);
  registerDentable(dentCreaseSideL);

  // Bottom corner seepage stain overlays (Cut 14)
  const stainFront = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.28), stainMat);
  stainFront.position.set(w * 0.5 - 0.16, 0.14, d * 0.5 + 0.003);
  stainFront.visible = false;
  grp.add(stainFront);
  const stainSide = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.28), stainMat);
  stainSide.rotation.y = Math.PI * 0.5;
  stainSide.position.set(w * 0.5 + 0.003, 0.14, d * 0.5 - 0.15);
  stainSide.visible = false;
  grp.add(stainSide);

  // Hinged left & right top flaps (split down x = 0 seam) + stamp decals layered ABOVE center tape
  const flapL = new THREE.Group();
  flapL.position.set(-w * 0.5, h, 0);
  const flapLMesh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.014, d, 8, 1, 8), makeFlapMat(true));
  flapLMesh.position.set(w * 0.25, 0, 0);
  flapLMesh.castShadow = true;
  flapLMesh.receiveShadow = true;
  flapL.add(flapLMesh);
  const stampLGeom = new THREE.PlaneGeometry(w * 0.5, d, 8, 8);
  stampLGeom.rotateX(-Math.PI * 0.5);
  const stampDecalL = new THREE.Mesh(stampLGeom, makeTopStampDecalMat(true));
  stampDecalL.position.set(w * 0.25, 0.0165, 0);
  stampDecalL.renderOrder = 5;
  flapL.add(stampDecalL);
  grp.add(flapL);
  {
    const savedX = flapL.position.x, savedY = flapL.position.y, savedZ = flapL.position.z;
    // Register flap meshes in box-local coords directly
    flapLMesh.position.x += savedX; flapLMesh.position.y += savedY; flapLMesh.position.z += savedZ;
    registerDentable(flapLMesh);
    flapLMesh.position.x -= savedX; flapLMesh.position.y -= savedY; flapLMesh.position.z -= savedZ;

    stampDecalL.position.x += savedX; stampDecalL.position.y += savedY; stampDecalL.position.z += savedZ;
    registerDentable(stampDecalL);
    stampDecalL.position.x -= savedX; stampDecalL.position.y -= savedY; stampDecalL.position.z -= savedZ;
  }

  const flapR = new THREE.Group();
  flapR.position.set(w * 0.5, h, 0);
  const flapRMesh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.014, d, 8, 1, 8), makeFlapMat(false));
  flapRMesh.position.set(-w * 0.25, 0, 0);
  flapRMesh.castShadow = true;
  flapRMesh.receiveShadow = true;
  flapR.add(flapRMesh);
  const stampRGeom = new THREE.PlaneGeometry(w * 0.5, d, 8, 8);
  stampRGeom.rotateX(-Math.PI * 0.5);
  const stampDecalR = new THREE.Mesh(stampRGeom, makeTopStampDecalMat(false));
  stampDecalR.position.set(-w * 0.25, 0.0165, 0);
  stampDecalR.renderOrder = 5;
  flapR.add(stampDecalR);
  grp.add(flapR);
  {
    const savedX = flapR.position.x, savedY = flapR.position.y, savedZ = flapR.position.z;
    flapRMesh.position.x += savedX; flapRMesh.position.y += savedY; flapRMesh.position.z += savedZ;
    registerDentable(flapRMesh);
    flapRMesh.position.x -= savedX; flapRMesh.position.y -= savedY; flapRMesh.position.z -= savedZ;

    stampDecalR.position.x += savedX; stampDecalR.position.y += savedY; stampDecalR.position.z += savedZ;
    registerDentable(stampDecalR);
    stampDecalR.position.x -= savedX; stampDecalR.position.y -= savedY; stampDecalR.position.z -= savedZ;
  }

  // Center packing tape strip (slices cleanly in Cut 14, sits BELOW stampDecalL/R!)
  const centerTape = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.005, d + 0.02), tapeMat);
  centerTape.position.set(0, h + 0.0095, 0);
  centerTape.renderOrder = 1;
  grp.add(centerTape);

  // Cuts 05-06: Visible H1_p1p4_bold gripping hands + white-knuckle highlights + weight-sag creases
  const gripHandsGroup = new THREE.Group();
  gripHandsGroup.name = 'box_carried_grip_hands';
  const makeCornerGripMat = (isLeft) => {
    const mat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.clearRect(0, 0, cw, ch);
      ctx.save();
      if (!isLeft) {
        ctx.translate(cw, 0);
        ctx.scale(-1, 1);
      }
      const skin = '#e3ab82';
      const shade = '#bf845a';
      const ink = '#241715';
      const cuff = '#9a5b44';

      // Forearm & pambahay cuff wrapping from outer side-back toward front bottom corner
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.fillStyle = cuff;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.roundRect(10, 74, 68, 92, 18);
      ctx.stroke();
      ctx.fill();

      // Wrist bridge
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.roundRect(52, 82, 58, 72, 22);
      ctx.stroke();
      ctx.fill();

      // Main straining palm gripping bottom-front box corner
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.roundRect(84, 58, 128, 124, 42);
      ctx.stroke();
      ctx.fill();

      // Clamping thumb along top-side corner edge
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(118, 56, 44, 24, -0.22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fill();

      // 4 tense curled fingers + crisp #241715 finger ridges
      ctx.strokeStyle = ink;
      ctx.lineWidth = 8;
      for (const fy of [92, 122, 152]) {
        ctx.beginPath();
        ctx.moveTo(116, fy);
        ctx.lineTo(198, fy - 4);
        ctx.stroke();
      }

      // Strained white-knuckle tension highlights (Cut 06 hero detail!)
      ctx.fillStyle = 'rgba(255, 247, 236, 0.92)';
      for (const [kx, ky] of [[156, 78], [164, 108], [164, 138], [154, 166]]) {
        ctx.beginPath();
        ctx.ellipse(kx, ky, 20, 11, -0.08, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }, { w: 256, h: 256, roughness: 0.86, bumpScale: 0.008, side: THREE.DoubleSide, clamp: true });
    mat.alphaTest = 0.40;
    return mat;
  };

  const gripHandL = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.22), makeCornerGripMat(true));
  gripHandL.position.set(-w * 0.5 + 0.055, 0.095, d * 0.5 + 0.018);
  gripHandL.rotation.set(0, -0.22, 0.08);
  gripHandsGroup.add(gripHandL);

  const gripHandR = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.22), makeCornerGripMat(false));
  gripHandR.position.set(w * 0.5 - 0.055, 0.095, d * 0.5 + 0.018);
  gripHandR.rotation.set(0, 0.22, -0.08);
  gripHandsGroup.add(gripHandR);

  // Subtle cardboard weight-sag stress crease decal across lower front face
  const sagCreaseMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.clearRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(54, 30, 12, 0.52)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    // Bowing bottom tension arcs + corner stress lines
    ctx.beginPath();
    ctx.moveTo(cw * 0.06, ch * 0.72);
    ctx.quadraticCurveTo(cw * 0.50, ch * 0.96, cw * 0.94, ch * 0.72);
    ctx.moveTo(cw * 0.05, ch * 0.58);
    ctx.lineTo(cw * 0.24, ch * 0.26);
    ctx.moveTo(cw * 0.95, ch * 0.58);
    ctx.lineTo(cw * 0.76, ch * 0.26);
    ctx.stroke();
  }, { w: 256, h: 128, roughness: 0.92, transparent: true, clamp: true });
  sagCreaseMat.depthWrite = false;
  sagCreaseMat.polygonOffset = true;
  sagCreaseMat.polygonOffsetFactor = -2;
  const sagCrease = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.90, h * 0.44), sagCreaseMat);
  sagCrease.position.set(0, h * 0.22, d * 0.5 + 0.004);
  gripHandsGroup.add(sagCrease);
  gripHandsGroup.visible = false;
  grp.add(gripHandsGroup);

  // Cut 15: Dedicated Inside-the-Box Reverse POV Collar + Always-Visible L/R Cardboard Flaps
  const interiorPOVGroup = new THREE.Group();
  interiorPOVGroup.name = 'box_interior_pov_frame';
  const interiorPOVMat = makeCanvasPBR((ctx, cw, ch) => {
    drawCardboardBase(ctx, cw, ch, false);
    // Corrugated dark kraft ribs + torn packing tape remnants
    ctx.fillStyle = 'rgba(58, 36, 16, 0.22)';
    for (let x = 0; x < cw; x += 18) {
      ctx.fillRect(x, 0, 5, ch);
    }
    ctx.fillStyle = 'rgba(218, 184, 118, 0.45)';
    ctx.fillRect(0, 0, cw, 28);
    ctx.strokeStyle = 'rgba(42, 24, 10, 0.50)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, cw - 6, ch - 6);
  }, {
    w: 512,
    h: 512,
    roughness: 0.88,
    bumpScale: 0.024,
    emissive: 0x624020,
    emissiveIntensity: 0.36,
    side: THREE.DoubleSide,
  });

  // Grounding foot strip at local y = 0.01 so Box3.min.y stays strictly 0.0 even in interiorMode
  const povFootStrip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.02, 0.06), interiorPOVMat);
  povFootStrip.position.set(0, 0.01, d * 0.5 - 0.04);
  interiorPOVGroup.add(povFootStrip);

  // Shallow warm-brown corrugated cardboard lower collar (top rim y = 0.54 -> only bottom ~14% of 9:16 screen!)
  const povCollarFront = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.14, 0.024), interiorPOVMat);
  povCollarFront.position.set(0, 0.47, d * 0.5);
  interiorPOVGroup.add(povCollarFront);

  for (const sx of [-1, 1]) {
    const sideWing = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.14, 0.42), interiorPOVMat);
    sideWing.position.set(sx * 0.34, 0.47, 0.18);
    interiorPOVGroup.add(sideWing);
  }

  // Two large corrugated L/R flaps hinged along the frustum side edges so BOTH S15a AND S15b stay cleanly framed!
  const makePOVFlap = (isLeft) => {
    const sx = isLeft ? -1 : 1;
    const pivot = new THREE.Group();
    pivot.position.set(sx * 0.24, 0.53, 0.34);
    const flapMesh = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.62, 0.66), interiorPOVMat);
    flapMesh.position.set(0, 0.31, 0.24);
    pivot.add(flapMesh);
    // Torn amber packing tape strip along flap edge
    const tornTape = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.54, 0.08), tapeMat);
    tornTape.position.set(-sx * 0.008, 0.30, 0.48);
    tornTape.rotation.x = 0.12;
    pivot.add(tornTape);
    return pivot;
  };
  const povFlapL = makePOVFlap(true);
  const povFlapR = makePOVFlap(false);
  interiorPOVGroup.add(povFlapL, povFlapR);
  interiorPOVGroup.visible = false;
  grp.add(interiorPOVGroup);

  const outerShellParts = [
    bottom, frontWall, backWall, leftWall, rightWall,
    frontLiner, backLiner, leftLiner, rightLiner,
    flapL, flapR,
  ];

  let currentDented = false;
  let currentStained = false;
  let currentInterior = false;
  grp.userData.surfaceY = h;
  grp.userData.flapL = flapL;
  grp.userData.flapR = flapR;
  grp.userData.povFlapL = povFlapL;
  grp.userData.povFlapR = povFlapR;

  grp.userData.setDented = (bool) => {
    const b = Boolean(bool);
    if (b !== currentDented) {
      currentDented = b;
      for (const dw of deformableWalls) {
        const pos = dw.mesh.geometry.attributes.position;
        pos.array.set(b ? dw.dentArr : dw.baseArr);
        pos.needsUpdate = true;
        dw.mesh.geometry.computeVertexNormals();
      }
    }
    const showOuter = !currentInterior;
    dentCreaseR.visible = b && showOuter;
    dentCreaseL.visible = b && showOuter;
    dentCreaseSideL.visible = b && showOuter;
    grp.userData.isDented = b;
  };
  grp.userData.setStained = (bool) => {
    currentStained = Boolean(bool);
    const showOuter = !currentInterior;
    stainFront.visible = currentStained && showOuter;
    stainSide.visible = currentStained && showOuter;
    grp.userData.isStained = currentStained;
  };
  grp.userData.setTapeCut = (u) => {
    const c = Math.max(0, Math.min(1, u));
    centerTape.visible = !currentInterior && c < 0.96 && (grp.userData.flapOpen ?? 0) <= 0.04;
    centerTape.scale.set(1 - c * 0.6, 1, Math.max(0.05, 1 - c));
    centerTape.position.z = -c * d * 0.45;
  };
  grp.userData.setFlapOpen = (u) => {
    const c = Math.max(0, Math.min(1, u));
    const ang = c * 2.02;
    flapL.rotation.z = ang;
    flapR.rotation.z = -ang;
    // In Cut 15 interior POV, swing L/R flaps wide from ~0.34 rad inward to -0.24 rad outward (framing L/R screen edges!)
    const povAng = 0.44 - c * 0.85;
    povFlapL.rotation.z = -povAng;
    povFlapR.rotation.z = povAng;
    if (c > 0.04) {
      centerTape.visible = false;
    }
    grp.userData.flapOpen = c;
  };
  grp.userData.setCarriedGrip = (bool) => {
    const b = Boolean(bool) && !currentInterior;
    gripHandsGroup.visible = b;
    grp.userData.carriedGrip = Boolean(bool);
  };
  grp.userData.setInteriorMode = (bool) => {
    currentInterior = Boolean(bool);
    for (const part of outerShellParts) {
      part.visible = !currentInterior;
    }
    interiorPOVGroup.visible = currentInterior;
    if (currentInterior) {
      centerTape.visible = false;
      gripHandsGroup.visible = false;
    }
    dentCreaseR.visible = currentDented && !currentInterior;
    dentCreaseL.visible = currentDented && !currentInterior;
    dentCreaseSideL.visible = currentDented && !currentInterior;
    stainFront.visible = currentStained && !currentInterior;
    stainSide.visible = currentStained && !currentInterior;
    grp.userData.interiorMode = currentInterior;
  };

  grp.userData.setDented(dented);
  grp.userData.setStained(stained);
  grp.userData.setFlapOpen(flapOpen);
  grp.userData.setCarriedGrip(carriedGrip);
  grp.userData.setInteriorMode(interiorMode);
  return grp;
}

/**
 * Reusable Weathered Rusty Corrugated Metal Roll-Up Garage Door with corroded steel guide tracks,
 * bottom lift handle/lip, upper drum hood, animated `setOpenAmount(u)` & `setJamTilt(rad)`.
 */
export function buildRollUpGarageDoor({
  w = 3.4,
  h = 2.6,
  slats = 16,
  baseHex = '#66716e',
  rustHex = '#6e3218',
  openAmount = 0,
  jamTilt = 0,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'rollup_garage_door_25d';

  const trackMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#3b4046';
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(118,52,24,0.34)' : 'rgba(20,22,26,0.22)';
      ctx.fillRect((i * 29) % cw, (i * 53) % ch, 8 + (i % 14), 12 + (i % 24));
    }
  }, { w: 128, h: 512, roughness: 0.72, metalness: 0.58, bumpScale: 0.025 });

  const slatMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, cw, ch);
    // Horizontal corrugated shadow bands & peeling paint
    for (let y = 0; y < ch; y += 16) {
      ctx.fillStyle = y % 32 === 0 ? 'rgba(22,26,28,0.24)' : 'rgba(225,232,228,0.12)';
      ctx.fillRect(0, y, cw, 6);
    }
    // Heavy rust streaks along bottom & track edges
    const rg = ctx.createLinearGradient(0, 0, 0, ch);
    rg.addColorStop(0, 'rgba(90, 42, 20, 0.14)');
    rg.addColorStop(0.65, 'rgba(110, 50, 24, 0.36)');
    rg.addColorStop(1, rustHex);
    ctx.fillStyle = rg;
    ctx.globalAlpha = 0.52;
    ctx.fillRect(0, 0, cw, ch);
    ctx.globalAlpha = 1;
    for (let i = 0; i < 320; i++) {
      const rx = (i * 73) % cw;
      const ry = (i * 41) % ch;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(110,48,20,0.44)' : (i % 3 === 1 ? 'rgba(42,20,12,0.34)' : 'rgba(195,198,192,0.18)');
      ctx.fillRect(rx, ry, 10 + (i % 24), 4 + (i % 12));
    }
  }, { w: 512, h: 256, roughness: 0.68, metalness: 0.30, bumpScale: 0.032 });

  // Corroded steel side guide tracks (deep overlap seals edge light leaks even under jamTilt)
  for (const sx of [-1, 1]) {
    const track = new THREE.Mesh(new THREE.BoxGeometry(0.16, h + 0.22, 0.18), trackMat);
    track.position.set(sx * (w * 0.5 + 0.045), (h + 0.18) * 0.5, 0);
    track.castShadow = true;
    track.receiveShadow = true;
    grp.add(track);
  }

  // Upper roll-up hood & coiled drum housing
  const hood = new THREE.Mesh(new RoundedBoxGeometry(w + 0.24, 0.34, 0.36, 2, 0.04), trackMat);
  hood.position.set(0, h + 0.17, 0.02);
  hood.castShadow = true;
  grp.add(hood);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, w - 0.04, 14), slatMat);
  drum.rotation.z = Math.PI * 0.5;
  drum.position.set(0, h + 0.14, 0.02);
  grp.add(drum);

  // Articulated ribbed door curtain + solid backing plate preventing ANY inter-slat light leaks
  const curtainPivot = new THREE.Group();
  curtainPivot.position.set(0, 0, 0);
  grp.add(curtainPivot);

  const backingPlate = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 1.0, 0.018), trackMat);
  backingPlate.position.set(0, h * 0.5, -0.020);
  backingPlate.castShadow = true;
  backingPlate.receiveShadow = true;
  curtainPivot.add(backingPlate);

  const slatH = h / slats;
  const slatMeshes = [];
  for (let i = 0; i < slats; i++) {
    const sy = (i + 0.5) * slatH;
    const slat = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, slatH * 1.08, 0.042), slatMat);
    slat.position.set(0, sy, 0);
    slat.castShadow = true;
    slat.receiveShadow = true;
    curtainPivot.add(slat);
    // Raised corrugated rib ridge
    const rib = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, slatH * 0.34, 0.022), slatMat);
    rib.position.set(0, sy, 0.024);
    curtainPivot.add(rib);
    slatMeshes.push({ slat, rib, localY: sy });
  }

  // Reinforced rusty bottom lift lip + center handle + lock cylinder
  const bottomLip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.065, 0.085), trackMat);
  bottomLip.position.set(0, 0.032, 0.012);
  bottomLip.castShadow = true;
  curtainPivot.add(bottomLip);

  const handleBar = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.045, 0.06, 2, 0.01), makeMetalMat(0x282b30, 0.55));
  handleBar.position.set(0, 0.22, 0.048);
  curtainPivot.add(handleBar);

  const lockCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 12), makeMetalMat(0x8e7c58, 0.42));
  lockCyl.rotation.x = Math.PI * 0.5;
  lockCyl.position.set(0.24, 0.22, 0.042);
  curtainPivot.add(lockCyl);

  grp.userData.curtainPivot = curtainPivot;
  grp.userData.setOpenAmount = (u) => {
    const c = Math.max(0, Math.min(1, u));
    const liftY = c * (h - 0.22);
    curtainPivot.position.y = liftY;
    const visH = Math.max(0.02, h - liftY);
    backingPlate.scale.set(1, visH, 1);
    backingPlate.position.set(0, visH * 0.5, -0.020);
    backingPlate.visible = visH > 0.05;
    for (const s of slatMeshes) {
      const vis = (s.localY + liftY) <= h + 0.04;
      s.slat.visible = vis;
      s.rib.visible = vis;
    }
    const drumGrow = 1 + c * 0.34;
    drum.scale.set(drumGrow, 1, drumGrow);
    grp.userData.openAmount = c;
  };
  grp.userData.setJamTilt = (rad) => {
    curtainPivot.rotation.z = rad;
    grp.userData.jamTilt = rad;
  };

  grp.userData.setOpenAmount(openAmount);
  grp.userData.setJamTilt(jamTilt);
  return grp;
}

/**
 * Reusable Rusty Gate-Mounted Metal Mailbox with single front `MAIL` label & wide hinged lid (`setOpen(u)`).
 */
export function buildGateMailbox({
  w = 0.34,
  h = 0.40,
  d = 0.16,
  bodyHex = '#3b4b41',
  rustHex = '#75381c',
  open = 0,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'gate_mailbox_25d';

  const metalMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = bodyHex;
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(117,56,28,0.45)' : 'rgba(22,26,24,0.28)';
      ctx.fillRect((i * 37) % cw, (i * 61) % ch, 8 + (i % 14), 6 + (i % 12));
    }
    ctx.strokeStyle = rustHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, cw - 10, ch - 10);
  }, { w: 256, h: 256, roughness: 0.72, metalness: 0.46, bumpScale: 0.025 });

  const innerMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#141618';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(70,40,20,0.25)';
    ctx.fillRect(0, 0, cw, 24);
  }, { w: 64, h: 64, roughness: 0.92, bumpScale: 0.01 });

  // Single clean front-face MAIL nameplate (never duplicated on top lid + front!)
  const frontLabelMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = bodyHex;
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = 'rgba(117,56,28,0.42)';
      ctx.fillRect((i * 41) % cw, (i * 59) % ch, 8, 5);
    }
    ctx.strokeStyle = 'rgba(212, 200, 170, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, cw - 16, ch - 16);
    ctx.fillStyle = '#e2d7bc';
    ctx.font = 'bold 46px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MAIL', cw * 0.5, ch * 0.54);
  }, { w: 256, h: 96, roughness: 0.68, metalness: 0.40, bumpScale: 0.015, clamp: true });

  const body = new THREE.Mesh(new RoundedBoxGeometry(w, h * 0.78, d, 2, 0.015), metalMat);
  body.position.set(0, h * 0.39, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  grp.add(body);

  const frontPlate = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.74, h * 0.24), frontLabelMat);
  frontPlate.position.set(0, h * 0.36, d * 0.5 + 0.002);
  grp.add(frontPlate);

  const cavity = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.08, d - 0.03), innerMat);
  cavity.position.set(0, h * 0.76, 0.01);
  grp.add(cavity);

  const slotLip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.74, 0.022, 0.02), makeMetalMat(0x1f2328, 0.6));
  slotLip.position.set(0, h * 0.62, d * 0.5 + 0.008);
  grp.add(slotLip);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, h * 0.78, -d * 0.5);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(w + 0.03, 0.09, d + 0.04, 2, 0.016), metalMat);
  lid.position.set(0, 0.035, d * 0.5 + 0.01);
  lid.castShadow = true;
  lidPivot.add(lid);
  grp.add(lidPivot);

  grp.userData.lidPivot = lidPivot;
  grp.userData.setOpen = (u) => {
    const c = Math.max(0, Math.min(1, u));
    // Wide hinge clearance (~110 deg) so rising envelopes clear the lid with zero clipping
    lidPivot.rotation.x = -c * 1.92;
    grp.userData.openAmount = c;
  };
  grp.userData.setOpen(open);
  return grp;
}

/**
 * Reusable Fanned Stack of 2-3 Crisp Plain White Utility Bill Envelopes (for close-up mail beats).
 */
export function buildUtilityBills({
  count = 3,
  w = 0.24,
  h = 0.115,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'utility_bills_25d';
  const labels = [
    { head: '#1d4ed8', tag: 'KURYENTE · BILL' },
    { head: '#0e7490', tag: 'TUBIG · NOTICE' },
    { head: '#b91c1c', tag: 'DUE · STATEMENT' },
  ];
  for (let i = 0; i < count; i++) {
    const info = labels[i % labels.length];
    const mat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.fillStyle = '#f8f6f0';
      ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = '#d4cfc4';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, cw - 8, ch - 8);
      // Colored utility stripe & postmark
      ctx.fillStyle = info.head;
      ctx.fillRect(14, 14, cw * 0.42, 14);
      ctx.fillStyle = '#334155';
      ctx.font = 'bold 18px Arial, sans-serif';
      ctx.fillText(info.tag, 14, 52);
      // Translucent address window
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(cw * 0.16, ch * 0.56, cw * 0.54, ch * 0.26);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(cw * 0.16, ch * 0.56, cw * 0.54, ch * 0.26);
      // Circular postmark stamp
      ctx.strokeStyle = 'rgba(51,65,85,0.48)';
      ctx.beginPath();
      ctx.arc(cw * 0.82, ch * 0.28, 20, 0, Math.PI * 2);
      ctx.stroke();
    }, { w: 256, h: 128, roughness: 0.86, bumpScale: 0.008, clamp: true });

    const env = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.009, 2, 0.002), mat);
    env.position.set((i - (count - 1) * 0.5) * 0.024, i * 0.016, i * 0.010);
    env.rotation.z = (i - (count - 1) * 0.5) * 0.14;
    env.castShadow = true;
    grp.add(env);
  }
  return grp;
}

/**
 * Reusable Canvas Travel Duffel Bag with leather end caps, top zipper & carry straps.
 */
export function buildTravelDuffelBag({
  w = 0.58,
  h = 0.30,
  d = 0.28,
  bodyHex = '#374c5e',
  trimHex = '#231f1c',
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'travel_duffel_bag_25d';

  const canvasMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = bodyHex;
    ctx.fillRect(0, 0, cw, ch);
    for (let y = 0; y < ch; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.10)';
      ctx.fillRect(0, y, cw, 2);
    }
    for (let x = 0; x < cw; x += 6) {
      ctx.fillStyle = 'rgba(0,0,0,0.05)';
      ctx.fillRect(x, 0, 2, ch);
    }
  }, { w: 256, h: 256, roughness: 0.90, bumpScale: 0.020 });

  const strapMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, ch * 0.2, cw, 4);
    ctx.fillRect(0, ch * 0.8, cw, 4);
  }, { w: 128, h: 128, roughness: 0.82, bumpScale: 0.014 });

  const mainBag = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 0.08), canvasMat);
  mainBag.position.y = h * 0.5;
  mainBag.castShadow = true;
  mainBag.receiveShadow = true;
  grp.add(mainBag);

  for (const sx of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.46, h * 0.46, 0.032, 14), strapMat);
    cap.rotation.z = Math.PI * 0.5;
    cap.position.set(sx * (w * 0.5 - 0.008), h * 0.5, 0);
    grp.add(cap);
  }

  const zipper = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.016, 0.024), makeMetalMat(0x8c929c, 0.35));
  zipper.position.set(0, h + 0.004, 0);
  grp.add(zipper);

  for (const sz of [-0.08, 0.08]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 6, 14, Math.PI), strapMat);
    handle.position.set(0, h - 0.01, sz);
    grp.add(handle);
  }

  grp.userData.surfaceY = h;
  return grp;
}

/**
 * Reusable Brass Spare Key + Keyring + Plastic Tag (`attachToActorHand` compatible).
 */
export function buildKeyProp({
  scale = 1.0,
  tagText = 'DAN',
  tagHex = '#c2410c',
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'spare_key_prop_25d';
  const brassMat = makeMetalMat(0xd4a438, 0.28, 0.85);
  const steelMat = makeMetalMat(0x9ca3af, 0.32, 0.82);

  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 8, 16), brassMat);
  bow.position.set(-0.04, 0, 0);
  grp.add(bow);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.014, 0.006), brassMat);
  blade.position.set(0.014, 0, 0);
  grp.add(blade);
  for (const tx of [0.018, 0.030, 0.042]) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.010, 0.006), brassMat);
    tooth.position.set(tx, -0.010, 0);
    grp.add(tooth);
  }

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.004, 8, 16), steelMat);
  ring.position.set(-0.070, 0, 0);
  ring.rotation.y = 0.45;
  grp.add(ring);

  const tagMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = tagHex;
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#faf5ea';
    ctx.fillRect(14, 14, cw - 28, ch - 28);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 38px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagText, cw * 0.5, ch * 0.52);
  }, { w: 128, h: 96, roughness: 0.55, bumpScale: 0.008, clamp: true });

  const tag = new THREE.Mesh(new RoundedBoxGeometry(0.068, 0.044, 0.010, 2, 0.004), tagMat);
  tag.position.set(-0.115, -0.022, 0);
  tag.rotation.z = 0.25;
  grp.add(tag);

  grp.scale.setScalar(scale);
  return grp;
}

/**
 * Reusable Cluttered Concrete Garage Steel/Plywood Shelving Unit with cans, oil jug & storage bin.
 */
export function buildGarageShelf({
  w = 1.45,
  h = 1.85,
  d = 0.48,
  steelHex = 0x454c54,
  woodHex = 0x6f553b,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'garage_shelf_25d';
  const steelMat = makeMetalMat(steelHex, 0.62, 0.55);
  const shelfWood = makeWoodMat(woodHex, 2, 1);

  const lx = w * 0.5 - 0.03;
  const lz = d * 0.5 - 0.03;
  for (const [px, pz] of [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.05), steelMat);
    post.position.set(px, h * 0.5, pz);
    post.castShadow = true;
    grp.add(post);
  }

  const levels = [0.22, 0.78, 1.32, h - 0.04];
  for (const sy of levels) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, 0.038, d - 0.02), shelfWood);
    board.position.y = sy;
    board.castShadow = true;
    board.receiveShadow = true;
    grp.add(board);
  }

  // Clutter: paint can, cardboard storage bin & motor oil jug
  const paintMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#c2cad4';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, ch * 0.25, cw, ch * 0.42);
  }, { w: 128, h: 128, roughness: 0.48, metalness: 0.45, bumpScale: 0.01 });
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.24, 14), paintMat);
  can.position.set(-0.42, 0.78 + 0.019 + 0.12, 0.04);
  can.castShadow = true;
  grp.add(can);

  const binMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#9c7850';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(40,26,12,0.22)';
    ctx.fillRect(0, ch * 0.45, cw, 16);
  }, { w: 128, h: 128, roughness: 0.90, bumpScale: 0.018 });
  const bin = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.30, 0.34, 2, 0.02), binMat);
  bin.position.set(0.26, 0.78 + 0.019 + 0.15, 0);
  bin.castShadow = true;
  grp.add(bin);

  const jugMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(14, ch * 0.3, cw - 28, ch * 0.38);
  }, { w: 128, h: 128, roughness: 0.45, bumpScale: 0.012 });
  const jug = new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.28, 0.14, 2, 0.03), jugMat);
  jug.position.set(-0.18, 1.32 + 0.019 + 0.14, 0.02);
  jug.castShadow = true;
  grp.add(jug);

  grp.userData.surfaceY = h;
  return grp;
}

/**
 * Reusable Coiled Hanging Garden Hose on rusted wall hook with brass spray nozzle.
 */
export function buildGardenHose({
  radius = 0.25,
  coils = 5,
  hoseHex = '#2e6e3e',
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'garden_hose_25d';

  const hoseMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = hoseHex;
    ctx.fillRect(0, 0, cw, ch);
    for (let x = 0; x < cw; x += 14) {
      ctx.fillStyle = 'rgba(12,34,18,0.28)';
      ctx.fillRect(x, 0, 5, ch);
    }
    ctx.fillStyle = 'rgba(200,235,205,0.14)';
    ctx.fillRect(0, ch * 0.35, cw, ch * 0.18);
  }, { w: 128, h: 128, roughness: 0.62, bumpScale: 0.020 });

  const hookMat = makeMetalMat(0x5b321e, 0.68, 0.45);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.03), hookMat);
  plate.position.set(0, radius * 0.72, -0.04);
  grp.add(plate);
  const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.18, 10), hookMat);
  peg.rotation.x = Math.PI * 0.5;
  peg.position.set(0, radius * 0.72, 0.05);
  grp.add(peg);

  for (let i = 0; i < coils; i++) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(radius - (i % 2) * 0.014, 0.024, 10, 24), hoseMat);
    loop.position.set((i % 2 === 0 ? -0.008 : 0.008), 0, 0.02 + i * 0.026);
    loop.castShadow = true;
    grp.add(loop);
  }

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 10), hoseMat);
  tail.position.set(radius * 0.78, -0.18, 0.08);
  tail.rotation.z = -0.14;
  grp.add(tail);

  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.028, 0.11, 10), makeMetalMat(0xc89e3c, 0.35, 0.8));
  nozzle.position.set(radius * 0.84, -0.40, 0.08);
  nozzle.rotation.z = -0.14;
  grp.add(nozzle);

  return grp;
}

/**
 * Reusable Retractable Utility / Box Cutter with exposed metallic snap-off blade (`attachToActorHand` compatible).
 */
export function buildUtilityCutter({
  length = 0.24,
  bodyHex = '#d99b16',
  bladeExtended = 1.0,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'utility_cutter_25d';

  const bodyMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = bodyHex;
    ctx.fillRect(0, 0, cw, ch);
    // Non-slip black grip stripes
    ctx.fillStyle = '#1e2024';
    ctx.fillRect(0, ch * 0.65, cw, ch * 0.35);
    for (let x = 24; x < cw - 20; x += 18) {
      ctx.fillStyle = 'rgba(18,20,24,0.72)';
      ctx.fillRect(x, 10, 8, ch * 0.42);
    }
  }, { w: 256, h: 128, roughness: 0.50, bumpScale: 0.018 });

  const steelMat = makeMetalMat(0xc8d0da, 0.20, 0.90);
  const darkMat = makeMetalMat(0x202328, 0.55);

  const body = new THREE.Mesh(new RoundedBoxGeometry(length * 0.72, 0.048, 0.026, 2, 0.008), bodyMat);
  body.castShadow = true;
  grp.add(body);

  const slider = new THREE.Mesh(new RoundedBoxGeometry(0.036, 0.020, 0.032, 2, 0.004), darkMat);
  slider.position.set(length * 0.14, 0.024, 0);
  grp.add(slider);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.034, 0.018), darkMat);
  nose.position.set(length * 0.38, 0.002, 0);
  grp.add(nose);

  // Angled snap-off metallic blade tip
  const bladeGrp = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.024, 0.005), steelMat);
  blade.position.set(0.032, 0, 0);
  bladeGrp.add(blade);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.026, 4), steelMat);
  tip.rotation.z = -Math.PI * 0.5;
  tip.rotation.x = Math.PI * 0.25;
  tip.position.set(0.078, -0.002, 0);
  bladeGrp.add(tip);
  grp.add(bladeGrp);

  grp.userData.setBladeExtended = (u) => {
    const c = Math.max(0, Math.min(1, u));
    bladeGrp.position.set(length * 0.36 + (c - 1) * 0.055, 0.002, 0);
    bladeGrp.visible = c > 0.05;
  };
  grp.userData.setBladeExtended(bladeExtended);
  return grp;
}

/**
 * Reusable Animated Cluster of 2-3 Hovering Flies (`userData.update(t)`), initialized at `(0,0)` before Box3 (`F-016`).
 */
export function buildBuzzingFlies({
  count = 3,
  spread = 0.40,
  scale = 1.85,
} = {}) {
  const grp = new THREE.Group();
  grp.name = 'buzzing_flies_25d';

  const bodyMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.fillStyle = '#0d0f14';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(54, 78, 66, 0.55)';
    for (let y = 8; y < ch; y += 14) {
      ctx.fillRect(0, y, cw, 4);
    }
  }, { w: 64, h: 64, roughness: 0.32, metalness: 0.42, bumpScale: 0.015 });

  const wingMat = makeCanvasPBR((ctx, cw, ch) => {
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(214, 228, 238, 0.72)';
    ctx.beginPath();
    ctx.ellipse(cw * 0.5, ch * 0.5, cw * 0.44, ch * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(22, 26, 30, 0.85)';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cw * 0.12, ch * 0.5);
    ctx.lineTo(cw * 0.88, ch * 0.36);
    ctx.moveTo(cw * 0.20, ch * 0.5);
    ctx.lineTo(cw * 0.80, ch * 0.66);
    ctx.stroke();
  }, { w: 64, h: 64, roughness: 0.22, transparent: true, opacity: 0.86, side: THREE.DoubleSide, clamp: true });
  wingMat.alphaTest = 0.15;

  const flies = [];
  const s = scale;
  for (let i = 0; i < count; i++) {
    const f = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.011 * s, 8, 6), bodyMat);
    head.position.set(0.018 * s, 0.002 * s, 0);
    f.add(head);
    const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.015 * s, 8, 6), bodyMat);
    thorax.scale.set(1.15, 0.95, 0.95);
    f.add(thorax);
    const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.019 * s, 8, 6), bodyMat);
    abdomen.scale.set(1.45, 0.92, 0.92);
    abdomen.position.set(-0.024 * s, -0.003 * s, 0);
    f.add(abdomen);
    const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.040 * s, 0.022 * s), wingMat);
    wingL.position.set(-0.004 * s, 0.014 * s, -0.018 * s);
    wingL.rotation.y = 0.42;
    f.add(wingL);
    const wingR = new THREE.Mesh(new THREE.PlaneGeometry(0.040 * s, 0.022 * s), wingMat);
    wingR.position.set(-0.004 * s, 0.014 * s, 0.018 * s);
    wingR.rotation.y = -0.42;
    f.add(wingR);
    // Initialize strictly at (0, 0, 0) before any Box3 grounding check (F-016!)
    f.position.set(0, 0, 0);
    grp.add(f);
    flies.push({
      mesh: f,
      wingL,
      wingR,
      phase: i * 2.17,
      rx: spread * (0.55 + (i % 3) * 0.22),
      ry: spread * (0.38 + (i % 2) * 0.20),
      rz: spread * 0.30,
      speed: 2.8 + i * 0.65,
    });
  }

  grp.userData.update = (t) => {
    for (const fl of flies) {
      const a = t * fl.speed + fl.phase;
      fl.mesh.position.set(
        Math.sin(a) * fl.rx + Math.cos(a * 2.3) * 0.04,
        Math.sin(a * 1.7 + 0.5) * fl.ry,
        Math.cos(a * 0.9) * fl.rz,
      );
      fl.mesh.rotation.y = Math.cos(a) > 0 ? 0.15 : Math.PI - 0.15;
      const flap = Math.sin(t * 48 + fl.phase) * 0.60;
      fl.wingL.rotation.x = 0.42 + flap;
      fl.wingR.rotation.x = -0.42 - flap;
    }
  };
  grp.userData.update(0);
  return grp;
}

/**
 * Reusable `H1_p1p4_bold`-styled 2.5D close-up insert hand/wrist mesh for macro beats
 * (`pinch_bills` for Cut 02 mailbox envelopes, `grip_cutter` for Cut 14 utility cutter, `grip_box` for box corners).
 * Uses #e3ab82 kayumanggi skin, 14px #241715 ink outline, and #9a5b44 cuff with front/back sandwich planes.
 */
export function buildInsertHand({
  side = 'right',
  pose = 'pinch_bills',
  skinHex = '#e3ab82',
  shadeHex = '#bf845a',
  inkHex = '#241715',
  cuffHex = '#9a5b44',
  knuckleTension = false,
  scale = 1.0,
} = {}) {
  const grp = new THREE.Group();
  grp.name = `insert_hand_25d_${pose}`;
  const lw = 14;

  if (pose === 'pinch_bills') {
    // Back plane (z = -0.015): 4 curled fingers supporting behind the right edge of utilityBills
    const backMat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.clearRect(0, 0, cw, ch);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = inkHex;
      ctx.fillStyle = shadeHex;
      const fingers = [
        [92, 118, 22, 132, 30],
        [98, 152, 18, 166, 30],
        [94, 184, 24, 198, 28],
        [88, 214, 34, 226, 24],
      ];
      for (const [x0, y0, x1, y1, fw] of fingers) {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineWidth = fw + lw * 1.4;
        ctx.strokeStyle = inkHex;
        ctx.stroke();
        ctx.lineWidth = fw;
        ctx.strokeStyle = shadeHex;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.ellipse(132, 168, 56, 62, 0.25, 0, Math.PI * 2);
      ctx.lineWidth = lw;
      ctx.strokeStyle = inkHex;
      ctx.stroke();
      ctx.fillStyle = shadeHex;
      ctx.fill();
    }, { w: 256, h: 256, roughness: 0.88, bumpScale: 0.006, side: THREE.DoubleSide, clamp: true });
    backMat.alphaTest = 0.40;
    const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.16), backMat);
    backPlane.position.set(0.095, 0.018, -0.016);
    backPlane.castShadow = true;
    grp.add(backPlane);

    // Front plane (z = +0.028): forearm w/ #9a5b44 pambahay cuff, wrist, and front pinching thumb/index
    const frontMat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.clearRect(0, 0, cw, ch);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Forearm skin connecting cuff to hand
      ctx.beginPath();
      ctx.moveTo(392, 68);
      ctx.lineTo(222, 238);
      ctx.lineWidth = 108 + lw * 2;
      ctx.strokeStyle = inkHex;
      ctx.stroke();
      ctx.lineWidth = 108;
      ctx.strokeStyle = skinHex;
      ctx.stroke();

      // Pambahay tee sleeve cuff (#9a5b44) at upper-right entry
      ctx.save();
      ctx.translate(418, 52);
      ctx.rotate(-0.74);
      ctx.fillStyle = cuffHex;
      ctx.strokeStyle = inkHex;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.roundRect(-78, -68, 178, 136, 20);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-64, -52);
      ctx.lineTo(-64, 52);
      ctx.stroke();
      ctx.restore();

      // Thumb heel + front pinching thumb gripping right edge of envelopes
      ctx.beginPath();
      ctx.ellipse(208, 258, 66, 48, -0.45, 0, Math.PI * 2);
      ctx.fillStyle = skinHex;
      ctx.strokeStyle = inkHex;
      ctx.lineWidth = lw;
      ctx.fill();
      ctx.stroke();

      // Pinching thumb pad reaching onto front face of envelopes
      ctx.beginPath();
      ctx.moveTo(205, 256);
      ctx.quadraticCurveTo(152, 272, 118, 286);
      ctx.lineWidth = 44 + lw * 1.4;
      ctx.strokeStyle = inkHex;
      ctx.stroke();
      ctx.lineWidth = 44;
      ctx.strokeStyle = skinHex;
      ctx.stroke();

      // Thumbnail accent & knuckle crease
      ctx.fillStyle = 'rgba(255, 238, 222, 0.55)';
      ctx.beginPath();
      ctx.ellipse(112, 288, 13, 9, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = inkHex;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(158, 256);
      ctx.lineTo(166, 282);
      ctx.stroke();
    }, { w: 512, h: 512, roughness: 0.86, bumpScale: 0.008, side: THREE.DoubleSide, clamp: true });
    frontMat.alphaTest = 0.40;
    const frontPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.30), frontMat);
    frontPlane.position.set(0.145, 0.068, 0.028);
    frontPlane.castShadow = true;
    grp.add(frontPlane);
  } else {
    // 'grip_cutter' or 'grip_box': close-up wrapped hand + forearm cuff
    const gripMat = makeCanvasPBR((ctx, cw, ch) => {
      ctx.clearRect(0, 0, cw, ch);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Forearm & #9a5b44 cuff entering from left-rear
      ctx.beginPath();
      ctx.moveTo(58, 146);
      ctx.lineTo(228, 238);
      ctx.lineWidth = 104 + lw * 2;
      ctx.strokeStyle = inkHex;
      ctx.stroke();
      ctx.lineWidth = 104;
      ctx.strokeStyle = skinHex;
      ctx.stroke();

      ctx.save();
      ctx.translate(64, 148);
      ctx.rotate(0.50);
      ctx.fillStyle = cuffHex;
      ctx.strokeStyle = inkHex;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.roundRect(-92, -64, 160, 128, 18);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Clenched palm + 4 fingers wrapped tightly over cutter handle / corner
      ctx.fillStyle = skinHex;
      ctx.strokeStyle = inkHex;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.roundRect(198, 168, 164, 144, 52);
      ctx.fill();
      ctx.stroke();

      // Clamping thumb on top slider
      ctx.beginPath();
      ctx.ellipse(278, 174, 62, 30, 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Curled finger ridges
      ctx.strokeStyle = inkHex;
      ctx.lineWidth = 8;
      for (const fy of [212, 246, 280]) {
        ctx.beginPath();
        ctx.moveTo(234, fy);
        ctx.lineTo(342, fy);
        ctx.stroke();
      }
      if (knuckleTension) {
        ctx.fillStyle = 'rgba(255, 246, 234, 0.88)';
        for (const fy of [196, 230, 264]) {
          ctx.beginPath();
          ctx.ellipse(308, fy, 18, 10, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }, { w: 512, h: 512, roughness: 0.86, bumpScale: 0.008, side: THREE.DoubleSide, clamp: true });
    gripMat.alphaTest = 0.40;
    const gripPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.30), gripMat);
    gripPlane.position.set(-0.04, 0.02, 0.024);
    gripPlane.castShadow = true;
    grp.add(gripPlane);
  }

  if (side === 'left') {
    grp.scale.set(-scale, scale, scale);
  } else {
    grp.scale.setScalar(scale);
  }
  return grp;
}

/**
 * Engine v6 (M2): Lit Thick 2D Illustrated Diorama Hero Card.
 * Mounts a human-approved normalized PNG onto a MeshStandardMaterial card (NEVER MeshBasicMaterial)
 * with physical backing thickness so E3 lights naturally unify 2D art with 3D architecture.
 */
export function buildLit2DHeroCard({
  textureUrl,
  width = 0.65,
  height = 0.65,
  thickness = 0.012,
  roughness = 0.88,
  alphaTest = 0.45,
  backingHex = 0x241715,
  name = 'lit_2d_hero_card',
} = {}) {
  const grp = new THREE.Group();
  grp.name = name;
  const loader = new THREE.TextureLoader();
  const tex = loader.load(textureUrl);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const frontMat = new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: tex,
    bumpScale: 0.004,
    alphaTest,
    transparent: false,
    roughness: Math.max(0.75, roughness),
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(width, height), frontMat);
  front.position.set(0, height * 0.5, thickness * 0.5);
  front.castShadow = true;
  front.receiveShadow = true;
  front.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: tex,
    alphaTest,
  });
  grp.add(front);

  const backMat = new THREE.MeshStandardMaterial({
    map: tex,
    color: new THREE.Color(backingHex),
    alphaTest,
    transparent: false,
    roughness: 0.95,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(width, height), backMat);
  back.position.set(0, height * 0.5, -thickness * 0.5);
  grp.add(back);

  grp.userData.isLit2DHeroCard = true;
  return grp;
}


