/**
 * Earl Studio (2.5D Theme Pack) — PH Suburban Concrete Subdivision Textures
 * 100% PBR CanvasTexture (map + bumpMap), zero flat solid colors.
 */
import {
  makeCanvasPBR,
  makeSubtleAsphaltMat,
  makeGrassMat,
  makeRoofTileMat,
  makeConcreteMat,
} from '../../engine/web/core/env_25d_helpers.js';

function makeStuccoMat(baseHex = '#97a99d', speckleDark = 'rgba(42,50,46,0.14)', speckleLight = 'rgba(245,242,232,0.14)', rep = [3, 2]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    // Subtle plaster trowel mottling so dusk bounce light reveals organic stucco texture
    for (let i = 0; i < 1100; i++) {
      const x = (i * 79 + ((i * i) % 103)) % w;
      const y = (i * 117 + (i % 37) * 9) % h;
      ctx.fillStyle = i % 2 === 0 ? speckleDark : speckleLight;
      ctx.fillRect(x, y, 5 + (i % 10), 4 + (i % 7));
    }
    // Gentle weathering gradient near bottom eaves/base
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(20,24,22,0.12)');
    g.addColorStop(0.5, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(32,30,26,0.18)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { w: 512, h: 512, roughness: 0.92, repeat: rep, bumpScale: 0.025 });
}

function makeWoodGrainMat(baseHex = '#6b472f', grainHex = '#4b301e', rep = [2, 2]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = grainHex;
    for (let y = 0; y < h; y += 9) {
      ctx.lineWidth = 1.5 + (y % 3);
      ctx.globalAlpha = 0.28 + ((y * 7) % 5) * 0.06;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y + Math.sin(y) * 5, w * 0.7, y - Math.cos(y) * 5, w, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, { w: 256, h: 256, roughness: 0.84, repeat: rep, bumpScale: 0.022 });
}

function makeShutterMat(baseHex = '#4f6258') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(18,24,20,0.45)';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    for (let y = 26; y < h - 22; y += 22) {
      ctx.fillStyle = 'rgba(15,22,18,0.34)';
      ctx.fillRect(20, y, w - 40, 8);
      ctx.fillStyle = 'rgba(235,245,238,0.12)';
      ctx.fillRect(20, y + 8, w - 40, 4);
    }
  }, { w: 256, h: 512, roughness: 0.85, bumpScale: 0.03, clamp: true });
}

function makeMetalMat(baseHex = '#545b63') {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(10,12,16,0.14)';
      ctx.fillRect((i * 53) % w, (i * 89) % h, 18, 2);
    }
  }, { w: 128, h: 128, roughness: 0.56, metalness: 0.45, bumpScale: 0.01 });
}

export function createSuburbanTextures({
  wallHex = '#97a99d',
  wainscotHex = '#7a857e',
  trimHex = '#e0d8c7',
  roofHex = '#7c3f2f',
  porchHex = '#beb7a9',
  woodHex = '#6b472f',
  shutterHex = '#4f6258',
} = {}) {
  return {
    wall: makeStuccoMat(wallHex),
    wainscot: makeConcreteMat(wainscotHex, [4, 1]),
    trim: makeConcreteMat(trimHex, [2, 2]),
    roof: makeRoofTileMat(roofHex, '#54261b', '#a35540', [5, 2]),
    porch: makeConcreteMat(porchHex, [4, 2]),
    wood: makeWoodGrainMat(woodHex),
    shutter: makeShutterMat(shutterHex),
    metal: makeMetalMat('#545b63'),
    road: makeSubtleAsphaltMat(5, 1.5, '#3b3e42'),
    curb: makeConcreteMat('#a8a296', [6, 1]),
    walkway: makeConcreteMat('#c4bdb0', [2, 3]),
    lawn: makeGrassMat('#567d3b', '#385824', '#79a14e', [6, 4]),
    fence: makeConcreteMat('#ded6c7', [4, 1]),
  };
}
