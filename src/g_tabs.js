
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
