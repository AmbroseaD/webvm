'use strict';
// The Human Notebook — "Why New Year's resolutions fail". Canvas 2D, five brand colours only.
// Contract: window.renderFrame(t), window.READY, window.TOTAL.
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const W = document.body.offsetWidth, H = document.body.offsetHeight;
cv.width = W; cv.height = H;
const V = H > W;

// five brand colours, nothing else
const NAVY = '#1D2A3A', CREAM = '#F2E7CF', AMBER = '#E9A23B', TERRA = '#C96F4A', SAGE = '#8FA998';
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function mix(h1, h2, k) {
  const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16); k = clamp(k);
  const r = Math.round(((a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k));
  const g = Math.round(((a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k));
  const bl = Math.round(((a & 255) + ((b & 255) - (a & 255)) * k));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
}

// ---------- layout ----------
const G = V
  ? { kx: 86, ky: 312, ks: 42, cx: 540, capY: 1498, gy: 1320, gx0: 80, gx1: 900, noteY: 1404 }
  : { kx: 96, ky: 124, ks: 42, cx: 960, capY: 938, gy: 790, gx0: 100, gx1: 1820, noteY: 850 };

// ---------- math ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const back = k => { k = clamp(k); const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- captions: chunks of 3-5 words, [[stress]] = amber ----------
const CAPS_DEF = [
  { s: "Every [[January 1,]] | millions of people | make a [[resolution.]] | Most will [[break]] it." },
  { s: "In [[1985,]] | John Norcross followed | [[200]] New Year's resolvers." },
  { s: "After one week, | [[77]] percent had kept theirs. | After a month, [[55]] percent. | After six months, [[40]] percent. | After two years, | only [[19]] percent." },
  { s: "[[Why?]] | In 1991, Gabriele Oettingen | asked [[25]] women | losing weight to picture | themselves thin. | The more [[positively]] | they pictured it, | the [[fewer]] pounds they lost." },
  { s: "Her [[fix:]] | name the [[obstacle,]] | then [[plan:]] | \"If it rains, | then I will run indoors.\"" },
  { s: "In [[2009,]] 256 women | learned this. | Four months later, | they exercised | [[twice]] as much." },
  { s: "Then [[61,293]] gym members | tested [[54]] plans. | [[45]] percent worked: | [[9]] to [[27]] percent | more visits. | The best rewarded | coming back after | a missed workout. | The [[catch:]] | only [[8]] percent lasted." },
  { s: "A resolution is [[not]] | a wish. | It is a [[plan]] | for the hard moment." },
  { s: "What is your [[\"if\"]] | this year?" },
];
const WORDS = [], CHUNKS = [];
function parseChunks(sd) {
  return sd.s.split('|').map(c => {
    const out = [];
    c.trim().split(/(\[\[.*?\]\])/g).forEach(seg => {
      if (!seg.trim()) return;
      const st = seg.startsWith('[['), body = st ? seg.slice(2, -2) : seg;
      body.trim().split(/\s+/).forEach(w => out.push({ w, stress: st }));
    });
    for (let i = 0; i < out.length; i++) if (/^[^A-Za-z0-9]+$/.test(out[i].w) && i > 0) { out[i - 1].w += out[i].w; out.splice(i, 1); i--; }
    return out;
  });
}
const alnum = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const SCENES = [0, 5.56, 10.52, 22.19, 33.87, 39.85, 47.14, 63.97, 68.22];
let TOTAL = 71.1;
(function buildFallback() {
  CAPS_DEF.forEach((sd, si) => {
    const chunks = parseChunks(sd), flat = chunks.flat();
    const a = SCENES[si], b = si + 1 < SCENES.length ? SCENES[si + 1] - 0.14 : 70.3;
    const wt = flat.map(w => alnum(w.w).length + 1.5), tot = wt.reduce((p, q) => p + q, 0), span = b - a;
    let tt = a + 0.1, k = 0; const starts = [];
    flat.forEach(w => { starts.push(tt); const d = wt[k] / tot * span; WORDS.push({ scene: si, clean: alnum(w.w), start: tt, end: tt + d, stress: w.stress }); tt += d; k++; });
    let idx = 0;
    chunks.forEach((cw, ci) => {
      CHUNKS.push({ start: ci === 0 ? a : starts[idx], end: ci === chunks.length - 1 ? b : starts[idx + cw.length], words: cw });
      idx += cw.length;
    });
  });
})();
// real voice timings from audio/timeline.json: chunks and beats follow the voice
function applyTimeline(tl) {
  if (!tl || !tl.lines) return;
  TOTAL = tl.duration || TOTAL;
  if (tl.scenes) tl.scenes.forEach((s, i) => { SCENES[i] = s.a; });
  const wIdx = {};
  WORDS.length = 0; CHUNKS.length = 0;
  CAPS_DEF.forEach((sd, si) => {
    const ln = tl.lines[si]; if (!ln || !ln.words || !ln.words.length) return;
    const chunks = parseChunks(sd);
    let c = 0; const tr = ln.words.map(w => { const a = alnum(w.w); const r = { c0: c, c1: c + a.length, start: w.start, end: w.end }; c += a.length; return r; });
    const flat = chunks.flat(); let p = 0;
    const starts = flat.map(t => { const a = alnum(t.w); const c0 = p; p += a.length; const hit = tr.find(r => r.c1 > c0) || tr[tr.length - 1]; return hit.start; });
    flat.forEach((t, i) => WORDS.push({ scene: si, clean: alnum(t.w), start: starts[i], end: i + 1 < flat.length ? starts[i + 1] : ln.end, stress: t.stress, w: t.w }));
    flat.forEach((t, i) => { const key = si + ':' + alnum(t.w); (wIdx[key] = wIdx[key] || []).push(starts[i]); });
    let idx = 0;
    chunks.forEach((cw, ci) => {
      const n = cw.length;
      const st = ci === 0 ? Math.max(SCENES[si], Math.min(starts[0], ln.start)) : starts[idx];
      const en = ci === chunks.length - 1 ? ln.end + 0.28 : Math.max(starts[idx + n] - 0.02, st + 0.35);
      CHUNKS.push({ start: st, end: en, words: cw });
      idx += n;
    });
  });
  CHUNKS.sort((a, b) => a.start - b.start);
}
const WT = {};
function when(si, word, n = 0) {
  const k = si + ':' + word;
  if (!WT[k]) { const l = WORDS.filter(x => x.scene === si && x.clean === word); WT[k] = l.map(x => x.start); }
  const a = WT[k]; return a[Math.min(n, Math.max(0, a.length - 1))] ?? SCENES[si];
}
function drawCaption(t) {
  let ch = null; for (const c of CHUNKS) if (t >= c.start && t < c.end) { ch = c; break; }
  if (!ch) return;
  const size = V ? 50 : 52, lh = size * 1.32, maxW = V ? 860 : 1520;
  setFont(600, size, 'Poppins');
  const space = ctx.measureText(' ').width;
  const ws = ch.words.map(w => ({ ...w, wid: ctx.measureText(w.w).width }));
  const lines = []; let cur = [], curW = 0;
  ws.forEach(w => {
    const add = cur.length ? space + w.wid : w.wid;
    if (curW + add > maxW && cur.length) { lines.push({ ws: cur, w: curW }); cur = []; curW = 0; }
    curW += cur.length ? space + w.wid : w.wid; cur.push(w);
  });
  if (cur.length) lines.push({ ws: cur, w: curW });
  const n = lines.length, blockH = n * lh, top = G.capY - blockH / 2;
  const maxLW = Math.max(...lines.map(l => l.w));
  fillRR(W / 2 - maxLW / 2 - 30, top - 14, maxLW + 60, blockH + 30, 28, rgba(NAVY, 0.96), CREAM, 3);
  lines.forEach((ln, li) => {
    let x = W / 2 - ln.w / 2; const y = top + (li + 0.5) * lh + size * 0.36;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    setFont(600, size, 'Poppins');
    ln.ws.forEach(w => { ctx.fillStyle = w.stress ? AMBER : CREAM; ctx.fillText(w.w, x, y); x += w.wid + space; });
  });
  ctx.letterSpacing = '0px';
}

// ---------- text ----------
function setFont(weight, size, fam = 'Poppins', ls = 0) { ctx.font = `${weight} ${size}px ${fam}`; ctx.letterSpacing = `${ls}px`; }
function measure(s, size, weight = 600, fam = 'Poppins', ls = 0) { setFont(weight, size, fam, ls); const w = ctx.measureText(s).width; ctx.letterSpacing = '0px'; return w; }
function T(s, x, y, size, col, align = 'left', weight = 600, ls = 0, alpha = 1) {
  setFont(weight, size, 'Poppins', ls); ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillText(s, x, y); ctx.restore();
  ctx.textAlign = 'left'; ctx.letterSpacing = '0px';
}

// ---------- chalk shapes ----------
function fillRR(x, y, w, h, r, fill, stroke, lw = 3) {
  if (fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke(); }
}
function rline(x1, y1, x2, y2, col, lw, seed = 1, alpha = 1, jit = 2) {
  const rnd = mulberry32(seed * 7919 + 13);
  const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 46));
  ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i <= n; i++) { const k = i / n; const x = lerp(x1, x2, k) + (rnd() - 0.5) * 2 * jit, y = lerp(y1, y2, k) + (rnd() - 0.5) * 2 * jit; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke(); ctx.restore();
}
function rpoly(pts, col, lw, seed = 1, alpha = 1, close = false, fill = null, jit = 2) {
  const rnd = mulberry32(seed * 104729 + 7);
  ctx.save(); ctx.globalAlpha *= alpha; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const p = pts.map(([x, y]) => [x + (rnd() - 0.5) * 2 * jit, y + (rnd() - 0.5) * 2 * jit]);
  if (fill) { ctx.fillStyle = fill; ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); if (close) ctx.closePath(); ctx.fill(); }
  if (col) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
    p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); if (close) ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
}
function ring(cx, cy, r, col, lw, seed = 1, alpha = 1, fill = null) {
  const pts = []; const n = Math.max(14, Math.round(r * 0.35));
  for (let i = 0; i < n; i++) { const th = i / n * Math.PI * 2; pts.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r]); }
  if (fill) { ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = fill; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); ctx.restore(); }
  if (col) rpoly(pts, col, lw, seed, alpha, true, null, Math.min(1.6, r * 0.02));
}
// hand-drawn card: soft fill + rough cream border
function card(x, y, w, h, o = {}) {
  const r = o.r ?? 26, col = o.stroke ?? CREAM, lw = o.lw ?? 4, seed = o.seed ?? Math.round(x + y * 3);
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1);
  fillRR(x, y, w, h, r, o.fill ?? rgba(CREAM, 0.06), null);
  const pts = [];
  const arc = (cx, cy, a0, a1) => { for (let i = 0; i <= 4; i++) { const a = lerp(a0, a1, i / 4); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  arc(x + r, y + r, Math.PI, Math.PI * 1.5); arc(x + w - r, y + r, -Math.PI * 0.5, 0);
  arc(x + w - r, y + h - r, 0, Math.PI * 0.5); arc(x + r, y + h - r, Math.PI * 0.5, Math.PI);
  rpoly(pts, col, lw, seed, 1, true, null, o.jit ?? 1.6);
  ctx.restore();
}
function pill(x, y, w, h, text, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); const s = back(k); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  fillRR(x, y, w, h, o.r ?? h / 2, o.fill ?? AMBER, null);
  T(text, x + w / 2, y + h / 2 + (o.size ?? h * 0.42) * 0.36, o.size ?? h * 0.42, o.col ?? NAVY, 'center', 600, o.ls ?? 0);
  ctx.restore();
}
function kicker(text) { T(text, G.kx, G.ky, G.ks, AMBER, 'left', 600, 3); }
function note(text, y = G.noteY, size = V ? 27 : 28) { T(text, G.cx, y, size, rgba(CREAM, 0.62), 'center', 500); }
function sparkle(cx, cy, r, col, seed = 1, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const th = i * Math.PI / 4, rr = i % 2 ? r * 0.32 : r; const x = cx + Math.cos(th) * rr, y = cy + Math.sin(th) * rr; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function ground(y = G.gy) { rline(G.gx0, y, G.gx1, y, CREAM, 4, 91, 0.85, 2.5); }
function tickMark(x, y, s, col, lw = 8, alpha = 1) { rline(x - s, y, x - s * 0.25, y + s * 0.75, col, lw, 5, alpha, 1); rline(x - s * 0.25, y + s * 0.75, x + s, y - s * 0.8, col, lw, 6, alpha, 1); }

// ---------- stick figure ----------
// (x, gy) = feet on the ground, h = total height. arm = [elbowDx, elbowDy, handDx, handDy] in units of h, from the shoulder.
function armTo(x, gy, h, tx, ty, bend = 0.05) {
  const sx = x, sy = gy - h * 0.70;
  const ex = (sx + tx) / 2 + bend * h, ey = (sy + ty) / 2 + 0.03 * h;
  return [(ex - sx) / h, (ey - sy) / h, (tx - sx) / h, (ty - sy) / h];
}
function handOf(x, gy, h, arm) { return [x + arm[2] * h, gy - h * 0.70 + arm[3] * h]; }
function fig(x, gy, h, o = {}) {
  const lw = Math.max(5, h * 0.019), r = h * 0.13;
  const seed = o.seed ?? 3;
  const sy = gy - h * 0.70, hipY = gy - h * 0.40;
  const lean = o.lean ?? 0;
  const hx = x + lean * h, hy = gy - h + r;
  const aL = o.armL ?? [-0.09, 13 / 100, -0.12, 0.27];
  const aR = o.armR ?? [0.09, 13 / 100, 0.12, 0.27];
  // legs
  let fl = [-0.13, 0], fr = [0.13, 0];
  if (o.jog !== undefined) {
    const s = Math.sin(o.jog);
    fl = [-0.15, -Math.max(0, s) * 0.12]; fr = [0.15, -Math.max(0, -s) * 0.12];
  } else if (o.walk !== undefined) {
    const s = Math.sin(o.walk);
    fl = [-0.13 + 0.05 * s, -Math.max(0, s) * 0.06]; fr = [0.13 - 0.05 * s, -Math.max(0, -s) * 0.06];
  }
  const drawLeg = (dx, lift) => {
    const fx = x + dx * h, fy = gy + lift * h;
    const kx = (x + fx) / 2 + (dx < 0 ? -1 : 1) * h * 0.035 + (o.jog !== undefined ? Math.sign(dx) * Math.sin(o.jog) * h * 0.05 : 0), ky = (hipY + fy) / 2 - h * 0.02;
    rline(x, hipY, kx, ky, CREAM, lw, seed + 1, 1, 1.2); rline(kx, ky, fx, fy, CREAM, lw, seed + 2, 1, 1.2);
    rline(fx, fy, fx + (dx < 0 ? -1 : 1) * h * 0.065, fy, CREAM, lw, seed + 3, 1, 1);
  };
  drawLeg(fl[0], fl[1]); drawLeg(fr[0], fr[1]);
  // torso + neck
  rline(hx, hy + r, x, hipY, CREAM, lw, seed + 4, 1, 1.2);
  // arms
  const drawArm = (arm, sd) => {
    const ex = x + arm[0] * h, ey = sy + arm[1] * h, hx2 = x + arm[2] * h, hy2 = sy + arm[3] * h;
    const mx = (x + ex) / 2, my = (sy + ey) / 2;
    rline(x, sy, ex, ey, CREAM, lw, seed + 10 + sd, 1, 1.2); rline(ex, ey, hx2, hy2, CREAM, lw, seed + 20 + sd, 1, 1.2);
    ctx.save(); ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(hx2, hy2, lw * 0.95, 0, 7); ctx.fill(); ctx.restore();
  };
  drawArm(aL, 0); if (o.hideL !== true) drawArm(aR, 1);
  // head (empty round head, as in the brand stills)
  ring(hx, hy, r, CREAM, lw * 1.05, seed + 30, 1, NAVY);
}
function headOf(x, gy, h, lean = 0) { const r = h * 0.13; return [x + lean * h, gy - h + r, r]; }

// ---------- sky / paper background ----------
function bg(t) {
  ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = rgba(CREAM, 0.07); ctx.fillStyle = rgba(CREAM, 0.16); ctx.lineWidth = 2;
  for (let y = V ? 150 : 90; y < H; y += V ? 118 : 98) {
    for (let x = V ? 44 : 60; x < W - 30; x += 26) { ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); }
  }
  ctx.strokeStyle = rgba(CREAM, 0.08); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(V ? 62 : 76, V ? 70 : 30); ctx.lineTo(V ? 62 : 76, H - (V ? 70 : 30)); ctx.stroke();
  ctx.restore();
}
