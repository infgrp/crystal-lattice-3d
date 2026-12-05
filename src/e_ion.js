
// ═════════════════════════ ④ 이온 결정 ═════════════════════════
const NI = { mode: "auto" };
const ION = {
  NaCl: { n: "염화 나트륨", a: 5.64, cells: 2, cen: [1.5, 1, 1], cat: ["Na", COL.na, 1.02, "Na⁺"], an: ["Cl", COL.cl, 1.81, "Cl⁻"], cn: [6, 6], per: [4, 4],
    basis: [[1, 0, 0, 0], [1, 0.5, 0.5, 0], [1, 0.5, 0, 0.5], [1, 0, 0.5, 0.5], [0, 0.5, 0, 0], [0, 0, 0.5, 0], [0, 0, 0, 0.5], [0, 0.5, 0.5, 0.5]], ratio: 0.56 },
  CsCl: { n: "염화 세슘", a: 4.12, cells: 3, cen: [1.5, 1.5, 1.5], cat: ["Cs", COL.cs, 1.74, "Cs⁺"], an: ["Cl", COL.cl, 1.81, "Cl⁻"], cn: [8, 8], per: [1, 1],
    basis: [[1, 0, 0, 0], [0, 0.5, 0.5, 0.5]], ratio: 0.96 },
  CaF2: { n: "플루오린화 칼슘(형석)", a: 5.46, cells: 2, cen: [1, 1, 1], cat: ["Ca", COL.ca, 1.12, "Ca²⁺"], an: ["F", COL.f, 1.31, "F⁻"], cn: [8, 4], per: [4, 8],
    basis: [[0, 0, 0, 0], [0, 0.5, 0.5, 0], [0, 0.5, 0, 0.5], [0, 0, 0.5, 0.5], ...[0.25, 0.75].flatMap((x) => [0.25, 0.75].flatMap((y) => [0.25, 0.75].map((z) => [1, x, y, z])))], ratio: 0.85 } };
const ST_I = [
  { n: "염화 나트륨(NaCl)", t0: 0, k: "NaCl", d: H`양이온 $\text{Na}^+$(보라)와 음이온 $\text{Cl}^-$(초록)이 정전기적 인력으로 번갈아 쌓인다. 단위 세포를 잘라 세면 $\text{Cl}^-$ 는 $8\times\tfrac18 + 6\times\tfrac12 = 4$, $\text{Na}^+$ 는 $12\times\tfrac14 + 1 = 4$ — 개수비 1 : 1. 이온 하나를 반대 이온 6개가 둘러싼다(6 : 6).` },
  { n: "염화 세슘(CsCl)", t0: 11, k: "CsCl", d: H`$\text{Cs}^+$ 는 $\text{Na}^+$ 보다 훨씬 커서 반대 이온 <b>8개</b>까지 둘러쌀 수 있다. 꼭짓점의 $\text{Cl}^-$ $8\times\tfrac18 = 1$ 개, 가운데 $\text{Cs}^+$ 1개(8 : 8). 겉보기에 체심 입방 같지만 두 이온이 달라 <b>단순 입방 두 개가 겹친 것</b>이다.` },
  { n: "형석(CaF₂)", t0: 22, k: "CaF2", d: H`$\text{Ca}^{2+}$ 가 면심 입방으로 늘어서고, 그 사이의 사면체 구멍 8개에 모두 $\text{F}^-$ 가 들어 있다. 단위 세포 속 $\text{Ca}^{2+}$ 4개, $\text{F}^-$ 8개 → 1 : 2, 그래서 화학식이 $\text{CaF}_2$ 이다. $\text{Ca}^{2+}$ 는 $\text{F}^-$ 8개, $\text{F}^-$ 는 $\text{Ca}^{2+}$ 4개와 맞닿는다(8 : 4).` },
  { n: "부서짐과 펴짐", t0: 33, k: "slab", d: H`힘을 주어 층을 한 칸 밀어 본다. <b>이온 결정</b>은 같은 전하를 띤 이온끼리 마주 보게 되어 서로 밀어내고 <b>쪼개진다</b>(부서지기 쉽다). <b>금속</b>은 자유 전자가 양이온 사이를 메우고 있어 층이 미끄러져도 결합이 유지된다 — 펴지고 늘어난다.` },
  { n: "전기 전도성", t0: 44, k: "cond", d: H`고체 이온 결정은 이온이 제자리에 묶여 있어 전류가 흐르지 않는다. 녹이거나 물에 녹이면 이온이 자유롭게 움직여 $(+)$ 이온은 $(-)$극으로, $(-)$ 이온은 $(+)$극으로 가며 전류가 흐른다.` }];
const CAM_I = [[v3(0, 0, 0), 30, -Math.PI / 2 - 0.5, 1.15], [v3(0, 0, 0), 30, -Math.PI / 2 - 0.5, 1.15], [v3(0, 0, 0), 30, -Math.PI / 2 - 0.5, 1.15], [v3(1.5, 0, 0), 46, -Math.PI / 2, 1.5], [v3(0, -1, 0), 38, -Math.PI / 2 - 0.15, 1.35]];
function ionPts(S, n) {
  const P = [], seen = new Set();
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) for (let k = 0; k <= n; k++) for (const b of S.basis) {
    const u = [i + b[1], j + b[2], k + b[3]]; if (u.some((x) => x > n + 0.001)) continue; const key = u.join(); if (seen.has(key)) continue; seen.add(key); P.push({ an: b[0] === 1, u });
  }
  return P;
}
function disposeI() { dropObjs(NI.objs); NI.objs = []; clearTagsOf(NI.tg); NI.tg = []; }
function setupI(key) {
  disposeI(); NI.key = key; const o = NI.objs, tg = NI.tg;
  if (ION[key]) {
    const S = ION[key], a = S.a, n = S.cells, U = ionPts(S, n), P = U.map((q) => v3(q.u[0] - n / 2, q.u[1] - n / 2, q.u[2] - n / 2).scale(a));
    Object.assign(NI, { S, U, P });
    NI.atC = new Atoms(P.length, INFO[S.cat[0]], 28); NI.atA = new Atoms(P.length, INFO[S.an[0]], 28); o.push(NI.atC, NI.atA);
    const dca = S.cat[2] + S.an[2], dd = key === "NaCl" ? a / 2 : key === "CsCl" ? (RT3 * a) / 2 : (RT3 * a) / 4, pr = [];
    for (let i = 0; i < P.length; i++) for (let j = 0; j < P.length; j++) if (!U[i].an && U[j].an && Math.abs(V.Distance(P[i], P[j]) - dd) < 0.03) pr.push([i, j]);
    NI.pr = pr; NI.bd = new Sticks(pr.length, "#8a97ab", 0.12, true); o.push(NI.bd);
    NI.ci = U.findIndex((q) => !q.an && q.u.every((x, k) => Math.abs(x - S.cen[k]) < 0.01)); NI.nb = pr.filter(([i]) => i === NI.ci).map(([, j]) => j);
    const hm = hullMesh(NI.nb.map((j) => P[j]), S.an[1], 0.22); o.push(hm); NI.hull = hm;
    NI.cnS = new Sticks(NI.nb.length, COL.hl, 0.1, false); NI.nb.forEach((j, q) => NI.cnS.link(q, P[NI.ci], P[j])); NI.cnS.flush(); o.push(NI.cnS);
    // 잘라 본 단위 세포(가운데로 옮겨 그린다)
    const cellU = U.filter((q) => q.u.every((x) => x < 1.001)), mC = solidMat(S.cat[1], { e: 0.12, s: 0.6 }), mA = solidMat(S.an[1], { e: 0.12, s: 0.6 });
    NI.cut = cellU.map((q) => { const m = capPiece(v3(q.u[0] - 0.5, q.u[1] - 0.5, q.u[2] - 0.5).scale(a), (q.an ? S.an[2] : S.cat[2]) * 0.98, sideOf(q.u), q.an ? mA : mC, INFO[q.an ? S.an[0] : S.cat[0]]); m.setEnabled(false); o.push(m); return m; });
    NI.edge = edgeSet(cubeEdges(v3(-a / 2, -a / 2, -a / 2), a), "#5fe0ff", 0.05); o.push(NI.edge);
    tg.push(tag(`${S.cat[3]} 하나에 ${S.an[3]} ${S.cn[0]}개`, () => (NI.cnOn ? P[NI.ci].add(v3(0, dd + 1.4, 0)) : null), "hot"));
    tg.push(tag(`단위 세포: ${S.cat[3]} ${S.per[0]}개, ${S.an[3]} ${S.per[1]}개`, () => (NI.cutOn ? v3(0, -a / 2 - 2.4, 0) : null), "hot"));
  } else if (key === "slab") {
    const s = 2.82, cols = 7, rows = 4; NI.sl = { s, cols, rows };
    NI.io = new Atoms(cols * rows, INFO.slabI, 28); NI.me = new Atoms(cols * rows, INFO.slabM, 28); NI.el = new Atoms(90, INFO.esea, 10, 0.9); o.push(NI.io, NI.me, NI.el);
    NI.flash = box(cols * s + 1, 0.5, 3, v3(-11, 0, 0), emat("#ff4040", 0.0)); NI.flash.material.alpha = 0; noGlow(NI.flash); o.push(NI.flash);
    // 이름표는 쪼개진 윗층과 겹치지 않도록 쪼개지기 전까지만 위에 둔다
    tg.push(tag("이온 결정", () => (TL.t < 38 ? v3(-11, 8.4, 0) : null), "val")); tg.push(tag("금속", () => (TL.t < 38 ? v3(11, 8.4, 0) : null), "val"));
    tg.push(tag("힘 →", () => (TL.t > 34.5 && TL.t < 38 ? v3(-11 - cols * s / 2 + 1.5, s * 1.5 + 2.6, 0) : null), "hot")); tg.push(tag("힘 →", () => (TL.t > 34.5 && TL.t < 38 ? v3(11 - cols * s / 2 + 1.5, s * 1.5 + 2.6, 0) : null), "hot"));
    tg.push(tag("이온 결정: 같은 전하끼리 밀어내 쪼개진다", () => (TL.t > 37 ? v3(-11, -7.6, 0) : null), "hot"));
    tg.push(tag("금속: 전자가 메워 주어 펴진다", () => (TL.t > 37 ? v3(11, -7.6, 0) : null), "hot"));
  } else {
    NI.cond = true; const bx = [-10, 10];
    const gm = glassMat(); bx.forEach((x) => { const b = box(13, 9, 7, v3(x, -1.5, 0), gm, INFO.beaker); o.push(b); });
    const em = solidMat("#7d8796", { e: 0.12, s: 0.7 }); NI.bulbs = [];
    bx.forEach((x, q) => {
      [-1, 1].forEach((sg) => { const e = box(0.5, 9, 4, v3(x + sg * 5, 0, 0), em, INFO.electrode); o.push(e); const w = wire([v3(x + sg * 5, 4.5, 0), v3(x + sg * 5, 7.5, 0), v3(x + sg * 1.2, 7.5, 0)], 0.09, solidMat("#d08a4a", { e: 0.2 })); o.push(w); });
      const bm = keep(new B.StandardMaterial("bulb", scene)); bm.emissiveColor = C3.FromHexString(q ? "#ffe27a" : "#3a3f4a"); bm.diffuseColor = C3.Black(); const bl = ball(2.2, v3(x, 7.6, 0), bm, INFO.bulb, 32); o.push(bl); NI.bulbs.push(bl); if (!q) noGlow(bl);
      tg.push(tag("(+)극", v3(x - 5, 5.4, 0), "dim")); tg.push(tag("(−)극", v3(x + 5, 5.4, 0), "dim"));
    });
    tg.push(tag("고체 NaCl: 불이 꺼져 있다", v3(-10, -7.6, 0), "val")); tg.push(tag("녹이거나 물에 녹인 NaCl: 불이 켜진다", v3(10, -7.6, 0), "val"));
    NI.cs = new Atoms(64, INFO.Na, 22); NI.cv = new Atoms(48, INFO.Cl, 22); o.push(NI.cs, NI.cv);
    seed = 41; NI.mv = []; for (let q = 0; q < 48; q++) NI.mv.push({ an: q % 2 === 1, p: v3(rr(-5.5, 5.5), rr(-5, 2), rr(-2.5, 2.5)), ph: rr(0, 6.28) });
  }
}
function buildIon() { sweep(); setGlow(); for (const k in NI) if (k !== "mode") delete NI[k]; NI.objs = []; NI.tg = []; NI.key = ""; }
function updIon(t, dt) {
  WT += dt; const i = stageIdx(t), key = ST_I[i].k; if (key !== NI.key) setupI(key);
  if (ION[key]) {
    const tau = NI.mode === "auto" ? t - ST_I[i].t0 : { fill: 1.5, cut: 5, ball: 8 }[NI.mode], S = NI.S, P = NI.P, U = NI.U;
    const cut = tau >= 3.5 && tau < 6.5, ballM = tau >= 6.5, k2 = ballM ? smooth(6.5, 7.5, tau) : 0, sc = lerp(0.97, 0.42, k2);
    NI.cutOn = cut; NI.cnOn = ballM && tau >= 7.5;
    if (cut !== NI.zoom) { NI.zoom = cut; const c = CAM_I[i]; if (cut) camTo(v3(0, 0, 0), fitR(c[1] * 0.6), c[2], c[3], 900); else if (NI.zoomed) camFit(c, 900); NI.zoomed = true; }
    P.forEach((p, k) => { const an = U[k].an, O = an ? NI.atA : NI.atC, X = an ? NI.atC : NI.atA; X.hide(k); if (cut) { O.hide(k); return; } let c = an ? S.an[1] : S.cat[1]; if (NI.cnOn && k !== NI.ci && !NI.nb.includes(k)) c = an ? "#2f5a3a" : "#4a3a6a"; if (NI.cnOn && k === NI.ci) c = COL.hl; O.put(k, p, (an ? S.an[2] : S.cat[2]) * sc, c); });
    NI.atA.flush(); NI.atC.flush();
    NI.pr.forEach(([a, b], k) => { if (ballM) NI.bd.link(k, P[a], P[b], 0.12 * k2); else NI.bd.hide(k); }); NI.bd.flush();
    NI.cut.forEach((m) => m.setEnabled(cut)); NI.cnS.d.m.setEnabled(NI.cnOn); NI.hull.setEnabled(NI.cnOn); NI.edge.d.m.setEnabled(cut || !ballM);
    return;
  }
  if (key === "slab") {
    const { s, cols, rows } = NI.sl, tau = t - 33, sh = smooth(2, 5, tau), cleave = smooth(5.2, 8, tau), cx = [-11, 11];
    let q = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++, q++) {
      const top = r >= 2, x0 = (c - (cols - 1) / 2) * s + (top ? sh * s : 0), y0 = (r - (rows - 1) / 2) * s;
      const ion = (c + r) % 2 === 0, jit = 0.05 * Math.sin(WT * 7 + q);
      let pi = v3(cx[0] + x0 + jit, y0, 0); if (top) pi = pi.add(v3(cleave * 1.5, cleave * 4.5, 0));
      NI.io.put(q, pi, ion ? 1.25 : 0.72, ion ? COL.cl : COL.na);
      NI.me.put(q, v3(cx[1] + x0 + jit, y0, 0), 1.25, "#b8c4d4");
    }
    NI.io.flush(); NI.me.flush();
    NI.flash.material.alpha = tau > 3.6 && tau < 7 ? 0.35 + 0.2 * Math.sin(WT * 14) : 0; NI.flash.position.y = cleave * 2.25;
    for (let k = 0; k < 90; k++) { const w = WT * (0.6 + hsh(k) * 0.8) + k, ex = ((hsh(k, 2) * cols * s + w * 2.2) % (cols * s)) - (cols * s) / 2, ey = (hsh(k, 3) - 0.5) * rows * s + Math.sin(w * 1.7) * 0.9, row = ey > 0; NI.el.put(k, v3(cx[1] + ex + (row ? sh * s : 0), ey, 1.35 * Math.sin(w + k)), 0.2, COL.e); }
    NI.el.flush(); return;
  }
  // 전기 전도성
  const a = 1.9; let q = 0;
  for (let i2 = 0; i2 < 4; i2++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) { const an = (i2 + j + k) % 2 === 0; const p = v3(-10 + (i2 - 1.5) * a, -3 + (j - 1.5) * a, (k - 1.5) * a).add(v3(0.04 * Math.sin(WT * 9 + q), 0, 0)); NI.cs.put(q++, p, an ? 0.95 : 0.55, an ? COL.cl : COL.na); }
  NI.cs.flush();
  NI.mv.forEach((m, k) => { m.p.x += dt * (m.an ? -0.8 : 0.8) + dt * 0.9 * Math.sin(WT * 1.3 + m.ph); m.p.y += dt * 0.9 * Math.cos(WT * 1.1 + m.ph * 1.7); m.p.z += dt * 0.6 * Math.sin(WT * 0.9 + m.ph * 2.3); if (m.p.x > 4.3) m.p.x = -4.3; if (m.p.x < -4.3) m.p.x = 4.3; m.p.y = clamp(m.p.y, -5.5, 2.5); m.p.z = clamp(m.p.z, -3, 3); NI.cv.put(k, v3(10 + m.p.x, m.p.y, m.p.z), m.an ? 0.95 : 0.55, m.an ? COL.cl : COL.na); });
  NI.cv.flush();
}
function graphIon(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh); const F = "'Noto Sans KR', sans-serif";
  const L = 64, R = W - 16, T = 78, Bm = Hh - 60;
  if (i <= 2) {
    const A = axes(g, W, Hh, L, R, T, Bm, 0.2, 1, 0, 1, [[0.225, "0.225"], [0.414, "0.414"], [0.732, "0.732"], [1, "1"]], [], "양이온 반지름 ÷ 음이온 반지름", null);
    [[0.225, 0.414, "4", "#5fb8ff"], [0.414, 0.732, "6", "#66e09a"], [0.732, 1, "8", "#ffb347"]].forEach(([x0, x1, n, c]) => { g.fillStyle = c + "33"; g.fillRect(A.X(x0), T, A.X(x1) - A.X(x0), Bm - T); g.fillStyle = c; g.font = `17px ${F}`; g.textAlign = "center"; g.fillText(`배위수 ${n}`, (A.X(x0) + A.X(x1)) / 2, T + 22); g.textAlign = "left"; });
    [["ZnS", 0.33, null], ["NaCl", ION.NaCl.ratio, "NaCl"], ["CaF₂", ION.CaF2.ratio, "CaF2"], ["CsCl", ION.CsCl.ratio, "CsCl"]].forEach(([n, r, k], q) => { const on = ST_I[i].k === k, y = Bm - 40 - q * 52; g.fillStyle = on ? "#ffd24a" : "#9fb3cc"; g.beginPath(); g.arc(A.X(r), y, on ? 9 : 6, 0, 2 * Math.PI); g.fill(); g.font = `${on ? 18 : 15}px ${F}`; g.fillText(n, A.X(r) + 12, y + 6); });
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("반지름 비와 배위수", 14, 26); g.font = `15px ${F}`; g.fillStyle = "#9fb3cc"; g.fillText("양이온이 클수록 더 많은 음이온이 둘러쌀 수 있다", 14, 52);
  } else if (i === 3) {
    const x = clamp((t - 35) / 3), A = axes(g, W, Hh, L, R, T, Bm, 0, 1, -1.2, 1.2, [[0, "0"], [0.5, "½"], [1, "1칸"]], [[-1, "낮음"], [0, "0"], [1, "높음"]], "층이 미끄러진 거리", null);
    curve(g, (u) => -Math.cos(Math.PI * u), 0, 1, A.X, A.Y, "#4fdc6a", 4); curve(g, (u) => -0.85 + 0.12 * (1 - Math.cos(2 * Math.PI * u)), 0, 1, A.X, A.Y, "#b8c4d4", 4);
    [[-Math.cos(Math.PI * x), "#4fdc6a"], [-0.85 + 0.12 * (1 - Math.cos(2 * Math.PI * x)), "#b8c4d4"]].forEach(([y, c]) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(x), A.Y(y), 7, 0, 2 * Math.PI); g.fill(); });
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("층을 밀 때의 에너지", 14, 26); g.font = `15px ${F}`; g.fillStyle = "#4fdc6a"; g.fillText("━ 이온 결정: 같은 전하가 마주 → 반발", 14, 52); g.fillStyle = "#b8c4d4"; g.fillText("━ 금속: 거의 그대로", 300, 52);
  } else {
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("전류가 흐를까?", 14, 26);
    [["고체 NaCl", 0, "이온이 묶여 있다"], ["녹인 NaCl (801 °C 이상)", 1, "이온이 움직인다"], ["NaCl 수용액", 1, "이온이 움직인다"], ["설탕물", 0, "이온이 없다(분자)"], ["고체 구리", 1, "자유 전자가 움직인다"]].forEach(([n, on, why], q) => {
      const y = 78 + q * 60; g.fillStyle = on ? "#ffe27a" : "#3a3f4a"; g.beginPath(); g.arc(34, y, 14, 0, 2 * Math.PI); g.fill(); if (on) { g.strokeStyle = "rgba(255,226,122,.5)"; g.lineWidth = 3; g.beginPath(); g.arc(34, y, 20, 0, 2 * Math.PI); g.stroke(); }
      g.font = `17px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText(n, 64, y - 2); g.font = `14px ${F}`; g.fillStyle = "#9fb3cc"; g.fillText(why, 64, y + 18);
    });
  }
}
function bindIon() { $("panel").querySelectorAll("[data-imode]").forEach((b) => { b.classList.toggle("on", b.dataset.imode === NI.mode); b.onclick = () => { NI.mode = b.dataset.imode; $("panel").querySelectorAll("[data-imode]").forEach((x) => x.classList.toggle("on", x.dataset.imode === NI.mode)); if (NI.mode !== "auto") setPlay(false); lastT = -1; }; }); }
