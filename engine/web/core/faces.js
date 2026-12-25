/**
 * Earl Studio — v2 Animated 2D Anime-Roblox Face Engine (1024x1024).
 * Supports live per-frame animation: blink, lip-sync talk, eye gaze (eyeX/eyeY),
 * trembling pupils, falling tears, blush lines, sweat drop, anger vein, gloom lines.
 */
export const EXPRESSIONS = [
  'neutral',
  'happy',
  'sad',
  'crying',
  'guilty',
  'angry',
  'shocked',
  'scared',
];

export function drawFaceCanvas(expression, opts = {}) {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  const skin = opts.skinHex || '#dfb089';
  const isBaby = Boolean(opts.isBaby);
  const transparent = Boolean(opts.transparent);
  const browHex = opts.browHex || '#201818';
  const irisHex = opts.irisHex || (isBaby ? '#3a2c24' : '#2a2320');
  const irisAccent = opts.irisAccent || (isBaby ? '#7c5c46' : '#63534b');

  // Live animation state (0..1 or seconds)
  const anim = opts.anim || {};
  const t = anim.t ?? 0;
  const blink = Math.max(0, Math.min(1, anim.blink ?? 0));
  const talk = Math.max(0, Math.min(1, anim.talk ?? 0));
  const eyeOffX = (anim.eyeX ?? 0) * 28;
  const eyeOffY = (anim.eyeY ?? 0) * 18;
  const shake = anim.tremble ? Math.sin(t * 48) * 6 * anim.tremble : 0;

  if (!transparent) {
    ctx.fillStyle = skin;
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.clearRect(0, 0, size, size);
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const eyeY = isBaby ? 495 : 465;
  const eyeX = isBaby ? 316 : 328;

  // --- Subtle anime nose dot/shadow ---
  ctx.fillStyle = 'rgba(110, 62, 42, 0.34)';
  ctx.beginPath();
  ctx.moveTo(512, eyeY + 86);
  ctx.lineTo(500, eyeY + 112);
  ctx.lineTo(518, eyeY + 116);
  ctx.closePath();
  ctx.fill();

  // --- Anime blush cheeks (soft glow + optional diagonal manga hatch lines) ---
  const drawBlush = (showLines = false, alpha = 0.28) => {
    const drawSpot = (cx, cy) => {
      const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 98);
      grad.addColorStop(0, `rgba(255, 98, 122, ${alpha})`);
      grad.addColorStop(1, 'rgba(255, 98, 122, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 98, 62, 0, 0, Math.PI * 2);
      ctx.fill();
      if (showLines) {
        ctx.strokeStyle = 'rgba(255, 90, 118, 0.65)';
        ctx.lineWidth = 8;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(cx + i * 24 - 8, cy + 16);
          ctx.lineTo(cx + i * 24 + 8, cy - 16);
          ctx.stroke();
        }
      }
    };
    drawSpot(215, eyeY + 118);
    drawSpot(809, eyeY + 118);
  };

  // --- Gloom / dread forehead lines (for sad/guilty/scared) ---
  const drawGloomLines = (alpha = 0.55) => {
    ctx.strokeStyle = `rgba(38, 42, 68, ${alpha})`;
    ctx.lineWidth = 10;
    const xs = [190, 235, 280, 744, 789, 834];
    xs.forEach((x, i) => {
      const top = 110 + (i % 2) * 18;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + 125);
      ctx.stroke();
    });
  };

  // --- Stylized Anime Eye (thick upper lash, crisp sclera, gradient iris, dual catchlights) ---
  const drawAnimeEye = (cx, cy, w, h, options = {}) => {
    const px = cx + shake + eyeOffX;
    const py = cy + (options.yShift ?? 0) + eyeOffY;
    const openH = Math.max(4, h * (1 - blink));
    const pupilScale = options.pupilScale ?? 1.0;

    if (blink > 0.85 || options.closed) {
      // Closed expressive lash curve
      ctx.strokeStyle = '#181214';
      ctx.lineWidth = 22;
      ctx.beginPath();
      if (options.happyClosed) {
        ctx.moveTo(px - w * 0.72, py + 12);
        ctx.quadraticCurveTo(px, py - h * 0.45, px + w * 0.72, py + 12);
      } else {
        ctx.moveTo(px - w * 0.72, py - 6);
        ctx.quadraticCurveTo(px, py + h * 0.28, px + w * 0.72, py - 6);
      }
      ctx.stroke();
      return;
    }

    // Clip to eye shape
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(px, py, w, openH, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.clip();

    // Soft top eyelid cast shadow inside eye
    const lidGrad = ctx.createLinearGradient(px, py - openH, px, py - openH * 0.1);
    lidGrad.addColorStop(0, 'rgba(62, 52, 78, 0.28)');
    lidGrad.addColorStop(1, 'rgba(62, 52, 78, 0)');
    ctx.fillStyle = lidGrad;
    ctx.fillRect(px - w, py - openH, w * 2, openH);

    // Iris (gradient anime jewel!)
    const iw = (isBaby ? w * 0.72 : w * 0.64) * pupilScale;
    const ih = (isBaby ? h * 0.78 : h * 0.74) * pupilScale;
    const ix = px + (options.lookX ?? 0) * (w * 0.28);
    const iy = py + (options.lookY ?? 0) * (h * 0.2) + h * 0.04;

    const irisGrad = ctx.createLinearGradient(ix, iy - ih, ix, iy + ih);
    irisGrad.addColorStop(0, '#120e10');
    irisGrad.addColorStop(0.45, irisHex);
    irisGrad.addColorStop(1, irisAccent);
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(ix, iy, iw, ih, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark center pupil
    ctx.fillStyle = '#0d090b';
    ctx.beginPath();
    ctx.ellipse(ix, iy + ih * 0.04, iw * 0.44, ih * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bottom crescent bounce highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(ix, iy + ih * 0.56, iw * 0.52, ih * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Big glossy anime main catchlight + tiny secondary sparkle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ix - iw * 0.34, iy - ih * 0.34, iw * 0.28, ih * 0.24, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ix + iw * 0.34, iy + ih * 0.24, iw * 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Crisp dark lower lid rim
    ctx.strokeStyle = 'rgba(28, 20, 22, 0.45)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(px, py, w, openH, 0, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();

    // Signature THICK stylized anime upper eyelash arch!
    ctx.strokeStyle = '#141013';
    ctx.lineWidth = isBaby ? 24 : 28;
    ctx.beginPath();
    const tilt = options.lashTilt ?? 0;
    ctx.moveTo(px - w * 1.06, py - openH * 0.16 + tilt);
    ctx.quadraticCurveTo(px, py - openH * 1.24, px + w * 1.08, py - openH * 0.12 - tilt);
    ctx.stroke();
  };

  const drawBrow = (side, outerOffY, innerOffY, width = 20) => {
    const cx = side < 0 ? eyeX : size - eyeX;
    const xOuter = cx + side * 86;
    const xInner = cx - side * 74;
    const by = eyeY - (isBaby ? 132 : 126);
    ctx.strokeStyle = browHex;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(xOuter, by + outerOffY + shake * 0.5);
    ctx.quadraticCurveTo(cx, by - 22 + (outerOffY + innerOffY) * 0.5, xInner, by + innerOffY + shake * 0.5);
    ctx.stroke();
  };

  const drawSweatDrop = (x, y, s = 1.0) => {
    const bob = Math.sin(t * 9) * 8;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(s, s);
    ctx.fillStyle = '#5ed2ff';
    ctx.strokeStyle = '#1d4f78';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.quadraticCurveTo(52, 16, 0, 56);
    ctx.quadraticCurveTo(-52, 16, 0, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.ellipse(-14, 10, 10, 22, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawAngerVein = (x, y) => {
    const pulse = 1 + Math.sin(t * 18) * 0.12;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = '#e53935';
    ctx.lineWidth = 18;
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
      ctx.beginPath();
      ctx.arc(0, -56, 36, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  const drawTalkingMouth = (baseType) => {
    const mx = 512 + shake * 0.5;
    const my = isBaby ? 698 : 690;
    if (talk > 0.08 && baseType !== 'crying' && baseType !== 'shocked') {
      const mh = 22 + talk * 74;
      const mw = 54 + talk * 28;
      ctx.fillStyle = '#4a1720';
      ctx.strokeStyle = '#181214';
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.ellipse(mx, my, mw, mh, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff7b90';
      ctx.beginPath();
      ctx.ellipse(mx, my + mh * 0.42, mw * 0.62, mh * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    ctx.strokeStyle = '#1c1215';
    ctx.lineWidth = 18;
    if (baseType === 'happy') {
      ctx.fillStyle = '#4a1720';
      ctx.beginPath();
      ctx.arc(mx, my - 26, 98, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff8095';
      ctx.beginPath();
      ctx.arc(mx, my + 48, 48, Math.PI, 0);
      ctx.fill();
    } else if (baseType === 'sad') {
      ctx.beginPath();
      ctx.moveTo(mx - 66, my + 24);
      ctx.quadraticCurveTo(mx, my - 34, mx + 66, my + 24);
      ctx.stroke();
    } else if (baseType === 'guilty') {
      ctx.beginPath();
      ctx.moveTo(mx - 64, my + 8);
      ctx.quadraticCurveTo(mx + 12, my + 28, mx + 72, my - 12);
      ctx.stroke();
    } else if (baseType === 'angry') {
      ctx.fillStyle = '#3b1218';
      ctx.beginPath();
      ctx.roundRect(mx - 104, my - 38, 208, 78, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mx - 88, my - 28, 176, 26);
    } else if (baseType === 'scared') {
      ctx.beginPath();
      ctx.moveTo(mx - 92, my + 4);
      ctx.bezierCurveTo(mx - 54, my - 34, mx - 18, my + 42, mx, my + 4);
      ctx.bezierCurveTo(mx + 20, my - 34, mx + 54, my + 42, mx + 92, my + 4);
      ctx.stroke();
    } else {
      // neutral subtle anime smile
      ctx.beginPath();
      ctx.moveTo(mx - 58, my - 6);
      ctx.quadraticCurveTo(mx, my + 34, mx + 58, my - 6);
      ctx.stroke();
    }
  };

  // --- Compose expression ---
  const ew = isBaby ? 92 : 84;
  const eh = isBaby ? 104 : 90;

  if (expression === 'happy') {
    drawBlush(true, 0.36);
    drawBrow(-1, -6, -24, 18);
    drawBrow(1, -6, -24, 18);
    drawAnimeEye(eyeX, eyeY, ew, eh, { yShift: -4 });
    drawAnimeEye(size - eyeX, eyeY, ew, eh, { yShift: -4 });
    drawTalkingMouth('happy');
  } else if (expression === 'sad') {
    drawGloomLines(0.38);
    drawBlush(false, 0.22);
    drawBrow(-1, 36, -30, 18);
    drawBrow(1, 36, -30, 18);
    drawAnimeEye(eyeX, eyeY, ew, eh, { yShift: 10, lookY: 0.25 });
    drawAnimeEye(size - eyeX, eyeY, ew, eh, { yShift: 10, lookY: 0.25 });
    drawTalkingMouth('sad');
  } else if (expression === 'crying') {
    drawGloomLines(0.42);
    drawBlush(true, 0.34);
    drawBrow(-1, 44, -40, 20);
    drawBrow(1, 44, -40, 20);
    drawAnimeEye(eyeX, eyeY, ew, eh, { closed: true });
    drawAnimeEye(size - eyeX, eyeY, ew, eh, { closed: true });
    // Animated flowing anime tear streams + falling droplet!
    const dropY = ((t * 160) % 140);
    ctx.fillStyle = 'rgba(110, 210, 255, 0.9)';
    ctx.beginPath();
    ctx.roundRect(eyeX - 24, eyeY + 18, 48, 220, 24);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(size - eyeX - 24, eyeY + 18, 48, 220, 24);
    ctx.fill();
    ctx.fillStyle = '#d8f6ff';
    ctx.beginPath();
    ctx.ellipse(eyeX, eyeY + 60 + dropY, 16, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(size - eyeX, eyeY + 110 + ((dropY + 50) % 140), 16, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wailing mouth
    ctx.fillStyle = '#4a1720';
    ctx.strokeStyle = '#181214';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.ellipse(512 + shake, 704, 88, 72 + talk * 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff7b90';
    ctx.beginPath();
    ctx.ellipse(512 + shake, 742, 48, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === 'guilty') {
    drawGloomLines(0.32);
    drawBrow(-1, 20, -24, 18);
    drawBrow(1, 14, -20, 18);
    drawAnimeEye(eyeX, eyeY, ew * 0.96, eh * 0.9, { lookX: 0.72, lookY: 0.15, pupilScale: 0.84 });
    drawAnimeEye(size - eyeX, eyeY, ew * 0.96, eh * 0.9, { lookX: 0.72, lookY: 0.15, pupilScale: 0.84 });
    drawSweatDrop(838, 265, 1.0);
    drawTalkingMouth('guilty');
  } else if (expression === 'angry') {
    drawBrow(-1, -34, 48, 26);
    drawBrow(1, -34, 48, 26);
    drawAnimeEye(eyeX, eyeY, ew * 0.94, eh * 0.78, { lashTilt: 16, pupilScale: 0.78 });
    drawAnimeEye(size - eyeX, eyeY, ew * 0.94, eh * 0.78, { lashTilt: 16, pupilScale: 0.78 });
    drawAngerVein(816, 250);
    drawTalkingMouth('angry');
  } else if (expression === 'shocked') {
    drawGloomLines(0.45);
    drawBrow(-1, -54, -52, 20);
    drawBrow(1, -54, -52, 20);
    drawAnimeEye(eyeX, eyeY, ew * 1.04, eh * 1.12, { pupilScale: 0.42 });
    drawAnimeEye(size - eyeX, eyeY, ew * 1.04, eh * 1.12, { pupilScale: 0.42 });
    drawSweatDrop(850, 260, 0.95);
    ctx.fillStyle = '#3b1218';
    ctx.strokeStyle = '#181214';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.ellipse(512 + shake, 712, 74, 102, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'scared') {
    drawGloomLines(0.62);
    drawBrow(-1, 34, -36, 20);
    drawBrow(1, 34, -36, 20);
    drawAnimeEye(eyeX, eyeY, ew * 1.02, eh * 1.06, { pupilScale: 0.38 });
    drawAnimeEye(size - eyeX, eyeY, ew * 1.02, eh * 1.06, { pupilScale: 0.38 });
    drawSweatDrop(178, 286, 0.9);
    drawSweatDrop(842, 254, 1.05);
    drawTalkingMouth('scared');
  } else {
    drawBlush(isBaby, isBaby ? 0.32 : 0.16);
    drawBrow(-1, 2, -6, isBaby ? 16 : 20);
    drawBrow(1, 2, -6, isBaby ? 16 : 20);
    drawAnimeEye(eyeX, eyeY, ew, eh);
    drawAnimeEye(size - eyeX, eyeY, ew, eh);
    drawTalkingMouth('neutral');
  }

  return c;
}
