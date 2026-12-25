/**
 * Earl Studio — v4.2 Clean Cinematic Animated 2D Roblox Face Engine (1024x1024).
 * Zero goofy pink tongues. Clean, iconic, high-contrast expressions inspired by
 * top Roblox story Shorts:
 *   - Crisp solid pill eyes w/ subtle catchlight & live blinks
 *   - Expressive thick brows, animated eye darts & trembling pupils
 *   - Clean white-teeth / dark-oval mouths (NO tongues!)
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

export function drawFaceV4(expression, opts = {}) {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  const skin = opts.skinHex || '#dfb089';
  const transparent = Boolean(opts.transparent);
  const anim = opts.anim || {};
  const t = anim.t ?? 0;
  const blink = Math.max(0, Math.min(1, anim.blink ?? 0));
  const talk = Math.max(0, Math.min(1, anim.talk ?? 0));
  const eyeOffX = (anim.eyeX ?? 0) * 34;
  const eyeOffY = (anim.eyeY ?? 0) * 20;
  const shake = anim.tremble ? Math.sin(t * 48) * 6 * anim.tremble : 0;

  if (!transparent) {
    ctx.fillStyle = skin;
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.clearRect(0, 0, size, size);
  }

  ctx.strokeStyle = '#111216';
  ctx.fillStyle = '#111216';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const cxL = 338;
  const cxR = 686;
  const eyeY = 428;

  const drawBoldEye = (cx, cy, rx, ry, options = {}) => {
    const px = cx + eyeOffX + shake;
    const py = cy + eyeOffY;
    const h = Math.max(10, ry * (1 - blink));

    if (blink > 0.85 || options.closed) {
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 40;
      ctx.beginPath();
      ctx.moveTo(px - rx * 1.08, py + (options.happy ? 10 : 0));
      ctx.quadraticCurveTo(px, py + (options.happy ? -46 : 36), px + rx * 1.08, py + (options.happy ? 10 : 0));
      ctx.stroke();
      return;
    }

    if (options.hollow) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.ellipse(px, py, rx * 1.16, h * 1.10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111216';
      const pr = options.smallPupil ? rx * 0.34 : rx * 0.46;
      const ph = options.smallPupil ? h * 0.34 : h * 0.46;
      ctx.beginPath();
      ctx.ellipse(px + (options.lookX ?? 0) * 28, py + (options.lookY ?? 0) * 14, pr, ph, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.arc(px + (options.lookX ?? 0) * 28 - pr * 0.32, py + (options.lookY ?? 0) * 14 - ph * 0.32, Math.max(6, pr * 0.28), 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Crisp matte Roblox pill/oval eye
    ctx.fillStyle = '#111216';
    ctx.beginPath();
    ctx.ellipse(px, py, rx, h, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle crisp catchlight dot for lifelike appeal
    if (options.glint !== false) {
      ctx.fillStyle = 'rgba(255,255,255,0.90)';
      ctx.beginPath();
      ctx.arc(px - rx * 0.26, py - h * 0.30, rx * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawBrow = (side, outerY, innerY, width = 44) => {
    const cx = side < 0 ? cxL : cxR;
    const xOuter = cx + side * 110;
    const xInner = cx - side * 94;
    const by = eyeY - 146;
    ctx.strokeStyle = '#111216';
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(xOuter + shake * 0.4, by + outerY);
    ctx.lineTo(xInner + shake * 0.4, by + innerY);
    ctx.stroke();
  };

  const drawSweat = (x, y, s = 1.0) => {
    const bob = Math.sin(t * 7.5) * 8;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(s, s);
    ctx.fillStyle = '#60c7ff';
    ctx.strokeStyle = '#111216';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.quadraticCurveTo(56, 16, 0, 62);
    ctx.quadraticCurveTo(-56, 16, 0, -76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  const drawAngerVein = (x, y) => {
    const pulse = 1 + Math.sin(t * 16) * 0.10;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 26;
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
      ctx.beginPath();
      ctx.arc(0, -68, 42, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  const mouthY = 696;
  const mouthX = 512 + shake * 0.4;

  // Clean animated speaking mouth (NO tongue — crisp white teeth bar inside dark cavity!)
  const drawCleanTalkMouth = (openAmt, wBase = 86, frown = false) => {
    if (openAmt <= 0.12) return false;
    const h = 24 + openAmt * 52;
    const w = wBase + openAmt * 22;
    const my = frown ? mouthY + 18 : mouthY + 4;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(mouthX - w, my - h * 0.55, w * 2, h * 1.15, Math.min(w, h * 0.55));
    ctx.fillStyle = '#18181f';
    ctx.fill();
    ctx.clip();

    // Crisp subtle white upper teeth band (only when open enough)
    if (h > 36) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(mouthX - w, my - h * 0.55, w * 2, Math.max(18, h * 0.26));
    }
    ctx.restore();

    ctx.strokeStyle = '#111216';
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.roundRect(mouthX - w, my - h * 0.55, w * 2, h * 1.15, Math.min(w, h * 0.55));
    ctx.stroke();
    return true;
  };

  if (expression === 'angry') {
    drawBrow(-1, -46, 62, 52);
    drawBrow(1, -46, 62, 52);
    drawBoldEye(cxL, eyeY + 12, 56, 86);
    drawBoldEye(cxR, eyeY + 12, 56, 86);
    drawAngerVein(852, 224);

    if (talk > 0.12) {
      drawCleanTalkMouth(talk, 108, true);
    } else {
      // Classic fierce gritted-teeth shout/clench!
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(mouthX - 118, mouthY - 34, 236, 78, 22);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(mouthX - 120, mouthY + 5);
      ctx.lineTo(mouthX + 120, mouthY + 5);
      for (let gx = -72; gx <= 72; gx += 48) {
        ctx.moveTo(mouthX + gx, mouthY - 34);
        ctx.lineTo(mouthX + gx, mouthY + 44);
      }
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.roundRect(mouthX - 118, mouthY - 34, 236, 78, 22);
      ctx.stroke();
    }
  } else if (expression === 'sad') {
    drawBrow(-1, 52, -46, 42);
    drawBrow(1, 52, -46, 42);
    drawBoldEye(cxL, eyeY + 16, 54, 84);
    drawBoldEye(cxR, eyeY + 16, 54, 84);
    if (!drawCleanTalkMouth(talk, 74, true)) {
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 40;
      ctx.beginPath();
      ctx.arc(mouthX, mouthY + 86, 106, 1.20 * Math.PI, 1.80 * Math.PI);
      ctx.stroke();
    }
  } else if (expression === 'crying') {
    drawBrow(-1, 60, -52, 42);
    drawBrow(1, 60, -52, 42);
    drawBoldEye(cxL, eyeY + 18, 64, 78, { closed: true });
    drawBoldEye(cxR, eyeY + 18, 64, 78, { closed: true });

    // Clean streaming translucent tears + animated highlight drops
    const dropY = (t * 170) % 150;
    ctx.fillStyle = 'rgba(96, 199, 255, 0.90)';
    ctx.beginPath();
    ctx.roundRect(cxL - 28, eyeY + 44, 56, 232, 28);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(cxR - 28, eyeY + 44, 56, 232, 28);
    ctx.fill();
    ctx.fillStyle = '#e0f7ff';
    ctx.beginPath();
    ctx.ellipse(cxL, eyeY + 78 + dropY, 15, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cxR, eyeY + 135 + ((dropY + 60) % 150), 15, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Clean crying arched mouth (no pink tongue!)
    ctx.strokeStyle = '#111216';
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.arc(mouthX, mouthY + 96, 98, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
    if (talk > 0.12) {
      ctx.fillStyle = '#18181f';
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY + 26, 68 + talk * 16, 26 + talk * 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (expression === 'shocked') {
    drawBrow(-1, -56, -56, 38);
    drawBrow(1, -56, -56, 38);
    drawBoldEye(cxL, eyeY + 8, 62, 98, { hollow: true, smallPupil: true });
    drawBoldEye(cxR, eyeY + 8, 62, 98, { hollow: true, smallPupil: true });
    ctx.fillStyle = '#18181f';
    ctx.strokeStyle = '#111216';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY + 18, 76, 108, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'guilty') {
    drawBrow(-1, 24, -22, 42);
    drawBrow(1, 18, -18, 42);
    drawBoldEye(cxL, eyeY + 10, 62, 76, { hollow: true, lookX: 0.72, lookY: 0.08 });
    drawBoldEye(cxR, eyeY + 10, 62, 76, { hollow: true, lookX: 0.72, lookY: 0.08 });
    drawSweat(852, 248, 0.96);
    if (!drawCleanTalkMouth(talk, 72, true)) {
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 38;
      ctx.beginPath();
      ctx.moveTo(mouthX - 96, mouthY + 22);
      ctx.quadraticCurveTo(mouthX + 10, mouthY + 34, mouthX + 102, mouthY - 6);
      ctx.stroke();
    }
  } else if (expression === 'scared') {
    drawBrow(-1, 56, -52, 40);
    drawBrow(1, 56, -52, 40);
    drawBoldEye(cxL, eyeY + 12, 62, 90, { hollow: true, smallPupil: true });
    drawBoldEye(cxR, eyeY + 12, 62, 90, { hollow: true, smallPupil: true });
    drawSweat(168, 260, 0.90);
    drawSweat(852, 240, 0.96);
    ctx.strokeStyle = '#111216';
    ctx.lineWidth = 38;
    ctx.beginPath();
    ctx.moveTo(mouthX - 118, mouthY + 14);
    ctx.bezierCurveTo(mouthX - 64, mouthY - 40, mouthX - 20, mouthY + 58, mouthX, mouthY + 14);
    ctx.bezierCurveTo(mouthX + 20, mouthY - 40, mouthX + 64, mouthY + 58, mouthX + 118, mouthY + 14);
    ctx.stroke();
  } else if (expression === 'happy') {
    drawBrow(-1, -18, -32, 38);
    drawBrow(1, -18, -32, 38);
    drawBoldEye(cxL, eyeY + 8, 58, 88);
    drawBoldEye(cxR, eyeY + 8, 58, 88);

    // Classic clean wide grin with crisp white upper smile (stays happy even while speaking!)
    if (talk > 0.25) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(mouthX, mouthY - 46, 118, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.closePath();
      ctx.fillStyle = '#18181f';
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(mouthX - 120, mouthY - 46, 240, 34);
      ctx.restore();
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.arc(mouthX, mouthY - 46, 118, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.arc(mouthX, mouthY - 48, 128, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.closePath();
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.arc(mouthX, mouthY - 48, 128, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.closePath();
      ctx.stroke();
    }
  } else {
    // neutral
    drawBrow(-1, 6, -10, 38);
    drawBrow(1, 6, -10, 38);
    drawBoldEye(cxL, eyeY + 8, 54, 84);
    drawBoldEye(cxR, eyeY + 8, 54, 84);
    if (!drawCleanTalkMouth(talk, 72, false)) {
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 38;
      ctx.beginPath();
      ctx.arc(mouthX, mouthY - 58, 98, 0.20 * Math.PI, 0.80 * Math.PI);
      ctx.stroke();
    }
  }

  return c;
}
