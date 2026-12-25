/**
 * Earl Studio — v4 Bold Matte Animated 2D Roblox Face Engine (1024x1024).
 * Designed from user's @PetersGang reference set:
 *   - BIG, high-contrast, instantly readable features (~68-72% of curved head width)
 *   - Bold clean black oval/pill eyes, thick expressive brows, clear mouths
 *   - Live per-frame animation: blink, lip-sync talk, eyeX/eyeY, tremble, tears, sweat, anger vein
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
  const shake = anim.tremble ? Math.sin(t * 50) * 8 * anim.tremble : 0;

  if (!transparent) {
    ctx.fillStyle = skin;
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.clearRect(0, 0, size, size);
  }

  ctx.strokeStyle = '#111114';
  ctx.fillStyle = '#111114';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Wide bold spacing so it reads clearly even from far street camera angles!
  const cxL = 335;
  const cxR = 689;
  const eyeY = 425;

  const drawBoldEye = (cx, cy, rx, ry, options = {}) => {
    const px = cx + eyeOffX + shake;
    const py = cy + eyeOffY;
    const h = Math.max(10, ry * (1 - blink));

    if (blink > 0.85 || options.closed) {
      ctx.strokeStyle = '#111114';
      ctx.lineWidth = 42;
      ctx.beginPath();
      ctx.moveTo(px - rx * 1.1, py);
      ctx.quadraticCurveTo(px, py + (options.happy ? -48 : 34), px + rx * 1.1, py);
      ctx.stroke();
      return;
    }

    if (options.hollow) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#111114';
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.ellipse(px, py, rx * 1.18, h * 1.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111114';
      ctx.beginPath();
      ctx.ellipse(px + (options.lookX ?? 0) * 28, py + (options.lookY ?? 0) * 14, rx * 0.48, h * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Iconic bold solid black Roblox pill/oval eye (super clean & readable!)
    ctx.fillStyle = '#111114';
    ctx.beginPath();
    ctx.ellipse(px, py, rx, h, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle crisp catchlight dot so eyes feel alive without clutter
    if (options.glint !== false) {
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath();
      ctx.arc(px - rx * 0.28, py - h * 0.30, rx * 0.24, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawBrow = (side, outerY, innerY, width = 46) => {
    const cx = side < 0 ? cxL : cxR;
    const xOuter = cx + side * 112;
    const xInner = cx - side * 96;
    const by = eyeY - 148;
    ctx.strokeStyle = '#111114';
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(xOuter + shake * 0.5, by + outerY);
    ctx.lineTo(xInner + shake * 0.5, by + innerY);
    ctx.stroke();
  };

  const drawSweat = (x, y, s = 1.0) => {
    const bob = Math.sin(t * 9) * 10;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(s, s);
    ctx.fillStyle = '#5ac8fa';
    ctx.strokeStyle = '#111114';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(0, -82);
    ctx.quadraticCurveTo(64, 18, 0, 68);
    ctx.quadraticCurveTo(-64, 18, 0, -82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  const drawAngerVein = (x, y) => {
    const pulse = 1 + Math.sin(t * 18) * 0.12;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = '#e53935';
    ctx.lineWidth = 28;
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
      ctx.beginPath();
      ctx.arc(0, -72, 46, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  const mouthY = 695;
  const mouthX = 512 + shake * 0.5;

  const drawTalkMouthIfActive = () => {
    if (talk <= 0.1) return false;
    ctx.fillStyle = '#1a0c0e';
    ctx.strokeStyle = '#111114';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY, 84 + talk * 28, 34 + talk * 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff6b81';
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY + 26 + talk * 18, 52, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    return true;
  };

  if (expression === 'angry') {
    drawBrow(-1, -48, 62, 52);
    drawBrow(1, -48, 62, 52);
    drawBoldEye(cxL, eyeY + 12, 58, 92);
    drawBoldEye(cxR, eyeY + 12, 58, 92);
    drawAngerVein(858, 224);
    if (!drawTalkMouthIfActive()) {
      ctx.strokeStyle = '#111114';
      ctx.lineWidth = 44;
      ctx.beginPath();
      ctx.moveTo(mouthX - 118, mouthY + 12);
      ctx.lineTo(mouthX + 118, mouthY + 12);
      ctx.stroke();
    }
  } else if (expression === 'sad') {
    drawBrow(-1, 52, -48, 44);
    drawBrow(1, 52, -48, 44);
    drawBoldEye(cxL, eyeY + 16, 56, 86);
    drawBoldEye(cxR, eyeY + 16, 56, 86);
    if (!drawTalkMouthIfActive()) {
      ctx.strokeStyle = '#111114';
      ctx.lineWidth = 42;
      ctx.beginPath();
      ctx.arc(mouthX, mouthY + 78, 108, 1.18 * Math.PI, 1.82 * Math.PI);
      ctx.stroke();
    }
  } else if (expression === 'crying') {
    drawBrow(-1, 62, -52, 44);
    drawBrow(1, 62, -52, 44);
    drawBoldEye(cxL, eyeY + 18, 66, 80, { closed: true });
    drawBoldEye(cxR, eyeY + 18, 66, 80, { closed: true });
    const dropY = (t * 180) % 150;
    ctx.fillStyle = '#5ac8fa';
    ctx.beginPath();
    ctx.roundRect(cxL - 32, eyeY + 46, 64, 240, 32);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(cxR - 32, eyeY + 46, 64, 240, 32);
    ctx.fill();
    ctx.fillStyle = '#d8f6ff';
    ctx.beginPath();
    ctx.ellipse(cxL, eyeY + 80 + dropY, 18, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cxR, eyeY + 140 + ((dropY + 60) % 150), 18, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a0c0e';
    ctx.strokeStyle = '#111114';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY + 26, 118, 86 + talk * 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'shocked') {
    drawBrow(-1, -56, -56, 40);
    drawBrow(1, -56, -56, 40);
    drawBoldEye(cxL, eyeY + 8, 64, 100, { hollow: true });
    drawBoldEye(cxR, eyeY + 8, 64, 100, { hollow: true });
    ctx.fillStyle = '#1a0c0e';
    ctx.strokeStyle = '#111114';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY + 16, 98, 128, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'guilty') {
    drawBrow(-1, 24, -22, 42);
    drawBrow(1, 18, -18, 42);
    drawBoldEye(cxL, eyeY + 10, 66, 78, { hollow: true, lookX: 0.72, lookY: 0.1 });
    drawBoldEye(cxR, eyeY + 10, 66, 78, { hollow: true, lookX: 0.72, lookY: 0.1 });
    drawSweat(856, 250, 1.0);
    if (!drawTalkMouthIfActive()) {
      ctx.strokeStyle = '#111114';
      ctx.lineWidth = 38;
      ctx.beginPath();
      ctx.moveTo(mouthX - 102, mouthY + 20);
      ctx.quadraticCurveTo(mouthX + 12, mouthY + 38, mouthX + 108, mouthY - 8);
      ctx.stroke();
    }
  } else if (expression === 'scared') {
    drawBrow(-1, 56, -52, 40);
    drawBrow(1, 56, -52, 40);
    drawBoldEye(cxL, eyeY + 12, 66, 92, { hollow: true });
    drawBoldEye(cxR, eyeY + 12, 66, 92, { hollow: true });
    drawSweat(168, 260, 0.92);
    drawSweat(856, 240, 1.02);
    ctx.strokeStyle = '#111114';
    ctx.lineWidth = 40;
    ctx.beginPath();
    ctx.moveTo(mouthX - 128, mouthY + 12);
    ctx.bezierCurveTo(mouthX - 72, mouthY - 46, mouthX - 24, mouthY + 62, mouthX, mouthY + 12);
    ctx.bezierCurveTo(mouthX + 24, mouthY - 46, mouthX + 72, mouthY + 62, mouthX + 128, mouthY + 12);
    ctx.stroke();
  } else if (expression === 'happy') {
    drawBrow(-1, -18, -36, 40);
    drawBrow(1, -18, -36, 40);
    drawBoldEye(cxL, eyeY + 6, 62, 92);
    drawBoldEye(cxR, eyeY + 6, 62, 92);
    ctx.fillStyle = '#1a0c0e';
    ctx.strokeStyle = '#111114';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(mouthX, mouthY - 42, 138, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff6b81';
    ctx.beginPath();
    ctx.arc(mouthX, mouthY + 62, 66, Math.PI, 0);
    ctx.fill();
  } else {
    // neutral
    drawBrow(-1, 6, -10, 38);
    drawBrow(1, 6, -10, 38);
    drawBoldEye(cxL, eyeY + 8, 56, 86);
    drawBoldEye(cxR, eyeY + 8, 56, 86);
    if (!drawTalkMouthIfActive()) {
      ctx.strokeStyle = '#111114';
      ctx.lineWidth = 40;
      ctx.beginPath();
      ctx.arc(mouthX, mouthY - 56, 102, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    }
  }

  return c;
}
