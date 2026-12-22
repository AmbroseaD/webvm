// Scenes 7-9, timeline, overlays, render loop

// ---------- scene 7: dorm room, September to May ----------
function scene7(lt, t) {
  const { x: vx, y: vy, w: vw, h: vh } = VIS, cx = vx + vw / 2;
  const months = ['SEP', 'OCT', 'DEC', 'FEB', 'MAY'];
  const mT = [39.8 + 0.3, when(6, 'roommates'), when(6, 'underestimated'), when(6, 'february'), when(6, 'may')];
  let active = -1; for (let i = 0; i < 5; i++) if (t >= mT[i] - 0.05) active = i;
  const top = vy + (V ? 106 : 76);
  const push = 1 + 0.03 * ss(0, 7.2, lt);
  ctx.save(); ctx.translate(cx, vy + vh / 2); ctx.scale(push, push); ctx.translate(-cx, -(vy + vh / 2));
  // month strip
  const cw = 156, gap = 40, sy0 = top;
  months.forEach((m, i) => {
    const x = vx + i * (cw + gap), on = i <= active;
    const kp = on ? back(ss(mT[i] - 0.05, mT[i] + 0.2, t)) : 1;
    ctx.save(); ctx.translate(x + cw / 2, sy0 + 38); ctx.scale(on ? 0.92 + 0.08 * kp : 1, on ? 0.92 + 0.08 * kp : 1);
    fillRR(-cw / 2, -38, cw, 76, 20, on ? C.org : C.card, on ? null : C.line, 2.5);
    txt(m, 0, 10, 700, 28, on ? C.ink : C.grey, 'center', 'JetBrains', 2.5);
    ctx.restore();
  });
  // room
  const ry = sy0 + 92 + 20, rh = 340, floorY = ry + 286;
  fillRR(vx, ry, vw, rh, 26, '#0E0E11', C.line, 2.5);
  // small window on the wall
  fillRR(cx - 80, ry + 24, 160, 112, 16, '#15161B', C.line, 2.5);
  ctx.strokeStyle = '#26262B'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(cx, ry + 24); ctx.lineTo(cx, ry + 136); ctx.moveTo(cx - 80, ry + 80); ctx.lineTo(cx + 80, ry + 80); ctx.stroke();
  // floor line
  ctx.strokeStyle = '#1D1D21'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(vx + 22, floorY + 2); ctx.lineTo(vx + vw - 22, floorY + 2); ctx.stroke();
  [-1, 1].forEach(sd => {
    const bw = 400, bx = sd < 0 ? vx + 44 : vx + vw - 44 - bw, by = floorY - 150;
    fillRR(bx, by, bw, 150, 22, C.card2, C.line, 2.5);
    const pilX = sd < 0 ? bx + 22 : bx + bw - 22 - 142, hx = pilX + 71;
    fillRR(pilX, by + 18, 142, 62, 16, '#D8D6D2', C.ink, 3);
    person(hx, by + 26 + Math.sin(lt * 2.3 + (sd < 0 ? 0 : 1.4)) * 2.5, 44, { shirt: sd < 0 ? C.greyShirt : C.orgS, hair: sd < 0 ? 'short' : 'bun', look: sd < 0 ? 1 : -1, blink: blinkAt(lt, sd < 0 ? 1.3 : 2.6), alpha: 1 });
    // blanket
    const blX = sd < 0 ? bx + 166 : bx + 22, blW = 212;
    fillRR(blX, by + 58, blW, 92, 16, '#2C2C31', C.line, 2.5);
    ctx.strokeStyle = '#3A3A40'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(blX + 22, by + 84); ctx.lineTo(blX + blW - 22, by + 84); ctx.stroke();
  });
  // gap meter
  const my = ry + rh + 26, mh = 190;
  card(vx, my, vw, mh, 26);
  const may = when(6, 'may'), gone = when(6, 'gone');
  txt('THE GAP', vx + 34, my + 54, 700, 23, C.grey, 'left', 'JetBrains', 3);
  const pct = 0.68 * (1 - ss(gone - 0.3, gone + 0.25, t));
  const tx0 = vx + 290, tw = vw - 290 - 40, ty0 = my + 80, th = 34;
  fillRR(tx0, ty0, tw, th, 17, '#232327', C.line, 2);
  if (pct > 0.02) { ctx.save(); ctx.globalAlpha = 0.86 + 0.14 * Math.sin(lt * 4.2); fillRR(tx0, ty0, tw * pct, th, 17, C.org); ctx.restore(); }
  const ph2 = t >= may - 0.05;
  txt(ph2 ? 'GONE' : 'STILL THERE', vx + vw - 40, my + 56, 700, 23, ph2 ? C.org : C.grey, 'right', 'JetBrains', 3);
  const k100 = ss(may + 0.3, may + 0.55, t);
  if (k100 > 0) {
    ctx.save(); ctx.translate(vx + 34 + 115, my + 112); const s = back(k100); ctx.scale(s, s);
    fillRR(-115, -29, 230, 58, 16, C.org);
    txt('$100 bonus', -6, 10, 800, 26, C.ink, 'center', 'InterTight', 0);
    txt('\u00d7', 88, 10, 800, 30, C.ink, 'center', 'InterTight', 0);
    ctx.restore();
    txt('no change', vx + 34 + 115, my + 172, 700, 20, C.grey, 'center', 'JetBrains', 2.5);
  }
  ctx.restore();
  const ph = ph2
    ? [[['By May,', 0]], [['the gap was', 0]], [['gone.', 1]]]
    : [[['September \u2192', 0]], [['February:', 0]], [['still a gap.', 1]]];
  drawHead(ph, V ? 195 : 'center', { reserve: 3 });
}

// ---------- scene 8: 12 studies, 1,835 people ----------
function scene8(lt, t) {
  const { x: vx, y: vy, w: vw, h: vh } = VIS, cx = vx + vw / 2;
  const push = 1 + 0.022 * ss(0, 6, lt);
  ctx.save(); ctx.translate(cx, vy + vh / 2); ctx.scale(push, push); ctx.translate(-cx, -(vy + vh / 2));
  const cw = 210, chh = 170, gap = 26, gy0 = vy + 20;
  const gx0 = vx + (vw - (4 * cw + 3 * gap)) / 2;
  for (let i = 0; i < 12; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    const k = ss(0.15 + i * 0.085, 0.15 + i * 0.085 + 0.22, lt);
    if (k <= 0) continue;
    const x = gx0 + col * (cw + gap), y = gy0 + row * (chh + 22);
    ctx.save(); ctx.translate(x + cw / 2, y + chh / 2); const s = back(k); ctx.scale(s, s); ctx.translate(-(x + cw / 2), -(y + chh / 2));
    card(x, y, cw, chh, 18, '#151517', C.line, 2.5, false);
    txt('STUDY ' + String(i + 1).padStart(2, '0'), x + 18, y + 34, 700, 18, C.dim, 'left', 'JetBrains', 2);
    const rnd = mulberry32(100 + i);
    for (let b = 0; b < 3; b++) { const bh = 18 + rnd() * 58; fillRR(x + 22 + b * 30, y + chh - 22 - bh, 18, bh, 5, b === 1 ? C.org : '#3A3A40'); }
    ctx.restore();
  }
  const sy = gy0 + 3 * chh + 2 * 22 + 28;
  card(vx, sy, vw, 180, 26);
  const sTh = when(7, 'thousand'), sPeo = when(7, 'people'), sSame = when(7, 'same') - 0.15;
  const kc = ss(sTh - 0.9, sTh + 0.9, t);
  txt('PEOPLE', vx + 40, sy + 50, 700, 22, C.grey, 'left', 'JetBrains', 3);
  txt(Math.round(1835 * kc).toLocaleString('en-US'), vx + 40, sy + 136, 900, 100, kc > 0.02 ? C.org : C.dim, 'left', 'InterTight', -2);
  txt('12 STUDIES', vx + vw - 40, sy + 54, 700, 23, C.grey, 'right', 'JetBrains', 2.5);
  const ktag = ss(sSame, sSame + 0.25, t);
  if (ktag > 0) {
    ctx.save(); ctx.translate(vx + vw - 178, sy + 122); const s = back(ktag); ctx.scale(s, s);
    fillRR(-148, -36, 296, 72, 16, C.org);
    txt('same gap', 0, 13, 900, 40, C.ink, 'center', 'InterTight', 0);
    ctx.restore();
  }
  ctx.restore();
  drawHead([[['In 2025:', 0]], [['1,835 people.', 1]]], V ? 195 : 'center', { reserve: 2 });
}

// ---------- scene 9: payoff, then back to frame 1 ----------
function scene9(lt, t) {
  if (t >= T_LOOP) { scene1(0, true); return; }
  const { x: vx, y: vy, w: vw, h: vh } = VIS, cx = vx + vw / 2;
  const rem = when(8, 'remember'), flip = rem - 0.05;
  const walkK = ss(T_LOOP - 6.4, T_LOOP, t);
  const ax = cx - 250 - walkK * 34, bx = cx + 250 + walkK * 34, hy = vy + 400, pr = V ? 94 : 88;
  for (const x of [ax, bx]) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.ellipse(x, hy + pr * 4.25, pr * 1.5, pr * 0.28, 0, 0, 7); ctx.fill(); }
  const step = lt * 6.0;
  person(ax, hy, pr, { shirt: C.greyShirt, hair: 'short', look: -1, legs: true, walking: true, step, blink: blinkAt(lt, 1.4), tilt: 0.03 * Math.sin(step), mouth: 'worry' });
  person(bx, hy, pr, { shirt: C.orgS, hair: 'bun', look: 1, legs: true, walking: true, step: step + 0.6, blink: blinkAt(lt, 0.5), tilt: -0.03 * Math.sin(step + 0.6), mouth: 'flat' });
  const flipK = clamp((t - flip) / 0.3), oldK = 1 - ss(0, 0.5, flipK), newK = flipK > 0.5 ? ss(0.5, 1, flipK) : 0;
  // B's bubble: stays, dims when A's flips
  bubble(bx, vy + 100, 360, 140, ["They didn't", 'like me.'], { k: ss(0.25, 0.6, lt), size: 38, tc: flipK > 0 ? C.grey : C.off });
  // A's bubble: old thought squashes, new one grows with an orange check
  if (oldK > 0.01) {
    ctx.save(); ctx.translate(ax, vy + 100); ctx.scale(Math.max(0.02, oldK), 1);
    bubble(0, 0, 380, 140, ["They didn't", 'like me.'], { k: ss(0.4, 0.75, lt), size: 38 });
    ctx.restore();
  }
  if (newK > 0) {
    ctx.save(); ctx.translate(ax, vy + 100); ctx.scale(Math.max(0.02, newK), 1);
    bubble(0, 0, 420, 150, ['They liked me', 'more than I knew.'], { k: 1, size: 38, stroke: C.org, lw: 4, checkK: ss(flip + 0.3, flip + 0.55, t) });
    ctx.restore();
  }
  drawHead([[['They liked you', 0]], [['more than you know.', 1]]], V ? 195 : 'center', { reserve: 2 });
}

// ---------- timeline ----------
const SCN = [
  { a: 0.0,  fn: (lt, t) => scene1(lt) },
  { a: 5.4,  fn: scene2 },
  { a: 12.7, fn: scene3 },
  { a: 20.3, fn: scene4 },
  { a: 25.7, fn: scene5 },
  { a: 34.5, fn: scene6 },
  { a: 39.8, fn: scene7 },
  { a: 47.1, fn: scene8 },
  { a: 53.2, fn: scene9 },
];

// ---------- grain + vignette ----------
let grainPat = null;
function buildGrain() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), id = g.createImageData(256, 256), r = mulberry32(42);
  for (let i = 0; i < id.data.length; i += 4) { const v = 200 + Math.floor(r() * 55); id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = Math.floor(r() * 70); }
  g.putImageData(id, 0, 0); grainPat = ctx.createPattern(c, 'repeat');
}
function vignette() {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.hypot(W, H) * 0.56);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function grain(t) {
  const fr = Math.floor(t * 12), r = mulberry32(fr + 7);
  ctx.save(); ctx.globalAlpha = 0.2; ctx.translate(-Math.floor(r() * 256), -Math.floor(r() * 256));
  ctx.fillStyle = grainPat; ctx.fillRect(0, 0, W + 256, H + 256); ctx.restore();
}

window.renderFrame = async t => {
  t = clamp(t, 0, 59.999);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; ctx.letterSpacing = '0px';
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  let sc = SCN[0]; for (const s of SCN) if (t >= s.a) sc = s;
  sc.fn(t - sc.a, t);
  vignette();
  drawCaption(t);
  grain(t);
};
window.TOTAL = 60.0;

async function init() {
  await Promise.all([
    document.fonts.load('900 100px InterTight'), document.fonts.load('800 50px InterTight'), document.fonts.load('700 40px InterTight'),
    document.fonts.load('600 28px JetBrains'), document.fonts.load('700 24px JetBrains'),
  ]);
  try { const r = await fetch('audio/timeline.json'); if (r.ok) applyTimeline(await r.json()); } catch (e) { /* no voice timings yet: use estimates */ }
  buildGrain();
  const q = new URLSearchParams(location.search);
  await window.renderFrame(parseFloat(q.get('t') ?? '0'));
  window.READY = true;
}
init();
