
// ═════════════════════════ ⑤ 공유 결정과 분자 결정 ═════════════════════════
const NC = {};
const ST_C = [
  { n: "다이아몬드", t0: 0, k: "dia", d: H`탄소 원자 하나가 이웃 탄소 4개와 <b>공유 결합</b>하여 정사면체(결합각 $109.5^\circ$)를 이루고, 이것이 3차원으로 끝없이 이어진다. 결정 전체가 거대한 분자 하나와 같아서 매우 단단하고 녹는점이 높다. 자유롭게 움직이는 전자가 없어 전기가 통하지 않는다.` },
  { n: "흑연", t0: 10, k: "gra", d: H`탄소 원자 하나가 이웃 3개와 결합한 <b>육각형 그물 평면</b>이 층층이 쌓여 있다. 층 사이는 약한 힘으로만 붙어 있어 잘 미끄러진다(연필심). 결합에 쓰이지 않은 전자 하나씩이 층을 따라 움직여 <b>전기가 통한다</b>.` },
  { n: "석영(SiO₂)", t0: 20, k: "qtz", d: H`규소 하나가 산소 4개와, 산소 하나가 규소 2개와 결합한 정사면체가 꼭짓점을 나누며 3차원으로 이어진 공유 결정이다. 규소 : 산소 = 1 : 2 라서 화학식은 $\text{SiO}_2$ 이다. 단단하고 녹는점이 높다(약 1700 °C). (그림은 연결 방식만 보이도록 단순하게 그린 모형이다.)` },
  { n: "얼음", t0: 29, k: "ice", d: H`물 분자는 이웃 물 분자 4개와 <b>수소 결합</b>(점선)을 하여 사면체 방향으로 늘어선다. 그래서 육각형 고리 사이에 <b>빈 공간</b>이 많다. 얼음이 녹으면 일부 수소 결합이 끊어지며 분자가 빈 곳으로 들어가 부피가 줄어든다 — 얼음이 물에 뜨는 까닭이다.` },
  { n: "드라이아이스(CO₂)", t0: 38, k: "dry", d: H`이산화 탄소 <b>분자</b>가 면심 입방으로 늘어선 <b>분자 결정</b>이다. 분자 안의 결합은 강한 공유 결합이지만 분자 사이의 힘은 아주 약하다. 그래서 $-78.5\ ^\circ\text{C}$ 에서 액체를 거치지 않고 바로 기체가 된다(승화).` },
  { n: "네 가지 결정 비교", t0: 46, k: "cmp", d: H`입자를 묶는 힘이 무엇이냐에 따라 성질이 달라진다. 공유 결정(다이아몬드, 왼쪽)은 원자 전체가 공유 결합으로 묶여 녹는점이 아주 높고, 분자 결정(드라이아이스, 오른쪽)은 약한 분자 사이 힘으로 묶여 녹는점이 낮다. 오른쪽 그래프에서 분자·금속·이온·공유 결정 네 가지의 녹는점을 견주어 보자.` }];
const CAM_C = [[v3(0, 0, 0), 22, -Math.PI / 2 - 0.5, 1.2], [v3(0, 0, 0), 24, -Math.PI / 2 - 0.45, 1.25], [v3(0, 0, 0), 26, -Math.PI / 2 - 0.5, 1.2], [v3(0, 0, 0), 28, -Math.PI / 2 - 0.35, 1.15], [v3(0, 0, 0), 24, -Math.PI / 2 - 0.5, 1.2], [v3(0, -0.5, 0), 24, -Math.PI / 2 - 0.2, 1.25]];
function diaPts(a, nq, off) {   // 다이아몬드 격자: 1/4 단위 정수 좌표 0..nq
  const P = []; for (let i = 0; i <= nq; i++) for (let j = 0; j <= nq; j++) for (let k = 0; k <= nq; k++) {
    const ev = i % 2 === 0 && j % 2 === 0 && k % 2 === 0 && (i + j + k) % 4 === 0, od = i % 2 === 1 && j % 2 === 1 && k % 2 === 1 && (i + j + k - 3) % 4 === 0;
    if (ev || od) P.push(v3(i - nq / 2, j - nq / 2, k - nq / 2).scale(a / 4).add(off || v3(0, 0, 0)));
  }
  const E0 = []; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.abs(V.Distance(P[i], P[j]) - (RT3 * a) / 4) < 0.02) E0.push([i, j]);
  // 결합이 하나도 없는 원자(덩어리 모서리에 홀로 떠 있는 점)는 뺀다
  const deg = P.map(() => 0); E0.forEach(([i, j]) => { deg[i]++; deg[j]++; });
  const map = [], Q = []; P.forEach((p, k) => { if (deg[k] > 0) { map[k] = Q.length; Q.push(p); } });
  return { P: Q, E: E0.map(([i, j]) => [map[i], map[j]]) };
}
function dryPts(a, n, off) {
  const M = [], dirs = { "000": [1, 1, 1], "110": [1, -1, -1], "101": [-1, 1, -1], "011": [-1, -1, 1] };
  for (let i = 0; i <= 2 * n; i++) for (let j = 0; j <= 2 * n; j++) for (let k = 0; k <= 2 * n; k++) { if ((i + j + k) % 2) continue; const d = dirs[`${i % 2}${j % 2}${k % 2}`]; M.push({ p: v3(i - n, j - n, k - n).scale(a / 2).add(off || v3(0, 0, 0)), d: v3(...d).normalize() }); }
  return M;
}
function iceGen() {
  const d = 2.76, b = 0.9428 * d, a1 = v3(RT3 * b, 0, 0), a2 = v3((RT3 * b) / 2, 0, 1.5 * b), N = [], RHc = 7.2;
  for (let l = 0; l < 3; l++) for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) for (const s of [0, 1]) {
    const h = a1.scale(i).add(a2.scale(j)).add(v3(0, 0, s ? b : 0)).add(v3(-1.2, 0, -1.3)); if (Math.hypot(h.x, h.z) > RHc) continue;
    const lower = l % 2 === 0 ? s === 1 : s === 0, y = l * ((4 * d) / 3) + (lower ? 0 : d / 3) - 1.6 * d; N.push(v3(h.x, y, h.z));
  }
  const E = []; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) if (Math.abs(V.Distance(N[i], N[j]) - d) < 0.03) E.push([i, j]);
  // 얼음 규칙: 분자마다 수소 2개(주는 결합 2개)
  seed = 5; const o = E.map(() => (rnd() < 0.5 ? 0 : 1)), deg = new Int32Array(N.length), adj = N.map(() => []);
  E.forEach(([i, j], e) => { deg[i]++; deg[j]++; adj[i].push(e); adj[j].push(e); });
  const don = (v) => adj[v].filter((e) => (o[e] === 0 ? E[e][0] : E[e][1]) === v).length;
  for (let it = 0; it < 40000; it++) {
    const v = Math.floor(rnd() * N.length), dn = don(v), dg = deg[v]; let want = 0;
    if (dn > 2) want = -1; else if (dg - dn > 2) want = 1; else continue;
    const cand = adj[v].filter((e) => ((o[e] === 0 ? E[e][0] : E[e][1]) === v) === (want < 0)); const e = cand[Math.floor(rnd() * cand.length)]; o[e] ^= 1;
  }
  // 가장자리 분자: 잘린 결합 방향(사면체 방향)으로 남은 수소를 붙여 분자마다 H 2개를 맞춘다
  const dirs = (v) => adj[v].map((e) => N[E[e][0] === v ? E[e][1] : E[e][0]].subtract(N[v]).normalize());
  const full = []; for (let v = 0; v < N.length; v++) if (deg[v] === 4) full.push(dirs(v));
  const X = [];
  for (let v = 0; v < N.length; v++) {
    let need = 2 - don(v); if (need <= 0 || deg[v] >= 4) continue;
    const have = dirs(v), set = full.find((D) => have.every((h) => D.some((q) => V.Dot(q, h) > 0.97)));
    if (!set) continue;
    set.filter((q) => !have.some((h) => V.Dot(q, h) > 0.97)).forEach((q) => { if (need-- > 0) X.push([v, q]); });
  }
  return { N, E, o, d, X };
}
function disposeC() { dropObjs(NC.objs); NC.objs = []; clearTagsOf(NC.tg); NC.tg = []; }
function molSet(M, info) { const at = new Atoms(M.length * 3, info, 22), st = new Sticks(M.length * 2, "#c9d2de", 0.13, true); NC.objs.push(at, st); return { at, st, M }; }
function drawMol(S, k, p, d, rot) {
  const dd = rot ? d.applyRotationQuaternion(rot) : d, o1 = p.add(dd.scale(1.16)), o2 = p.subtract(dd.scale(1.16));
  S.at.put(3 * k, p, 0.42, COL.c); S.at.put(3 * k + 1, o1, 0.55, COL.o); S.at.put(3 * k + 2, o2, 0.55, COL.o); S.st.link(2 * k, p, o1); S.st.link(2 * k + 1, p, o2);
}
function setupC(key) {
  disposeC(); NC.key = key; const o = NC.objs, tg = NC.tg;
  if (key === "dia" || key === "cmp") {
    const off = key === "cmp" ? v3(-8.5, 0, 0) : v3(0, 0, 0), G = diaPts(3.57, key === "cmp" ? 4 : 8, off); NC.dia = G;
    const at = new Atoms(G.P.length, INFO.C, 28), st = new Sticks(G.E.length, "#aeb8c8", 0.14, true); o.push(at, st);
    G.P.forEach((p, k) => at.put(k, p, 0.42, COL.c)); G.E.forEach(([i, j], k) => st.link(k, G.P[i], G.P[j])); at.flush(); st.flush();
    o.push(edgeSet(cubeEdges(off.add(v3(-3.57 / 2, -3.57 / 2, -3.57 / 2)), 3.57), "#5fe0ff", 0.04));
    if (key === "dia") {
      const ci = pick(G.P, (p, k) => p.length() + (G.E.filter(([a, b]) => a === k || b === k).length < 4 ? 99 : 0)), nb = G.E.filter(([a, b]) => a === ci || b === ci).map(([a, b]) => (a === ci ? b : a));
      o.push(hullMesh(nb.map((j) => G.P[j]), COL.hl, 0.25)); at.put(ci, G.P[ci], 0.5, COL.hl); nb.forEach((j) => at.put(j, G.P[j], 0.47, COL.nb)); at.flush();
      tg.push(tag("정사면체: 결합각 109.5°", G.P[ci].add(v3(0, 2.6, 0)), "hot"));
    } else tg.push(tag("공유 결정: 다이아몬드", off.add(v3(0, -4.6, 0)), "val"));
  }
  if (key === "gra") {
    const cc = 1.42, a1 = v3(RT3 * cc, 0, 0), a2 = v3((RT3 * cc) / 2, 0, 1.5 * cc), P = [], L = [];
    for (let l = 0; l < 3; l++) for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) for (const s of [0, 1]) { const h = a1.scale(i).add(a2.scale(j)).add(v3(0, 0, s * cc + (l % 2) * cc)).add(v3(-0.6, 0, -0.9)); if (Math.hypot(h.x, h.z * 1.15) > 6.6) continue; P.push(v3(h.x, (l - 1) * 3.35, h.z)); L.push(l); }
    const E = []; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (L[i] === L[j] && Math.abs(V.Distance(P[i], P[j]) - cc) < 0.02) E.push([i, j]);
    NC.gra = { P, L, E }; NC.gat = new Atoms(P.length, INFO.C, 22); NC.gst = new Sticks(E.length, "#aeb8c8", 0.12, true); NC.gel = new Atoms(90, INFO.pi, 10, 0.9); o.push(NC.gat, NC.gst, NC.gel);
    tg.push(tag("층 사이: 약한 힘 (3.35 Å)", v3(7.8, 1.7, 0), "hot")); tg.push(tag("전자가 층을 따라 움직인다 → 전기가 통한다", v3(0, -6.2, 0), "hot")); tg.push(tag("층이 미끄러진다", v3(-7.5, 4.6, 0), "dim"));
  }
  if (key === "qtz") {
    const a = 7.16, G = diaPts(a, 6), si = new Atoms(G.P.length, INFO.Si, 28), ox = new Atoms(G.E.length, INFO.O, 24), st = new Sticks(2 * G.E.length, "#c9d2de", 0.13, true); o.push(si, ox, st);
    G.P.forEach((p, k) => si.put(k, p, 0.62, COL.si)); G.E.forEach(([i, j], k) => { const m = V.Center(G.P[i], G.P[j]); ox.put(k, m, 0.5, COL.o); st.link(2 * k, G.P[i], m); st.link(2 * k + 1, m, G.P[j]); }); si.flush(); ox.flush(); st.flush();
    G.P.forEach((p, k) => { const nb = G.E.filter(([x, y]) => x === k || y === k); if (nb.length === 4 && p.length() < 5) o.push(hullMesh(nb.map(([x, y]) => V.Center(G.P[x], G.P[y])), "#ffcf8a", 0.16)); });
    tg.push(tag("SiO₄ 정사면체", v3(0, 2.2, 0), "hot"));
  }
  if (key === "ice") {
    const G = iceGen(); NC.ice = G; const ox = new Atoms(G.N.length, INFO.Ow, 24), hy = new Atoms(G.E.length + G.X.length, INFO.H, 16), st = new Sticks(G.E.length + G.X.length, "#e8edf5", 0.11, true), hb = new Sticks(G.E.length, "#7fd8ff", 0.05, false); o.push(ox, hy, st, hb);
    hb.mat.alpha = 0.55; G.N.forEach((p, k) => ox.put(k, p, 0.6, COL.o));
    G.E.forEach(([i, j], e) => { const dn = G.o[e] === 0 ? i : j, ac = G.o[e] === 0 ? j : i, dir = G.N[ac].subtract(G.N[dn]).normalize(), h = G.N[dn].add(dir.scale(0.97)); hy.put(e, h, 0.3, COL.h); st.link(e, G.N[dn], h); hb.link(e, h.add(dir.scale(0.32)), G.N[ac].subtract(dir.scale(0.62))); });
    G.X.forEach(([v, q], k) => { const h = G.N[v].add(q.scale(0.97)), id = G.E.length + k; hy.put(id, h, 0.3, COL.h); st.link(id, G.N[v], h); });
    ox.flush(); hy.flush(); st.flush(); hb.flush();
    tg.push(tag("육각형 고리 · 빈 공간", v3(0, 5.7, 0), "hot")); tg.push(tag("수소 결합 (점선)", v3(6.8, -2.5, 0), "dim"));
  }
  if (key === "dry" || key === "cmp") {
    const off = key === "cmp" ? v3(8.5, 0, 0) : v3(0, 0, 0), M = dryPts(5.62, key === "cmp" ? 1 : 2, off.add(v3(0, 0, 0))); NC.dry = molSet(M, INFO.CO2); NC.dryOff = off;
    o.push(edgeSet(cubeEdges(off.add(v3(-5.62 / 2, -5.62 / 2, -5.62 / 2)), 5.62), "#5fe0ff", 0.04));
    if (key === "dry") { tg.push(tag("분자 사이: 약한 힘", v3(0, 7.6, 0), "hot")); NC.subT = tag("승화: 표면의 분자부터 떨어져 나간다", () => (TL.t > 42.5 && TL.t < 46 ? v3(0, -7.6, 0) : null), "hot"); tg.push(NC.subT); }
    else tg.push(tag("분자 결정: 드라이아이스", off.add(v3(0, -4.6, 0)), "val"));
  }
}
function buildCov() { sweep(); setGlow(); for (const k in NC) delete NC[k]; NC.objs = []; NC.tg = []; NC.key = ""; }
function updCov(t, dt) {
  WT += dt; const i = stageIdx(t), key = ST_C[i].k; if (key !== NC.key) setupC(key);
  if (key === "gra") {
    const G = NC.gra, sl = 0.9 * Math.sin(WT * 0.6), pos = (k) => (G.L[k] === 2 ? G.P[k].add(v3(sl, 0, 0)) : G.P[k]);
    G.P.forEach((p, k) => NC.gat.put(k, pos(k), 0.36, COL.c)); G.E.forEach(([a, b], k) => NC.gst.link(k, pos(a), pos(b))); NC.gat.flush(); NC.gst.flush();
    for (let k = 0; k < 90; k++) { const l = k % 3, x = ((hsh(k, 1) * 12 + WT * (1.2 + hsh(k) * 0.6)) % 12) - 6, z = (hsh(k, 4) - 0.5) * 10 * Math.sqrt(Math.max(0, 1 - (x / 6.6) ** 2)); NC.gel.put(k, v3(x + (l === 2 ? sl : 0), (l - 1) * 3.35 + (k % 2 ? 0.55 : -0.55), z), 0.16, COL.e); }
    NC.gel.flush();
  }
  if (key === "dry" || key === "cmp") {
    const S = NC.dry, M = S.M, off = NC.dryOff, tau = key === "dry" ? t - 38 : -1, dmax = Math.max(...M.map((m) => V.Distance(m.p, off)));
    M.forEach((m, k) => {
      const r = m.p.subtract(off), dl = r.length(), ts = 4.5 + 3.2 * (1 - dl / dmax) + 0.6 * hsh(k), go = tau > ts ? tau - ts : 0, jit = 0.06 * Math.sin(WT * 8 + k);
      let p = m.p.add(v3(jit, jit * 0.7, -jit)); let rot = null;
      if (go > 0) { const dir = (dl > 0.1 ? r.normalize() : v3(0, 1, 0)).add(v3(hsh(k, 2) - 0.5, hsh(k, 3) - 0.5, hsh(k, 5) - 0.5).scale(0.8)).normalize(); p = p.add(dir.scale(go * go * 2.2 + go * 2)); rot = B.Quaternion.RotationAxis(v3(hsh(k, 6), 1, hsh(k, 7)).normalize(), go * 3); }
      if (go > 4) { S.at.hide(3 * k); S.at.hide(3 * k + 1); S.at.hide(3 * k + 2); S.st.hide(2 * k); S.st.hide(2 * k + 1); return; }
      drawMol(S, k, p, m.d, rot);
    });
    S.at.flush(); S.st.flush();
  }
}
const MPT = [["드라이아이스", 195, "#7fb6ff", "dry"], ["얼음", 273, "#7fb6ff", "ice"], ["나트륨", 371, "#b8c4d4", null], ["염화 나트륨", 1074, "#4fdc6a", null], ["구리", 1358, "#b8c4d4", null], ["석영", 1986, "#ffb36b", "qtz"], ["텅스텐", 3695, "#b8c4d4", null], ["다이아몬드", 3820, "#ffb36b", "dia"], ["흑연", 3900, "#ffb36b", "gra"]];
function graphCov(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh); const F = "'Noto Sans KR', sans-serif";
  const L = 130, R = W - 70, T = 72, rowH = (Hh - T - 50) / MPT.length, lx = (K) => L + ((R - L) * (Math.log10(K) - 2)) / (Math.log10(5000) - 2);
  g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("녹는점 (절대 온도, 눈금은 10배씩)", 14, 26);
  g.font = `14px ${F}`; [["#7fb6ff", "분자"], ["#b8c4d4", "금속"], ["#4fdc6a", "이온"], ["#ffb36b", "공유"]].forEach(([c, n], q) => { g.fillStyle = c; g.fillText(`■ ${n} 결정`, 14 + q * 100, 52); });
  [100, 1000].forEach((K) => { g.strokeStyle = "rgba(255,255,255,.12)"; g.beginPath(); g.moveTo(lx(K), T - 6); g.lineTo(lx(K), Hh - 40); g.stroke(); g.fillStyle = "#7c8ea4"; g.font = `14px ${F}`; g.textAlign = "center"; g.fillText(`${K} K`, lx(K), Hh - 20); g.textAlign = "left"; });
  MPT.forEach(([n, K, c, k], q) => {
    const y = T + q * rowH, on = ST_C[i].k === k || (ST_C[i].k === "cmp" && (k === "dia" || k === "dry")); g.globalAlpha = on || ST_C[i].k === "cmp" ? 1 : 0.55;
    g.fillStyle = c; g.fillRect(L, y + 4, lx(K) - L, rowH - 10); g.font = `${on ? "bold " : ""}15px ${F}`; g.fillStyle = on ? "#ffd24a" : "#dfe8f5"; g.textAlign = "right"; g.fillText(n, L - 8, y + rowH / 2 + 4); g.textAlign = "left";
    g.fillStyle = "#9fb3cc"; g.font = `13px ${F}`; g.fillText(`${Math.round(K - 273)} °C${k === "dry" ? " (승화)" : k === "gra" || k === "dia" ? "*" : ""}`, lx(K) + 6, y + rowH / 2 + 4); g.globalAlpha = 1;
  });
}
