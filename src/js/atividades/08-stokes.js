/* Atividade 8 · Stokes: rotacional espacial e orientação.  Frente D.
 *
 * G_ω(r) = ω × r     H = (−y³, x³, 0)     F₀ = (−y, x, 0)
 * Disco de centro p, raio R e normal n (o disco da atividade 6); três superfícies com
 * a mesma borda: disco, hemisfério superior e paraboloide z = h(1 − (x² + y²)/R²).
 *
 * Conta à mão (valores esperados da tabela de validação):
 *   rot G_ω = 2ω (constante) ⇒ ∮∂D G·T ds = ∬D 2ω·n dA = 2(ω·n)πR²; circulação/área = 2ω·n.
 *   ω = (0, 0, 1), n inclinada de α em relação a z: circulação/área = 2 cos α
 *     (0°: 2, 45°: √2, 90°: 0, 135°: −√2, 180°: −2). O rotacional não muda; muda a normal.
 *   Inverter a orientação troca n → −n e também o sentido da borda: os dois lados trocam de sinal.
 *   rot H = (0, 0, 3x² + 3y²). Disco horizontal de centro p = (p₁, p₂, p₃), n = k:
 *     ∬ 3(x² + y²) dA = 3πR²|p_xy|² + 3πR⁴/2 ⇒ circulação/área = 3|p_xy|² + 3R²/2.
 *   O quociente é a MÉDIA de rot H·n no disco; o valor local 3|p_xy|² só aparece no limite
 *   R → 0, com erro 3R²/2 (ordem 2: R/2 divide o erro por 4).
 *   Mesma borda (círculo de raio R em z = 0, anti-horário visto de cima), normais para cima:
 *     F₀: fluxo de rot = (0, 0, 2) é 2·(área projetada) = 2πR² nas três superfícies.
 *     H: 3πR⁴/2 nas três (= ∮ H·dr = R⁴ ∫(sen⁴ + cos⁴) = 3πR⁴/2).
 *   Células: cada aresta interna da malha paramétrica é percorrida duas vezes em sentidos
 *   opostos, então Σ circulações das células = circulação da borda.
 *
 * Circulação: atlasNum.lineWork na borda. Fluxo do rotacional: atlasNum.surfaceFlux de
 * atlasNum.curl3 (diferença central). Lados independentes.
 */
(() => {
  'use strict';
  const N = window.atlasNum, V = window.atlasValid, P = window.atlasParam, A6 = window.atlasAtividade6;
  const PI = Math.PI, DEG = PI / 180;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const mul = (a, k) => a.map(x => x * k), add = (a, b) => a.map((x, i) => x + b[i]);

  function fieldOf(name, prm = {}) {
    if (name === 'G') { const w = [prm.wx ?? 0, prm.wy ?? 0, prm.wz ?? 1]; return p => [w[1] * p[2] - w[2] * p[1], w[2] * p[0] - w[0] * p[2], w[0] * p[1] - w[1] * p[0]]; }
    if (name === 'H') return p => [-(p[1] ** 3), p[0] ** 3, 0];
    if (name === 'F0') return p => [-p[1], p[0], 0];
    throw new Error(`Campo desconhecido "${name}"`);
  }
  const curlOf = F => p => N.curl3(F, p);

  /** Disco orientado: circulação na borda (sentido de T) e fluxo do rotacional, separados. */
  function diskSides(name, prm, cfg, n = 30) {
    const F = fieldOf(name, prm), D = A6.disk(cfg), sg = cfg.sigma === -1 ? -1 : 1;
    const edge = { a: 0, b: 2 * PI, at: s => D.boundary(sg * s).X, d: s => mul(D.boundary(sg * s).T, cfg.R) };
    const circ = N.lineWork(F, edge);
    const flux = N.surfaceFlux(curlOf(F), D.S, { orientation: sg, n });
    return { circ, flux, area: PI * cfg.R * cfg.R, D, edge };
  }

  /* ---------- Três superfícies com a mesma borda ---------- */

  function surfaces(R, h) {
    return {
      disco: { at: (r, f) => [r * Math.cos(f), r * Math.sin(f), 0], u: [0, R], v: [0, 2 * PI] },
      hemisferio: { at: (t, f) => [R * Math.sin(t) * Math.cos(f), R * Math.sin(t) * Math.sin(f), R * Math.cos(t)], u: [0, PI / 2], v: [0, 2 * PI] },
      paraboloide: { at: (r, f) => [r * Math.cos(f), r * Math.sin(f), h * (1 - (r * r) / (R * R))], u: [0, R], v: [0, 2 * PI] }
    };
  }
  const rim = R => ({ a: 0, b: 2 * PI, at: s => [R * Math.cos(s), R * Math.sin(s), 0], d: s => [-R * Math.sin(s), R * Math.cos(s), 0] });
  function threeSides(name, prm, R, h, n = 30) {
    const F = fieldOf(name, prm), S = surfaces(R, h), out = { borda: N.lineWork(F, rim(R)) };
    for (const [k, s] of Object.entries(S)) out[k] = N.surfaceFlux(curlOf(F), s, { n });
    return out;
  }

  /** Σ circulações das células nu × nv de uma superfície paramétrica (cada célula no sentido de Xu × Xv). */
  function cellSum(name, prm, S, nu, nv) {
    const F = fieldOf(name, prm), opts = { n: 20 };
    const [u0, u1] = S.u, [v0, v1] = S.v;
    const seg = (ua, va, ub, vb) => ({ a: 0, b: 1, at: t => S.at(ua + (ub - ua) * t, va + (vb - va) * t) });
    let sum = 0;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = u0 + (u1 - u0) * i / nu, b = u0 + (u1 - u0) * (i + 1) / nu, c = v0 + (v1 - v0) * j / nv, d = v0 + (v1 - v0) * (j + 1) / nv;
      for (const e of [seg(a, c, b, c), seg(b, c, b, d), seg(b, d, a, d), seg(a, d, a, c)]) sum += N.lineWork(F, e, opts).value;
    }
    return sum;
  }

  /* ---------- Validação ---------- */

  const sides = p => { const r = diskSides(p.campo, p, cfgOf(p)); return { circulacao: r.circ.value / r.area, fluxo_rot: r.flux.value / r.area }; };
  const cfgOf = p => ({ p: [p.px ?? 0, p.py ?? 0, p.pz ?? 0], R: p.R, theta: p.theta ?? 0, phi: p.phi ?? 0, sigma: p.sigma ?? 1 });
  const TOL = { abs: 1e-8, rel: 1e-8 };
  const angle = a => ({ id: 'a' + a, label: `ω = (0, 0, 1), normal a ${a}° de z: circulação/área = 2 cos α`,
    params: { campo: 'G', wx: 0, wy: 0, wz: 1, px: 0.3, py: -0.2, pz: 0.5, R: 0.8, theta: a, phi: 0 }, analytic: p => 2 * Math.cos(p.theta * DEG), run: sides, tol: TOL });
  const three = p => { const t = threeSides(p.campo, p, p.R, p.h); return { borda: t.borda, disco: t.disco, hemisferio: t.hemisferio, paraboloide: t.paraboloide }; };
  V.define('8', {
    title: 'Stokes: rotacional espacial e orientação',
    cases: [
      angle(0), angle(45), angle(90), angle(135), angle(180),
      { id: 'omega', label: 'ω arbitrário, normal (70°, 200°), orientação invertida: −2ω·n₀', inedito: true,
        params: { campo: 'G', wx: 0.4, wy: -1.1, wz: 0.7, px: -0.5, py: 0.2, pz: 1, R: 0.6, theta: 70, phi: 200, sigma: -1 },
        analytic: p => -2 * dot([p.wx, p.wy, p.wz], A6.normalOf(p.theta, p.phi)), run: sides, tol: TOL },
      { id: 'Hmedia', label: 'H, disco horizontal: circulação/área = 3|p_xy|² + 3R²/2 (média ≠ valor local)',
        params: { campo: 'H', px: 0.5, py: 0.3, pz: 0, R: 0.4 }, analytic: p => 3 * (p.px ** 2 + p.py ** 2) + 1.5 * p.R ** 2, run: sides, tol: TOL },
      { id: 'Hordem', label: 'H: erro(R)/erro(R/2) = 4 (ordem 2)', params: { campo: 'H', px: 0.5, py: 0.3, pz: 0, R: 0.4 }, analytic: 4,
        run: p => { const loc = 3 * (p.px ** 2 + p.py ** 2), q = r => { const s = diskSides('H', p, cfgOf({ ...p, R: r })); return s.circ.value / s.area - loc; }; return q(p.R) / q(p.R / 2); }, tol: { abs: 1e-6 } },
      { id: 'tres', label: 'F₀ = (−y, x, 0): borda, disco, hemisfério e paraboloide = 2πR²', params: { campo: 'F0', R: 1, h: 0.7 },
        analytic: p => 2 * PI * p.R ** 2, run: three, tol: TOL },
      { id: 'tresH', label: 'H: borda e três superfícies = 3πR⁴/2', params: { campo: 'H', R: 0.9, h: 1.2 },
        analytic: p => 1.5 * PI * p.R ** 4, run: three, tol: TOL, inedito: true },
      { id: 'celulas', label: 'Σ circulações de 3 × 6 células do hemisfério = borda', params: { campo: 'H', R: 0.9 },
        analytic: p => 1.5 * PI * p.R ** 4, run: p => cellSum('H', p, surfaces(p.R, 1).hemisferio, 3, 6), tol: TOL }
    ]
  });

  window.atlasAtividade8 = Object.freeze({ fieldOf, diskSides, surfaces, rim, threeSides, cellSum });

  /* ---------- Interface ---------- */

  if (!window.atlasProjeto) return;
  window.atlasProjeto.register({ id: 'atividade-8', tab: 'stokes', title: 'Atividade 8 · Stokes: rotacional espacial e orientação', mount });

  const fmt = v => (v === null || v === undefined || !Number.isFinite(v) ? 'n/d' : Math.abs(v) < 1e-9 ? '≈ 0' : String(Number(v.toPrecision(6))).replace('.', ',').replace('-', '−'));
  const fv = v => `(${v.map(x => (Math.abs(x) < 1e-9 ? '0' : fmt(x))).join('; ')})`;

  function mount(root) {
    const doc = root.ownerDocument;
    const mk = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    const labeled = (text, el) => { const l = mk('label', 'atv-field'); l.append(mk('span', '', text), el); return l; };
    const select = pairs => { const s = mk('select', 'atv-select'); for (const [k, l] of pairs) { const o = mk('option', '', l); o.value = k; s.appendChild(o); } return s; };
    const rowsTo = (dl, rows) => { while (dl.firstChild) dl.firstChild.remove(); for (const [k, v] of rows) { dl.appendChild(mk('dt', '', k)); dl.appendChild(mk('dd', '', v)); } };

    function view3d(canvas, redraw) {
      const cam = { yaw: -0.6, pitch: 0.5 };
      let drag = null;
      const down = e => { drag = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch }; canvas.setPointerCapture(e.pointerId); };
      const move = e => { if (!drag) return; cam.yaw = drag.yaw + (e.clientX - drag.x) * 0.01; cam.pitch = Math.max(-1.5, Math.min(1.5, drag.pitch - (e.clientY - drag.y) * 0.01)); redraw(); };
      const up = () => { drag = null; };
      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
      cam.begin = (stage, box) => {
        const w = Math.max(200, stage.clientWidth || 300), h = Math.min(w, 400), d = Math.min(2, window.devicePixelRatio || 1);
        if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
        canvas.style.height = h + 'px';
        const g = canvas.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
        const B = window.atlasCamera.basis(cam.yaw, cam.pitch), s = Math.min(w, h) / (2.2 * box);
        const pr = p => [w / 2 + s * dot(p, B.right), h / 2 - s * dot(p, B.up)];
        const line = (a, b, color, wd = 1, dash) => { g.strokeStyle = color; g.lineWidth = wd; g.setLineDash(dash || []); g.beginPath(); g.moveTo(...pr(a)); g.lineTo(...pr(b)); g.stroke(); g.setLineDash([]); };
        const arrow = (o, v, color, label, wd = 2.2) => {
          const b = add(o, v); line(o, b, color, wd);
          const A = pr(o), Bp = pr(b), dx = Bp[0] - A[0], dy = Bp[1] - A[1], m = Math.hypot(dx, dy);
          if (m > 2) { const ux = dx / m, uy = dy / m; g.fillStyle = color; g.beginPath(); g.moveTo(...Bp); g.lineTo(Bp[0] - 9 * ux + 4 * uy, Bp[1] - 9 * uy - 4 * ux); g.lineTo(Bp[0] - 9 * ux - 4 * uy, Bp[1] - 9 * uy + 4 * ux); g.fill(); }
          if (label) { g.fillStyle = color; g.font = '600 12px system-ui'; g.fillText(label, Bp[0] + 4, Bp[1] - 4); }
        };
        g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, h);
        const L = box * 0.95;
        [[[L, 0, 0], 'x'], [[0, L, 0], 'y'], [[0, 0, L], 'z']].forEach(([e, n]) => { line([0, 0, 0], e, '#d2d5d8'); g.fillStyle = '#4c6e7e'; g.font = '12px system-ui'; g.fillText(n, ...pr(e)); });
        return { g, pr, line, arrow };
      };
      cam.destroy = () => { canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); };
      return cam;
    }

    const wrap = mk('div', 'atv');
    const head = mk('div', 'atv-head'), expr = mk('p', 'atv-expr'), msg1 = mk('p', 'atv-class');
    head.append(expr, msg1);
    const g1 = mk('div', 'atv-grid'), c1 = mk('div', 'atv-controls'), st1 = mk('div', 'atv-stage'), side1 = mk('div', 'atv-side');
    const kind = select([['G', 'G_ω = ω × r'], ['H', 'H = (−y³, x³, 0)']]);
    const boxW = mk('div', 'atv-controls'), boxD = mk('div', 'atv-controls');
    const flip = mk('button', 'atv-btn', 'Inverter orientação'), halve = mk('button', 'atv-btn', 'Raio ÷ 2');
    flip.type = halve.type = 'button';
    c1.append(labeled('Campo', kind), boxW, boxD, flip, halve);
    const cv1 = mk('canvas', 'atv-canvas'); cv1.setAttribute('aria-label', 'Disco orientado com rotacional, normal e borda');
    st1.append(cv1, mk('p', 'atv-legend', 'Arraste para girar · vermelho: rot F(p) · laranja: n · tracejado: projeção (rot·n)n · teal: borda no sentido de T'));
    const read1 = mk('dl', 'atv-read'); side1.append(read1);
    g1.append(c1, st1, side1);

    const msg2 = mk('p', 'atv-class');
    const g2 = mk('div', 'atv-grid'), c2 = mk('div', 'atv-controls'), st2 = mk('div', 'atv-stage'), side2 = mk('div', 'atv-side');
    const kind2 = select([['F0', 'F₀ = (−y, x, 0)'], ['H', 'H = (−y³, x³, 0)'], ['G', 'G_ω (mesmo ω de cima)']]);
    const box2 = mk('div', 'atv-controls');
    c2.append(labeled('Campo', kind2), box2);
    const cv2 = mk('canvas', 'atv-canvas'); cv2.setAttribute('aria-label', 'Disco, hemisfério e paraboloide com a mesma borda');
    st2.append(cv2, mk('p', 'atv-legend', 'teal: disco · lilás: hemisfério · laranja: paraboloide · preto: borda comum (anti-horária vista de cima) · setas: normais'));
    const read2 = mk('dl', 'atv-read'); side2.append(read2);
    g2.append(c2, st2, side2);

    const theory = mk('details', 'atv-theory');
    theory.append(mk('summary', '', 'Investigação matemática'));
    [
      'Stokes: ∮∂S F·T ds = ∬S (rot F)·n dS, com a borda percorrida de modo que a superfície fique à esquerda de quem anda com a cabeça em n. Inverter n inverte também a borda.',
      'G_ω = ω × r tem rot = 2ω em todo ponto. No disco de normal n, circulação/área = 2ω·n: com ω = (0, 0, 1) e n inclinada de α, vale 2 cos α. O rotacional é o mesmo vetor; o que muda é sua projeção na normal.',
      'H = (−y³, x³, 0): rot H = (0, 0, 3(x² + y²)) varia de ponto a ponto. No disco horizontal de centro p, circulação/área = 3|p_xy|² + 3R²/2 é a média de rot H·n no disco; o valor local 3|p_xy|² só aparece no limite R → 0, com erro de ordem R².',
      'Disco, hemisfério e paraboloide têm a mesma borda e normais para cima compatíveis com ela: o fluxo do rotacional é o mesmo nas três (2πR² para F₀; 3πR⁴/2 para H), embora as normais sejam diferentes ponto a ponto.',
      'Dividindo a superfície em células, cada aresta interna é percorrida duas vezes em sentidos opostos: a soma das circulações das células é a circulação da borda.'
    ].forEach(t => theory.append(mk('p', '', t)));
    const validBox = mk('div', 'atv-valid');
    wrap.append(head, g1, mk('h4', 'atv-plot-title', 'Mesma borda, superfícies diferentes'), msg2, g2, theory, validBox);
    root.appendChild(wrap);

    const prm = { wx: 0, wy: 0, wz: 1 }, dk = { theta: 45, phi: 0, R: 0.8, px: 0.3, py: -0.2, pz: 0.5, sigma: 1 }, sf = { R: 1, h: 0.7 };
    let raf = 0;
    const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    const gW = P.group(boxW, [{ name: 'wx', label: 'ω₁', min: -2, max: 2, value: prm.wx }, { name: 'wy', label: 'ω₂', min: -2, max: 2, value: prm.wy }, { name: 'wz', label: 'ω₃', min: -2, max: 2, value: prm.wz }], v => { Object.assign(prm, v); schedule(); });
    const gD = P.group(boxD, [
      { name: 'theta', label: 'θ da normal (°)', min: 0, max: 180, step: 1, value: dk.theta }, { name: 'phi', label: 'φ da normal (°)', min: 0, max: 360, step: 1, value: dk.phi },
      { name: 'R', label: 'R', min: 0.001, max: 1.5, step: 0.001, value: dk.R, gt: 0 },
      { name: 'px', label: 'p₁', min: -1.5, max: 1.5, value: dk.px }, { name: 'py', label: 'p₂', min: -1.5, max: 1.5, value: dk.py }, { name: 'pz', label: 'p₃', min: -1.5, max: 1.5, value: dk.pz }
    ], v => { Object.assign(dk, v); schedule(); });
    const g2s = P.group(box2, [{ name: 'R', label: 'raio da borda R', min: 0.2, max: 1.5, value: sf.R, gt: 0 }, { name: 'h', label: 'altura h do paraboloide', min: 0.05, max: 2, value: sf.h }], v => { Object.assign(sf, v); schedule(); });
    flip.addEventListener('click', () => { dk.sigma = -dk.sigma; schedule(); });
    halve.addEventListener('click', () => { gD.setAll({ R: dk.R / 2 }); Object.assign(dk, gD.values()); schedule(); });
    [kind, kind2].forEach(e => e.addEventListener('change', schedule));
    const cam1 = view3d(cv1, schedule), cam2 = view3d(cv2, schedule);
    const table = V.table(validBox, '8', {
      onApply: p => {
        if (p.px === undefined) { kind2.value = p.campo; g2s.setAll({ R: p.R, ...(p.h ? { h: p.h } : {}) }); Object.assign(sf, g2s.values()); }
        else {
          kind.value = p.campo;
          if (p.wx !== undefined) { gW.setAll({ wx: p.wx, wy: p.wy, wz: p.wz }); Object.assign(prm, gW.values()); }
          gD.setAll({ theta: p.theta ?? 0, phi: p.phi ?? 0, R: p.R, px: p.px ?? 0, py: p.py ?? 0, pz: p.pz ?? 0 }); Object.assign(dk, gD.values()); dk.sigma = p.sigma ?? 1;
        }
        schedule();
      }
    });

    function drawDisk() {
      const name = kind.value; boxW.style.display = name === 'G' ? '' : 'none';
      const cfg = { p: [dk.px, dk.py, dk.pz], R: dk.R, theta: dk.theta, phi: dk.phi, sigma: dk.sigma };
      const r = diskSides(name, prm, cfg, 20), F = fieldOf(name, prm), rot = N.curl3(F, cfg.p), n = r.D.n;
      expr.textContent = name === 'G' ? `G_ω = ω × r, ω = ${fv([prm.wx, prm.wy, prm.wz])}, rot = 2ω = ${fv([2 * prm.wx, 2 * prm.wy, 2 * prm.wz])}` : 'H = (−y³, x³, 0), rot H = (0, 0, 3x² + 3y²)';
      const box = Math.max(1.6, Math.hypot(...cfg.p) + cfg.R + 0.6);
      const V3 = cam1.begin(st1, box), g = V3.g;
      const ring = Array.from({ length: 73 }, (_, k) => r.edge.at(2 * PI * k / 72));
      g.fillStyle = dk.sigma > 0 ? 'rgba(0,125,116,.2)' : 'rgba(196,67,91,.18)';
      g.beginPath(); ring.forEach((p, i) => (i ? g.lineTo : g.moveTo).apply(g, V3.pr(p))); g.closePath(); g.fill();
      g.strokeStyle = '#007d74'; g.lineWidth = 1.6; g.stroke();
      for (let k = 0; k < 6; k++) { const s = 2 * PI * k / 6 + 0.3, X = r.edge.at(s), d = r.edge.d(s); V3.arrow(X, mul(d, 0.3 / Math.max(1e-9, Math.hypot(...d))), '#007d74', null, 1.4); }
      const sc = 0.9 / Math.max(1, Math.hypot(...rot));
      V3.arrow(cfg.p, mul(rot, sc), '#ce4046', 'rot');
      V3.arrow(cfg.p, mul(n, 0.9), '#995a00', dk.sigma > 0 ? 'n' : '−n');
      V3.line(cfg.p, add(cfg.p, mul(n, dot(rot, n) * sc)), '#ce4046', 1.2, [4, 3]);
      const cq = r.circ.value / r.area, fq = r.flux.value / r.area, loc = dot(rot, n);
      rowsTo(read1, [
        ['n (orientada)', fv(n)], ['rot F(p)', fv(rot)], ['rot F(p)·n (local)', fmt(loc)],
        ['∮ F·T ds (borda)', fmt(r.circ.value)], ['∬ rot F·n dS (disco)', fmt(r.flux.value)],
        ['circulação / área', fmt(cq)], ['fluxo do rot / área', fmt(fq)], ['circulação/área − local', fmt(cq - loc)], ['R', fmt(cfg.R)]
      ]);
      msg1.textContent = name === 'G' ? `rot G é constante (2ω): o quociente ${fmt(cq)} já é o valor local para qualquer R. Ângulo entre rot e n: ${fmt(Math.acos(Math.max(-1, Math.min(1, loc / (Math.hypot(...rot) || 1)))) / DEG)}°.`
        : `rot H varia: o quociente ${fmt(cq)} é a média no disco; o valor local em p é ${fmt(loc)}. Divida o raio por 2 para ver a diferença cair ~4×.`;
    }

    function drawThree() {
      const name = kind2.value, t = threeSides(name, prm, sf.R, sf.h, 20), S = surfaces(sf.R, sf.h);
      const V3 = cam2.begin(st2, Math.max(1.4, sf.R + 0.5, sf.h + 0.4));
      const wire = (s, color, nu, nv) => {
        const [u0, u1] = s.u, [v0, v1] = s.v;
        for (let i = 0; i <= nu; i++) { let prev = null; for (let j = 0; j <= 36; j++) { const p = s.at(u0 + (u1 - u0) * i / nu, v0 + (v1 - v0) * j / 36); if (prev) V3.line(prev, p, color); prev = p; } }
        for (let j = 0; j < nv; j++) { let prev = null; for (let i = 0; i <= 12; i++) { const p = s.at(u0 + (u1 - u0) * i / 12, v0 + (v1 - v0) * j / nv); if (prev) V3.line(prev, p, color); prev = p; } }
        const fr = N.frame(s, u0 + (u1 - u0) * 0.55, v0 + (v1 - v0) * 0.3);
        V3.arrow(s.at(u0 + (u1 - u0) * 0.55, v0 + (v1 - v0) * 0.3), mul(fr.n, 0.4), color, null, 1.8);
      };
      wire(S.disco, 'rgba(0,125,116,.55)', 4, 12);
      wire(S.hemisferio, 'rgba(122,94,174,.55)', 4, 12);
      wire(S.paraboloide, 'rgba(153,90,0,.6)', 4, 12);
      const ring = Array.from({ length: 73 }, (_, k) => rim(sf.R).at(2 * PI * k / 72));
      for (let k = 0; k < 72; k++) V3.line(ring[k], ring[k + 1], '#222426', 2);
      for (let k = 0; k < 4; k++) { const s = PI * k / 2 + 0.4; V3.arrow(rim(sf.R).at(s), mul(rim(sf.R).d(s), 0.3 / sf.R), '#222426', null, 1.5); }
      const cells = cellSum(name, prm, S.hemisferio, 3, 6);
      rowsTo(read2, [['∮ F·dr (borda)', fmt(t.borda.value)], ['∬ rot·n disco', fmt(t.disco.value)], ['∬ rot·n hemisfério', fmt(t.hemisferio.value)], ['∬ rot·n paraboloide', fmt(t.paraboloide.value)], ['Σ 18 células do hemisfério', fmt(cells)]]);
      const vals = [t.borda, t.disco, t.hemisferio, t.paraboloide].map(x => x.value), spread = Math.max(...vals) - Math.min(...vals);
      msg2.textContent = `Mesma borda e orientação compatível: as quatro integrais diferem no máximo ${fmt(spread)}, embora as normais das três superfícies sejam diferentes.`;
    }

    function draw() { drawDisk(); drawThree(); }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => schedule()) : null;
    if (ro) { ro.observe(st1); ro.observe(st2); }
    draw();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      cam1.destroy(); cam2.destroy(); gW.destroy(); gD.destroy(); g2s.destroy(); table.destroy();
      wrap.remove();
    };
  }
})();
