/**
 * Earl Studio — High-resolution (1024x1024) universal 2D decal face painter.
 * Shared across ALL styles (beveled_r6, chunky_toy) and ALL archetypes (human, baby).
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
  const softVinyl = Boolean(opts.softVinyl);
  const transparent = Boolean(opts.transparent);

  // Clean skin background (for 2D grid sheet) or transparent (for seamless 3D rounded heads)
  if (!transparent) {
    ctx.fillStyle = skin;
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.clearRect(0, 0, size, size);
  }

  // Subtle rosy cheeks (stronger on baby & chunky toy style)
  if (isBaby || softVinyl) {
    const cheekAlpha = isBaby ? 0.34 : 0.16;
    const drawCheek = (cx, cy) => {
      const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 108);
      grad.addColorStop(0, `rgba(255, 105, 120, ${cheekAlpha})`);
      grad.addColorStop(1, 'rgba(255, 105, 120, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 108, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCheek(240, 560);
    drawCheek(784, 560);
  }

  ctx.strokeStyle = '#181416';
  ctx.fillStyle = '#181416';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const eyeY = isBaby ? 485 : 445;
  const eyeX = isBaby ? 320 : 340;

  const drawShinyEye = (cx, cy, rx, ry, pupilOffX = 0, pupilOffY = 0) => {
    ctx.fillStyle = '#191418';
    ctx.beginPath();
    ctx.ellipse(cx + pupilOffX, cy + pupilOffY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    // Dual catchlights for alive, polished look
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + pupilOffX - rx * 0.28, cy + pupilOffY - ry * 0.32, rx * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + pupilOffX + rx * 0.26, cy + pupilOffY + ry * 0.28, rx * 0.14, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawWhiteEye = (cx, cy, rx, ry, lineW = 16) => {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#181416';
    ctx.lineWidth = lineW;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  const drawBrows = (lOuterY, lInnerY, rInnerY, rOuterY, width = 26) => {
    ctx.strokeStyle = opts.browHex || '#241a18';
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(eyeX - 78, eyeY - 120 + lOuterY);
    ctx.quadraticCurveTo(eyeX, eyeY - 146 + (lOuterY + lInnerY) / 2, eyeX + 68, eyeY - 120 + lInnerY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(size - eyeX - 68, eyeY - 120 + rInnerY);
    ctx.quadraticCurveTo(size - eyeX, eyeY - 146 + (rOuterY + rInnerY) / 2, size - eyeX + 78, eyeY - 120 + rOuterY);
    ctx.stroke();
    ctx.strokeStyle = '#181416';
  };

  if (expression === 'happy') {
    drawBrows(-10, -24, -24, -10, 24);
    drawShinyEye(eyeX, eyeY, isBaby ? 54 : 46, isBaby ? 68 : 62);
    drawShinyEye(size - eyeX, eyeY, isBaby ? 54 : 46, isBaby ? 68 : 62);
    ctx.fillStyle = '#3a181c';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(512, 625, 118, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff7b8d';
    ctx.beginPath();
    ctx.arc(512, 705, 58, Math.PI, 0);
    ctx.fill();
  } else if (expression === 'sad') {
    drawBrows(34, -28, -28, 34, 24);
    drawShinyEye(eyeX, eyeY + 12, 46, 56, 0, 10);
    drawShinyEye(size - eyeX, eyeY + 12, 46, 56, 0, 10);
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(418, 692);
    ctx.quadraticCurveTo(512, 616, 606, 692);
    ctx.stroke();
  } else if (expression === 'crying') {
    drawBrows(42, -38, -38, 42, 24);
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(eyeX - 64, eyeY + 24);
    ctx.quadraticCurveTo(eyeX, eyeY - 14, eyeX + 64, eyeY + 24);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size - eyeX - 64, eyeY + 24);
    ctx.quadraticCurveTo(size - eyeX, eyeY - 14, size - eyeX + 64, eyeY + 24);
    ctx.stroke();
    ctx.fillStyle = 'rgba(104, 206, 255, 0.9)';
    ctx.beginPath();
    ctx.roundRect(eyeX - 24, eyeY + 34, 48, 220, 24);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(size - eyeX - 24, eyeY + 34, 48, 220, 24);
    ctx.fill();
    ctx.fillStyle = '#3a161b';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.ellipse(512, 695, 92, 66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'guilty') {
    drawBrows(18, -20, -20, 18, 24);
    drawWhiteEye(eyeX, eyeY + 6, 64, 52, 16);
    drawWhiteEye(size - eyeX, eyeY + 6, 64, 52, 16);
    drawShinyEye(eyeX, eyeY + 6, 30, 36, 24, 6);
    drawShinyEye(size - eyeX, eyeY + 6, 30, 36, 24, 6);
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(426, 666);
    ctx.quadraticCurveTo(518, 690, 592, 646);
    ctx.stroke();
    ctx.fillStyle = '#65d0ff';
    ctx.beginPath();
    ctx.moveTo(816, 236);
    ctx.quadraticCurveTo(886, 342, 816, 384);
    ctx.quadraticCurveTo(746, 342, 816, 236);
    ctx.fill();
  } else if (expression === 'angry') {
    drawBrows(-34, 48, 48, -34, 30);
    drawShinyEye(eyeX, eyeY + 12, 42, 44, 0, 4);
    drawShinyEye(size - eyeX, eyeY + 12, 42, 44, 0, 4);
    ctx.fillStyle = '#2d1215';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.roundRect(386, 636, 252, 96, 24);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(408, 648, 208, 30);
  } else if (expression === 'shocked') {
    drawBrows(-48, -48, -48, -48, 24);
    drawWhiteEye(eyeX, eyeY, 78, 92, 18);
    drawWhiteEye(size - eyeX, eyeY, 78, 92, 18);
    ctx.fillStyle = '#141114';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY + 6, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(size - eyeX, eyeY + 6, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d1215';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.ellipse(512, 706, 86, 108, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'scared') {
    drawBrows(30, -32, -32, 30, 24);
    drawWhiteEye(eyeX, eyeY, 72, 82, 16);
    drawWhiteEye(size - eyeX, eyeY, 72, 82, 16);
    ctx.fillStyle = '#141114';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY + 4, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(size - eyeX, eyeY + 4, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(392, 686);
    ctx.bezierCurveTo(432, 646, 472, 726, 512, 686);
    ctx.bezierCurveTo(552, 646, 592, 726, 632, 686);
    ctx.stroke();
  } else {
    drawBrows(4, -6, -6, 4, isBaby ? 18 : 24);
    drawShinyEye(eyeX, eyeY, isBaby ? 52 : 44, isBaby ? 66 : 60);
    drawShinyEye(size - eyeX, eyeY, isBaby ? 52 : 44, isBaby ? 66 : 60);
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(434, 650);
    ctx.quadraticCurveTo(512, 696, 590, 650);
    ctx.stroke();
  }

  return c;
}
