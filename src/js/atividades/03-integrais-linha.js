/* Atividade 3 · Integrais de linha e trabalho.  Frente B.
 *
 * γ₁(t) = (R cos 2πt, R sin 2πt),  γ₂(t) = (R cos 2πt², R sin 2πt²),  t ∈ [0, 1]
 *
 * Conta à mão (valores esperados da tabela de validação):
 *   ‖γ₁′‖ = 2πR (constante);  ‖γ₂′‖ = 4πRt (zero em t = 0: γ₂ não é regular ali).
 *   Comprimento das duas: 2πR. Mesma imagem, mesma orientação (anti-horária).
 *   f = 1:          ∫ f ds = 2πR
 *   F = (1, 0):     ∮ F·dγ = ∫ −R sin θ dθ = 0      (nula por CANCELAMENTO: F·T troca de sinal)
 *   F = (x, y):     F·γ′ = 0 em todo ponto  → 0     (nula por PERPENDICULARIDADE)
 *   F = (−y, x):    F·γ′ = 2πR²  → 2πR²
 *   Inverter a orientação não muda ∫ f ds e troca o sinal de ∫ F·dγ.
 *   Parábola γ(t) = (t, t²), f = y − 1/2:
 *     ∫₀¹ (t² − 1/2) √(1 + 4t²) dt = √5/32 − (9/64)·arcsenh 2 ≈ −0,133134
 *     (usando ∫√(1+4t²) = t√(1+4t²)/2 + arcsenh(2t)/4 e
 *      ∫t²√(1+4t²) = t(1+8t²)√(1+4t²)/32 − arcsenh(2t)/64)
 *
 * O numérico vem de atlasNum.length / lineScalar / lineWork (Gauss composto)
 * sobre a curva selecionada; nada acima entra no cálculo.
 */
(() => {
  'use strict';
  const P = window.atlasParam, N = window.atlasNum, V = window.atlasValid;
  const PI = Math.PI, TAU = 2 * PI;

  /* ---------- Curvas e integrandos ---------- */

  const CURVES = {
    g1: { label: 'γ₁(t) = (R cos 2πt, R sin 2πt)', closed: true,
      make: R => ({ a: 0, b: 1, at: t => [R * Math.cos(TAU * t), R * Math.sin(TAU * t)], d: t => [-TAU * R * Math.sin(TAU * t), TAU * R * Math.cos(TAU * t)] }) },
    g2: { label: 'γ₂(t) = (R cos 2πt², R sin 2πt²)', closed: true,
      make: R => ({ a: 0, b: 1, at: t => [R * Math.cos(TAU * t * t), R * Math.sin(TAU * t * t)], d: t => [-2 * TAU * R * t * Math.sin(TAU * t * t), 2 * TAU * R * t * Math.cos(TAU * t * t)] }) },
    par: { label: 'γ(t) = (t, t²)', closed: false,
      make: () => ({ a: 0, b: 1, at: t => [t, t * t], d: t => [1, 2 * t] }) }
  };
  const SCALARS = { um: { label: 'f = 1', src: '1' }, y: { label: 'f = y − 1/2', src: 'y - 1/2' }, livre: { label: 'f livre', src: null } };
  const VECTORS = {
    const: { label: 'F = (1, 0)', src: ['1', '0'] },
    radial: { label: 'F = (x, y)', src: ['x', 'y'] },
    giro: { label: 'F = (−y, x)', src: ['-y', 'x'] },
    livre: { label: 'F livre', src: null }
  };

  /** Curva selecionada, já com a orientação aplicada. */
  function curveOf(kind, R, reversed) {
    const c = CURVES[kind].make(R);
    return reversed ? N.reverse(c) : c;
  }
  const scalarOf = src => { const f = P.compile(src, { vars: ['x', 'y'] }); return p => f(p); };
  const vectorOf = src => { const F = P.field(src); return p => F(p); };

  /**
   * Integral da configuração: escalar ∫ f ds ou vetorial ∫ F·dγ.
   * @returns {Resultado} com series quando opts.series
   */
  function integral({ kind, R = 1, reversed = false, mode, src }, opts = {}) {
    const c = curveOf(kind, R, reversed);
    return mode === 'escalar' ? N.lineScalar(scalarOf(src), c, opts) : N.lineWork(vectorOf(src), c, opts);
  }

  /** Partes positiva e negativa de ∫ g(t) dt, para distinguir cancelamento de perpendicularidade. */
  function parts(g, n = 4000) {
    // Ponto médio com n subintervalos: só serve para ver onde há contribuição; o valor exato vem de lineWork.
    let pos = 0, neg = 0;
    const h = 1 / n;
    for (let k = 0; k < n; k++) {
      const a = g((k + 0.5) * h) * h;
      if (!Number.isFinite(a)) return { pos: NaN, neg: NaN };
      if (a > 0) pos += a; else neg += a;
    }
    return { pos, neg };
  }

  /** Por que a circulação deu (quase) zero. */
  function whyZero(total, pos, neg, scale) {
    const tol = 1e-6 * Math.max(1, scale);
    if (Math.abs(total) > tol) return null;
    if (pos < tol && -neg < tol) return 'nula por perpendicularidade: a contribuição local é zero em todo ponto';
    return 'nula por cancelamento: contribuições positivas e negativas se anulam';
  }

  /* ---------- Validação ---------- */

  const ASINH2 = Math.asinh(2);
  const parabolaExact = Math.sqrt(5) / 32 - 9 * ASINH2 / 64;
  const TOL = { abs: 1e-9, rel: 1e-9 };
  const run = (kind, mode, src, reversed = false) => p => integral({ kind, R: p.R, reversed, mode, src });
  V.define('3', {
    title: 'Integrais de linha e trabalho',
    cases: [
      { id: 'L1', label: 'Comprimento de γ₁', params: { R: 1 }, analytic: p => TAU * p.R, run: p => N.length(curveOf('g1', p.R)), tol: TOL },
      { id: 'L2', label: 'Comprimento de γ₂ (não regular em t = 0)', params: { R: 1 }, analytic: p => TAU * p.R, run: p => N.length(curveOf('g2', p.R)), tol: TOL },
      { id: 'f1inv', label: 'f = 1 em γ₂ invertida (escalar não muda)', params: { R: 1.37 }, analytic: p => TAU * p.R, run: run('g2', 'escalar', '1', true), tol: TOL, inedito: true },
      { id: 'cte', label: 'F = (1, 0) em γ₁: cancelamento', params: { R: 1 }, analytic: 0, run: run('g1', 'vetorial', ['1', '0']), tol: TOL },
      { id: 'rad', label: 'F = (x, y) em γ₂: perpendicular', params: { R: 1 }, analytic: 0, run: run('g2', 'vetorial', ['x', 'y']), tol: TOL },
      { id: 'giro', label: 'F = (−y, x) em γ₁', params: { R: 1 }, analytic: p => TAU * p.R * p.R, run: run('g1', 'vetorial', ['-y', 'x']), tol: TOL },
      { id: 'giroinv', label: 'F = (−y, x) em γ₂ invertida (vetorial troca sinal)', params: { R: 1.37 }, analytic: p => -TAU * p.R * p.R, run: run('g2', 'vetorial', ['-y', 'x'], true), tol: TOL, inedito: true },
      { id: 'par', label: 'f = y − 1/2 na parábola (t, t²)', params: {}, analytic: parabolaExact, run: () => integral({ kind: 'par', mode: 'escalar', src: 'y - 1/2' }), tol: TOL,
        note: 'Analítico: √5/32 − (9/64)·arcsenh 2. O integrando é negativo até t = 1/√2 e positivo depois.' }
    ]
  });

  window.atlasAtividade3 = Object.freeze({ CURVES, curveOf, integral, parts, whyZero, parabolaExact });

  /* ---------- Interface ---------- */

  if (!window.atlasProjeto) return;
  window.atlasProjeto.register({ id: 'atividade-3', tab: 'curves', title: 'Atividade 3 · Integrais de linha e trabalho', mount });

  const fmt = v => (!Number.isFinite(v) ? 'n/d' : Math.abs(v) < 1e-12 ? '0' : String(Number(v.toPrecision(6))).replace('.', ',').replace('-', '−'));

  function mount(root) {
    const doc = root.ownerDocument;
    const mk = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    const select = (opts, value) => { const s = mk('select', 'atv-select'); for (const [k, o] of Object.entries(opts)) { const op = mk('option', '', o.label); op.value = k; s.appendChild(op); } s.value = value; return s; };
    const labeled = (text, el) => { const l = mk('label', 'atv-field'); l.append(mk('span', '', text), el); return l; };

    const wrap = mk('div', 'atv');
    const head = mk('div', 'atv-head');
    const expr = mk('p', 'atv-expr'), msg = mk('p', 'atv-class');
    head.append(expr, msg);

    const left = mk('div', 'atv-controls');
    const curveSel = select(CURVES, 'g1');
    const modeSel = select({ escalar: { label: 'Escalar ∫ f ds' }, vetorial: { label: 'Vetorial ∫ F·dγ' } }, 'vetorial');
    const scalSel = select(SCALARS, 'um'), vecSel = select(VECTORS, 'giro');
    const fIn = mk('input', 'atv-input'); fIn.value = 'x^2'; fIn.setAttribute('aria-label', 'f(x, y)');
    const pIn = mk('input', 'atv-input'); pIn.value = '-y'; pIn.setAttribute('aria-label', 'P(x, y)');
    const qIn = mk('input', 'atv-input'); qIn.value = 'x*y'; qIn.setAttribute('aria-label', 'Q(x, y)');
    const invBtn = mk('button', 'atv-btn', '⇄ Inverter orientação'); invBtn.type = 'button';
    const scalBox = labeled('Integrando', scalSel), vecBox = labeled('Campo', vecSel);
    const fBox = labeled('f(x, y)', fIn), pqBox = mk('div', 'atv-pair');
    pqBox.append(labeled('P(x, y)', pIn), labeled('Q(x, y)', qIn));
    left.append(labeled('Curva', curveSel), labeled('Tipo de integral', modeSel), scalBox, fBox, vecBox, pqBox, invBtn);
    const rBox = mk('div');
    left.appendChild(rBox);

    const stage = mk('div', 'atv-stage');
    const canvas = mk('canvas', 'atv-canvas');
    canvas.setAttribute('aria-label', 'Curva, partícula, tangente e campo');
    stage.append(canvas, mk('p', 'atv-legend', 'Laranja: γ′(t) · lilás: F(γ(t)) · verde: projeção de F na tangente · seta na curva: orientação'));

    const right = mk('div', 'atv-side');
    const read = mk('dl', 'atv-read');
    const plotLocal = mk('canvas', 'atv-plot'), plotAcc = mk('canvas', 'atv-plot');
    const tLocal = mk('p', 'atv-plot-title'), tAcc = mk('p', 'atv-plot-title', 'Integral acumulada de 0 a t');
    right.append(read, tLocal, plotLocal, tAcc, plotAcc);

    const grid = mk('div', 'atv-grid');
    grid.append(left, stage, right);
    const clockBox = mk('div', 'atv-clock');
    const theory = mk('details', 'atv-theory');
    theory.append(mk('summary', '', 'Investigação matemática'));
    [
      'Velocidade: ‖γ₁′‖ = 2πR é constante; ‖γ₂′‖ = 4πRt começa em zero (γ₂ não é regular em t = 0) e termina em 4πR. As duas percorrem a circunferência uma vez, no mesmo sentido: comprimento 2πR.',
      'A integral escalar ∫ f ds = ∫ f(γ(t))‖γ′(t)‖ dt não depende da parametrização nem da orientação. A vetorial ∫ F·dγ = ∫ F(γ(t))·γ′(t) dt não depende da parametrização, mas troca de sinal quando a orientação é invertida.',
      'Na circunferência: f = 1 dá 2πR; F = (1, 0) dá 0 porque F·T = −sen θ se cancela na volta; F = (x, y) dá 0 porque é radial e F·γ′ = 0 em todo ponto; F = (−y, x) dá 2πR².',
      'Na parábola (t, t²) com f = y − 1/2: ∫₀¹ (t² − 1/2)√(1 + 4t²) dt = √5/32 − (9/64) arcsenh 2 ≈ −0,1331.',
      'Os gráficos mostram f(γ(t)) tracejado e a contribuição f(γ(t))‖γ′(t)‖ cheia: em γ₂ elas diferem porque a velocidade varia.'
    ].forEach(t => theory.append(mk('p', '', t)));
    const validBox = mk('div', 'atv-valid');
    wrap.append(head, clockBox, grid, theory, validBox);
    root.appendChild(wrap);

    /* estado */
    let R = 1, reversed = false, t = 0, data = null, raf = 0;
    const radius = P.slider(rBox, { name: 'R', label: 'raio R', min: 0.2, max: 2.5, step: 0.01, value: R, gt: 0, onChange: v => { R = v; schedule(); } });
    const clock = P.clock(clockBox, { tMax: 1, speed: 0.25, onTick: tt => { t = tt; draw(); } });
    const table = V.table(validBox, '3', {
      onApply: p => { if (p.R !== undefined) radius.set(p.R); }
    });

    const cfg = () => {
      const mode = modeSel.value, kind = curveSel.value;
      let src;
      if (mode === 'escalar') src = scalSel.value === 'livre' ? fIn.value : SCALARS[scalSel.value].src;
      else src = vecSel.value === 'livre' ? [pIn.value, qIn.value] : VECTORS[vecSel.value].src;
      return { kind, R, reversed, mode, src };
    };

    function recompute() {
      const c = cfg();
      const vis = (el, on) => { el.hidden = !on; el.style.display = on ? '' : 'none'; };
      vis(scalBox, c.mode === 'escalar'); vis(vecBox, c.mode === 'vetorial');
      vis(fBox, c.mode === 'escalar' && scalSel.value === 'livre');
      vis(pqBox, c.mode === 'vetorial' && vecSel.value === 'livre');
      vis(rBox, CURVES[c.kind].closed);
      invBtn.setAttribute('aria-pressed', String(reversed));
      try {
        const curve = curveOf(c.kind, R, reversed);
        const f = c.mode === 'escalar' ? scalarOf(c.src) : null;
        const F = c.mode === 'vetorial' ? vectorOf(c.src) : null;
        const speed = s => Math.hypot(...N.velocity(curve, s));
        const local = s => c.mode === 'escalar' ? f(curve.at(s)) * speed(s) : (() => { const v = F(curve.at(s)), d = N.velocity(curve, s); return v[0] * d[0] + v[1] * d[1]; })();
        const res = c.mode === 'escalar' ? N.lineScalar(f, curve, { series: true, seriesN: 300 }) : N.lineWork(F, curve, { series: true, seriesN: 300 });
        const otherKind = c.kind === 'g1' ? 'g2' : c.kind === 'g2' ? 'g1' : null;
        const other = otherKind ? integral({ ...c, kind: otherKind }) : null;
        const len = N.length(curve);
        const pr = parts(local);
        data = { c, curve, f, F, speed, local, res, other, otherKind, len, pr, error: null };
      } catch (e) {
        data = { c, error: e.message };
      }
      table.refresh();
      draw();
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; recompute(); }); }

    for (const el of [curveSel, modeSel, scalSel, vecSel]) el.addEventListener('change', schedule);
    for (const el of [fIn, pIn, qIn]) el.addEventListener('input', schedule);
    const onInv = () => { reversed = !reversed; schedule(); };
    invBtn.addEventListener('click', onInv);

    function sizeCanvas(cv, h) {
      const w = Math.max(200, cv.parentNode.clientWidth || 300), d = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      cv.style.height = h + 'px';
      const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      return { g, w, h };
    }
    const interp = (xs, ys, x) => {
      const k = Math.min(xs.length - 2, Math.max(0, Math.floor((x - xs[0]) / (xs[1] - xs[0]))));
      const u = (x - xs[k]) / (xs[k + 1] - xs[k]);
      return ys[k] + u * (ys[k + 1] - ys[k]);
    };

    function drawStage() {
      const { g, w, h } = sizeCanvas(canvas, Math.min(Math.max(200, stage.clientWidth || 300), 440));
      g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, h);
      const { curve, c, F, f } = data;
      const pts = Array.from({ length: 401 }, (_, k) => curve.at(k / 400));
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
      const half = Math.max(0.6, (Math.max(...xs) - Math.min(...xs)) / 2, (Math.max(...ys) - Math.min(...ys)) / 2) * 1.45;
      const s = Math.min(w, h) / (2 * half);
      const X = p => [w / 2 + (p[0] - cx) * s, h / 2 - (p[1] - cy) * s];
      const arrow = (p, v, color, scale) => {
        const m = Math.hypot(...v); if (m < 1e-12) return;
        const [x0, y0] = X(p), L = scale * s, ux = v[0] / m, uy = -v[1] / m, x1 = x0 + ux * L * Math.min(1, m), y1 = y0 + uy * L * Math.min(1, m);
        g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - 7 * ux + 4 * uy, y1 - 7 * uy - 4 * ux); g.lineTo(x1 - 7 * ux - 4 * uy, y1 - 7 * uy + 4 * ux); g.fill();
      };
      g.strokeStyle = '#dadde0'; g.lineWidth = 1;
      const O = X([0, 0]); g.beginPath(); g.moveTo(0, O[1]); g.lineTo(w, O[1]); g.moveTo(O[0], 0); g.lineTo(O[0], h); g.stroke();
      if (F) {   // campo ao fundo
        const n = 13, cell = 2 * half / n;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const p = [cx - half + (i + 0.5) * cell, cy - half + (j + 0.5) * cell], v = F(p), m = Math.hypot(...v);
          if (!(m > 1e-12) || !Number.isFinite(m)) continue;
          const [x0, y0] = X(p), L = cell * s * 0.38, ux = v[0] / m, uy = -v[1] / m;
          g.strokeStyle = 'rgba(112,151,184,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + ux * L, y0 + uy * L); g.stroke();
        }
      }
      // curva colorida pela contribuição local (verde positiva, vermelha negativa)
      let lmax = 1e-12; const ls = pts.map((_, k) => { const v = data.local(k / 400); lmax = Math.max(lmax, Math.abs(v)); return v; });
      for (let k = 0; k < 400; k++) {
        const v = ls[k] / lmax, a = X(pts[k]), b = X(pts[k + 1]);
        g.strokeStyle = v > 1e-9 ? `rgba(88,216,160,${0.35 + 0.65 * v})` : v < -1e-9 ? `rgba(255,123,123,${0.35 - 0.65 * v})` : '#4c6e7e';
        g.lineWidth = 4; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
      }
      // orientação
      const mid = curve.at(0.62), dm = N.velocity(curve, 0.62);
      arrow(mid, dm.map(x => x / Math.hypot(...dm)), '#343838', 0.18 * half);
      // partícula, tangente e projeção
      const p = curve.at(t), d = N.velocity(curve, t), sp = Math.hypot(...d);
      if (sp > 1e-12) arrow(p, d.map(x => x / sp), '#995a00', 0.35 * half);
      if (F) {
        const v = F(p);
        arrow(p, v, '#7562b7', 0.35 * half);
        if (sp > 1e-12) { const T = d.map(x => x / sp), pr = v[0] * T[0] + v[1] * T[1]; arrow(p, T.map(x => x * pr), '#007d74', 0.35 * half); }
      }
      g.fillStyle = '#171717'; g.beginPath(); g.arc(...X(p), 5, 0, TAU); g.fill();
      g.fillStyle = '#4c6e7e'; g.font = '11px system-ui';
      g.fillText(reversed ? 'orientação invertida' : 'orientação original', 8, h - 8);
      g.textAlign = 'right';
      g.fillText(f ? 'cor: sinal de f(γ)‖γ′‖' : 'cor: sinal de F·γ′', w - 8, h - 8);
      g.textAlign = 'left';
    }

    function drawPlot(cv, series, extra, marker) {
      const { g, w, h } = sizeCanvas(cv, 140);
      const all = series.concat(extra || []).flatMap(s => s.y).filter(Number.isFinite);
      let lo = Math.min(0, ...all), hi = Math.max(0, ...all);
      if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
      const pad = 0.08 * (hi - lo); lo -= pad; hi += pad;
      const L = 40, Rm = 8, T = 8, B = 18;
      const X = x => L + (w - L - Rm) * x, Y = v => T + (h - T - B) * (hi - v) / (hi - lo);
      g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#dadde0'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, Y(0)); g.lineTo(w - Rm, Y(0)); g.moveTo(L, T); g.lineTo(L, h - B); g.stroke();
      g.fillStyle = '#4c6e7e'; g.font = '10px system-ui'; g.fillText(fmt(hi), 2, T + 8); g.fillText(fmt(lo), 2, h - B); g.fillText('t', w - 14, h - 5);
      for (const s of series.concat(extra || [])) {
        g.strokeStyle = s.color; g.lineWidth = 2; g.setLineDash(s.dash ? [5, 4] : []);
        g.beginPath(); s.x.forEach((x, k) => { const y = Y(s.y[k]); k ? g.lineTo(X(x), y) : g.moveTo(X(x), y); }); g.stroke();
      }
      g.setLineDash([]);
      g.strokeStyle = '#171717'; g.beginPath(); g.moveTo(X(marker), T); g.lineTo(X(marker), h - B); g.stroke();
    }

    function setRead(rows) {
      while (read.firstChild) read.firstChild.remove();
      for (const [k, v, c2] of rows) { read.appendChild(mk('dt', '', k)); read.appendChild(mk('dd', c2 || '', v)); }
    }

    function draw() {
      if (!data) return;
      const c = data.c;
      expr.textContent = `${CURVES[c.kind].label}${reversed ? ', invertida' : ''} · ${c.mode === 'escalar' ? 'f = ' + c.src : 'F = (' + c.src.join(', ') + ')'}`;
      if (data.error) { msg.textContent = 'Erro na expressão: ' + data.error; msg.className = 'atv-class atv-err'; return; }
      const { res, curve, speed, local, pr, len } = data;
      if (res.status !== 'ok') { msg.textContent = res.message; msg.className = 'atv-class atv-err'; return; }
      const why = c.mode === 'vetorial' ? whyZero(res.value, pr.pos, pr.neg, R * R) : null;
      msg.className = 'atv-class';
      msg.textContent = why ? `Circulação ${why}.` : c.mode === 'vetorial' ? 'Trabalho: soma das contribuições F(γ)·γ′ ao longo de t.' : 'Integral escalar: soma de f(γ)‖γ′‖, não de f(γ).';
      const S = res.series, acc = interp(S.t, S.acc, t);
      const fg = data.f ? data.f(curve.at(t)) : null;
      const rows = [
        ['t', fmt(t)],
        ['‖γ′(t)‖', fmt(speed(t))],
        ['comprimento', fmt(len.value)]
      ];
      if (data.f) rows.push(['f(γ(t))', fmt(fg)], ['f(γ)‖γ′‖', fmt(local(t))]);
      else rows.push(['F(γ)·γ′', fmt(local(t))]);
      rows.push(['acumulada até t', fmt(acc)], ['integral total', fmt(res.value)]);
      if (c.mode === 'vetorial') rows.push(['partes + / −', `${fmt(pr.pos)} / ${fmt(pr.neg)}`]);
      if (data.other) rows.push([`mesma integral em ${data.otherKind === 'g1' ? 'γ₁' : 'γ₂'}`, data.other.status === 'ok' ? fmt(data.other.value) : 'n/d']);
      setRead(rows);
      drawStage();
      const local1 = { x: S.t, y: S.local, color: '#007d74' };
      const extra = data.f ? [{ x: S.t, y: S.t.map(s => data.f(curve.at(s))), color: '#995a00', dash: true }] : [];
      tLocal.textContent = data.f ? 'Contribuição local: f(γ)‖γ′‖ (cheia) e f(γ) (tracejada)' : 'Contribuição local: F(γ(t))·γ′(t)';
      drawPlot(plotLocal, [local1], extra, t);
      drawPlot(plotAcc, [{ x: S.t, y: S.acc, color: '#7562b7' }], null, t);
    }

    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => draw()) : null;
    if (ro) ro.observe(stage);
    recompute();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      invBtn.removeEventListener('click', onInv);
      clock.destroy(); radius.destroy(); table.destroy();
      wrap.remove();
    };
  }
})();
