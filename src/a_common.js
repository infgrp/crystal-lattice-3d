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
