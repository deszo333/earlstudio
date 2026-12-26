/**
 * Earl Studio — v4.3 Clean Cinematic Animated 2D Roblox Face Engine (1024x1024).
 * Locked clean style:
 *   - ZERO tongues anywhere! Only #18181f cavity + #f8fafc teeth/grin.
 *   - Crisp solid pill eyes w/ subtle catchlight, live blinks & pupil tracking.
 *   - Expressive thick brows, trembling pupils, tear shimmer & sweat/anger FX.
 *   - 12 expressions: neutral, happy, sad, crying, guilty, angry, shocked,
 *     scared, determined, exhausted, smug, laugh.
 *
 * Dual-signature compatibility:
 *   1) Legacy / canvas-returning: drawFaceV4(expression, opts) -> HTMLCanvasElement
 *      (pass opts.canvas to reuse a cached 1024x1024 offscreen canvas per actor!)
 *   2) Ctx-first contract: drawFaceV4(ctx, expr, talk, blink, lookX, lookY, opts)
 */
export const EXPRESSIONS = [
  'neutral',
  'happy',
  'hopeful',
  'sad',
  'heartbroken',
  'crying',
  'guilty',
  'angry',
  'shocked',
  'scared',
  'determined',
  'exhausted',
  'smug',
  'laugh',
];

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

function isCanvasContext(v) {
  return Boolean(v && typeof v === 'object' && typeof v.beginPath === 'function' && typeof v.stroke === 'function');
}

// Reusable offscreen buffers for zero-GC smooth expression crossfading
let _blendBufA = null;
let _blendBufB = null;
function _getBlendBuf(which, size) {
  if (typeof document === 'undefined') return null;
  let c = which === 'A' ? _blendBufA : _blendBufB;
  if (!c) {
    c = document.createElement('canvas');
    if (which === 'A') _blendBufA = c; else _blendBufB = c;
  }
  if (c.width !== size) c.width = size;
  if (c.height !== size) c.height = size;
  return c;
}

/**
 * Helper for any episode scene to compute smooth gradual emotion transitions from a shot's actor spec.
 * Supports either normalized shot progress (`faceFade: { to: 'heartbroken', start_u: 0.45, end_u: 0.90 }`)
 * or spoken-word triggers (`faceFade: { to: 'sad', word: 'kapitbahay', dur: 0.85 }`).
 *
 * @returns {{ expr: string, blendTo: string|null, blendAmt: number }}
 */
export function evalFaceBlend(spec, rawU = 0, t = 0, words = []) {
  const baseExpr = spec?.face || 'neutral';
  const fade = spec?.faceFade;
  if (!fade || !fade.to) return { expr: baseExpr, blendTo: null, blendAmt: 0 };

  let amt = 0;
  if (fade.word && Array.isArray(words) && words.length > 0) {
    const target = String(fade.word).toUpperCase().replace(/[^A-Z0-9]/g, '');
    const hit = words.find((w) => (w.clean || '').includes(target));
    if (hit) {
      const startT = (hit.start ?? 0) + (fade.offset ?? 0);
      const fadeDur = Math.max(0.08, fade.dur ?? 0.85);
      amt = clamp((t - startT) / fadeDur, 0, 1);
    }
  } else {
    const u0 = fade.start_u ?? 0.40;
    const u1 = Math.max(u0 + 0.05, fade.end_u ?? 0.92);
    amt = clamp((rawU - u0) / (u1 - u0), 0, 1);
  }

  if (amt <= 0.01) return { expr: baseExpr, blendTo: null, blendAmt: 0 };
  if (amt >= 0.99) return { expr: fade.to, blendTo: null, blendAmt: 0 };
  return { expr: baseExpr, blendTo: fade.to, blendAmt: amt };
}

export function drawFaceV4(arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
  let ctx;
  let canvas;
  let expression;
  let opts;
  let anim;

  if (isCanvasContext(arg0)) {
    // New contract signature: drawFaceV4(ctx, expr, talk, blink, lookX, lookY, opts)
    ctx = arg0;
    canvas = ctx.canvas || null;
    expression = arg1 || 'neutral';
    opts = arg6 || {};
    anim = {
      ...(opts.anim || {}),
      talk: arg2 ?? opts.anim?.talk ?? 0,
      blink: arg3 ?? opts.anim?.blink ?? 0,
      eyeX: arg4 ?? opts.anim?.eyeX ?? 0,
      eyeY: arg5 ?? opts.anim?.eyeY ?? 0,
    };
  } else {
    // Legacy signature: drawFaceV4(expression, opts)
    expression = arg0 || 'neutral';
    opts = arg1 || {};
    anim = opts.anim || {};
    const size = opts.size || 1024;
    if (opts.canvas) {
      canvas = opts.canvas;
      if (canvas.width !== size) canvas.width = size;
      if (canvas.height !== size) canvas.height = size;
    } else {
      canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
    }
    ctx = canvas.getContext('2d');
  }

  const size = canvas ? canvas.width : 1024;
  const skin = opts.skinHex || '#dfb089';
  const transparent = Boolean(opts.transparent);

  // Smooth expression crossfade (e.g., hopeful -> heartbroken over 1.2s!)
  const blendTo = anim.blendTo || opts.blendTo || null;
  const rawBlendAmt = clamp(anim.blendAmt ?? opts.blendAmt ?? 0, 0, 1);
  if (blendTo && blendTo !== expression && rawBlendAmt > 0.015) {
    if (rawBlendAmt >= 0.985) {
      expression = blendTo;
    } else {
      const bufA = _getBlendBuf('A', size);
      const bufB = _getBlendBuf('B', size);
      if (bufA && bufB) {
        const cleanAnim = { ...anim, blendTo: null, blendAmt: 0 };
        drawFaceV4(expression, { ...opts, canvas: bufA, transparent: true, blendTo: null, blendAmt: 0, anim: cleanAnim });
        drawFaceV4(blendTo, { ...opts, canvas: bufB, transparent: true, blendTo: null, blendAmt: 0, anim: cleanAnim });
        const sAmt = rawBlendAmt * rawBlendAmt * (3 - 2 * rawBlendAmt);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (!transparent) {
          ctx.fillStyle = skin;
          ctx.fillRect(0, 0, size, size);
        } else {
          ctx.clearRect(0, 0, size, size);
        }
        ctx.globalAlpha = 1 - sAmt;
        ctx.drawImage(bufA, 0, 0);
        ctx.globalAlpha = sAmt;
        ctx.drawImage(bufB, 0, 0);
        ctx.restore();
        return canvas || ctx;
      }
    }
  }

  const t = anim.t ?? 0;
  const blink = clamp(anim.blink ?? 0, 0, 1);
  const talk = clamp(anim.talk ?? 0, 0, 1);
  const eyeInputX = clamp(anim.eyeX ?? anim.lookX ?? 0, -1, 1);
  const eyeInputY = clamp(anim.eyeY ?? anim.lookY ?? 0, -1, 1);
  const eyeOffX = eyeInputX * 34;
  const eyeOffY = eyeInputY * 20;
  const tremble = anim.tremble ?? 0;
  const shake = tremble ? Math.sin(t * 48) * 6 * tremble : 0;

  ctx.save();
  if (size !== 1024) {
    ctx.setTransform(size / 1024, 0, 0, size / 1024, 0, 0);
  }

  if (!transparent) {
    ctx.fillStyle = skin;
    ctx.fillRect(0, 0, 1024, 1024);
  } else {
    ctx.clearRect(0, 0, 1024, 1024);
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
      const sq = options.squint ?? 0;
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = options.lineW ?? 40;
      ctx.beginPath();
      if (options.happy) {
        ctx.moveTo(px - rx * 1.08, py + 10);
        ctx.quadraticCurveTo(px, py - 48 - sq * 12, px + rx * 1.08, py + 10);
      } else {
        // Subtle squint-pulse curve (used on crying so eyes feel alive!)
        ctx.moveTo(px - rx * 1.08, py - sq * 8);
        ctx.quadraticCurveTo(px, py + 36 + sq * 18, px + rx * 1.08, py - sq * 8);
      }
      ctx.stroke();
      return;
    }

    if (options.hollow) {
      const lX = options.lookX ?? eyeInputX * 0.65;
      const lY = options.lookY ?? eyeInputY * 0.60;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.ellipse(px, py, rx * 1.16, h * 1.10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const pupilX = clamp(lX, -1, 1) * rx * 0.48;
      const pupilY = clamp(lY, -1, 1) * h * 0.42;
      const pJitterX = options.pupilShake ? Math.sin(t * 58) * options.pupilShake * 4 : 0;
      const pJitterY = options.pupilShake ? Math.cos(t * 64) * options.pupilShake * 3 : 0;
      ctx.fillStyle = '#111216';
      const pr = options.smallPupil ? rx * 0.34 : rx * 0.46;
      const ph = options.smallPupil ? h * 0.34 : h * 0.46;
      ctx.beginPath();
      ctx.ellipse(px + pupilX + pJitterX, py + pupilY + pJitterY, pr, ph, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.arc(
        px + pupilX + pJitterX - pr * 0.32,
        py + pupilY + pJitterY - ph * 0.32,
        Math.max(6, pr * 0.28),
        0,
        Math.PI * 2,
      );
      ctx.fill();
      return;
    }

    if (options.halfLid) {
      // Crisp half-lidded eye (safe for transparent canvases — zero hole punching!)
      const lidFrac = clamp(options.halfLid, 0.15, 0.65);
      const topCut = py - h + h * 2 * lidFrac;
      ctx.save();
      ctx.beginPath();
      ctx.rect(px - rx * 1.4, topCut, rx * 2.8, h * 2.4);
      ctx.clip();
      ctx.fillStyle = '#111216';
      ctx.beginPath();
      ctx.ellipse(px, py, rx, h, 0, 0, Math.PI * 2);
      ctx.fill();
      if (options.glint !== false && lidFrac < 0.56) {
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.beginPath();
        ctx.arc(px - rx * 0.22, topCut + Math.max(12, h * 0.24), Math.max(7, rx * 0.20), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Thick straight upper lid bar
      const lidTilt = options.lidTilt ?? 0;
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = options.lidWidth ?? 24;
      ctx.beginPath();
      ctx.moveTo(px - rx * 1.08, topCut + lidTilt);
      ctx.lineTo(px + rx * 1.08, topCut - lidTilt);
      ctx.stroke();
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

  // Clean animated speaking mouth (dark cavity #18181f + crisp white teeth #f8fafc ONLY!)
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
      // Fierce gritted-teeth clench (#f8fafc + #111216 grid)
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
    // Alive sobbing squint-pulse instead of permanently frozen closed arcs!
    const sobPulse = 0.5 + 0.5 * Math.sin(t * 7.8);
    const blinkSquint = Math.max(blink * 0.65, sobPulse * 0.85);
    drawBrow(-1, 60 + sobPulse * 6, -52 - sobPulse * 8, 42);
    drawBrow(1, 60 + sobPulse * 6, -52 - sobPulse * 8, 42);
    drawBoldEye(cxL, eyeY + 18 + sobPulse * 4, 64, 78, { closed: true, squint: blinkSquint });
    drawBoldEye(cxR, eyeY + 18 + sobPulse * 4, 64, 78, { closed: true, squint: blinkSquint });

    // Streaming translucent tears + shimmering animated drip drops
    const dropY1 = (t * 175) % 165;
    const dropY2 = (t * 155 + 78) % 165;
    const shimmer = 0.78 + 0.20 * Math.sin(t * 11.0);
    ctx.fillStyle = `rgba(96, 199, 255, ${shimmer.toFixed(2)})`;
    ctx.beginPath();
    ctx.roundRect(cxL - 28, eyeY + 44, 56, 232, 28);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(cxR - 28, eyeY + 44, 56, 232, 28);
    ctx.fill();

    // Bright inner streak highlight pulsing softly
    ctx.fillStyle = 'rgba(224, 247, 255, 0.72)';
    ctx.beginPath();
    ctx.roundRect(cxL - 10, eyeY + 56, 12, 200, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(cxR - 10, eyeY + 56, 12, 200, 6);
    ctx.fill();

    // Shimmering tear drops running down streams
    ctx.fillStyle = '#e0f7ff';
    ctx.beginPath();
    ctx.ellipse(cxL + 4, eyeY + 78 + dropY1, 16, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cxR - 4, eyeY + 86 + dropY2, 16, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Clean crying arched mouth + dark cavity talk modulation
    ctx.strokeStyle = '#111216';
    ctx.lineWidth = 36;
    ctx.beginPath();
    ctx.arc(mouthX, mouthY + 96, 98, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
    if (talk > 0.12) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY + 26, 68 + talk * 16, 26 + talk * 28, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#18181f';
      ctx.fill();
      ctx.clip();
      if (talk > 0.35) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(mouthX - 70, mouthY + 26 - (26 + talk * 28), 140, 22);
      }
      ctx.restore();
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY + 26, 68 + talk * 16, 26 + talk * 28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (expression === 'shocked') {
    const dartX = eyeInputX !== 0 ? eyeInputX : Math.sin(t * 9.5) * 0.16;
    const dartY = eyeInputY !== 0 ? eyeInputY : Math.cos(t * 6.2) * 0.10;
    const gasp = talk > 0.10 ? talk * 0.35 : Math.abs(Math.sin(t * 5.2)) * 0.10;
    drawBrow(-1, -56 - gasp * 18, -56 - gasp * 18, 38);
    drawBrow(1, -56 - gasp * 18, -56 - gasp * 18, 38);
    drawBoldEye(cxL, eyeY + 8, 62, 98, {
      hollow: true,
      smallPupil: true,
      lookX: dartX,
      lookY: dartY,
      pupilShake: 0.45,
    });
    drawBoldEye(cxR, eyeY + 8, 62, 98, {
      hollow: true,
      smallPupil: true,
      lookX: dartX,
      lookY: dartY,
      pupilShake: 0.45,
    });
    // Gasp/talk modulated O-mouth (#18181f cavity + hint of upper teeth #f8fafc when wide!)
    const mw = 72 + gasp * 34;
    const mh = 96 + gasp * 42;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY + 18, mw, mh, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#18181f';
    ctx.fill();
    ctx.clip();
    if (gasp > 0.16) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(mouthX - mw, mouthY + 18 - mh, mw * 2, 26);
    }
    ctx.restore();
    ctx.strokeStyle = '#111216';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY + 18, mw, mh, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (expression === 'guilty') {
    drawBrow(-1, 24, -22, 42);
    drawBrow(1, 18, -18, 42);
    const gx = eyeInputX !== 0 ? eyeInputX : 0.72;
    const gy = eyeInputY !== 0 ? eyeInputY : 0.08;
    drawBoldEye(cxL, eyeY + 10, 62, 76, { hollow: true, lookX: gx, lookY: gy });
    drawBoldEye(cxR, eyeY + 10, 62, 76, { hollow: true, lookX: gx, lookY: gy });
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
    const dartX = eyeInputX !== 0 ? eyeInputX : Math.sin(t * 14.0) * 0.28;
    const dartY = eyeInputY !== 0 ? eyeInputY : Math.cos(t * 11.0) * 0.14;
    drawBrow(-1, 56, -52, 40);
    drawBrow(1, 56, -52, 40);
    drawBoldEye(cxL, eyeY + 12, 62, 90, {
      hollow: true,
      smallPupil: true,
      lookX: dartX,
      lookY: dartY,
      pupilShake: 0.85,
    });
    drawBoldEye(cxR, eyeY + 12, 62, 90, {
      hollow: true,
      smallPupil: true,
      lookX: dartX,
      lookY: dartY,
      pupilShake: 0.85,
    });
    drawSweat(168, 260, 0.90);
    drawSweat(852, 240, 0.96);
    if (!drawCleanTalkMouth(talk * 0.9, 86, true)) {
      const wJitter = Math.sin(t * 32) * 5;
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 38;
      ctx.beginPath();
      ctx.moveTo(mouthX - 118, mouthY + 14);
      ctx.bezierCurveTo(
        mouthX - 64, mouthY - 40 + wJitter,
        mouthX - 20, mouthY + 58 - wJitter,
        mouthX, mouthY + 14,
      );
      ctx.bezierCurveTo(
        mouthX + 20, mouthY - 40 + wJitter,
        mouthX + 64, mouthY + 58 - wJitter,
        mouthX + 118, mouthY + 14,
      );
      ctx.stroke();
    }
  } else if (expression === 'determined') {
    // Focused grit: angled low-inner brows, sharp steady eyes, firm line or clean speaking mouth
    drawBrow(-1, -18, 42, 48);
    drawBrow(1, -18, 42, 48);
    drawBoldEye(cxL, eyeY + 12, 56, 76, { halfLid: 0.24, lidTilt: 6, lidWidth: 20 });
    drawBoldEye(cxR, eyeY + 12, 56, 76, { halfLid: 0.24, lidTilt: -6, lidWidth: 20 });
    if (!drawCleanTalkMouth(talk, 88, false)) {
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 36;
      ctx.beginPath();
      ctx.moveTo(mouthX - 96, mouthY + 12);
      ctx.quadraticCurveTo(mouthX, mouthY + 2, mouthX + 102, mouthY + 6);
      ctx.stroke();
    }
  } else if (expression === 'exhausted') {
    // Heavy tired half-lidded eyes, subtle under-eye lines, slanted weary brows, sigh mouth
    drawBrow(-1, 34, -18, 38);
    drawBrow(1, 34, -18, 38);
    drawBoldEye(cxL, eyeY + 18, 56, 78, { halfLid: 0.48, lidTilt: -4, lidWidth: 24 });
    drawBoldEye(cxR, eyeY + 18, 56, 78, { halfLid: 0.48, lidTilt: 4, lidWidth: 24 });
    // Faint under-eye fatigue bags
    ctx.strokeStyle = 'rgba(17, 18, 22, 0.34)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cxL + eyeOffX, eyeY + 64 + eyeOffY, 44, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cxR + eyeOffX, eyeY + 64 + eyeOffY, 44, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();
    if (!drawCleanTalkMouth(talk, 68, true)) {
      // Small oval sigh mouth (weary breathing pulse)
      const sigh = Math.sin(t * 2.6) * 6;
      ctx.fillStyle = '#18181f';
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY + 22, 46 + sigh, 24 + sigh * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (expression === 'smug') {
    // Asymmetric confident brows + sly smirk + side-glance half-lidded eyes
    drawBrow(-1, 8, -14, 40);
    drawBrow(1, -44, -22, 42);
    drawBoldEye(cxL, eyeY + 12, 56, 76, { halfLid: 0.32, lidTilt: 4, lidWidth: 20 });
    drawBoldEye(cxR, eyeY + 12, 56, 76, { halfLid: 0.26, lidTilt: -4, lidWidth: 20 });
    if (!drawCleanTalkMouth(talk, 78, false)) {
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 36;
      ctx.beginPath();
      ctx.moveTo(mouthX - 92, mouthY + 24);
      ctx.quadraticCurveTo(mouthX + 18, mouthY + 22, mouthX + 114, mouthY - 26);
      ctx.stroke();
    }
  } else if (expression === 'laugh') {
    // Joyful arched eyes, high raised brows, big clean white-teeth laugh (NO tongue!)
    const bounce = Math.sin(t * 14.0) * 8;
    drawBrow(-1, -42, -56, 38);
    drawBrow(1, -42, -56, 38);
    drawBoldEye(cxL, eyeY + 6 + bounce * 0.3, 62, 84, { closed: true, happy: true, squint: 0.4, lineW: 42 });
    drawBoldEye(cxR, eyeY + 6 + bounce * 0.3, 62, 84, { closed: true, happy: true, squint: 0.4, lineW: 42 });

    const rMouth = 132 + talk * 18 + Math.abs(bounce) * 1.1;
    ctx.save();
    ctx.beginPath();
    ctx.arc(mouthX, mouthY - 56, rMouth, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.closePath();
    ctx.fillStyle = '#18181f';
    ctx.fill();
    ctx.clip();
    // Crisp bright upper teeth bar
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(mouthX - rMouth, mouthY - 56, rMouth * 2, 42);
    ctx.restore();
    ctx.strokeStyle = '#111216';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.arc(mouthX, mouthY - 56, rMouth, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.closePath();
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
  } else if (expression === 'hopeful') {
    // Warm, tender, expectant soft smile (raised brows, gentle warm blush, clean closed smile — never goofy!)
    drawBrow(-1, -16, -34, 34);
    drawBrow(1, -16, -34, 34);
    drawBoldEye(cxL, eyeY + 4, 56, 86);
    drawBoldEye(cxR, eyeY + 4, 56, 86);
    // Subtle warm cheek glow
    ctx.save();
    ctx.fillStyle = 'rgba(239, 128, 128, 0.20)';
    ctx.beginPath(); ctx.ellipse(cxL - 44, eyeY + 124, 58, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cxR + 44, eyeY + 124, 58, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (!drawCleanTalkMouth(talk, 68, false)) {
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 34;
      ctx.beginPath();
      ctx.arc(mouthX, mouthY - 72, 102, 0.19 * Math.PI, 0.81 * Math.PI);
      ctx.stroke();
    }
  } else if (expression === 'heartbroken') {
    // Devastating quiet heartbreak: drooping inner-up brows, glistening glassy lower lids + single tear shimmer, quivering small downturned mouth
    const quiver = Math.sin(t * 22) * 3.5;
    drawBrow(-1, 24, -42, 36);
    drawBrow(1, 24, -42, 36);
    drawBoldEye(cxL, eyeY + 14, 54, 78, { halfLid: 0.24, lidTilt: -12, lidWidth: 20 });
    drawBoldEye(cxR, eyeY + 14, 54, 78, { halfLid: 0.24, lidTilt: 12, lidWidth: 20 });
    // Subtle glistening lower-lid waterline (no loud cartoon waterfalls!)
    ctx.save();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.82)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cxL + eyeOffX, eyeY + 14 + eyeOffY, 54, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cxR + eyeOffX, eyeY + 14 + eyeOffY, 54, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
    // Single delicate bead glistening at inner corner
    const shimmer = 0.72 + Math.sin(t * 5.5) * 0.22;
    ctx.fillStyle = `rgba(186, 230, 253, ${shimmer.toFixed(2)})`;
    ctx.beginPath(); ctx.arc(cxL + eyeOffX + 34, eyeY + 76 + eyeOffY, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cxR + eyeOffX - 34, eyeY + 76 + eyeOffY, 13, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (!drawCleanTalkMouth(talk, 64, false)) {
      ctx.strokeStyle = '#111216';
      ctx.lineWidth = 34;
      ctx.beginPath();
      ctx.arc(mouthX, mouthY + 96 + quiver, 88, 1.22 * Math.PI, 1.78 * Math.PI);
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

  ctx.restore();
  return canvas || ctx;
}
