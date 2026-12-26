/**
 * Earl Studio (2.5D Theme Pack) — PH Rural Barrio / Province Textures
 * Woven sawali, weathered nipa thatch, bamboo poles, tamped dirt barrio road, rustic wood planks.
 * 100% PBR CanvasTexture (map + bumpMap), zero flat solid colors.
 */
import {
  makeCanvasPBR,
  makeGrassMat,
  makeConcreteMat,
} from '../../engine/web/core/env_25d_helpers.js';

function makeSawaliMat(baseHex = '#b69872', darkHex = '#8d6e4a', hiHex = '#d1b58d', rep = [4, 2]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    const cell = 32;
    for (let y = 0; y < h; y += cell) {
      for (let x = 0; x < w; x += cell) {
        const even = ((x / cell) + (y / cell)) % 2 === 0;
        ctx.fillStyle = even ? hiHex : darkHex;
        ctx.globalAlpha = 0.42;
        if (even) {
          ctx.fillRect(x + 2, y + 4, cell - 4, cell * 0.45);
        } else {
          ctx.fillRect(x + 4, y + 2, cell * 0.45, cell - 4);
        }
      }
    }
    ctx.globalAlpha = 1;
    // Diagonal weave shadow
    ctx.strokeStyle = 'rgba(46,32,18,0.22)';
    ctx.lineWidth = 2;
    for (let i = -h; i < w + h; i += 24) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
    }
  }, { w: 512, h: 512, roughness: 0.94, repeat: rep, bumpScale: 0.035 });
}

function makeNipaThatchMat(baseHex = '#6a5136', darkHex = '#463320', hiHex = '#8a6d49', rep = [4, 2]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let row = 0; row < h; row += 44) {
      ctx.fillStyle = 'rgba(26,18,10,0.34)';
      ctx.fillRect(0, row + 38, w, 6);
      for (let x = 0; x < w; x += 6) {
        ctx.strokeStyle = (x + row) % 12 === 0 ? hiHex : darkHex;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x, row);
        ctx.lineTo(x + ((x % 3) - 1) * 3, row + 40);
        ctx.stroke();
      }
    }
  }, { w: 512, h: 512, roughness: 0.96, repeat: rep, bumpScale: 0.045 });
}

function makeBambooMat(baseHex = '#9e8b58', darkHex = '#6e5e38', rep = [2, 2]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? 'rgba(255,245,210,0.14)' : 'rgba(55,44,20,0.16)';
      ctx.fillRect(x, 0, 4, h);
    }
    // Bamboo nodes
    for (let y = 64; y < h; y += 96) {
      ctx.fillStyle = darkHex;
      ctx.fillRect(0, y, w, 6);
      ctx.fillStyle = 'rgba(255,242,200,0.22)';
      ctx.fillRect(0, y + 6, w, 3);
    }
  }, { w: 256, h: 256, roughness: 0.82, repeat: rep, bumpScale: 0.028 });
}

function makeDirtRoadMat(baseHex = '#7c654d', rep = [5, 2]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) {
      const x = (i * 89 + ((i * i) % 113)) % w;
      const y = (i * 127 + (i % 53) * 7) % h;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(52,38,24,0.26)' : (i % 3 === 1 ? 'rgba(170,145,112,0.20)' : 'rgba(110,92,68,0.22)');
      ctx.fillRect(x, y, 4 + (i % 7), 3 + (i % 5));
    }
    // Soft ruts
    ctx.fillStyle = 'rgba(58,42,26,0.20)';
    ctx.fillRect(0, h * 0.28, w, h * 0.14);
    ctx.fillRect(0, h * 0.58, w, h * 0.14);
  }, { w: 512, h: 512, roughness: 0.97, repeat: rep, bumpScale: 0.032 });
}

function makeRusticWoodMat(baseHex = '#6e4c2e', grainHex = '#48301a', rep = [3, 2]) {
  return makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      ctx.fillStyle = 'rgba(24,14,8,0.34)';
      ctx.fillRect(0, y, w, 4);
    }
    ctx.strokeStyle = grainHex;
    for (let y = 4; y < h; y += 8) {
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.34;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + Math.sin(y) * 3); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, { w: 256, h: 256, roughness: 0.90, repeat: rep, bumpScale: 0.028 });
}

export function createBarrioTextures({
  wallHex = '#b69872',
  wainscotHex = '#8c8376',
  roofHex = '#6a5136',
  porchHex = '#78573b',
  woodHex = '#5e3e24',
  bambooHex = '#9e8b58',
} = {}) {
  return {
    wall: makeSawaliMat(wallHex),
    wainscot: makeConcreteMat(wainscotHex, [4, 1]),
    trim: makeRusticWoodMat(woodHex, '#3e2715', [2, 2]),
    roof: makeNipaThatchMat(roofHex),
    porch: makeRusticWoodMat(porchHex, '#4a321d', [4, 2]),
    wood: makeRusticWoodMat(woodHex),
    shutter: makeSawaliMat('#8f704c', '#63492e', '#ad8d64', [1, 2]),
    metal: makeConcreteMat('#58544e', [2, 2]),
    road: makeDirtRoadMat('#7c654d'),
    curb: makeConcreteMat('#8d7c66', [6, 1]),
    walkway: makeDirtRoadMat('#8d755a', [2, 3]),
    lawn: makeGrassMat('#4b6b33', '#314b1e', '#6d8f46', [6, 4]),
    fence: makeBambooMat(bambooHex),
  };
}
