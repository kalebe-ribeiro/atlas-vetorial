/* Exemplos próprios · um planar e um espacial (requisito comum do roteiro).
 *
 * PLANAR · Escoamento em torno de um cilindro girando (efeito Magnus).
 *   F = U(1 − R²(x² − y²)/r⁴, −2R²xy/r⁴) + (Γ/2π)(−y, x)/r²,  r² = x² + y², fluido em r ≥ R.
 *   Conta à mão: div F = 0 e rot F = 0 em r > 0 (soma de campos potenciais/solenoidais).
 *   Em polares no cilindro: F·r̂ = 0 (o cilindro é linha de corrente) e
 *   F·θ̂ = −2U sen θ + Γ/(2πR). Pontos de estagnação: sen θ = Γ/(4πUR) (se |Γ| ≤ 4πUR).
 *   Circulação num laço que envolve o cilindro = Γ; que não envolve = 0; fluxo por qualquer laço = 0.
 *   Força no cilindro (ρ = 1, Bernoulli p = p₀ − |F|²/2): ½∮|F|² n ds. Só o termo cruzado
 *   −2UΓ sen θ/(πR) sobrevive em ∮ sen θ: F_y = ½R·(−2UΓ/R) = −UΓ (Kutta–Joukowski); F_x = 0.
 *
 * ESPACIAL · Tornado: vórtice de Lamb–Oseen com corrente ascendente.
 *   T = (Γ/2π)·(1 − e^(−ρ²/a²))/ρ² · (−y, x, 0) + W e^(−ρ²/a²) k,   ρ² = x² + y².
 *   Conta à mão: velocidade angular finita no eixo (o fator tende a 1/a²); div T = 0.
 *   rot T·k = (Γ/πa²) e^(−ρ²/a²); a parte vertical gera rot horizontal (∂w/∂y, −∂w/∂x, 0).
 *   Stokes no círculo horizontal de raio r: ∮ = Γ(1 − e^(−r²/a²)) em qualquer altura; o mesmo
 *   fluxo de rot passa pelo disco e pelo hemisfério com essa borda.
 *   Fluxo vertical pelo disco: ∫₀^r W e^(−s²/a²) 2πs ds = πa²W(1 − e^(−r²/a²)).
 *   Cilindro fechado: div 0 ⇒ fluxo total 0 (topo e base se cancelam; a lateral é tangente).
 */
(() => {
  'use strict';
  const N = window.atlasNum, V = window.atlasValid, P = window.atlasParam;
  const PI = Math.PI;
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

  /* ---------- Planar ---------- */

  function magnus({ U, R, G }) {
    return p => {
      const [x, y] = p, r2 = x * x + y * y, r4 = r2 * r2, k = G / (2 * PI * r2);
      return [U * (1 - R * R * (x * x - y * y) / r4) - k * y, -U * 2 * R * R * x * y / r4 + k * x];
    };
  }
  const circle2 = (c, r) => ({ a: 0, b: 2 * PI, at: t => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], d: t => [-r * Math.sin(t), r * Math.cos(t)] });
  function loopMagnus(prm, c, r) {
    const F = magnus(prm), L = circle2(c, r), opts = { singular: [[0, 0]] };
    return { circ: N.lineWork(F, L, opts), flux: N.lineFlux2(F, L, opts) };
  }
  /** Ângulos de estagnação achados no campo (F·θ̂ = 0 no cilindro), por bissecção. */
  function stagnation(prm) {
    const F = magnus(prm), ut = th => { const v = F([prm.R * Math.cos(th), prm.R * Math.sin(th)]); return -v[0] * Math.sin(th) + v[1] * Math.cos(th); };
    const out = [], m = 720;
    for (let k = 0; k < m; k++) {
      let a = -PI / 2 + 2 * PI * k / m, b = a + 2 * PI / m;
      if ((ut(a) > 0) === (ut(b) > 0)) continue;
      for (let it = 0; it < 60; it++) { const mid = (a + b) / 2; if ((ut(mid) > 0) === (ut(a) > 0)) a = mid; else b = mid; }
      const t = (a + b) / 2;
      if (!out.some(u => Math.abs(u - t) < 1e-9)) out.push(t);   // raiz exatamente num nó da grade aparece em dois intervalos
    }
    return out;
  }
  /** Força ½∮|F|² n ds no cilindro (ρ = 1). */
  function force(prm) {
    const F = magnus(prm), R = prm.R;
    const comp = i => N.integrate1(th => { const v = F([R * Math.cos(th), R * Math.sin(th)]); return 0.5 * dot(v, v) * (i ? Math.sin(th) : Math.cos(th)) * R; }, 0, 2 * PI).value;
    return [comp(0), comp(1)];
  }
  const maxNormal = prm => { const F = magnus(prm); let m = 0; for (let k = 0; k < 360; k++) { const th = 2 * PI * k / 360, v = F([prm.R * Math.cos(th), prm.R * Math.sin(th)]); m = Math.max(m, Math.abs(v[0] * Math.cos(th) + v[1] * Math.sin(th))); } return m; };

  /* ---------- Espacial ---------- */

  function tornado({ G, a, W }) {
    return p => {
      const r2 = p[0] * p[0] + p[1] * p[1], q = r2 / (a * a);
      const g = q < 1e-6 ? (1 - q / 2 + q * q / 6) / (a * a) : (1 - Math.exp(-q)) / r2;
      const k = G / (2 * PI) * g;
      return [-k * p[1], k * p[0], W * Math.exp(-q)];
    };
  }
  const ring3 = (r, z) => ({ a: 0, b: 2 * PI, at: t => [r * Math.cos(t), r * Math.sin(t), z], d: t => [-r * Math.sin(t), r * Math.cos(t), 0] });
  const disk3 = (r, z) => ({ at: (s, t) => [s * Math.cos(t), s * Math.sin(t), z], du: (s, t) => [Math.cos(t), Math.sin(t), 0], dv: (s, t) => [-s * Math.sin(t), s * Math.cos(t), 0], u: [0, r], v: [0, 2 * PI] });
  const hemi3 = (r, z) => ({ at: (t, f) => [r * Math.sin(t) * Math.cos(f), r * Math.sin(t) * Math.sin(f), z + r * Math.cos(t)], u: [0, PI / 2], v: [0, 2 * PI] });
  const side3 = (r, z0, z1) => ({ at: (t, z) => [r * Math.cos(t), r * Math.sin(t), z], du: t => [-r * Math.sin(t), r * Math.cos(t), 0], dv: () => [0, 0, 1], u: [0, 2 * PI], v: [z0, z1] });
  function stokesTornado(prm, r, z) {
    const F = tornado(prm), rot = p => N.curl3(F, p);
    return { borda: N.lineWork(F, ring3(r, z)), disco: N.surfaceFlux(rot, disk3(r, z), { n: 40 }), hemisferio: N.surfaceFlux(rot, hemi3(r, z), { n: 40 }) };
  }
  function closedCylinder(prm, r, z0, z1) {
    const F = tornado(prm), o = { n: 40 };
    const top = N.surfaceFlux(F, disk3(r, z1), o), bottom = N.surfaceFlux(F, disk3(r, z0), { ...o, orientation: -1 }), side = N.surfaceFlux(F, side3(r, z0, z1), o);
    return { top, bottom, side, total: top.value + bottom.value + side.value };
  }

  /* ---------- Validação ---------- */

  const M = { U: 1, R: 1, G: 3 };
  V.define('E1', {
    title: 'Exemplo próprio planar · cilindro girando (Magnus)',
    cases: [
      { id: 'envolve', label: 'Laço que envolve o cilindro: circulação = Γ', params: { ...M, cx: 0.3, cy: -0.2, r: 2 }, analytic: p => p.G,
        run: p => loopMagnus(p, [p.cx, p.cy], p.r).circ, tol: { abs: 1e-9 } },
      { id: 'fora', label: 'Laço fora do cilindro: circulação = 0', params: { ...M, cx: 2.5, cy: 1, r: 0.8 }, analytic: 0,
        run: p => loopMagnus(p, [p.cx, p.cy], p.r).circ, tol: { abs: 1e-9 } },
      { id: 'fluxo', label: 'Fluxo por um laço que envolve o cilindro = 0', params: { ...M, cx: 0, cy: 0, r: 1.7 }, analytic: 0,
        run: p => loopMagnus(p, [p.cx, p.cy], p.r).flux, tol: { abs: 1e-9 } },
      { id: 'parede', label: 'max |F·n| na parede do cilindro = 0', params: { ...M }, analytic: 0, run: maxNormal, tol: { abs: 1e-12 } },
      { id: 'estag', label: 'Estagnação: sen θ = Γ/(4πUR)', params: { U: 0.8, R: 1.2, G: 5 }, analytic: p => Math.asin(p.G / (4 * PI * p.U * p.R)),
        run: p => stagnation(p).find(t => Math.abs(t) <= PI / 2), tol: { abs: 1e-12 }, inedito: true },
      { id: 'forca', label: 'Força vertical = −UΓ (Kutta–Joukowski)', params: { U: 1.3, R: 0.7, G: 2.2 }, analytic: p => -p.U * p.G,
        run: p => force(p)[1], tol: { abs: 1e-9 }, inedito: true },
      { id: 'pela', label: 'Laço pela origem: singular', params: { ...M, cx: 0.5, cy: 0, r: 0.5 }, expect: 'singular', run: p => loopMagnus(p, [p.cx, p.cy], p.r).circ }
    ]
  });
  const T0 = { G: 6, a: 0.6, W: 1.5 };
  V.define('E2', {
    title: 'Exemplo próprio espacial · tornado (Lamb–Oseen + corrente ascendente)',
    cases: [
      { id: 'stokes', label: 'Círculo r = a em z = 1: borda, disco e hemisfério = Γ(1 − e⁻¹)', params: { ...T0, r: 0.6, z: 1 },
        analytic: p => p.G * (1 - Math.exp(-(p.r * p.r) / (p.a * p.a))), run: p => stokesTornado(p, p.r, p.z), tol: { abs: 1e-7, rel: 1e-7 } },
      { id: 'longe', label: 'Círculo grande (r = 4a): circulação → Γ', params: { ...T0, r: 2.4, z: -0.5 },
        analytic: p => p.G * (1 - Math.exp(-(p.r * p.r) / (p.a * p.a))), run: p => stokesTornado(p, p.r, p.z).borda, tol: { abs: 1e-9 }, inedito: true },
      { id: 'subida', label: 'Fluxo vertical pelo disco = πa²W(1 − e^(−r²/a²))', params: { ...T0, r: 0.9, z: 0.3 },
        analytic: p => PI * p.a * p.a * p.W * (1 - Math.exp(-(p.r * p.r) / (p.a * p.a))), run: p => N.surfaceFlux(tornado(p), disk3(p.r, p.z), { n: 40 }), tol: { abs: 1e-9 } },
      { id: 'fechado', label: 'Cilindro fechado: fluxo total 0 (div = 0)', params: { ...T0, r: 1.1, z0: -1, z1: 1.5 }, analytic: 0,
        run: p => closedCylinder(p, p.r, p.z0, p.z1).total, tol: { abs: 1e-9 } },
      { id: 'eixo', label: 'rot T·k no eixo = Γ/(πa²)', params: { G: 4.5, a: 0.8, W: 0.7 }, analytic: p => p.G / (PI * p.a * p.a),
        run: p => N.curl3(tornado(p), [0, 0, 0.4])[2], tol: { abs: 1e-6 }, inedito: true }
    ]
  });

  window.atlasExemplos = Object.freeze({ magnus, loopMagnus, stagnation, force, maxNormal, tornado, stokesTornado, closedCylinder, ring3, disk3, hemi3 });

  /* ---------- Interface ---------- */

  if (!window.atlasProjeto) return;
  const fmt = v => (v === null || v === undefined || !Number.isFinite(v) ? 'n/d' : Math.abs(v) < 1e-9 ? '≈ 0' : String(Number(v.toPrecision(6))).replace('.', ',').replace('-', '−'));
  const val = r => (!r ? 'n/d' : r.status === 'ok' ? fmt(r.value) : r.status);
  const kit = root => {
    const doc = root.ownerDocument;
    const mk = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    const rowsTo = (dl, rows) => { while (dl.firstChild) dl.firstChild.remove(); for (const [k, v] of rows) { dl.appendChild(mk('dt', '', k)); dl.appendChild(mk('dd', '', v)); } };
    const size = (cv, stage) => {
      const w = Math.max(220, stage.clientWidth || 300), h = Math.min(w, 420), d = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      cv.style.height = h + 'px';
      const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, h);
      return { g, w, h };
    };
    const shell = (title, theoryLines, validId) => {
      const wrap = mk('div', 'atv'), head = mk('div', 'atv-head'), expr = mk('p', 'atv-expr', title), msg = mk('p', 'atv-class');
      head.append(expr, msg);
      const grid = mk('div', 'atv-grid'), ctl = mk('div', 'atv-controls'), stage = mk('div', 'atv-stage'), side = mk('div', 'atv-side'), read = mk('dl', 'atv-read');
      side.append(read); grid.append(ctl, stage, side);
      const theory = mk('details', 'atv-theory'); theory.append(mk('summary', '', 'Investigação matemática'));
      theoryLines.forEach(t => theory.append(mk('p', '', t)));
      const validBox = mk('div', 'atv-valid');
      wrap.append(head, grid, theory, validBox); root.appendChild(wrap);
      return { wrap, msg, ctl, stage, read, validBox, mk };
    };
    return { mk, rowsTo, size, shell };
  };

  window.atlasProjeto.register({ id: 'exemplo-planar', tab: 'green', title: 'Exemplo próprio planar · cilindro girando (efeito Magnus)', mount(root) {
    const K = kit(root), S = K.shell('F = U(1 − R²(x² − y²)/r⁴, −2R²xy/r⁴) + (Γ/2π)(−y, x)/r²', [
      'Soma do escoamento uniforme desviado por um cilindro de raio R com um vórtice de intensidade Γ. Fora da origem, div F = 0 e rot F = 0: nenhuma fonte e nenhuma rotação local.',
      'No cilindro, F·n = 0: a parede é linha de corrente. A velocidade tangencial é −2U sen θ + Γ/(2πR); os pontos de estagnação ficam onde sen θ = Γ/(4πUR) e somem da parede quando |Γ| > 4πUR.',
      'Mesmo com rot F = 0, a circulação num laço em volta do cilindro vale Γ (o domínio tem um buraco, como o vórtice da atividade 4). Fora do cilindro o laço dá 0, e o fluxo dá 0 sempre (Green na forma normal).',
      'Com densidade 1 e Bernoulli, a força no cilindro é ½∮|F|² n ds: componente vertical −UΓ (Kutta–Joukowski), horizontal 0. É o efeito que curva a trajetória de uma bola girando.'
    ]);
    const prm = { U: 1, R: 0.8, G: 3 }, lp = { cx: 0.2, cy: 0, r: 1.6 };
    let raf = 0; const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    const gA = P.group(S.ctl, [{ name: 'U', label: 'U (velocidade ao longe)', min: 0.1, max: 2, value: prm.U }, { name: 'R', label: 'R (raio do cilindro)', min: 0.2, max: 1.5, value: prm.R, gt: 0 }, { name: 'G', label: 'Γ (circulação)', min: -15, max: 15, value: prm.G }], v => { Object.assign(prm, v); schedule(); });
    const gB = P.group(S.ctl, [{ name: 'cx', label: 'laço: centro x', min: -3, max: 3, value: lp.cx }, { name: 'cy', label: 'laço: centro y', min: -2, max: 2, value: lp.cy }, { name: 'r', label: 'laço: raio', min: 0.1, max: 2.5, value: lp.r, gt: 0 }], v => { Object.assign(lp, v); schedule(); });
    const cv = S.mk('canvas', 'atv-canvas'); cv.setAttribute('aria-label', 'Linhas de corrente em torno do cilindro e laço móvel');
    S.stage.append(cv, S.mk('p', 'atv-legend', 'linhas de corrente (RK4) · cinza: cilindro · amarelo: estagnação · teal: laço'));
    const table = V.table(S.validBox, 'E1', { onApply: p => { gA.setAll({ U: p.U, R: p.R, G: p.G }); Object.assign(prm, gA.values()); if (p.r) { gB.setAll({ cx: p.cx, cy: p.cy, r: p.r }); Object.assign(lp, gB.values()); } schedule(); } });
    function draw() {
      const { g, w, h } = K.size(cv, S.stage), half = 3.2, s = Math.min(w, h) / (2 * half), X = x => w / 2 + x * s, Y = y => h / 2 - y * s, F = magnus(prm);
      g.strokeStyle = 'rgba(46,119,187,.55)'; g.lineWidth = 1.1;
      for (let k = 0; k <= 24; k++) {
        let p = [-half * w / h * 0.98, -half + 2 * half * k / 24];
        g.beginPath(); g.moveTo(X(p[0]), Y(p[1]));
        for (let i = 0; i < 700; i++) {
          const v = F(p), m = Math.hypot(...v); if (!(m > 1e-9)) break;
          const st = 0.03 / Math.max(1, m), k1 = v, p2 = [p[0] + st / 2 * k1[0], p[1] + st / 2 * k1[1]], k2 = F(p2);
          p = [p[0] + st * k2[0], p[1] + st * k2[1]];
          if (Math.abs(p[0]) > half * w / h || Math.abs(p[1]) > half || Math.hypot(...p) < prm.R * 0.99) break;
          g.lineTo(X(p[0]), Y(p[1]));
        }
        g.stroke();
      }
      g.fillStyle = '#d4d7da'; g.beginPath(); g.arc(X(0), Y(0), prm.R * s, 0, 2 * PI); g.fill();
      const st = stagnation(prm);
      g.fillStyle = '#e0a400'; g.strokeStyle = 'rgba(23,25,29,.7)'; g.lineWidth = 1.2; for (const t of st) { g.beginPath(); g.arc(X(prm.R * Math.cos(t)), Y(prm.R * Math.sin(t)), 4.5, 0, 2 * PI); g.fill(); g.stroke(); }
      g.strokeStyle = '#007d74'; g.lineWidth = 2; g.beginPath(); g.arc(X(lp.cx), Y(lp.cy), lp.r * s, 0, 2 * PI); g.stroke();
      const L = loopMagnus(prm, [lp.cx, lp.cy], lp.r), f = force(prm), d0 = Math.hypot(lp.cx, lp.cy);
      const kq = prm.G / (4 * PI * prm.U * prm.R);
      K.rowsTo(S.read, [
        ['∮ F·T ds (laço)', val(L.circ)], ['∮ F·ν ds (laço)', val(L.flux)], ['laço envolve o cilindro?', d0 + prm.R < lp.r ? 'sim' : d0 > lp.r + prm.R ? 'não' : 'cruza a parede'],
        ['max |F·n| na parede', fmt(maxNormal(prm))], ['Γ/(4πUR)', fmt(kq)],
        ['estagnação (campo)', st.length ? st.map(t => fmt(t * 180 / PI) + '°').join(', ') : 'nenhuma na parede'],
        ['força (½∮|F|²n ds)', `(${fmt(f[0])}; ${fmt(f[1])})`], ['−UΓ', fmt(-prm.U * prm.G)]
      ]);
      S.msg.textContent = L.circ.status !== 'ok' ? 'O laço passa pela origem: integral indefinida.'
        : d0 + lp.r > prm.R && d0 < lp.r + prm.R && !(d0 + prm.R < lp.r) ? 'O laço cruza a parede: parte dele está dentro do cilindro, onde não há fluido. O número existe, mas não tem significado físico.'
          : Math.abs(kq) > 1 ? '|Γ| > 4πUR: os pontos de estagnação saem da parede e vão para o escoamento.' : 'rot F = 0 fora da origem, mas a circulação em volta do cilindro é Γ: o domínio tem um buraco.';
    }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => schedule()) : null; if (ro) ro.observe(S.stage);
    draw();
    return () => { if (raf) cancelAnimationFrame(raf); if (ro) ro.disconnect(); gA.destroy(); gB.destroy(); table.destroy(); S.wrap.remove(); };
  } });

  window.atlasProjeto.register({ id: 'exemplo-espacial', tab: 'stokes', title: 'Exemplo próprio espacial · tornado (Lamb–Oseen com corrente ascendente)', mount(root) {
    const K = kit(root), S = K.shell('T = (Γ/2π)(1 − e^(−ρ²/a²))/ρ² · (−y, x, 0) + W e^(−ρ²/a²) k', [
      'Vórtice de Lamb–Oseen: perto do eixo gira como corpo rígido, longe dele decai como 1/ρ. A corrente ascendente W e^(−ρ²/a²) se concentra no núcleo de raio a. As partículas sobem em hélice.',
      'div T = 0. rot T·k = (Γ/πa²) e^(−ρ²/a²): o rotacional vertical fica no núcleo; a corrente ascendente acrescenta um rotacional horizontal, tangente aos círculos em torno do eixo.',
      'Stokes no círculo horizontal de raio r, em qualquer altura: ∮ = Γ(1 − e^(−r²/a²)), igual ao fluxo de rot pelo disco e pelo hemisfério com a mesma borda. Com r ≫ a, a circulação tende a Γ.',
      'Fluxo vertical pelo disco: πa²W(1 − e^(−r²/a²)). Num cilindro fechado o fluxo total é 0: o que entra pela base sai pelo topo, e a lateral é tangente ao campo.'
    ]);
    const prm = { G: 6, a: 0.6, W: 1.5 }, ring = { r: 0.8, z: 0.8 }, cam = { yaw: -0.6, pitch: 0.35 };
    let raf = 0; const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    const gA = P.group(S.ctl, [{ name: 'G', label: 'Γ', min: -10, max: 10, value: prm.G }, { name: 'a', label: 'a (raio do núcleo)', min: 0.1, max: 1.5, value: prm.a, gt: 0 }, { name: 'W', label: 'W (subida no eixo)', min: -3, max: 3, value: prm.W }], v => { Object.assign(prm, v); schedule(); });
    const gB = P.group(S.ctl, [{ name: 'r', label: 'círculo: raio r', min: 0.05, max: 2.5, value: ring.r, gt: 0 }, { name: 'z', label: 'círculo: altura z', min: -1.5, max: 1.5, value: ring.z }], v => { Object.assign(ring, v); schedule(); });
    const cv = S.mk('canvas', 'atv-canvas'); cv.setAttribute('aria-label', 'Trajetórias helicoidais, círculo de Stokes e rotacional no eixo'); cv.style.touchAction = 'none';
    S.stage.append(cv, S.mk('p', 'atv-legend', 'Arraste para girar · azul: trajetórias (RK4) · teal: círculo com sentido positivo · laranja: rot T no eixo'));
    let drag = null;
    const down = e => { drag = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch }; cv.setPointerCapture(e.pointerId); };
    const move = e => { if (!drag) return; cam.yaw = drag.yaw + (e.clientX - drag.x) * 0.01; cam.pitch = Math.max(-1.5, Math.min(1.5, drag.pitch - (e.clientY - drag.y) * 0.01)); schedule(); };
    const up = () => { drag = null; };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up);
    const table = V.table(S.validBox, 'E2', { onApply: p => { gA.setAll({ G: p.G, a: p.a, W: p.W }); Object.assign(prm, gA.values()); if (p.r) { gB.setAll({ r: p.r, z: p.z ?? p.z1 ?? 0 }); Object.assign(ring, gB.values()); } schedule(); } });
    function draw() {
      const { g, w, h } = K.size(cv, S.stage), B = window.atlasCamera.basis(cam.yaw, cam.pitch), s = Math.min(w, h) / 6.2, F = tornado(prm);
      const pr = p => [w / 2 + s * dot(p, B.right), h / 2 - s * dot(p, B.up)];
      const line = (a, b, c, wd = 1) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); g.moveTo(...pr(a)); g.lineTo(...pr(b)); g.stroke(); };
      line([0, 0, -2], [0, 0, 2.2], '#d2d5d8');
      for (const r0 of [0.3, 0.7, 1.2, 1.8]) for (const th of [0, PI]) {
        let p = [r0 * Math.cos(th), r0 * Math.sin(th), -1.8];
        for (let i = 0; i < 400; i++) {
          const v = F(p), m = Math.hypot(...v); if (!(m > 1e-9)) break;
          const dt = 0.02 / Math.max(1, m), mid = p.map((x, j) => x + dt / 2 * v[j]), v2 = F(mid), q = p.map((x, j) => x + dt * v2[j]);
          if (Math.abs(q[2]) > 2 || Math.hypot(q[0], q[1]) > 2.6) break;
          line(p, q, 'rgba(46,119,187,.6)'); p = q;
        }
      }
      const R3 = ring3(ring.r, ring.z);
      for (let k = 0; k < 72; k++) line(R3.at(2 * PI * k / 72), R3.at(2 * PI * (k + 1) / 72), '#007d74', 2);
      for (let k = 0; k < 4; k++) { const t = PI * k / 2 + 0.3, p = R3.at(t), d = R3.d(t), q = p.map((x, j) => x + d[j] * 0.25 / ring.r); line(p, q, '#007d74', 3); }
      const c0 = N.curl3(F, [0, 0, ring.z]), sc = 0.8 / Math.max(1, Math.hypot(...c0));
      line([0, 0, ring.z], c0.map((x, j) => [0, 0, ring.z][j] + x * sc), '#995a00', 3);
      const st = stokesTornado(prm, ring.r, ring.z), cyl = closedCylinder(prm, ring.r, -1, 1);
      K.rowsTo(S.read, [
        ['∮ T·dr (círculo)', val(st.borda)], ['∬ rot T·n (disco)', val(st.disco)], ['∬ rot T·n (hemisfério)', val(st.hemisferio)], ['Γ(1 − e^(−r²/a²))', fmt(prm.G * (1 - Math.exp(-(ring.r ** 2) / prm.a ** 2)))],
        ['fluxo vertical pelo disco', val(N.surfaceFlux(F, disk3(ring.r, ring.z), { n: 30 }))], ['πa²W(1 − e^(−r²/a²))', fmt(PI * prm.a ** 2 * prm.W * (1 - Math.exp(-(ring.r ** 2) / prm.a ** 2)))],
        ['cilindro z ∈ [−1, 1]: topo / base / lateral', `${val(cyl.top)} / ${val(cyl.bottom)} / ${val(cyl.side)}`], ['cilindro: total', fmt(cyl.total)],
        ['rot T no eixo', `(${c0.map(fmt).join('; ')})`], ['div T no círculo', fmt(N.div(F, R3.at(0.7)))]
      ]);
      S.msg.textContent = `A circulação ${val(st.borda)} não depende da altura do círculo; ${ring.r > 2 * prm.a ? 'com r ≫ a ela já está perto de Γ.' : 'com r pequeno ela ainda mede só parte do núcleo.'}`;
    }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => schedule()) : null; if (ro) ro.observe(S.stage);
    draw();
    return () => { if (raf) cancelAnimationFrame(raf); if (ro) ro.disconnect(); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); gA.destroy(); gB.destroy(); table.destroy(); S.wrap.remove(); };
  } });
})();
