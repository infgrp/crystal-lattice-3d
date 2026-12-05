
// ═════════════════════════ ③ 조밀 쌓기 ═════════════════════════
const NP = {};
const HL = 2 * Math.sqrt(2 / 3), RH = 5.4, YO = -1.5 * HL;   // 층 사이 높이(r = 1), 판의 반지름, 아래로 내림
const ST_P = [
  { n: "A층: 가장 빽빽한 평면", t0: 0, d: H`같은 크기의 공을 평면에 가장 빽빽하게 늘어놓으면 공 하나를 <b>이웃 6개</b>가 둘러싼다. 이 층을 <b>A층</b>이라 하자. 공 사이에는 오목한 자리가 생긴다.` },
  { n: "B층: 오목한 자리에 얹기", t0: 7, d: H`A층 위의 오목한 자리는 두 종류(<b>B 자리</b> 주황, <b>C 자리</b> 초록)이다. 둘째 층은 한 종류에만 앉을 수 있다 — B 자리에 앉힌 층이 <b>B층</b>. 이제 C 자리는 비어 있다.` },
  { n: "ABAB…: 육방 밀집 구조", t0: 15, d: H`셋째 층을 A층과 <b>똑같은 자리</b>에 얹으면 ABAB… 로 되풀이된다. 이것이 <b>육방 밀집 구조</b>(마그네슘, 아연, 타이타늄)이다. 육각기둥 모양의 단위가 보인다.` },
  { n: "ABCABC…: 면심 입방", t0: 24, d: H`셋째 층을 비어 있던 <b>C 자리</b>에 얹으면 ABCABC… 가 된다. 이 쌓임에서 원자 14개를 골라 돌려 보면 <b>면심 입방</b> 단위 세포가 나타난다. 정육면체의 몸 대각선이 층에 수직이다. 두 구조 모두 배위수 12, 충전율 74%이다.` },
  { n: "사면체 구멍과 팔면체 구멍", t0: 35, d: H`조밀 쌓기에도 빈틈이 있다. 공 4개로 둘러싸인 <b>사면체 구멍</b>(작다, 반지름 $0.225r$)과 공 6개로 둘러싸인 <b>팔면체 구멍</b>(크다, $0.414r$)이다. 이온 결정에서는 작은 양이온이 이 구멍에 들어간다.` }];
const CAM_P = [[v3(0, -1.2, 0), 24, -Math.PI / 2 - 0.4, 0.7], [v3(0, -0.6, 0), 24, -Math.PI / 2 - 0.4, 0.85], [v3(0, 0, 0), 28, -Math.PI / 2 - 0.35, 1.15], [v3(0, 0, 0), 28, -Math.PI / 2 - 0.35, 1.15], [v3(0, -1.2, 0), 20, -Math.PI / 2 - 0.3, 1.0]];
function packGen() {
  const q = new B.Quaternion(); B.Quaternion.FromUnitVectorsToRef(v3(1, 1, 1).normalize(), v3(0, 1, 0), q);
  const L = [[], [], [], []], cube = [];
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) for (let k = -8; k <= 8; k++) {
    if ((i + j + k) % 2) continue; const m = (i + j + k) / 2; if (m < 0 || m > 3) continue;
    const p = v3(i, j, k).scale(RT2).applyRotationQuaternion(q); if (Math.hypot(p.x, p.z) > RH) continue;
    L[m].push(p); if ([i, j, k].every((x) => x >= 0 && x <= 2) && [i, j, k].filter((x) => x === 1).length !== 1 && !(i === 1 && j === 1 && k === 1)) cube.push({ m, p, u: [i, j, k] });
  }
  return { q, L, cube };
}
function buildPack() {
  sweep(); setGlow(); for (const k in NP) delete NP[k];
  const G = packGen(); Object.assign(NP, G);
  const nmx = Math.max(...G.L.map((l) => l.length));
  NP.lay = [0, 1, 2, 3].map(() => new Atoms(nmx, INFO.sphere, 28)); NP.hi = new Atoms(20, INFO.sphere, 32); NP.mk = new Atoms(80, INFO.site, 16, 0.4);
  NP.cubeE = new Sticks(12, COL.hl, 0.06, false); NP.hex = new Sticks(18, "#5fe0ff", 0.08, false);
  // 사면체·팔면체 구멍
  const A = G.L[0], Bs = G.L[1], Cs = G.L[2].map((p) => v3(p.x, 0, p.z));
  const bi = pick(Bs, (p) => Math.hypot(p.x + 2.4, p.z - 0.6)), bt = Bs[bi], tA = A.map((p, k) => k).filter((k) => Math.abs(V.Distance(A[k], bt) - 2) < 0.02);
  const ci = pick(Cs, (p) => Math.hypot(p.x - 2.4, p.z + 0.4)), cc = Cs[ci], oA = A.map((p, k) => k).filter((k) => Math.hypot(A[k].x - cc.x, A[k].z - cc.z) < 1.2), oB = Bs.map((p, k) => k).filter((k) => Math.hypot(Bs[k].x - cc.x, Bs[k].z - cc.z) < 1.2);
  NP.tet = { b: bi, a: tA, c: v3(bt.x, HL / 4, bt.z) }; NP.oct = { a: oA, b: oB, c: v3(cc.x, HL / 2, cc.z) };
  const Y = v3(0, YO, 0);
  NP.tetH = hullMesh([...tA.map((k) => A[k]), bt].map((p) => p.add(Y)), "#5fb8ff", 0.25); NP.octH = hullMesh([...oA.map((k) => A[k]), ...oB.map((k) => Bs[k])].map((p) => p.add(Y)), "#ff9a5a", 0.25);
  NP.tetB = noGlow(ball(2 * 0.225, NP.tet.c.add(Y), solidMat("#5fb8ff", { e: 0.5 }), INFO.tet, 24)); NP.octB = noGlow(ball(2 * 0.414, NP.oct.c.add(Y), solidMat("#ff9a5a", { e: 0.5 }), INFO.oct, 24));
  NP.holeE = new Sticks(6 + 12, "#ffffff", 0.03, false);
  const tP = [...tA.map((k) => A[k]), bt].map((p) => p.add(Y)), oP = [...oA.map((k) => A[k]), ...oB.map((k) => Bs[k])].map((p) => p.add(Y)); let e = 0;
  for (const P of [tP, oP]) { const dm = 2; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.abs(V.Distance(P[i], P[j]) - dm) < 0.03) NP.holeE.link(e++, P[i], P[j]); } NP.holeE.flush();
  tag("A층", win(0, 15, () => v3(RH + 1.6, YO, 0)), "val"); tag("B층", win(9.5, 24, () => v3(RH + 1.6, YO + HL, 0)), "val");
  tag("A층 (다시)", win(15.5, 24, () => v3(RH + 1.6, YO + 2 * HL, 0)), "val"); tag("B층", win(18, 24, () => v3(RH + 1.6, YO + 3 * HL, 0)), "val");
  tag("이웃 6개", win(3, 7, () => v3(0, YO + 1.7, 0)), "hot"); tag("B 자리", win(7.5, 10, () => NP.bSite.add(v3(0, YO + 1.4, 0))), "hot"); tag("C 자리: 비어 있다", win(7.5, 15, () => NP.cSite.add(v3(0, YO + 1.4, 0))), "hot");
  tag("육방 밀집 구조 (ABAB…)", win(20.5, 24, () => v3(0, YO + 4 * HL + 1.4, 0)), "hot");
  tag("C층", win(25, 31, () => v3(RH + 1.6, YO + 2 * HL, 0)), "val"); tag("A층", win(27.5, 31, () => v3(RH + 1.6, YO + 3 * HL, 0)), "val");
  tag("면심 입방 단위 세포가 보인다", win(32.5, 35, () => v3(0, YO + 1.5 * HL + 4.0, 0)), "hot");
  tag("사면체 구멍 (이웃 4)", win(36, 46, () => NP.tet.c.add(v3(0, YO - 2.1, 0))), "hot"); tag("팔면체 구멍 (이웃 6)", win(36, 46, () => NP.oct.c.add(v3(0, YO - 2.3, 0))), "hot");
  NP.bSite = Bs[pick(Bs, (p) => Math.hypot(p.x + 1, p.z + 1.5))].multiplyByFloats(1, 0, 1); NP.cSite = Cs[pick(Cs, (p) => Math.hypot(p.x - 1.5, p.z + 1.5))];
}
function updPack(t, dt) {
  WT += dt; const i = stageIdx(t), L = NP.L, Y = v3(0, YO, 0);
  const abc = i >= 3, hole = i === 4;
  // 층마다: [가로 위치를 고를 층, 높이 번호, 떨어지는 시간]
  const plan = i <= 2 ? [[0, 0, 0.3], [1, 1, 10], [0, 2, 15.5], [1, 3, 18]] : [[0, 0, -9], [1, 1, -9], [2, 2, 24.5], [3, 3, 27]];
  const cubeOn = abc && !hole && t >= 29.5, rotK = cubeOn ? smooth(31, 34, t) : 0, qi = B.Quaternion.Inverse(NP.q), qq = B.Quaternion.Slerp(B.Quaternion.Identity(), qi, rotK), C0 = v3(0, 1.5 * HL, 0);
  const tr = (p) => p.subtract(C0).applyRotationQuaternion(qq).add(C0).add(Y);
  const cn = i === 0 && t >= 3, ctr = L[0][pick(L[0], (p) => Math.hypot(p.x, p.z))], hexOn = i === 2 && t >= 20.5;
  const inHex = (m, p0) => { const d = Math.hypot(p0.x - ctr.x, p0.z - ctr.z); return m === 0 || m === 2 ? d < 0.1 || Math.abs(d - 2) < 0.05 : m === 1 && Math.abs(d - 2 / RT3) < 0.05; };
  const hiR = cubeOn ? lerp(0.995, 0.42, smooth(29.5, 30.5, t)) : 0.995;
  let h = 0; NP.hi.hideAll();
  plan.forEach(([src, m, d0], l) => {
    const O = NP.lay[l], P = L[src], show = !hole || m <= 1, isAbc = abc; let dimL = cubeOn ? lerp(0.13, 0.05, rotK) : hole ? 0.13 : hexOn ? 0.16 : 1;
    O.alpha(show && t >= d0 ? dimL : 0);
    P.forEach((p0, k) => {
      if (!show || t < d0) { O.hide(k); return; }
      const s = smooth(d0 + 0.7 * hsh(k, l), d0 + 0.7 * hsh(k, l) + 1.1, t); let p = v3(p0.x, m * HL + 7 * (1 - s), p0.z);
      const col = (isAbc ? [COL.A, COL.Bl, COL.Cl, COL.A] : [COL.A, COL.Bl, COL.A, COL.Bl])[l];
      let c = col; if (cn && l === 0) { const d = Math.hypot(p0.x - ctr.x, p0.z - ctr.z); c = d < 0.1 ? COL.hl : Math.abs(d - 2) < 0.05 ? COL.nb : "#3d5a8f"; }
      const inCube = cubeOn && NP.cube.some((o) => o.m === m && V.Distance(o.p, p0) < 0.05);
      const inHole = hole && ((m === 0 && (NP.tet.a.includes(k) || NP.oct.a.includes(k))) || (m === 1 && (k === NP.tet.b || NP.oct.b.includes(k))));
      const inH = hexOn && m <= 2 && inHex(m, p0);
      if ((inCube || inHole || inH) && h < 20) { NP.hi.put(h++, tr(p), inCube ? hiR : 0.995, inHole ? (m === 0 ? COL.A : COL.Bl) : col); O.hide(k); return; }
      O.put(k, tr(p), 0.995, c);
    });
    O.flush();
  });
  NP.hi.flush(); NP.hi.alpha(hole ? 0.42 : 1);
  // B·C 자리 표시
  let q = 0; const mkOn = i === 1;
  if (mkOn) for (const [src, col] of [[1, COL.Bl], [2, COL.Cl]]) for (const p of L[src]) { if (Math.hypot(p.x, p.z) > 3.6 || q >= 80) continue; if (src === 1 && t > 11) continue; NP.mk.put(q++, v3(p.x, YO + 0.95, p.z), 0.22, col); }
  for (; q < 80; q++) NP.mk.hide(q); NP.mk.flush();
  // 정육면체(면심 입방)
  if (cubeOn) { const cor = (u) => NP.cube.find((o) => o.u.join() === u.join()).p; const k = smooth(29.5, 30.5, t); cubeEdges(v3(0, 0, 0), 2).forEach(([a, b], e) => { const pa = cor([a.x, a.y, a.z]), pb = cor([b.x, b.y, b.z]); NP.cubeE.link(e, tr(pa), tr(V.Lerp(pa, pb, k))); }); } else NP.cubeE.hideAll();
  NP.cubeE.flush();
  // 육각기둥(육방 조밀)
  if (i === 2 && t >= 20.5) { const nb = L[0].filter((p) => Math.abs(Math.hypot(p.x - ctr.x, p.z - ctr.z) - 2) < 0.05).sort((a, b) => Math.atan2(a.z - ctr.z, a.x - ctr.x) - Math.atan2(b.z - ctr.z, b.x - ctr.x)); for (let s = 0; s < 6 && nb.length === 6; s++) { const P0 = v3(nb[s].x, YO, nb[s].z), P1 = v3(nb[(s + 1) % 6].x, YO, nb[(s + 1) % 6].z); NP.hex.link(s, P0, P1); NP.hex.link(6 + s, P0.add(v3(0, 2 * HL, 0)), P1.add(v3(0, 2 * HL, 0))); NP.hex.link(12 + s, P0, P0.add(v3(0, 2 * HL, 0))); } } else NP.hex.hideAll();
  NP.hex.flush();
  [NP.tetH, NP.octH, NP.tetB, NP.octB, NP.holeE.d.m].forEach((m) => m.setEnabled(hole && t >= 36));
}
function graphPack(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh); const F = "'Noto Sans KR', sans-serif";
  if (i === 4) {
    const L0 = 64, R = W - 16, T = 78, Bm = Hh - 60, A = axes(g, W, Hh, L0, R, T, Bm, 0, 3, 0, 0.8, [], [[0, "0"], [0.225, "0.225"], [0.414, "0.414"], [0.732, "0.732"]], null, null);
    [["사면체 구멍", 0.225, "#5fb8ff", 4], ["팔면체 구멍", 0.414, "#ff9a5a", 6], ["정육면체 구멍", 0.732, "#9fb3cc", 8]].forEach(([n, v, c, cnn], q) => { const x = A.X(q + 0.2), w = A.X(q + 0.8) - x; g.fillStyle = c; g.fillRect(x, A.Y(v), w, A.Y(0) - A.Y(v)); g.textAlign = "center"; g.font = `16px ${F}`; g.fillStyle = "#9fb3cc"; g.fillText(`${n} (${cnn})`, x + w / 2, Bm + 28); g.textAlign = "left"; });
    g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("구멍에 꼭 맞는 공의 반지름 (r = 1)", 14, 26); g.font = `15px ${F}`; g.fillStyle = "#9fb3cc"; g.fillText("괄호 안은 둘러싼 공의 수 · 정육면체 구멍은 단순 입방", 14, 52);
    return;
  }
  g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("위에서 본 모습", 14, 26);
  const ord = i <= 2 ? [[0, COL.A, "A"], [1, COL.Bl, "B"]] : [[0, COL.A, "A"], [1, COL.Bl, "B"], [2, COL.Cl, "C"]];
  const cx = W / 2, cy = Hh / 2 + 20, s = 30;
  ord.forEach(([m, col, nm], q) => {
    const on = (m === 0) || (m === 1 && t >= 10.5) || (m === 2 && t >= 25.5); if (!on) return;
    g.globalAlpha = q === 0 ? 0.9 : 0.75; g.fillStyle = col; g.strokeStyle = "#0b1220"; g.lineWidth = 2;
    for (const p of NP.L[m]) { const x = cx + p.x * s, y = cy + p.z * s; if (Math.hypot(p.x, p.z) > 4.6) continue; g.beginPath(); g.arc(x, y, q === 0 ? s * 0.98 : s * 0.62, 0, 2 * Math.PI); g.fill(); g.stroke(); }
    g.globalAlpha = 1;
  });
  g.font = `16px ${F}`; let x = 14; ord.forEach(([m, col, nm]) => { g.fillStyle = col; g.fillText(`● ${nm}층`, x, 54); x += 80; });
  g.fillStyle = "#9fb3cc"; g.fillText(i <= 2 ? "ABAB… : 셋째 층은 A 위" : "ABCABC… : 셋째 층은 C 자리", 260, 54);
}
