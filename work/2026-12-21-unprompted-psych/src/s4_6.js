// Scenes 4-6: split screen, video window with coders, thought terminal

// ---------- scene 4: both think the same wrong thing ----------
function scene4(lt, t) {
  const { x: vx, y: vy, w: vw } = VIS, cx = vx + vw / 2;
  const pw = (vw - 24) / 2, ph = 640, py = vy + 40;
  const popIn = when(3, 'liked'), truth = when(3, 'true');
  for (let i = 0; i < 2; i++) {
    const px = vx + i * (pw + 24);
    card(px, py, pw, ph, 30);
    const pr = 84;
    person(px + pw / 2, py + 370, pr, { shirt: i ? C.orgS : C.greyShirt, hair: i ? 'bun' : 'short', look: i ? -1 : 1,
      blink: blinkAt(lt, i ? 1.6 : 0.8), tilt: i ? -0.04 : 0.04, mouth: i ? 'smile' : 'flat' });
    const kb = ss(popIn + i * 0.18, popIn + i * 0.18 + 0.32, t);
    const shake = t > truth ? Math.sin((t - truth) * 42) * Math.exp(-(t - truth) * 9) * 10 : 0;
    const hot = t >= truth - 0.05;
    bubble(px + pw / 2 + shake, py + 128, pw - 84, 150, ['I liked them', 'more.'], { k: kb, size: 42, stroke: hot ? C.org : C.line, lw: hot ? 4 : 2.5 });
  }
  const kb2 = ss(truth - 0.05, truth + 0.12, t);
  if (kb2 > 0) {
    ctx.save(); ctx.translate(cx, py + 128); const s = back(kb2); ctx.scale(s, s);
    ctx.fillStyle = C.org; ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.fill();
    txt('\u2260', 0, 18, 900, 58, C.ink, 'center');
    ctx.restore();
  }
  drawHead([[['Both cannot', 0]], [['be true.', 1]]], V ? 195 : 'center', { reserve: 2 });
}

// ---------- scene 5: video window, coders, missed signals ----------
function drawSignal(x, y, ic, k, alpha) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); const s = back(k); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  fillRR(-40, -27, 80, 54, 20, '#1F1F22', '#3A3A40', 2.5);
  if (ic === 'heart') {
    ctx.fillStyle = C.org; ctx.beginPath();
    ctx.moveTo(0, 13); ctx.bezierCurveTo(-22, -4, -12, -19, 0, -8); ctx.bezierCurveTo(12, -19, 22, -4, 0, 13); ctx.fill();
  } else if (ic === 'smile') {
    ctx.strokeStyle = C.off; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.stroke();
    ctx.fillStyle = C.off; ctx.beginPath(); ctx.arc(-5, -4, 2.6, 0, 7); ctx.arc(5, -4, 2.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 2, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  } else {
    txt('lol', 0, 8, 800, 24, C.org, 'center');
  }
  ctx.restore();
}
function coderCard(x, y, w, h, label, idx, k, checkK, lt) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); const s = back(k); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  card(x, y, w, h, 22, '#1B1B1D', C.line, 2.5, true);
  person(x + 60, y + 64, 32, { shirt: idx ? '#55555B' : C.greyShirt, hair: idx ? 'bun' : 'short', look: -1, blink: blinkAt(lt, 0.6 + idx * 0.9) });
  txt(label, x + 108, y + 42, 700, 21, C.grey, 'left', 'JetBrains', 2);
  const tx = x + 108, ty = y + 62, tw = w - 160, th = 16;
  fillRR(tx, ty, tw, th, 8, '#26262A');
  fillRR(tx, ty, tw * (idx ? 0.86 : 0.9) * ss(0, 0.6, k), th, 8, C.org);
  if (checkK > 0) {
    ctx.save(); ctx.translate(x + w - 46, y + 64); const cs = back(checkK); ctx.scale(cs, cs);
    ctx.fillStyle = C.org; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-2, 7); ctx.lineTo(10, -7); ctx.stroke(); ctx.restore();
  } else txt('...', x + w - 46, y + 72, 700, 24, C.dim, 'center', 'JetBrains');
  ctx.restore();
}
function scene5(lt, t) {
  const { x: vx, y: vy, w: vw } = VIS, cx = vx + vw / 2;
  const wx = vx, wy = vy + (V ? 110 : 40), ww = vw, wh = 520;
  card(wx, wy, ww, wh, 26);
  ctx.save(); rr(wx, wy, ww, wh, 26); ctx.clip();
  ctx.fillStyle = '#19191B'; ctx.fillRect(wx, wy, ww, 58);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = '#3A3A3E'; ctx.beginPath(); ctx.arc(wx + 34 + i * 26, wy + 29, 8, 0, 7); ctx.fill(); }
  txt('session_01.mp4', wx + 126, wy + 37, 600, 23, C.grey, 'left', 'JetBrains', 0.5);
  const rec = 0.5 + 0.5 * Math.abs(Math.sin(lt * 3.4));
  ctx.fillStyle = `rgba(255,84,20,${rec})`; ctx.beginPath(); ctx.arc(wx + ww - 236, wy + 29, 9, 0, 7); ctx.fill();
  txt('REC', wx + ww - 216, wy + 37, 700, 23, C.org, 'left', 'JetBrains', 1.5);
  txt('00:05:00', wx + ww - 32, wy + 37, 600, 23, C.grey, 'right', 'JetBrains', 0.5);
  // video content
  ctx.fillStyle = '#0E0E10'; ctx.fillRect(wx, wy + 58, ww, wh - 58);
  ctx.strokeStyle = '#1A1A1D'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx, wy + wh - 64); ctx.lineTo(wx + ww, wy + wh - 64); ctx.stroke();
  const pcy = wy + 58 + 222, pr = 46;
  const missed = when(4, 'missed');
  person(wx + 190, pcy, pr, { shirt: C.greyShirt, hair: 'short', look: -1, blink: blinkAt(lt, 1.9), tilt: 0.03 });
  person(wx + ww - 190, pcy, pr, { shirt: C.orgS, hair: 'bun', look: 1, blink: blinkAt(lt, 0.7), tilt: -0.03 });
  fillRR(cx - 95, pcy + 88, 190, 18, 8, C.card2, C.line, 2);
  // floating like-signals, missed by both
  const s0 = when(4, 'there');
  const sg = [[cx - 78, pcy - 92, 'heart'], [cx + 56, pcy - 58, 'smile'], [cx - 10, pcy - 148, 'heart'], [cx + 84, pcy + 8, 'lol']];
  const dim = 1 - 0.6 * ss(missed - 0.05, missed + 0.3, t);
  sg.forEach((s, i) => {
    const k = ss(s0 - 0.95 + i * 0.2, s0 - 0.95 + i * 0.2 + 0.25, t);
    drawSignal(s[0], s[1] + Math.sin(lt * 1.8 + i * 1.7) * 7, s[2], k, dim);
  });
  // "?" over their heads when they miss it
  const qk = ss(missed - 0.05, missed + 0.2, t);
  if (qk > 0) {
    ctx.save(); ctx.globalAlpha = qk;
    txt('?', wx + 150, pcy - 52 + Math.sin(lt * 3) * 4, 900, 46, C.grey, 'center');
    txt('?', wx + ww - 150, pcy - 48 - Math.sin(lt * 3) * 4, 900, 46, C.grey, 'center');
    ctx.restore();
  }
  ctx.restore();
  // coders over the bottom of the window
  const c1 = when(4, 'coders'), seen = when(4, 'see');
  coderCard(wx + 24, wy + wh - 66, 360, 132, 'CODER 1', 0, ss(c1, c1 + 0.3, t), ss(seen + 0.05, seen + 0.35, t), lt);
  coderCard(wx + ww - 384, wy + wh - 66, 360, 132, 'CODER 2', 1, ss(c1 + 0.22, c1 + 0.52, t), ss(seen + 0.25, seen + 0.55, t), lt);
  const dimC = t >= missed - 0.05 ? C.grey : C.off;
  drawHead([[['The signals', 0, dimC]], [['were there.', 0, dimC]], t >= missed - 0.05 ? [['They missed them.', 1]] : []], V ? 195 : 'center', { reserve: 3 });
}

// ---------- scene 6: too busy watching themselves ----------
function scene6(lt, t) {
  const { x: vx, y: vy, w: vw } = VIS;
  const tx = vx, ty = vy + (V ? 90 : 50), tw = 560, th = 460;
  card(tx, ty, tw, th, 24);
  ctx.save(); rr(tx, ty, tw, th, 24); ctx.clip();
  ctx.fillStyle = '#19191B'; ctx.fillRect(tx, ty, tw, 54);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = '#3A3A3E'; ctx.beginPath(); ctx.arc(tx + 30 + i * 22, ty + 27, 7, 0, 7); ctx.fill(); }
  txt('thoughts.log', tx + 106, ty + 34, 600, 21, C.grey, 'left', 'JetBrains', 0.5);
  const lines = ['did I talk too much?', 'was that joke weird?', 'why did I say that?'];
  const s1 = 0.35, s2 = Math.max(1.4, when(5, 'thoughts') - 0.15 - 34.5), s3 = Math.max(s2 + 0.85, when(5, 'harsher') - 0.2 - 34.5);
  const starts = [s1, s2, s3], dur = 0.7;
  let active = -1; for (let i = 0; i < 3; i++) if (lt >= starts[i] - 0.25) active = i;
  lines.forEach((s, i) => {
    const y = ty + 130 + i * 74;
    if (lt < starts[i] - 0.25) return;
    const k = clamp((lt - starts[i]) / dur), shown = s.slice(0, Math.floor(k * s.length + 1e-6));
    txt('>', tx + 34, y, 600, 28, C.org, 'left', 'JetBrains');
    txt(shown, tx + 66, y, 600, 28, C.off, 'left', 'JetBrains');
    if (i === active) {
      const cxr = tx + 66 + measure(shown, 600, 28, 'JetBrains');
      if (Math.floor(lt * 2.6) % 2 === 0 || k < 1) { ctx.fillStyle = C.org; ctx.fillRect(cxr + 4, y - 25, 15, 31); }
    }
  });
  ctx.restore();
  // B's real face with a warm bubble
  const bx = vx + 590, by = vy + (V ? 70 : 40), bw = 350, bh = 560;
  card(bx, by, bw, bh, 28);
  txt('THEM', bx + 30, by + 44, 700, 21, C.dim, 'left', 'JetBrains', 3);
  person(bx + bw / 2, by + 160, 66, { shirt: C.orgS, hair: 'bun', look: -1, blink: blinkAt(lt, 1.4), mouth: 'smile' });
  const kb = ss(when(5, 'truth') - 0.45, when(5, 'truth') - 0.2, t);
  bubble(bx + bw / 2, by + 442, 296, 126, ['liked you:', 'a lot'], { k: kb, size: 38, fill: '#23130C', stroke: C.org, lw: 3.5 });
  drawHead([[['Too busy watching', 0]], [['themselves.', 1]]], V ? 195 : 'center', { reserve: 2 });
}
