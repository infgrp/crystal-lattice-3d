// ═════════════════════════ 결정 구조 탐험 실험실 ═════════════════════════
const H = String.raw;   // 수식(KaTeX)의 역슬래시를 그대로 둔다
const v3 = (x, y, z = 0) => new V(x, y, z);
camera.lowerRadiusLimit = 1; camera.upperRadiusLimit = 170;
let WT = 0;   // 멈춰 있어도 흐르는 시계

// ───────── KaTeX: 설명판·자막·이름표의 $…$ 를 수식으로 ─────────
const KX = { ok: false };
const MATH_OPT = { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false };
function math(el) { if (KX.ok && el && el.textContent.indexOf("$") >= 0) { try { renderMathInElement(el, MATH_OPT); } catch (e) { /* 무시 */ } } }
(function loadKatex() {
  const base = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = base + "katex.min.css"; document.head.appendChild(l);
  const s1 = document.createElement("script"); s1.src = base + "katex.min.js";
  s1.onload = () => { const s2 = document.createElement("script"); s2.src = base + "contrib/auto-render.min.js"; s2.onload = () => { KX.ok = true; ["panel", "cap", "tags"].forEach((id) => math($(id))); }; document.head.appendChild(s2); };
  document.head.appendChild(s1);
})();
const mathObs = new MutationObserver((ms) => { if (!KX.ok) return; const seen = new Set(); for (const m of ms) { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (el && !seen.has(el)) { seen.add(el); math(el); } } });
["panel", "cap", "tags"].forEach((id) => mathObs.observe($(id), { childList: true, subtree: true }));

// ───────── 공용 도구 ─────────
const lg = (a) => `<div class="legend">${a.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>`;
function hlRows(id, i, map) { const el = $(id); if (!el) return; el.querySelectorAll("tr[data-s]").forEach((r) => { const m = map(+r.dataset.s); r.classList.toggle("hl", m === i || (m instanceof Array && m.includes(i))); }); }
const hsh = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 0.5) * 43758.5453; return s - Math.floor(s); };
const fx = (x, d = 2) => x.toFixed(d).replace("-", "−");
let TRASH = [];
const keep = (x) => { TRASH.push(x); return x; };
function sweep() { CAPS = {}; TRASH.forEach((x) => { try { x.dispose(); } catch (e) { /* 무시 */ } }); TRASH = []; PTS.length = 0; stars(); }
function emat(hex, a = 1) { const m = keep(new B.StandardMaterial("em", scene)); m.disableLighting = true; m.emissiveColor = C3.FromHexString(hex); m.diffuseColor = C3.Black(); m.specularColor = C3.Black(); if (a < 1) m.alpha = a; m.backFaceCulling = false; return m; }
function ball(d, pos, mat, info, seg = 20) { const m = B.MeshBuilder.CreateSphere("b", { diameter: d, segments: seg }, scene); m.material = mat; m.position.copyFrom(pos); if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function box(w, h, d, pos, mat, info) { const m = B.MeshBuilder.CreateBox("bx", { width: w, height: h, depth: d }, scene); m.position.copyFrom(pos); m.material = mat; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function cyl(d, h, pos, mat, info, o = {}) { const m = B.MeshBuilder.CreateCylinder("cy", { diameter: d, height: h, tessellation: o.tess ?? 40, diameterTop: o.dt, diameterBottom: o.db }, scene); m.position.copyFrom(pos); m.material = mat; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function vcMat(e = 0.25) { const m = keep(new B.StandardMaterial("vc", scene)); m.diffuseColor = C3.White(); m.emissiveColor = new C3(e, e, e); m.specularColor = new C3(0.25, 0.25, 0.25); return m; }   // 색 = 인스턴스 색(빛을 받는 재질)
function glassMat() { const m = keep(new B.StandardMaterial("gls", scene)); m.diffuseColor = C3.FromHexString("#9fc8e8"); m.emissiveColor = C3.FromHexString("#0b1a2a"); m.specularColor = new C3(0.9, 0.9, 0.9); m.specularPower = 90; m.alpha = 0.1; m.backFaceCulling = false; m.disableDepthWrite = true;
  const ef = new B.FresnelParameters(); ef.bias = 0.1; ef.power = 2.5; ef.leftColor = C3.FromHexString("#5d8fb8"); ef.rightColor = C3.Black(); m.emissiveFresnelParameters = ef;
  const of = new B.FresnelParameters(); of.bias = 0.15; of.power = 2.2; of.leftColor = new C3(0.75, 0.75, 0.75); of.rightColor = new C3(0.08, 0.08, 0.08); m.opacityFresnelParameters = of; return m; }
const noGlow = (m) => { if (glow) glow.addExcludedMesh(m); return m; };
function setGlow() { if (glow) { glow.intensity = 0.55; } }
const wire = (path, r, mat, info) => tube(path, () => r, mat, info, 10);
// 점 구름: 더해지며 빛나는 둥근 점
B.Effect.ShadersStore.ptsVertexShader = `precision highp float;
attribute vec3 position; attribute vec4 color;
uniform mat4 worldViewProjection; uniform float ps, size, alpha;
varying vec4 vC;
void main() { gl_Position = worldViewProjection * vec4(position, 1.0); gl_PointSize = clamp(size * ps / gl_Position.w, 1.5, 40.0); vC = vec4(color.rgb, color.a * alpha); }`;
B.Effect.ShadersStore.ptsFragmentShader = `precision highp float;
varying vec4 vC;
void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; float k = 1.0 - r; gl_FragColor = vec4(vC.rgb, vC.a * k * k); }`;
const PTS = [];
scene.onBeforeRenderObservable.add(() => { const pm = camera.getProjectionMatrix(); if (!pm) return; const ps = pm.m[5] * engine.getRenderHeight() * 0.5; for (const m of PTS) m.setFloat("ps", ps); });
function pts(pos, col, size, alpha = 1) {
  const n = pos.length / 3, m = new B.Mesh("pts", scene), idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i;
  m.setVerticesData(B.VertexBuffer.PositionKind, pos, false); m.setVerticesData(B.VertexBuffer.ColorKind, col, false, 4); m.setIndices(idx);
  const mat = new B.ShaderMaterial("ptsM", scene, "pts", { attributes: ["position", "color"], uniforms: ["worldViewProjection", "ps", "size", "alpha"], needAlphaBlending: true });
  mat.pointsCloud = true; mat.alphaMode = B.Engine.ALPHA_ADD; mat.backFaceCulling = false; mat.disableDepthWrite = true;
  mat.setFloat("size", size); mat.setFloat("alpha", alpha); mat.setFloat("ps", 500);
  m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; PTS.push(mat); keep(mat);
  if (glow) glow.addExcludedMesh(m);
  return m;
}
function stars() {   // 먼 별빛 배경
  const N = 2200, P = new Float32Array(N * 3), C = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const z = hsh(i, 1) * 2 - 1, a = hsh(i, 5) * 2 * Math.PI, q = Math.sqrt(1 - z * z), r = 300 + 120 * hsh(i, 2), w = hsh(i, 3), c = w < 0.15 ? [1, 0.85, 0.7] : w < 0.3 ? [0.7, 0.85, 1] : [0.9, 0.93, 1];
    P.set([q * Math.cos(a) * r, z * r, q * Math.sin(a) * r], i * 3); C.set([c[0], c[1], c[2], 0.3 + 0.6 * hsh(i, 4) ** 3], i * 4);
  }
  return pts(P, C, 1.3, 0.8);
}

// ───────── 결정 도구 ─────────
let CAPS = {};
const RT2 = Math.SQRT2, RT3 = Math.sqrt(3);
const RGBC = {}; const RGB = (h) => RGBC[h] || (RGBC[h] = rgbOf(h));
const COL = { metal: "#c9d2de", cu: "#e0975a", na: "#b07cff", cl: "#4fdc6a", cs: "#8f6fe0", ca: "#ffb347", f: "#bff06a", c: "#9aa6b8", o: "#ff5252", h: "#f2f5fa", si: "#f0c890", A: "#5b8cff", Bl: "#ffb347", Cl: "#66e09a", hl: "#ffd24a", nb: "#5fe0ff", e: "#5fd0ff" };
function atomMat(e = 0.07) { const m = keep(new B.StandardMaterial("at", scene)); m.diffuseColor = C3.White(); m.emissiveColor = new C3(e, e, e); m.specularColor = new C3(0.4, 0.4, 0.4); m.specularPower = 40; return m; }
function solidMat(hex, o = {}) { const m = keep(new B.StandardMaterial("sd", scene)), c = C3.FromHexString(hex); m.diffuseColor = c; m.emissiveColor = c.scale(o.e ?? 0.1); const s = o.s ?? 0.6; m.specularColor = new C3(s, s, s); m.specularPower = o.p ?? 70; if (o.a !== undefined && o.a < 1) { m.alpha = o.a; m.backFaceCulling = false; } m._base = c; m._e = o.e ?? 0.1; return m; }
class Atoms {   // 얇은 인스턴스 공: 하나하나 위치·반지름·색
  constructor(n, info, seg = 24, e = 0.07) { this.mat = atomMat(e); this.d = new Dyn(sphereM(seg), n, "#ffffff", info, this.mat); noGlow(this.d.m); this.n = n; for (let i = 0; i < n; i++) this.d.hide(i); this.flush(); }
  put(i, p, r, hex) { this.d.set(i, p, null, 2 * r); if (hex) this.d.setCol(i, typeof hex === "string" ? RGB(hex) : hex); }
  hide(i) { this.d.hide(i); }
  hideAll() { for (let i = 0; i < this.n; i++) this.d.hide(i); }
  flush() { this.d.flush(true); }
  alpha(a) { this.mat.alpha = a; this.d.m.setEnabled(a > 0.01); }
}
class Sticks {   // 얇은 인스턴스 막대(결합·모서리)
  constructor(n, hex, r = 0.12, lit = true, info) { this.mat = lit ? solidMat(hex, { e: 0.15, s: 0.35 }) : emat(hex); this.d = new Dyn(cylM(lit ? 16 : 8), n, "#ffffff", info, this.mat); if (lit) noGlow(this.d.m); this.r = r; this.n = n; for (let i = 0; i < n; i++) this.d.hide(i); this.flush(); }
  link(i, a, b, r) { const d = b.subtract(a), L = d.length(); if (L < 1e-6) { this.d.hide(i); return; } const w = 2 * (r ?? this.r); this.d.set(i, V.Center(a, b), d, w, L, w); }
  hide(i) { this.d.hide(i); }
  hideAll() { for (let i = 0; i < this.n; i++) this.d.hide(i); }
  flush() { this.d.flush(); }
  alpha(a) { this.mat.alpha = a; this.d.m.setEnabled(a > 0.01); }
}
// 평행육면체 모서리 12개
function boxEdges(o, u, v, w) {
  const P = (a, b, c) => o.add(u.scale(a)).add(v.scale(b)).add(w.scale(c)), E = [];
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { E.push([P(0, a, b), P(1, a, b)]); E.push([P(a, 0, b), P(a, 1, b)]); E.push([P(a, b, 0), P(a, b, 1)]); }
  return E;
}
const cubeEdges = (o, a) => boxEdges(o, v3(a, 0, 0), v3(0, a, 0), v3(0, 0, a));
function edgeSet(E, hex, r = 0.06) { const s = new Sticks(E.length, hex, r, false); E.forEach(([a, b], i) => s.link(i, a, b)); s.flush(); return s; }
// 단위 세포 면에서 잘린 공: s = [sx, sy, sz] (0: 자르지 않음, +1: 양(+)쪽만, −1: 음(−)쪽만)
function capGeo(s) {
  const k = s.join(","); if (CAPS[k]) return CAPS[k];
  const m = B.MeshBuilder.CreateSphere("cap" + k, { diameter: 2, segments: 48, updatable: true }, scene);
  const p = m.getVerticesData(B.VertexBuffer.PositionKind), n = m.getVerticesData(B.VertexBuffer.NormalKind);
  for (let i = 0; i < p.length; i += 3) { let c = -1; for (let j = 0; j < 3; j++) if (s[j] && p[i + j] * s[j] < 0) { p[i + j] = 0; c = j; } if (c >= 0) { n[i] = n[i + 1] = n[i + 2] = 0; n[i + c] = -s[c]; } }
  m.updateVerticesData(B.VertexBuffer.PositionKind, p); m.updateVerticesData(B.VertexBuffer.NormalKind, n); m.refreshBoundingInfo(); m.setEnabled(false); m.isPickable = false;
  return (CAPS[k] = m);
}
const sideOf = (f) => f.map((x) => (x < 0.01 ? 1 : x > 0.99 ? -1 : 0));
const fracOf = (s) => 1 / 2 ** s.filter((x) => x).length;
function capPiece(p, r, s, mat, info) { const m = capGeo(s).clone("cp"); m.setEnabled(true); m.position.copyFrom(p); m.scaling.setAll(r); m.material = mat; if (info) { m.metadata = { info }; m.isPickable = true; } noGlow(m); return m; }
// 볼록 다면체(사면체·팔면체·정육면체)를 반투명하게
function hullMesh(P, hex, a = 0.22) {
  const pos = [], idx = [], n = P.length, c = P.reduce((s, p) => s.add(p), v3(0, 0, 0)).scale(1 / n);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    let N = V.Cross(P[j].subtract(P[i]), P[k].subtract(P[i])); if (N.length() < 1e-6) continue; N.normalize();
    let pos0 = 0, neg = 0; for (let l = 0; l < n; l++) { if (l === i || l === j || l === k) continue; const d = V.Dot(P[l].subtract(P[i]), N); if (d > 1e-4) pos0++; else if (d < -1e-4) neg++; }
    if (pos0 && neg) continue; const out = V.Dot(P[i].subtract(c), N) > 0; const b = pos.length / 3;
    [P[i], P[j], P[k]].forEach((p) => pos.push(p.x, p.y, p.z)); idx.push(...(out ? [b, b + 2, b + 1] : [b, b + 1, b + 2]));
  }
  const m = new B.Mesh("hull", scene), vd = new B.VertexData(), nr = []; vd.positions = pos; vd.indices = idx; B.VertexData.ComputeNormals(pos, idx, nr); vd.normals = nr; vd.applyToMesh(m);
  const mt = solidMat(hex, { e: 0.35, s: 0.2, a }); mt.backFaceCulling = false; mt.disableDepthWrite = true; m.material = mt; m.isPickable = false; noGlow(m); return m;
}
// 단계가 바뀔 때 만든 것들을 재질까지 함께 지운다(같은 탭 안에서 단계를 오가도 쌓이지 않게)
function dropObjs(list) {
  const mats = new Set();
  (list || []).forEach((o) => { const m = o && o.d ? o.d.m : o; if (!m) return; if (o.mat) mats.add(o.mat); if (m.material) mats.add(m.material); try { m.dispose(); } catch (e) { /* 무시 */ } });
  mats.forEach((x) => { try { x.dispose(); } catch (e) { /* 무시 */ } }); TRASH = TRASH.filter((x) => !mats.has(x));
}
// 좁은 화면(세로로 긴 3D 창)에서는 옆으로 넓은 장면이 잘리지 않도록 카메라를 뒤로 뺀다
function fitR(r) { const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight); return r * Math.pow(Math.max(1, 1.35 / asp), 0.85); }
function camFit(c, ms) { camTo(c[0], fitR(c[1]), c[2], c[3], ms); }
const near = (P, i, d, tol = 0.05) => P.map((q, j) => j).filter((j) => j !== i && Math.abs(V.Distance(P[i], P[j]) - d) < tol);
function pick(list, f) { let b = -1, bv = Infinity; list.forEach((x, i) => { const v = f(x, i); if (v < bv) { bv = v; b = i; } }); return b; }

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

// ═════════════════════════ 설명(누른 것) ═════════════════════════
const INFO = {
  si: H`<b>규소(Si)</b> — 석영과 유리 모두에서 규소 하나는 산소와 결합한다. (실제로는 산소 4개와 결합한 사면체이지만, 여기서는 평면에 펼쳐 3개만 그렸다.)`,
  o: H`<b>산소(O)</b> — 규소 두 개 사이를 잇는 다리 구실을 한다.`,
  lpt: H`<b>격자점</b> — 결정 속에서 똑같은 환경을 가진 자리. 격자점마다 같은 원자(또는 원자 묶음)가 놓인다.`,
  metal: H`<b>금속 원자</b> — 금속 결정에서는 양이온이 규칙적으로 늘어서고, 자유 전자가 그 사이를 메운다(금속 결합).`,
  piece: H`<b>단위 세포 속의 조각</b> — 단위 세포의 면에서 잘린 원자. 꼭짓점은 ⅛, 모서리는 ¼, 면은 ½ 만 이 세포에 속한다. 나머지 조각은 이웃 세포들이 나눠 가진다.`,
  sphere: H`<b>같은 크기의 공</b> — 금속 원자처럼 모든 방향으로 똑같이 끌어당기는 입자는 공처럼 다루어 가장 빽빽하게 쌓인다.`,
  site: H`<b>오목한 자리</b> — 아래층 공 세 개가 만드는 오목한 곳. B 자리와 C 자리는 서로 붙어 있어서 한 층에 둘 다 쓸 수 없다.`,
  tet: H`<b>사면체 구멍</b> — 공 4개에 둘러싸인 빈틈. 반지름 $0.225r$ 인 공이 꼭 맞는다. 형석($\text{CaF}_2$)의 $\text{F}^-$, 섬아연석(ZnS)의 $\text{Zn}^{2+}$ 가 이 자리에 있다.`,
  oct: H`<b>팔면체 구멍</b> — 공 6개에 둘러싸인 빈틈. 반지름 $0.414r$ 인 공이 꼭 맞는다. 염화 나트륨의 $\text{Na}^+$ 가 이 자리에 있다.`,
  Na: H`<b>나트륨 이온(Na⁺)</b> — 반지름 약 1.02 Å(1 Å = 10⁻¹⁰ m). 전자를 하나 잃어 원자(1.86 Å)보다 훨씬 작다.`,
  Cl: H`<b>염화 이온(Cl⁻)</b> — 반지름 약 1.81 Å. 전자를 하나 얻어 원자(0.99 Å)보다 크다.`,
  Cs: H`<b>세슘 이온(Cs⁺)</b> — 반지름 약 1.74 Å. $\text{Na}^+$ 보다 커서 $\text{Cl}^-$ 8개가 둘러쌀 수 있다.`,
  Ca: H`<b>칼슘 이온(Ca²⁺)</b> — 반지름 약 1.12 Å. 전하가 +2라 $\text{F}^-$ 를 두 배 끌어당긴다.`,
  F: H`<b>플루오린화 이온(F⁻)</b> — 반지름 약 1.31 Å. 형석은 자외선을 받으면 빛을 내는 성질(형광)의 이름이 되었다.`,
  slabI: H`<b>이온 결정의 층</b> — 양이온과 음이온이 번갈아 있다. 한 칸만 밀려도 같은 전하끼리 마주 본다.`,
  slabM: H`<b>금속 양이온</b> — 자유 전자의 바다에 잠겨 있다. 어느 자리로 밀려도 둘레 환경이 같다.`,
  esea: H`<b>자유 전자</b> — 특정 원자에 묶이지 않고 금속 전체를 돌아다니는 전자. 금속이 전기와 열을 잘 전하고, 펴지고 늘어나며, 반짝이는 까닭이다.`,
  beaker: H`<b>비커</b> — 전극 두 개를 넣고 전원과 전구를 이어 전류가 흐르는지 본다.`,
  electrode: H`<b>전극</b> — 전원의 (+)극과 (−)극에 이어진 판. 녹아 있는 이온이 반대 전하의 전극 쪽으로 움직인다.`,
  bulb: H`<b>전구</b> — 전류가 흐르면 켜진다.`,
  C: H`<b>탄소(C)</b> — 다이아몬드에서는 이웃 4개, 흑연에서는 이웃 3개와 공유 결합한다.`,
  pi: H`<b>움직이는 전자</b> — 흑연의 탄소는 전자 4개 중 3개만 결합에 쓴다. 남은 전자들이 층 전체에 퍼져 움직인다.`,
  Si: H`<b>규소(Si)</b> — 산소 4개와 공유 결합해 정사면체의 가운데에 있다.`,
  O: H`<b>산소(O)</b> — 규소 2개를 잇는다. 그래서 규소 1개당 산소는 4 × ½ = 2개이다.`,
  Ow: H`<b>물 분자의 산소</b> — 수소 2개와 공유 결합하고, 이웃 분자의 수소 2개와 수소 결합한다.`,
  H: H`<b>수소(H)</b> — 한쪽 산소와는 공유 결합(짧은 막대), 다른 쪽 산소와는 수소 결합(점선)을 한다.`,
  CO2: H`<b>이산화 탄소 분자</b> — O=C=O, 길이 약 2.3 Å의 곧은 분자. 분자 안의 결합은 강하지만 분자 사이의 힘은 약하다.`,
};

// ═════════════════════════ 탭 ═════════════════════════
const fact = (q, a) => `<details class="fact"><summary>${q}</summary><p>${a}</p></details>`;
const eqCard = (title, list) => `<section class="card"><h3>${title}</h3>${list.map(([e, d]) => `<div class="eq">$$${e}$$${d ? `<small>${d}</small>` : ""}</div>`).join("")}</section>`;
const modeBtns = (attr, list, cur) => `<div class="man"><span style="min-width:52px">보기</span>${list.map(([k, n]) => `<button type="button" data-${attr}="${k}" class="${k === cur ? "on" : ""}">${n}</button>`).join("")}</div>`;
const TABS = {
  amor: { name: "① 결정과 비결정", unit: "s", build: buildAmor, update: updAmor, dur: 46, stages: ST_A, cam: CAM_A[0], onStage: (i) => camFit(CAM_A[i], 1200), graph: graphAmor,
    ui: (t, i) => hlRows("atab", i, (s) => s),
    panel: () => `<section class="card"><h2>결정과 비결정</h2>
      <p>고체는 입자의 배열에 따라 <b>결정</b>과 <b>비결정</b>으로 나뉜다. 석영과 유리는 둘 다 SiO₂이지만, 석영은 결정이고 유리는 비결정이다.</p>${lg([[COL.si, "규소"], [COL.o, "산소"], ["#5fb8ff", "단위"], [COL.hl, "고리"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>결정과 비결정</h3><table class="cmp" id="atab"><tr><th></th><th>결정</th><th>비결정</th></tr>
        <tr data-s="1"><td>입자 배열</td><td>규칙적, 되풀이된다</td><td>불규칙하다</td></tr>
        <tr data-s="3"><td>녹는점</td><td>일정하다</td><td>일정하지 않다(서서히 물러진다)</td></tr>
        <tr data-s="4"><td>깨진 면</td><td>평평한 면(쪼개짐)</td><td>조개껍데기 모양의 곡면</td></tr>
        <tr data-s="4"><td>예</td><td>석영, 소금, 얼음, 금속</td><td>유리, 엿, 고무, 플라스틱</td></tr></table></section>
      ${eqCard("식", [[H`\vec R = n_1\vec a + n_2\vec b + n_3\vec c`, "격자점의 자리: 단위 세포의 세 모서리 벡터를 정수 배($n_1, n_2, n_3$)만큼 더한 곳"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("아위의 깨진 방해석 (1784)", "프랑스의 아위는 떨어뜨려 깨진 방해석 조각들이 모두 같은 모양의 작은 조각으로 쪼개지는 것을 보고, 결정이 아주 작은 같은 단위가 쌓여 만들어진다고 생각했다. 단위 세포 개념의 시작이며, 아위는 ‘결정학의 아버지’로 불린다.")}
        ${fact("유리는 액체일까?", "오래된 성당의 유리창이 아래가 두꺼운 것은 유리가 흘러내려서가 아니라 처음부터 고르지 않게 만들어졌기 때문이다. 상온의 유리가 눈에 띄게 흐르려면 우주의 나이보다 긴 시간이 걸린다. 유리는 배열만 액체처럼 불규칙한 고체이다.")}
        ${fact("준결정 (셰흐트만, 2011 노벨상)", "1982년 셰흐트만은 규칙적이지만 되풀이되지 않는, 5회 대칭을 가진 합금을 발견했다. ‘결정은 반드시 되풀이된다’는 상식과 달라 오랫동안 비웃음을 받았지만, 결국 결정의 정의를 바꾸었다.")}
        ${fact("결정을 기르는 법", "소금물이나 백반 용액을 천천히 증발시키면 입자들이 자리를 찾아 차곡차곡 쌓여 큰 결정이 된다. 너무 빨리 식히면 자리를 찾을 시간이 없어 작은 결정이나 비결정이 된다.")}
      </section>
      ${selCard}` },
  metal: { name: "② 금속 결정과 단위 세포", unit: "s", build: buildMetal, update: updMetal, dur: 50, stages: ST_M, cam: CAM_M[0], onStage: (i) => { camFit(CAM_M[i], 1200); NM.zoom = null; }, graph: graphMetal, bind: bindMetal,
    ui: (t, i) => hlRows("mtab", i, (s) => s),
    meter: (t) => { const i = stageIdx(t), k = ST_M[i].k; return k === "trio" ? ["충전율", "52 · 68 · 74%"] : ["단위 세포 속 원자", `${LAT[k].per}개 · 배위수 ${LAT[k].cn}`]; },
    panel: () => `<section class="card"><h2>금속 결정과 단위 세포</h2>
      <p>금속 원자는 공처럼 규칙적으로 쌓인다. 쌓는 방법에 따라 단위 세포 속 원자 수, <b>배위수</b>(한 원자에 맞닿은 이웃 수), 공간을 채우는 비율이 다르다. 단계마다 공-막대 → 공간 채움 → 단위 세포 자르기 → 배위수 순서로 보여 준다.</p>
      ${modeBtns("mode", [["auto", "자동"], ["ball", "공-막대"], ["fill", "공간 채움"], ["cut", "단위 세포 자르기"], ["cn", "배위수"]], NM.mode)}
      ${lg([[COL.cu, "단위 세포 속 원자"], [COL.metal, "이웃 세포의 원자"], [COL.hl, "기준 원자"], [COL.nb, "맞닿은 이웃"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>세 가지 단위 세포</h3><table class="cmp" id="mtab"><tr><th></th><th>원자 수</th><th>배위수</th><th>a와 r</th><th>충전율</th></tr>
        <tr data-s="0"><td>단순 입방</td><td>1</td><td>6</td><td>$a = 2r$</td><td>52%</td></tr>
        <tr data-s="1"><td>체심 입방</td><td>2</td><td>8</td><td>$\\sqrt3 a = 4r$</td><td>68%</td></tr>
        <tr data-s="2"><td>면심 입방</td><td>4</td><td>12</td><td>$\\sqrt2 a = 4r$</td><td>74%</td></tr></table>
        <p style="font-size:12.5px">체심 입방: Li, Na, K, Fe(상온), Cr, W · 면심 입방: Al, Ca, Ni, Cu, Ag, Au, Pt, Pb</p></section>
      ${eqCard("식", [[H`N = 8\times\tfrac18 + 6\times\tfrac12 + 1\times 1`, "꼭짓점 ⅛, 면 ½, 가운데 1 (면심 입방은 첫째와 둘째 항, 체심 입방은 첫째와 셋째 항)"], [H`\text{충전율} = \frac{N \times \tfrac43\pi r^3}{a^3}`, H`면심 입방: $\dfrac{4\cdot\tfrac43\pi r^3}{(2\sqrt2\,r)^3} = \dfrac{\pi}{3\sqrt2} \approx 0.74$`], [H`\rho = \frac{N\,M}{N_A\,a^3}`, "밀도: 단위 세포 하나의 질량 ÷ 부피 (M: 몰 질량, N_A: 아보가드로수)"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("X선으로 결정을 보다 (1912~1913)", "라우에는 결정에 X선을 쏘면 회절 무늬가 생기는 것을 발견했다(1914 노벨상). 이어서 브래그 부자는 원자 층에서 반사된 X선이 $2d\\sin\\theta = n\\lambda$ 를 만족할 때 강해진다는 것을 밝혀 소금의 구조를 처음 알아냈다(1915 노벨상). 아들 로런스는 25세로, 지금도 가장 젊은 노벨 물리학상 수상자이다.")}
        ${fact("철은 온도에 따라 구조가 바뀐다", "철은 상온에서 체심 입방이지만 912 °C 이상에서는 면심 입방이 된다. 강철을 뜨겁게 했다가 물에 담가 급히 식히면(담금질) 구조가 바뀌는 도중에 굳어 매우 단단해진다.")}
        ${fact("면심 입방 금속이 잘 늘어나는 까닭", "면심 입방에는 원자가 가장 빽빽한 평면이 여러 방향으로 있어 층이 미끄러질 길이 많다. 금 1 g으로 수 km 길이의 금실이나 약 1 m² 넓이의 금박을 만들 수 있다.")}
        ${fact("케플러의 추측 (1611 → 1998)", "케플러는 같은 공을 가장 빽빽하게 쌓는 방법이 74%의 면심 입방(과일 가게의 오렌지 쌓기)이라고 추측했다. 이 추측은 1998년에야 컴퓨터를 이용해 증명되었다.")}
      </section>
      ${selCard}` },
  pack: { name: "③ 조밀 쌓기", unit: "s", build: buildPack, update: updPack, dur: 46, stages: ST_P, cam: CAM_P[0], onStage: (i) => camFit(CAM_P[i], 1200), graph: graphPack,
    ui: (t, i) => hlRows("ptab", i, (s) => s),
    panel: () => `<section class="card"><h2>조밀 쌓기 — 공을 가장 빽빽하게</h2>
      <p>같은 크기의 공을 층층이 쌓을 때, 셋째 층을 어디에 얹느냐에 따라 두 가지 구조가 생긴다. 둘 다 배위수 12, 충전율 74%로 가장 빽빽하다.</p>${lg([[COL.A, "A층"], [COL.Bl, "B층"], [COL.Cl, "C층"], [COL.hl, "면심 입방 단위 세포"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>두 가지 조밀 쌓기</h3><table class="cmp" id="ptab"><tr><th></th><th>쌓는 순서</th><th>예</th></tr>
        <tr data-s="2"><td>육방 밀집 구조</td><td>ABAB…</td><td>Mg, Zn, Ti, Co</td></tr>
        <tr data-s="3"><td>입방 밀집 구조<br>(= 면심 입방)</td><td>ABCABC…</td><td>Al, Cu, Ag, Au</td></tr></table></section>
      ${eqCard("구멍의 크기", [[H`r_{\text{사면체}} = \left(\sqrt{\tfrac32} - 1\right) r \approx 0.225\,r`, "공 4개 사이"], [H`r_{\text{팔면체}} = \left(\sqrt2 - 1\right) r \approx 0.414\,r`, "공 6개 사이"], [H`h = 2r\sqrt{\tfrac23} \approx 1.633\,r`, "층 사이의 높이"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("구멍의 수", "조밀 쌓기에서 공 하나당 팔면체 구멍은 1개, 사면체 구멍은 2개 있다. 그래서 면심 입방 단위 세포(공 4개)에는 팔면체 구멍 4개, 사면체 구멍 8개가 있다 — ④ 탭의 NaCl과 CaF₂가 이 구멍을 채운 구조이다.")}
        ${fact("과일 가게의 오렌지", "오렌지를 피라미드 모양으로 쌓으면 저절로 조밀 쌓기가 된다. 위에서 보면 층마다 공이 아래층의 오목한 곳에 앉아 있다.")}
        ${fact("쌓임 결함", "실제 금속에서는 ABCABC… 사이에 가끔 ABCAB<b>A</b>BC… 처럼 순서가 어긋난 곳(쌓임 결함)이 생긴다. 이런 결함이 금속의 강도에 큰 영향을 준다.")}
      </section>
      ${selCard}` },
  ion: { name: "④ 이온 결정", unit: "s", build: buildIon, update: updIon, dur: 54, stages: ST_I, cam: CAM_I[0], onStage: (i) => { camFit(CAM_I[i], 1200); NI.zoom = null; }, graph: graphIon, bind: bindIon,
    ui: (t, i) => hlRows("itab", i, (s) => s),
    panel: () => `<section class="card"><h2>이온 결정</h2>
      <p>양이온과 음이온이 <b>정전기적 인력</b>으로 규칙적으로 쌓인 결정이다. 이온의 크기 비와 전하 비가 구조를 정한다. 단계마다 공간 채움 → 단위 세포 자르기 → 배위수 순서로 보여 준다.</p>
      ${modeBtns("imode", [["auto", "자동"], ["fill", "공간 채움"], ["cut", "단위 세포 자르기"], ["ball", "공-막대 · 배위수"]], NI.mode)}
      ${lg([[COL.na, "Na⁺"], [COL.cl, "Cl⁻"], [COL.cs, "Cs⁺"], [COL.ca, "Ca²⁺"], [COL.f, "F⁻"], [COL.e, "자유 전자"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>세 가지 이온 결정</h3><table class="cmp" id="itab"><tr><th></th><th>단위 세포 속</th><th>배위수</th><th>반지름 비</th></tr>
        <tr data-s="0"><td>NaCl</td><td>Na⁺ 4, Cl⁻ 4</td><td>6 : 6</td><td>0.56</td></tr>
        <tr data-s="1"><td>CsCl</td><td>Cs⁺ 1, Cl⁻ 1</td><td>8 : 8</td><td>0.96</td></tr>
        <tr data-s="2"><td>CaF₂</td><td>Ca²⁺ 4, F⁻ 8</td><td>8 : 4</td><td>0.85</td></tr></table></section>
      ${eqCard("식", [[H`F = k\frac{q_1 q_2}{r^2}`, "이온 사이의 힘(쿨롱 법칙): 전하가 클수록, 거리가 가까울수록 세다"], [H`\text{녹는점: } \text{MgO}\ (2852\ ^\circ\text{C}) > \text{NaCl}\ (801\ ^\circ\text{C})`, H`$\text{Mg}^{2+}, \text{O}^{2-}$ 는 전하가 2배이고 더 작아서 힘이 훨씬 세다`], [H`\frac{r_+}{r_-}:\ 0.225 \sim 0.414 \to 4,\ \ 0.414 \sim 0.732 \to 6,\ \ 0.732 \text{ 이상} \to 8`, "반지름 비에 따른 배위수(대략적인 규칙)"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("소금 결정이 정육면체인 까닭", "NaCl의 단위 세포가 정육면체이고, 이온이 세 방향으로 똑같이 쌓이기 때문이다. 소금 알갱이를 돋보기로 보면 작은 정육면체이고, 깨뜨려도 정육면체 면을 따라 쪼개진다(쪼개짐).")}
        ${fact("브래그가 처음 푼 구조", "1913년 브래그 부자가 X선으로 처음 알아낸 결정 구조가 바로 NaCl이다. 이로써 소금 속에 ‘NaCl 분자’는 없고 이온이 번갈아 늘어서 있을 뿐이라는 것이 밝혀졌다.")}
        ${fact("이온 결정이 물에 녹는 까닭", "극성인 물 분자가 이온을 둘러싸 끌어당긴다(수화). 물 분자의 산소(−) 쪽은 양이온을, 수소(+) 쪽은 음이온을 향한다.")}
        ${fact("형석의 이름", "형석(fluorite)은 녹는 온도가 낮아 제철할 때 ‘흐르게 하는 돌’(라틴어 fluere)로 썼다. 자외선을 받아 빛나는 현상인 형광(fluorescence)도 형석에서 이름을 땄다.")}
      </section>
      ${selCard}` },
  cov: { name: "⑤ 공유 결정과 분자 결정", unit: "s", build: buildCov, update: updCov, dur: 52, stages: ST_C, cam: CAM_C[0], onStage: (i) => camFit(CAM_C[i], 1200), graph: graphCov,
    ui: (t, i) => hlRows("ctab", i, (s) => s),
    panel: () => `<section class="card"><h2>공유 결정과 분자 결정</h2>
      <p><b>공유 결정</b>은 원자 전체가 공유 결합으로 이어진 거대한 그물이고, <b>분자 결정</b>은 분자들이 약한 분자 사이 힘(수소 결합 포함)으로 쌓인 것이다.</p>${lg([[COL.c, "탄소"], [COL.si, "규소"], [COL.o, "산소"], [COL.h, "수소"], [COL.e, "움직이는 전자"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="430"></canvas><p style="font-size:12px">* 다이아몬드와 흑연은 보통 압력에서 녹지 않고 승화한다. 값은 대략적인 값이다.</p></section>
      ${stagesCard()}
      <section class="card"><h3>네 가지 결정</h3><table class="cmp" id="ctab"><tr><th></th><th>입자와 힘</th><th>녹는점</th><th>전기</th><th>예</th></tr>
        <tr data-s="5"><td>금속</td><td>양이온 + 자유 전자</td><td>다양</td><td>고체도 통함</td><td>Cu, Fe, Na</td></tr>
        <tr data-s="5"><td>이온</td><td>양·음이온, 정전기력</td><td>높다</td><td>녹이면 통함</td><td>NaCl, CaF₂</td></tr>
        <tr data-s="0"><td>공유</td><td>원자, 공유 결합 그물</td><td>매우 높다</td><td>안 통함(흑연 예외)</td><td>다이아몬드, 석영</td></tr>
        <tr data-s="4"><td>분자</td><td>분자, 분자 사이 힘</td><td>낮다</td><td>안 통함</td><td>얼음, 드라이아이스, 아이오딘</td></tr></table></section>
      ${eqCard("식", [[H`\rho_{\text{얼음}} = 0.917\ \text{g/cm}^3 < \rho_{\text{물}} = 1.000\ \text{g/cm}^3`, "얼음은 빈 공간이 많아 물보다 밀도가 작다 (물은 4 °C에서 가장 무겁다)"], [H`\text{Si} : \text{O} = 1 : 4\times\tfrac12 = 1 : 2`, "석영의 화학식이 SiO₂인 까닭"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("다이아몬드와 흑연: 동소체", "둘 다 탄소로만 되어 있지만 배열이 달라 성질이 정반대이다. 이렇게 같은 원소로 된 다른 물질을 동소체라 한다. 보통 압력에서는 흑연이 더 안정하지만, 상온에서는 다이아몬드가 흑연으로 바뀌는 변화가 너무 느려 사실상 일어나지 않는다.")}
        ${fact("그래핀 (2010 노벨상)", "흑연에서 한 층만 떼어 낸 것이 그래핀이다. 가임과 노보셀로프는 2004년 스카치테이프로 흑연을 계속 벗겨 내어 그래핀을 얻었다. 원자 한 층 두께이지만 강철보다 강하고 전기를 아주 잘 통한다.")}
        ${fact("얼음이 물에 뜨지 않는다면", "얼음이 물보다 무거웠다면 겨울에 호수가 바닥부터 얼어 물고기가 살 수 없었을 것이다. 물 위에 뜬 얼음이 아래의 물을 덮어 따뜻하게 지켜 준다.")}
        ${fact("인공 다이아몬드", "1954년 제너럴 일렉트릭은 금속 촉매와 함께 흑연에 수만 기압, 1500 °C가 넘는 온도를 가해 다이아몬드를 만들었다. 지금은 공업용 다이아몬드 대부분이 인공이다.")}
      </section>
      ${selCard}` },
};
