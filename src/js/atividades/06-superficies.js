/* Atividade 6 · Superfícies, referenciais e fluxo.  Frente D.
 *
 * Retalho  X(u, v) = (u, v, au² + bv²),  (u, v) ∈ [−1, 1]².
 * Disco    centro p, raio R, normal n(θ, φ) = (sen θ cos φ, sen θ sen φ, cos θ); F = (F₁, F₂, F₃) constante.
 *
 * Conta à mão (valores esperados da tabela de validação):
 *   Xu = (1, 0, 2au), Xv = (0, 1, 2bv), Xu × Xv = (−2au, −2bv, 1),
 *   dA = ‖Xu × Xv‖ du dv = √(1 + 4a²u² + 4b²v²) du dv,  n = (−2au, −2bv, 1)/√(…).
 *   Plano (a = b = 0): área 4.
 *   a = 1, b = 0: 2 ∫₋₁¹ √(1 + 4u²) du = 2√5 + asinh 2 ≈ 5,9157.
 *   a = 0, b = −1/2: 2 ∫₋₁¹ √(1 + v²) dv = 2√2 + 2 asinh 1 ≈ 4,5911.
 *   Retalho [u₀, u₀ + Δu] × [v₀, v₀ + Δv]: área ≈ ‖Xu × Xv‖(u₀, v₀) Δu Δv (paralelogramo
 *   tangente); o erro relativo é O(Δu + Δv), então a razão tende a 1.
 *   Fluxo de F constante pelo retalho inteiro: ∬ (−2auF₁ − 2bvF₂ + F₃) du dv = 4F₃,
 *   porque u e v são ímpares no quadrado simétrico (só a área projetada em xy conta).
 *
 *   Disco: e₁ ⟂ n unitário, e₂ = n × e₁ (então e₁ × e₂ = n);
 *   X(r, s) = p + r(cos s e₁ + sen s e₂), Xr × Xs = r n.  Fluxo = (F·n) πR².
 *   Paralelo: ‖F‖πR²; perpendicular: 0; oposto: −‖F‖πR².
 *   Na borda X(R, s): conormal exterior ν = cos s e₁ + sen s e₂ (no plano do disco,
 *   para fora), tangente T = n × ν = −sen s e₁ + cos s e₂ = ∂X/∂s / R.
 *   n ⟂ ν sempre: são vetores distintos. Inverter a orientação troca n → −n e
 *   T → −T (a borda passa a ser percorrida ao contrário), mantém ν e troca o sinal do fluxo.
 *   Projeção do disco no plano xy: elipse de área πR²|n·k|.
 *
 * O numérico usa atlasNum.surfaceArea / surfaceFlux (Gauss–Legendre 2D), não as fórmulas.
 */
(() => {
  'use strict';
  const P = window.atlasParam, N = window.atlasNum, V = window.atlasValid;
  const PI = Math.PI, DEG = PI / 180;
  const sub = (a, b) => a.map((x, i) => x - b[i]), add = (a, b) => a.map((x, i) => x + b[i]);
  const mul = (a, k) => a.map(x => x * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => mul(a, 1 / Math.hypot(...a));

  /* ---------- Retalho ---------- */

  const surface = (a, b, u = [-1, 1], v = [-1, 1]) => ({
    at: (s, t) => [s, t, a * s * s + b * t * t],
    du: s => [1, 0, 2 * a * s],
    dv: (s, t) => [0, 1, 2 * b * t],
    u, v
  });
  /** Área exata (numérica) do retalho e área do paralelogramo tangente em (u₀, v₀). */
  function patch({ a, b, u0, v0, du, dv }) {
    const S = surface(a, b, [u0, u0 + du], [v0, v0 + dv]);
    const exact = N.surfaceArea(S, { n: 6 }).value;
    const f = N.frame(S, u0, v0);
    return { exact, tangent: f.dA * du * dv, frame: f, S };
  }
  const totalArea = ({ a, b }) => N.surfaceArea(surface(a, b)).value;
  const patchFlux = ({ a, b, F }) => N.surfaceFlux(() => F, surface(a, b)).value;

  /* ---------- Disco orientado ---------- */

  const normalOf = (theta, phi) => [Math.sin(theta * DEG) * Math.cos(phi * DEG), Math.sin(theta * DEG) * Math.sin(phi * DEG), Math.cos(theta * DEG)];
  /** Base {e₁, e₂, n} com e₁ × e₂ = n. */
  function basis(n) {
    const ax = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    const e1 = unit(cross(ax, n));
    return { e1, e2: cross(n, e1), n };
  }
  /** Disco { p, R, theta, phi, sigma }: superfície, normal orientada e referencial na borda. */
  function disk({ p = [0, 0, 0], R, theta, phi, sigma = 1 }) {
    const n0 = normalOf(theta, phi), { e1, e2 } = basis(n0);
    const radial = s => add(mul(e1, Math.cos(s)), mul(e2, Math.sin(s)));
    const turn = s => add(mul(e1, -Math.sin(s)), mul(e2, Math.cos(s)));
    const S = { at: (r, s) => add(p, mul(radial(s), r)), du: (r, s) => radial(s), dv: (r, s) => mul(turn(s), r), u: [0, R], v: [0, 2 * PI] };
    const n = mul(n0, sigma);
    const boundary = s => {
      const nu = radial(s), T = cross(n, nu);
      return { X: add(p, mul(nu, R)), nu, T, dXds: mul(turn(s), R) };
    };
    return { S, n, n0, e1, e2, boundary, sigma };
  }
  const diskFlux = cfg => N.surfaceFlux(() => cfg.F, disk(cfg).S, { orientation: cfg.sigma === -1 ? -1 : 1 }).value;
  const diskFluxAnalytic = cfg => dot(cfg.F, mul(normalOf(cfg.theta, cfg.phi), cfg.sigma === -1 ? -1 : 1)) * PI * cfg.R * cfg.R;

  /* ---------- Validação ---------- */

  const parsePatch = p => ({ a: p.a, b: p.b, F: [p.F1 ?? 0, p.F2 ?? 0, p.F3 ?? 0] });
  const parseDisk = p => ({ p: [p.px ?? 0, p.py ?? 0, p.pz ?? 0], R: p.R, theta: p.theta, phi: p.phi, sigma: p.sigma ?? 1, F: [p.F1, p.F2, p.F3] });
  const T_AREA = { abs: 1e-9, rel: 1e-8 }, T_FLUX = { abs: 1e-9, rel: 1e-9 };
  const areaCase = (id, label, a, b, analytic, extra = {}) => ({
    id, label, params: { parte: 'retalho', a, b }, analytic, run: p => totalArea(p), tol: T_AREA, ...extra
  });
  const diskCase = (id, label, prm, extra = {}) => ({
    id, label, params: { parte: 'disco', R: 1, phi: 0, sigma: 1, ...prm },
    analytic: p => diskFluxAnalytic(parseDisk(p)), run: p => diskFlux(parseDisk(p)), tol: T_FLUX, ...extra
  });
  V.define('6', {
    title: 'Superfícies, referenciais e fluxo',
    cases: [
      areaCase('plano', 'Área do retalho plano (a = b = 0)', 0, 0, 4),
      areaCase('a1', 'Área com a = 1, b = 0', 1, 0, 2 * Math.sqrt(5) + Math.asinh(2)),
      areaCase('bmeio', 'Área com a = 0, b = −1/2', 0, -0.5, 2 * Math.SQRT2 + 2 * Math.asinh(1), { inedito: true }),
      { id: 'tangente', label: 'Retalho pequeno: área / paralelogramo tangente → 1', params: { parte: 'retalho', a: 1, b: 1, u0: 0.3, v0: -0.6, du: 0.001, dv: 0.001 },
        analytic: 1, run: p => { const r = patch(p); return r.exact / r.tangent; }, tol: { abs: 1e-3 },
        note: 'O erro relativo do paralelogramo é O(Δu + Δv); com Δ = 10⁻³ fica ≈ 2·10⁻⁴.' },
      { id: 'fluxoRet', label: 'Fluxo de F = (1, 2, 3) no retalho a = b = 1: 4F₃', params: { parte: 'retalho', a: 1, b: 1, F1: 1, F2: 2, F3: 3 },
        analytic: p => 4 * p.F3, run: p => patchFlux(parsePatch(p)), tol: T_FLUX },
      diskCase('paralela', 'Disco: normal paralela a F = (0, 0, 2)', { theta: 0, F1: 0, F2: 0, F3: 2 }),
      diskCase('perp', 'Disco: normal perpendicular a F', { theta: 0, F1: 1, F2: 0, F3: 0 }),
      diskCase('oposta', 'Disco: normal oposta a F', { theta: 180, F1: 0, F2: 0, F3: 2 }),
      diskCase('fora', 'Disco: normal fora do plano xy (θ = 60°, φ = 30°)', { theta: 60, phi: 30, R: 0.8, px: 0.5, py: -1, pz: 2, F1: 1, F2: 2, F3: 3 }, { inedito: true }),
      diskCase('inverso', 'Disco: mesmo caso com orientação invertida', { theta: 60, phi: 30, R: 0.8, px: 0.5, py: -1, pz: 2, F1: 1, F2: 2, F3: 3, sigma: -1 })
    ]
  });

  window.atlasAtividade6 = Object.freeze({ surface, patch, totalArea, patchFlux, normalOf, basis, disk, diskFlux, diskFluxAnalytic });

  /* ---------- Interface ---------- */

  if (!window.atlasProjeto) return;
  window.atlasProjeto.register({ id: 'atividade-6', tab: 'surfaces', title: 'Atividade 6 · Superfícies, referenciais e fluxo', mount });

  const fmt = v => (!Number.isFinite(v) ? 'n/d' : Math.abs(v) < 1e-10 ? '0' : String(Number(v.toPrecision(5))).replace('.', ',').replace('-', '−'));
  const fv = v => `(${v.map(fmt).join('; ')})`;

  function mount(root) {
    const doc = root.ownerDocument;
    const mk = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    const rowsTo = (dl, rows) => { while (dl.firstChild) dl.firstChild.remove(); for (const [k, v] of rows) { dl.appendChild(mk('dt', '', k)); dl.appendChild(mk('dd', '', v)); } };

    /** Câmera própria por canvas: arrastar gira. */
    function view3d(canvas, redraw) {
      const cam = { yaw: -0.6, pitch: 0.5 };
      let drag = null;
      const down = e => { drag = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch }; canvas.setPointerCapture(e.pointerId); };
      const move = e => { if (!drag) return; cam.yaw = drag.yaw + (e.clientX - drag.x) * 0.01; cam.pitch = Math.max(-1.5, Math.min(1.5, drag.pitch - (e.clientY - drag.y) * 0.01)); redraw(); };
      const up = () => { drag = null; };
      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
      cam.begin = (h, scaleBox) => {
        const w = Math.max(200, canvas.parentNode.clientWidth || 300), d = Math.min(2, window.devicePixelRatio || 1);
        if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
        canvas.style.height = h + 'px';
        const g = canvas.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
        const B = window.atlasCamera.basis(cam.yaw, cam.pitch), s = Math.min(w, h) / (2.2 * scaleBox);
        const pr = p => [w / 2 + s * dot(p, B.right), h / 2 - s * dot(p, B.up)];
        const line = (a, b, color, wd = 1, dash) => { g.strokeStyle = color; g.lineWidth = wd; g.setLineDash(dash || []); g.beginPath(); g.moveTo(...pr(a)); g.lineTo(...pr(b)); g.stroke(); g.setLineDash([]); };
        const arrow = (o, v, color, label, wd = 2.2) => {
          const b = add(o, v); line(o, b, color, wd);
          const A = pr(o), Bp = pr(b), dx = Bp[0] - A[0], dy = Bp[1] - A[1], m = Math.hypot(dx, dy);
          if (m > 2) { const ux = dx / m, uy = dy / m; g.fillStyle = color; g.beginPath(); g.moveTo(...Bp); g.lineTo(Bp[0] - 9 * ux + 4 * uy, Bp[1] - 9 * uy - 4 * ux); g.lineTo(Bp[0] - 9 * ux - 4 * uy, Bp[1] - 9 * uy + 4 * ux); g.fill(); }
          if (label) { g.fillStyle = color; g.font = '600 12px system-ui'; g.fillText(label, Bp[0] + 4, Bp[1] - 4); }
        };
        const poly = (pts, fill, stroke, dash) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo : g.moveTo).apply(g, pr(p))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.2; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); } };
        g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, h);
        const L = scaleBox * 0.95;
        [[[L, 0, 0], 'x'], [[0, L, 0], 'y'], [[0, 0, L], 'z']].forEach(([e, n]) => { line([0, 0, 0], e, '#d2d5d8'); g.fillStyle = '#4c6e7e'; g.font = '12px system-ui'; g.fillText(n, ...pr(e)); });
        return { g, w, h, pr, line, arrow, poly };
      };
      cam.destroy = () => { canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); };
      return cam;
    }

    const wrap = mk('div', 'atv');
    const head = mk('div', 'atv-head');
    head.append(mk('p', 'atv-expr', 'X(u, v) = (u, v, au² + bv²)  ·  disco orientado com F constante'));
    const sectionTitle = t => { const h = mk('h4', 'atv-plot-title', t); return h; };

    /* --- parte 1: retalho --- */
    const g1 = mk('div', 'atv-grid');
    const c1 = mk('div', 'atv-controls'), st1 = mk('div', 'atv-stage'), side1 = mk('div', 'atv-side');
    const dom = mk('canvas', 'atv-canvas'), sc1 = mk('canvas', 'atv-canvas');
    dom.setAttribute('aria-label', 'Domínio paramétrico [−1, 1]²: clique ou arraste para mover o retalho');
    sc1.setAttribute('aria-label', 'Superfície com retalho e paralelogramo tangente');
    const domBox = mk('div', ''); domBox.style.maxWidth = '220px'; domBox.append(dom);
    c1.append(domBox, mk('p', 'atv-legend', 'Domínio (u, v): clique para mover o retalho'));
    st1.append(sc1, mk('p', 'atv-legend', 'Arraste para girar · teal: retalho · tracejado: paralelogramo tangente Xu Δu, Xv Δv · laranja: n'));
    const read1 = mk('dl', 'atv-read'); side1.append(read1);
    g1.append(c1, st1, side1);
    const sl1 = mk('div', 'atv-controls'); c1.append(sl1);

    /* --- parte 2: disco --- */
    const g2 = mk('div', 'atv-grid');
    const c2 = mk('div', 'atv-controls'), st2 = mk('div', 'atv-stage'), side2 = mk('div', 'atv-side');
    const sc2 = mk('canvas', 'atv-canvas');
    sc2.setAttribute('aria-label', 'Disco orientado com n, ν, T, campo e projeção no plano xy');
    st2.append(sc2, mk('p', 'atv-legend', 'laranja: n · verde: ν (conormal exterior) · lilás: T = n × ν · azul: F · tracejado: projeção em xy'));
    const flip = mk('button', 'atv-btn', 'Inverter orientação'); flip.type = 'button';
    const read2 = mk('dl', 'atv-read'), msg2 = mk('p', 'atv-class');
    side2.append(read2);
    const sl2 = mk('div', 'atv-controls');
    c2.append(sl2, flip);
    g2.append(c2, st2, side2);

    const theory = mk('details', 'atv-theory');
    theory.append(mk('summary', '', 'Investigação matemática'));
    [
      'Xu = (1, 0, 2au), Xv = (0, 1, 2bv), Xu × Xv = (−2au, −2bv, 1). Elemento de área dA = √(1 + 4a²u² + 4b²v²) du dv; normal unitária n = (−2au, −2bv, 1)/√(…).',
      'Áreas de referência: plano 4; a = 1, b = 0 dá 2√5 + asinh 2 ≈ 5,9157; a = 0, b = −1/2 dá 2√2 + 2 asinh 1 ≈ 4,5911. Um retalho pequeno tem área ≈ ‖Xu × Xv‖ΔuΔv, com erro relativo O(Δu + Δv).',
      'Fluxo de F constante pelo retalho: ∬ F·(Xu × Xv) du dv = 4F₃, porque os termos em u e v se anulam no quadrado simétrico; só a projeção em xy importa.',
      'Disco: com e₁ ⟂ n e e₂ = n × e₁, X(r, s) = p + r(cos s e₁ + sen s e₂) e Xr × Xs = r n. Fluxo = (F·n)πR²: máximo com n paralela a F, zero perpendicular, negativo oposta.',
      'Na borda, n é normal à superfície, ν é a conormal exterior (tangente ao disco, apontando para fora) e T = n × ν é a tangente da fronteira. Inverter a orientação troca n e T, mantém ν e troca o sinal do fluxo.'
    ].forEach(t => theory.append(mk('p', '', t)));
    const validBox = mk('div', 'atv-valid');
    wrap.append(head, sectionTitle('Retalho paramétrico'), g1, sectionTitle('Disco orientado e fluxo'), msg2, g2, theory, validBox);
    root.appendChild(wrap);

    const pp = { a: 0.6, b: -0.4, u0: 0.2, v0: -0.5, du: 0.4, dv: 0.3 };
    const dp = { theta: 50, phi: 30, R: 1, px: 0, py: 0, pz: 0.5, F1: 0.5, F2: 0, F3: 1.5, s: 40, sigma: 1 };
    let raf = 0;
    const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    const grp1 = P.group(sl1, [
      { name: 'a', label: 'a', min: -1.5, max: 1.5, value: pp.a }, { name: 'b', label: 'b', min: -1.5, max: 1.5, value: pp.b },
      { name: 'u0', label: 'u₀', min: -1, max: 1, value: pp.u0 }, { name: 'v0', label: 'v₀', min: -1, max: 1, value: pp.v0 },
      { name: 'du', label: 'Δu', min: 0.001, max: 1, step: 0.001, value: pp.du, gt: 0 }, { name: 'dv', label: 'Δv', min: 0.001, max: 1, step: 0.001, value: pp.dv, gt: 0 }
    ], v => { Object.assign(pp, v); schedule(); });
    const grp2 = P.group(sl2, [
      { name: 'theta', label: 'θ (°)', min: 0, max: 180, step: 1, value: dp.theta }, { name: 'phi', label: 'φ (°)', min: 0, max: 360, step: 1, value: dp.phi },
      { name: 'R', label: 'R', min: 0.1, max: 2, value: dp.R, gt: 0 },
      { name: 'px', label: 'p₁', min: -1.5, max: 1.5, value: dp.px }, { name: 'py', label: 'p₂', min: -1.5, max: 1.5, value: dp.py }, { name: 'pz', label: 'p₃', min: -1.5, max: 1.5, value: dp.pz },
      { name: 'F1', label: 'F₁', min: -3, max: 3, value: dp.F1 }, { name: 'F2', label: 'F₂', min: -3, max: 3, value: dp.F2 }, { name: 'F3', label: 'F₃', min: -3, max: 3, value: dp.F3 },
      { name: 's', label: 'ponto da borda s (°)', min: 0, max: 360, step: 1, value: dp.s }
    ], v => { Object.assign(dp, v); schedule(); });
    flip.addEventListener('click', () => { dp.sigma = -dp.sigma; schedule(); });
    const cam1 = view3d(sc1, schedule), cam2 = view3d(sc2, schedule);

    // domínio clicável
    let domDrag = false;
    const domPick = e => {
      const r = dom.getBoundingClientRect(), u = -1 + 2 * (e.clientX - r.left) / r.width, v = 1 - 2 * (e.clientY - r.top) / r.height;
      grp1.setAll({ u0: Math.max(-1, Math.min(1 - pp.du, u - pp.du / 2)), v0: Math.max(-1, Math.min(1 - pp.dv, v - pp.dv / 2)) });
      Object.assign(pp, grp1.values()); schedule();
    };
    const dDown = e => { domDrag = true; dom.setPointerCapture(e.pointerId); domPick(e); }, dMove = e => { if (domDrag) domPick(e); }, dUp = () => { domDrag = false; };
    dom.addEventListener('pointerdown', dDown); dom.addEventListener('pointermove', dMove); dom.addEventListener('pointerup', dUp);
    dom.style.touchAction = 'none';

    const table = V.table(validBox, '6', {
      onApply: p => {
        if (p.parte === 'retalho') { grp1.setAll({ a: p.a, b: p.b, ...(p.u0 !== undefined ? { u0: p.u0, v0: p.v0, du: p.du, dv: p.dv } : {}) }); Object.assign(pp, grp1.values()); }
        else { grp2.setAll({ theta: p.theta, phi: p.phi, R: p.R, px: p.px ?? 0, py: p.py ?? 0, pz: p.pz ?? 0, F1: p.F1, F2: p.F2, F3: p.F3 }); Object.assign(dp, grp2.values()); dp.sigma = p.sigma; }
        schedule();
      }
    });

    function drawDomain() {
      const w = Math.max(120, domBox.clientWidth || 200), d = Math.min(2, window.devicePixelRatio || 1);
      if (dom.width !== Math.round(w * d)) { dom.width = Math.round(w * d); dom.height = Math.round(w * d); }
      dom.style.height = w + 'px';
      const g = dom.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      const X = u => (u + 1) / 2 * w, Y = v => (1 - v) / 2 * w;
      g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, w);
      g.strokeStyle = '#dbdee1'; g.lineWidth = 1;
      for (let k = -1; k <= 1.001; k += 0.25) { g.beginPath(); g.moveTo(X(k), 0); g.lineTo(X(k), w); g.moveTo(0, Y(k)); g.lineTo(w, Y(k)); g.stroke(); }
      g.fillStyle = 'rgba(0,125,116,.35)'; g.strokeStyle = '#007d74'; g.lineWidth = 1.5;
      const x0 = X(pp.u0), y0 = Y(pp.v0 + pp.dv), ww = Math.max(2, X(pp.u0 + pp.du) - x0), hh = Math.max(2, Y(pp.v0) - y0);
      g.fillRect(x0, y0, ww, hh); g.strokeRect(x0, y0, ww, hh);
      g.fillStyle = '#4c6e7e'; g.font = '11px system-ui'; g.fillText('u', w - 12, w / 2 - 4); g.fillText('v', w / 2 + 4, 12);
    }

    function drawPatch() {
      const S = surface(pp.a, pp.b), r = patch(pp), tot = totalArea(pp);
      const zmax = Math.abs(pp.a) + Math.abs(pp.b);
      const V3 = cam1.begin(Math.min(Math.max(220, st1.clientWidth || 300), 380), Math.max(1.5, zmax + 0.5));
      const n = 12;
      for (let i = 0; i <= n; i++) {
        const t = -1 + 2 * i / n;
        for (let k = 0; k < n; k++) {
          const s0 = -1 + 2 * k / n, s1 = -1 + 2 * (k + 1) / n;
          V3.line(S.at(t, s0), S.at(t, s1), 'rgba(112,151,184,.45)'); V3.line(S.at(s0, t), S.at(s1, t), 'rgba(112,151,184,.45)');
        }
      }
      const { u0, v0, du, dv } = pp, edge = [];
      const m = 12;
      for (let k = 0; k <= m; k++) edge.push(S.at(u0 + du * k / m, v0));
      for (let k = 0; k <= m; k++) edge.push(S.at(u0 + du, v0 + dv * k / m));
      for (let k = 0; k <= m; k++) edge.push(S.at(u0 + du * (1 - k / m), v0 + dv));
      for (let k = 0; k <= m; k++) edge.push(S.at(u0, v0 + dv * (1 - k / m)));
      V3.poly(edge, 'rgba(0,125,116,.35)', '#007d74');
      const o = S.at(u0, v0), f = r.frame, A = mul(f.Xu, du), B = mul(f.Xv, dv);
      V3.poly([o, add(o, A), add(add(o, A), B), add(o, B)], null, '#7f5c00', [4, 3]);
      V3.arrow(o, mul(f.n, 0.6), '#995a00', 'n');
      rowsTo(read1, [
        ['(u₀, v₀)', fv([u0, v0])], ['Xu', fv(f.Xu)], ['Xv', fv(f.Xv)], ['Xu × Xv', fv(f.N)], ['n', fv(f.n)],
        ['área do retalho (numérica)', fmt(r.exact)], ['paralelogramo ‖Xu × Xv‖ΔuΔv', fmt(r.tangent)],
        ['razão', fmt(r.exact / r.tangent)], ['área total [−1, 1]²', fmt(tot)]
      ]);
    }

    function drawDisk() {
      const cfg = parseDisk({ ...dp });
      cfg.sigma = dp.sigma;
      const D = disk(cfg), F = cfg.F, num = diskFlux(cfg), ana = diskFluxAnalytic(cfg);
      const sb = D.boundary(dp.s * DEG), check = Math.hypot(...sub(sb.T, cross(D.n, sb.nu)));
      const reach = Math.max(1.6, Math.hypot(...cfg.p) + cfg.R + 0.4);
      const V3 = cam2.begin(Math.min(Math.max(220, st2.clientWidth || 300), 400), reach);
      const circ = Array.from({ length: 72 }, (_, k) => D.boundary(2 * PI * k / 72).X);
      V3.poly(circ.map(p => [p[0], p[1], 0]), null, 'rgba(93,96,98,.6)', [4, 4]);
      V3.poly(circ, dp.sigma > 0 ? 'rgba(0,125,116,.28)' : 'rgba(196,67,91,.22)', '#007d74');
      for (let k = 0; k < 6; k++) { const b = D.boundary(2 * PI * k / 6 + 0.2); V3.arrow(b.X, mul(b.T, 0.25), 'rgba(122,94,174,.8)', null, 1.4); }
      const scaleF = 0.9 / Math.max(1, Math.hypot(...F));
      V3.arrow(cfg.p, mul(D.n, 0.9), '#995a00', dp.sigma > 0 ? 'n' : '−n');
      V3.arrow(cfg.p, mul(F, scaleF), '#2e77bb', 'F');
      V3.line(cfg.p, add(cfg.p, mul(D.n, dot(F, D.n) * scaleF)), '#2e77bb', 1, [3, 3]);
      V3.arrow(sb.X, mul(sb.nu, 0.6), '#128130', 'ν');
      V3.arrow(sb.X, mul(sb.T, 0.6), '#7a5eae', 'T');
      V3.arrow(sb.X, mul(D.n, 0.6), '#995a00');
      const Fn = dot(F, D.n);
      rowsTo(read2, [
        ['n (orientada)', fv(D.n)], ['ν(s) conormal', fv(sb.nu)], ['T(s)', fv(sb.T)], ['|T − n × ν|', fmt(check)], ['n · ν', fmt(dot(D.n, sb.nu))],
        ['F · n', fmt(Fn)], ['fluxo numérico', fmt(num)], ['(F·n)πR²', fmt(ana)],
        ['área do disco', fmt(PI * cfg.R * cfg.R)], ['projeção em xy πR²|n·k|', fmt(PI * cfg.R * cfg.R * Math.abs(D.n[2]))]
      ]);
      const ang = Math.acos(Math.max(-1, Math.min(1, Fn / (Math.hypot(...F) || 1)))) / DEG;
      msg2.textContent = Math.hypot(...F) < 1e-12 ? 'F = 0: fluxo nulo.' :
        `Ângulo entre F e n: ${fmt(ang)}°. ` + (Math.abs(Fn) < 1e-9 ? 'Normal perpendicular a F: fluxo nulo.' : Fn > 0 ? 'Fluxo positivo (F atravessa no sentido de n).' : 'Fluxo negativo (F atravessa contra n).') +
        ` Orientação ${dp.sigma > 0 ? 'original' : 'invertida'}: a borda é percorrida no sentido de T.`;
    }

    function draw() { drawDomain(); drawPatch(); drawDisk(); }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => schedule()) : null;
    if (ro) { ro.observe(st1); ro.observe(st2); }
    draw();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      dom.removeEventListener('pointerdown', dDown); dom.removeEventListener('pointermove', dMove); dom.removeEventListener('pointerup', dUp);
      cam1.destroy(); cam2.destroy(); grp1.destroy(); grp2.destroy(); table.destroy();
      wrap.remove();
    };
  }
})();
