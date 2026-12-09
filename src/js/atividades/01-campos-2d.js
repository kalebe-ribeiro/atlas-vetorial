/* Atividade 1 · Campos parametrizados em ℝ².  Frente A.
 *
 * F(x, y) = (ax − by, bx + ay)
 *
 * Conta à mão (valores esperados da tabela de validação):
 *   div F = ∂(ax − by)/∂x + ∂(bx + ay)/∂y = a + a = 2a
 *   rot F = ∂(bx + ay)/∂x − ∂(ax − by)/∂y = b − (−b) = 2b
 *   Com z = x + iy, o sistema é ż = (a + ib) z, logo z(t) = z₀ e^((a+ib)t):
 *   cada ponto gira bt radianos e se afasta da origem pelo fator e^(at).
 *   O fluxo é linear com jacobiano de determinante e^(2at) em todo ponto, então
 *   a área de qualquer região é multiplicada por e^(2at):
 *     A(t) = π r² e^(2at)      (independe do centro do disco e de b)
 *   Trajetórias (autovalores a ± ib):
 *     a = 0, b ≠ 0  centro: circunferências em torno da origem, período 2π/|b|
 *     a ≠ 0, b = 0  nó estrela: semirretas, saindo (a > 0) ou entrando (a < 0)
 *     a ≠ 0, b ≠ 0  espiral (foco): espirais logarítmicas
 *     a = b = 0     campo nulo: todo ponto é estacionário
 *
 * O numérico não usa nada disso: a fronteira do disco é transportada por RK4
 * (atlasCore.rk4) no campo compilado por atlasParam, e a área sai da fórmula
 * do laço (atlasNum.polygonArea). div e rot saem de atlasNum.div e curl2.
 */
(() => {
  'use strict';
  const P = window.atlasParam, N = window.atlasNum, V = window.atlasValid, C = window.atlasCore;
  const PI = Math.PI;
  const FIELD = P.field(['a*x - b*y', 'b*x + a*y'], { params: ['a', 'b'] });
  const H = 0.01;           // passo do RK4
  const BOUNDARY_N = 480;   // polígono inscrito: erro relativo de área ≈ (2π/n)²/6 ≈ 2,9e-5
  const T_MAX = 3;

  /* ---------- Cálculo (sem DOM; testado em tests/atividade01.test.cjs) ---------- */

  const fieldAt = prm => p => FIELD(p, prm);

  function circlePts(c, r, n = BOUNDARY_N) {
    return Array.from({ length: n }, (_, k) => [c[0] + r * Math.cos(2 * PI * k / n), c[1] + r * Math.sin(2 * PI * k / n)]);
  }

  /**
   * Transporta pontos de 0 até t. Devolve os estados a cada passo
   * (states[k] = pontos no instante k·H), para animar sem recalcular.
   */
  function transportSteps(prm, pts, tEnd) {
    const F = fieldAt(prm), steps = Math.ceil(tEnd / H - 1e-9);
    const states = [pts];
    let cur = pts;
    for (let k = 0; k < steps; k++) {
      cur = cur.map(p => C.rk4(F, p, H));
      states.push(cur);
    }
    return states;
  }

  /** Estado exato (dentro do RK4) no instante t a partir da tabela de passos. */
  function stateAt(prm, states, t) {
    const k = Math.min(states.length - 1, Math.floor(t / H + 1e-9));
    const rest = t - k * H;
    if (rest <= 1e-12) return states[k];
    const F = fieldAt(prm);
    return states[k].map(p => C.rk4(F, p, rest));
  }

  /** Área numérica do disco transportado até t. */
  function areaNumeric({ a, b, r, cx = 0, cy = 0, t }) {
    const prm = { a, b };
    const states = transportSteps(prm, circlePts([cx, cy], r), t);
    return N.polygonArea(stateAt(prm, states, t));
  }

  /** Previsão analítica: π r² e^(2at). */
  const areaAnalytic = ({ a, r, t }) => PI * r * r * Math.exp(2 * a * t);

  const zero = v => Math.abs(v) < 1e-12;
  /** Classificação das trajetórias pelos autovalores a ± ib. */
  function classify(a, b) {
    const giro = b > 0 ? 'anti-horário' : 'horário';
    if (zero(a) && zero(b)) return { tipo: 'Campo nulo', texto: 'Todo ponto é estacionário; a região não se move.' };
    if (zero(a)) return { tipo: 'Centro', texto: `Circunferências em torno da origem, giro ${giro}, período 2π/|b| = ${fmt(2 * PI / Math.abs(b))}. A área se conserva.` };
    const sai = a > 0 ? 'se afastam da origem (fonte)' : 'se aproximam da origem (sorvedouro)';
    const area = a > 0 ? 'A área cresce' : 'A área diminui';
    if (zero(b)) return { tipo: 'Nó estrela', texto: `Semirretas que ${sai}. ${area} como e^(2at).` };
    return { tipo: 'Espiral (foco)', texto: `Espirais logarítmicas que ${sai}, giro ${giro}. ${area} como e^(2at).` };
  }

  const fmt = v => (Math.abs(v) < 1e-12 ? '0' : String(Number(v.toPrecision(6))).replace('.', ',').replace('-', '−'));
  /** Texto de c₁·v₁ + c₂·v₂ sem "+ −" nem "1x". */
  function linear(c1, v1, c2, v2) {
    const term = (c, v, first) => {
      if (zero(c)) return '';
      const s = c < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + ');
      const m = Math.abs(c);
      return s + (Math.abs(m - 1) < 1e-12 ? '' : fmt(m)) + v;
    };
    const t = term(c1, v1, true) + term(c2, v2, zero(c1));
    return t || '0';
  }
  /** Separa componentes com '; ' quando algum tem vírgula decimal, para não ler 0,2x − y, x como três números. */
  const tupla = parts => `(${parts.join(parts.some(p => /\d,\d/.test(p)) ? '; ' : ', ')})`;
  const expression = (a, b) => `F(x, y) = ${tupla([linear(a, 'x', -b, 'y'), linear(b, 'x', a, 'y')])}`;

  /* ---------- Validação ---------- */

  const TOL = { abs: 1e-9, rel: 1e-4 };
  const NOTE = 'Área do polígono inscrito de 480 lados: erro relativo ≈ 2,9·10⁻⁵, o mesmo para qualquer campo, porque o fluxo é linear.';
  const ref = (id, label, a, b, extra = {}) => ({
    id, label, params: { a, b, r: 1, cx: 1, cy: 0.5, t: 1.5, ...extra },
    analytic: areaAnalytic, run: areaNumeric, tol: TOL
  });
  V.define('1', {
    title: 'Campos parametrizados em ℝ²',
    cases: [
      ref('exp', 'Expansão (1, 0)', 1, 0),
      ref('contr', 'Contração (−1, 0)', -1, 0),
      ref('rot+', 'Rotação (0, 1)', 0, 1),
      ref('rot-', 'Rotação horária (0, −1)', 0, -1),
      ref('esp', 'Espiral (1, 1)', 1, 1),
      ref('nulo', 'Campo nulo (0, 0)', 0, 0),
      { ...ref('ined', 'Parâmetros não inteiros', -0.37, 1.3, { r: 0.8, cx: -0.6, cy: 1.1, t: 2.2 }), inedito: true, note: NOTE }
    ]
  });

  window.atlasAtividade1 = Object.freeze({ areaNumeric, areaAnalytic, classify, expression, transportSteps, stateAt, circlePts });

  /* ---------- Interface ---------- */

  if (!window.atlasProjeto) return;   // no Node (testes) não há laboratório

  window.atlasProjeto.register({
    id: 'atividade-1',
    tab: 'fields',
    title: 'Atividade 1 · Campos parametrizados em ℝ²',
    mount
  });

  function mount(root) {
    const doc = root.ownerDocument;
    const mk = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

    const wrap = mk('div', 'atv');
    const head = mk('div', 'atv-head');
    const expr = mk('p', 'atv-expr');
    const cls = mk('p', 'atv-class');
    head.append(expr, cls);

    const grid = mk('div', 'atv-grid');
    const left = mk('div', 'atv-controls');
    const stage = mk('div', 'atv-stage');
    const canvas = mk('canvas', 'atv-canvas');
    canvas.setAttribute('aria-label', 'Campo, partículas e região material');
    const legend = mk('p', 'atv-legend', 'Tracejado: disco inicial · preenchido: região no instante t · raio marcado: mostra o giro · pontos: partículas');
    stage.append(canvas, legend);
    const right = mk('div', 'atv-side');
    const read = mk('dl', 'atv-read');
    const plotTitle = mk('p', 'atv-plot-title', 'ln(A(t)/A₀): reta 2at (analítica) e pontos numéricos');
    const plot = mk('canvas', 'atv-plot');
    plot.setAttribute('aria-label', 'Gráfico da área no tempo');
    right.append(read, plotTitle, plot);
    grid.append(left, stage, right);

    const clockBox = mk('div', 'atv-clock');
    const theory = mk('details', 'atv-theory');
    theory.append(mk('summary', '', 'Investigação matemática'));
    [
      'div F = ∂(ax − by)/∂x + ∂(bx + ay)/∂y = 2a.  rot F = ∂(bx + ay)/∂x − ∂(ax − by)/∂y = 2b.',
      'Com z = x + iy, o campo é ż = (a + ib)z, então z(t) = z₀e^((a+ib)t): cada ponto gira bt e se afasta da origem pelo fator e^(at).',
      'O jacobiano do fluxo tem determinante e^(2at) em todo ponto, então qualquer região tem área multiplicada por e^(2at): A(t) = πr²e^(2at), sem depender do centro nem de b.',
      'Trajetórias: a = 0 dá centro (círculos); b = 0 dá nó estrela (semirretas); a e b não nulos dão espiral; a = b = 0 é o campo nulo.'
    ].forEach(t => theory.append(mk('p', '', t)));
    const validBox = mk('div', 'atv-valid');
    wrap.append(head, clockBox, grid, theory, validBox);
    root.appendChild(wrap);

    /* estado */
    let prm = { a: 0.2, b: 1, r: 0.8, cx: 1, cy: 0.5 };
    let states = null, centerStates = null, series = [], view = 3, t = 0;
    let particles = [], lastT = 0, raf = 0, dirty = true;

    const sliders = P.group(left, [
      { name: 'a', label: 'a (expansão)', min: -1, max: 1, step: 0.01, value: prm.a },
      { name: 'b', label: 'b (rotação)', min: -2, max: 2, step: 0.01, value: prm.b },
      { name: 'r', label: 'raio inicial', min: 0.1, max: 2, step: 0.01, value: prm.r, gt: 0 },
      { name: 'cx', label: 'centro x', min: -2, max: 2, step: 0.01, value: prm.cx },
      { name: 'cy', label: 'centro y', min: -2, max: 2, step: 0.01, value: prm.cy }
    ], v => { prm = v; schedule(); });

    let table = null;
    // Tocando, a linha "parâmetros atuais" da tabela espera parar; parado (barra, fim, reinício), atualiza.
    const clock = P.clock(clockBox, { tMax: T_MAX, speed: 0.75, onTick: tt => { t = tt; frame(); if (table && !clock.playing()) schedule(false); } });

    table = V.table(validBox, '1', {
      onApply: p => { sliders.setAll({ a: p.a, b: p.b, r: p.r, cx: p.cx, cy: p.cy }); clock.set(p.t); },
      current: () => ({ ...prm, t }),
      currentCase: 'ined'
    });

    function recompute() {
      const c = [prm.cx, prm.cy];
      const all = transportSteps({ a: prm.a, b: prm.b }, [c, [c[0] + prm.r, c[1]], ...circlePts(c, prm.r)], T_MAX);
      centerStates = all.map(s => s.slice(0, 2));
      states = all.map(s => s.slice(2));
      series = states.map((s, k) => [k * H, N.polygonArea(s)]).filter((_, k) => k % 5 === 0);
      let m = 2.5;
      for (const s of [states[0], states[states.length - 1]]) for (const p of s) m = Math.max(m, Math.abs(p[0]) * 1.1, Math.abs(p[1]) * 1.1);
      view = m;
      resetParticles();
      dirty = false;
    }
    /** Agenda recálculo para o próximo quadro (um por quadro, mesmo arrastando o slider). */
    function schedule(paramsChanged = true) {
      if (paramsChanged) dirty = true;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); if (table) table.refresh(); });
    }

    function resetParticles() {
      particles = Array.from({ length: 140 }, () => spawn());
      lastT = t;
    }
    function spawn() {
      return { p: [(Math.random() * 2 - 1) * view, (Math.random() * 2 - 1) * view], age: Math.random() * 2 };
    }
    function moveParticles() {
      const dt = t - lastT;
      lastT = t;
      if (dt < 0 || dt > 0.5) { resetParticles(); return; }
      if (dt === 0) return;
      const F = fieldAt(prm);
      for (const q of particles) {
        q.p = C.rk4(F, q.p, dt);
        q.age += dt;
        const out = Math.abs(q.p[0]) > view || Math.abs(q.p[1]) > view || Math.hypot(...q.p) < view * 0.01;
        if (out || q.age > 3) Object.assign(q, spawn(), { age: 0 });
      }
    }

    /* desenho */
    function sizeCanvas(cv, h) {
      const w = Math.max(200, cv.parentNode.clientWidth || 300);
      const d = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      cv.style.height = h + 'px';
      const g = cv.getContext('2d');
      g.setTransform(d, 0, 0, d, 0, 0);
      return { g, w, h };
    }

    function drawStage(cur, center) {
      const w0 = Math.max(200, stage.clientWidth || 300);
      const { g, w, h } = sizeCanvas(canvas, Math.min(w0, 460));
      const s = Math.min(w, h) / (2 * view);
      const X = p => [w / 2 + p[0] * s, h / 2 - p[1] * s];
      g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#dadde0'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
      // campo
      const n = 17, F = fieldAt(prm), cell = 2 * view / n;
      let fmax = 1e-12; const vecs = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const p = [-view + (i + 0.5) * cell, -view + (j + 0.5) * cell], v = F(p), m = Math.hypot(...v);
        fmax = Math.max(fmax, m); vecs.push([p, v, m]);
      }
      g.strokeStyle = '#7097b8'; g.fillStyle = '#7097b8';
      for (const [p, v, m] of vecs) {
        if (m < 1e-12) continue;
        const L = cell * s * 0.42 * (0.35 + 0.65 * m / fmax), u = [v[0] / m, -v[1] / m];
        const [x0, y0] = X(p), x1 = x0 + u[0] * L, y1 = y0 + u[1] * L;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - 4 * u[0] + 2.5 * u[1], y1 - 4 * u[1] - 2.5 * u[0]); g.lineTo(x1 - 4 * u[0] - 2.5 * u[1], y1 - 4 * u[1] + 2.5 * u[0]); g.fill();
      }
      // partículas
      g.fillStyle = '#4c436a';
      for (const q of particles) { const [x, y] = X(q.p); g.fillRect(x - 1.3, y - 1.3, 2.6, 2.6); }
      // disco inicial
      const poly = (pts, close) => { g.beginPath(); pts.forEach((p, k) => { const [x, y] = X(p); k ? g.lineTo(x, y) : g.moveTo(x, y); }); if (close) g.closePath(); };
      g.setLineDash([6, 5]); g.strokeStyle = '#5d6062'; g.lineWidth = 1.5; poly(states[0], true); g.stroke(); g.setLineDash([]);
      // região atual
      poly(cur, true); g.fillStyle = 'rgba(0,125,116,.22)'; g.fill(); g.strokeStyle = '#007d74'; g.lineWidth = 2; g.stroke();
      // raio marcado (mostra o giro)
      g.strokeStyle = '#995a00'; g.lineWidth = 2; poly([center[0], center[1]], false); g.stroke();
      g.strokeStyle = 'rgba(153,90,0,.45)'; g.lineWidth = 1; g.setLineDash([3, 4]); poly([centerStates[0][0], centerStates[0][1]], false); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#4c6e7e'; g.font = '11px system-ui';
      g.fillText(`janela ±${fmt(view)}`, 8, h - 8);
    }

    function drawPlot() {
      const { g, w, h } = sizeCanvas(plot, 170);
      const A0 = PI * prm.r * prm.r;
      const ys = series.map(([, A]) => Math.log(A / A0)).concat([2 * prm.a * T_MAX, 0]);
      let lo = Math.min(...ys, -0.5), hi = Math.max(...ys, 0.5);
      const pad = 0.08 * (hi - lo); lo -= pad; hi += pad;
      const L = 34, R = 8, T = 8, B = 20;
      const X = tt => L + (w - L - R) * tt / T_MAX, Y = v => T + (h - T - B) * (hi - v) / (hi - lo);
      g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#dadde0'; g.beginPath(); g.moveTo(L, Y(0)); g.lineTo(w - R, Y(0)); g.moveTo(L, T); g.lineTo(L, h - B); g.stroke();
      g.fillStyle = '#4c6e7e'; g.font = '10px system-ui';
      g.fillText(fmt(hi), 2, T + 8); g.fillText(fmt(lo), 2, h - B); g.fillText('0', 2, Y(0) + 3);
      g.fillText('t', w - R - 6, h - 6); g.fillText(String(T_MAX), w - R - 18, h - 6);
      g.strokeStyle = '#995a00'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(T_MAX), Y(2 * prm.a * T_MAX)); g.stroke();
      g.fillStyle = '#007d74';
      series.forEach(([tt, A], k) => { if (k % 3 === 0) { g.beginPath(); g.arc(X(tt), Y(Math.log(A / A0)), 2.2, 0, 2 * PI); g.fill(); } });
      g.strokeStyle = '#171717'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(t), T); g.lineTo(X(t), h - B); g.stroke();
    }

    function setRead(rows) {
      while (read.firstChild) read.firstChild.remove();
      for (const [k, v, cls2] of rows) { read.appendChild(mk('dt', '', k)); read.appendChild(mk('dd', cls2 || '', v)); }
    }

    function frame() {
      if (dirty) recompute();
      moveParticles();
      const cur = stateAt({ a: prm.a, b: prm.b }, states, t);
      const center = stateAt({ a: prm.a, b: prm.b }, centerStates, t);
      const A0 = PI * prm.r * prm.r, An = N.polygonArea(cur), Aa = areaAnalytic({ ...prm, t });
      const F = fieldAt(prm), probe = center[0];
      const c = classify(prm.a, prm.b);
      expr.textContent = expression(prm.a, prm.b);
      cls.textContent = `${c.tipo}. ${c.texto}`;
      setRead([
        ['t', fmt(t)],
        ['A₀ = πr²', fmt(A0)],
        ['A(t) analítica', fmt(Aa)],
        ['A(t) numérica', fmt(An)],
        ['erro relativo', (Math.abs(An - Aa) / Aa).toExponential(1).replace('.', ','), Math.abs(An - Aa) / Aa <= TOL.rel ? 'atv-ok' : 'atv-bad'],
        ['A(t)/A₀', fmt(An / A0)],
        ['div F = 2a', `${fmt(2 * prm.a)} (numérico ${fmt(N.div(F, probe))})`],
        ['rot F = 2b', `${fmt(2 * prm.b)} (numérico ${fmt(N.curl2(F, probe))})`]
      ]);
      drawStage(cur, center);
      drawPlot();
    }

    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => frame()) : null;
    if (ro) ro.observe(stage);
    frame();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      clock.destroy(); sliders.destroy(); table.destroy();
      wrap.remove();
    };
  }
})();
