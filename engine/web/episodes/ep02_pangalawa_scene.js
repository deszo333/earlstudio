/**
 * =========================================================================
 * EARL STUDIO — GOLDEN BASE REFERENCE SCENE: EP02 ("Pangalawa Pero Panganay")
 * =========================================================================
 * RATIONALE FOR FUTURE AGENTS (READ EVERY COMMENT BEFORE WRITING A NEW SCENE):
 *
 * 1. AUDIO-FIRST ARCHITECTURE:
 *    - Real ElevenLabs female voiceover (`99.55s` speech + `0.12s` lead + `3.60s` Final Card = `103.27s`).
 *    - Sized to 33 shots (`avg 3.13s`, `max 3.96s` <= hard `5.5s` QA cap) so ZERO shots feel like dead holds.
 *
 * 2. WHY 6 DISTINCT SETS (INSTEAD OF 1 OR 2):
 *    - Giving each lighting/emotional chapter its own tailored shell (`bedroom_night`, `dining_flashback`,
 *      `work_desk`, `living_room`, `bedroom_rain_mirror`, `bedroom_dawn`) prevents set monotony (max set = 24%
 *      vs 45% QA cap) and lets every emotional shift carry a completely distinct palette, lighting rig, & prop layout.
 *
 * 3. PBR CACHE DEDUPLICATION (3x FASTER VM & COLAB STARTUP):
 *    - `pbr_textures.js` caches textures by `(type, hex)`. Reusing 3 shared wood hexes (`#4a3324`, `#5b3d28`,
 *      `#68462f`) and 4 plaster hexes across all 6 rooms gives rich visual variety while slashing CPU load time ~3x.
 *
 * 4. ZERO SOLID COLORS & MANDATORY ENCLOSED SHELLS:
 *    - Every custom room uses `buildRoomShell()` with mandatory textured ceiling (`y = 4.95`, `11x11` >= 8x8)
 *      and enclosed `+Z` reverse wall (`z = +5.5`) so reverse camera angles NEVER hit empty void.
 *    - Only genuine glowing screens/emissives/dust/rain/sunbeams carry `allowEmissiveSolid = true`.
 *
 * 5. DESK & DOORWAY OCCLUSION PREVENTION (LESSONS LEARNED FROM EP02 v1 -> v2):
 *    - `buildHouseInterior()` has a hallway partition wall + door at `z = +0.52`! Any `living_room` camera MUST
 *      sit inside the open sala (`z <= +0.35` looking toward `z = -3..-4.5`), never behind `z = +0.52`.
 *    - Bedroom desks (`rmDeskGrp`, `dawnDeskGrp`) are toggled visible ONLY on desk-focused shots (`S23-S24`, `S30`)
 *      so walking/standing/mirror shots NEVER clip actor legs through furniture!
 *
 * 6. GENDER-ACCURATE `r6_v4` CASTING:
 *    - Always specify explicit `hairStyle` (`'long_hair'`, `'bun'`, `'pigtails'`, `'parted'`) AND `outfit`
 *      (`'hoodie'`, `'office_polo'`, `'dress_glam'`, `'school_girl'`, `'school_boy'`) — omitting them falls back
 *      to the default male baseball cap + varsity jacket!
 *
 * 7. 9:16 VERTICAL FRUSTUM & CAPTION SAFETY:
 *    - At 9:16 portrait aspect (`0.5625`), horizontal FOV is narrow! Give multi-actor shots `fov 60-68` and pull
 *      cameras back cleanly so full actor bboxes stay inside `[-1.70, +1.70]` NDC.
 *    - `renderCaptions()` enforces a strict `<= 14`-char line budget so 78px bold words NEVER clip off 1080px edges.
 *
 * 8. `skipRender` FAST QA HOOK:
 *    - `window.__qaInspectScene(t)` calls `window.setFrame(t, true)` (updating all Three.js world matrices without
 *      burning redundant SwiftShader pixels), cutting 33-shot QA audits from 10 minutes down to ~45 seconds!
 */
import * as THREE from '../vendor/three.module.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { buildR6V4 } from '../archetypes/r6_v4.js';
import { applyActionPose } from '../core/animator.js';
import { evalFaceBlend } from '../core/faces_v4.js';
import { createSpatialGuard } from '../core/spatial_guard.js';
import {
  buildAmbientMotes,
  buildCandleFlickerLight,
  buildLightSweepSystem,
  buildRainSystem,
  buildSteamSystem,
  buildStoryClock,
  getImpactShake,
} from '../core/story_fx.js';
import {
  enableSetShadows,
  makeAcousticCeilingMat,
  makeCeramicMat,
  makeDecalMat,
  makeEmissiveSolidMat,
  makeFabricMat,
  makeFramedArtTex,
  makeGlassMat,
  makeKeyboardTex,
  makeLampshadeMat,
  makeLaptopScreenTex,
  makeMetalMat,
  makePaperMat,
  makePlasterMat,
  makeRugMat,
  makeShoeBoxTex,
  makeShoppingBagTex,
  makeTileFloorMat,
  makeWainscotMat,
  makeWoodMat,
} from '../core/pbr_textures.js';
import { buildHouseInterior } from '../environments/interior_sets_kit.js';

const W = 1080;
const H = 1920;

const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
const _urlScale = parseFloat(new URLSearchParams(window.location.search).get('scale') || '1');
let renderScale = Number.isFinite(_urlScale) ? Math.min(1.0, Math.max(0.4, _urlScale)) : 1.0;
renderer.setSize(Math.round(W * renderScale), Math.round(H * renderScale), false);
renderer.setPixelRatio(1);
window.setRenderScale = (s) => {
  const ns = Math.min(1.0, Math.max(0.4, Number(s) || 1.0));
  if (Math.abs(ns - renderScale) > 1e-4) {
    renderScale = ns;
    renderer.setSize(Math.round(W * renderScale), Math.round(H * renderScale), false);
  }
  return { width: canvas.width, height: canvas.height, scale: renderScale };
};
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c111d);
scene.fog = new THREE.FogExp2(0x101828, 0.016);

const spatialGuard = createSpatialGuard();

const camera = new THREE.PerspectiveCamera(54, W / H, 0.1, 140);

// Procedural PMREM environment map for soft interior light bounce (no external HDRI!)
function buildProceduralEnvMap() {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x283244);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(14, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0x38445c, side: THREE.BackSide })
  );
  envScene.add(dome);
  const warmTop = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: 0xffe4b8, side: THREE.DoubleSide })
  );
  warmTop.position.set(0, 7, 0);
  warmTop.rotation.x = Math.PI / 2;
  envScene.add(warmTop);
  const coolSide = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 10),
    new THREE.MeshBasicMaterial({ color: 0x8bb8e8, side: THREE.DoubleSide })
  );
  coolSide.position.set(-7, 2, 0);
  coolSide.rotation.y = Math.PI / 2;
  envScene.add(coolSide);
  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}
scene.environment = buildProceduralEnvMap();

// =========================================================================
// Core 3-Point + Rim + Facial Bounce Lighting Rig (2048px Shadows!)
// =========================================================================
const hemi = new THREE.HemisphereLight(0xd8e4ff, 0x3b3228, 0.78);
scene.add(hemi);

const key = new THREE.DirectionalLight(0xfff1dc, 1.55);
key.position.set(4.0, 7.6, 5.2);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 1;
key.shadow.camera.far = 36;
key.shadow.camera.left = -10;
key.shadow.camera.right = 10;
key.shadow.camera.top = 10;
key.shadow.camera.bottom = -10;
key.shadow.bias = -0.00045;
key.shadow.normalBias = 0.025;
scene.add(key);

const fill = new THREE.DirectionalLight(0x8bb8f0, 0.65);
fill.position.set(-5.0, 4.0, 3.5);
scene.add(fill);

const rim = new THREE.DirectionalLight(0xa5d8ff, 0.85);
rim.position.set(-2.5, 5.0, -5.8);
scene.add(rim);

const faceBounce = new THREE.PointLight(0xffe5c4, 0.85, 8.5, 1.4);
scene.add(faceBounce);

// =========================================================================
// Helper: Procedural Canvas2D Textures for Bespoke Story Props
// =========================================================================
function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

function makeFlatNormMap(valHex = '#808080') {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = valHex;
  g.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}
const FLAT_BUMP = makeFlatNormMap('#808080');
const FLAT_ROUGH = makeFlatNormMap('#dcdcdc');

function makePBRCanvasMat(tex, opts = {}) {
  return new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: opts.bumpMap || FLAT_BUMP,
    bumpScale: opts.bumpScale ?? 0.008,
    roughnessMap: opts.roughnessMap || FLAT_ROUGH,
    roughness: opts.roughness ?? 0.86,
    metalness: opts.metalness ?? 0.0,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveMap: opts.emissive ? tex : null,
    emissiveIntensity: opts.emissiveIntensity ?? 0.0,
    transparent: Boolean(opts.transparent),
    opacity: opts.opacity ?? 1.0,
    side: opts.side ?? THREE.FrontSide,
  });
}

// RATIONALE (Bespoke Story Props): Never drop actors into generic empty stock rooms!
// Every key story beat gets a crisp procedural Canvas2D PBR texture readable even on mute:
//   - texPhoneBalance: ₱243.50 + red INSUFFICIENT alert + Messenger ping (Scene 1 Hook)
//   - texFloralOilcloth: warm nostalgic Filipino dining table surface (Scene 2 Flashback)
//   - texPaydayCalendar: red-circled 15 & 30 paydays (Scene 3 Work Desk)
//   - texCrossedNotebook: IPON / CHECK-UP / BAGONG SAPATOS / PAHINGA crossed out w/ tear smudge (Scene 4)
//   - makeTransferCardTex: arcing MERALCO / TUBIG / GROCERIES / ALLOWANCE cards (Scene 3 Montage)
const texPhoneBalance = makeCanvasTex(512, 896, (g, w, h) => {
  g.fillStyle = '#091124';
  g.fillRect(0, 0, w, h);
  // Status bar 1:30 AM
  g.fillStyle = '#cfd6de';
  g.font = 'bold 30px sans-serif';
  g.fillText('1:30 AM', 36, 54);
  g.fillText('12%', w - 108, 54);
  // Blue bank card
  g.fillStyle = '#142a52';
  g.fillRect(32, 110, w - 64, 290);
  g.fillStyle = '#93c5fd';
  g.font = 'bold 28px sans-serif';
  g.fillText('AVAILABLE BALANCE', 58, 172);
  g.fillStyle = '#ffffff';
  g.font = 'bold 74px sans-serif';
  g.fillText('₱243.50', 58, 272);
  g.fillStyle = '#60a5fa';
  g.font = '24px sans-serif';
  g.fillText('Savings Account · **** 4812', 58, 344);
  // Red alert banner
  g.fillStyle = '#7f1d1d';
  g.fillRect(32, 435, w - 64, 155);
  g.strokeStyle = '#ef4444';
  g.lineWidth = 6;
  g.strokeRect(32, 435, w - 64, 155);
  g.fillStyle = '#fecaca';
  g.font = 'bold 30px sans-serif';
  g.fillText('⚠ INSUFFICIENT FOR', 58, 498);
  g.fillStyle = '#ffffff';
  g.font = 'bold 34px sans-serif';
  g.fillText('NEXT BILL (MERALCO)', 58, 550);
  // Messenger notification banner
  g.fillStyle = '#1e293b';
  g.fillRect(32, 635, w - 64, 140);
  g.fillStyle = '#38bdf8';
  g.beginPath(); g.arc(84, 705, 28, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f8fafc';
  g.font = 'bold 26px sans-serif';
  g.fillText('Messenger · Kuya', 132, 692);
  g.fillStyle = '#cbd5e1';
  g.font = '24px sans-serif';
  g.fillText('"May extra ka pa ba dyan?"', 132, 736);
});

const texFloralOilcloth = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#efe3cc';
  g.fillRect(0, 0, w, h);
  // Soft woven vintage check
  g.strokeStyle = 'rgba(180, 128, 86, 0.22)';
  g.lineWidth = 10;
  for (let i = 0; i < w; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
  }
  // Warm rose & sage floral motif
  for (let y = 32; y < h; y += 96) {
    for (let x = 32; x < w; x += 96) {
      g.fillStyle = '#5e7d5a';
      g.beginPath(); g.ellipse(x + 18, y + 8, 16, 7, 0.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(x - 16, y + 10, 16, 7, -0.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c2594b';
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        g.beginPath(); g.arc(x + Math.cos(a) * 10, y + Math.sin(a) * 10, 9, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = '#eab308';
      g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
    }
  }
}, 2, 2);

const texPaydayCalendar = makeCanvasTex(512, 640, (g, w, h) => {
  g.fillStyle = '#f8f5ed';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#b91c1c';
  g.fillRect(0, 0, w, 126);
  g.fillStyle = '#ffffff';
  g.font = 'bold 54px sans-serif';
  g.textAlign = 'center';
  g.fillText('PAYDAY', w / 2, 82);
  g.fillStyle = '#1e293b';
  g.font = 'bold 30px sans-serif';
  let day = 1;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 7; c++) {
      if (day > 30) break;
      const x = 48 + c * 68;
      const y = 190 + r * 84;
      g.fillText(String(day), x, y);
      if (day === 15 || day === 30) {
        g.strokeStyle = '#dc2626';
        g.lineWidth = 7;
        g.beginPath(); g.arc(x, y - 10, 28, 0, Math.PI * 2); g.stroke();
      }
      day++;
    }
  }
});

const texCrossedNotebook = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f4ecd8';
  g.fillRect(0, 0, w, h);
  // Spiral margin & blue ruled lines
  g.strokeStyle = 'rgba(220, 38, 38, 0.35)';
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(76, 0); g.lineTo(76, h); g.stroke();
  g.strokeStyle = 'rgba(59, 130, 246, 0.28)';
  g.lineWidth = 2;
  for (let y = 70; y < h; y += 52) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
  }
  const items = ['IPON', 'CHECK-UP', 'BAGONG SAPATOS', 'PAHINGA'];
  g.font = 'bold 40px sans-serif';
  items.forEach((txt, idx) => {
    const y = 132 + idx * 84;
    g.fillStyle = '#1e293b';
    g.fillText(txt, 96, y);
    // Bold ballpoint cross-out stroke
    g.strokeStyle = '#1d4ed8';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(88, y - 12);
    g.lineTo(96 + g.measureText(txt).width + 18, y - 16 + (idx % 2 === 0 ? 6 : -5));
    g.stroke();
  });
  // Tear smudge blur on bottom item
  const grad = g.createRadialGradient(240, 380, 6, 240, 380, 56);
  grad.addColorStop(0, 'rgba(59, 130, 246, 0.34)');
  grad.addColorStop(1, 'rgba(59, 130, 246, 0.0)');
  g.fillStyle = grad;
  g.beginPath(); g.arc(240, 380, 56, 0, Math.PI * 2); g.fill();
});

function makeTransferCardTex(title, amount, accentHex) {
  return makeCanvasTex(512, 224, (g, w, h) => {
    g.fillStyle = '#0f1d38';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = accentHex;
    g.lineWidth = 10;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = accentHex;
    g.fillRect(8, 8, 22, h - 16);
    g.fillStyle = '#93c5fd';
    g.font = 'bold 28px sans-serif';
    g.fillText('BANK TRANSFER SENT ✓', 52, 66);
    g.fillStyle = '#ffffff';
    g.font = 'bold 46px sans-serif';
    g.fillText(title, 52, 128);
    g.fillStyle = '#f87171';
    g.font = 'bold 44px sans-serif';
    g.fillText(amount, 52, 188);
  });
}

// =========================================================================
// Helper: Standard Enclosed Interior Shell (Mandatory Ceiling + +Z Wall!)
// =========================================================================
function buildRoomShell(group, opts = {}) {
  const w = opts.width ?? 11.0;
  const d = opts.depth ?? 11.0;
  const h = opts.height ?? 4.95;
  const wallMat = makePlasterMat(opts.wallHex || '#c7bfb2');
  const wainscotMat = makeWainscotMat(opts.wainscotHex || '#5f5349');
  const floorMat = opts.tileFloor
    ? makeTileFloorMat(opts.floorC1 || '#d4c3aa', opts.floorC2 || '#c4b196', '#8d7d69')
    : makeWoodMat(opts.floorHex || '#5a3f2d', { repeatX: 4, repeatY: 4 });
  const ceilMat = makeAcousticCeilingMat({ hex: opts.ceilHex || '#cfd6de' });
  const trimMat = makeWoodMat('#4a3324');

  const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), floorMat);
  floor.position.set(0, -0.1, 0);
  floor.name = 'room_floor';
  group.add(floor);

  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), ceilMat);
  ceiling.position.set(0, h, 0);
  ceiling.name = 'room_ceiling';
  group.add(ceiling);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.24), wallMat);
  backWall.position.set(0, h * 0.5, -d * 0.5);
  backWall.name = 'wall_back';
  group.add(backWall);

  // Enclosed +Z reverse wall so reverse camera angles NEVER hit void!
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.24), wallMat);
  frontWall.position.set(0, h * 0.5, d * 0.5);
  frontWall.name = 'wall_front_plusZ';
  group.add(frontWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, d), wallMat);
  leftWall.position.set(-w * 0.5, h * 0.5, 0);
  leftWall.name = 'wall_left';
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, d), wallMat);
  rightWall.position.set(w * 0.5, h * 0.5, 0);
  rightWall.name = 'wall_right';
  group.add(rightWall);

  // Lower wainscoting + baseboards for rich architectural depth
  const wainBack = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 1.05, 0.05), wainscotMat);
  wainBack.position.set(0, 0.525, -d * 0.5 + 0.14);
  group.add(wainBack);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 0.08, 0.08), trimMat);
  trim.position.set(0, 1.06, -d * 0.5 + 0.15);
  group.add(trim);

  return { w, d, h };
}

function buildWoodenChair(parent, x, z, rotY = 0) {
  const g = new THREE.Group();
  const wood = makeWoodMat('#68462f');
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.07, 0.54, 2, 0.02), wood);
  seat.position.y = 0.52;
  g.add(seat);
  const back = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.62, 0.06, 2, 0.02), wood);
  back.position.set(0, 0.86, -0.24);
  g.add(back);
  for (const [lx, lz] of [[-0.22, -0.21], [0.22, -0.21], [-0.22, 0.21], [0.22, 0.21]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 0.06), wood);
    leg.position.set(lx, 0.26, lz);
    g.add(leg);
  }
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  parent.add(g);
  return g;
}

// =========================================================================
// SET 1: bedroom_night (1:30 AM Hook — Fan Shadow, Slatted Blinds, Phone Glow)
// RATIONALE: Cold blue phone PointLight + slatted blinds + spinning ceiling fan shadow + 1:30 AM clock
// immediately communicate sleepless 1:30 AM financial exhaustion on frame 0 without a single title card.
// =========================================================================
const grpBedNight = new THREE.Group();
scene.add(grpBedNight);
buildRoomShell(grpBedNight, { wallHex: '#7e939e', wainscotHex: '#43525c', floorHex: '#4a3324', ceilHex: '#cfd6de' });

// Bed + quilted blanket + pillow
const bedWood = makeWoodMat('#4a3324');
const quiltMat = makeFabricMat('#334e68');
const pillowMat = makeFabricMat('#cbd5e1');
const bedFrame = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.45, 2.2, 3, 0.05), bedWood);
bedFrame.position.set(-0.1, 0.225, -1.65);
grpBedNight.add(bedFrame);
const headboard = new THREE.Mesh(new RoundedBoxGeometry(2.45, 1.35, 0.14, 3, 0.04), bedWood);
headboard.position.set(-0.1, 0.85, -2.72);
grpBedNight.add(headboard);
const mattress = new THREE.Mesh(new RoundedBoxGeometry(2.26, 0.34, 2.05, 3, 0.06), quiltMat);
mattress.position.set(-0.1, 0.60, -1.62);
grpBedNight.add(mattress);
const pillow = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.24, 0.52, 3, 0.08), pillowMat);
pillow.position.set(-0.1, 0.86, -2.30);
grpBedNight.add(pillow);

// Nightstand + spinning ceiling fan + story clock (1:30 AM)
const nightStand = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.72, 0.58, 3, 0.03), bedWood);
nightStand.position.set(1.52, 0.36, -1.95);
grpBedNight.add(nightStand);

const bedNightClock = buildStoryClock(grpBedNight, [1.55, 2.55, -5.32], { hours: 1, minutes: 30, radius: 0.32 });

// Spinning ceiling fan overhead casting live shadow!
const fanPivot = new THREE.Group();
fanPivot.position.set(0, 4.45, -1.1);
const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.14, 16), makeMetalMat('#334155'));
fanPivot.add(fanHub);
const fanBladeMat = makeWoodMat('#4a3324');
for (let b = 0; b < 4; b++) {
  const blade = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.03, 0.22), fanBladeMat);
  const a = (b / 4) * Math.PI * 2;
  blade.position.set(Math.cos(a) * 0.78, 0, Math.sin(a) * 0.78);
  blade.rotation.y = -a;
  fanPivot.add(blade);
}
grpBedNight.add(fanPivot);

// Slatted window blinds on left-back wall + fractured cold streetlamp rays
const blindFrame = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.15, 0.12), bedWood);
blindFrame.position.set(-2.35, 2.25, -5.32);
grpBedNight.add(blindFrame);
const blindGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 1.98), makeEmissiveSolidMat(0x28456e, 0.65));
blindGlass.position.set(-2.35, 2.25, -5.25);
grpBedNight.add(blindGlass);
const slatMat = makePlasterMat('#7e939e');
for (let s = 0; s < 11; s++) {
  const slat = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 0.05), slatMat);
  slat.position.set(-2.35, 1.38 + s * 0.175, -5.21);
  slat.rotation.x = 0.35;
  grpBedNight.add(slat);
}

// Hero Smartphone prop (₱243.50 + red Insufficient alert + blue glow on narrator's face!)
const heroPhoneGrp = new THREE.Group();
heroPhoneGrp.position.set(0.12, 1.24, -0.58);
heroPhoneGrp.rotation.set(-0.32, -0.18, 0.0);
const phoneBody = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.64, 0.035, 2, 0.015), makeMetalMat('#18181b'));
heroPhoneGrp.add(phoneBody);
const phoneScreenMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(0.32, 0.58),
  makePBRCanvasMat(texPhoneBalance, { emissive: '#60a5fa', emissiveIntensity: 0.95 })
);
phoneScreenMesh.position.z = 0.020;
heroPhoneGrp.add(phoneScreenMesh);
grpBedNight.add(heroPhoneGrp);

const phoneBlueGlow = new THREE.PointLight(0x60a5fa, 3.6, 5.5, 1.5);
phoneBlueGlow.position.set(0.05, 1.38, -0.55);
grpBedNight.add(phoneBlueGlow);

const bedNightMotes = buildAmbientMotes(grpBedNight, { count: 24, color: 0x93c5fd, spread: { x: 6, y: 3.6, z: 5 } });
enableSetShadows(grpBedNight);

// =========================================================================
// SET 2: dining_flashback (Warm Hazy Dining Table, Floral Oilcloth, Rice+Egg, Sliding Envelope)
// RATIONALE: Warm amber key + swaying pendant bulb creates instant flashback contrast vs cold blue Scene 1.
// Steaming plain rice + burnt-edge fried egg anchors foreground sacrifice; sliding white envelope in S12
// visualizes money leaving her hands without literal UI bubbles.
// =========================================================================
const grpDining = new THREE.Group();
scene.add(grpDining);
buildRoomShell(grpDining, { wallHex: '#d5b999', wainscotHex: '#6c4f38', tileFloor: true, floorC1: '#d8c5a8', floorC2: '#c9b394', ceilHex: '#f0e3d0' });

// Swaying single warm pendant bulb overhead!
const bulbPivot = new THREE.Group();
bulbPivot.position.set(0, 4.85, -0.85);
const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.55, 8), makeMetalMat('#1f2937'));
cord.position.y = -0.78;
bulbPivot.add(cord);
const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 18, 1, true), makeLampshadeMat('#f5d59c', 0.65));
shade.position.y = -1.55;
bulbPivot.add(shade);
const bulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), makeEmissiveSolidMat(0xffd685, 2.4));
bulbMesh.position.y = -1.62;
bulbPivot.add(bulbMesh);
const diningBulbLight = buildCandleFlickerLight(bulbPivot, [0, -1.72, 0], { color: 0xffc670, intensity: 4.2, distance: 12, flickerAmp: 0.08, haloSize: 0.45 });
grpDining.add(bulbPivot);

// Narrow wooden dining table draped in floral oilcloth
const tableMat = makeWoodMat('#5b3d28');
const oilclothMat = makePBRCanvasMat(texFloralOilcloth, { roughness: 0.72 });
const dTableTop = new THREE.Mesh(new RoundedBoxGeometry(3.35, 0.10, 1.35, 3, 0.03), oilclothMat);
dTableTop.position.set(0, 0.90, -0.78);
grpDining.add(dTableTop);
for (const [lx, lz] of [[-1.50, -0.22], [1.50, -0.22], [-1.50, -1.34], [1.50, -1.34]]) {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.88, 0.09), tableMat);
  leg.position.set(lx, 0.44, lz);
  grpDining.add(leg);
}
buildWoodenChair(grpDining, -1.15, -1.35, 0.15);
buildWoodenChair(grpDining, 0.0, -1.42, 0.0);
buildWoodenChair(grpDining, 1.15, -1.35, -0.15);

// Hero Bowl of Plain Rice + Fried Egg with Crisp Burnt Edge + Steam!
const riceBowlGrp = new THREE.Group();
riceBowlGrp.position.set(-0.14, 0.96, -0.52);
const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.13, 18), makeCeramicMat('#f1f5f9'));
bowl.position.y = 0.065;
riceBowlGrp.add(bowl);
const riceMound = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), makePlasterMat('#f8fafc'));
riceMound.scale.set(1, 0.42, 1);
riceMound.position.y = 0.125;
riceBowlGrp.add(riceMound);
const eggBurntEdge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.145, 0.018, 16), makeWoodMat('#68462f'));
eggBurntEdge.position.set(0.02, 0.165, 0.01);
riceBowlGrp.add(eggBurntEdge);
const eggWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.128, 0.022, 16), makeCeramicMat('#fffdf5'));
eggWhite.position.set(0.02, 0.172, 0.01);
riceBowlGrp.add(eggWhite);
const eggYolk = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), makeEmissiveSolidMat(0xf59e0b, 0.18));
eggYolk.scale.set(1, 0.55, 1);
eggYolk.position.set(0.03, 0.19, 0.0);
riceBowlGrp.add(eggYolk);
grpDining.add(riceBowlGrp);
const diningSteam = buildSteamSystem(grpDining, [-0.14, 1.15, -0.52], { count: 12, radius: 0.12, height: 0.78, opacity: 0.28, scale: 0.22 });

// Crisp White Cash Envelope sliding across the oilcloth in S12!
const slideEnvelope = new THREE.Mesh(
  new RoundedBoxGeometry(0.38, 0.028, 0.22, 2, 0.008),
  makePaperMat('#f8fafc')
);
slideEnvelope.position.set(-0.55, 0.97, -0.62);
grpDining.add(slideEnvelope);

// Framed family photo + wall clock + sideboard on back wall
const famPhoto = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.85), makeDecalMat(makeFramedArtTex('family_sala')));
famPhoto.position.set(-1.85, 2.35, -5.32);
grpDining.add(famPhoto);
const diningClock = buildStoryClock(grpDining, [1.85, 2.55, -5.32], { hours: 7, minutes: 10, radius: 0.30 });
const diningMotes = buildAmbientMotes(grpDining, { count: 22, color: 0xffdf9e, spread: { x: 6, y: 3.5, z: 5 } });
enableSetShadows(grpDining);

// =========================================================================
// SET 3: work_desk (Cool Gooseneck Lamp, Steaming 3-in-1 Mug, Balm, Calendar, Transfer Cards)
// RATIONALE: Cool cyan gooseneck lamp + steaming chipped 3-in-1 mug + green balm jar + red-circled PAYDAY
// calendar + arcing translucent bank transfer cards sell the exhausting breadwinner loop instantly.
// =========================================================================
const grpWorkDesk = new THREE.Group();
scene.add(grpWorkDesk);
buildRoomShell(grpWorkDesk, { wallHex: '#7e939e', wainscotHex: '#475569', floorHex: '#4a3324', ceilHex: '#cfd6de' });

// Wooden desk + laptop + keyboard + mouse
const deskWood = makeWoodMat('#5b3d28');
const deskTop = new THREE.Mesh(new RoundedBoxGeometry(2.65, 0.09, 1.10, 3, 0.025), deskWood);
deskTop.position.set(0, 0.88, -0.65);
grpWorkDesk.add(deskTop);
for (const [lx, lz] of [[-1.18, -0.18], [1.18, -0.18], [-1.18, -1.12], [1.18, -1.12]]) {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), deskWood);
  leg.position.set(lx, 0.43, lz);
  grpWorkDesk.add(leg);
}
buildWoodenChair(grpWorkDesk, 0, -1.32, 0);

// Open Laptop
const lapBase = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.032, 0.46, 2, 0.01), makeMetalMat('#334155'));
lapBase.position.set(-0.04, 0.94, -0.62);
grpWorkDesk.add(lapBase);
const lapKeys = new THREE.Mesh(new THREE.PlaneGeometry(0.60, 0.34), makeDecalMat(makeKeyboardTex('desktop')));
lapKeys.rotation.x = -Math.PI / 2;
lapKeys.position.set(-0.04, 0.96, -0.60);
grpWorkDesk.add(lapKeys);
const lapLid = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.44, 0.028, 2, 0.01), makeMetalMat('#1e293b'));
lapLid.position.set(-0.04, 1.15, -0.40);
lapLid.rotation.x = -0.22;
grpWorkDesk.add(lapLid);
const lapScr = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.38), makePBRCanvasMat(makeLaptopScreenTex('desktop'), { emissive: '#60a5fa', emissiveIntensity: 0.72 }));
lapScr.position.set(-0.04, 1.15, -0.42);
lapScr.rotation.y = Math.PI;
lapScr.rotation.x = 0.22;
grpWorkDesk.add(lapScr);

// Chipped 3-in-1 Coffee Mug + Steam + Green Rub-On Balm Jar!
const coffeeMug = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.16, 16), makeCeramicMat('#e2e8f0'));
coffeeMug.position.set(-0.62, 1.00, -0.55);
grpWorkDesk.add(coffeeMug);
const deskSteam = buildSteamSystem(grpWorkDesk, [-0.62, 1.10, -0.55], { count: 12, radius: 0.07, height: 0.72, opacity: 0.32, scale: 0.20 });

const balmJar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.085, 14), makeCeramicMat('#16a34a'));
balmJar.position.set(0.48, 0.97, -0.52);
grpWorkDesk.add(balmJar);
const balmCap = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.025, 14), makeCeramicMat('#f8fafc'));
balmCap.position.set(0.48, 1.025, -0.52);
grpWorkDesk.add(balmCap);

// Cool Gooseneck Desk Lamp (positioned at far desk edge so lampHead never clips seated shoulders!)
const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.72, 10), makeMetalMat('#1e293b'));
lampStem.position.set(-1.26, 1.28, -0.62);
grpWorkDesk.add(lampStem);
const lampHead = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.22, 14), makeMetalMat('#334155'));
lampHead.position.set(-1.12, 1.68, -0.62);
lampHead.rotation.z = -0.55;
grpWorkDesk.add(lampHead);
const deskLampGlow = new THREE.PointLight(0xbae6fd, 3.8, 7.5, 1.4);
deskLampGlow.position.set(-1.02, 1.56, -0.62);
grpWorkDesk.add(deskLampGlow);
spatialGuard.registerSolid(lampStem, 'work_desk_lamp_stem', { set: 'work_desk', margin: 0.01 });
spatialGuard.registerSolid(lampHead, 'work_desk_lamp_head', { set: 'work_desk', margin: 0.01 });

// Wall Calendar with Red Payday Circles + Clock
const calMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.18), makePBRCanvasMat(texPaydayCalendar));
calMesh.position.set(-1.35, 2.25, -5.32);
grpWorkDesk.add(calMesh);
const deskClock = buildStoryClock(grpWorkDesk, [1.45, 2.45, -5.32], { hours: 11, minutes: 15, radius: 0.30 });

// 4 Translucent Glowing GCash / Bank Transfer Cards arcing out in S14-S15!
const transferSpecs = [
  { title: 'MERALCO', amt: '-₱4,200', col: '#f59e0b', wave: 1, x0: 0.35, x1: -1.15, delay: 0.05 },
  { title: 'TUBIG BILL', amt: '-₱850', col: '#38bdf8', wave: 1, x0: 0.35, x1: 1.18, delay: 0.32 },
  { title: 'GROCERIES', amt: '-₱3,500', col: '#34d399', wave: 2, x0: 0.35, x1: -1.10, delay: 0.05 },
  { title: 'ALLOWANCE', amt: '-₱2,000', col: '#a78bfa', wave: 2, x0: 0.35, x1: 1.12, delay: 0.32 },
];
const transferCards = transferSpecs.map((spec) => {
  const tex = makeTransferCardTex(spec.title, spec.amt, spec.col);
  const mat = makePBRCanvasMat(tex, { emissive: spec.col, emissiveIntensity: 0.85, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
  mat.userData.allowEmissiveSolid = true;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.42), mat);
  mesh.visible = false;
  mesh.userData.allowEmissiveSolid = true;
  grpWorkDesk.add(mesh);
  return { ...spec, mesh, mat };
});

const deskMotes = buildAmbientMotes(grpWorkDesk, { count: 22, color: 0xbae6fd, spread: { x: 6, y: 3.5, z: 5 } });
enableSetShadows(grpWorkDesk);

// =========================================================================
// SET 4: living_room (Idle Siblings, Unboxed Sneakers & Shopping Paper Bags!)
// RATIONALE: Bright warm daylight contrasts brutally with her dark work desk. IMPORTANT: buildHouseInterior()
// places a hallway door partition at z=+0.52, so all loot & actors live in the open sala (z=-1.8..-4.6)
// and cameras stay at z <= +0.35 to guarantee zero door occlusion!
// =========================================================================
const grpLiving = new THREE.Group();
scene.add(grpLiving);
const livingHandles = buildHouseInterior(grpLiving);

// Enrich living room with crisp unboxed sneaker boxes + delivered shopping bags!
const lootGrp = new THREE.Group();
const boxColors = [['APEX', '#f97316', -1.05, 0.15, -2.15, 0.25], ['RUN', '#2563eb', -0.52, 0.15, -2.02, -0.35]];
for (const [brand, col, bx, by, bz, ry] of boxColors) {
  const sb = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.26, 0.32, 2, 0.015), makePBRCanvasMat(makeShoeBoxTex(brand, col)));
  sb.position.set(bx, by, bz);
  sb.rotation.y = ry;
  lootGrp.add(sb);
}
const bagColors = [['STYLE', '#ec4899', 0.65, 0.26, -2.25, -0.20], ['MALL', '#f59e0b', 1.08, 0.26, -2.08, 0.32], ['TREND', '#10b981', 0.88, 0.24, -1.82, 0.12]];
for (const [brand, col, bx, by, bz, ry] of bagColors) {
  const bag = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.48, 0.18, 2, 0.015), makePBRCanvasMat(makeShoppingBagTex(brand, col)));
  bag.position.set(bx, by, bz);
  bag.rotation.y = ry;
  lootGrp.add(bag);
}
grpLiving.add(lootGrp);
const livingMotes = buildAmbientMotes(grpLiving, { count: 20, color: 0xffe8b8, spread: { x: 7, y: 3.8, z: 6 } });
enableSetShadows(grpLiving);

// =========================================================================
// SET 5: bedroom_rain_mirror (Rainy Jalousie Window, Headlights, Crossed-Out Notebook, Dim Mirror)
// RATIONALE: Combines 3 emotional beats cleanly by toggling rmDeskGrp (only S23-S24) vs mirrorGrp (S26-S28):
// rain + buildLightSweepSystem car headlights (S22), crossed-out goals notebook (S23-S24), clear floor walk
// (S25), and narrator_mirror framed dead-center inside the dim vanity mirror (S26-S28) with heartbroken fade!
// =========================================================================
const grpRainMirror = new THREE.Group();
scene.add(grpRainMirror);
buildRoomShell(grpRainMirror, { wallHex: '#7e939e', wainscotHex: '#3b4652', floorHex: '#4a3324', ceilHex: '#cfd6de' });

// Jalousie window on left side with rain streaks & sweeping car headlights!
const jalFrame = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.25, 0.14), makeWoodMat('#4a3324'));
jalFrame.position.set(-2.45, 2.15, -5.32);
grpRainMirror.add(jalFrame);
const jalGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 2.08), makeGlassMat({ color: '#1e3a5f', opacity: 0.48 }));
jalGlass.position.set(-2.45, 2.15, -5.24);
grpRainMirror.add(jalGlass);
for (let j = 0; j < 10; j++) {
  const blade = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.04, 0.12), makeGlassMat({ color: '#64748b', opacity: 0.52 }));
  blade.position.set(-2.45, 1.25 + j * 0.195, -5.20);
  blade.rotation.x = 0.25;
  grpRainMirror.add(blade);
}

const rainFX = buildRainSystem(grpRainMirror, { count: 48, spread: { x: 4.5, y: 4.5, z: 3.0 }, origin: [-2.1, 0, -4.6] });
const headlightSweep = buildLightSweepSystem(grpRainMirror, {
  color: 0xffd28a,
  maxIntensity: 20.0,
  fromPos: [-2.8, 2.2, -4.8],
  toPos: [2.4, 1.9, -0.6],
  targetFrom: [-1.4, 1.5, -1.3],
  targetTo: [1.5, 1.6, -0.5],
  triggerU: 0.18,
  spanU: 0.52,
  beamOpacity: 0.24,
});

// Wooden vanity desk + Crossed-Out Spiral Notebook prop (shown cleanly only on notebook desk shots!)
const rmDeskGrp = new THREE.Group();
const rmDesk = new THREE.Mesh(new RoundedBoxGeometry(2.35, 0.08, 0.95, 2, 0.02), makeWoodMat('#4a3324'));
rmDesk.position.set(0.05, 0.88, -0.65);
rmDeskGrp.add(rmDesk);
for (const [lx, lz] of [[-1.05, -0.25], [1.15, -0.25], [-1.05, -1.05], [1.15, -1.05]]) {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), makeWoodMat('#4a3324'));
  leg.position.set(lx, 0.43, lz);
  rmDeskGrp.add(leg);
}
const heroNotebook = new THREE.Mesh(
  new RoundedBoxGeometry(0.76, 0.035, 0.62, 2, 0.008),
  makePBRCanvasMat(texCrossedNotebook)
);
heroNotebook.position.set(0.14, 0.95, -0.45);
heroNotebook.rotation.set(0.32, -0.12, 0.0);
rmDeskGrp.add(heroNotebook);
grpRainMirror.add(rmDeskGrp);

// Hero Vanity Mirror Frame on back-mid alcove (z = -1.42), widened so narrator_mirror's head & raised arms fit cleanly inside!
const mirrorGrp = new THREE.Group();
mirrorGrp.position.set(0.05, 1.68, -1.42);
const mFrameMat = makeWoodMat('#5b3d28');
const mTop = new THREE.Mesh(new RoundedBoxGeometry(2.36, 0.12, 0.14, 2, 0.02), mFrameMat); mTop.position.y = 1.24; mirrorGrp.add(mTop);
const mBot = new THREE.Mesh(new RoundedBoxGeometry(2.36, 0.12, 0.14, 2, 0.02), mFrameMat); mBot.position.y = -1.18; mirrorGrp.add(mBot);
const mLeft = new THREE.Mesh(new RoundedBoxGeometry(0.12, 2.48, 0.14, 2, 0.02), mFrameMat); mLeft.position.x = -1.12; mirrorGrp.add(mLeft);
const mRight = new THREE.Mesh(new RoundedBoxGeometry(0.12, 2.48, 0.14, 2, 0.02), mFrameMat); mRight.position.x = 1.12; mirrorGrp.add(mRight);
// Subtle translucent dusty mirror glass sheen
const mSheen = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 2.30), makeGlassMat({ color: '#cfd6de', opacity: 0.12 }));
mSheen.position.z = 0.05;
mirrorGrp.add(mSheen);
const mirrorBulb = buildCandleFlickerLight(mirrorGrp, [0, 1.38, 0.22], { color: 0xffd59e, intensity: 2.8, distance: 6.5, flickerAmp: 0.06, haloSize: 0.30 });
grpRainMirror.add(mirrorGrp);
spatialGuard.registerSolid(mTop, 'mirror_frame_top', { set: 'bedroom_rain_mirror', margin: 0.01 });
spatialGuard.registerSolid(mBot, 'mirror_frame_bottom', { set: 'bedroom_rain_mirror', margin: 0.01 });
spatialGuard.registerSolid(mLeft, 'mirror_frame_left', { set: 'bedroom_rain_mirror', margin: 0.01 });
spatialGuard.registerSolid(mRight, 'mirror_frame_right', { set: 'bedroom_rain_mirror', margin: 0.01 });

const rmClock = buildStoryClock(grpRainMirror, [2.15, 2.55, -5.32], { hours: 11, minutes: 45, radius: 0.30 });
const rmMotes = buildAmbientMotes(grpRainMirror, { count: 22, color: 0x93c5fd, spread: { x: 6, y: 3.5, z: 5 } });
enableSetShadows(grpRainMirror);

// =========================================================================
// SET 6: bedroom_dawn (Golden-Hour Sunbeams, Rippling Curtains, Face-Down Phone, Opening Sash Window)
// RATIONALE: Visual emotional release — clock jumps to 6:15 AM, golden sunbeam + drifting dust motes warm
// the room, phone goes face-down on wood (S30, dawnDeskGrp visible only here so S31 walk has clear floor!),
// animated sash window swings open (S32) with rippling curtains + neutral->hopeful faceFade, then Final Card.
// =========================================================================
const grpDawn = new THREE.Group();
scene.add(grpDawn);
buildRoomShell(grpDawn, { wallHex: '#e3cbb0', wainscotHex: '#8d6c53', floorHex: '#7d573a', ceilHex: '#f0e3d0' });

// Wooden desk + Phone placed FACE-DOWN on wood (shown cleanly on S30 only!)
const dawnDeskGrp = new THREE.Group();
const dawnDesk = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.08, 0.88, 2, 0.02), makeWoodMat('#68462f'));
dawnDesk.position.set(-0.08, 0.88, -0.52);
dawnDeskGrp.add(dawnDesk);
for (const [lx, lz] of [[-0.95, -0.16], [0.80, -0.16], [-0.95, -0.88], [0.80, -0.88]]) {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), makeWoodMat('#68462f'));
  leg.position.set(lx, 0.43, lz);
  dawnDeskGrp.add(leg);
}
const phoneFacedown = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.032, 0.48, 2, 0.01), makeMetalMat('#1f2937'));
phoneFacedown.position.set(0.08, 0.94, -0.42);
phoneFacedown.rotation.y = 0.25;
dawnDeskGrp.add(phoneFacedown);
grpDawn.add(dawnDeskGrp);

// Animated Opening Sash Window + Rippling Sheer Golden Curtains!
const winPos = [0.05, 2.15, -5.28];
const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.45, 0.16), makeWoodMat('#68462f'));
winFrame.position.set(winPos[0], winPos[1], winPos[2]);
grpDawn.add(winFrame);
const sunriseSky = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 2.24), makeEmissiveSolidMat(0xffd27d, 1.55));
sunriseSky.position.set(winPos[0], winPos[1], winPos[2] + 0.09);
grpDawn.add(sunriseSky);

const sashPivot = new THREE.Group();
sashPivot.position.set(winPos[0] - 1.04, winPos[1], winPos[2] + 0.14);
const sashFrame = new THREE.Mesh(new THREE.BoxGeometry(2.08, 2.18, 0.06), makeWoodMat('#68462f'));
sashFrame.position.x = 1.04;
sashPivot.add(sashFrame);
const sashGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 1.98), makeGlassMat({ color: '#fef3c7', opacity: 0.22 }));
sashGlass.position.set(1.04, 0, 0.035);
sashPivot.add(sashGlass);
grpDawn.add(sashPivot);

const curtainMat = makeFabricMat('#f3e3c8', { transparent: true, opacity: 0.88 });
const curtainL = new THREE.Mesh(new RoundedBoxGeometry(0.68, 2.55, 0.08, 2, 0.02), curtainMat);
curtainL.position.set(winPos[0] - 1.08, winPos[1] - 0.04, winPos[2] + 0.26);
grpDawn.add(curtainL);
const curtainR = new THREE.Mesh(new RoundedBoxGeometry(0.68, 2.55, 0.08, 2, 0.02), curtainMat);
curtainR.position.set(winPos[0] + 1.08, winPos[1] - 0.04, winPos[2] + 0.26);
grpDawn.add(curtainR);

const sunbeamSweep = buildLightSweepSystem(grpDawn, {
  color: 0xffd580,
  maxIntensity: 18.0,
  fromPos: [0.05, 3.2, -4.8],
  toPos: [0.45, 2.8, -4.4],
  targetFrom: [-0.4, 1.4, -1.2],
  targetTo: [0.5, 1.6, -0.8],
  triggerU: 0.02,
  spanU: 0.96,
  beamOpacity: 0.22,
});
const dawnClock = buildStoryClock(grpDawn, [2.25, 2.55, -5.32], { hours: 6, minutes: 15, radius: 0.30 });
const dawnMotes = buildAmbientMotes(grpDawn, { count: 34, color: 0xffe49e, spread: { x: 6.5, y: 3.8, z: 5.5 } });
enableSetShadows(grpDawn);

const sets = {
  bedroom_night: grpBedNight,
  dining_flashback: grpDining,
  work_desk: grpWorkDesk,
  living_room: grpLiving,
  bedroom_rain_mirror: grpRainMirror,
  bedroom_dawn: grpDawn,
};

// =========================================================================
// Cast (All matte curved r6_v4, roughness >= 0.88, metalness 0, zero tongues)
// FEMALE PROTAGONIST (narrator_home, narrator_work, narrator_mirror)!
// RATIONALE: Explicit hairStyle ('long_hair', 'bun', 'pigtails', 'parted') + outfit ('hoodie', 'office_polo',
// 'dress_glam', 'school_boy', 'school_girl') prevents r6_v4 from falling back to default male cap + varsity jacket!
// =========================================================================
const narratorHome = buildR6V4('human', 'exhausted', {}, {
  outfit: 'hoodie',
  skinHex: '#e5b892',
  shirtHex: '#4f6d7a',
  pantsHex: '#334155',
  hairHex: '#1c1917',
  hairStyle: 'long_hair',
  shoeHex: '#27272a',
});
const narratorWork = buildR6V4('human', 'sad', {}, {
  outfit: 'office_polo',
  skinHex: '#e5b892',
  shirtHex: '#48685c',
  pantsHex: '#2c3545',
  hairHex: '#1c1917',
  hairStyle: 'long_hair',
  shoeHex: '#27272a',
});
const narratorMirror = buildR6V4('human', 'heartbroken', {}, {
  outfit: 'hoodie',
  skinHex: '#e5b892',
  shirtHex: '#4f6d7a',
  pantsHex: '#334155',
  hairHex: '#1c1917',
  hairStyle: 'long_hair',
  shoeHex: '#27272a',
});
const eldest = buildR6V4('human', 'smug', {}, {
  outfit: 'hoodie',
  skinHex: '#d5a179',
  shirtHex: '#b91c1c',
  pantsHex: '#1e293b',
  hairHex: '#1c1917',
  hairStyle: 'parted',
  shoeHex: '#f8fafc',
});
eldest.scale.setScalar(1.05);

const younger1 = buildR6V4('child', 'happy', {}, {
  outfit: 'school_boy',
  skinHex: '#dfb089',
  shirtHex: '#facc15',
  pantsHex: '#1e3a5f',
  hairHex: '#1c1917',
  hairStyle: 'parted',
  shoeHex: '#1e293b',
});
const younger2 = buildR6V4('child', 'happy', {}, {
  outfit: 'school_girl',
  skinHex: '#e3b690',
  shirtHex: '#f472b6',
  pantsHex: '#475569',
  hairHex: '#1c1917',
  hairStyle: 'pigtails',
  shoeHex: '#f8fafc',
});
const nanay = buildR6V4('human', 'guilty', {}, {
  outfit: 'dress_glam',
  skinHex: '#d29e76',
  shirtHex: '#7e4a6b',
  pantsHex: '#59334c',
  hairHex: '#2e2927',
  hairStyle: 'bun',
  shoeHex: '#27272a',
});

const actorMap = {
  narrator_home: narratorHome,
  narrator_work: narratorWork,
  narrator_mirror: narratorMirror,
  eldest,
  younger1,
  younger2,
  nanay,
};
for (const m of Object.values(actorMap)) {
  m.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.userData.isCharacterRig = true;
    }
  });
  m.visible = false;
  scene.add(m);
}

// =========================================================================
// Episode State, Captions (Locked earl_bold_gold_pop), Film Grain & Mood
// =========================================================================
let episodeData = null;
let timingsData = null;
let shotWindows = [];
let wordList = [];
let dangerSet = new Set();

const capWrap = document.getElementById('caption-wrap');
const gradeEl = document.getElementById('grade');
const halationEl = document.getElementById('halation');
const cutFlashEl = document.getElementById('cut-flash');
const blackoutEl = document.getElementById('blackout');
const badgeEl = document.getElementById('part-badge');
const finalCardEl = document.getElementById('final-card');

// Pre-baked 6-frame film grain loop (ZERO visual loss, removes ~500k pixel CPU loop per frame!)
const grainCanvas = document.getElementById('film-grain');
const grainCtx = grainCanvas.getContext('2d');
const _grainFrames = Array.from({ length: 6 }, (_, idx) => {
  const img = grainCtx.createImageData(grainCanvas.width, grainCanvas.height);
  let s = ((idx + 1) * 1664525 + 1013904223) >>> 0;
  for (let i = 0; i < img.data.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const v = (s >>> 24) & 255;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  return img;
});
let _lastGrainIdx = -1;
function renderGrain(seed) {
  const idx = Math.abs(Math.floor(seed * 24)) % _grainFrames.length;
  if (idx === _lastGrainIdx) return;
  _lastGrainIdx = idx;
  grainCtx.putImageData(_grainFrames[idx], 0, 0);
}

function lerp(a, b, u) { return a + (b - a) * u; }
function easeInOut(u) { return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
function clamp01(x) { return Math.max(0, Math.min(1, x)); }

function getActiveShot(t) {
  if (!shotWindows.length) return null;
  for (let i = 0; i < shotWindows.length; i++) {
    const sw = shotWindows[i];
    if (t >= sw.start && (t < sw.end || i === shotWindows.length - 1)) return sw;
  }
  return shotWindows[0];
}

function getVoEnvelope(t) {
  for (const w of wordList) {
    if (t >= w.start - 0.03 && t <= w.end + 0.05) {
      const mid = (w.start + w.end) * 0.5;
      const half = Math.max(0.06, (w.end - w.start) * 0.5);
      const env = Math.max(0.18, 1 - Math.abs(t - mid) / half);
      return { speaking: true, talk: clamp01(0.35 + env * 0.65), energy: env, word: w };
    }
  }
  return { speaking: false, talk: 0, energy: 0, word: null };
}

function renderCaptions(t, hideAll = false) {
  if (hideAll || !wordList.length) {
    capWrap.innerHTML = '';
    return;
  }
  let idx = -1;
  for (let i = 0; i < wordList.length; i++) {
    if (t >= wordList[i].start - 0.02 && t <= wordList[i].end + 0.14) {
      idx = i;
      break;
    }
  }
  if (idx < 0) {
    capWrap.innerHTML = '';
    return;
  }
  const activeWord = wordList[idx];
  const lineWords = wordList.filter((w) => w.line_id === activeWord.line_id);
  const posInLine = lineWords.indexOf(activeWord);
  // Strict character-width chunking (<= 14 chars per line so 78px bold caps NEVER clip off 1080px!)
  const chunks = [];
  let i = 0;
  while (i < lineWords.length) {
    let take = 1;
    let chars = lineWords[i].word.length;
    while (take < 3 && i + take < lineWords.length) {
      const nextLen = lineWords[i + take].word.length;
      if (chars + 1 + nextLen > 14) break;
      chars += 1 + nextLen;
      take++;
    }
    chunks.push(lineWords.slice(i, i + take));
    i += take;
  }
  const curChunk = chunks.find((ch) => ch.includes(activeWord)) || [activeWord];
  capWrap.innerHTML = curChunk
    .map((w) => {
      const isAct = w === activeWord;
      const isDanger = dangerSet.has(w.clean);
      const cls = `cap-word${isAct ? ' active' : ''}${isDanger ? ' danger' : ''}`;
      return `<span class="${cls}">${w.word}</span>`;
    })
    .join('');
}

function applyMoodLighting(mood, active) {
  const moods = {
    night_blue: {
      bg: 0x070d1a, fog: 0x091122, fogD: 0.022,
      hemiSky: 0x5c80b8, hemiGnd: 0x1a1e2e, hemiI: 0.52,
      keyCol: 0x7cb0f5, keyI: 0.92, fillCol: 0x4b74b8, fillI: 0.45,
      rimCol: 0x60a5fa, rimI: 0.95, bounceCol: 0x93c5fd, bounceI: 0.72,
      grade: 'linear-gradient(180deg, rgba(30,68,140,0.44), rgba(6,10,24,0.62))', hal: 0.12,
    },
    warm_flashback: {
      bg: 0x241810, fog: 0x2a1c12, fogD: 0.015,
      hemiSky: 0xffdfad, hemiGnd: 0x573b26, hemiI: 0.92,
      keyCol: 0xffd28e, keyI: 1.55, fillCol: 0xf4b672, fillI: 0.65,
      rimCol: 0xffe4b8, rimI: 0.85, bounceCol: 0xffdfa8, bounceI: 0.95,
      grade: 'linear-gradient(180deg, rgba(255,190,110,0.42), rgba(70,40,18,0.46))', hal: 0.24,
    },
    desk_cool: {
      bg: 0x0b1220, fog: 0x0e172a, fogD: 0.019,
      hemiSky: 0x7ea6d8, hemiGnd: 0x222938, hemiI: 0.62,
      keyCol: 0xb8dcff, keyI: 1.15, fillCol: 0x6488b8, fillI: 0.50,
      rimCol: 0x7dd3fc, rimI: 0.92, bounceCol: 0xcbe8ff, bounceI: 0.78,
      grade: 'linear-gradient(180deg, rgba(80,145,215,0.36), rgba(12,20,38,0.58))', hal: 0.14,
    },
    warm_bright: {
      bg: 0x2b241d, fog: 0x322920, fogD: 0.012,
      hemiSky: 0xfff0d4, hemiGnd: 0x6b5846, hemiI: 1.05,
      keyCol: 0xfff2dc, keyI: 1.75, fillCol: 0xdbeafe, fillI: 0.72,
      rimCol: 0xffedd5, rimI: 0.85, bounceCol: 0xfff1dc, bounceI: 0.95,
      grade: 'linear-gradient(180deg, rgba(255,220,165,0.28), rgba(50,38,28,0.28))', hal: 0.20,
    },
    warm_dim: {
      bg: 0x1d1816, fog: 0x221b18, fogD: 0.016,
      hemiSky: 0xd8c6b2, hemiGnd: 0x45362c, hemiI: 0.76,
      keyCol: 0xf7d8b0, keyI: 1.25, fillCol: 0x9bb5d6, fillI: 0.55,
      rimCol: 0xffddb5, rimI: 0.78, bounceCol: 0xffe2be, bounceI: 0.80,
      grade: 'linear-gradient(180deg, rgba(220,175,120,0.30), rgba(28,22,22,0.48))', hal: 0.16,
    },
    rain_night: {
      bg: 0x0a101d, fog: 0x0c1424, fogD: 0.022,
      hemiSky: 0x6c88b2, hemiGnd: 0x212736, hemiI: 0.58,
      keyCol: 0x94b8e8, keyI: 1.02, fillCol: 0x5c7ca8, fillI: 0.48,
      rimCol: 0x7dd3fc, rimI: 0.95, bounceCol: 0xc2d8f2, bounceI: 0.76,
      grade: 'linear-gradient(180deg, rgba(70,108,165,0.42), rgba(10,16,32,0.64))', hal: 0.14,
    },
    golden_dawn: {
      bg: 0x322214, fog: 0x3b2817, fogD: 0.012,
      hemiSky: 0xffe6b3, hemiGnd: 0x7a5738, hemiI: 1.12,
      keyCol: 0xffd180, keyI: 1.88, fillCol: 0xffe8c2, fillI: 0.78,
      rimCol: 0xffdf99, rimI: 1.15, bounceCol: 0xffe4b5, bounceI: 1.05,
      grade: 'linear-gradient(180deg, rgba(255,205,110,0.42), rgba(90,52,20,0.30))', hal: 0.30,
    },
  };
  const m = moods[mood] || moods.warm_dim;
  scene.background.setHex(m.bg);
  scene.fog.color.setHex(m.fog);
  scene.fog.density = m.fogD;
  hemi.color.setHex(m.hemiSky);
  hemi.groundColor.setHex(m.hemiGnd);
  hemi.intensity = m.hemiI;
  key.color.setHex(m.keyCol);
  key.intensity = m.keyI;
  fill.color.setHex(m.fillCol);
  fill.intensity = m.fillI;
  rim.color.setHex(m.rimCol);
  rim.intensity = m.rimI;
  faceBounce.color.setHex(m.bounceCol);
  faceBounce.intensity = m.bounceI;
  gradeEl.style.background = m.grade;
  halationEl.style.opacity = String(m.hal);
}

window.loadEpisodeData = async function loadEpisodeData(epUrl, tmUrl) {
  const [epRes, tmRes] = await Promise.all([fetch(epUrl), fetch(tmUrl)]);
  episodeData = await epRes.json();
  timingsData = await tmRes.json();
  wordList = timingsData.words || [];
  dangerSet = new Set((episodeData.keywords?.danger || []).map((k) => k.toUpperCase()));
  const lineMap = {};
  for (const l of timingsData.lines || []) lineMap[l.id] = l;
  shotWindows = (episodeData.shots || []).map((sh) => {
    const sl = lineMap[sh.start_line];
    const el = lineMap[sh.end_line];
    const start = sl.start + (sh.start_offset || 0);
    const end = el.end + (el.gap_after || 0) + (sh.end_offset || 0);
    return { ...sh, start, end, dur: Math.max(0.05, end - start) };
  });
  window.setFrame(0);
  return true;
};

let lastShotId = '';
window.setFrame = function setFrame(t = 0, skipRender = false) {
  if (!shotWindows.length) return;
  const active = getActiveShot(t);
  const localT = Math.max(0, t - active.start);
  const rawU = clamp01(localT / active.dur);
  const u = easeInOut(rawU);

  // Switch active set cleanly
  for (const [sid, grp] of Object.entries(sets)) grp.visible = sid === active.set;
  applyMoodLighting(active.mood, active);

  // Update set clocks & living ambient motion!
  if (active.clock) {
    if (active.set === 'bedroom_night') bedNightClock.setTime(active.clock[0], active.clock[1]);
    if (active.set === 'bedroom_rain_mirror') rmClock.setTime(active.clock[0], active.clock[1]);
    if (active.set === 'bedroom_dawn') dawnClock.setTime(active.clock[0], active.clock[1]);
  }
  bedNightClock.update(t);
  diningClock.update(t);
  deskClock.update(t);
  rmClock.update(t);
  dawnClock.update(t);

  // Set 1 living motion: spinning ceiling fan + subtle phone pulse + motes
  fanPivot.rotation.y = t * 2.8;
  phoneBlueGlow.intensity = 3.4 + Math.sin(t * 4.5) * 0.45;
  heroPhoneGrp.visible = active.set === 'bedroom_night';
  if (active.show_phone_hero) {
    heroPhoneGrp.position.set(0.56, 1.30, -0.25);
    heroPhoneGrp.rotation.set(-0.14, -0.22, 0.0);
    heroPhoneGrp.scale.setScalar(1.38);
  } else {
    heroPhoneGrp.position.set(0.46, 0.96, -0.62);
    heroPhoneGrp.rotation.set(-0.36, -0.28, 0.0);
    heroPhoneGrp.scale.setScalar(0.88);
  }
  bedNightMotes.update(t);

  // Set 2 living motion: swaying warm bulb + steaming rice & egg + sliding cash envelope
  bulbPivot.rotation.z = Math.sin(t * 1.45) * 0.055;
  diningBulbLight.update(t);
  diningSteam.update(t, active.show_dining_steam ? 1.0 : 0.4);
  slideEnvelope.visible = Boolean(active.show_envelope_slide);
  if (active.show_envelope_slide) {
    const slideU = easeInOut(clamp01((rawU - 0.15) / 0.65));
    slideEnvelope.position.set(lerp(-0.58, 0.56, slideU), 0.97, -0.62);
    slideEnvelope.rotation.y = lerp(0.18, -0.08, slideU);
  }
  diningMotes.update(t);

  // Set 3 living motion: steaming 3-in-1 mug + arcing glowing bank transfer cards
  deskSteam.update(t, 1.0);
  deskLampGlow.intensity = 3.6 + Math.sin(t * 3.1) * 0.25;
  for (const card of transferCards) {
    const show = active.set === 'work_desk' && active.transfer_wave === card.wave;
    card.mesh.visible = show;
    if (show) {
      const cu = clamp01((rawU - card.delay) / 0.62);
      const env = Math.sin(cu * Math.PI);
      card.mesh.position.set(lerp(card.x0, card.x1, cu), 1.12 + Math.sin(cu * Math.PI * 0.85) * 0.95, -0.45 + cu * 0.25);
      card.mesh.rotation.z = lerp(-0.08, 0.08, cu);
      card.mat.opacity = clamp01(env * 1.15);
    }
  }
  deskMotes.update(t);

  // Set 4 living motion: house interior ambient + loot
  if (livingHandles.updateAmbient) livingHandles.updateAmbient(t, rawU);
  lootGrp.visible = Boolean(active.show_living_loot);
  livingMotes.update(t);

  // Set 5 living motion: rain streaks + sweeping car headlights + dim mirror glow + crossed-out notebook
  rainFX.update(t);
  headlightSweep.update(rawU, Boolean(active.trigger_headlight));
  mirrorBulb.update(t);
  mirrorGrp.visible = Boolean(active.show_mirror_scene);
  rmDeskGrp.visible = Boolean(active.show_notebook_hero);
  rmMotes.update(t);

  // Set 6 living motion: golden sunbeam + rippling sheer curtains + opening sash window + face-down phone
  sunbeamSweep.update(rawU, Boolean(active.trigger_sunbeam));
  curtainL.rotation.z = 0.05 + Math.sin(t * 2.4) * 0.065;
  curtainR.rotation.z = -0.05 - Math.sin(t * 2.4 + 0.6) * 0.065;
  const sashOpenU = active.open_sash_window ? easeInOut(clamp01((rawU - 0.12) / 0.56)) : (active.final_card ? 1.0 : 0.0);
  sashPivot.rotation.y = -sashOpenU * 1.15;
  dawnDeskGrp.visible = Boolean(active.show_phone_facedown);
  dawnMotes.update(t);

  // Position & animate actors
  const voEnv = getVoEnvelope(t);
  const shotWords = wordList.filter((w) => w.start >= active.start - 0.05 && w.end <= active.end + 0.05);
  let focusActorPos = new THREE.Vector3(0, 1.5, -1.1);
  let hasFocus = false;

  for (const [id, mesh] of Object.entries(actorMap)) {
    const spec = active.actors?.[id];
    if (!spec) {
      mesh.visible = false;
      continue;
    }
    mesh.visible = true;
    const x = spec.to ? lerp(spec.pos[0], spec.to[0], u) : spec.pos[0];
    const y = spec.to ? lerp(spec.pos[1], spec.to[1], u) : (spec.pos[1] ?? 0);
    const z = spec.to ? lerp(spec.pos[2], spec.to[2], u) : spec.pos[2];
    mesh.position.set(x, y, z);
    mesh.rotation.set(spec.rot_x ?? 0, spec.rot_y ?? 0, spec.rot_z ?? 0);

    if (!hasFocus) {
      focusActorPos.set(x, y + 1.5, z);
      hasFocus = true;
    }

    const moveDist = spec.to
      ? Math.hypot(spec.to[0] - spec.pos[0], (spec.to[1] ?? 0) - (spec.pos[1] ?? 0), spec.to[2] - spec.pos[2])
      : 0;
    const isSpeaking = Boolean(spec.speak && voEnv.speaking);
    const actorTalk = isSpeaking ? voEnv.talk : 0;

    applyActionPose(mesh, spec.action || 'sit_wait', t, {
      rawU,
      progress: rawU,
      localT,
      duration: active.dur,
      moveDist,
      isSpeaking,
      talk: actorTalk,
      wordEnergy: isSpeaking ? voEnv.energy : 0,
      speed: spec.speed ?? 1.0,
      side: spec.side ?? 1,
      dir: spec.dir ?? 1,
      turns: spec.turns ?? 1.0,
      seatDrop: spec.seatDrop,
      handsOnTable: spec.handsOnTable,
      placeAt: spec.placeAt,
      reactAt: spec.reactAt,
      fromYaw: spec.fromYaw,
      toYaw: spec.toYaw,
      fromPitch: spec.fromPitch,
      toPitch: spec.toPitch,
      seated: spec.seated,
      headYaw: spec.headYaw,
      headPitch: spec.headPitch,
      bodyYaw: spec.bodyYaw,
    });

    // Smooth expression fading (DP-023) + staggered natural blinks!
    const blinkCycle = (t * 0.42 + (id.length * 0.37)) % 1.0;
    const blink = blinkCycle > 0.94 ? Math.sin(((blinkCycle - 0.94) / 0.06) * Math.PI) : 0;
    const fb = evalFaceBlend(spec, rawU, t, shotWords);
    mesh.userData.updateFace(fb.expr, actorTalk, blink, spec.lookX ?? 0, spec.lookY ?? 0, {
      t,
      tremble: fb.expr === 'crying' || fb.expr === 'heartbroken' ? 0.35 : 0,
      blendTo: fb.blendTo,
      blendAmt: fb.blendAmt,
    });
  }

  // Soft facial bounce tracks hero actor cleanly
  faceBounce.position.set(focusActorPos.x + 0.3, focusActorPos.y + 0.35, focusActorPos.z + 1.4);

  // Camera smooth dolly + impact punch (ZERO idle shake!)
  const cf = active.cam_from;
  const ct = active.cam_to;
  const shake = active.impact ? getImpactShake(active.impact_kind || 'slam', localT, active.impact_dur || 0.28) : { x: 0, y: 0 };
  camera.fov = active.fov || 54;
  camera.updateProjectionMatrix();
  camera.position.set(
    lerp(cf.pos[0], ct.pos[0], u) + shake.x,
    lerp(cf.pos[1], ct.pos[1], u) + shake.y,
    lerp(cf.pos[2], ct.pos[2], u)
  );
  camera.lookAt(
    lerp(cf.look[0], ct.look[0], u),
    lerp(cf.look[1], ct.look[1], u),
    lerp(cf.look[2], ct.look[2], u)
  );

  // Subtle cut dip between scene jumps + Part Badge on opening 2.6s + Final Card dissolve!
  const cutDip = localT < 0.07 && active.id !== shotWindows[0].id ? (1 - localT / 0.07) * 0.42 : 0;
  cutFlashEl.style.opacity = cutDip.toFixed(3);
  blackoutEl.style.opacity = '0';

  if (t >= 0.15 && t <= 2.95) {
    const bIn = clamp01((t - 0.15) / 0.35);
    const bOut = clamp01((2.95 - t) / 0.45);
    badgeEl.style.opacity = (Math.min(bIn, bOut) * 0.92).toFixed(3);
  } else {
    badgeEl.style.opacity = '0';
  }

  if (active.final_card) {
    const fcIn = easeInOut(clamp01(rawU / 0.32));
    finalCardEl.style.opacity = fcIn.toFixed(3);
  } else {
    finalCardEl.style.opacity = '0';
  }

  if (skipRender) {
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
  } else {
    renderCaptions(t, Boolean(active.final_card));
    renderGrain(t);
    renderer.render(scene, camera);
  }
  lastShotId = active.id;
};

// =========================================================================
// Strict QA Scene Inspector Hook (`window.__qaInspectScene`)
// =========================================================================
function isVisibleInTree(obj) {
  let cur = obj;
  while (cur) {
    if (cur.visible === false) return false;
    cur = cur.parent;
  }
  return true;
}

window.__qaInspectScene = function __qaInspectScene(t = 0) {
  window.setFrame(t, true);
  const active = getActiveShot(t);
  const activeGrp = sets[active.set];
  const solidColorMaterials = [];
  const missingBumpOrRough = [];
  const rigRoughnessViolations = [];
  let hasCeiling = false;
  let meshesCasting = 0;
  let meshesReceiving = 0;
  const box = new THREE.Box3();
  const sz = new THREE.Vector3();

  scene.traverse((obj) => {
    if (!obj.isMesh || !isVisibleInTree(obj)) return;
    if (obj.castShadow) meshesCasting++;
    if (obj.receiveShadow) meshesReceiving++;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const isChar = Boolean(obj.userData?.isCharacterRig);
    if (isChar) {
      mats.forEach((m) => {
        if (!m || !m.isMeshStandardMaterial) return;
        if (m.roughness < 0.88 - 1e-4 || m.metalness > 0.01 + 1e-4) {
          rigRoughnessViolations.push({ name: obj.name || 'rig', roughness: Number(m.roughness.toFixed(3)), metalness: Number(m.metalness.toFixed(3)) });
        }
      });
      return;
    }
    if (!hasCeiling) {
      box.setFromObject(obj);
      box.getSize(sz);
      if (box.min.y >= 4.6 && sz.x >= 8 && sz.z >= 8) hasCeiling = true;
    }
    const objAllowed = Boolean(obj.userData?.allowEmissiveSolid);
    mats.forEach((m) => {
      if (!m) return;
      if (!(m.isMeshStandardMaterial || m.isMeshBasicMaterial)) return;
      const allowed = objAllowed || Boolean(m.userData?.allowEmissiveSolid);
      if (!allowed && !m.map) {
        box.setFromObject(obj);
        box.getSize(sz);
        solidColorMaterials.push({ name: obj.name || obj.geometry?.type || 'mesh', maxDim: Number(Math.max(sz.x, sz.y, sz.z).toFixed(3)) });
      }
      if (m.isMeshStandardMaterial && !allowed && !m.transparent && !m.emissiveMap && (!m.bumpMap || !m.roughnessMap)) {
        box.setFromObject(obj);
        box.getSize(sz);
        if (Math.max(sz.x, sz.y, sz.z) >= 0.4) {
          missingBumpOrRough.push({ name: obj.name || obj.geometry?.type || 'mesh', hasBump: Boolean(m.bumpMap), hasRough: Boolean(m.roughnessMap) });
        }
      }
    });
  });

  const interiorBackdropCheck = { checked: true, raysTotal: 3, raysHit: 3, hasVisibleFrontWall: true, hits: [] };
  if (activeGrp) {
    const rayTargets = [];
    activeGrp.traverse((obj) => {
      if (!obj.isMesh || !isVisibleInTree(obj)) return;
      if (obj.userData?.isCharacterRig) return;
      const ms = Array.isArray(obj.material) ? obj.material : [obj.material];
      if (ms.some((m) => m && !m.transparent)) rayTargets.push(obj);
    });
    const rc = new THREE.Raycaster();
    const probes = [new THREE.Vector2(0.0, 0.36), new THREE.Vector2(-0.28, 0.40), new THREE.Vector2(0.28, 0.40)];
    let hitCnt = 0;
    for (const ndc of probes) {
      rc.setFromCamera(ndc, camera);
      if (rc.intersectObjects(rayTargets, false).length > 0) hitCnt++;
    }
    interiorBackdropCheck.raysHit = hitCnt;
    interiorBackdropCheck.hasVisibleFrontWall = hitCnt >= 2;
  }

  const actorNdc = [];
  const v = new THREE.Vector3();
  const abox = new THREE.Box3();
  const corners = Array.from({ length: 8 }, () => new THREE.Vector3());
  for (const [id, mesh] of Object.entries(actorMap)) {
    if (!mesh.visible) continue;
    abox.setFromObject(mesh);
    const { min, max } = abox;
    corners[0].set(min.x, min.y, min.z); corners[1].set(min.x, min.y, max.z);
    corners[2].set(min.x, max.y, min.z); corners[3].set(min.x, max.y, max.z);
    corners[4].set(max.x, min.y, min.z); corners[5].set(max.x, min.y, max.z);
    corners[6].set(max.x, max.y, min.z); corners[7].set(max.x, max.y, max.z);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const c of corners) {
      c.project(camera);
      minX = Math.min(minX, c.x); maxX = Math.max(maxX, c.x);
      minY = Math.min(minY, c.y); maxY = Math.max(maxY, c.y);
    }
    const headObj = mesh.userData?.parts?.head ?? mesh;
    headObj.getWorldPosition(v);
    const headDepth = -v.clone().applyMatrix4(camera.matrixWorldInverse).z;
    v.project(camera);
    const headScreenYPct = (1 - v.y) * 50;
    const inFrustum = headDepth > 0.1 && Math.abs(v.x) <= 0.96 && v.y >= -0.98 && v.y <= 0.98;
    const overlapsSubtitleBand = headDepth > 0.1 && headScreenYPct >= 66 && headScreenYPct <= 80;
    actorNdc.push({
      id,
      minX: Number(minX.toFixed(3)), maxX: Number(maxX.toFixed(3)),
      minY: Number(minY.toFixed(3)), maxY: Number(maxY.toFixed(3)),
      headX: Number(v.x.toFixed(3)), headY: Number(v.y.toFixed(3)), headZ: Number(headDepth.toFixed(3)),
      headScreenYPct: Number(headScreenYPct.toFixed(1)),
      visible: true, inFrustum, overlapsSubtitleBand,
    });
  }

  const r = (n) => (typeof n === 'number' && Number.isFinite(n) ? Number(n.toFixed(4)) : 0);
  const bg = {};
  if (active.set === 'bedroom_night') {
    bg.fanY = r(fanPivot.rotation.y);
    bg.clockSec = r(bedNightClock.clockHandles.secondHand.rotation.z);
    bg.phoneI = r(phoneBlueGlow.intensity);
  } else if (active.set === 'dining_flashback') {
    bg.bulbZ = r(bulbPivot.rotation.z);
    bg.clockSec = r(diningClock.clockHandles.secondHand.rotation.z);
    bg.steamY = r(diningSteam.children[0].position.y);
  } else if (active.set === 'work_desk') {
    bg.clockSec = r(deskClock.clockHandles.secondHand.rotation.z);
    bg.steamY = r(deskSteam.children[0].position.y);
    bg.lampI = r(deskLampGlow.intensity);
  } else if (active.set === 'living_room') {
    if (livingHandles.clockHandles?.secondHand) bg.clockSec = r(livingHandles.clockHandles.secondHand.rotation.z);
    bg.moteY = r(livingMotes.children[0].position.y);
  } else if (active.set === 'bedroom_rain_mirror') {
    bg.clockSec = r(rmClock.clockHandles.secondHand.rotation.z);
    bg.rainY = r(rainFX.children[0].position.y);
    bg.mirrorI = r(mirrorBulb.light.intensity);
  } else if (active.set === 'bedroom_dawn') {
    bg.clockSec = r(dawnClock.clockHandles.secondHand.rotation.z);
    bg.curtainZ = r(curtainL.rotation.z);
    bg.moteY = r(dawnMotes.children[0].position.y);
  }

  const actorsFp = {};
  for (const [id, mesh] of Object.entries(actorMap)) {
    if (!mesh.visible) continue;
    const pts = mesh.userData?.parts ?? {};
    actorsFp[id] = {
      pos: [r(mesh.position.x), r(mesh.position.y), r(mesh.position.z)],
      armR: r(pts.armR?.rotation?.x ?? 0), armL: r(pts.armL?.rotation?.x ?? 0),
      elbowR: r(pts.elbowR?.rotation?.x ?? 0), elbowL: r(pts.elbowL?.rotation?.x ?? 0),
      kneeR: r(pts.kneeR?.rotation?.x ?? 0), kneeL: r(pts.kneeL?.rotation?.x ?? 0),
      headY: r(pts.head?.rotation?.y ?? 0), headX: r(pts.head?.rotation?.x ?? 0),
      torsoX: r(pts.torsoPivot?.rotation?.x ?? 0), hipY: r(pts.hipPivot?.rotation?.y ?? 0),
    };
  }

  return {
    shotId: active.id,
    firstShotId: shotWindows[0]?.id ?? '',
    frameZeroShotId: shotWindows[0] ? getActiveShot(0)?.id ?? '' : '',
    set: active.set,
    time: Number(t.toFixed(3)),
    solidColorMaterials,
    missingBumpOrRough,
    interiorBackdropCheck,
    actorNdc,
    shadowStats: {
      keyCastShadow: Boolean(key.castShadow),
      mapSizeW: key.shadow.mapSize.x,
      mapSizeH: key.shadow.mapSize.y,
      meshesCasting,
      meshesReceiving,
    },
    setHasCeiling: hasCeiling,
    rigRoughnessViolations,
    spatialAudit: spatialGuard.auditScene(actorMap, camera, active.set, { t, tolerance: 0.08 }),
    motionFingerprint: { background: bg, actors: actorsFp },
  };
};
