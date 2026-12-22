// Scenes 1-3: hook table, survey card, 5.8 vs 5.2
const T_LOOP = 58.8; // last 1.2 s returns to frame 1

// ---------- scene 1: two strangers, five minutes ----------
function scene1(lt, still) {
  const { x: vx, y: vy, w: vw, h: vh } = VIS, cx = vx + vw / 2;
  const k = still ? 0 : clamp(lt / 5.4), sc = 1 + 0.03 * k;
  ctx.save(); ctx.translate(cx, vy + vh / 2); ctx.scale(sc, sc); ctx.translate(-cx, -(vy + vh / 2));
  // clock card
  const sec = still ? 300 : Math.round(300 * (1 - clamp(lt / 5.2)));
  const ds = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const cyT = vy + (V ? 170 : 150), cw = 300, chh = 190;
  card(cx - cw / 2, cyT - chh / 2, cw, chh, 28);
  txt('TIME LEFT', cx, cyT - 46, 700, 20, C.dim, 'center', 'JetBrains', 3);
  txt(ds, cx, cyT + 48, 700, 92, sec <= 30 && !still ? C.org : C.off, 'center', 'JetBrains', -2);
  // two strangers
  const hy = vy + (V ? 420 : 400), pr = V ? 106 : 100;
  const tiltA = still ? 0 : Math.sin(lt * 1.3) * 0.035;
  person(cx - 300, hy, pr, { shirt: C.greyShirt, hair: 'short', look: 1, blink: still ? 0 : blinkAt(lt, 1.7), tilt: 0.05 + tiltA });
  person(cx + 300, hy, pr, { shirt: C.orgS, hair: 'bun', look: -1, blink: still ? 0 : blinkAt(lt, 3.2), tilt: -0.05 - tiltA });
  // small table
  const ty = hy + pr * 1.65, tw = 420;
  fillRR(cx - tw / 2 + 40, ty + 24, 26, 150, 10, C.card2, C.line, 2.5);
  fillRR(cx + tw / 2 - 66, ty + 24, 26, 150, 10, C.card2, C.line, 2.5);
  fillRR(cx - tw / 2, ty, tw, 34, 14, C.card2, C.line, 2.5);
  ctx.restore();
  drawHead([[['Two strangers.', 0]], [['Five minutes.', 1]]], V ? 195 : 'center', { reserve: 2 });
}

// ---------- scene 2: survey card, two questions ----------
function scene2(lt, t) {
  const { x: vx, y: vy, w: vw } = VIS, cx = vx + vw / 2;
  const cy0 = vy + 60, chg = 640;
  const kIn = back(ss(0, 0.3, lt));
  if (kIn <= 0) { drawHead([[['Two', 0]], [['questions.', 1]]], V ? 195 : 'center', { reserve: 2 }); return; }
  const push = 1 + 0.028 * ss(0.15, 7.2, lt);
  ctx.save(); ctx.translate(cx, cy0 + chg / 2); ctx.scale((0.94 + 0.06 * kIn) * push, (0.94 + 0.06 * kIn) * push); ctx.translate(-cx, -(cy0 + chg / 2));
  card(vx, cy0, vw, chg, 32);
  ctx.fillStyle = C.org; ctx.beginPath(); ctx.arc(vx + 52, cy0 + 55, 9, 0, 7); ctx.fill();
  txt('AFTER THE CHAT', vx + 76, cy0 + 63, 700, 22, C.grey, 'left', 'JetBrains', 3.5);
  txt('2 questions', vx + vw - 46, cy0 + 63, 700, 22, C.dim, 'right', 'JetBrains', 2);
  ctx.strokeStyle = '#232326'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(vx + 36, cy0 + 96); ctx.lineTo(vx + vw - 36, cy0 + 96); ctx.stroke();
  const rows = [
    { q: 'How much did you like them?', val: 5.82, col: C.org, t0: when(1, 'like') - 0.25, y: cy0 + 136 },
    { q: 'How much do you think they liked you?', val: 5.17, col: C.off, t0: when(1, 'think') - 0.25, y: cy0 + 368 },
  ];
  rows.forEach((rw, ri) => {
    const rowY = rw.y;
    txt(rw.q, vx + 46, rowY + 38, 800, 40, C.off, 'left', 'InterTight', -0.4);
    const k = 7 * ss(rw.t0, rw.t0 + 0.95, t);
    const dy = rowY + 110, x0 = vx + 68, sp = 74;
    for (let i = 0; i < 7; i++) {
      const px = x0 + i * sp, f = clamp(k - i);
      const pulse = f <= 0 ? 0.5 + 0.5 * Math.sin(lt * 5.2 - i * 0.62 - ri * 1.3) : 0;   // waiting dots breathe
      ctx.fillStyle = '#1F1F22'; ctx.strokeStyle = f > 0 ? '#38383D' : `rgb(${56 + 44 * pulse},${56 + 40 * pulse},${61 + 36 * pulse})`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(px, dy, 20 + 2.2 * pulse, 0, 7); ctx.fill(); ctx.stroke();
      if (f > 0) { ctx.fillStyle = rw.col; ctx.beginPath(); ctx.moveTo(px, dy); ctx.arc(px, dy, 20, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * f); ctx.closePath(); ctx.fill(); }
    }
    const val = (rw.val * clamp(k / 7)).toFixed(1);
    txt(val, vx + vw - 46, rowY + 128, 800, 86, k > 0.05 ? rw.col : C.dim, 'right', 'InterTight', -2);
    if (ri === 0) { ctx.strokeStyle = '#232326'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(vx + 36, cy0 + 332); ctx.lineTo(vx + vw - 36, cy0 + 332); ctx.stroke(); }
  });
  txt('SCALE 1-7', vx + 46, cy0 + chg - 30, 700, 22, C.dim, 'left', 'JetBrains', 3);
  ctx.restore();
  drawHead([[['Two', 0]], [['questions.', 1]]], V ? 195 : 'center', { reserve: 2 });
}

// ---------- scene 3: 5.8 vs 5.2, the gap ----------
function scene3(lt, t) {
  const { x: vx, y: vy, w: vw } = VIS, cx = vx + vw / 2;
  const cy0 = vy + 60, chg = 640;
  const push = 1 + 0.03 * ss(0, 7.4, lt);
  ctx.save(); ctx.translate(cx, cy0 + chg / 2); ctx.scale(push, push); ctx.translate(-cx, -(cy0 + chg / 2));
  card(vx, cy0, vw, chg, 32);
  const kA = ss(when(2, 'eight') - 0.45, when(2, 'eight') + 0.15, t);
  const kB = ss(when(2, 'two') - 0.45, when(2, 'two') + 0.15, t);
  // row A
  person(vx + 94, cy0 + 140, 40, { shirt: C.greyShirt, hair: 'short', look: 1, blink: blinkAt(lt, 0.9) });
  txt('You liked them', vx + 152, cy0 + 152, 700, 32, C.grey, 'left', 'InterTight', -0.3);
  txt((5.82 * kA).toFixed(1), vx + vw - 150, cy0 + 248, 900, 150, kA > 0.02 ? C.org : C.dim, 'right', 'InterTight', -4);
  txt('/ 7', vx + vw - 128, cy0 + 248, 700, 42, C.grey, 'left', 'InterTight', 0);
  ctx.strokeStyle = '#232326'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(vx + 36, cy0 + 322); ctx.lineTo(vx + vw - 36, cy0 + 322); ctx.stroke();
  // row B
  person(vx + 94, cy0 + 420, 40, { shirt: C.orgS, hair: 'bun', look: -1, blink: blinkAt(lt, 2.4) });
  txt('You guessed they liked you', vx + 152, cy0 + 432, 700, 32, C.grey, 'left', 'InterTight', -0.3);
  txt((5.17 * kB).toFixed(1), vx + vw - 150, cy0 + 528, 900, 150, kB > 0.02 ? C.off : C.dim, 'right', 'InterTight', -4);
  txt('/ 7', vx + vw - 128, cy0 + 528, 700, 42, C.grey, 'left', 'InterTight', 0);
  // THE GAP tag on the bottom edge
  const kt = ss(when(2, 'two') + 0.45, when(2, 'two') + 0.7, t);
  if (kt > 0) {
    ctx.save(); ctx.translate(cx, cy0 + chg); const s = back(kt); ctx.scale(s, s);
    fillRR(-118, -30, 236, 60, 30, C.org);
    txt('THE GAP', 0, 11, 800, 30, C.ink, 'center', 'InterTight', 1.5);
    ctx.restore();
  }
  ctx.restore();
  // headline: big 5.8 vs 5.2
  if (V) {
    drawHead([[['5.8', 1]]], 190, { base: 190 });
    drawHead([[['vs ', 0, C.grey], ['5.2', 0, C.off]]], 400, { base: 86 });
  } else {
    drawHead([[['5.8', 1]]], 268, { base: 220 });
    drawHead([[['vs ', 0, C.grey], ['5.2', 0, C.off]]], 508, { base: 100 });
  }
}
