// The Human Notebook — scenes 1-9, timeline, render loop. Five brand colours only.

function cloudPts(cx, cy, rx, ry, bumps = 7, depth = 0.22) {
  const pts = [], N = 168;
  for (let i = 0; i < N; i++) { const th = i / N * Math.PI * 2; const k = 1 + depth * Math.abs(Math.sin(th * bumps)); pts.push([cx + Math.cos(th) * rx * k, cy + Math.sin(th) * ry * k]); }
  return pts;
}
function typedTokens(tokens, x, y, size, frac) {
  let total = 0; for (const t of tokens) total += t[0].length;
  let n = Math.floor(total * clamp(frac) + 1e-4), cx = x;
  for (const [txt, col] of tokens) { if (n <= 0) break; const s = txt.slice(0, n); T(s, cx, y, size, col); cx += measure(s, size); n -= txt.length; }
  return cx;
}
function arrowDown(x, y1, y2, col, k, seed = 5) {
  if (k <= 0) return;
  const ye = lerp(y1, y2, ss(0, 1, k));
  rline(x, y1, x, ye, col, 6, seed, 1, 1.6);
  if (k > 0.85) { const a = (k - 0.85) / 0.15; rline(x, ye, x - 16, ye - 22, col, 6, seed + 1, a, 1); rline(x, ye, x + 16, ye - 22, col, 6, seed + 2, a, 1); }
}
function popAt(ctxT, t0, dur = 0.24) { return ss(t0 - 0.02, t0 + dur, ctxT); }
function withPop(cx, cy, k, fn) { if (k <= 0) return; ctx.save(); ctx.translate(cx, cy); const s = back(k); ctx.scale(s, s); ctx.translate(-cx, -cy); fn(); ctx.restore(); }

// ---------- scene 1: the promise, and the break ----------
function scene1(lt, t) {
  const P = V ? { cal: { x: 600, y: 396, w: 340, h: 276 }, cd: { x: 500, y: 676, w: 450, h: 320 }, fx: 215, fh: 540 }
    : { cal: { x: 1372, y: 166, w: 360, h: 270 }, cd: { x: 752, y: 290, w: 470, h: 320 }, fx: 420, fh: 470 };
  const gy = G.gy; ground(gy);
  const tJan = when(0, 'january'), tRes = when(0, 'resolution'), tBreak = when(0, 'break');
  const c = P.cal;
  card(c.x, c.y, c.w, c.h, { seed: 11, r: 22, fill: rgba(CREAM, 0.05) });
  for (const dx of [0.28, 0.72]) ring(c.x + c.w * dx, c.y - 4, 14, CREAM, 5, 21 + dx * 10, 0.95, NAVY);
  T('JANUARY', c.x + c.w / 2, c.y + 62, 32, AMBER, 'center', 600, 6);
  rline(c.x + 36, c.y + 82, c.x + c.w - 36, c.y + 82, rgba(CREAM, 0.5), 3, 31, 1, 1.5);
  const fk = clamp((t - (tJan - 0.06)) / 0.34);
  const calTxt = (label, col, sy) => { ctx.save(); ctx.translate(c.x + c.w / 2, c.y + 188); ctx.scale(1, Math.max(0.02, sy)); T(label, 0, 42, 106, col, 'center', 600, 2); ctx.restore(); };
  if (fk <= 0) calTxt('DEC 31', rgba(CREAM, 0.8), 1);
  else if (fk < 0.5) calTxt('DEC 31', rgba(CREAM, 0.8), 1 - 2 * fk);
  else calTxt('JAN 1', AMBER, 2 * fk - 1);

  // figure
  const armR = armTo(P.fx, gy, P.fh, P.cd.x + 14, P.cd.y + P.cd.h * 0.52);
  fig(P.fx, gy, P.fh, { armR, seed: 3 });

  const pop = popAt(t, tRes), tk = clamp((t - tBreak) / 0.95), cd = P.cd;
  const body = (alpha = 1) => {
    card(cd.x, cd.y, cd.w, cd.h, { seed: 41, r: 24, fill: rgba(CREAM, 0.10), alpha });
    T("NEW YEAR'S RESOLUTION", cd.x + cd.w / 2, cd.y + 64, 27, AMBER, 'center', 600, 2.5, alpha);
    rline(cd.x + 46, cd.y + 88, cd.x + cd.w - 46, cd.y + 88, rgba(CREAM, 0.4), 3, 51, alpha, 1.5);
    T('I will', cd.x + cd.w / 2, cd.y + 162, 48, CREAM, 'center', 600, 0, alpha);
    T('lose weight.', cd.x + cd.w / 2, cd.y + 242, 64, CREAM, 'center', 600, 0, alpha);
    rline(cd.x + cd.w / 2 - 150, cd.y + 268, cd.x + cd.w / 2 + 150, cd.y + 268, TERRA, 5, 61, alpha, 2.2);
  };
  if (pop > 0) {
    withPop(cd.x + cd.w / 2, cd.y + cd.h / 2, pop, () => {
      if (tk <= 0) { body(1); return; }
      const a = 1 - ss(0.72, 1, tk);
      // left half falls left, right half falls right
      ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.rect(cd.x - 60, cd.y - 60, cd.w / 2 + 40, cd.h + 320); ctx.clip();
      ctx.translate(-tk * 250, tk * 430); ctx.translate(cd.x + cd.w * 0.30, cd.y + cd.h * 0.6); ctx.rotate(-tk * 0.40); ctx.translate(-(cd.x + cd.w * 0.30), -(cd.y + cd.h * 0.6));
      body(1); ctx.restore();
      ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.rect(cd.x + cd.w / 2 - 20, cd.y - 60, cd.w / 2 + 80, cd.h + 340); ctx.clip();
      ctx.translate(tk * 250, tk * 450); ctx.translate(cd.x + cd.w * 0.72, cd.y + cd.h * 0.6); ctx.rotate(tk * 0.42); ctx.translate(-(cd.x + cd.w * 0.72), -(cd.y + cd.h * 0.6));
      body(1); ctx.restore();
      // ragged terracotta tear
      if (tk < 0.45) {
        const ta = 1 - tk / 0.45, pts = []; const n = 9;
        for (let i = 0; i <= n; i++) pts.push([cd.x + cd.w / 2 + (i === 0 || i === n ? 0 : (i % 2 ? 12 : -12) + (tk * 30 * (i - n / 2) / n)), cd.y + cd.h * i / n]);
        rpoly(pts, TERRA, 8, 71, ta, false, null, 1);
      }
    });
  }
}

// ---------- scene 2: Norcross, 1985, 200 resolvers ----------
function scene2(lt, t) {
  const P = V ? { win: { x: 390, y: 390, w: 600, h: 300 }, ctr: { x: 390, y: 742, w: 330, h: 150 }, rows: { x: 390, y: 952, w: 600, step: 88 }, fx: 198, fh: 520 }
    : { win: { x: 660, y: 180, w: 560, h: 300 }, ctr: { x: 1260, y: 180, w: 330, h: 170 }, rows: { x: 1260, y: 428, w: 540, step: 86 }, fx: 340, fh: 460 };
  ground(); kicker('THE STUDY · 200 RESOLVERS');
  const t85 = when(1, '1985'), tNor = when(1, 'norcross'), t200 = when(1, '200'), tRes = when(1, 'resolvers');
  const w = P.win, k = ss(t85 - 0.04, t85 + 0.26, t);
  // window card
  if (k > 0) {
    withPop(w.x + w.w / 2, w.y + w.h / 2, k, () => {
      card(w.x, w.y, w.w, w.h, { seed: 12, r: 24, fill: rgba(CREAM, 0.06) });
      // title bar
      T('THE RESOLUTION PROJECT', w.x + 138, w.y + 92, 28, CREAM, 'left', 600, 1.5);
      rline(w.x + 138, w.y + 112, w.x + w.w - 36, w.y + 112, rgba(CREAM, 0.35), 3, 13, 1, 1.2);
      T('Dec 1985', w.x + 138, w.y + 190, 62, AMBER, 'left', 600, 0);
      T('a phone-in survey', w.x + 138, w.y + 238, 26, rgba(CREAM, 0.65), 'left', 500, 0);
      // phone handset
      const ix = w.x + 72, iy = w.y + 150;
      ring(ix, iy, 34, CREAM, 12, 14, 1, null);
      fillRR(ix - 44, iy - 16, 22, 36, 9, CREAM); fillRR(ix + 22, iy - 16, 22, 36, 9, CREAM);
      ctx.save(); ctx.strokeStyle = NAVY; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(ix, iy, 34, Math.PI, Math.PI * 2); ctx.stroke(); ctx.restore();
    });
  }
  // counter card
  const c = P.ctr, k2 = popAt(t, t200);
  if (k2 > 0) {
    withPop(c.x + c.w / 2, c.y + c.h / 2, k2, () => {
      card(c.x, c.y, c.w, c.h, { seed: 15, r: 22, fill: rgba(AMBER, 0.10), stroke: AMBER });
      const n200 = c.h * 0.60, w200 = measure('200', n200);
      T('200', c.x + 30, c.y + c.h * 0.74, n200, AMBER, 'left', 600, 0);
      T('adults', c.x + 30 + w200 + 18, c.y + c.h * 0.67, c.h * 0.26, CREAM, 'left', 600, 0);
    });
  }
  // goal rows
  const goals = [['Weight loss', 38], ['Quit smoking', 30], ['Other', 32]];
  goals.forEach(([label, pct], i) => {
    const kr = ss(tRes + 0.10 + i * 0.13, tRes + 0.24 + i * 0.13, t); if (kr <= 0) return;
    const x = P.rows.x, y = P.rows.y + i * P.rows.step;
    ctx.save(); ctx.globalAlpha *= kr;
    T(label, x, y + 34, V ? 34 : 30, CREAM, 'left', 600, 0);
    const bx = x + (V ? 262 : 190), maxW = V ? 230 : 220, bw = Math.max(6, maxW * pct / 38 * ss(tRes + 0.12 + i * 0.13, tRes + 0.42 + i * 0.13, t));
    fillRR(bx, y + 8, maxW, 30, 8, rgba(CREAM, 0.10), null);
    fillRR(bx, y + 8, bw, 30, 8, rgba(TERRA, 0.92), null);
    T(pct + '%', x + P.rows.w, y + 36, V ? 40 : 38, AMBER, 'right', 600, 0);
    ctx.restore();
  });
  // figure pointing at the window card
  const armR = armTo(P.fx, G.gy, P.fh, w.x + 16, w.y + w.h * 0.55);
  fig(P.fx, G.gy, P.fh, { armR, seed: 4 });
}

// ---------- scene 3: the falling ladder, 77 → 19 ----------
function scene3(lt, t) {
  const P = V ? { x0: 250, bw: 132, gap: 44, maxH: 430, fx: 100, fh: 420, tag: { x: 540, y: 706, w: 420, h: 84 } }
    : { x0: 600, bw: 200, gap: 64, maxH: 420, fx: 330, fh: 440, tag: { x: 1340, y: 168, w: 440, h: 84 } };
  const bobs = [when(2, '77'), when(2, '55'), when(2, '40'), when(2, '19')];
  let bob = 0; bobs.forEach(tb => { const d = t - tb; if (d >= 0 && d < 0.45) bob = Math.max(bob, Math.sin(d / 0.45 * Math.PI) * 0.03); });
  ground(); kicker('THE STUDY · NORCROSS, 1989');
  const pcts = [77, 55, 40, 19], labels = ['1 WEEK', '1 MONTH', '6 MONTHS', '2 YEARS'], words = ['77', '55', '40', '19'];
  const base = G.gy, t19 = when(2, '19');
  let active = 0, topOf = [], xOf = [];
  pcts.forEach((p, i) => xOf.push(P.x0 + i * (P.bw + P.gap)));
  pcts.forEach((p, i) => {
    const ti = when(2, words[i]);
    const k = ss(ti - 0.04, ti + 0.20, t);
    const hBar = Math.max(0, p / 100 * P.maxH * k), x = xOf[i], top = base - hBar; topOf.push(top);
    if (t >= ti - 0.04) active = i;
    if (k > 0) {
      const last = i === 3;
      fillRR(x, top, P.bw, hBar, 10, last ? rgba(TERRA, 0.92) : rgba(CREAM, 0.16), null);
      rpoly([[x, base], [x, top + 8], [x + 2, top], [x + P.bw, top], [x + P.bw, base]], last ? TERRA : CREAM, 5, 30 + i, 1, false, null, 1.6);
      rline(x, base, x + P.bw, base, last ? TERRA : CREAM, 5, 40 + i, 1, 1.5);
      // amber tick cap on top of the bar
      rline(x + 12, top + 14, x + P.bw - 12, top + 14, last ? CREAM : AMBER, 5, 50 + i, 0.9, 1.2);
      const a2 = ss(ti, ti + 0.16, t);
      if (a2 > 0) T(p + '%', x + P.bw / 2, top - 20, V ? 64 : 60, last ? TERRA : AMBER, 'center', 600, 0, a2);
    }
    T(labels[i], x + P.bw / 2, base + 46, 28, rgba(CREAM, 0.88), 'center', 600, 2);
  });
  // tag: 81% gone in 2 years
  const kt = popAt(t, t19 + 0.06, 0.26);
  if (kt > 0) withPop(P.tag.x + P.tag.w / 2, P.tag.y + P.tag.h / 2, kt, () => pill(P.tag.x, P.tag.y, P.tag.w, P.tag.h, '81% gone in 2 years', { fill: TERRA, col: CREAM, size: 36 }));
  // figure presents the ladder: arm stays raised and dips with each bar landing
  const fy = G.gy, fh = P.fh * (1 - bob);
  const armUp = [0.16, -0.06, 0.27, -0.24];
  fig(P.fx, fy, fh, { armR: armUp, seed: 5, lean: 0.01 });
  if (V) note('Self-reported · volunteers from one US town');
  else T('Self-reported · volunteers from one US town', 1820, 124, 26, rgba(CREAM, 0.62), 'right', 500);
}

// ---------- scene 4: Oettingen, 25 women, the positive picture ----------
function scene4(lt, t) {
  const P = V ? { bub: { cx: 690, cy: 560, rx: 235, ry: 172 }, tr: [[436, 716, 26], [364, 772, 15]], fx: 270, fh: 480, row: { x: 420, y: 934, r: 14, step: 21.2 }, bar: { x: 130, yb: 1262, w: 46, h0: 400, h1: 130 } }
    : { bub: { cx: 1270, cy: 300, rx: 290, ry: 190 }, tr: [[1040, 436, 24], [962, 482, 14]], fx: 330, fh: 450, row: { x: 620, y: 586, r: 12, step: 28 }, bar: { x: 1600, yb: 742, w: 46, h0: 360, h1: 120 } };
  ground(); kicker('WHY · THE PICTURE IN YOUR HEAD');
  const tWhy = when(3, 'why'), t25 = when(3, '25'), tPic = when(3, 'picture'), tPos = when(3, 'positively'), tFew = when(3, 'fewer');
  const b = P.bub, pos = ss(tPos - 0.05, tPos + 1.1, t), kb = ss(tPic - 0.04, tPic + 0.28, t);
  const bcol = mix(CREAM, AMBER, pos);
  // weight bar (terracotta) shrinks as the fantasy brightens
  const bar = P.bar, sh = ss(tFew - 0.05, tFew + 0.8, t);
  const bh = lerp(bar.h0, bar.h1, sh), btop = bar.yb - bh;
  rpoly([[bar.x, bar.yb], [bar.x, bar.yb - bar.h0], [bar.x + bar.w, bar.yb - bar.h0], [bar.x + bar.w, bar.yb]], rgba(CREAM, 0.5), 3.5, 61, 1, false, null, 1.4);
  for (let i = 1; i <= 4; i++) { const ty = bar.yb - bar.h0 * i / 4; rline(bar.x - 10, ty, bar.x + 6, ty, rgba(CREAM, 0.5), 3, 62 + i, 1, 0.8); }
  fillRR(bar.x + 5, btop + 5, bar.w - 10, Math.max(0, bh - 10), 6, rgba(TERRA, 0.92), null);
  rpoly([[bar.x + 5, bar.yb - 4], [bar.x + 5, btop + 5], [bar.x + bar.w - 5, btop + 5], [bar.x + bar.w - 5, bar.yb - 4]], TERRA, 4, 63, 1, false, null, 1.4);
  // 25 round heads in a row
  for (let i = 0; i < 25; i++) {
    const ki = ss(t25 + i * 0.018, t25 + 0.10 + i * 0.018, t); if (ki <= 0) continue;
    ring(P.row.x + i * P.row.step, P.row.y, P.row.r * back(ki), CREAM, 3.2, 100 + i, 1, rgba(CREAM, 0.16));
  }
  // trailing bubbles + puffy cloud bubble
  if (kb > 0) {
    const kt1 = ss(tPic - 0.04, tPic + 0.16, t), kt2 = ss(tPic + 0.02, tPic + 0.24, t);
    ring(P.tr[0][0], P.tr[0][1], P.tr[0][2] * back(kt1), bcol, 5, 71, 1, NAVY);
    ring(P.tr[1][0], P.tr[1][1], P.tr[1][2] * back(kt2), bcol, 4.5, 72, 1, NAVY);
    ctx.save(); ctx.translate(b.cx, b.cy); const s = back(kb); ctx.scale(s, s); ctx.translate(-b.cx, -b.cy);
    const pts = cloudPts(b.cx, b.cy, b.rx, b.ry, 7, 0.20);
    // fill first (smooth), then rough outline
    ctx.save(); ctx.fillStyle = mix(NAVY, AMBER, 0.06 + 0.12 * pos); ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); ctx.restore();
    rpoly(pts, bcol, 6.5, 73, 1, true, null, 1.8);
    // slim figure inside the bubble
    const fy = b.cy + b.ry * 0.62, fh = b.ry * 1.02;
    fig(b.cx, fy, fh, { seed: 8, armL: [-0.06, 0.14, -0.075, 0.26], armR: [0.06, 0.14, 0.075, 0.26], lean: 0.01 });
    // sparkles grow with the positive fantasy
    const sp = [[-0.58, -0.36, 16], [0.52, -0.46, 20], [0.64, 0.18, 14], [-0.42, 0.30, 13], [0.10, -0.66, 12]];
    sp.forEach(([dx, dy, r], i) => sparkle(b.cx + b.rx * dx, b.cy + b.ry * dy, r * (0.55 + 0.6 * pos) * (1 + 0.12 * Math.sin(lt * 6 + i)), AMBER, i, 0.45 + 0.55 * pos));
    ctx.restore();
  }
  // figure raises a hand toward the bubble
  const armR = armTo(P.fx, G.gy, P.fh, P.tr[1][0] - 6, P.tr[1][1] + 22, 0.05);
  fig(P.fx, G.gy, P.fh, { armR, seed: 6 });
  note("Pilot study · 25 women · authors: 'exploratory'");
}

// ---------- scene 5: her fix, the if-then plan ----------
function scene5(lt, t) {
  const P = V ? { c1: { x: 400, y: 398, w: 530, h: 236 }, c2: { x: 280, y: 800, w: 710, h: 300 }, fx: 196, fh: 500 }
    : { c1: { x: 720, y: 160, w: 560, h: 230 }, c2: { x: 700, y: 468, w: 760, h: 290 }, fx: 330, fh: 450 };
  ground(); kicker('THE FIX · IF-THEN PLANS');
  const tName = when(4, 'name'), tObs = when(4, 'obstacle'), tThen = when(4, 'then'), tPlan = when(4, 'plan'), tIf = when(4, 'if'), tRains = when(4, 'rains'), tIn = when(4, 'indoors');
  // card 1: the obstacle
  const c1 = P.c1, k1 = ss(tName - 0.04, tName + 0.22, t);
  if (k1 > 0) {
    withPop(c1.x + c1.w / 2, c1.y + c1.h / 2, k1, () => {
      card(c1.x, c1.y, c1.w, c1.h, { seed: 16, r: 22, fill: rgba(CREAM, 0.07), stroke: TERRA });
      T('OBSTACLE', c1.x + 30, c1.y + 58, 28, TERRA, 'left', 600, 3);
      rline(c1.x + 30, c1.y + 78, c1.x + c1.w - 30, c1.y + 78, rgba(CREAM, 0.3), 3, 17, 1, 1.2);
      const fr = clamp((t - tObs + 0.06) / 0.45);
      const endX = typedTokens([['rain.', CREAM]], c1.x + 32, c1.y + 170, 72, fr);
      if (fr > 0 && fr < 1) rline(endX + 10, c1.y + 112, endX + 10, c1.y + 182, CREAM, 4, 18, 0.8, 1);
      // rain cloud icon, terracotta
      const cx = c1.x + c1.w - 96, cy = c1.y + 104;
      rpoly(cloudPts(cx, cy, 48, 30, 5, 0.24), TERRA, 4.5, 19, 1, true, rgba(TERRA, 0.22), 1.5);
      for (let i = 0; i < 3; i++) rline(cx - 26 + i * 26, cy + 42 + (i === 1 ? 8 : 0), cx - 32 + i * 26, cy + 62 + (i === 1 ? 8 : 0), TERRA, 5, 20 + i, 0.95, 1);
    });
  }
  // sage arrow from card 1 to card 2
  const kc2 = ss(tPlan - 0.32, tPlan - 0.04, t);
  arrowDown(P.V ? P.c1.x + P.c1.w / 2 : 1000, c1.y + c1.h + 12, c1.y + c1.h + 12 + (V ? 148 : 84), SAGE, ss(tThen - 0.12, tThen + 0.22, t), 81);
  // card 2: the plan, typed
  if (kc2 > 0) {
    const c2 = P.c2;
    withPop(c2.x + c2.w / 2, c2.y + c2.h / 2, kc2, () => {
      card(c2.x, c2.y, c2.w, c2.h, { seed: 22, r: 24, fill: rgba(CREAM, 0.08), stroke: SAGE });
      const size = V ? 58 : 56, lh = V ? 82 : 80;
      const fr = clamp((t - tIf + 0.06) / (tIn + 0.16 - tIf + 0.06));
      const total = 'IF it rains,THEN I willrun indoors.'.length, nShow = Math.floor(total * fr + 1e-4);
      let left = nShow, lastX = c2.x + 32, lastY = c2.y + 96;
      const row = (tokens, y) => {
        let x = c2.x + 32; for (const [txt, col] of tokens) { if (left <= 0) return; const s = txt.slice(0, left); T(s, x, y, size, col); x += measure(s, size); left -= txt.length; lastX = x; lastY = y; }
      };
      row([['IF', AMBER], [' it rains,', CREAM]], c2.y + 96);
      row([['THEN', AMBER], [' I will', CREAM]], c2.y + 96 + lh);
      row([['run indoors.', CREAM]], c2.y + 96 + 2 * lh);
      if (fr > 0 && fr < 1) rline(lastX + 10, lastY - size * 0.78, lastX + 10, lastY + 8, CREAM, 4, 23, 0.8, 1);
      // sage tick when the plan is complete
      const kt = ss(tIn + 0.10, tIn + 0.30, t);
      if (kt > 0) tickMark(c2.x + c2.w - 48, c2.y + 44, 20 * back(kt), SAGE, 9, 1);
    });
  }
  // figure writing with a pencil
  const hand = [c1.x + 24, c1.y + 186];
  const armR = armTo(P.fx, G.gy, P.fh, hand[0], hand[1] + 12, 0.03);
  fig(P.fx, G.gy, P.fh, { armR, seed: 7, lean: 0.02 });
  const hp = handOf(P.fx, G.gy, P.fh, armR);
  rline(hp[0] - 6, hp[1] + 6, hp[0] + 30, hp[1] - 26, TERRA, 6, 24, 1, 1);
}

// ---------- scene 6: 2009, 256 women, twice as much ----------
function scene6(lt, t) {
  const P = V ? { ctr: { x: 380, y: 378, w: 600, h: 170 }, bx: 380, bw: 480, b1: 800, b2: 962, bh: 76, fx: 220, fh: 490, tag: { x: 800, y: 1046, w: 150, h: 96 } }
    : { ctr: { x: 700, y: 168, w: 620, h: 170 }, bx: 720, bw: 760, b1: 438, b2: 596, bh: 76, fx: 340, fh: 450, tag: { x: 1560, y: 560, w: 150, h: 96 } };
  ground(); kicker('THE TEST · 256 WOMEN, 2009');
  const t09 = when(5, '2009'), t256 = when(5, '256'), tFour = when(5, 'four'), tEx = when(5, 'exercised'), tTw = when(5, 'twice');
  const c = P.ctr, kc = ss(t09 - 0.04, t09 + 0.24, t);
  if (kc > 0) withPop(c.x + c.w / 2, c.y + c.h / 2, kc, () => {
    card(c.x, c.y, c.w, c.h, { seed: 25, r: 22, fill: rgba(CREAM, 0.06) });
    T('256', c.x + 34, c.y + c.h * 0.72, c.h * 0.54, AMBER, 'left', 600, 0);
    T('women', c.x + 34 + measure('256', c.h * 0.54) + 18, c.y + c.h * 0.66, c.h * 0.26, CREAM, 'left', 600, 0);
    T('2009', c.x + c.w - 32, c.y + 54, 32, AMBER, 'right', 600, 2);
    rline(c.x + 32, c.y + 72, c.x + c.w - 32, c.y + 72, rgba(CREAM, 0.3), 3, 26, 1, 1.2);
  });
  const bw = P.bw, bh = P.bh;
  const bar = (y, frac, k, col, label, val, valCol) => {
    T(label, P.bx, y - 16, V ? 27 : 30, CREAM, 'left', 600, 0);
    T(val, P.bx + bw, y - 16, V ? 27 : 30, valCol, 'right', 600, 0);
    fillRR(P.bx, y, bw, bh, 14, rgba(CREAM, 0.08), null);
    if (k > 0) fillRR(P.bx, y, Math.max(8, bw * frac * k), bh, 14, col, null);
  };
  const k1 = ss(tFour + 0.02, tFour + 0.5, t), k2 = ss(tEx - 0.02, tEx + 0.45, t);
  bar(P.b1, 49 / 96, k1, rgba(CREAM, 0.88), 'Information only', '49 min/week', CREAM);
  bar(P.b2, 1, k2, rgba(SAGE, 0.95), 'With if-then plans', '96 min/week', AMBER);
  const kt = popAt(t, tTw, 0.24);
  if (kt > 0) withPop(P.tag.x + P.tag.w / 2, P.tag.y + P.tag.h / 2, kt, () => pill(P.tag.x, P.tag.y, P.tag.w, P.tag.h, '2×', { fill: AMBER, col: NAVY, size: 60 }));
  // figure: stands, then jogs on "exercised"
  const jog = t >= tEx - 0.03 ? (t - tEx) * 11.5 : undefined;
  const s = jog !== undefined ? Math.sin(jog) : 0;
  const o = jog !== undefined
    ? { jog, armL: [-0.13, 0.04, 0.02 + 0.07 * s, 0.15], armR: [0.13, 0.04, -0.02 - 0.07 * s, 0.15], seed: 8 }
    : { armL: [-0.10, 13 / 100, -0.13, 0.27], armR: [0.10, 13 / 100, 0.13, 0.27], seed: 8 };
  fig(P.fx, G.gy, P.fh, o);
  note('Self-reported activity diaries');
}

// ---------- scene 7: 61,293 gym members, 54 plans, the catch ----------
function scene7(lt, t) {
  const P = V ? { gx: 190, g0: 760, tw: 66, th: 56, gap: 14, ctr: { x: 190, y: 358, w: 450, h: 134 }, call: { x: 720, y: 368, w: 280, h: 114 }, big: { x: 300, y: 506, w: 700, h: 250 }, cat: { x: 680, y: 418, w: 320, h: 92 }, fx: 100, fh: 420, ns: 66 }
    : { gx: 780, g0: 300, tw: 86, th: 62, gap: 14, ctr: { x: 780, y: 158, w: 470, h: 112 }, call: { x: 1280, y: 156, w: 280, h: 114 }, big: { x: 1250, y: 320, w: 580, h: 264 }, cat: { x: 1440, y: 330, w: 340, h: 92 }, fx: 330, fh: 450, ns: 60 };
  ground(); kicker('THE BIG TEST · 54 PLANS · NATURE 2021');
  const tThen = when(6, 'then'), tCount = when(6, '61293'), tGym = when(6, 'gym'), t54 = when(6, '54');
  const t45 = when(6, '45'), t9 = when(6, '9'), t27 = when(6, '27'), tBest = when(6, 'best'), tCatch = when(6, 'catch'), tOnly = when(6, 'only'), t8 = when(6, '8');
  const tw = P.tw, th = P.th, g = P.gap, dim = ss(tCatch - 0.02, tCatch + 0.35, t);
  const litSet = new Set(); [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48, 51, 2, 8, 14, 20, 26, 32].forEach(i => litSet.add(i));
  const keep = [7, 22, 35, 48];
  // counter card with count-up
  const c = P.ctr, kc = ss(tThen - 0.04, tThen + 0.24, t);
  if (kc > 0) withPop(c.x + c.w / 2, c.y + c.h / 2, kc, () => {
    card(c.x, c.y, c.w, c.h, { seed: 31, r: 22, fill: rgba(CREAM, 0.06) });
    const n = Math.round(61293 * ss(tCount, tGym, t));
    T(n.toLocaleString('en-US'), c.x + 24, c.y + c.h * 0.62, P.ns, AMBER, 'left', 600, 0);
    T('gym members', c.x + 24, c.y + c.h - 16, V ? 26 : 24, rgba(CREAM, 0.85), 'left', 500, 0);
  });
  // grid of 54 tiles
  if (t >= t54 - 0.35) {
    for (let i = 0; i < 54; i++) {
      const col = i % 9, row = Math.floor(i / 9), x = P.gx + col * (tw + g), y = P.g0 + row * (th + g);
      const kp = ss(t54 - 0.32 + i * 0.011, t54 - 0.32 + i * 0.011 + 0.2, t); if (kp <= 0) continue;
      const isKeep = keep.includes(i), isLit = litSet.has(i);
      const litAt = isLit ? t45 + Array.from(litSet).indexOf(i) * 0.032 : 0, kl = isLit ? ss(litAt, litAt + 0.16, t) : 0;
      let a = 1 - 0.80 * dim; if (isKeep) a = 1; if (!isKeep && dim > 0 && !isLit) a = 1 - 0.80 * dim;
      const s = back(kp);
      ctx.save(); ctx.translate(x + tw / 2, y + th / 2); ctx.scale(s, s); ctx.translate(-(x + tw / 2), -(y + th / 2));
      ctx.globalAlpha *= a;
      let fill = rgba(CREAM, 0.05), stroke = rgba(CREAM, 0.82);
      if (kl > 0) { fill = rgba(mix(CREAM, AMBER, kl), 0.9); stroke = AMBER; }
      if (isKeep && dim > 0) { fill = rgba(mix(AMBER, TERRA, dim), 0.94); stroke = mix(AMBER, TERRA, dim); }
      fillRR(x, y, tw, th, 9, fill, null);
      rpoly([[x, y], [x + tw, y], [x + tw, y + th], [x, y + th]], stroke, 3.5, 200 + i, 1, true, null, 1.3);
      ctx.restore();
    }
  }
  // callout 9 to 27% (hides when the big tile pops)
  const ka = Math.max(0, popAt(t, t9, 0.22) - ss(tBest - 0.05, tBest + 0.15, t));
  const call = P.call;
  if (ka > 0) withPop(call.x + call.w / 2, call.y + call.h / 2, ka, () => {
    card(call.x, call.y, call.w, call.h, { seed: 33, r: 22, fill: rgba(AMBER, 0.12), stroke: AMBER });
    T('9 to 27%', call.x + call.w / 2, call.y + 54, 44, AMBER, 'center', 600, 0);
    T('more visits', call.x + call.w / 2, call.y + 90, 26, CREAM, 'center', 500, 0);
  });
  // the best plan: enlarged tile
  const kb = Math.max(0, popAt(t, tBest, 0.26) - ss(tCatch - 0.02, tCatch + 0.2, t));
  const big = P.big;
  if (kb > 0) withPop(big.x + big.w / 2, big.y + big.h / 2, kb, () => {
    card(big.x, big.y, big.w, big.h, { seed: 35, r: 24, fill: NAVY, stroke: AMBER, lw: 5 });
    T('Come back', big.x + 30, big.y + 82, V ? 46 : 44, CREAM, 'left', 600, 0);
    T('after a missed workout', big.x + 30, big.y + 140, V ? 44 : 42, CREAM, 'left', 600, 0);
    rline(big.x + 30, big.y + 168, big.x + big.w - 30, big.y + 168, rgba(CREAM, 0.3), 3, 36, 1, 1.2);
    T('+27%', big.x + big.w - 32, big.y + 236, V ? 72 : 68, AMBER, 'right', 600, 0);
  });
  // the catch: only 8% lasted
  const kcat = popAt(t, tOnly, 0.24), cat = P.cat;
  if (kcat > 0) withPop(cat.x + cat.w / 2, cat.y + cat.h / 2, kcat, () => {
    pill(cat.x, cat.y, cat.w, cat.h, 'Only 8% lasted', { fill: TERRA, col: CREAM, size: 40 });
  });
  // figure points at the grid
  const armR = armTo(P.fx, G.gy, P.fh, P.gx + 30, P.g0 + 150, 0.08);
  fig(P.fx, G.gy, P.fh, { armR, seed: 9 });
}

// ---------- scene 8: the lesson ----------
function scene8(lt, t) {
  const P = V ? { cx: 540, top: 404, size: 90, lh: 1.14, maxW: 920, fx: 170, fh: 500 }
    : { cx: 1130, top: 140, size: 86, lh: 1.14, maxW: 1120, fx: 330, fh: 450 };
  ground(); kicker('THE LESSON');
  const tRes = when(7, 'resolution'), tNot = when(7, 'not'), tPlan = when(7, 'plan'), tHard = when(7, 'hard');
  const lines = ['A resolution', 'is not a wish.', 'It is a plan', 'for the hard moment.'];
  const times = [tRes - 0.04, tNot - 0.10, tPlan - 0.26, tHard - 0.12];
  let S = P.size; const widest = Math.max(...lines.map(l => measure(l, S))); if (widest > P.maxW) S = S * P.maxW / widest;
  lines.forEach((ln, i) => {
    const k = ss(times[i], times[i] + 0.22, t); if (k <= 0) return;
    T(ln, P.cx, P.top + S * (0.88 + i * P.lh), S, CREAM, 'center', 600, 0, k);
  });
  // amber hand-drawn underline under "plan"
  const ku = ss(tPlan - 0.02, tPlan + 0.34, t);
  if (ku > 0) {
    const lw3 = measure('It is a plan', S), w0 = measure('It is a ', S), wP = measure('plan', S);
    const x0 = P.cx - lw3 / 2 + w0, y = P.top + S * (0.88 + 2 * P.lh) + S * 0.17;
    rline(x0, y, x0 + wP * ku, y, AMBER, 8, 95, 1, 2.4);
  }
  // figure: open hands -> crossed arms -> holds a sage plan card
  const raised = t >= tPlan - 0.10, crossed = t >= tNot - 0.06;
  const gy = G.gy, fx = P.fx, fh = P.fh;
  let armR, armL;
  if (raised) {
    const hand = [fx + 0.36 * fh, gy - 0.80 * fh];
    armR = armTo(fx, gy, fh, hand[0], hand[1], 0.04); armL = [-0.09, 13 / 100, -0.12, 0.27];
  } else if (crossed) {
    armR = [-0.11, 0.05, -0.15, 0.17]; armL = [0.11, 0.05, 0.15, 0.17];
  } else {
    armR = [0.15, 0.09, 0.22, 0.18]; armL = [-0.15, 0.09, -0.22, 0.18];
  }
  fig(fx, gy, fh, { armR, armL, seed: 10 });
  if (raised) {
    const kp = popAt(t, tPlan - 0.02, 0.24), hand = handOf(fx, gy, fh, armR);
    if (kp > 0) withPop(hand[0] + 34, hand[1] - 30, kp, () => {
      ctx.save(); ctx.translate(hand[0] + 34, hand[1] - 30); ctx.rotate(0.10);
      card(-52, -40, 104, 80, { seed: 96, r: 12, fill: rgba(SAGE, 0.30), stroke: SAGE, lw: 4.5 });
      for (let i = 0; i < 3; i++) rline(-32, -16 + i * 18, 30, -16 + i * 18, SAGE, 4, 97 + i, 0.9, 1);
      ctx.restore();
    });
  }
}

// ---------- scene 9: question card + sources ----------
function scene9(lt, t) {
  const P = V ? { cd: { x: 150, y: 420, w: 820, h: 480 }, fx: 160, fh: 360, gy: 1290, srcY: [1368, 1402], srcX: 540, srcS: 26 }
    : { cd: { x: 700, y: 150, w: 760, h: 470 }, fx: 340, fh: 400, gy: 740, srcY: [782, 818], srcX: 1000, srcS: 27 };
  ground(P.gy);
  const tIf = when(8, 'if');
  const c = P.cd, k = ss(lt - 0.02, lt + 0.26, lt + 1);
  const kc = popAt(t, SCENES[8], 0.28);
  if (kc > 0) withPop(c.x + c.w / 2, c.y + c.h / 2, kc, () => {
    card(c.x, c.y, c.w, c.h, { seed: 41, r: 28, fill: rgba(CREAM, 0.08) });
    const cx = c.x + c.w / 2;
    T('What is your', cx, c.y + 116, V ? 76 : 72, CREAM, 'center', 600, 0);
    const kw = popAt(t, tIf, 0.22), sc = 1 + 0.14 * back(kw) - 0.14;
    const wq = measure('"', V ? 150 : 140), wIF = measure('IF', V ? 160 : 150), tot = wq * 2 + wIF;
    const x0 = cx - tot / 2, yIF = c.y + 292;
    T('"', x0, yIF, V ? 150 : 140, CREAM, 'left', 600, 0);
    withPop(x0 + wq + wIF / 2, yIF - 50, 1, () => T('IF', x0 + wq + wIF / 2, yIF, (V ? 160 : 150) * (sc), AMBER, 'center', 600, 0));
    T('"', x0 + wq + wIF, yIF, V ? 150 : 140, CREAM, 'left', 600, 0);
    T('this year?', cx, c.y + 412, V ? 76 : 72, CREAM, 'center', 600, 0);
  });
  // figure points at the card
  const armR = armTo(P.fx, P.gy, P.fh, c.x + 150, c.y + c.h - 40, 0.05);
  fig(P.fx, P.gy, P.fh, { armR, seed: 11 });
  const src = ['Norcross & Vangarelli (1989) · Oettingen & Wadden (1991)', 'Stadler et al. (2009) · Milkman et al. (2021)'];
  src.forEach((s, i) => T(s, P.srcX, P.srcY[i], P.srcS, rgba(CREAM, 0.66), 'center', 500, 0));
}

// ---------- timeline ----------
const SCN = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8, scene9];

window.renderFrame = async t => {
  t = clamp(t, 0, TOTAL - 0.001);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.letterSpacing = '0px';
  bg(t);
  let i = 0; for (let k = 0; k < SCN.length; k++) if (t >= SCENES[k]) i = k;
  SCN[i](t - SCENES[i], t);
  drawCaption(t);
};
window.TOTAL = TOTAL;

async function init() {
  await Promise.all([document.fonts.load('600 60px Poppins'), document.fonts.load('500 40px Poppins')]);
  try { const r = await fetch('audio/timeline.json'); if (r.ok) { applyTimeline(await r.json()); window.TOTAL = TOTAL; } } catch (e) { /* fallback times */ }
  const q = new URLSearchParams(location.search);
  await window.renderFrame(parseFloat(q.get('t') ?? '0'));
  window.READY = true;
}
init();
