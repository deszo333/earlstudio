/**
 * Earl Studio (2.5D Theme Pack Template) — __THEME_LABEL__ Textures
 * Replace palette defaults & add custom Canvas PBR textures (ALWAYS map + bumpMap!).
 */
import {
  makeCanvasPBR,
  makeSubtleAsphaltMat,
  makeGrassMat,
  makeRoofTileMat,
  makeConcreteMat,
} from '../../engine/web/core/env_25d_helpers.js';

export function createThemeTextures({
  wallHex = '#97a99d',
  wainscotHex = '#7a857e',
  trimHex = '#e0d8c7',
  roofHex = '#7c3f2f',
  porchHex = '#beb7a9',
  woodHex = '#6b472f',
} = {}) {
  const wall = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = wallHex; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(30,34,32,0.12)' : 'rgba(245,242,232,0.12)';
      ctx.fillRect((i * 73) % w, (i * 113) % h, 6, 4);
    }
  }, { w: 512, h: 512, roughness: 0.92, repeat: [3, 2], bumpScale: 0.022 });

  const wood = makeCanvasPBR((ctx, w, h) => {
    ctx.fillStyle = woodHex; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(32,18,10,0.32)'; ctx.lineWidth = 2;
    for (let y = 0; y < h; y += 10) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + Math.sin(y) * 3); ctx.stroke();
    }
  }, { w: 256, h: 256, roughness: 0.86, repeat: [2, 2], bumpScale: 0.02 });

  return {
    wall,
    wainscot: makeConcreteMat(wainscotHex, [4, 1]),
    trim: makeConcreteMat(trimHex, [2, 2]),
    roof: makeRoofTileMat(roofHex, '#54261b', '#a35540', [5, 2]),
    porch: makeConcreteMat(porchHex, [4, 2]),
    wood,
    shutter: wood,
    metal: makeConcreteMat('#545b63', [2, 2]),
    road: makeSubtleAsphaltMat(5, 1.5, '#3b3e42'),
    curb: makeConcreteMat('#a8a296', [6, 1]),
    walkway: makeConcreteMat('#c4bdb0', [2, 3]),
    lawn: makeGrassMat('#567d3b', '#385824', '#79a14e', [6, 4]),
    fence: makeConcreteMat('#ded6c7', [4, 1]),
  };
}
