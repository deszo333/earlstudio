/**
 * Earl Studio — Fast In-Page Canvas2D Frame Compositor (DP-032)
 *
 * Eliminates the slow Playwright `page.screenshot()` full-DOM compositor stall
 * (~714 ms/frame on Colab L4) by compositing the WebGL canvas + CSS overlays
 * (#halation, #grade, #vignette, #film-grain, #part-badge, #cut-flash,
 * #blackout, #final-card, #caption-wrap) onto a single reused 1080x1920 2D canvas
 * and exporting JPEG directly via `toDataURL('image/jpeg', q)`.
 *
 * Auto-registers `window.__captureFrameJpeg(quality = 0.90)` returning raw base64
 * (without the `data:image/jpeg;base64,` prefix).
 */
(function initEarlFastCapture() {
  const W = 1080;
  const H = 1920;

  let outCanvas = null;
  let ctx = null;
  let halationGrad = null;
  let vignetteGrad = null;

  function ensureCanvas() {
    if (outCanvas) return;
    outCanvas = document.createElement('canvas');
    outCanvas.width = W;
    outCanvas.height = H;
    ctx = outCanvas.getContext('2d', { alpha: false, desynchronized: true });

    // Match CSS #halation: radial-gradient(circle at 50% 34%, rgba(255,214,150,0.42) 0%, rgba(255,190,120,0.12) 32%, rgba(0,0,0,0) 68%)
    const hx = W * 0.5;
    const hy = H * 0.34;
    const hr = Math.max(W, H) * 0.5;
    halationGrad = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr * 0.68);
    halationGrad.addColorStop(0.0, 'rgba(255, 214, 150, 0.42)');
    halationGrad.addColorStop(0.47, 'rgba(255, 190, 120, 0.12)');
    halationGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');

    // Match CSS #vignette: radial-gradient(circle at 50% 44%, rgba(0,0,0,0) 56%, rgba(6,10,20,0.42) 100%)
    const vx = W * 0.5;
    const vy = H * 0.44;
    const vr = Math.max(W, H) * 0.56;
    vignetteGrad = ctx.createRadialGradient(vx, vy, vr * 0.56, vx, vy, vr);
    vignetteGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0)');
    vignetteGrad.addColorStop(1.0, 'rgba(6, 10, 20, 0.42)');
  }

  function parseOpacity(el, fallback) {
    if (!el) return 0;
    const raw = el.style && el.style.opacity !== '' ? el.style.opacity : '';
    if (raw !== '') {
      const v = parseFloat(raw);
      return Number.isFinite(v) ? v : fallback;
    }
    const cs = window.getComputedStyle(el);
    const v = parseFloat(cs.opacity);
    return Number.isFinite(v) ? v : fallback;
  }

  function wrapLines(context, text, maxWidth) {
    const words = String(text || '').trim().split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (context.measureText(test).width <= maxWidth || !cur) {
        cur = test;
      } else {
        lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawRoundRect(c, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }

  function drawBadge(el) {
    const op = parseOpacity(el, 0);
    if (op <= 0.01) return;
    const text = (el.textContent || '').trim().toUpperCase();
    if (!text) return;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, op));
    ctx.font = '900 30px "DejaVu Sans", "Arial Black", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(text).width + text.length * 2;
    const padX = 30;
    const bh = 58;
    const bw = Math.min(W - 80, tw + padX * 2);
    const bx = (W - bw) / 2;
    const by = 118;

    drawRoundRect(ctx, bx, by, bw, bh, bh / 2);
    ctx.fillStyle = 'rgba(12, 15, 24, 0.80)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255, 216, 61, 0.90)';
    ctx.stroke();

    ctx.fillStyle = '#ffd83d';
    ctx.fillText(text, W / 2, by + bh / 2 + 1);
    ctx.restore();
  }

  function drawFinalCard(el) {
    const op = parseOpacity(el, 0);
    if (op <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, op));

    // Radial charcoal background
    const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, H * 0.65);
    bgGrad.addColorStop(0.0, 'rgba(22, 24, 30, 0.86)');
    bgGrad.addColorStop(0.75, 'rgba(11, 13, 18, 0.97)');
    bgGrad.addColorStop(1.0, 'rgba(11, 13, 18, 0.97)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const quoteEl = el.querySelector('.fc-quote');
    const sourceEl = el.querySelector('.fc-source');
    const quoteText = quoteEl ? quoteEl.textContent.trim() : '';
    const sourceText = sourceEl ? sourceEl.textContent.trim() : '';

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '700 64px "Georgia", "DejaVu Serif", serif';
    const qLines = wrapLines(ctx, quoteText, 880);
    const qLH = 64 * 1.32;

    ctx.font = '600 28px "DejaVu Sans", system-ui, sans-serif';
    const sLines = wrapLines(ctx, sourceText, 820);
    const sLH = 28 * 1.48;

    const totalH = qLines.length * qLH + 44 + 3 + 34 + sLines.length * sLH;
    let y = (H - totalH) / 2;

    // Quote
    ctx.font = '700 64px "Georgia", "DejaVu Serif", serif';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#f8f5ee';
    for (const line of qLines) {
      ctx.fillText(line, W / 2, y + qLH / 2);
      y += qLH;
    }
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Gold rule
    y += 44;
    const rg = ctx.createLinearGradient(W / 2 - 70, 0, W / 2 + 70, 0);
    rg.addColorStop(0.0, 'rgba(255, 216, 61, 0)');
    rg.addColorStop(0.5, 'rgba(255, 216, 61, 0.9)');
    rg.addColorStop(1.0, 'rgba(255, 216, 61, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(W / 2 - 70, y, 140, 3);
    y += 3 + 34;

    // Source
    ctx.font = '600 28px "DejaVu Sans", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    for (const line of sLines) {
      ctx.fillText(line, W / 2, y + sLH / 2);
      y += sLH;
    }
    ctx.restore();
  }

  function drawCaptions(wrapEl) {
    if (!wrapEl) return;
    const words = wrapEl.querySelectorAll('.cap-word');
    if (!words || words.length === 0) return;

    const wrapOp = parseOpacity(wrapEl, 1);
    if (wrapOp <= 0.01) return;

    // Check optional pop scale on #caption-wrap transform: translateY(-50%) scale(...)
    let wrapScale = 1.0;
    const tf = wrapEl.style && wrapEl.style.transform ? wrapEl.style.transform : '';
    const m = tf.match(/scale\(([\d.]+)\)/);
    if (m) {
      const sv = parseFloat(m[1]);
      if (Number.isFinite(sv) && sv > 0.1) wrapScale = sv;
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, wrapOp));
    ctx.translate(W / 2, H * 0.73);
    if (Math.abs(wrapScale - 1.0) > 1e-3) {
      ctx.scale(wrapScale, wrapScale);
    }

    ctx.font = '900 78px "Montserrat Black", "Arial Black", "DejaVu Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    const gap = 32;
    const items = [];
    let totalW = 0;
    for (let i = 0; i < words.length; i++) {
      const el = words[i];
      const txt = (el.textContent || '').trim().toUpperCase();
      if (!txt) continue;
      const isActive = el.classList.contains('active');
      const isDanger = el.classList.contains('danger');
      const w = ctx.measureText(txt).width;
      items.push({ txt, w, isActive, isDanger });
      totalW += w;
    }
    if (items.length === 0) {
      ctx.restore();
      return;
    }
    totalW += gap * (items.length - 1);

    // If a line somehow exceeds stage safe width, gently scale it down so nothing clips.
    const maxW = W - 96;
    if (totalW > maxW) {
      const fit = maxW / totalW;
      ctx.scale(fit, fit);
    }

    let x = -totalW / 2;
    for (const it of items) {
      const cx = x + it.w / 2;
      ctx.save();
      ctx.translate(cx, 0);
      if (it.isActive) ctx.scale(1.06, 1.06);

      // Match CSS drop-shadow(0 8px 0 rgba(0, 0, 0, 0.55)) + -webkit-text-stroke: 14px #0b0b0f
      ctx.lineWidth = 14;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.strokeText(it.txt, 0, 8);

      ctx.strokeStyle = '#0b0b0f';
      ctx.strokeText(it.txt, 0, 0);

      ctx.fillStyle = it.isActive ? (it.isDanger ? '#ff4d3d' : '#ffd83d') : '#ffffff';
      ctx.fillText(it.txt, 0, 0);
      ctx.restore();
      x += it.w + gap;
    }

    ctx.restore();
  }

  function drawOverlaySolid(el, color) {
    const op = parseOpacity(el, 0);
    if (op <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, op));
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  window.__captureFrameJpeg = function captureFrameJpeg(quality = 0.90) {
    ensureCanvas();
    const gl = document.getElementById('gl');
    if (gl) {
      ctx.drawImage(gl, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#0c0f18';
      ctx.fillRect(0, 0, W, H);
    }

    // 1. Halation (screen blend)
    const halEl = document.getElementById('halation');
    const halOp = halEl ? parseOpacity(halEl, 0.16) : 0;
    if (halOp > 0.005) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = halOp;
      ctx.fillStyle = halationGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 2. Grade (soft-light blend)
    const gradeEl = document.getElementById('grade');
    if (gradeEl && gradeEl.style.background && gradeEl.style.background !== 'transparent') {
      const gOp = parseOpacity(gradeEl, 0.24);
      if (gOp > 0.005) {
        ctx.save();
        ctx.globalCompositeOperation = 'soft-light';
        ctx.globalAlpha = gOp;
        ctx.fillStyle = gradeEl.style.background;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }

    // 3. Vignette
    const vigEl = document.getElementById('vignette');
    const vigOp = vigEl ? parseOpacity(vigEl, 1) : 0;
    if (vigOp > 0.005) {
      ctx.save();
      ctx.globalAlpha = vigOp;
      ctx.fillStyle = vignetteGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 4. Pre-baked film grain canvas (overlay blend)
    const grainEl = document.getElementById('film-grain');
    if (grainEl && grainEl.width > 0 && grainEl.height > 0) {
      const grOp = parseOpacity(grainEl, 0.032);
      if (grOp > 0.005) {
        ctx.save();
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = grOp;
        ctx.drawImage(grainEl, 0, 0, W, H);
        ctx.restore();
      }
    }

    // 5. Part badge, cut flash, blackout, final card, captions
    drawBadge(document.getElementById('part-badge'));
    drawOverlaySolid(document.getElementById('cut-flash'), '#060912');
    drawOverlaySolid(document.getElementById('blackout'), '#05070d');
    drawFinalCard(document.getElementById('final-card'));
    drawCaptions(document.getElementById('caption-wrap'));

    const url = outCanvas.toDataURL('image/jpeg', quality);
    return url.slice(url.indexOf(',') + 1);
  };
})();
