
// ═════════════════════════ ① 결정과 비결정 ═════════════════════════
const NA = {}, ZF = v3(0, 0, -0.75);
const LB = 1.6, XC = -8.6, XG = 8.6, RN = 6.6;   // Si–Si 거리, 결정·비결정 그림의 가운데
const ST_A = [
  { n: "결정: 규칙적인 배열", t0: 0, d: H`왼쪽은 <b>석영</b>(결정), 오른쪽은 <b>유리</b>(비결정)이다. 둘 다 규소(노랑)와 산소(빨강)로 된 $\text{SiO}_2$ 이지만 배열이 다르다. 결정은 작은 <b>단위</b>(파란 마름모)를 옆으로 옮겨 붙이기만 하면 전체가 만들어진다.` },
  { n: "비결정: 불규칙한 배열", t0: 7, d: H`비결정에서도 규소 하나에 산소가 붙는 <b>가까운 모양</b>은 같다. 그러나 조금만 멀리 보면 고리의 크기와 모양이 제각각이다. 되풀이되는 단위가 없다 — 이것이 <b>비결정(무정형) 고체</b>이다.` },
  { n: "격자와 단위 세포", t0: 14, d: H`결정 속 입자의 자리를 점으로 나타낸 것이 <b>결정 격자</b>, 격자를 이루는 가장 작은 되풀이 상자가 <b>단위 세포</b>이다. 단위 세포 하나를 앞뒤·좌우·위아래로 옮겨 쌓으면 결정 전체가 된다.` },
  { n: "가열하면: 녹는점", t0: 27, d: H`두 고체를 가열한다. 결정은 모든 결합의 세기가 같아 <b>일정한 온도(녹는점)</b>에서 한꺼번에 무너지고, 녹는 동안 온도가 오르지 않는다. 비결정은 결합의 세기가 제각각이라 <b>넓은 온도 범위</b>에서 서서히 물러진다.` },
  { n: "정리", t0: 38, d: H`<b>결정</b>: 입자가 규칙적으로 배열 — 녹는점이 일정하고, 깨지면 평평한 면(쪼개짐)이 생긴다. <b>비결정</b>: 불규칙한 배열 — 녹는점이 일정하지 않다. 예: 유리, 엿, 고무, 플라스틱.` }];
const CAM_A = [[v3(0, -0.5, 0), 36, -Math.PI / 2, 1.42], [v3(0, -0.5, 0), 36, -Math.PI / 2, 1.42], [v3(0, 0, 0), 31, -Math.PI / 2 - 0.6, 1.1], [v3(0, -0.5, 0), 36, -Math.PI / 2, 1.42], [v3(0, -0.5, 0), 36, -Math.PI / 2, 1.42]];
// 벌집 그물(2차원 SiO₂)과 비틀린 그물
function netGen() {
  const a1 = v3(RT3 * LB, 0, 0), a2 = v3((RT3 * LB) / 2, 1.5 * LB, 0), Q = [];
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) for (const b of [v3(0, 0, 0), v3(0, LB, 0)]) { const p = a1.scale(i).add(a2.scale(j)).add(b).add(v3(-0.4, -0.55, 0)); if (Math.hypot(p.x, p.y * 1.12) < RN) Q.push(p); }
  const E = []; for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) if (Math.abs(V.Distance(Q[i], Q[j]) - LB) < 0.05) E.push([i, j]);
  // 비결정: 크게 흔든 뒤 결합 길이만 되돌린다 → 고리의 크기·모양이 제각각
  seed = 77; const G = Q.map((p) => p.add(v3(rr(-0.55, 0.55) * LB, rr(-0.55, 0.55) * LB, rr(-0.25, 0.25))));
  for (let it = 0; it < 90; it++) for (const [i, j] of E) { const d = G[j].subtract(G[i]), L = d.length(), k = ((L - LB) / L) * 0.25; G[i].addInPlace(d.scale(k)); G[j].subtractInPlace(d.scale(k)); }
  const c = G.reduce((s, p) => s.add(p), v3(0, 0, 0)).scale(1 / G.length); G.forEach((p) => { p.x -= c.x; p.y -= c.y; p.z *= 0.6; });
  // 고리 3개(같은 원자 번호를 비결정에서도 따라간다)
  const cs = [v3(-2.9, 1.9, 0), v3(0.2, -1.9, 0), v3(3.1, 2.2, 0)], R = cs.map((c0) => {
    let best = null, bd = 1e9; for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const p = a1.scale(i).add(a2.scale(j)).add(v3((RT3 * LB) / 2, LB / 2, 0)).add(v3(-0.4, -0.55, 0)); const d = V.Distance(p, c0); if (d < bd) { bd = d; best = p; } }
    const ids = Q.map((q, k) => k).filter((k) => Math.abs(V.Distance(Q[k], best) - LB) < 0.05); ids.sort((x, y) => Math.atan2(Q[x].y - best.y, Q[x].x - best.x) - Math.atan2(Q[y].y - best.y, Q[y].x - best.x)); return ids; });
  return { Q, G, E, R, a1, a2 };
}
function rdf(P, idx) {   // 이웃 거리 분포(규소–규소)
  const h = new Float32Array(120); let n = 0;
  for (const i of idx) { n++; for (let j = 0; j < P.length; j++) { if (j === i) continue; const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y) / LB; if (d < 4) for (let k = 0; k < 120; k++) { const x = (k / 120) * 4; h[k] += Math.exp(-(((x - d) / 0.06) ** 2)); } } }
  for (let k = 0; k < 120; k++) h[k] /= n * Math.max(0.3, (k / 120) * 4); return h;
}
function buildAmor() {
  sweep(); setGlow(); for (const k in NA) delete NA[k];
  const N = netGen(); Object.assign(NA, N);
  const n = N.Q.length, m = N.E.length;
  NA.si = new Atoms(2 * n, INFO.si); NA.o = new Atoms(2 * m, INFO.o, 16); NA.bd = new Sticks(4 * m, "#b8c2d0", 0.09, true);
  NA.ring = new Sticks(36, COL.hl, 0.07, false);
  NA.uc = new Sticks(4 * 10, "#5fb8ff", 0.05, false);
  const inner = N.Q.map((q, k) => k).filter((k) => Math.hypot(N.Q[k].x, N.Q[k].y) < 2.6);
  NA.rC = rdf(N.Q, inner); NA.rG = rdf(N.G, inner);
  // 3차원 격자: 단위 세포 4×4×4
  NA.a = 2.3; NA.cells = []; for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) NA.cells.push([i, j, k]);
  NA.L3 = new Atoms(8 * 64, INFO.lpt, 18); NA.E3 = new Sticks(12 * 64, "#5fb8ff", 0.035, false);
  const two = (f) => () => (TL.t < 14.5 || TL.t >= 26.5 ? f() : null); tag("결정 (석영)", two(() => v3(XC, 7.6, 0)), "val"); tag("비결정 (유리)", two(() => v3(XG, 7.6, 0)), "val");
  tag("단위", win(2, 7, () => v3(XC - 0.4 + N.a1.x / 2 + N.a2.x / 2, -0.55 - 1.6, 0)), "hot");
  tag("고리: 모두 같은 육각형", win(7.5, 14, () => v3(XC, -7.4, 0)), "hot"); tag("고리: 크기·모양이 제각각", win(7.5, 14, () => v3(XG, -7.4, 0)), "hot");
  tag("단위 세포", win(15, 17, () => v3(-3.45, -3.45 + 2.3 * 1.25, -3.45)), "hot");
  NA.tc = tag("", win(27, 38, () => v3(XC, -7.6, 0)), "val"); NA.tg = tag("", win(27, 38, () => v3(XG, -7.6, 0)), "val");
  tag("녹는점이 일정하다", win(38, 46, () => v3(XC, -7.4, 0)), "hot"); tag("녹는점이 일정하지 않다", win(38, 46, () => v3(XG, -7.4, 0)), "hot");
}
// 가열: 결정은 녹는점에서 온도가 멈추고, 비결정은 서서히 물러진다
const TMP = 1713, TSOFT = [1100, 1750];
// 같은 불꽃으로 가열 → 녹기 전까지 두 고체의 온도 상승 빠르기(HR, °C/s)는 같다
const HR = 280, TC1 = 27 + (TMP - 25) / HR, TC2 = TC1 + 2.2;
function heatC(t) { if (t < 27 || t >= 38) return [25, 0]; if (t < TC1) return [25 + HR * (t - 27), 0]; if (t < TC2) return [TMP, smooth(TC1, TC2, t)]; return [Math.min(2000, TMP + HR * (t - TC2)), 1]; }
function heatG(t) { if (t < 27 || t >= 38) return 25; return Math.min(2000, 25 + HR * (t - 27)); }
function updAmor(t, dt) {
  WT += dt;
  const f2 = t < 14 ? 1 : t < 15 ? 1 - smooth(14, 15, t) : t < 26 ? 0 : smooth(26, 27, t), f3 = t < 14.5 ? 0 : t < 15.5 ? smooth(14.5, 15.5, t) : t < 26 ? 1 : 1 - smooth(26, 26.8, t);
  // ── 2차원 그물 두 개 ──
  const [Tc, melt] = heatC(t), Tg = heatG(t), soft = smooth(TSOFT[0], TSOFT[1], Tg);
  const pos = (k, glass) => {
    const T = glass ? Tg : Tc, A = 0.04 + 0.16 * (T / 2000), q = glass ? NA.G[k] : NA.Q[k], fl = glass ? soft : melt;
    let x = q.x, y = q.y, z = q.z;
    if (!glass && melt > 0) { const g = NA.G[k]; x = lerp(x, g.x * 1.05, melt); y = lerp(y, g.y, melt); z = lerp(z, g.z, melt); }
    const w = WT * 9 + k * 1.7; x += A * Math.sin(w) + fl * 0.5 * Math.sin(WT * 0.9 + k); y += A * Math.cos(w * 1.13) + fl * 0.4 * Math.cos(WT * 0.7 + k * 1.3) - fl * 1.3 * (1 - (y + RN) / (2 * RN)) * 0.6; z += A * Math.sin(w * 0.77);
    return v3(x + (glass ? XG : XC), y, z);
  };
  const n = NA.Q.length, m = NA.E.length, P = [];
  for (let g = 0; g < 2; g++) for (let k = 0; k < n; k++) { const p = pos(k, g === 1); P.push(p); if (f2 > 0.01) NA.si.put(g * n + k, p, 0.42, COL.si); else NA.si.hide(g * n + k); }
  NA.E.forEach(([i, j], e) => {
    for (let g = 0; g < 2; g++) {
      const a = P[g * n + i], b = P[g * n + j], o = V.Center(a, b), L = V.Distance(a, b), id = g * m + e;
      const broken = L > LB * 1.32 && (g === 0 ? melt : soft) > 0.05;
      if (f2 < 0.01 || broken) { NA.o.hide(id); NA.bd.hide(2 * id); NA.bd.hide(2 * id + 1); continue; }
      NA.o.put(id, o, 0.3, COL.o); NA.bd.link(2 * id, a, o); NA.bd.link(2 * id + 1, o, b);
    }
  });
  NA.si.alpha(f2); NA.o.alpha(f2); NA.bd.alpha(f2); NA.si.flush(); NA.o.flush(); NA.bd.flush();
  // 단위 마름모와 그 복사본(결정)
  const a1 = NA.a1, a2 = NA.a2, o0 = v3(XC - 0.4, -0.55, 0.05); let u = 0;
  [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1], [1, 1], [-1, -1], [2, -1]].forEach(([i, j], c) => {
    const on = t >= 2 + c * 0.35 && t < 7 && f2 > 0.5, o = o0.add(a1.scale(i)).add(a2.scale(j)), P4 = [o, o.add(a1), o.add(a1).add(a2), o.add(a2)];
    for (let s = 0; s < 4; s++) { if (on) NA.uc.link(u, P4[s], P4[(s + 1) % 4], c ? 0.035 : 0.07); else NA.uc.hide(u); u++; }
  });
  NA.uc.flush();
  // 고리 테두리(결정·비결정에서 같은 원자들)
  let r = 0; const ron = t >= 7.5 && t < 14;
  NA.R.forEach((ids) => { for (let g = 0; g < 2; g++) for (let s = 0; s < 6; s++) { if (ron && ids.length === 6) NA.ring.link(r, P[g * n + ids[s]].add(ZF), P[g * n + ids[(s + 1) % 6]].add(ZF), 0.1); else NA.ring.hide(r); r++; } });
  NA.ring.flush();
  // ── 3차원 격자: 단위 세포를 옮겨 쌓는다 ──
  const a = NA.a, O = v3(-2 * a, -2 * a, -2 * a), rot = t > 22.5 ? (t - 22.5) * 0.35 : 0;
  NA.L3.d.m.rotation.y = rot; NA.E3.d.m.rotation.y = rot;
  NA.cells.forEach(([i, j, k], c) => {
    let ts, src; if (k > 0) { ts = 20 + 0.6 * k; src = [i, j, k - 1]; } else if (j > 0) { ts = 18 + 0.6 * j; src = [i, j - 1, 0]; } else if (i > 0) { ts = 16 + 0.6 * i; src = [i - 1, 0, 0]; } else { ts = 15; src = [0, 0, 0]; }
    const vis = f3 > 0.01 && t >= ts, s = smooth(ts, ts + 0.55, t), P0 = O.add(v3(lerp(src[0], i, s), lerp(src[1], j, s), lerp(src[2], k, s)).scale(a));
    const sc = c === 0 ? smooth(15, 15.6, t) : 1;
    for (let q = 0; q < 8; q++) { const id = c * 8 + q; if (!vis) { NA.L3.hide(id); continue; } NA.L3.put(id, P0.add(v3(q & 1, (q >> 1) & 1, (q >> 2) & 1).scale(a)), 0.36 * sc, c === 0 ? COL.hl : "#9fd0ff"); }
    const E = cubeEdges(P0, a); E.forEach(([p, q2], e) => { const id = c * 12 + e; if (vis) NA.E3.link(id, p, q2, c === 0 ? 0.06 : 0.03); else NA.E3.hide(id); });
  });
  NA.L3.alpha(f3); NA.E3.alpha(f3); NA.L3.flush(); NA.E3.flush();
  NA.tc.el.textContent = `${Math.round(Tc)} °C` + (melt > 0 && melt < 1 ? " · 녹는 중 (온도 그대로)" : melt >= 1 ? " · 액체" : "");
  NA.tg.el.textContent = `${Math.round(Tg)} °C` + (soft > 0.05 && soft < 0.97 ? " · 물러지는 중" : soft >= 0.97 ? " · 흐른다" : "");
}
function nCells(t) { let c = 0; NA.cells.forEach(([i, j, k]) => { const ts = k > 0 ? 20 + 0.6 * k : j > 0 ? 18 + 0.6 * j : i > 0 ? 16 + 0.6 * i : 15; if (t >= ts + 0.3) c++; }); return c; }
function graphAmor(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const L = 64, R = W - 16, T = 78, Bm = Hh - 60, F = "'Noto Sans KR', sans-serif";
  if (i <= 1) {
    const mx = Math.max(...NA.rC) * 1.05, A = axes(g, W, Hh, L, R, T, Bm, 0, 4, 0, mx, [[1, "1"], [2, "2"], [3, "3"], [4, "4"]], [[0, "0"]], "이웃까지의 거리 (Si–Si 결합 길이 = 1)", null);
    curve(g, (x) => NA.rC[Math.min(119, Math.round((x / 4) * 120))], 0, 4, A.X, A.Y, "#5fb8ff", 3, 240);
    curve(g, (x) => NA.rG[Math.min(119, Math.round((x / 4) * 120))], 0, 4, A.X, A.Y, "#ff9a5a", 3, 240);
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("이웃 원자가 어느 거리에 있나", 14, 26);
    g.font = `15px ${F}`; g.fillStyle = "#5fb8ff"; g.fillText("━ 결정: 정해진 거리마다 뾰족", 14, 52); g.fillStyle = "#ff9a5a"; g.fillText("━ 비결정: 가까운 이웃만 또렷", 250, 52);
  } else if (i === 2) {
    const A = axes(g, W, Hh, L, R, T, Bm, 14, 27, 0, 64, [[15, "15"], [20, "20"], [25, "25 s"]], [[0, "0"], [16, "16"], [32, "32"], [48, "48"], [64, "64"]], "시간", null);
    g.strokeStyle = "#5fb8ff"; g.lineWidth = 4; g.beginPath(); for (let k = 0; k <= 260; k++) { const x = 14 + (k / 260) * 13, y = nCells(x); k ? g.lineTo(A.X(x), A.Y(y)) : g.moveTo(A.X(x), A.Y(y)); } g.stroke();
    nowLine(g, A, t, T, Bm);
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText(`쌓은 단위 세포: ${nCells(t)}개`, 14, 26); g.font = `15px ${F}`; g.fillStyle = "#9fb3cc"; g.fillText("1 → 4(한 줄) → 16(한 층) → 64(4×4×4)", 14, 52);
  } else {
    const A = axes(g, W, Hh, L, R, T, Bm, 27, 37.5, 0, 2100, [[27, "0"], [30, "3"], [33, "6"], [36, "9"]], [[0, "0"], [1000, "1000"], [2000, "2000"]], "가열한 시간 (s)", null);
    g.fillStyle = "rgba(255,154,90,.10)"; g.fillRect(L, A.Y(TSOFT[1]), R - L, A.Y(TSOFT[0]) - A.Y(TSOFT[1]));
    g.setLineDash([7, 6]); g.strokeStyle = "#5fb8ff"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L, A.Y(TMP)); g.lineTo(R, A.Y(TMP)); g.stroke(); g.setLineDash([]);
    curve(g, (x) => heatC(x)[0], 27, 37.5, A.X, A.Y, "#5fb8ff", 4, 300); curve(g, heatG, 27, 37.5, A.X, A.Y, "#ff9a5a", 3, 300);
    if (t >= 27 && t < 38) nowLine(g, A, t, T, Bm);
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("가열 곡선 (온도 °C)", 14, 26);
    g.font = `15px ${F}`; g.fillStyle = "#5fb8ff"; g.fillText(`━ 결정: ${TMP} °C에서 멈춘다(녹는점)`, 14, 52); g.fillStyle = "#ff9a5a"; g.fillText("━ 비결정: 물러지는 구간(색 띠)", 280, 52);
  }
}
