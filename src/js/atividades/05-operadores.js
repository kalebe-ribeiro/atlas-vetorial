/* Atividade 5 · Divergente, rotacional e limite local.  Frente C.
 *
 * F_{a,b,s} = ((a + s)x − by, bx + (a − s)y)     F₁ = (x³, 0)     F₂ = (0, x³)
 * Cisalhamento (y, 0)     Vórtice G = (−y, x)/(x² + y²)
 *
 * Conta à mão (valores esperados da tabela de validação):
 *   J F_{a,b,s} = [[a + s, −b], [b, a − s]] = a·I (expansão) + b·[[0, −1], [1, 0]] (rotação) + s·[[1, 0], [0, −1]] (deformação).
 *   div = 2a, rot = 2b; s não entra em nenhum dos dois: deforma sem mudar área nem girar.
 *   a = b = 0, s = 1: F = (x, −y), sela; área conservada, rotor ideal parado, disco vira elipse.
 *   a = s = 0, b = 1: rotação rígida; região material e rotor ideal giram juntos (ângulo t).
 *   (y, 0): div 0, rot −1. Trajetórias horizontais x = x₀ + y₀t; o rotor ideal gira a −1/2 rad/s
 *   (metade do rotacional), mas a região material é cisalhada, não girada.
 *   G: div 0 e rot 0 fora da origem; trajetórias circulares com velocidade angular 1/ρ².
 *   Um rotor longe da origem não gira (rot 0), embora orbite a origem.
 *
 *   Limite local num disco D(c, r), com ν exterior e T anti-horária:
 *     fluxo/área = (1/πr²)∮F·ν ds → div F(c)      circulação/área = (1/πr²)∮F·T ds → rot F(c)
 *   Lineares: quocientes exatos para todo r (2a e 2b).
 *   F₁: div = 3x²; ∮F₁·ν = ∬3x² dA = 3πr²c₁² + 3πr⁴/4, logo fluxo/área = 3c₁² + 3r²/4.
 *   F₂: rot = 3x²; circulação/área = 3c₁² + 3r²/4 pelo mesmo cálculo.
 *   Erro = 3r²/4: dividir o raio por 2 divide o erro por 4 (ordem 2).
 *   G com a origem dentro do disco: circulação 2π para todo r, quociente 2/r² → ∞,
 *   embora rot G = 0 em cada ponto do disco perfurado — o teorema exige campo diferenciável em D.
 *
 * O numérico usa atlasNum.lineFlux2 / lineWork no círculo (Gauss–Legendre) e
 * atlasNum.div / curl2 (diferença central) para o operador pontual.
 */
(() => {
  'use strict';
  const N = window.atlasNum, V = window.atlasValid, C = window.atlasCore, P = window.atlasParam;
  const PI = Math.PI, H = 0.01, T_MAX = 3, BOUNDARY_N = 240;

  /** Campo pelo nome; prm = { a, b, s } para F_{a,b,s}. */
  function fieldOf(name, prm = {}) {
    const { a = 0, b = 0, s = 0 } = prm;
    switch (name) {
      case 'Fabs': return p => [(a + s) * p[0] - b * p[1], b * p[0] + (a - s) * p[1]];
      case 'cis': return p => [p[1], 0];
      case 'vortice': return p => { const q = p[0] * p[0] + p[1] * p[1]; return [-p[1] / q, p[0] / q]; };
      case 'F1': return p => [p[0] ** 3, 0];
      case 'F2': return p => [0, p[0] ** 3];
      default: throw new Error(`Campo desconhecido "${name}"`);
    }
  }
  const singularOf = name => (name === 'vortice' ? [[0, 0]] : []);
  const circle = (c, r) => ({ a: 0, b: 2 * PI, at: t => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], d: t => [-r * Math.sin(t), r * Math.cos(t)] });

  /** Quocientes de fronteira no disco D(c, r): fluxo/área e circulação/área. */
  function quotients(name, prm, c, r) {
    const F = fieldOf(name, prm), curve = circle(c, r), opts = { singular: singularOf(name) };
    const fl = N.lineFlux2(F, curve, opts), ci = N.lineWork(F, curve, opts), A = PI * r * r;
    if (fl.status !== 'ok') return { status: fl.status, message: fl.message, flux: null, circ: null };
    return { status: 'ok', flux: fl.value / A, circ: ci.value / A, fluxTotal: fl.value, circTotal: ci.value };
  }
  /** Operadores pontuais por diferença central (não pela fórmula). */
  function pointwise(name, prm, c) { const F = fieldOf(name, prm); return { div: N.div(F, c), curl: N.curl2(F, c) }; }

  /** Erros |quociente − operador| para r, r/2, …, r/2^(k−1). */
  function convergence(name, prm, c, r0, k = 7) {
    const op = pointwise(name, prm, c), out = [];
    for (let j = 0; j < k; j++) {
      const r = r0 / 2 ** j, q = quotients(name, prm, c, r);
      out.push({ r, flux: q.flux, circ: q.circ, errFlux: q.status === 'ok' ? Math.abs(q.flux - op.div) : null, errCirc: q.status === 'ok' ? Math.abs(q.circ - op.curl) : null });
    }
    return out;
  }
  /** Ordem observada log₂(e(r)/e(r/2)); null se o erro já é ruído. */
  const order = (e0, e1) => (e0 > 1e-9 && e1 > 1e-11 ? Math.log2(e0 / e1) : null);

  /* ---------- Região material e rotor ideal ---------- */

  function transportRun(name, prm, c, r, tMax = T_MAX) {
    const F = fieldOf(name, prm), steps = Math.round(tMax / H);
    const pts0 = Array.from({ length: BOUNDARY_N }, (_, k) => [c[0] + r * Math.cos(2 * PI * k / BOUNDARY_N), c[1] + r * Math.sin(2 * PI * k / BOUNDARY_N)]);
    let pts = pts0, ctr = c.slice(), mark = [c[0] + r, c[1]], angle = 0;
    const states = [{ pts, ctr, mark, angle }];
    for (let k = 0; k < steps; k++) {
      const mid = C.rk4(F, ctr, H / 2);
      angle += H * N.curl2(F, mid) / 2;            // rotor ideal: dθ/dt = rot F(centro)/2
      pts = pts.map(p => C.rk4(F, p, H)); ctr = C.rk4(F, ctr, H); mark = C.rk4(F, mark, H);
      states.push({ pts, ctr, mark, angle });
    }
    return states;
  }
  const areaOf = pts => N.polygonArea(pts);
  /** Ângulo do raio marcado da região material em relação à posição inicial. */
  const markAngle = st => Math.atan2(st.mark[1] - st.ctr[1], st.mark[0] - st.ctr[0]);

  /* ---------- Validação ---------- */

  const qcase = (id, label, campo, q, prm, analytic, extra = {}) => ({
    id, label, params: { campo, q, ...prm }, analytic,
    run: p => { const r = quotients(p.campo, p, [p.x0, p.y0], p.r); return r.status === 'ok' ? (p.q === 'fluxo' ? r.flux : r.circ) : r; },
    tol: { abs: 1e-9, rel: 1e-9 }, ...extra
  });
  V.define('5', {
    title: 'Divergente, rotacional e limite local',
    cases: [
      qcase('sela', 'a = b = 0, s = 1: fluxo/área = div = 0', 'Fabs', 'fluxo', { a: 0, b: 0, s: 1, x0: 0.7, y0: -0.3, r: 0.5 }, 0),
      qcase('rot', 'a = s = 0, b = 1: circulação/área = rot = 2', 'Fabs', 'circ', { a: 0, b: 1, s: 0, x0: 0.7, y0: -0.3, r: 0.5 }, 2),
      qcase('cis', 'Cisalhamento (y, 0) fora da origem: circulação/área = −1', 'cis', 'circ', { x0: 1, y0: 2, r: 0.3 }, -1),
      qcase('vort', 'Vórtice, disco fora da origem: circulação = 0', 'vortice', 'circ', { x0: 2, y0: 0, r: 1 }, 0),
      { id: 'vortDentro', label: 'Vórtice, origem dentro do disco: circulação = 2π (não é rot·área)', params: { campo: 'vortice', x0: 0.3, y0: 0, r: 1 },
        analytic: 2 * PI, run: p => quotients('vortice', p, [p.x0, p.y0], p.r).circTotal, tol: { abs: 1e-9 } },
      { id: 'vortPela', label: 'Vórtice, círculo pela origem: singular', params: { campo: 'vortice', x0: 1, y0: 0, r: 1 },
        expect: 'singular', run: p => N.lineWork(fieldOf('vortice'), circle([p.x0, p.y0], p.r), { singular: [[0, 0]] }) },
      qcase('F1', 'F₁: fluxo/área = 3c₁² + 3r²/4', 'F1', 'fluxo', { x0: 1, y0: 0.5, r: 0.2 }, p => 3 * p.x0 ** 2 + 3 * p.r ** 2 / 4),
      qcase('F2', 'F₂: circulação/área = 3c₁² + 3r²/4', 'F2', 'circ', { x0: -0.6, y0: 1.2, r: 0.35 }, p => 3 * p.x0 ** 2 + 3 * p.r ** 2 / 4, { inedito: true }),
      { id: 'ordem', label: 'F₁: erro(r)/erro(r/2) = 4 (ordem 2)', params: { campo: 'F1', x0: 0.8, y0: -0.4, r: 0.4 },
        analytic: 4, run: p => { const c = convergence('F1', {}, [p.x0, p.y0], p.r, 2); return c[0].errFlux / c[1].errFlux; }, tol: { abs: 1e-4 },
        note: 'O operador pontual vem de diferença central (erro ~10⁻¹⁰); por isso a razão bate com 4 só até ~10⁻⁵ em r/2 = 0,2.' },
      { id: 'area', label: 'Região material: área πr²e^(2at) com s ≠ 0', params: { campo: 'Fabs', a: 0.2, b: 0.4, s: 0.7, r: 0.6, t: 1.5 },
        analytic: p => PI * p.r ** 2 * Math.exp(2 * p.a * p.t),
        run: p => areaOf(transportRun('Fabs', p, [0.3, -0.2], p.r, p.t).at(-1).pts), tol: { rel: 1e-3 }, inedito: true,
        note: 'Polígono de 240 vértices inscrito na curva: erro relativo ≈ 2·10⁻⁴ antes de qualquer transporte.' }
    ]
  });

  window.atlasAtividade5 = Object.freeze({ fieldOf, circle, quotients, pointwise, convergence, order, transportRun, areaOf, markAngle });

  /* ---------- Interface ---------- */

  if (!window.atlasProjeto) return;
  window.atlasProjeto.register({ id: 'atividade-5', tab: 'divergence', title: 'Atividade 5 · Divergente, rotacional e limite local', mount });

  const fmt = v => (v === null || !Number.isFinite(v) ? 'n/d' : Math.abs(v) < 1e-12 ? '0' : String(Number(v.toPrecision(5))).replace('.', ',').replace('-', '−'));
  const sci = v => (v === null || !Number.isFinite(v) ? 'n/d' : v === 0 ? '0' : v.toExponential(2).replace('.', ',').replace('-', '−'));
  const NAMES = { Fabs: 'F = ((a + s)x − by, bx + (a − s)y)', cis: 'Cisalhamento (y, 0)', vortice: 'Vórtice G = (−y, x)/(x² + y²)', F1: 'F₁ = (x³, 0)', F2: 'F₂ = (0, x³)' };

  function mount(root) {
    const doc = root.ownerDocument;
    const mk = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    const labeled = (text, el) => { const l = mk('label', 'atv-field'); l.append(mk('span', '', text), el); return l; };
    const select = opts => { const s = mk('select', 'atv-select'); for (const k of opts) { const o = mk('option', '', NAMES[k]); o.value = k; s.appendChild(o); } return s; };
    const rowsTo = (dl, rows) => { while (dl.firstChild) dl.firstChild.remove(); for (const [k, v] of rows) { dl.appendChild(mk('dt', '', k)); dl.appendChild(mk('dd', '', v)); } };
    function sizeCanvas(cv, h) {
      const w = Math.max(160, cv.parentNode.clientWidth || 300), d = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      cv.style.height = h + 'px';
      const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      return { g, w, h };
    }
    function plane(cv, h, half, center = [0, 0]) {
      const { g, w } = sizeCanvas(cv, h), s = Math.min(w, h) / (2 * half);
      const X = x => w / 2 + (x - center[0]) * s, Y = y => h / 2 - (y - center[1]) * s;
      g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#dee1e4'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(center[0] - 2 * half), Y(0)); g.lineTo(X(center[0] + 2 * half), Y(0)); g.moveTo(X(0), Y(center[1] - 2 * half)); g.lineTo(X(0), Y(center[1] + 2 * half)); g.stroke();
      return { g, w, h, X, Y, s };
    }
    function arrows(V2, F, half, center, color) {
      const n = 15, g = V2.g;
      g.strokeStyle = color; g.lineWidth = 1;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const p = [center[0] - half + (i + 0.5) * 2 * half / n, center[1] - half + (j + 0.5) * 2 * half / n], v = F(p), m = Math.hypot(...v);
        if (!(m > 1e-12) || !Number.isFinite(m)) continue;
        const L = 0.4 * 2 * half / n;
        g.beginPath(); g.moveTo(V2.X(p[0]), V2.Y(p[1])); g.lineTo(V2.X(p[0] + v[0] / m * L), V2.Y(p[1] + v[1] / m * L)); g.stroke();
      }
    }

    const wrap = mk('div', 'atv');
    const head = mk('div', 'atv-head'), expr = mk('p', 'atv-expr'), msg1 = mk('p', 'atv-class');
    head.append(expr, msg1);

    /* --- parte 1: região material × rotor ideal --- */
    const clockBox = mk('div', 'atv-clock');
    const g1 = mk('div', 'atv-grid'), c1 = mk('div', 'atv-controls'), st1 = mk('div', 'atv-stage'), side1 = mk('div', 'atv-side');
    const kind1 = select(['Fabs', 'cis', 'vortice']);
    const box1 = mk('div', 'atv-controls'), boxAbs = mk('div', 'atv-controls');
    c1.append(labeled('Campo', kind1), boxAbs, box1);
    const cv1 = mk('canvas', 'atv-canvas'); cv1.setAttribute('aria-label', 'Região material, raio marcado e rotor ideal');
    st1.append(cv1, mk('p', 'atv-legend', 'tracejado: disco inicial · teal: região material e raio marcado · laranja: rotor ideal (gira a rot/2)'));
    const read1 = mk('dl', 'atv-read'); side1.append(read1);
    g1.append(c1, st1, side1);

    /* --- parte 2: limite local --- */
    const msg2 = mk('p', 'atv-class');
    const g2 = mk('div', 'atv-grid'), c2 = mk('div', 'atv-controls'), st2 = mk('div', 'atv-stage'), side2 = mk('div', 'atv-side');
    const kind2 = select(['F1', 'F2', 'Fabs', 'cis', 'vortice']);
    const box2 = mk('div', 'atv-controls');
    const halve = mk('button', 'atv-btn', 'Raio ÷ 2'); halve.type = 'button';
    c2.append(labeled('Campo', kind2), box2, halve, mk('p', 'atv-legend', 'F_{a,b,s} usa os mesmos a, b, s da parte de cima.'));
    const cv2 = mk('canvas', 'atv-canvas'); cv2.setAttribute('aria-label', 'Disco com componentes normal e tangencial na fronteira');
    const cvErr = mk('canvas', 'atv-canvas'); cvErr.setAttribute('aria-label', 'Erro do quociente contra o raio, escala log-log');
    st2.append(cv2, mk('p', 'atv-legend', 'verde: F·ν (normal exterior) · lilás: F·T (tangencial) · barras para fora/anti-horárias = positivo'), cvErr, mk('p', 'atv-legend', 'Erro |quociente − operador pontual| × raio (log-log); guia tracejada: inclinação 2'));
    const read2 = mk('dl', 'atv-read'); side2.append(read2);
    g2.append(c2, st2, side2);

    const theory = mk('details', 'atv-theory');
    theory.append(mk('summary', '', 'Investigação matemática'));
    [
      'J F_{a,b,s} = a·I + b·[[0, −1], [1, 0]] + s·[[1, 0], [0, −1]]: expansão, rotação e deformação. div = 2a e rot = 2b; s não aparece em nenhum dos dois: deforma a região sem mudar área e sem girar o rotor ideal.',
      'O rotor ideal é um cata-vento infinitesimal: gira com velocidade angular rot/2 no ponto onde está. A região material é o conjunto de partículas: com s ≠ 0 ela estica, e seu raio marcado gira com velocidade diferente do rotor.',
      '(y, 0): trajetórias horizontais, rot = −1. O rotor gira a −1/2 rad/s, mas a região é cisalhada. Vórtice G: rot = 0 fora da origem; partículas giram em torno da origem, mas o rotor longe dela não gira.',
      'Fluxo/área = (1/πr²)∮F·ν ds e circulação/área = (1/πr²)∮F·T ds tendem a div F(c) e rot F(c). Para F₁ = (x³, 0), fluxo/área = 3c₁² + 3r²/4: erro 3r²/4, ordem 2. F₂ = (0, x³) dá o mesmo na circulação.',
      'Com a origem dentro do disco, a circulação de G é 2π para todo r: o quociente cresce como 2/r² e não tende ao rotacional pontual (0), porque G não é diferenciável dentro do disco.'
    ].forEach(t => theory.append(mk('p', '', t)));
    const validBox = mk('div', 'atv-valid');
    wrap.append(head, clockBox, g1, mk('h4', 'atv-plot-title', 'Limite local: quocientes de fronteira'), msg2, g2, theory, validBox);
    root.appendChild(wrap);

    const prm = { a: 0, b: 0.5, s: 0.6 }, reg = { cx: 0.8, cy: 0.4, r: 0.6 }, loc = { x0: 1, y0: 0.5, r: 0.4 };
    let t = 0, states = null, dirty = true, raf = 0;
    const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    const grpAbs = P.group(boxAbs, [
      { name: 'a', label: 'a', min: -1, max: 1, value: prm.a }, { name: 'b', label: 'b', min: -2, max: 2, value: prm.b }, { name: 's', label: 's', min: -1, max: 1, value: prm.s }
    ], v => { Object.assign(prm, v); dirty = true; schedule(); });
    const grp1 = P.group(box1, [
      { name: 'cx', label: 'centro x', min: -2, max: 2, value: reg.cx }, { name: 'cy', label: 'centro y', min: -2, max: 2, value: reg.cy }, { name: 'r', label: 'raio', min: 0.1, max: 1.5, value: reg.r, gt: 0 }
    ], v => { Object.assign(reg, v); dirty = true; schedule(); });
    const grp2 = P.group(box2, [
      { name: 'x0', label: 'centro x', min: -2, max: 2, value: loc.x0 }, { name: 'y0', label: 'centro y', min: -2, max: 2, value: loc.y0 }, { name: 'r', label: 'raio r', min: 0.001, max: 1.5, step: 0.001, value: loc.r, gt: 0 }
    ], v => { Object.assign(loc, v); schedule(); });
    halve.addEventListener('click', () => { grp2.setAll({ r: loc.r / 2 }); Object.assign(loc, grp2.values()); schedule(); });
    kind1.addEventListener('change', () => { dirty = true; schedule(); });
    kind2.addEventListener('change', schedule);
    const clock = P.clock(clockBox, { tMax: T_MAX, speed: 0.5, onTick: tt => { t = tt; schedule(); } });
    const table = V.table(validBox, '5', {
      onApply: p => {
        if (p.a !== undefined) { grpAbs.setAll({ a: p.a, b: p.b, s: p.s }); Object.assign(prm, grpAbs.values()); }
        if (p.t !== undefined) { kind1.value = 'Fabs'; grp1.setAll({ cx: 0.3, cy: -0.2, r: p.r }); Object.assign(reg, grp1.values()); dirty = true; clock.set(p.t); }
        else { kind2.value = p.campo; grp2.setAll({ x0: p.x0, y0: p.y0, r: p.r }); Object.assign(loc, grp2.values()); }
        schedule();
      }
    });

    function drawMaterial() {
      const name = kind1.value;
      boxAbs.style.display = name === 'Fabs' ? '' : 'none';
      expr.textContent = NAMES[name];
      if (dirty) {
        try { states = transportRun(name, prm, [reg.cx, reg.cy], reg.r); } catch (e) { states = null; msg1.textContent = 'Erro: ' + e.message; }
        dirty = false;
      }
      if (!states) return;
      const k = Math.min(states.length - 1, Math.round(t / H)), st = states[k], F = fieldOf(name, prm);
      const half = 3, V2 = plane(cv1, Math.min(Math.max(220, st1.clientWidth || 300), 420), half), g = V2.g;
      arrows(V2, F, half, [0, 0], 'rgba(112,151,184,.45)');
      const path = (pts, close) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, V2.X(p[0]), V2.Y(p[1]))); if (close) g.closePath(); };
      g.setLineDash([4, 4]); g.strokeStyle = 'rgba(93,96,98,.6)'; path(states[0].pts, true); g.stroke(); g.setLineDash([]);
      g.fillStyle = 'rgba(0,125,116,.22)'; g.strokeStyle = '#007d74'; g.lineWidth = 1.6; path(st.pts, true); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(V2.X(st.ctr[0]), V2.Y(st.ctr[1])); g.lineTo(V2.X(st.mark[0]), V2.Y(st.mark[1])); g.lineWidth = 2.5; g.stroke();
      // rotor ideal: cruz de raio r no centro transportado
      g.strokeStyle = '#995a00'; g.lineWidth = 2.5;
      for (const d of [0, PI / 2]) {
        const ang = st.angle + d, dx = reg.r * 0.8 * Math.cos(ang), dy = reg.r * 0.8 * Math.sin(ang);
        g.beginPath(); g.moveTo(V2.X(st.ctr[0] - dx), V2.Y(st.ctr[1] - dy)); g.lineTo(V2.X(st.ctr[0] + dx), V2.Y(st.ctr[1] + dy)); g.stroke();
      }
      g.fillStyle = '#995a00'; g.beginPath(); g.arc(V2.X(st.ctr[0] + reg.r * 0.8 * Math.cos(st.angle)), V2.Y(st.ctr[1] + reg.r * 0.8 * Math.sin(st.angle)), 4, 0, 2 * PI); g.fill();
      const A0 = areaOf(states[0].pts), A = areaOf(st.pts), op = pointwise(name, prm, st.ctr);
      let dmax = 0, dmin = Infinity;
      for (const p of st.pts) { const d = Math.hypot(p[0] - st.ctr[0], p[1] - st.ctr[1]); dmax = Math.max(dmax, d); dmin = Math.min(dmin, d); }
      let turn = markAngle(st) - markAngle(states[0]); turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      const rows = [['t', fmt(t)], ['centro', `(${fmt(st.ctr[0])}; ${fmt(st.ctr[1])})`], ['div no centro', fmt(op.div)], ['rot no centro', fmt(op.curl)],
        ['A(t)/A₀', fmt(A / A0)]];
      if (name === 'Fabs') rows.push(['e^(2at)', fmt(Math.exp(2 * prm.a * t))]);
      rows.push(['ângulo do rotor ideal', fmt(st.angle) + ' rad'], ['giro do raio marcado', fmt(turn) + ' rad'], ['alongamento máx/mín', fmt(dmax / dmin)]);
      rowsTo(read1, rows);
      const ideal = Math.abs(st.angle - turn) < 0.02 && dmax / dmin < 1.02;
      msg1.textContent = name === 'vortice' && Math.hypot(reg.cx, reg.cy) < reg.r ? 'A região contém a origem, onde G não está definido: o transporte perto dela não é confiável.'
        : ideal ? 'Região material gira junto com o rotor ideal: rotação rígida (sem deformação).'
          : `Região material ≠ rotor ideal: o rotor girou ${fmt(st.angle)} rad, o raio marcado ${fmt(turn)} rad e a região esticou ${fmt(dmax / dmin)}×.`;
    }

    function drawLocal() {
      const name = kind2.value, c = [loc.x0, loc.y0], r = loc.r, F = fieldOf(name, prm);
      const q = quotients(name, prm, c, r), op = pointwise(name, prm, c);
      const half = Math.max(1.2 * r, 0.05), V2 = plane(cv2, Math.min(Math.max(200, st2.clientWidth || 300), 340), half * 1.4, c), g = V2.g;
      arrows(V2, F, half * 1.4, c, 'rgba(112,151,184,.45)');
      g.strokeStyle = '#007d74'; g.lineWidth = 1.5; g.beginPath(); g.arc(V2.X(c[0]), V2.Y(c[1]), r * V2.s, 0, 2 * PI); g.stroke();
      const m = 24; let big = 0; const comps = [];
      for (let k = 0; k < m; k++) {
        const th = 2 * PI * k / m, nu = [Math.cos(th), Math.sin(th)], T = [-nu[1], nu[0]], p = [c[0] + r * nu[0], c[1] + r * nu[1]], v = F(p);
        const fn = v[0] * nu[0] + v[1] * nu[1], ft = v[0] * T[0] + v[1] * T[1];
        if (Number.isFinite(fn)) { comps.push({ p, nu, T, fn, ft }); big = Math.max(big, Math.abs(fn), Math.abs(ft)); }
      }
      const L = big > 0 ? 0.45 * r / big : 0;
      for (const { p, nu, T, fn, ft } of comps) {
        g.lineWidth = 2.5;
        g.strokeStyle = '#128130'; g.beginPath(); g.moveTo(V2.X(p[0]), V2.Y(p[1])); g.lineTo(V2.X(p[0] + nu[0] * fn * L), V2.Y(p[1] + nu[1] * fn * L)); g.stroke();
        g.strokeStyle = '#7a5eae'; g.beginPath(); g.moveTo(V2.X(p[0]), V2.Y(p[1])); g.lineTo(V2.X(p[0] + T[0] * ft * L), V2.Y(p[1] + T[1] * ft * L)); g.stroke();
      }
      g.fillStyle = '#4c6e7e'; g.font = '11px system-ui'; g.fillText(`r = ${fmt(r)}`, 8, 16);

      // gráfico de convergência
      const conv = convergence(name, prm, c, r, 7);
      const { g: e, w, h } = sizeCanvas(cvErr, 180);
      e.fillStyle = '#fdfdfc'; e.fillRect(0, 0, w, h);
      const pts = [];
      for (const row of conv) for (const [key, col] of [['errFlux', '#128130'], ['errCirc', '#7a5eae']]) if (row[key] > 1e-13) pts.push({ x: Math.log10(row.r), y: Math.log10(row[key]), col });
      if (pts.length) {
        const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
        const x0 = Math.min(...xs) - 0.1, x1 = Math.max(...xs) + 0.1, y0 = Math.min(...ys) - 0.5, y1 = Math.max(...ys) + 0.5;
        const PX = x => 40 + (x - x0) / (x1 - x0) * (w - 50), PY = y => h - 24 - (y - y0) / (y1 - y0) * (h - 34);
        e.strokeStyle = '#d2d5d8'; e.beginPath(); e.moveTo(40, 10); e.lineTo(40, h - 24); e.lineTo(w - 10, h - 24); e.stroke();
        e.fillStyle = '#4c6e7e'; e.font = '10px system-ui';
        e.fillText('log₁₀ r', w - 50, h - 8); e.fillText('log₁₀ erro', 2, 10);
        const ref = pts[0]; e.setLineDash([4, 4]); e.strokeStyle = 'rgba(127,92,0,.6)'; e.beginPath(); e.moveTo(PX(x0), PY(ref.y + 2 * (x0 - ref.x))); e.lineTo(PX(x1), PY(ref.y + 2 * (x1 - ref.x))); e.stroke(); e.setLineDash([]);
        for (const p of pts) { e.fillStyle = p.col; e.beginPath(); e.arc(PX(p.x), PY(p.y), 3.5, 0, 2 * PI); e.fill(); }
      } else { e.fillStyle = '#4c6e7e'; e.font = '12px system-ui'; e.fillText('Erro ≈ 0 em todos os raios: campo linear, quociente exato.', 12, h / 2); }

      const rows = q.status === 'ok' ? [
        ['∮F·ν ds (fluxo)', fmt(q.fluxTotal)], ['fluxo/área', fmt(q.flux)], ['div F(c) pontual', fmt(op.div)], ['erro fluxo', sci(Math.abs(q.flux - op.div))],
        ['∮F·T ds (circulação)', fmt(q.circTotal)], ['circulação/área', fmt(q.circ)], ['rot F(c) pontual', fmt(op.curl)], ['erro circulação', sci(Math.abs(q.circ - op.curl))]
      ] : [['status', q.status], ['', q.message]];
      if (conv[0].errFlux !== null && conv[1].errFlux !== null) {
        const of = order(conv[0].errFlux, conv[1].errFlux), oc = order(conv[0].errCirc, conv[1].errCirc);
        rows.push(['ordem observada (fluxo)', of === null ? 'n/d (erro ≈ 0)' : fmt(of)], ['ordem observada (circ.)', oc === null ? 'n/d (erro ≈ 0)' : fmt(oc)]);
      }
      rowsTo(read2, rows);
      msg2.textContent = q.status !== 'ok' ? 'O círculo passa pela singularidade: a integral não existe; nenhum quociente é mostrado.'
        : name === 'vortice' && Math.hypot(...c) < r ? `A origem está dentro do disco: a circulação é 2π para todo r e o quociente (${fmt(q.circ)}) não tende ao rotacional pontual (0).`
          : 'Os quocientes vêm das integrais na fronteira; o operador pontual, de diferença central. Reduza o raio pela metade para ver o erro cair.';
    }

    function draw() { drawMaterial(); drawLocal(); }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => schedule()) : null;
    if (ro) { ro.observe(st1); ro.observe(st2); }
    draw();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      clock.destroy(); grpAbs.destroy(); grp1.destroy(); grp2.destroy(); table.destroy();
      wrap.remove();
    };
  }
})();
