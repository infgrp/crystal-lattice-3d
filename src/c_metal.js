
// ═════════════════════════ ② 금속 결정과 단위 세포 ═════════════════════════
const NM = { mode: "auto" };
const LAT = {
  SC: { n: "단순 입방", a: 2, basis: [[0, 0, 0]], cn: 6, per: 1, pf: 52.4, cen: [1, 1, 1], ex: "폴로늄(Po)", line: [[0, 0, 0], [1, 0, 0]], rel: H`a = 2r` },
  BCC: { n: "체심 입방", a: 4 / RT3, basis: [[0, 0, 0], [0.5, 0.5, 0.5]], cn: 8, per: 2, pf: 68.0, cen: [0.5, 0.5, 0.5], ex: "Na, K, Fe, Cr, W", line: [[0, 0, 0], [1, 1, 1]], rel: H`\sqrt3\,a = 4r` },
  FCC: { n: "면심 입방", a: 2 * RT2, basis: [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]], cn: 12, per: 4, pf: 74.0, cen: [1, 1, 1], ex: "Al, Cu, Ag, Au, Ni", line: [[0, 0, 0], [1, 1, 0]], rel: H`\sqrt2\,a = 4r` } };
const ST_M = [
  { n: "단순 입방", t0: 0, k: "SC", d: H`정육면체의 <b>꼭짓점</b>에만 원자가 있다. 공을 키우면 모서리를 따라 이웃과 맞닿는다. 단위 세포를 잘라 보면 꼭짓점 원자는 $\tfrac18$ 씩만 들어 있어 $8 \times \tfrac18 = 1$ 개. 한 원자에 맞닿은 이웃(<b>배위수</b>)은 6개이다.` },
  { n: "체심 입방", t0: 11, k: "BCC", d: H`꼭짓점과 <b>정육면체 한가운데</b>에 원자가 있다. 가운데 원자는 통째로 들어 있어 $8 \times \tfrac18 + 1 = 2$ 개. 가운데 원자는 꼭짓점 8개와 맞닿는다(배위수 8). 나트륨, 칼륨, 철이 이 구조이다.` },
  { n: "면심 입방", t0: 22, k: "FCC", d: H`꼭짓점과 <b>여섯 면의 한가운데</b>에 원자가 있다. 면의 원자는 반쪽씩 들어 있어 $8 \times \tfrac18 + 6 \times \tfrac12 = 4$ 개. 한 원자에 이웃 12개가 맞닿는다(배위수 12). 알루미늄, 구리, 은, 금이 이 구조이다.` },
  { n: "a와 r의 관계", t0: 33, k: "trio", d: H`원자가 실제로 맞닿는 방향(노란 선)을 찾으면 한 변의 길이 $a$ 와 원자 반지름 $r$ 의 관계가 나온다. 단순 입방은 <b>모서리</b>, 체심 입방은 <b>몸 대각선</b>, 면심 입방은 <b>면 대각선</b>을 따라 맞닿는다.` },
  { n: "공간을 채우는 비율", t0: 41, k: "trio", d: H`단위 세포의 부피 중 원자가 차지하는 비율(<b>충전율</b>)을 비교한다. 단순 입방 52%, 체심 입방 68%, 면심 입방 74%. 배위수가 클수록 더 빽빽하다 — 면심 입방은 공을 가장 빽빽하게 쌓은 구조이다.` }];
const CAM_M = [[v3(0.6, 0, 0), 19, -Math.PI / 2 - 0.55, 1.15], [v3(0.6, 0, 0), 20, -Math.PI / 2 - 0.55, 1.15], [v3(0.6, 0, 0), 23, -Math.PI / 2 - 0.55, 1.15], [v3(0, -0.8, 0), 25, -Math.PI / 2 - 0.3, 1.2], [v3(0, -0.8, 0), 25, -Math.PI / 2 - 0.3, 1.2]];
const TRX = { SC: -9, BCC: 0, FCC: 9.4 };
function latPts(L) {   // 3×3×3 세포 덩어리의 격자점(세포 좌표)
  const P = [], seen = new Set();
  for (let i = -1; i <= 2; i++) for (let j = -1; j <= 2; j++) for (let k = -1; k <= 2; k++) for (const b of L.basis) {
    const u = [i + b[0], j + b[1], k + b[2]]; if (u.some((x) => x < -1.001 || x > 2.001)) continue; const key = u.join(","); if (seen.has(key)) continue; seen.add(key); P.push(u);
  }
  return P;
}
const inCell = (u) => u.every((x) => x > -0.001 && x < 1.001);
function cellAtoms(L) { return latPts(L).filter(inCell); }
function disposeM() { dropObjs(NM.objs); NM.objs = []; clearTagsOf(NM.tg); NM.tg = []; }
function clearTagsOf(list) { (list || []).forEach((t) => { t.el.remove(); tags = tags.filter((x) => x !== t); }); }
function setupM(key) {
  disposeM(); NM.key = key; const o = NM.objs, tg = NM.tg;
  if (key !== "trio") {
    const L = LAT[key], a = L.a, U = latPts(L), P = U.map((u) => v3(u[0] - 0.5, u[1] - 0.5, u[2] - 0.5).scale(a));
    NM.U = U; NM.P = P; NM.inc = U.map(inCell); NM.L = L;
    NM.at = new Atoms(P.length, INFO.metal, 28); o.push(NM.at);
    const dnn = key === "SC" ? a : key === "BCC" ? (RT3 * a) / 2 : a / RT2, pr = [];
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.abs(V.Distance(P[i], P[j]) - dnn) < 0.02) pr.push([i, j]);
    NM.pr = pr; NM.bd = new Sticks(pr.length, "#8a97ab", 0.1, true); o.push(NM.bd);
    NM.ci = P.findIndex((p, i) => U[i].every((x, k) => Math.abs(x - L.cen[k]) < 0.01)); NM.nb = near(P, NM.ci, dnn, 0.02);
    NM.cnS = new Sticks(NM.nb.length, COL.hl, 0.09, false); NM.nb.forEach((j, q) => NM.cnS.link(q, P[NM.ci], P[j])); NM.cnS.flush(); o.push(NM.cnS);
    o.push(edgeSet(cubeEdges(v3(-a / 2, -a / 2, -a / 2), a), "#5fe0ff", 0.05));
    const cm = solidMat(COL.cu, { e: 0.12, s: 0.7, p: 80 }); NM.cut = [];
    U.forEach((u, i) => { if (!NM.inc[i]) return; const m = capPiece(P[i], 1, sideOf(u), cm, INFO.piece); m.setEnabled(false); NM.cut.push(m); o.push(m); });
    const pick1 = (f) => P.findIndex((p, i) => NM.inc[i] && f(U[i]));
    const ic = pick1((u) => u.every((x) => x < 0.01)); tg.push(tag("꼭짓점: ⅛", () => (NM.cutOn ? P[ic].add(v3(0.4, 0.4, 0.4)) : null), "hot"));
    if (key === "FCC") { const iff = pick1((u) => Math.abs(u[0] - 0.5) < 0.01 && Math.abs(u[1] - 0.5) < 0.01 && u[2] < 0.01); tg.push(tag("면: ½", () => (NM.cutOn ? P[iff].add(v3(0, 0, -1.3)) : null), "hot")); }
    if (key === "BCC") tg.push(tag("가운데: 1", () => (NM.cutOn ? v3(0, 0, 0) : null), "hot"));
    tg.push(tag(`배위수 ${L.cn}`, () => (NM.cnOn ? P[NM.ci].add(v3(0, 1.6, 0)) : null), "hot"));
  } else {
    NM.trio = {};
    for (const k of ["SC", "BCC", "FCC"]) {
      const L = LAT[k], a = L.a, c = v3(TRX[k], 0, 0), A = cellAtoms(L), P = A.map((u) => c.add(v3(u[0] - 0.5, u[1] - 0.5, u[2] - 0.5).scale(a)));
      o.push(edgeSet(cubeEdges(c.add(v3(-a / 2, -a / 2, -a / 2)), a), "#5fe0ff", 0.05));
      const onLine = (u) => { const [p, q] = L.line, d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], w = [u[0] - p[0], u[1] - p[1], u[2] - p[2]], tt = (w[0] * d[0] + w[1] * d[1] + w[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2); return tt > -0.01 && tt < 1.01 && Math.hypot(w[0] - tt * d[0], w[1] - tt * d[1], w[2] - tt * d[2]) < 0.01; };
      const glass = solidMat(COL.metal, { e: 0.18, s: 0.5, a: 0.22 }), solid = solidMat(COL.cu, { e: 0.12, s: 0.7, p: 80 });
      const full = A.map((u, i) => { const m = ball(2, P[i], onLine(u) ? solid : glass, INFO.metal, 40); noGlow(m); o.push(m); return m; });
      const cut = A.map((u, i) => { const m = capPiece(P[i], 1, sideOf(u), solid, INFO.piece); o.push(m); return m; });
      const p0 = c.add(v3(L.line[0][0] - 0.5, L.line[0][1] - 0.5, L.line[0][2] - 0.5).scale(a)), p1 = c.add(v3(L.line[1][0] - 0.5, L.line[1][1] - 0.5, L.line[1][2] - 0.5).scale(a));
      const ln = new Sticks(1, COL.hl, 0.08, false); ln.link(0, p0, p1); ln.flush(); o.push(ln);
      NM.trio[k] = { full, cut, ln };
      tg.push(tag(`${L.n}<br>$${L.rel}$`, () => (TL.t < 41 ? c.add(v3(0, -a / 2 - 2.3, 0)) : null), "val"));
      tg.push(tag(`${L.n} · ${L.pf}%`, () => (TL.t >= 41 ? c.add(v3(0, -a / 2 - 2.0, 0)) : null), "val"));
    }
  }
}
function buildMetal() { sweep(); setGlow(); for (const k in NM) if (k !== "mode") delete NM[k]; NM.objs = []; NM.tg = []; NM.key = ""; }
function tauM(t, i) { const s = ST_M[i]; if (NM.mode === "auto") return t - s.t0; return { ball: 1.5, fill: 4.9, cut: 7.5, cn: 10 }[NM.mode]; }
function updMetal(t, dt) {
  WT += dt; const i = stageIdx(t), key = ST_M[i].k; if (key !== NM.key) setupM(key);
  if (key === "trio") { const cut = t >= 41; for (const k in NM.trio) { const o = NM.trio[k]; o.full.forEach((m) => m.setEnabled(!cut)); o.cut.forEach((m) => m.setEnabled(cut)); o.ln.d.m.setEnabled(!cut); } return; }
  const tau = tauM(t, i), U = NM.U, P = NM.P;
  const R = tau < 3 ? 0.4 : tau < 5 ? lerp(0.4, 0.995, smooth(3, 5, tau)) : tau < 8.6 ? 0.995 : 0.4;
  const stA = tau < 3 ? 1 : tau < 4.5 ? 1 - smooth(3, 4.5, tau) : 0, outOn = tau < 5.2 || tau >= 8.6, cut = tau >= 5.9 && tau < 8.6, cn = tau >= 8.6;
  NM.cutOn = cut; NM.cnOn = cn;
  // 잘라 보기: 단위 세포 하나만 남으므로 카메라를 가까이 당긴다
  if (cut !== NM.zoom) { NM.zoom = cut; const c = CAM_M[i]; if (cut) camTo(v3(0, 0, 0), fitR(c[1] * 0.5), c[2], c[3], 900); else if (NM.zoomed) camFit(c, 900); NM.zoomed = true; }
  P.forEach((p, k) => {
    const inc = NM.inc[k]; if (cut || (!outOn && !inc) || (tau >= 5.2 && tau < 5.9 && !inc)) { NM.at.hide(k); return; }
    let c = inc ? COL.cu : COL.metal; if (cn) c = k === NM.ci ? COL.hl : NM.nb.includes(k) ? COL.nb : "#3b475a";
    NM.at.put(k, p, cn && (k === NM.ci || NM.nb.includes(k)) ? 0.5 : R, c);
  });
  NM.at.flush();
  NM.pr.forEach(([a, b], k) => { if (stA > 0.01 && !cn) NM.bd.link(k, P[a], P[b], 0.1 * stA); else NM.bd.hide(k); }); NM.bd.flush();
  NM.cnS.d.m.setEnabled(cn); NM.cut.forEach((m) => m.setEnabled(cut));
}
function graphMetal(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh); const F = "'Noto Sans KR', sans-serif";
  if (i <= 2) {
    const L = LAT[ST_M[i].k], rows = [["꼭짓점", 8, 1 / 8, "⅛"], ["면 가운데", L.basis.length === 4 ? 6 : 0, 1 / 2, "½"], ["몸 가운데", L.basis.length === 2 ? 1 : 0, 1, "1"]];
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText(`${L.n}: 단위 세포 속 원자 수`, 14, 28);
    const x0 = 150, unit = 70; let y = 80, tot = 0;
    rows.forEach(([nm, n, f, fs]) => {
      g.font = `16px ${F}`; g.fillStyle = n ? "#dfe8f5" : "#56657a"; g.textAlign = "right"; g.fillText(nm, x0 - 12, y + 22); g.textAlign = "left";
      for (let q = 0; q < n; q++) { const cx = x0 + 14 + (q % 8) * 27, cy = y + 16; g.fillStyle = "rgba(224,151,90,.25)"; g.beginPath(); g.arc(cx, cy, 12, 0, 2 * Math.PI); g.fill(); g.fillStyle = "#e0975a"; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 12, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * f); g.closePath(); g.fill(); }
      g.fillStyle = n ? "#ffd24a" : "#56657a"; g.font = `17px ${F}`; g.fillText(n ? `${n} × ${fs} = ${n * f}` : "없음", x0 + 236, y + 22); tot += n * f; y += 58;
    });
    g.fillStyle = "#e0975a"; g.fillRect(x0, y + 10, unit * tot, 26); for (let q = 1; q < tot; q++) { g.fillStyle = "#0b1220"; g.fillRect(x0 + unit * q - 1, y + 10, 2, 26); }
    g.font = `18px ${F}`; g.fillStyle = "#dfe8f5"; g.textAlign = "right"; g.fillText("합계", x0 - 12, y + 29); g.textAlign = "left"; g.fillText(`${tot}개`, x0 + unit * tot + 10, y + 29);
    g.font = `17px ${F}`; g.fillStyle = "#5fe0ff"; g.fillText(`배위수(맞닿은 이웃): ${L.cn}`, 14, Hh - 46); g.fillStyle = "#9fb3cc"; g.fillText(`예: ${L.ex}`, 14, Hh - 18);
  } else if (i === 3) {
    const L0 = 64, R = W - 16, T = 78, Bm = Hh - 60, A = axes(g, W, Hh, L0, R, T, Bm, 0, 3, 0, 3, [], [[0, "0"], [1, "r"], [2, "2r"], [3, "3r"]], null, null);
    [["SC", "a = 2r", 2], ["BCC", "a = 4r/√3", 4 / RT3], ["FCC", "a = 2√2 r", 2 * RT2]].forEach(([k, s, v], q) => { const L = LAT[k], x = A.X(q + 0.2), w = A.X(q + 0.8) - x; g.fillStyle = "#b88a6a"; g.fillRect(x, A.Y(v), w, A.Y(0) - A.Y(v)); g.fillStyle = "#fff"; g.font = `17px ${F}`; g.textAlign = "center"; g.fillText(`${v.toFixed(2)}r`, x + w / 2, A.Y(v) - 30); g.fillStyle = "#ffd24a"; g.font = `15px ${F}`; g.fillText(s, x + w / 2, A.Y(v) - 10); g.fillStyle = "#9fb3cc"; g.font = `16px ${F}`; g.fillText(L.n, x + w / 2, Bm + 28); g.textAlign = "left"; });
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("한 변의 길이 a (원자 반지름 r 기준)", 14, 26); g.font = `15px ${F}`; g.fillStyle = "#9fb3cc"; g.fillText("맞닿는 방향: 모서리 · 몸 대각선 · 면 대각선", 14, 52);
  } else {
    const L0 = 64, R = W - 16, T = 78, Bm = Hh - 60, A = axes(g, W, Hh, L0, R, T, Bm, 0, 3, 0, 100, [], [[0, "0"], [25, "25"], [50, "50"], [74, "74"], [100, "100%"]], null, null);
    ["SC", "BCC", "FCC"].forEach((k, q) => { const L = LAT[k], x = A.X(q + 0.2), w = A.X(q + 0.8) - x; g.fillStyle = q === 2 ? "#e0975a" : "#b88a6a"; g.fillRect(x, A.Y(L.pf), w, A.Y(0) - A.Y(L.pf)); g.fillStyle = "#fff"; g.font = `18px ${F}`; g.textAlign = "center"; g.fillText(`${L.pf}%`, x + w / 2, A.Y(L.pf) - 10); g.fillStyle = "#9fb3cc"; g.font = `16px ${F}`; g.fillText(`${L.n} (${L.cn})`, x + w / 2, Bm + 28); g.textAlign = "left"; });
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("충전율: 원자가 차지하는 부피의 비율", 14, 26); g.font = `15px ${F}`; g.fillStyle = "#9fb3cc"; g.fillText("괄호 안은 배위수", 14, 52);
  }
}
function bindMetal() { $("panel").querySelectorAll("[data-mode]").forEach((b) => { b.classList.toggle("on", b.dataset.mode === NM.mode); b.onclick = () => { NM.mode = b.dataset.mode; $("panel").querySelectorAll("[data-mode]").forEach((x) => x.classList.toggle("on", x.dataset.mode === NM.mode)); if (NM.mode !== "auto") setPlay(false); lastT = -1; }; }); }
