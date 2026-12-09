/* Atividade 4 · Potenciais, caminhos e singularidades.  Frente B.
 *
 * F_λ = (2xy − λy, x² + λx),  A = (0, 0), B = (2, 1).      G = (−y, x)/(x² + y²).
 *
 * Conta à mão (valores esperados da tabela de validação):
 *   rot F_λ = ∂Q/∂x − ∂P/∂y = (2x + λ) − (2x − λ) = 2λ. Conservativo ⇔ λ = 0, com φ = x²y.
 *   F_λ = ∇(x²y) + λ(−y, x), então W = φ(B) − φ(A) + λ∫(x dy − y dx) = 4 + λ∫(x dy − y dx).
 *     direto  (2t, t):            x dy − y dx = 0              ⇒ W = 4
 *     poligonal A → (2, 0) → B:   ∫ = 0 + ∫₀¹ 2 dy = 2          ⇒ W = 4 + 2λ
 *     poligonal A → (0, 1) → B:   ∫ = 0 + ∫₀² −1 dx = −2        ⇒ W = 4 − 2λ
 *     livre (2t, t²):             ∫₀¹ (4t² − 2t²) dt = 2/3      ⇒ W = 4 + 2λ/3
 *   Diferença das poligonais = 4λ = ∬ 2λ dA no retângulo [0, 2] × [0, 1] (Green).
 *   G: rot = 0 em ℝ² ∖ {0}, mas ∮ G·dr = 2π·(número de voltas em torno da origem).
 *   θ = atan2(y, x) é potencial só localmente (em regiões simplesmente conexas sem a
 *   origem): não existe potencial global no plano perfurado. Um laço pela origem não
 *   tem integral definida: o resultado é 'singular', nunca um número.
 *
 * O numérico usa atlasNum.lineWork nos caminhos efetivos (nunca φ(B) − φ(A)).
 */
(() => {
  'use strict';
  const N = window.atlasNum, V = window.atlasValid, P = window.atlasParam;
  const PI = Math.PI, A_PT = [0, 0], B_PT = [2, 1];

  const fieldF = lam => p => [2 * p[0] * p[1] - lam * p[1], p[0] * p[0] + lam * p[0]];
  const fieldG = p => { const q = p[0] * p[0] + p[1] * p[1]; return [-p[1] / q, p[0] / q]; };
  const phi = p => p[0] * p[0] * p[1];

  /** Caminhos de A a B. src = [x(t), y(t)] para o livre, t ∈ [0, 1]. */
  function pathOf(kind, src) {
    if (kind === 'direto') return N.polyline([A_PT, B_PT]);
    if (kind === 'poli1') return N.polyline([A_PT, [2, 0], B_PT]);
    if (kind === 'poli2') return N.polyline([A_PT, [0, 1], B_PT]);
    if (kind === 'livre') {
      const fx = P.compile(src[0], { vars: ['t'] }), fy = P.compile(src[1], { vars: ['t'] });
      const c = { a: 0, b: 1, at: t => [fx([t]), fy([t])] };
      const e0 = c.at(0), e1 = c.at(1);
      if (Math.hypot(e0[0] - A_PT[0], e0[1] - A_PT[1]) > 1e-9 || Math.hypot(e1[0] - B_PT[0], e1[1] - B_PT[1]) > 1e-9)
        throw new Error(`O caminho livre precisa ir de A = (0, 0) a B = (2, 1); começa em (${e0.map(v => +v.toFixed(4)).join(', ')}) e termina em (${e1.map(v => +v.toFixed(4)).join(', ')}).`);
      return c;
    }
    throw new Error(`Caminho desconhecido "${kind}"`);
  }
  const work = (lam, kind, src) => N.lineWork(fieldF(lam), pathOf(kind, src));

  /** Laço circular para G: centro c, raio r, k voltas (k < 0 = horário). */
  function loop(c, r, k = 1) {
    return { a: 0, b: 2 * PI * Math.abs(k), at: t => { const s = Math.sign(k) * t; return [c[0] + r * Math.cos(s), c[1] + r * Math.sin(s)]; }, d: t => { const s = Math.sign(k) * t, g = Math.sign(k); return [-r * Math.sin(s) * g, r * Math.cos(s) * g]; } };
  }
  function circulationG(c, r, k = 1) {
    const L = loop(c, r, k), w = N.lineWork(fieldG, L, { singular: [[0, 0]], n: 400 * Math.abs(k) });
    if (w.status !== 'ok') return { ...w, winding: null };
    return { ...w, winding: N.winding(L, [0, 0]) };
  }

  /* ---------- Validação ---------- */

  const wcase = (id, label, lam, kind, analytic, extra = {}) => ({
    id, label, params: { lambda: lam, caminho: kind, ...(extra.src ? { x: extra.src[0], y: extra.src[1] } : {}) }, analytic,
    run: p => work(p.lambda, p.caminho, [p.x, p.y]), tol: { abs: 1e-10, rel: 1e-10 }, ...extra.more
  });
  V.define('4', {
    title: 'Potenciais, caminhos e singularidades',
    cases: [
      wcase('d0', 'λ = 0, direto: W = φ(B) − φ(A) = 4', 0, 'direto', 4),
      wcase('p0', 'λ = 0, poligonal por (2, 0): W = 4', 0, 'poli1', 4),
      wcase('d15', 'λ = 1,5, direto: W = 4', 1.5, 'direto', 4),
      wcase('p15', 'λ = 1,5, poligonal por (2, 0): W = 4 + 2λ', 1.5, 'poli1', p => 4 + 2 * p.lambda),
      wcase('q07', 'λ = −0,7, poligonal por (0, 1): W = 4 − 2λ', -0.7, 'poli2', p => 4 - 2 * p.lambda, { more: { inedito: true } }),
      wcase('livre', 'λ = 0,8, livre (2t, t²): W = 4 + 2λ/3', 0.8, 'livre', p => 4 + 2 * p.lambda / 3, { src: ['2*t', 't^2'], more: { inedito: true } }),
      { id: 'green', label: 'λ = 1: poligonais diferem por ∬ 2λ dA = 4λ', params: { lambda: 1 }, analytic: p => 4 * p.lambda,
        run: p => work(p.lambda, 'poli1').value - work(p.lambda, 'poli2').value, tol: { abs: 1e-10 } },
      { id: 'Gvolta', label: 'G: laço em volta da origem = 2π', params: { cx: 0.3, cy: 0.2, r: 1, voltas: 1 }, analytic: 2 * PI,
        run: p => circulationG([p.cx, p.cy], p.r, p.voltas), tol: { abs: 1e-9 } },
      { id: 'Gduas', label: 'G: duas voltas horárias = −4π', params: { cx: -0.2, cy: 0.1, r: 0.6, voltas: -2 }, analytic: p => 2 * PI * p.voltas,
        run: p => circulationG([p.cx, p.cy], p.r, p.voltas), tol: { abs: 1e-9 }, inedito: true },
      { id: 'Gfora', label: 'G: laço que não envolve a origem = 0', params: { cx: 2, cy: 1, r: 0.5, voltas: 1 }, analytic: 0,
        run: p => circulationG([p.cx, p.cy], p.r, p.voltas), tol: { abs: 1e-9 } },
      { id: 'Gpela', label: 'G: laço pela origem é singular', params: { cx: 1, cy: 0, r: 1, voltas: 1 }, expect: 'singular',
        run: p => circulationG([p.cx, p.cy], p.r, p.voltas) }
    ]
  });

  window.atlasAtividade4 = Object.freeze({ fieldF, fieldG, phi, pathOf, work, loop, circulationG });

  /* ---------- Interface ---------- */

  if (!window.atlasProjeto) return;
  window.atlasProjeto.register({ id: 'atividade-4', tab: 'conservative', title: 'Atividade 4 · Potenciais, caminhos e singularidades', mount });

  const fmt = v => (v === null || v === undefined || !Number.isFinite(v) ? 'n/d' : Math.abs(v) < 1e-10 ? '0' : String(Number(v.toPrecision(6))).replace('.', ',').replace('-', '−'));
  const PATHS = [['direto', 'Direto A → B', '#007d74'], ['poli1', 'Poligonal A → (2, 0) → B', '#995a00'], ['poli2', 'Poligonal A → (0, 1) → B', '#7a5eae'], ['livre', 'Livre (x(t), y(t))', '#128130']];

  function mount(root) {
    const doc = root.ownerDocument;
    const mk = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    const labeled = (text, el) => { const l = mk('label', 'atv-field'); l.append(mk('span', '', text), el); return l; };
    const rowsTo = (dl, rows) => { while (dl.firstChild) dl.firstChild.remove(); for (const [k, v] of rows) { dl.appendChild(mk('dt', '', k)); dl.appendChild(mk('dd', '', v)); } };
    function plane(cv, stage, box) {
      const w = Math.max(200, stage.clientWidth || 300), h = Math.min(w, 400), d = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      cv.style.height = h + 'px';
      const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      const [x0, x1, y0, y1] = box, s = Math.min(w / (x1 - x0), h / (y1 - y0)), ox = (w - s * (x1 - x0)) / 2, oy = (h - s * (y1 - y0)) / 2;
      const X = x => ox + (x - x0) * s, Y = y => h - oy - (y - y0) * s;
      g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#dee1e4'; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(w, Y(0)); g.moveTo(X(0), 0); g.lineTo(X(0), h); g.stroke();
      return { g, w, h, X, Y, s, inv: (px, py) => [x0 + (px - ox) / s, y0 + (h - oy - py) / s] };
    }
    function arrows(V2, F, box, n = 16) {
      const [x0, x1, y0, y1] = box, g = V2.g; g.strokeStyle = 'rgba(112,151,184,.45)'; g.lineWidth = 1;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const p = [x0 + (i + 0.5) * (x1 - x0) / n, y0 + (j + 0.5) * (y1 - y0) / n], v = F(p), m = Math.hypot(...v);
        if (!(m > 1e-12) || !Number.isFinite(m)) continue;
        const L = 0.4 * (x1 - x0) / n;
        g.beginPath(); g.moveTo(V2.X(p[0]), V2.Y(p[1])); g.lineTo(V2.X(p[0] + v[0] / m * L), V2.Y(p[1] + v[1] / m * L)); g.stroke();
      }
    }
    const drawCurve = (V2, c, color, wd = 2) => { const g = V2.g, m = 200; g.strokeStyle = color; g.lineWidth = wd; g.beginPath(); for (let k = 0; k <= m; k++) { const p = c.at(c.a + (c.b - c.a) * k / m); (k ? g.lineTo : g.moveTo).call(g, V2.X(p[0]), V2.Y(p[1])); } g.stroke(); };

    const wrap = mk('div', 'atv');
    const head = mk('div', 'atv-head'), expr = mk('p', 'atv-expr'), msg1 = mk('p', 'atv-class');
    head.append(expr, msg1);
    const g1 = mk('div', 'atv-grid'), c1 = mk('div', 'atv-controls'), st1 = mk('div', 'atv-stage'), side1 = mk('div', 'atv-side');
    const box1 = mk('div', 'atv-controls');
    const show = {}, toggles = mk('div', 'atv-controls');
    for (const [k, l, col] of PATHS) { const cb = mk('input'); cb.type = 'checkbox'; cb.checked = true; show[k] = cb; const lab = mk('label', ''); lab.style.cssText = `color:${col};display:flex;align-items:center;gap:6px;font-size:.9em`; lab.append(cb, mk('span', '', ' ' + l)); toggles.appendChild(lab); }
    const fx = mk('input', 'atv-input'), fy = mk('input', 'atv-input'); fx.value = '2*t'; fy.value = 't^2';
    c1.append(box1, toggles, labeled('x(t), t ∈ [0, 1]', fx), labeled('y(t)', fy));
    const cv1 = mk('canvas', 'atv-canvas'); cv1.setAttribute('aria-label', 'Campo F_λ e caminhos de A a B');
    st1.append(cv1, mk('p', 'atv-legend', 'A = (0, 0), B = (2, 1) · cores dos caminhos como nos controles · curvas de nível de φ = x²y quando λ = 0'));
    const read1 = mk('dl', 'atv-read'); side1.append(read1);
    g1.append(c1, st1, side1);

    const msg2 = mk('p', 'atv-class');
    const g2 = mk('div', 'atv-grid'), c2 = mk('div', 'atv-controls'), st2 = mk('div', 'atv-stage'), side2 = mk('div', 'atv-side');
    const box2 = mk('div', 'atv-controls'), flip = mk('button', 'atv-btn', 'Inverter sentido'); flip.type = 'button';
    c2.append(box2, flip, mk('p', 'atv-legend', 'Clique no plano para mover o centro do laço.'));
    const cv2 = mk('canvas', 'atv-canvas'); cv2.setAttribute('aria-label', 'Vórtice G e laço móvel');
    st2.append(cv2, mk('p', 'atv-legend', 'ponto vermelho: singularidade na origem · teal: laço com setas no sentido de percurso'));
    const read2 = mk('dl', 'atv-read'); side2.append(read2);
    g2.append(c2, st2, side2);

    const theory = mk('details', 'atv-theory');
    theory.append(mk('summary', '', 'Investigação matemática'));
    [
      'rot F_λ = (2x + λ) − (2x − λ) = 2λ. Com λ = 0, F = ∇(x²y) e o trabalho de A a B é φ(B) − φ(A) = 4 em qualquer caminho.',
      'F_λ = ∇(x²y) + λ(−y, x): o trabalho é 4 + λ∫(x dy − y dx). Direto: 4. Por (2, 0): 4 + 2λ. Por (0, 1): 4 − 2λ. Livre (2t, t²): 4 + 2λ/3. A diferença entre as poligonais, 4λ, é ∬ 2λ dA no retângulo que elas cercam.',
      'G = (−y, x)/(x² + y²) tem rot = 0 em todo o plano perfurado, mas a circulação num laço é 2π vezes o número de voltas em torno da origem. Rot nulo só garante potencial em domínio simplesmente conexo.',
      'θ = atan2(y, x) é potencial de G em qualquer região que não dê a volta na origem (um plano cortado por uma semirreta). Não existe potencial global: θ salta 2π a cada volta.',
      'Um laço que passa pela origem não tem integral definida: G não existe ali. O laboratório mostra "singular" em vez de um número.'
    ].forEach(t => theory.append(mk('p', '', t)));
    const validBox = mk('div', 'atv-valid');
    wrap.append(head, g1, mk('h4', 'atv-plot-title', 'Vórtice G no plano perfurado'), msg2, g2, theory, validBox);
    root.appendChild(wrap);

    const st = { lambda: 0.8 }, lp = { cx: 0.4, cy: 0.2, r: 1, voltas: 1 };
    let sign = 1, raf = 0;
    const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    const gL = P.group(box1, [{ name: 'lambda', label: 'λ', min: -2, max: 2, value: st.lambda }], v => { Object.assign(st, v); schedule(); });
    const gG = P.group(box2, [
      { name: 'cx', label: 'centro x', min: -2, max: 2, value: lp.cx }, { name: 'cy', label: 'centro y', min: -2, max: 2, value: lp.cy },
      { name: 'r', label: 'raio', min: 0.1, max: 2, value: lp.r, gt: 0 }, { name: 'voltas', label: 'voltas', min: 1, max: 3, step: 1, value: lp.voltas, integer: true, ge: 1 }
    ], v => { Object.assign(lp, v); schedule(); });
    flip.addEventListener('click', () => { sign = -sign; schedule(); });
    [fx, fy].forEach(e => e.addEventListener('input', schedule));
    Object.values(show).forEach(cb => cb.addEventListener('change', schedule));
    let V2g = null;
    const pick = e => { if (!V2g) return; const r = cv2.getBoundingClientRect(), [x, y] = V2g.inv(e.clientX - r.left, e.clientY - r.top); gG.setAll({ cx: Math.max(-2, Math.min(2, x)), cy: Math.max(-2, Math.min(2, y)) }); Object.assign(lp, gG.values()); schedule(); };
    cv2.addEventListener('click', pick);
    const table = V.table(validBox, '4', {
      onApply: p => {
        if (p.lambda !== undefined) { gL.setAll({ lambda: p.lambda }); Object.assign(st, gL.values()); if (p.x) { fx.value = p.x; fy.value = p.y; } }
        else { gG.setAll({ cx: p.cx, cy: p.cy, r: p.r, voltas: Math.abs(p.voltas) }); Object.assign(lp, gG.values()); sign = Math.sign(p.voltas); }
        schedule();
      }
    });

    function drawF() {
      const lam = st.lambda, F = fieldF(lam), box = [-0.6, 2.6, -0.6, 1.6], V2 = plane(cv1, st1, box), g = V2.g;
      expr.textContent = `F_λ = (2xy ${lam < 0 ? '+' : '−'} ${fmt(Math.abs(lam))}y${/,/.test(fmt(Math.abs(lam))) ? ';' : ','} x² ${lam < 0 ? '−' : '+'} ${fmt(Math.abs(lam))}x)  ·  rot F_λ = 2λ = ${fmt(2 * lam)}`;
      if (Math.abs(lam) < 1e-12) {
        g.strokeStyle = 'rgba(127,92,0,.25)'; g.lineWidth = 1;
        for (const lvl of [-1, -0.25, 0.25, 1, 2, 4, 6]) { g.beginPath(); let first = true; for (let k = 0; k <= 200; k++) { const x = box[0] + (box[1] - box[0]) * k / 200; if (Math.abs(x) < 0.05) { first = true; continue; } const y = lvl / (x * x); if (y < box[2] || y > box[3]) { first = true; continue; } if (first) g.moveTo(V2.X(x), V2.Y(y)); else g.lineTo(V2.X(x), V2.Y(y)); first = false; } g.stroke(); }
      }
      arrows(V2, F, box);
      const rows = [['λ', fmt(lam)], ['rot F_λ = 2λ', fmt(2 * lam)]];
      let freeErr = null; const results = {};
      for (const [k, l, col] of PATHS) {
        if (!show[k].checked) continue;
        try { const c = pathOf(k, [fx.value, fy.value]); drawCurve(V2, c, col); const w = N.lineWork(F, c); results[k] = w; rows.push([`W ${l}`, w.status === 'ok' ? fmt(w.value) : w.status]); }
        catch (e) { if (k === 'livre') freeErr = e.message; else throw e; }
      }
      for (const [p, n] of [[A_PT, 'A'], [B_PT, 'B']]) { g.fillStyle = '#222426'; g.beginPath(); g.arc(V2.X(p[0]), V2.Y(p[1]), 4, 0, 2 * PI); g.fill(); g.font = '600 12px system-ui'; g.fillText(n, V2.X(p[0]) + 6, V2.Y(p[1]) - 6); }
      if (Math.abs(lam) < 1e-12) rows.push(['potencial φ = x²y', 'φ(B) − φ(A) = ' + fmt(phi(B_PT) - phi(A_PT))]);
      else rows.push(['potencial', 'não existe (rot = 2λ ≠ 0)']);
      if (results.poli1 && results.poli2) rows.push(['W(2,0) − W(0,1) = ∬ 2λ dA', fmt(results.poli1.value - results.poli2.value)]);
      rowsTo(read1, rows);
      const vals = Object.values(results).filter(r => r.status === 'ok').map(r => r.value), spread = vals.length ? Math.max(...vals) - Math.min(...vals) : 0;
      msg1.textContent = freeErr ? 'Caminho livre: ' + freeErr
        : Math.abs(lam) < 1e-12 ? `λ = 0: F é conservativo (φ = x²y); todos os caminhos dão ${fmt(vals[0] ?? 4)}.`
          : `λ ≠ 0: rot = ${fmt(2 * lam)} ≠ 0, o trabalho depende do caminho (diferença máxima ${fmt(spread)}). Não há potencial.`;
      msg1.className = 'atv-class' + (freeErr ? ' atv-bad' : '');
    }

    function drawG() {
      const box = [-2.5, 2.5, -2.5, 2.5], V2 = plane(cv2, st2, box), g = V2.g; V2g = V2;
      arrows(V2, fieldG, box, 18);
      const k = sign * lp.voltas, c = [lp.cx, lp.cy], L = loop(c, lp.r, k), res = circulationG(c, lp.r, k);
      drawCurve(V2, loop(c, lp.r, 1), '#007d74');
      for (let j = 0; j < 6; j++) {
        const t = 2 * PI * j / 6 + 0.4, p = L.at(t), d = L.d(t), m = Math.hypot(...d), ux = d[0] / m, uy = -d[1] / m, bx = V2.X(p[0]), by = V2.Y(p[1]);
        g.fillStyle = '#007d74'; g.beginPath(); g.moveTo(bx + 7 * ux, by + 7 * uy); g.lineTo(bx - 5 * ux + 4 * uy, by - 5 * uy - 4 * ux); g.lineTo(bx - 5 * ux - 4 * uy, by - 5 * uy + 4 * ux); g.fill();
      }
      g.fillStyle = '#ce4046'; g.beginPath(); g.arc(V2.X(0), V2.Y(0), 4.5, 0, 2 * PI); g.fill();
      const dO = Math.hypot(...c);
      rowsTo(read2, [
        ['centro, raio', `(${fmt(c[0])}; ${fmt(c[1])}), ${fmt(lp.r)}`], ['voltas (com sinal)', String(k)],
        ['distância da origem ao laço', fmt(Math.abs(dO - lp.r))],
        ['∮ G·dr', res.status === 'ok' ? fmt(res.value) : res.status], ['número de voltas em torno de 0', res.winding === null ? 'n/d' : String(res.winding)],
        ['2π × voltas', res.winding === null ? 'n/d' : fmt(2 * PI * res.winding)], ['rot G num ponto do laço', fmt(N.curl2(fieldG, L.at(0.3)))]
      ]);
      msg2.textContent = res.status !== 'ok' ? 'O laço passa pela origem, onde G não existe: a integral não está definida (singular).'
        : res.winding === 0 ? 'O laço não envolve a origem: cabe numa região simplesmente conexa sem 0, onde θ é potencial, então a circulação é 0.'
          : `O laço dá ${Math.abs(res.winding)} volta(s) ${res.winding > 0 ? 'anti-horária(s)' : 'horária(s)'} em torno da origem: circulação ${fmt(res.value)}, mesmo com rot G = 0. Não há potencial global no plano perfurado.`;
      msg2.className = 'atv-class' + (res.status !== 'ok' ? ' atv-bad' : '');
    }

    function draw() { drawF(); drawG(); }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => schedule()) : null;
    if (ro) { ro.observe(st1); ro.observe(st2); }
    draw();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      cv2.removeEventListener('click', pick);
      gL.destroy(); gG.destroy(); table.destroy();
      wrap.remove();
    };
  }
})();
