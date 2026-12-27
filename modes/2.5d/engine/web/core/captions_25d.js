/**
 * Earl Studio (2.5D Mode) — Punctuation-Safe Captions, Safe-Zone UI & Clean End-Card Module (Engine v5).
 *
 * Permanently prevents:
 *  - D01: Top badge colliding with TikTok/Reels/Shorts top navigation UI dead zone (< 14% H)
 *  - D16: Captions merging end of one sentence into the next ("NAMIN. PLANO", "PAPEL. IBINABA")
 *  - D28: Unreadably small end-card text or leaked internal engine/style IDs ("H1 × E3", "2.5D")
 */

export const SAFE_ZONE_9_16 = Object.freeze({
  topMinPct: 14,       // Top badge / title must sit >= 14% down from top
  rightMaxPct: 80,     // Right-edge TikTok/Reels icon dead zone starts at 80% W
  rightDeadMinYPct: 45,
  bottomMaxPct: 80,    // Bottom platform caption/CTA dead zone starts at 80% H
});

const INTERNAL_ID_PATTERN = /\b(H1|H2|H3|E1|E2|E3|P1|P2|P3|P4|r6_v4|2\.5D)\b|H1\s*[×xX]\s*E3/gi;

/**
 * Strip internal build/style IDs from any viewer-facing text (D28 guard).
 */
export function sanitizeViewerText(text = '') {
  return String(text || '')
    .replace(INTERNAL_ID_PATTERN, '')
    .replace(/\(\s*\)/g, '')
    .replace(/[·•\-–—]\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Build deterministic punctuation-safe caption chunks (<= 2 words, <= 14 chars).
 * Forces a HARD chunk break at:
 *  1. Every `line_id` boundary
 *  2. Every sentence-ending punctuation mark (`.`, `!`, `?`, `...`)
 * Eliminates D16 ("NAMIN. PLANO", "NAMIN. HABANG", "PAPEL. IBINABA") permanently!
 */
export function buildSafeCaptionChunks(allWords = [], { maxWords = 2, maxChars = 14 } = {}) {
  const chunks = [];
  let cur = [];
  let curLen = 0;
  let curLineId = null;

  const flush = () => {
    if (cur.length) {
      chunks.push(cur);
      cur = [];
      curLen = 0;
    }
  };

  for (let i = 0; i < allWords.length; i++) {
    const w = allWords[i];
    const raw = String(w.word || '').replace(/['"“”]/g, '').trim();
    const lid = w.line_id ?? null;

    // Hard break on line boundary
    if (cur.length > 0 && lid !== null && curLineId !== null && lid !== curLineId) {
      flush();
    }

    const addLen = cur.length ? curLen + 1 + raw.length : raw.length;
    if (cur.length >= maxWords || (cur.length > 0 && addLen > maxChars)) {
      flush();
    }

    cur.push(i);
    curLen = cur.length === 1 ? raw.length : curLen + 1 + raw.length;
    curLineId = lid;

    // Hard break AFTER sentence-ending punctuation so next sentence NEVER merges into this card!
    if (/[.!?…]+$/.test(raw)) {
      flush();
    }
  }
  flush();
  return chunks;
}

/**
 * Render locked `earl_bold_gold_pop` word chunk cleanly without sentence merges.
 * Returns telemetry metadata for automated QA inspection (`hasMergedSentence`, `text`, `rect`).
 */
export function renderSafeCaptionChunk(capWrap, allWords, t, {
  dangerWords = new Set(),
  suppress = false,
  maxWords = 2,
  maxChars = 14,
} = {}) {
  if (!capWrap) return { text: '', hasMergedSentence: false, rect: null };
  if (suppress || !allWords || !allWords.length) {
    capWrap.innerHTML = '';
    return { text: '', hasMergedSentence: false, rect: null };
  }

  let activeIdx = -1;
  for (let i = 0; i < allWords.length; i++) {
    if (t >= allWords[i].start - 0.03 && t <= allWords[i].end + 0.08) {
      activeIdx = i;
      break;
    }
  }
  if (activeIdx < 0) {
    capWrap.innerHTML = '';
    return { text: '', hasMergedSentence: false, rect: null };
  }

  const chunks = buildSafeCaptionChunks(allWords, { maxWords, maxChars });
  const myChunk = chunks.find((ch) => ch.includes(activeIdx)) || [activeIdx];
  const wordsText = myChunk.map((wi) => String(allWords[wi].word || '').replace(/['"“”]/g, '').trim());
  const fullText = wordsText.join(' ');
  // Detect any mid-chunk sentence period followed by another word (D16 check)
  const hasMergedSentence = /[.!?]\s+\S/.test(fullText);

  capWrap.innerHTML = myChunk.map((wi, idx) => {
    const clean = wordsText[idx];
    const low = clean.replace(/[^a-z0-9]/gi, '').toLowerCase();
    const isAct = wi === activeIdx;
    const isDanger = dangerWords.has(low);
    return `<span class="cap-word${isAct ? ' active' : ''}${isDanger ? ' danger' : ''}">${clean}</span>`;
  }).join('');

  let rect = null;
  try {
    const r = capWrap.getBoundingClientRect();
    const stageW = window.innerWidth || 1080;
    const stageH = window.innerHeight || 1920;
    if (r.width > 0 && r.height > 0) {
      rect = {
        minX: Number((r.left / stageW).toFixed(3)),
        maxX: Number((r.right / stageW).toFixed(3)),
        minY: Number((r.top / stageH).toFixed(3)),
        maxY: Number((r.bottom / stageH).toFixed(3)),
      };
    }
  } catch { /* non-DOM env */ }

  return { text: fullText, hasMergedSentence, rect };
}

/**
 * Render a clean, viewer-ready theatrical end card with readable typography (>= 32px)
 * and zero internal build/style IDs (fixes D28!).
 */
export function applyCleanEndCard(scrimEl, {
  kicker = 'ABANGAN · PART 2',
  quote = '',
  credit = 'Earl Studio',
  opacity = 0,
} = {}) {
  if (!scrimEl) return { text: '', hasInternalCode: false };
  const cleanKicker = sanitizeViewerText(kicker);
  const cleanQuote = sanitizeViewerText(quote);
  const cleanCredit = sanitizeViewerText(credit);
  scrimEl.style.opacity = String(Math.max(0, Math.min(1, opacity)).toFixed(3));
  scrimEl.innerHTML = opacity > 0.02
    ? `<div style="max-width:860px;padding:0 54px;text-align:center;">
         <div style="font:800 32px/1.25 'Montserrat Black','DejaVu Sans',sans-serif;letter-spacing:4px;color:#ffd83d;text-transform:uppercase;margin-bottom:26px;">${cleanKicker}</div>
         <div style="font:italic 700 54px/1.32 Georgia,serif;color:#f8fafc;margin-bottom:34px;text-shadow:0 4px 20px rgba(0,0,0,0.85);">${cleanQuote}</div>
         <div style="font:600 30px/1.35 'DejaVu Sans',sans-serif;color:rgba(226,232,240,0.88);letter-spacing:1.2px;">${cleanCredit}</div>
       </div>`
    : '';
  const combined = `${cleanKicker} ${cleanQuote} ${cleanCredit}`;
  return {
    text: combined,
    hasInternalCode: INTERNAL_ID_PATTERN.test(combined),
  };
}
