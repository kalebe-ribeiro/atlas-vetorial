/* Atividade 9 · Gauss: fluxo e cavidades.  Frente D.
 *
 * F = (ax, by, cz)     campo constante (a, b, c)     G(r) = r/‖r‖³
 * Bola ‖r‖ ≤ R ou casca r₁ ≤ ‖r‖ ≤ r₂ (0 < r₁ < r₂), centro na origem.
 *
 * Conta à mão (valores esperados da tabela de validação):
 *   div F = a + b + c (constante) ⇒ fluxo pela fronteira = (a + b + c)·vol.
 *   (x, y, z): 4πR³.  (−x, −y, −z): −4πR³.  (x, y, −2z): div 0, fluxo total 0.
 *   Fluxo total nulo ≠ fluxo local nulo: em (x, y, −2z) na esfera de raio R,
 *   F·n = (x² + y² − 2z²)/R = R(sen²θ − 2cos²θ): positivo no equador, negativo nos polos.
 *   Parte positiva: 2πR³ ∫_{|u|<1/√3} (1 − 3u²) du = 8πR³/(3√3).
 *   Campo constante: div 0, fluxo 0; F·n > 0 num hemisfério e < 0 no outro.
 *   Casca: fronteira = esfera externa (n = r̂, para fora do sólido) + esfera interna com
 *   n = −r̂, que aponta para dentro da cavidade (para fora do sólido).
 *     F: externo (a+b+c)(4/3)πr₂³, interno −(a+b+c)(4/3)πr₁³, soma (a+b+c)(4/3)π(r₂³ − r₁³).
 *     G: div G = 0 fora da origem; externo 4π, interno −4π, soma 0 = ∭ 0.
 *   Bola com G: o fluxo é 4π, mas G não é C¹ na origem — o teorema não se aplica e a
 *   integral de volume é marcada como singular (não é tratada como 0).
 *   Cunhas φ ∈ [φₖ, φₖ₊₁]: cada face plana interna aparece em duas cunhas com normais
 *   opostas (±e_φ) e se cancela; Σ fluxos das cunhas = fluxo da fronteira.
 *
 * Superfície: atlasNum.surfaceFlux nas esferas (orientação ±1). Volume: atlasNum.integrate3
 * em coordenadas esféricas com div numérico. Os dois lados não compartilham contas.
 */
(() => {
  'use strict';
  const N = window.atlasNum, V = window.atlasValid, P = window.atlasParam;
  const PI = Math.PI;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  function fieldOf(name, prm = {}) {
    const { a = 0, b = 0, c = 0 } = prm;
    if (name === 'F') return p => [a * p[0], b * p[1], c * p[2]];
    if (name === 'const') return () => [a, b, c];
    if (name === 'G') return p => { const r = Math.hypot(p[0], p[1], p[2]), k = 1 / (r * r * r); return [p[0] * k, p[1] * k, p[2] * k]; };
    throw new Error(`Campo desconhecido "${name}"`);
  }
  const singularOf = name => (name === 'G' ? [[0, 0, 0]] : []);

  /** Esfera de raio ρ em coordenadas (θ, φ); Xθ × Xφ = ρ² sen θ r̂ (para fora). */
  const sphere = (rho, phi = [0, 2 * PI]) => ({
    at: (t, f) => [rho * Math.sin(t) * Math.cos(f), rho * Math.sin(t) * Math.sin(f), rho * Math.cos(t)],
    du: (t, f) => [rho * Math.cos(t) * Math.cos(f), rho * Math.cos(t) * Math.sin(f), -rho * Math.sin(t)],
    dv: (t, f) => [-rho * Math.sin(t) * Math.sin(f), rho * Math.sin(t) * Math.cos(f), 0],
    u: [0, PI], v: phi
  });
  /** Meio-plano φ = φk entre os raios r₀ e r₁, em (ρ, θ); Xρ × Xθ = ρ e_φ. */
  const halfPlane = (phik, r0, r1) => ({
    at: (r, t) => [r * Math.sin(t) * Math.cos(phik), r * Math.sin(t) * Math.sin(phik), r * Math.cos(t)],
    du: (r, t) => [Math.sin(t) * Math.cos(phik), Math.sin(t) * Math.sin(phik), Math.cos(t)],
    dv: (r, t) => [r * Math.cos(t) * Math.cos(phik), r * Math.cos(t) * Math.sin(phik), -r * Math.sin(t)],
    u: [r0, r1], v: [0, PI]
  });

  /** Fluxos de fronteira com normal exterior ao sólido. reg = { r1 (0 = bola), r2 }. */
  function surfaceSide(name, prm, reg, n) {
    const F = fieldOf(name, prm), opts = { n };
    const outer = N.surfaceFlux(F, sphere(reg.r2), opts);
    const inner = reg.r1 > 0 ? N.surfaceFlux(F, sphere(reg.r1), { ...opts, orientation: -1 }) : null;
    const parts = [outer, inner].filter(Boolean), bad = parts.find(x => x.status !== 'ok');
    return { outer, inner, total: bad || { status: 'ok', value: parts.reduce((s, x) => s + x.value, 0) } };
  }

  /** ∭ div F dV em coordenadas esféricas; singular se o sólido contém um ponto singular. */
  function volumeSide(name, prm, reg, n = 20) {
    const F = fieldOf(name, prm);
    for (const s of singularOf(name)) {
      const d = Math.hypot(...s);
      if (d >= reg.r1 - 1e-12 && d <= reg.r2 + 1e-12)
        return { status: 'singular', value: null, where: s, message: 'O sólido contém a origem, onde G não é C¹: o teorema de Gauss não se aplica.' };
    }
    return N.integrate3((r, t, f) => {
      const p = [r * Math.sin(t) * Math.cos(f), r * Math.sin(t) * Math.sin(f), r * Math.cos(t)];
      return N.div(F, p) * r * r * Math.sin(t);
    }, [reg.r1, reg.r2, 0, PI, 0, 2 * PI], { n });
  }

  /**
   * Parte positiva do fluxo pela esfera de raio ρ: ∬ max(F·N, 0).
   * O integrando tem quina onde F·N = 0; para não perder ordem, em cada φ os zeros em θ
   * são localizados (amostragem + bissecção) e só os trechos positivos são integrados.
   */
  function positivePart(name, prm, rho, n = 40) {
    const F = fieldOf(name, prm), S = sphere(rho);
    const g = (t, f) => dot(F(S.at(t, f)), N.frame(S, t, f).N);
    const inner = f => {
      const m = 64, cuts = [0];
      let prev = g(1e-9, f);
      for (let k = 1; k <= m; k++) {
        const t = PI * k / m, cur = g(Math.min(t, PI - 1e-9), f);
        if ((prev > 0) !== (cur > 0)) {
          let lo = PI * (k - 1) / m, hi = t;
          for (let it = 0; it < 60; it++) { const mid = (lo + hi) / 2; if ((g(mid, f) > 0) === (prev > 0)) lo = mid; else hi = mid; }
          cuts.push((lo + hi) / 2);
        }
        prev = cur;
      }
      cuts.push(PI);
      let sum = 0;
      for (let k = 0; k + 1 < cuts.length; k++) {
        const a = cuts[k], b = cuts[k + 1];
        if (g((a + b) / 2, f) > 0) sum += N.integrate1(t => g(t, f), a, b, { n }).value;
      }
      return sum;
    };
    return N.integrate1(inner, 0, 2 * PI, { n });
  }

  /** Cunhas em φ: fluxo exterior de cada uma (esferas + duas faces planas). */
  function wedges(name, prm, reg, k, n = 16) {
    const F = fieldOf(name, prm), out = [];
    let sum = 0;
    for (let j = 0; j < k; j++) {
      const f0 = 2 * PI * j / k, f1 = 2 * PI * (j + 1) / k;
      const faces = { externa: N.surfaceFlux(F, sphere(reg.r2, [f0, f1]), { n }) };
      if (reg.r1 > 0) faces.interna = N.surfaceFlux(F, sphere(reg.r1, [f0, f1]), { n, orientation: -1 });
      if (k > 1) {
        faces.inicio = N.surfaceFlux(F, halfPlane(f0, reg.r1, reg.r2), { n, orientation: -1 });
        faces.fim = N.surfaceFlux(F, halfPlane(f1, reg.r1, reg.r2), { n });
      }
      const bad = Object.values(faces).find(x => x.status !== 'ok');
      if (bad) return { status: bad.status, message: bad.message };
      const tot = Object.values(faces).reduce((s, x) => s + x.value, 0);
      out.push({ f0, f1, faces: Object.fromEntries(Object.entries(faces).map(([q, x]) => [q, x.value])), total: tot });
      sum += tot;
    }
    return { status: 'ok', wedges: out, sum };
  }

  /* ---------- Validação ---------- */

  const regOf = p => ({ r1: p.r1 ?? 0, r2: p.r2 });
  const both = p => ({ superficie: surfaceSide(p.campo, p, regOf(p)).total, volume: volumeSide(p.campo, p, regOf(p)) });
  const TOL = { abs: 1e-8, rel: 1e-8 };
  const vol = p => (4 / 3) * PI * (p.r2 ** 3 - (p.r1 ?? 0) ** 3);
  V.define('9', {
    title: 'Gauss: fluxo e cavidades',
    cases: [
      { id: 'xyz', label: '(x, y, z) na bola: 4πR³ (superfície e volume)', params: { campo: 'F', a: 1, b: 1, c: 1, r2: 1.3 }, analytic: p => 4 * PI * p.r2 ** 3, run: both, tol: TOL },
      { id: 'neg', label: '(−x, −y, −z) na bola: −4πR³', params: { campo: 'F', a: -1, b: -1, c: -1, r2: 0.7 }, analytic: p => -4 * PI * p.r2 ** 3, run: both, tol: TOL },
      { id: 'sela', label: '(x, y, −2z) na casca: fluxo total 0', params: { campo: 'F', a: 1, b: 1, c: -2, r1: 0.6, r2: 1.7 }, analytic: 0, run: both, tol: TOL },
      { id: 'local', label: '(x, y, −2z): parte positiva do fluxo = 8πR³/(3√3) ≠ 0', params: { campo: 'F', a: 1, b: 1, c: -2, r2: 1 },
        analytic: p => 8 * PI * p.r2 ** 3 / (3 * Math.sqrt(3)), run: p => positivePart('F', p, p.r2), tol: { rel: 1e-6 },
        note: 'O integrando max(F·n, 0) tem quina em |cos θ| = 1/√3; os zeros são localizados e só os trechos positivos são integrados.', inedito: true },
      { id: 'const', label: 'Campo constante (1; 0,5; −0,3): fluxo 0', params: { campo: 'const', a: 1, b: 0.5, c: -0.3, r2: 1.1 }, analytic: 0, run: both, tol: TOL },
      { id: 'Gext', label: 'G na casca: esfera externa = 4π', params: { campo: 'G', r1: 0.5, r2: 1.5 }, analytic: 4 * PI, run: p => surfaceSide('G', p, regOf(p)).outer, tol: TOL },
      { id: 'Gint', label: 'G na casca: esfera interna (normal para a cavidade) = −4π', params: { campo: 'G', r1: 0.5, r2: 1.5 }, analytic: -4 * PI, run: p => surfaceSide('G', p, regOf(p)).inner, tol: TOL },
      { id: 'Gcasca', label: 'G na casca: total 0 = ∭ div G', params: { campo: 'G', r1: 0.5, r2: 1.5 }, analytic: 0, run: both, tol: TOL },
      { id: 'Gbola', label: 'G na bola com a origem: volume singular', params: { campo: 'G', r2: 1 }, expect: 'singular', run: p => volumeSide('G', p, regOf(p)) },
      { id: 'ined', label: 'Casca com raios não inteiros: (a + b + c)·vol', params: { campo: 'F', a: 0.7, b: -0.4, c: 1.3, r1: 0.35, r2: 1.45 },
        analytic: p => (p.a + p.b + p.c) * vol(p), run: both, tol: TOL, inedito: true },
      { id: 'cunhas', label: 'Σ fluxos de 5 cunhas = fronteira (faces internas se cancelam)', params: { campo: 'F', a: 1, b: 2, c: -0.5, r1: 0.4, r2: 1.2, k: 5 },
        analytic: p => (p.a + p.b + p.c) * vol(p), run: p => { const w = wedges('F', p, regOf(p), p.k); return w.status === 'ok' ? w.sum : w; }, tol: TOL }
    ]
  });

  window.atlasAtividade9 = Object.freeze({ fieldOf, sphere, halfPlane, surfaceSide, volumeSide, positivePart, wedges });

  /* ---------- Interface ---------- */

  if (!window.atlasProjeto) return;
  window.atlasProjeto.register({ id: 'atividade-9', tab: 'gauss', title: 'Atividade 9 · Gauss: fluxo e cavidades', mount });

  const fmt = v => (v === null || v === undefined || !Number.isFinite(v) ? 'n/d' : Math.abs(v) < 1e-8 ? '≈ 0' : String(Number(v.toPrecision(6))).replace('.', ',').replace('-', '−'));
  const val = r => (!r ? 'n/d' : r.status === 'ok' ? fmt(r.value) : r.status);

  function mount(root) {
    const doc = root.ownerDocument;
    const mk = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    const labeled = (text, el) => { const l = mk('label', 'atv-field'); l.append(mk('span', '', text), el); return l; };
    const select = pairs => { const s = mk('select', 'atv-select'); for (const [k, l] of pairs) { const o = mk('option', '', l); o.value = k; s.appendChild(o); } return s; };
    const check = (text, on) => { const cb = mk('input'); cb.type = 'checkbox'; cb.checked = on; const l = mk('label', ''); l.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:.9em'; l.append(cb, mk('span', '', text)); return [l, cb]; };
    const rowsTo = (dl, rows) => { while (dl.firstChild) dl.firstChild.remove(); for (const [k, v] of rows) { dl.appendChild(mk('dt', '', k)); dl.appendChild(mk('dd', '', v)); } };

    const wrap = mk('div', 'atv');
    const head = mk('div', 'atv-head'), expr = mk('p', 'atv-expr'), msg = mk('p', 'atv-class');
    head.append(expr, msg);
    const grid = mk('div', 'atv-grid'), ctl = mk('div', 'atv-controls'), stage = mk('div', 'atv-stage'), side = mk('div', 'atv-side');
    const kind = select([['F', 'F = (ax, by, cz)'], ['const', 'Campo constante (a, b, c)'], ['G', 'G = r/‖r‖³']]);
    const region = select([['casca', 'Casca r₁ ≤ ‖r‖ ≤ r₂'], ['bola', 'Bola ‖r‖ ≤ r₂']]);
    const boxF = mk('div', 'atv-controls'), boxR = mk('div', 'atv-controls');
    const [cutL, cut] = check('Corte x < 0 (só visual)', true), [nrmL, nrm] = check('Mostrar normais exteriores', true);
    ctl.append(labeled('Campo', kind), boxF, labeled('Sólido', region), boxR, cutL, nrmL);
    const cv = mk('canvas', 'atv-canvas'); cv.setAttribute('aria-label', 'Esferas da fronteira coloridas pelo sinal de F·n');
    cv.style.touchAction = 'none';
    stage.append(cv, mk('p', 'atv-legend', 'Arraste para girar · vermelho: F·n > 0 · azul: F·n < 0 · setas: normal exterior ao sólido (na cavidade, aponta para a origem)'));
    const read = mk('dl', 'atv-read'); side.append(read);
    grid.append(ctl, stage, side);
    const theory = mk('details', 'atv-theory');
    theory.append(mk('summary', '', 'Investigação matemática'));
    [
      'div (ax, by, cz) = a + b + c. Pelo teorema, o fluxo pela fronteira é (a + b + c) vezes o volume: 4πR³ para (x, y, z), −4πR³ para (−x, −y, −z), 0 para (x, y, −2z).',
      'Fluxo total nulo não significa fluxo local nulo: em (x, y, −2z), F·n = R(sen²θ − 2cos²θ) é positivo perto do equador e negativo perto dos polos; a parte positiva vale 8πR³/(3√3).',
      'Na casca, a fronteira tem duas esferas. Na externa, n = r̂; na interna, a normal exterior ao sólido aponta para a cavidade: n = −r̂. Por isso o fluxo interno entra com sinal oposto.',
      'G = r/‖r‖³ tem div 0 fora da origem: na casca, externo 4π e interno −4π somam 0. Numa bola que contém a origem o fluxo é 4π, mas G não é C¹ ali e o teorema não vale; a integral de volume é marcada como singular.',
      'Cortando o sólido em cunhas, cada face plana interna pertence a duas cunhas com normais opostas: as contribuições se cancelam e a soma das cunhas é o fluxo da fronteira. O corte do desenho é só visual: os números usam o sólido inteiro.'
    ].forEach(t => theory.append(mk('p', '', t)));
    const wedgeBox = mk('div', 'atv-controls'), wedgeRead = mk('dl', 'atv-read');
    const validBox = mk('div', 'atv-valid');
    wrap.append(head, grid, mk('h4', 'atv-plot-title', 'Cunhas: cancelamento das faces internas'), wedgeBox, wedgeRead, theory, validBox);
    root.appendChild(wrap);

    const prm = { a: 1, b: 1, c: -2 }, reg = { r1: 0.6, r2: 1.5 }, wd = { k: 5 };
    const cam = { yaw: -0.7, pitch: 0.45 };
    let raf = 0;
    const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    const gF = P.group(boxF, [{ name: 'a', label: 'a', min: -2, max: 2, value: prm.a }, { name: 'b', label: 'b', min: -2, max: 2, value: prm.b }, { name: 'c', label: 'c', min: -2, max: 2, value: prm.c }], v => { Object.assign(prm, v); schedule(); });
    const gR = P.group(boxR, [{ name: 'r1', label: 'r₁ (cavidade)', min: 0.05, max: 1.9, value: reg.r1, gt: 0 }, { name: 'r2', label: 'r₂ (externo)', min: 0.1, max: 2, value: reg.r2, gt: 0 }], v => { Object.assign(reg, v); schedule(); });
    const gW = P.group(wedgeBox, [{ name: 'k', label: 'número de cunhas', min: 1, max: 8, step: 1, value: wd.k, integer: true, ge: 1 }], v => { Object.assign(wd, v); schedule(); });
    [kind, region].forEach(e => e.addEventListener('change', schedule));
    [cut, nrm].forEach(e => e.addEventListener('change', schedule));
    let drag = null;
    const down = e => { drag = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch }; cv.setPointerCapture(e.pointerId); };
    const move = e => { if (!drag) return; cam.yaw = drag.yaw + (e.clientX - drag.x) * 0.01; cam.pitch = Math.max(-1.5, Math.min(1.5, drag.pitch - (e.clientY - drag.y) * 0.01)); schedule(); };
    const up = () => { drag = null; };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const table = V.table(validBox, '9', {
      onApply: p => {
        kind.value = p.campo; region.value = p.r1 ? 'casca' : 'bola';
        if (p.a !== undefined) { gF.setAll({ a: p.a, b: p.b, c: p.c }); Object.assign(prm, gF.values()); }
        gR.setAll({ r1: p.r1 || reg.r1, r2: p.r2 }); Object.assign(reg, gR.values());
        if (p.k) { gW.setAll({ k: p.k }); Object.assign(wd, gW.values()); }
        schedule();
      }
    });

    function draw() {
      const name = kind.value, isShell = region.value === 'casca';
      boxF.style.display = name === 'G' ? 'none' : '';
      const R = { r1: isShell ? Math.max(0, Math.min(reg.r1, reg.r2 - 0.02)) : 0, r2: reg.r2 };
      expr.textContent = (name === 'F' ? `F = (${fmt(prm.a)}x; ${fmt(prm.b)}y; ${fmt(prm.c)}z), div = ${fmt(prm.a + prm.b + prm.c)}`
        : name === 'const' ? `F = (${fmt(prm.a)}; ${fmt(prm.b)}; ${fmt(prm.c)}) constante, div = 0` : 'G = r/‖r‖³, div = 0 fora da origem')
        + (isShell ? `  ·  casca ${fmt(R.r1)} ≤ ‖r‖ ≤ ${fmt(R.r2)}` : `  ·  bola de raio ${fmt(R.r2)}`);
      const F = fieldOf(name, prm), sf = surfaceSide(name, prm, R, 30), vl = volumeSide(name, prm, R, 15), wg = wedges(name, prm, R, wd.k, 25);

      /* cena: quadriláteros das esferas pintados pelo sinal de F·n, ordenados por profundidade */
      const w = Math.max(220, stage.clientWidth || 300), h = Math.min(w, 440), d = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      cv.style.height = h + 'px';
      const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      const B = window.atlasCamera.basis(cam.yaw, cam.pitch), s = Math.min(w, h) / (2.6 * Math.max(1, R.r2));
      const pr = p => [w / 2 + s * dot(p, B.right), h / 2 - s * dot(p, B.up)];
      g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, h);
      const quads = [];
      const sphereQuads = (rho, sign) => {
        const S = sphere(rho), nt = 18, nf = 36;
        for (let i = 0; i < nt; i++) for (let j = 0; j < nf; j++) {
          const t0 = PI * i / nt, t1 = PI * (i + 1) / nt, f0 = 2 * PI * j / nf, f1 = 2 * PI * (j + 1) / nf;
          const mid = S.at((t0 + t1) / 2, (f0 + f1) / 2);
          if (cut.checked && mid[0] > 0) continue;
          const nrmv = mid.map(x => sign * x / rho), fn = dot(F(mid), nrmv);
          quads.push({ pts: [S.at(t0, f0), S.at(t1, f0), S.at(t1, f1), S.at(t0, f1)], depth: dot(mid, B.depth), fn });
        }
      };
      sphereQuads(R.r2, 1);
      if (R.r1 > 0) sphereQuads(R.r1, -1);
      const big = Math.max(1e-12, ...quads.map(q => Math.abs(q.fn)).filter(Number.isFinite));
      quads.sort((p, q) => p.depth - q.depth);
      for (const q of quads) {
        const k = Number.isFinite(q.fn) ? q.fn / big : 0;
        g.fillStyle = k >= 0 ? `rgba(255,110,110,${0.15 + 0.6 * k})` : `rgba(110,160,255,${0.15 - 0.6 * k})`;
        g.strokeStyle = 'rgba(234,236,239,.5)'; g.lineWidth = 0.6;
        g.beginPath(); q.pts.forEach((p, i) => (i ? g.lineTo : g.moveTo).apply(g, pr(p))); g.closePath(); g.fill(); g.stroke();
      }
      if (nrm.checked) {
        const arrowsOn = (rho, sign) => {
          for (const [t, f] of [[0.6, 3.5], [1.2, 2.4], [1.6, 4.2], [2.3, 3], [1.57, 3.14], [0.9, 4.9]]) {
            const p = sphere(rho).at(t, f), nv = p.map(x => sign * x / rho), q = p.map((x, i) => x + nv[i] * 0.35);
            const A = pr(p), Bq = pr(q); g.strokeStyle = sign > 0 ? '#7f5c00' : '#128130'; g.lineWidth = 2; g.beginPath(); g.moveTo(...A); g.lineTo(...Bq); g.stroke();
            g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(...Bq, 2.5, 0, 2 * PI); g.fill();
          }
        };
        arrowsOn(R.r2, 1);
        if (R.r1 > 0) arrowsOn(R.r1, -1);
      }
      g.fillStyle = name === 'G' ? '#ce4046' : '#222426'; g.beginPath(); g.arc(...pr([0, 0, 0]), 3.5, 0, 2 * PI); g.fill();

      let pos = 0, tot = 0;
      for (const q of quads) if (Number.isFinite(q.fn)) { tot++; if (q.fn > 0) pos++; }
      const rows = [
        ['fluxo esfera externa (n = r̂)', val(sf.outer)]
      ];
      if (sf.inner) rows.push(['fluxo esfera interna (n = −r̂)', val(sf.inner)]);
      rows.push(['∯ F·n dS (fronteira)', val(sf.total)], ['∭ div F dV (volume)', val(vl)]);
      if (name !== 'G') rows.push(['(a+b+c)·vol', fmt((name === 'F' ? prm.a + prm.b + prm.c : 0) * (4 / 3) * PI * (R.r2 ** 3 - R.r1 ** 3))]);
      rows.push(['faixas com F·n > 0 (desenho)', `${pos} de ${tot}`]);
      rowsTo(read, rows);
      if (wg.status === 'ok') {
        const wr = [];
        wg.wedges.forEach((x, j) => wr.push([`cunha ${j + 1}`, `${fmt(x.total)}  (faces planas ${fmt(x.faces.inicio ?? 0)} / ${fmt(x.faces.fim ?? 0)})`]));
        wr.push(['Σ cunhas', fmt(wg.sum)], ['fronteira', val(sf.total)]);
        rowsTo(wedgeRead, wr);
      } else rowsTo(wedgeRead, [['cunhas', wg.status]]);
      const sing = vl.status !== 'ok';
      msg.textContent = sing ? `A bola contém a origem: o fluxo vale ${val(sf.total)}, mas G não é C¹ ali; o teorema não se aplica e o volume é singular.`
        : Math.abs(sf.total.value) < 1e-8 && pos > 0 && pos < tot ? 'Fluxo total nulo, mas o fluxo local não é: há regiões com F·n > 0 e com F·n < 0 que se compensam.'
          : 'Fronteira e volume calculados separadamente; na cavidade a normal exterior aponta para a origem.';
      msg.className = 'atv-class' + (sing ? ' atv-bad' : '');
    }

    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => schedule()) : null;
    if (ro) ro.observe(stage);
    draw();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up);
      gF.destroy(); gR.destroy(); gW.destroy(); table.destroy();
      wrap.remove();
    };
  }
})();
