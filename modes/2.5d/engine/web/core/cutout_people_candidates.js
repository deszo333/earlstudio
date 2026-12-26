/**
 * Earl Studio (2.5D Mode) — HITL People Design Candidates (DP25-001)
 *
 * 3 distinct, articulated 2.5D Paper-Cutout character styles standing in 3D worlds:
 *   - P1_storyahe_bold  : Bold dark plum outline cartoon cutout (@jaonimations STORYAHE vibe)
 *   - P2_chibi_anime_cel: Stylized cel-shaded anime cutout (layered hair halo, jewel eyes, 2-tone cel)
 *   - P3_webtoon_drama  : Tall manhwa/webtoon dramatic cutout (refined linework, sculpted drama look)
 *
 * Inherited studio locks enforced in code:
 *   - ZERO pink tongues (#18181f cavity + #f8fafc teeth only)
 *   - Cached 1024x1536 offscreen canvas per actor (updated in-place)
 *   - Alpha-tested silhouette castShadow (customDepthMaterial) + grounded foot contact shadow
 *   - Feet sit cleanly at world y = 0 (zero floating stickers!)
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';

const CW = 1024;
const CH = 1536;

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawCapsuleLimb(ctx, x0, y0, x1, y1, width, fill, stroke, strokeW) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineWidth = width + strokeW * 2;
  ctx.strokeStyle = stroke;
  ctx.stroke();
  ctx.lineWidth = width;
  ctx.strokeStyle = fill;
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// SHARED ZERO-TONGUE MOUTH DRAWER (Studio Lock: #18181f cavity + #f8fafc teeth)
// =========================================================================
function drawLockedMouth(ctx, cx, my, scale, expr, talk, strokeCol, lw) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const open = Math.max(0, Math.min(1, talk || 0));

  if (expr === 'happy') {
    const rw = 42 * scale;
    const rh = (28 + open * 16) * scale;
    ctx.beginPath();
    ctx.moveTo(cx - rw, my - 4 * scale);
    ctx.quadraticCurveTo(cx, my + 2 * scale, cx + rw, my - 4 * scale);
    ctx.quadraticCurveTo(cx + rw * 0.82, my + rh, cx, my + rh);
    ctx.quadraticCurveTo(cx - rw * 0.82, my + rh, cx - rw, my - 4 * scale);
    ctx.closePath();
    ctx.fillStyle = '#18181f';
    ctx.fill();
    // Crisp white upper teeth band (ZERO pink tongue!)
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - rw, my - 6 * scale, rw * 2, 16 * scale);
    ctx.restore();
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  } else if (expr === 'shocked' || expr === 'scared') {
    const rw = (expr === 'shocked' ? 28 : 34) * scale;
    const rh = (34 + open * 14) * scale;
    ctx.beginPath();
    ctx.ellipse(cx, my + 12 * scale, rw, rh * 0.65, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#18181f';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - rw, my - 10 * scale, rw * 2, 14 * scale);
    ctx.restore();
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  } else if (expr === 'angry') {
    const rw = 40 * scale;
    const rh = (22 + open * 12) * scale;
    ctx.beginPath();
    ctx.moveTo(cx - rw, my + rh * 0.55);
    ctx.quadraticCurveTo(cx, my - 8 * scale, cx + rw, my + rh * 0.55);
    ctx.quadraticCurveTo(cx, my + rh, cx - rw, my + rh * 0.55);
    ctx.closePath();
    ctx.fillStyle = '#18181f';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - rw, my - 2 * scale, rw * 2, 13 * scale);
    ctx.restore();
    ctx.lineWidth = lw;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  } else if (expr === 'sad' || expr === 'heartbroken') {
    ctx.beginPath();
    ctx.moveTo(cx - 28 * scale, my + 14 * scale);
    ctx.quadraticCurveTo(cx, my - 6 * scale, cx + 28 * scale, my + 14 * scale);
    ctx.lineWidth = lw * 1.05;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();
  } else {
    // neutral / subtle talk
    if (open > 0.15) {
      ctx.beginPath();
      ctx.ellipse(cx, my + 6 * scale, 22 * scale, (8 + open * 12) * scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#18181f';
      ctx.fill();
      ctx.lineWidth = lw;
      ctx.strokeStyle = strokeCol;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx - 24 * scale, my + 4 * scale);
      ctx.quadraticCurveTo(cx, my + 12 * scale, cx + 24 * scale, my + 4 * scale);
      ctx.lineWidth = lw;
      ctx.strokeStyle = strokeCol;
      ctx.stroke();
    }
  }
  ctx.restore();
}

// =========================================================================
// OPTION P1: storyahe_bold (Thick Plum-Ink Cartoon Cutout — @jaonimations vibe)
// =========================================================================
function paintP1Storyahe(ctx, opts, state) {
  ctx.clearRect(0, 0, CW, CH);
  const ink = '#2b1636';
  const lw = 16;
  const cx = CW * 0.5;
  const skin = opts.skinHex || '#f2c8a4';
  const hair = opts.hairHex || '#321c3b';
  const topCol = opts.topHex || '#7c3aed';
  const accentCol = opts.accentHex || '#f5eedc';
  const pantsCol = opts.pantsHex || '#4c1d95';
  const isDress = opts.outfit === 'daster' || opts.outfit === 'apron_dress';
  const isChild = opts.ageGroup === 'child';

  const t = state.t || 0;
  const pose = state.pose || 'idle';
  const expr = state.expr || 'happy';
  const hop = pose === 'walk' ? Math.abs(Math.sin(t * 7)) * 24 : Math.sin(t * 2.2) * 5;
  const footY = CH - 24;
  const legLen = isChild ? 235 : 300;
  const legTopY = footY - legLen - hop;
  const bodyH = isChild ? 340 : 390;
  const bodyTopY = legTopY - bodyH + 34;
  const headRY = isChild ? 185 : 205;
  const headRX = isChild ? 168 : 184;
  const headCY = bodyTopY - headRY + 22;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Hair Back (Long Hair / Pigtails / Bun) ---
  const hs = opts.hairStyle || 'bun';
  if (hs === 'bun') {
    ctx.beginPath();
    ctx.arc(cx, headCY - headRY - 44, 72, 0, Math.PI * 2);
    ctx.fillStyle = hair;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
    // Hair tie line
    ctx.beginPath();
    ctx.arc(cx, headCY - headRY - 52, 34, Math.PI * 1.15, Math.PI * 1.85);
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.stroke();
  } else if (hs === 'long_hair') {
    roundRectPath(ctx, cx - headRX - 36, headCY - headRY * 0.25, (headRX + 36) * 2, headRY * 2.35, 92);
    ctx.fillStyle = hair;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
  } else if (hs === 'pigtails') {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + s * (headRX + 54), headCY + 30, 56, 118, s * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = hair;
      ctx.fill();
      ctx.lineWidth = lw;
      ctx.strokeStyle = ink;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + s * (headRX + 16), headCY - 22, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.stroke();
    }
  }

  // --- Legs & Shoes ---
  const stride = pose === 'walk' ? Math.sin(t * 7) * 58 : 0;
  for (const s of [-1, 1]) {
    const lx = cx + s * 66 + (s === -1 ? -stride * 0.4 : stride * 0.4);
    const lyBot = footY - 14 - (pose === 'walk' ? Math.max(0, s * Math.sin(t * 7)) * 28 : 0);
    // Leg column
    roundRectPath(ctx, lx - 34, legTopY - 10, 68, lyBot - legTopY + 12, 24);
    ctx.fillStyle = isDress ? skin : pantsCol;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
    // Shoe oval
    ctx.beginPath();
    ctx.ellipse(lx + s * 10, lyBot + 2, 54, 24, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#3b2038';
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }

  // --- Arms (Behind/Beside Torso) ---
  const armWave = Math.sin(t * 5.2) * 0.25;
  let lEnd = [cx - 210, bodyTopY + 250];
  let rEnd = [cx + 210, bodyTopY + 250];
  if (pose === 'arms_out') {
    lEnd = [cx - 340, bodyTopY + 115 + Math.sin(t * 4) * 18];
    rEnd = [cx + 340, bodyTopY + 115 - Math.sin(t * 4) * 18];
  } else if (pose === 'wave') {
    lEnd = [cx - 220, bodyTopY + 255];
    rEnd = [cx + 310 + armWave * 90, bodyTopY - 55];
  } else if (pose === 'point') {
    lEnd = [cx - 215, bodyTopY + 250];
    rEnd = [cx + 365, bodyTopY + 70];
  } else if (pose === 'walk') {
    lEnd = [cx - 215 - stride * 0.6, bodyTopY + 250];
    rEnd = [cx + 215 + stride * 0.6, bodyTopY + 250];
  }

  for (const [sx, end] of [[cx - 142, lEnd], [cx + 142, rEnd]]) {
    const sy = bodyTopY + 72;
    drawCapsuleLimb(ctx, sx, sy, end[0], end[1], 74, topCol, ink, lw);
    // Cute round cartoon hand
    ctx.beginPath();
    ctx.arc(end[0], end[1], 40, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }

  // --- Torso / Dress ---
  if (isDress) {
    ctx.beginPath();
    ctx.moveTo(cx - 148, bodyTopY + 20);
    ctx.quadraticCurveTo(cx, bodyTopY - 12, cx + 148, bodyTopY + 20);
    ctx.lineTo(cx + 192, bodyTopY + bodyH);
    ctx.lineTo(cx - 192, bodyTopY + bodyH);
    ctx.closePath();
    ctx.fillStyle = topCol;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();

    // Apron / Front pocket bib (STORYAHE style!)
    roundRectPath(ctx, cx - 96, bodyTopY + 84, 192, 206, 20);
    ctx.fillStyle = accentCol;
    ctx.fill();
    ctx.lineWidth = lw * 0.85;
    ctx.strokeStyle = ink;
    ctx.stroke();
    // Cute colorful collar dots
    for (const [dx, col] of [[-78, '#fde047'], [-26, '#f9a8d4'], [26, '#93c5fd'], [78, '#fde047']]) {
      ctx.beginPath();
      ctx.arc(cx + dx, bodyTopY + 52, 11, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    }
  } else {
    roundRectPath(ctx, cx - 154, bodyTopY + 12, 308, bodyH - 22, 48);
    ctx.fillStyle = topCol;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
    // Collar + lanyard or hoodie pocket
    ctx.beginPath();
    ctx.moveTo(cx - 58, bodyTopY + 14);
    ctx.lineTo(cx, bodyTopY + 95);
    ctx.lineTo(cx + 58, bodyTopY + 14);
    ctx.fillStyle = accentCol;
    ctx.fill();
    ctx.lineWidth = lw * 0.7;
    ctx.strokeStyle = ink;
    ctx.stroke();
    if (opts.outfit === 'office_polo') {
      // Blue ID lanyard
      ctx.beginPath();
      ctx.moveTo(cx - 46, bodyTopY + 18);
      ctx.lineTo(cx, bodyTopY + 215);
      ctx.lineTo(cx + 46, bodyTopY + 18);
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#2563eb';
      ctx.stroke();
      roundRectPath(ctx, cx - 28, bodyTopY + 205, 56, 72, 10);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.lineWidth = 9;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
  }

  // --- Head Shell (Hair Helmet + Rounded Face) ---
  ctx.beginPath();
  ctx.ellipse(cx, headCY - 12, headRX + 22, headRY + 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = hair;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // Face oval
  ctx.beginPath();
  ctx.ellipse(cx, headCY + 24, headRX - 8, headRY - 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // Top Hair Bangs / Parting
  ctx.beginPath();
  ctx.ellipse(cx, headCY - headRY * 0.62, headRX * 0.92, headRY * 0.44, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = hair;
  ctx.fill();
  ctx.lineWidth = lw * 0.85;
  ctx.strokeStyle = ink;
  ctx.stroke();
  // Headband stripe
  ctx.beginPath();
  ctx.arc(cx, headCY + 22, headRX * 0.92, Math.PI * 1.18, Math.PI * 1.82);
  ctx.lineWidth = 14;
  ctx.strokeStyle = opts.bandHex || '#e9d5ff';
  ctx.stroke();

  // Rosy Cheeks
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * 98, headCY + 72, 34, 18, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244, 114, 132, 0.42)';
    ctx.fill();
  }

  // --- Big Expressive Cartoon Eyes ---
  const blink = state.blink || 0;
  const lookX = (state.lookX || 0) * 10;
  const lookY = (state.lookY || 0) * 8;
  const eyeY = headCY + 6;
  for (const s of [-1, 1]) {
    const ex = cx + s * 56;
    if (blink > 0.7) {
      ctx.beginPath();
      ctx.arc(ex, eyeY + 8, 28, Math.PI * 1.1, Math.PI * 1.9);
      ctx.lineWidth = 12;
      ctx.strokeStyle = ink;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 34, expr === 'shocked' ? 46 : 42, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = ink;
      ctx.stroke();
      // Pupil
      const pr = expr === 'shocked' ? 12 : 18;
      ctx.beginPath();
      ctx.arc(ex + lookX, eyeY + 4 + lookY, pr, 0, Math.PI * 2);
      ctx.fillStyle = '#18181f';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + lookX - 6, eyeY - 4 + lookY, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    // Eyebrow (inner corner = ex - s*28, outer corner = ex + s*28)
    ctx.beginPath();
    const by = eyeY - 58;
    if (expr === 'angry') {
      ctx.moveTo(ex - s * 28, by + 12);
      ctx.lineTo(ex + s * 32, by - 14);
    } else if (expr === 'sad' || expr === 'heartbroken') {
      ctx.moveTo(ex - s * 28, by - 12);
      ctx.lineTo(ex + s * 30, by + 12);
    } else {
      ctx.moveTo(ex - 28, by + 4);
      ctx.quadraticCurveTo(ex, by - 14, ex + 28, by + 4);
    }
    ctx.lineWidth = 12;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }

  // Cute Nose
  ctx.beginPath();
  ctx.arc(cx + 2, eyeY + 48, 12, -Math.PI * 0.4, Math.PI * 0.6);
  ctx.lineWidth = 8;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // Glistening tear waterline on heartbroken
  if (expr === 'heartbroken') {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + s * 56, eyeY + 34, 24, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.fill();
    }
  }

  // Locked Zero-Tongue Mouth
  drawLockedMouth(ctx, cx, eyeY + 98, 1.05, expr, state.talk || 0, ink, 11);
  ctx.restore();
}

// =========================================================================
// OPTION P2: chibi_anime_cel (Stylized Cel-Shaded Anime Cutout)
// =========================================================================
function paintP2ChibiAnime(ctx, opts, state) {
  ctx.clearRect(0, 0, CW, CH);
  const ink = '#1f1b24';
  const lw = 10;
  const cx = CW * 0.5;
  const skin = opts.skinHex || '#f4cfb0';
  const skinShade = '#dfb08c';
  const hair = opts.hairHex || '#272030';
  const hairHi = '#4d4160';
  const topCol = opts.topHex || '#2f6f4e';
  const topShade = '#1e4d35';
  const skirtCol = opts.pantsHex || '#1e293b';
  const isChild = opts.ageGroup === 'child';

  const t = state.t || 0;
  const pose = state.pose || 'idle';
  const expr = state.expr || 'happy';
  const hop = pose === 'walk' ? Math.abs(Math.sin(t * 7)) * 22 : Math.sin(t * 2.2) * 4;
  const footY = CH - 24;
  const legLen = isChild ? 260 : 340;
  const legTopY = footY - legLen - hop;
  const bodyH = isChild ? 330 : 395;
  const bodyTopY = legTopY - bodyH + 25;
  const headR = isChild ? 170 : 192;
  const headCY = bodyTopY - headR + 8;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Layered Anime Back Hair ---
  const hs = opts.hairStyle || 'long_hair';
  if (hs === 'bun') {
    ctx.beginPath();
    ctx.arc(cx, headCY - headR - 46, 68, 0, Math.PI * 2);
    ctx.fillStyle = hair;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
    // Hair ribbon
    roundRectPath(ctx, cx - 54, headCY - headR - 14, 108, 26, 12);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.stroke();
  }
  // Flowing back hair cape
  ctx.beginPath();
  ctx.moveTo(cx - headR * 1.05, headCY - headR * 0.4);
  ctx.quadraticCurveTo(cx - headR * 1.32, headCY + headR * 1.1, cx - headR * 0.92, headCY + headR * 1.95);
  ctx.quadraticCurveTo(cx, headCY + headR * 2.15, cx + headR * 0.92, headCY + headR * 1.95);
  ctx.quadraticCurveTo(cx + headR * 1.32, headCY + headR * 1.1, cx + headR * 1.05, headCY - headR * 0.4);
  ctx.closePath();
  ctx.fillStyle = hair;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // --- Legs + Socks + Loafers ---
  const stride = pose === 'walk' ? Math.sin(t * 7) * 55 : 0;
  for (const s of [-1, 1]) {
    const lx = cx + s * 64 + (s === -1 ? -stride * 0.35 : stride * 0.35);
    const lyBot = footY - 12 - (pose === 'walk' ? Math.max(0, s * Math.sin(t * 7)) * 24 : 0);
    // Tapered leg
    ctx.beginPath();
    ctx.moveTo(lx - 32, legTopY);
    ctx.lineTo(lx + 32, legTopY);
    ctx.lineTo(lx + 24, lyBot - 18);
    ctx.lineTo(lx - 24, lyBot - 18);
    ctx.closePath();
    ctx.fillStyle = opts.outfit === 'office_polo' ? skirtCol : skin;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
    if (opts.outfit !== 'office_polo') {
      // White ankle sock
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(lx - 25, lyBot - 82, 50, 64);
      ctx.strokeRect(lx - 25, lyBot - 82, 50, 64);
    }
    // Stylized anime shoe
    ctx.beginPath();
    ctx.ellipse(lx + s * 10, lyBot - 4, 48, 22, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#292524';
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }

  // --- Articulated Arms with Cuffs & Hands ---
  let lEnd = [cx - 215, bodyTopY + 260];
  let rEnd = [cx + 215, bodyTopY + 260];
  if (pose === 'arms_out') {
    lEnd = [cx - 335, bodyTopY + 110];
    rEnd = [cx + 335, bodyTopY + 110];
  } else if (pose === 'wave') {
    rEnd = [cx + 310 + Math.sin(t * 5) * 45, bodyTopY - 40];
  } else if (pose === 'point') {
    rEnd = [cx + 365, bodyTopY + 60];
  }

  for (const [sx, end] of [[cx - 128, lEnd], [cx + 128, rEnd]]) {
    const sy = bodyTopY + 62;
    drawCapsuleLimb(ctx, sx, sy, end[0], end[1], 62, topCol, ink, lw);
    // Soft hand
    ctx.beginPath();
    ctx.arc(end[0], end[1], 32, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }

  // --- Cel-Shaded Torso & Pleated Skirt/Trousers ---
  ctx.beginPath();
  ctx.moveTo(cx - 126, bodyTopY + 18);
  ctx.lineTo(cx + 126, bodyTopY + 18);
  ctx.lineTo(cx + 150, bodyTopY + bodyH * 0.64);
  ctx.lineTo(cx - 150, bodyTopY + bodyH * 0.64);
  ctx.closePath();
  ctx.fillStyle = topCol;
  ctx.fill();
  // 2-tone cel shadow along right side (color-agnostic so ANY outfit hue shades cleanly!)
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(15, 18, 28, 0.22)';
  ctx.fillRect(cx + 42, bodyTopY, 140, bodyH);
  ctx.restore();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // Crisp Sailor / Polo Collar
  ctx.beginPath();
  ctx.moveTo(cx - 86, bodyTopY + 16);
  ctx.lineTo(cx, bodyTopY + 112);
  ctx.lineTo(cx + 86, bodyTopY + 16);
  ctx.closePath();
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.stroke();
  // Ribbon / Lanyard
  ctx.beginPath();
  ctx.arc(cx, bodyTopY + 106, 18, 0, Math.PI * 2);
  ctx.fillStyle = '#ef4444';
  ctx.fill();
  ctx.stroke();

  // Lower skirt / hem
  ctx.beginPath();
  ctx.moveTo(cx - 148, bodyTopY + bodyH * 0.60);
  ctx.lineTo(cx + 148, bodyTopY + bodyH * 0.60);
  ctx.lineTo(cx + 182, bodyTopY + bodyH + 10);
  ctx.lineTo(cx - 182, bodyTopY + bodyH + 10);
  ctx.closePath();
  ctx.fillStyle = skirtCol;
  ctx.fill();
  ctx.stroke();

  // Neck + cel jaw shadow
  roundRectPath(ctx, cx - 34, bodyTopY - 34, 68, 68, 22);
  ctx.fillStyle = skinShade;
  ctx.fill();
  ctx.stroke();

  // --- Anime Head Silhouette (Soft Tapered Chin) ---
  ctx.beginPath();
  ctx.moveTo(cx - headR * 0.94, headCY - headR * 0.1);
  ctx.bezierCurveTo(cx - headR * 0.96, headCY - headR * 1.15, cx + headR * 0.96, headCY - headR * 1.15, cx + headR * 0.94, headCY - headR * 0.1);
  ctx.bezierCurveTo(cx + headR * 0.90, headCY + headR * 0.72, cx + headR * 0.28, headCY + headR * 0.98, cx, headCY + headR * 1.0);
  ctx.bezierCurveTo(cx - headR * 0.28, headCY + headR * 0.98, cx - headR * 0.90, headCY + headR * 0.72, cx - headR * 0.94, headCY - headR * 0.1);
  ctx.closePath();
  ctx.fillStyle = skin;
  ctx.fill();
  // Subtle forehead hair shadow
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(180, 120, 88, 0.22)';
  ctx.fillRect(cx - headR, headCY - headR, headR * 2, headR * 0.65);
  ctx.restore();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // --- Jewel Anime Eyes ---
  const blink = state.blink || 0;
  const lookX = (state.lookX || 0) * 10;
  const eyeY = headCY + 22;
  for (const s of [-1, 1]) {
    const ex = cx + s * 68;
    // Soft blush hatch
    ctx.beginPath();
    ctx.ellipse(ex + s * 14, eyeY + 56, 30, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244, 114, 132, 0.36)';
    ctx.fill();

    if (blink > 0.7) {
      ctx.beginPath();
      ctx.arc(ex, eyeY + 6, 34, Math.PI * 1.1, Math.PI * 1.9);
      ctx.lineWidth = 10;
      ctx.strokeStyle = ink;
      ctx.stroke();
    } else {
      // Sclera
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 40, 44, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      // Gradient jewel iris
      const ig = ctx.createLinearGradient(ex, eyeY - 34, ex, eyeY + 34);
      ig.addColorStop(0, '#1e1b2e');
      ig.addColorStop(0.55, '#4c3568');
      ig.addColorStop(1, '#9b72cf');
      ctx.beginPath();
      ctx.ellipse(ex + lookX, eyeY + 3, 28, 34, 0, 0, Math.PI * 2);
      ctx.fillStyle = ig;
      ctx.fill();
      // Pupil
      ctx.beginPath();
      ctx.arc(ex + lookX, eyeY + 5, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#111018';
      ctx.fill();
      // Dual anime catchlights
      ctx.beginPath();
      ctx.arc(ex + lookX - 11, eyeY - 12, 10, 0, Math.PI * 2);
      ctx.arc(ex + lookX + 10, eyeY + 14, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      // Thick upper eyelash wing
      ctx.beginPath();
      ctx.moveTo(ex - s * 36, eyeY - 18);
      ctx.quadraticCurveTo(ex, eyeY - 50, ex + s * 46, eyeY - 14);
      ctx.lineWidth = 13;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
    // Expressive Anime Brow (inner = ex - s*28, outer = ex + s*30)
    ctx.beginPath();
    const by = eyeY - 62;
    if (expr === 'angry') {
      ctx.moveTo(ex - s * 28, by + 13);
      ctx.lineTo(ex + s * 32, by - 13);
    } else if (expr === 'sad' || expr === 'heartbroken') {
      ctx.moveTo(ex - s * 28, by - 12);
      ctx.lineTo(ex + s * 30, by + 13);
    } else {
      ctx.moveTo(ex - 26, by);
      ctx.quadraticCurveTo(ex, by - 10, ex + 26, by);
    }
    ctx.lineWidth = 8;
    ctx.strokeStyle = ink;
    ctx.stroke();
    if (expr === 'heartbroken') {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + 34, 24, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.88)';
      ctx.fill();
    }
  }

  // Tiny anime nose shadow + locked zero-tongue mouth
  ctx.beginPath();
  ctx.moveTo(cx, eyeY + 42);
  ctx.lineTo(cx - 5, eyeY + 54);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#9c6b4e';
  ctx.stroke();
  drawLockedMouth(ctx, cx, eyeY + 86, 0.92, expr, state.talk || 0, ink, 8);

  // --- Sculpted Front Hair Crown + Bangs + Anime Halo Shine ---
  ctx.beginPath();
  ctx.moveTo(cx - headR * 1.02, headCY - headR * 0.08);
  ctx.bezierCurveTo(cx - headR * 1.05, headCY - headR * 1.32, cx + headR * 1.05, headCY - headR * 1.32, cx + headR * 1.02, headCY - headR * 0.08);
  // Stylized scalloped bangs
  ctx.lineTo(cx + headR * 0.72, headCY - headR * 0.22);
  ctx.lineTo(cx + headR * 0.45, headCY - headR * 0.48);
  ctx.lineTo(cx + headR * 0.18, headCY - headR * 0.16);
  ctx.lineTo(cx - headR * 0.08, headCY - headR * 0.50);
  ctx.lineTo(cx - headR * 0.42, headCY - headR * 0.18);
  ctx.lineTo(cx - headR * 0.72, headCY - headR * 0.44);
  ctx.closePath();
  ctx.fillStyle = hair;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // Anime Hair Halo Highlight Band
  ctx.beginPath();
  ctx.arc(cx, headCY - headR * 0.12, headR * 0.78, Math.PI * 1.22, Math.PI * 1.78);
  ctx.lineWidth = 16;
  ctx.strokeStyle = hairHi;
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// OPTION P3: webtoon_drama (Tall Manhwa / Semi-Real Stylized Dramatic Cutout)
// =========================================================================
function paintP3WebtoonDrama(ctx, opts, state) {
  ctx.clearRect(0, 0, CW, CH);
  const ink = '#18181f';
  const lw = 7;
  const cx = CW * 0.5;
  const skin = opts.skinHex || '#efc4a1';
  const skinShade = '#d49d76';
  const hair = opts.hairHex || '#1e1b24';
  const topCol = opts.topHex || '#334155';
  const topShade = '#1e293b';
  const innerCol = '#f1f5f9';
  const pantsCol = opts.pantsHex || '#0f172a';

  const t = state.t || 0;
  const pose = state.pose || 'idle';
  const expr = state.expr || 'neutral';
  const hop = pose === 'walk' ? Math.abs(Math.sin(t * 7)) * 18 : Math.sin(t * 2.0) * 3;
  const footY = CH - 22;
  const legLen = 520;
  const legTopY = footY - legLen - hop;
  const bodyH = 470;
  const bodyTopY = legTopY - bodyH + 14;
  const headRY = 152;
  const headRX = 122;
  const headCY = bodyTopY - headRY - 28;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Back Hair Silhouette ---
  ctx.beginPath();
  ctx.moveTo(cx - headRX * 1.15, headCY - headRY * 0.25);
  ctx.quadraticCurveTo(cx - headRX * 1.38, headCY + headRY * 1.1, cx - headRX * 1.05, headCY + headRY * 2.05);
  ctx.quadraticCurveTo(cx, headCY + headRY * 2.22, cx + headRX * 1.05, headCY + headRY * 2.05);
  ctx.quadraticCurveTo(cx + headRX * 1.38, headCY + headRY * 1.1, cx + headRX * 1.15, headCY - headRY * 0.25);
  ctx.closePath();
  ctx.fillStyle = hair;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // --- Long Slender Webtoon Legs + Sneakers ---
  const stride = pose === 'walk' ? Math.sin(t * 7) * 52 : 0;
  for (const s of [-1, 1]) {
    const lx = cx + s * 56 + (s === -1 ? -stride * 0.3 : stride * 0.3);
    const lyBot = footY - 12 - (pose === 'walk' ? Math.max(0, s * Math.sin(t * 7)) * 20 : 0);
    ctx.beginPath();
    ctx.moveTo(lx - 42, legTopY - 6);
    ctx.lineTo(lx + 42, legTopY - 6);
    ctx.lineTo(lx + 30, lyBot - 18);
    ctx.lineTo(lx - 30, lyBot - 18);
    ctx.closePath();
    ctx.fillStyle = pantsCol;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
    // Sneaker
    ctx.beginPath();
    ctx.ellipse(lx + s * 8, lyBot - 4, 44, 18, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
    ctx.stroke();
  }

  // --- Slender Articulated Jacket Arms ---
  let lEnd = [cx - 210, bodyTopY + 340];
  let rEnd = [cx + 210, bodyTopY + 340];
  if (pose === 'arms_out') {
    lEnd = [cx - 330, bodyTopY + 170];
    rEnd = [cx + 330, bodyTopY + 170];
  } else if (pose === 'wave') {
    rEnd = [cx + 300 + Math.sin(t * 4.5) * 40, bodyTopY - 20];
  } else if (pose === 'point') {
    rEnd = [cx + 360, bodyTopY + 95];
  }
  for (const [sx, end] of [[cx - 134, lEnd], [cx + 134, rEnd]]) {
    drawCapsuleLimb(ctx, sx, bodyTopY + 54, end[0], end[1], 56, topCol, ink, lw);
    ctx.beginPath();
    ctx.arc(end[0], end[1], 28, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }

  // --- Tailored Jacket / Cardigan Over Tee ---
  ctx.beginPath();
  ctx.moveTo(cx - 142, bodyTopY + 16);
  ctx.quadraticCurveTo(cx, bodyTopY - 8, cx + 142, bodyTopY + 16);
  ctx.lineTo(cx + 128, bodyTopY + bodyH);
  ctx.lineTo(cx - 128, bodyTopY + bodyH);
  ctx.closePath();
  ctx.fillStyle = topCol;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = topShade;
  ctx.fillRect(cx + 38, bodyTopY, 130, bodyH);
  ctx.restore();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // Inner white tee + lapel folds + ID lanyard
  ctx.beginPath();
  ctx.moveTo(cx - 56, bodyTopY + 6);
  ctx.lineTo(cx + 56, bodyTopY + 6);
  ctx.lineTo(cx + 42, bodyTopY + bodyH);
  ctx.lineTo(cx - 42, bodyTopY + bodyH);
  ctx.closePath();
  ctx.fillStyle = innerCol;
  ctx.fill();
  ctx.stroke();
  // Lanyard
  ctx.beginPath();
  ctx.moveTo(cx - 32, bodyTopY + 8);
  ctx.lineTo(cx, bodyTopY + 230);
  ctx.lineTo(cx + 32, bodyTopY + 8);
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#2563eb';
  ctx.stroke();
  roundRectPath(ctx, cx - 26, bodyTopY + 225, 52, 68, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // Slender neck + collarbone shadow
  roundRectPath(ctx, cx - 32, bodyTopY - 62, 64, 86, 18);
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = skinShade;
  ctx.beginPath();
  ctx.ellipse(cx, bodyTopY - 46, 46, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // --- Refined Manhwa Head Shape ---
  ctx.beginPath();
  ctx.moveTo(cx - headRX, headCY - headRY * 0.15);
  ctx.bezierCurveTo(cx - headRX, headCY - headRY * 1.15, cx + headRX, headCY - headRY * 1.15, cx + headRX, headCY - headRY * 0.15);
  ctx.bezierCurveTo(cx + headRX * 0.94, headCY + headRY * 0.62, cx + headRX * 0.34, headCY + headRY * 0.96, cx, headCY + headRY * 1.02);
  ctx.bezierCurveTo(cx - headRX * 0.34, headCY + headRY * 0.96, cx - headRX * 0.94, headCY + headRY * 0.62, cx - headRX, headCY - headRY * 0.15);
  ctx.closePath();
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // --- Dramatic Webtoon Eyes ---
  const blink = state.blink || 0;
  const lookX = (state.lookX || 0) * 7;
  const eyeY = headCY + 14;
  for (const s of [-1, 1]) {
    const ex = cx + s * 48;
    if (blink > 0.7) {
      ctx.beginPath();
      ctx.moveTo(ex - 26, eyeY + 4);
      ctx.quadraticCurveTo(ex, eyeY + 12, ex + 26, eyeY + 4);
      ctx.lineWidth = 7;
      ctx.strokeStyle = ink;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 27, 21, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + lookX, eyeY + 1, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#261f2e';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + lookX - 6, eyeY - 5, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      // Tapered upper lid + crease
      ctx.beginPath();
      ctx.moveTo(ex - s * 28, eyeY - 4);
      ctx.quadraticCurveTo(ex, eyeY - 26, ex + s * 32, eyeY - 6);
      ctx.lineWidth = 9;
      ctx.strokeStyle = ink;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ex - s * 20, eyeY - 22);
      ctx.quadraticCurveTo(ex, eyeY - 32, ex + s * 20, eyeY - 22);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#9c6b4e';
      ctx.stroke();
    }
    // Delicate expressive brow (inner = ex - s*24, outer = ex + s*24)
    ctx.beginPath();
    const by = eyeY - 38;
    if (expr === 'angry') {
      ctx.moveTo(ex - s * 24, by + 9);
      ctx.lineTo(ex + s * 24, by - 9);
    } else if (expr === 'sad' || expr === 'heartbroken') {
      ctx.moveTo(ex - s * 24, by - 8);
      ctx.lineTo(ex + s * 24, by + 9);
    } else {
      ctx.moveTo(ex - 24, by + 2);
      ctx.quadraticCurveTo(ex, by - 6, ex + 24, by + 2);
    }
    ctx.lineWidth = 6;
    ctx.strokeStyle = ink;
    ctx.stroke();
    if (expr === 'heartbroken') {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + 17, 18, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.fill();
    }
  }

  // Subtle nose bridge + locked zero-tongue mouth
  ctx.beginPath();
  ctx.moveTo(cx + 2, eyeY + 28);
  ctx.lineTo(cx - 4, eyeY + 52);
  ctx.lineTo(cx + 4, eyeY + 55);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#9c6b4e';
  ctx.stroke();
  drawLockedMouth(ctx, cx, eyeY + 84, 0.78, expr, state.talk || 0, ink, 6);

  // --- Wispy Layered Manhwa Hair + Side Framing Locks ---
  ctx.beginPath();
  ctx.moveTo(cx - headRX * 1.12, headCY + headRY * 0.25);
  ctx.bezierCurveTo(cx - headRX * 1.25, headCY - headRY * 1.32, cx + headRX * 1.25, headCY - headRY * 1.32, cx + headRX * 1.12, headCY + headRY * 0.25);
  ctx.lineTo(cx + headRX * 0.90, headCY - headRY * 0.15);
  ctx.lineTo(cx + headRX * 0.48, headCY - headRY * 0.45);
  ctx.lineTo(cx + headRX * 0.15, headCY - headRY * 0.08);
  ctx.lineTo(cx - headRX * 0.12, headCY - headRY * 0.48);
  ctx.lineTo(cx - headRX * 0.50, headCY - headRY * 0.12);
  ctx.lineTo(cx - headRX * 0.92, headCY - headRY * 0.22);
  ctx.closePath();
  ctx.fillStyle = hair;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ink;
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// PUBLIC 2.5D CUTOUT BUILDER (Cached Canvas + True Silhouette Shadow + Grounded Feet!)
// =========================================================================
export function buildCutoutPerson(styleId = 'P1_storyahe_bold', opts = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = CW;
  canvas.height = CH;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const height = opts.height ?? (opts.ageGroup === 'child' ? 2.05 : 2.85);
  const width = height * (CW / CH);

  const root = new THREE.Group();
  root.userData.isCutoutActor = true;
  root.userData.styleId = styleId;

  const geo = new THREE.PlaneGeometry(width, height);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: false,
    alphaTest: 0.45,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const card = new THREE.Mesh(geo, mat);
  card.position.y = height * 0.5;
  card.castShadow = true;
  card.receiveShadow = false;
  // True character-silhouette cast shadow (never a rectangular box shadow!)
  card.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: tex,
    alphaTest: 0.45,
  });
  root.add(card);

  // Soft grounded foot contact shadow oval at y = 0.014
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 128;
  shCanvas.height = 128;
  const sctx = shCanvas.getContext('2d');
  const sg = sctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  sg.addColorStop(0, 'rgba(10, 10, 18, 0.48)');
  sg.addColorStop(0.65, 'rgba(10, 10, 18, 0.16)');
  sg.addColorStop(1, 'rgba(10, 10, 18, 0.0)');
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, 128, 128);
  const shTex = new THREE.CanvasTexture(shCanvas);
  const shMat = new THREE.MeshBasicMaterial({
    map: shTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.62, width * 0.28), shMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.014;
  root.add(contactShadow);

  const painter =
    styleId === 'P2_chibi_anime_cel'
      ? paintP2ChibiAnime
      : styleId === 'P3_webtoon_drama'
        ? paintP3WebtoonDrama
        : paintP1Storyahe;

  function setPose(state = {}) {
    painter(ctx, opts, state);
    tex.needsUpdate = true;
  }

  setPose(opts.initialState || { expr: 'happy', pose: 'idle', t: 0 });
  root.userData.setPose = setPose;
  root.userData.card = card;
  return root;
}
