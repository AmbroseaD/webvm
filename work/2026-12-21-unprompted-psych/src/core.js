'use strict';
// The Liking Gap — flat-vector Unprompted style, canvas 2D. Own story, own art.
// Contract: window.renderFrame(t), window.READY. Everything depends only on t.
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const W = document.body.offsetWidth, H = document.body.offsetHeight;
cv.width = W; cv.height = H;
const V = H > W;
const C = { bg:'#0A0A0A', card:'#141416', card2:'#1D1D1F', line:'#2A2A2A', off:'#F6F5F3', org:'#FF5414', orgS:'#EF4418',
  grey:'#A4A4A4', dim:'#77777A', blush:'#E39A8B', ink:'#050505', greyShirt:'#8E8E90' };
const VIS = V ? { x:70, y:500, w:940, h:880 } : { x:880, y:70, w:940, h:820 };
const CAP_BASE = V ? 1520 : 1008;

// ---------- math ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const back = k => { k = clamp(k); const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- captions (spoken text with [[stress]] words; times estimated per word until TTS timings land) ----------
const CAPS_DEF = [
  { a:0.0,  b:5.4,  s:"Two [[strangers]] talked for five minutes. | Both walked away thinking the same [[wrong]] thing." },
  { a:5.4,  b:12.7, s:"Researchers asked two [[questions]]. | How much did you [[like]] them? | And how much do you think they liked [[you]]?" },
  { a:12.7, b:20.3, s:"On a one-to-seven scale, | people rated the other person [[five point eight]]. | They guessed they were rated [[five point two]]." },
  { a:20.3, b:25.7, s:"Both thought: I liked them more than they [[liked]] me. | Both cannot be [[true]]." },
  { a:25.7, b:34.5, s:"Two [[coders]] watched the videos. | They could see how much the strangers [[liked]] each other. | The signals were [[there]]. | The strangers [[missed]] them." },
  { a:34.5, b:39.8, s:"They were too busy watching [[themselves]]. | Their own [[thoughts]] were harsher than the truth." },
  { a:39.8, b:47.1, s:"It lasts, too. | Roommates still underestimated how much they were liked in [[February]]. | By [[May]], the gap was [[gone]]." },
  { a:47.1, b:53.2, s:"In 2025, a researcher combined [[twelve]] studies. | One thousand eight hundred and thirty-five people. | Same [[gap]]." },
  { a:53.2, b:58.8, s:"So when you leave a conversation sure it went [[badly]], | remember: they liked you [[more]] than you know." },
];
const WORDS = [], CHUNKS = [];
(function buildCaptions() {
  CAPS_DEF.forEach((sd, si) => {
    const raw = sd.s.split('|').map(x => x.trim()), chunks = [];
    raw.forEach(c => {
      const out = [];
      c.split(/(\[\[.*?\]\])/g).forEach(seg => {
        if (!seg.trim()) return;
        const st = seg.startsWith('[['), body = st ? seg.slice(2, -2) : seg;
        body.trim().split(/\s+/).forEach(w => out.push({ w, stress: st }));
      });
      // glue lone punctuation onto the word before it ("you" + "?" -> "you?")
      for (let i = 0; i < out.length; i++) {
        if (/^[^A-Za-z0-9]+$/.test(out[i].w) && i > 0) { out[i - 1].w += out[i].w; out.splice(i, 1); i--; }
      }
      chunks.push(out);
    });
    const all = chunks.flat();
    const wt = all.map(w => w.w.replace(/[^A-Za-z0-9]/g, '').length + 1.5);
    const tot = wt.reduce((a, b) => a + b, 0), span = sd.b - sd.a - 0.18;
    let tt = sd.a + 0.06, k = 0; const cstart = [];
    chunks.forEach((cw, ci) => {
      cw.forEach(w => {
        if (w.w === '') return;
        // (punctuation already merged above)
        const d = wt[k] / tot * span;
        WORDS.push({ scene: si, clean: w.w.toLowerCase().replace(/[^a-z0-9]/g, ''), start: tt, end: tt + d, stress: w.stress });
        tt += d; k++;
      });
    });
    // chunk windows
    let idx = 0; const starts = [];
    chunks.forEach(cw => { starts.push(WORDS[Math.min(idx, WORDS.length - 1)].start - 0.04); idx += cw.filter(w => w.w !== '').length; });
    chunks.forEach((cw, ci) => CHUNKS.push({ start: ci === 0 ? sd.a : starts[ci], end: ci === chunks.length - 1 ? sd.b - 0.02 : starts[ci + 1], words: cw }));
  });
})();
// real voice timings (audio/timeline.json from tts_master.py): caption chunks and scene beats follow the voice
function applyTimeline(tl) {
  if (!tl || !tl.lines) return;
  const alnum = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  WORDS.length = 0; CHUNKS.length = 0;
  CAPS_DEF.forEach((sd, si) => {
    const ln = tl.lines[si]; if (!ln || !ln.words || !ln.words.length) return;
    const chunks = sd.s.split('|').map(c => {
      const out = [];
      c.trim().split(/(\[\[.*?\]\])/g).forEach(seg => {
        if (!seg.trim()) return;
        const st = seg.startsWith('[['), body = st ? seg.slice(2, -2) : seg;
        body.trim().split(/\s+/).forEach(w => out.push({ w, stress: st }));
      });
      for (let i = 0; i < out.length; i++) if (/^[^A-Za-z0-9]+$/.test(out[i].w) && i > 0) { out[i - 1].w += out[i].w; out.splice(i, 1); i--; }
      return out;
    });
    let c = 0; const tr = ln.words.map(w => { const a = alnum(w.w); const r = { c0: c, c1: c + a.length, start: w.start, end: w.end }; c += a.length; return r; });
    const flat = chunks.flat(); let p = 0;
    const starts = flat.map(t => { const a = alnum(t.w); const c0 = p; p += a.length; const hit = tr.find(r => r.c1 > c0) || tr[tr.length - 1]; return hit.start; });
    flat.forEach((t, i) => WORDS.push({ scene: si, clean: alnum(t.w), start: starts[i], end: i + 1 < flat.length ? starts[i + 1] : ln.end, stress: t.stress }));
    let idx = 0;
    chunks.forEach((cw, ci) => {
      const n = cw.length;
      const st = ci === 0 ? Math.max(0, Math.min(ln.start - 0.06, starts[0])) : starts[idx] - 0.04;
      const en = ci === chunks.length - 1 ? ln.end + 0.25 : starts[idx + n] - 0.04;
      CHUNKS.push({ start: st, end: en, words: cw });
      idx += n;
    });
  });
  CHUNKS.sort((a, b) => a.start - b.start);
}
function when(si, word, n = 0) {
  const l = WORDS.filter(x => x.scene === si && x.clean === word);
  return (l[Math.min(n, l.length - 1)] || { start: 0 }).start;
}
function drawCaption(t) {
  let ch = null; for (const c of CHUNKS) if (t >= c.start && t < c.end) { ch = c; break; }
  if (!ch) return;
  const size = 54, lh = size * 1.24, maxW = V ? 880 : 1560;
  setFont(800, size, 'InterTight', -0.015 * size);
  const space = ctx.measureText(' ').width;
  const ws = ch.words.map(w => ({ ...w, wid: ctx.measureText(w.w).width }));
  const lines = []; let cur = [], curW = 0;
  ws.forEach(w => {
    const add = cur.length ? space + w.wid : w.wid;
    if (curW + add > maxW && cur.length) { lines.push({ ws: cur, w: curW }); cur = []; curW = 0; }
    curW += cur.length ? space + w.wid : w.wid; cur.push(w);
  });
  if (cur.length) lines.push({ ws: cur, w: curW });
  const n = lines.length, baseY = CAP_BASE, topY = baseY - (n - 1) * lh - size;
  if (V) {
    const maxLW = Math.max(...lines.map(l => l.w));
    fillRR(W / 2 - maxLW / 2 - 34, topY - 16, maxLW + 68, n * lh + 30, 24, 'rgba(10,10,10,.88)');
  }
  lines.forEach((ln, li) => {
    let x = W / 2 - ln.w / 2; const y = baseY - (n - 1 - li) * lh;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ln.ws.forEach(w => { ctx.fillStyle = w.stress ? C.org : C.off; ctx.fillText(w.w, x, y); x += w.wid + space; });
  });
  ctx.letterSpacing = '0px';
}

// ---------- draw helpers ----------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function fillRR(x, y, w, h, r, fill, stroke, lw = 2) {
  if (fill) { ctx.fillStyle = fill; rr(x, y, w, h, r); ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; rr(x, y, w, h, r); ctx.stroke(); }
}
function card(x, y, w, h, r = 28, fill = C.card, stroke = C.line, lw = 2.5, shadow = true) {
  if (shadow) fillRR(x, y + 14, w, h, r, 'rgba(0,0,0,.34)');   // flat drop shadow (cheap on CPU)
  fillRR(x, y, w, h, r, fill, stroke, lw);
}
function setFont(weight, size, fam = 'InterTight', ls = 0) { ctx.font = `${weight} ${size}px ${fam}`; ctx.letterSpacing = `${ls}px`; }
function measure(s, weight, size, fam = 'InterTight', ls = 0) { setFont(weight, size, fam, ls); return ctx.measureText(s).width; }
function txt(s, x, y, weight, size, color, align = 'left', fam = 'InterTight', ls = 0) {
  setFont(weight, size, fam, ls); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y); ctx.textAlign = 'left'; ctx.letterSpacing = '0px';
}
// headline: lines = [[ [text, highlight?, color?], ... ], ...]
function drawHead(lines, top, opt = {}) {
  const x = opt.x ?? (V ? 90 : 110), maxW = opt.maxW ?? (V ? 900 : 740);
  let base = opt.base ?? (V ? 106 : 122);
  if (V && lines.length > 2) base = Math.min(base, 94);
  const padF = 0.16, lhF = 1.05;
  const meas = S => {
    setFont(900, S, 'InterTight', -0.025 * S); let m = 0;
    for (const ln of lines) { let w = 0; for (const s of ln) { let sw = ctx.measureText(s[0]).width; if (s[1]) sw += 2 * padF * S; w += sw; } m = Math.max(m, w); }
    return m;
  };
  let S = base; const m0 = meas(base); if (m0 > maxW && m0 > 0) S = base * maxW / m0;
  const LH = S * lhF, reserve = opt.reserve ?? lines.length, Ht = reserve * LH;
  let yy = top; if (top === 'center') yy = 460 - Ht / 2;
  lines.forEach((ln, i) => {
    if (!ln || !ln.length) return;
    const y0 = yy + i * LH, baseY = y0 + S * 0.80;
    setFont(900, S, 'InterTight', -0.025 * S);
    let lw = 0; for (const s of ln) lw += ctx.measureText(s[0]).width + (s[1] ? 2 * padF * S : 0);
    let cur = opt.align === 'center' ? (opt.cx ?? W / 2) - lw / 2 : (opt.cx ?? x);
    for (const s of ln) {
      const sw = ctx.measureText(s[0]).width;
      if (s[1]) { fillRR(cur, y0 - S * 0.02, sw + 2 * padF * S, S * 1.06, S * 0.13, C.org); cur += padF * S; }
      ctx.fillStyle = s[2] || (s[1] ? C.ink : C.off); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(s[0], cur, baseY);
      cur += sw + (s[1] ? padF * S : 0);
    }
  });
  ctx.letterSpacing = '0px';
  return { S, h: Ht, top: yy };
}
// simple round-face character. (x,y) = head centre, r = head radius
function person(x, y, r, o = {}) {
  const { shirt = C.greyShirt, hair = 'short', look = 0, blink = 0, tilt = 0, alpha = 1, mouth = 'smile', legs = false, step = 0, walking = false, worry = 0 } = o;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(tilt);
  const ink = C.ink, lw = Math.max(3.5, r * 0.085);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (legs) {
    const sw = walking ? Math.sin(step) * 0.36 : 0;
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.translate(sd * r * 0.46, r * 2.95); ctx.rotate(sd > 0 ? sw : -sw);
      fillRR(-r * 0.24, 0, r * 0.48, r * 1.15, r * 0.22, '#2B2B2F', ink, lw);
      ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(sd * 0.22 * r, r * 1.12, r * 0.34, r * 0.16, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
  }
  if (hair === 'bun') { ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(r * 0.7, -r * 0.78, r * 0.36, 0, 7); ctx.fill(); }
  // body
  fillRR(-r * 1.06, r * 0.92, r * 2.12, r * 2.25, r * 0.7, shirt, ink, lw);
  // head
  ctx.fillStyle = C.off; ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  // hair cap
  ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(0, 0, r * 0.985, Math.PI * 1.08, Math.PI * 1.92);
  ctx.quadraticCurveTo(r * 0.1, -r * 0.5, -r * 0.985 * 0.969, -r * 0.249); ctx.closePath(); ctx.fill();
  // face
  const bl = 1 - clamp(blink), ex = r * 0.36, ey = r * 0.07, erx = r * 0.105, ery = r * 0.175 * Math.max(0.1, bl);
  for (const sd of [-1, 1]) {
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(sd * ex + look * r * 0.07, ey, erx, ery, 0, 0, 7); ctx.fill();
    if (bl > 0.55) { ctx.fillStyle = C.off; ctx.beginPath(); ctx.arc(sd * ex + look * r * 0.07 + erx * 0.3, ey - ery * 0.35, erx * 0.36, 0, 7); ctx.fill(); }
    ctx.strokeStyle = ink; ctx.lineWidth = r * 0.075; ctx.beginPath();
    ctx.moveTo(sd * 0.52 * r, ey - 0.32 * r); ctx.lineTo(sd * 0.2 * r, ey - 0.32 * r - worry * 0.16 * r); ctx.stroke();
    ctx.fillStyle = 'rgba(227,154,139,.85)'; ctx.beginPath(); ctx.ellipse(sd * 0.62 * r, 0.36 * r, 0.2 * r, 0.115 * r, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = ink; ctx.lineWidth = r * 0.08; ctx.beginPath();
  if (mouth === 'smile') ctx.arc(0, 0.38 * r, 0.2 * r, 0.16 * Math.PI, 0.84 * Math.PI);
  else if (mouth === 'worry') ctx.arc(0, 0.58 * r, 0.17 * r, 1.22 * Math.PI, 1.78 * Math.PI);
  else { ctx.moveTo(-0.15 * r, 0.48 * r); ctx.lineTo(0.15 * r, 0.48 * r); }
  ctx.stroke();
  ctx.restore();
}
// thought bubble with optional tail and orange check badge
function bubble(cx, cy, w, h, lines, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return;
  const fill = o.fill ?? C.card, stroke = o.stroke ?? C.line, lw = o.lw ?? 2.5;
  ctx.save(); ctx.translate(cx, cy); const sc = back(k); ctx.scale(sc, sc);
  const x = -w / 2, y = -h / 2, r = Math.min(28, w * 0.14);
  if (o.shadow !== false) fillRR(x, y + 10, w, h, r, 'rgba(0,0,0,.3)');
  fillRR(x, y, w, h, r, fill, stroke, lw);
  if (o.tail !== false) {
    const tw = w * 0.09, th = w * 0.085;
    ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-tw, h / 2 - lw); ctx.lineTo(0, h / 2 + th); ctx.lineTo(tw, h / 2 - lw); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fill; ctx.fillRect(-tw + lw * 0.6, h / 2 - lw - 1, 2 * tw - lw * 1.2, lw + 2);
  }
  const size = o.size ?? Math.min(42, w * 0.11); setFont(800, size, 'InterTight', -0.01 * size);
  const lh = size * 1.16, y0 = -(lines.length - 1) * lh / 2 + size * 0.34;
  ctx.textAlign = 'center'; ctx.fillStyle = o.tc ?? C.off; ctx.textBaseline = 'alphabetic';
  lines.forEach((ln, i) => ctx.fillText(ln, 0, y0 + i * lh));
  ctx.textAlign = 'left'; ctx.letterSpacing = '0px';
  if (o.checkK > 0) {
    ctx.save(); ctx.translate(w / 2 - 4, -h / 2 + 2); const ck = back(o.checkK); ctx.scale(ck, ck);
    ctx.fillStyle = C.org; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-15, 1); ctx.lineTo(-4, 12); ctx.lineTo(16, -11); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
function blinkAt(lt, t0) { return clamp(1 - Math.abs(lt - t0) / 0.1); }
