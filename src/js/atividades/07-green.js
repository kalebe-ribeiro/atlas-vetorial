/* Atividade 7 · Green: circulação e fluxo.  Frente C.
 *
 * F_{a,b} = (ax − by, bx + ay) no disco D(c, R).
 * G = (−y, x)/(x² + y²) + (0, 2x) no anel r < ρ < R (centro na origem).
 *
 * Conta à mão (valores esperados da tabela de validação):
 *   Forma tangencial: ∮∂D F·T ds = ∬D (∂Q/∂x − ∂P/∂y) dA.   Forma normal: ∮∂D F·ν ds = ∬D div F dA.
 *   T é a tangente anti-horária (região à esquerda); ν = T girado −90°, normal exterior planar.
 *   F_{a,b}: rot = 2b, div = 2a ⇒ circulação 2bπR², fluxo 2aπR², para qualquer centro.
 *   Radial (a = 1, b = 0): fluxo 2πR², circulação 0. Rotacional (a = 0, b = 1): o contrário.
 *   G: o vórtice tem rot = div = 0 fora da origem; (0, 2x) tem rot = 2, div = 0. Logo rot G = 2, div G = 0 no anel.
 *   Anel: a fronteira positiva é o círculo externo anti-horário + o interno horário.
 *     externo: 2π (vórtice) + ∮2x dy = 2π + 2πR²       interno (horário): −(2π + 2πr²)
 *     soma: 2π(R² − r²) = ∬anel 2 dA.  Os termos 2π do vórtice se cancelam entre as duas bordas.
 *     fluxo: 0 em cada borda (vórtice tangente; ∮−2x dx = 0).
 *   Disco contendo a origem com G: ∮ = 2π + 2πR², mas ∬ rot = 2πR² onde G é definido —
 *   Green não se aplica (G não é C¹ no disco); o lado interior é marcado como singular.
 *   Subdivisão em células: cada aresta interna é percorrida duas vezes em sentidos opostos,
 *   então Σ circulações das células = circulação da fronteira.
 *
 * Fronteira: atlasNum.lineWork / lineFlux2. Interior: atlasNum.integrate2 em (ρ, θ) com
 * rot e div por diferença central — os dois lados são calculados de forma independente.
 */
(() => {
  'use strict';
  const N = window.atlasNum, V = window.atlasValid, P = window.atlasParam;
  const PI = Math.PI;

  function fieldOf(name, prm = {}) {
    const { a = 0, b = 0 } = prm;
    if (name === 'Fab') return p => [a * p[0] - b * p[1], b * p[0] + a * p[1]];
    if (name === 'G') return p => { const q = p[0] * p[0] + p[1] * p[1]; return [-p[1] / q, p[0] / q + 2 * p[0]]; };
    throw new Error(`Campo desconhecido "${name}"`);
  }
  const singularOf = name => (name === 'G' ? [[0, 0]] : []);

  /** Arco de raio ρ em torno de c, de θ0 a θ1 (sentido dado pela ordem). */
  const arc = (c, rho, th0, th1) => ({
    a: 0, b: 1,
    at: t => { const th = th0 + (th1 - th0) * t; return [c[0] + rho * Math.cos(th), c[1] + rho * Math.sin(th)]; },
    d: t => { const th = th0 + (th1 - th0) * t, k = th1 - th0; return [-rho * Math.sin(th) * k, rho * Math.cos(th) * k]; }
  });
  /** Segmento radial no ângulo θ, de ρ0 a ρ1. */
  const ray = (c, th, rho0, rho1) => ({
    a: 0, b: 1,
    at: t => { const r = rho0 + (rho1 - rho0) * t; return [c[0] + r * Math.cos(th), c[1] + r * Math.sin(th)]; },
    d: () => [(rho1 - rho0) * Math.cos(th), (rho1 - rho0) * Math.sin(th)]
  });

  /** Região { c, r (0 = disco), R }. Lados de fronteira separados por borda. */
  function boundary(name, prm, reg) {
    const F = fieldOf(name, prm), opts = { singular: singularOf(name) };
    const outer = arc(reg.c, reg.R, 0, 2 * PI), inner = reg.r > 0 ? arc(reg.c, reg.r, 2 * PI, 0) : null;
    const res = { outerCirc: N.lineWork(F, outer, opts), outerFlux: N.lineFlux2(F, outer, opts) };
    if (inner) { res.innerCirc = N.lineWork(F, inner, opts); res.innerFlux = N.lineFlux2(F, inner, opts); }
    const sum = key => {
      const parts = [res['outer' + key], res['inner' + key]].filter(Boolean);
      const bad = parts.find(x => x.status !== 'ok');
      return bad || { status: 'ok', value: parts.reduce((s, x) => s + x.value, 0) };
    };
    res.circ = sum('Circ'); res.flux = sum('Flux');
    return res;
  }

  /** Lado interior: ∬ rot e ∬ div em coordenadas polares; singular se a região contém um ponto singular. */
  function interior(name, prm, reg, n = 40) {
    const F = fieldOf(name, prm);
    for (const s of singularOf(name)) {
      const d = Math.hypot(s[0] - reg.c[0], s[1] - reg.c[1]);
      if (d >= reg.r - 1e-12 && d <= reg.R + 1e-12) {
        const bad = { status: 'singular', value: null, where: s, message: `A região contém o ponto singular (${s.join(', ')}): o campo não é C¹ ali e Green não se aplica.` };
        return { curl: bad, div: bad };
      }
    }
    const at = (rho, th) => [reg.c[0] + rho * Math.cos(th), reg.c[1] + rho * Math.sin(th)];
    const box = [reg.r, reg.R, 0, 2 * PI];
    return {
      curl: N.integrate2((rho, th) => N.curl2(F, at(rho, th)) * rho, box, { n }),
      div: N.integrate2((rho, th) => N.div(F, at(rho, th)) * rho, box, { n })
    };
  }

  /** Células polares nρ × nθ: circulação de cada uma (anti-horária) e soma. */
  function cells(name, prm, reg, nr, nt) {
    const F = fieldOf(name, prm), out = [], opts = { n: 40 };
    let sum = 0;
    for (let i = 0; i < nr; i++) {
      const r0 = reg.r + (reg.R - reg.r) * i / nr, r1 = reg.r + (reg.R - reg.r) * (i + 1) / nr;
      for (let j = 0; j < nt; j++) {
        const t0 = 2 * PI * j / nt, t1 = 2 * PI * (j + 1) / nt;
        const edges = [ray(reg.c, t0, r0, r1), arc(reg.c, r1, t0, t1), ray(reg.c, t1, r1, r0)];
        if (r0 > 0) edges.push(arc(reg.c, r0, t1, t0));
        let c = 0;
        for (const e of edges) { const w = N.lineWork(F, e, opts); if (w.status !== 'ok') return { status: w.status, message: w.message }; c += w.value; }
        out.push({ r0, r1, t0, t1, circ: c }); sum += c;
      }
    }
    // arestas internas: radiais entre células vizinhas + arcos entre anéis
    const internal = nr * nt + (nr - 1) * nt;
    return { status: 'ok', cells: out, sum, internal };
  }

  /* ---------- Validação ---------- */

  const regOf = p => ({ c: [p.cx ?? 0, p.cy ?? 0], r: p.r ?? 0, R: p.R });
  const both = key => p => {
    const b = boundary(p.campo, p, regOf(p)), i = interior(p.campo, p, regOf(p));
    return { fronteira: key === 'circ' ? b.circ : b.flux, interior: key === 'circ' ? i.curl : i.div };
  };
  const TOL = { abs: 1e-8, rel: 1e-8 };
  V.define('7', {
    title: 'Green: circulação e fluxo',
    cases: [
      { id: 'circ', label: 'Disco, F_{a,b}: circulação = 2bπR² (fronteira e interior)', params: { campo: 'Fab', forma: 'circ', a: 0.5, b: -0.3, R: 1.2 },
        analytic: p => 2 * p.b * PI * p.R ** 2, run: both('circ'), tol: TOL },
      { id: 'fluxo', label: 'Disco, F_{a,b}: fluxo = 2aπR² (mesmos parâmetros)', params: { campo: 'Fab', forma: 'fluxo', a: 0.5, b: -0.3, R: 1.2 },
        analytic: p => 2 * p.a * PI * p.R ** 2, run: both('fluxo'), tol: TOL },
      { id: 'radial', label: 'Campo radial (x, y): circulação 0', params: { campo: 'Fab', forma: 'circ', a: 1, b: 0, R: 1 },
        analytic: 0, run: both('circ'), tol: TOL },
      { id: 'rotacional', label: 'Rotacional (−y, x) fora da origem: circulação 2πR²', params: { campo: 'Fab', forma: 'circ', a: 0, b: 1, cx: 0.5, cy: -0.4, R: 0.7 },
        analytic: p => 2 * PI * p.R ** 2, run: both('circ'), tol: TOL, inedito: true },
      { id: 'anel', label: 'Anel com G: circulação = 2π(R² − r²)', params: { campo: 'G', forma: 'circ', r: 0.5, R: 1.5 },
        analytic: p => 2 * PI * (p.R ** 2 - p.r ** 2), run: both('circ'), tol: TOL },
      { id: 'externo', label: 'Anel com G: borda externa (anti-horária) = 2π + 2πR²', params: { campo: 'G', r: 0.5, R: 1.5 },
        analytic: p => 2 * PI + 2 * PI * p.R ** 2, run: p => boundary('G', p, regOf(p)).outerCirc, tol: TOL },
      { id: 'interno', label: 'Anel com G: borda interna (horária) = −(2π + 2πr²)', params: { campo: 'G', r: 0.5, R: 1.5 },
        analytic: p => -(2 * PI + 2 * PI * p.r ** 2), run: p => boundary('G', p, regOf(p)).innerCirc, tol: TOL },
      { id: 'anelFluxo', label: 'Anel com G: fluxo = 0', params: { campo: 'G', forma: 'fluxo', r: 0.3, R: 2 },
        analytic: 0, run: both('fluxo'), tol: TOL, inedito: true },
      { id: 'discoG', label: 'Disco com a origem e G: interior singular (Green não vale)', params: { campo: 'G', R: 1 },
        expect: 'singular', run: p => interior('G', p, regOf(p)).curl },
      { id: 'celulas', label: 'Σ circulações de 3 × 8 células = fronteira', params: { campo: 'Fab', a: 0.3, b: 0.8, cx: 0.2, cy: 0.1, R: 1.1 },
        analytic: p => 2 * p.b * PI * p.R ** 2, run: p => { const c = cells('Fab', p, regOf(p), 3, 8); return c.status === 'ok' ? c.sum : c; }, tol: TOL, inedito: true }
    ]
  });

  window.atlasAtividade7 = Object.freeze({ fieldOf, arc, ray, boundary, interior, cells });

  /* ---------- Interface ---------- */

  if (!window.atlasProjeto) return;
  window.atlasProjeto.register({ id: 'atividade-7', tab: 'green', title: 'Atividade 7 · Green: circulação e fluxo', mount });

  const fmt = v => (v === null || v === undefined || !Number.isFinite(v) ? 'n/d' : Math.abs(v) < 1e-10 ? '0' : String(Number(v.toPrecision(6))).replace('.', ',').replace('-', '−'));
  const val = r => (!r ? 'n/d' : r.status === 'ok' ? fmt(r.value) : r.status);

  function mount(root) {
    const doc = root.ownerDocument;
    const mk = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    const labeled = (text, el) => { const l = mk('label', 'atv-field'); l.append(mk('span', '', text), el); return l; };
    const select = pairs => { const s = mk('select', 'atv-select'); for (const [k, l] of pairs) { const o = mk('option', '', l); o.value = k; s.appendChild(o); } return s; };
    const rowsTo = (dl, rows) => { while (dl.firstChild) dl.firstChild.remove(); for (const [k, v] of rows) { dl.appendChild(mk('dt', '', k)); dl.appendChild(mk('dd', '', v)); } };

    const wrap = mk('div', 'atv');
    const head = mk('div', 'atv-head'), expr = mk('p', 'atv-expr'), msg = mk('p', 'atv-class');
    head.append(expr, msg);
    const grid = mk('div', 'atv-grid'), ctl = mk('div', 'atv-controls'), stage = mk('div', 'atv-stage'), side = mk('div', 'atv-side');
    const kind = select([['Fab', 'F = (ax − by, bx + ay) no disco'], ['G', 'G = (−y, x)/(x² + y²) + (0, 2x) no anel']]);
    const boxF = mk('div', 'atv-controls'), boxD = mk('div', 'atv-controls'), boxA = mk('div', 'atv-controls'), boxC = mk('div', 'atv-controls');
    ctl.append(labeled('Campo e região', kind), boxF, boxD, boxA, boxC);
    const cv = mk('canvas', 'atv-canvas'); cv.setAttribute('aria-label', 'Região, fronteira orientada e células com circulação');
    stage.append(cv, mk('p', 'atv-legend', 'Setas pretas: sentido positivo da fronteira · células: vermelho = circulação > 0, azul = < 0 · arestas internas tracejadas se cancelam'));
    const read = mk('dl', 'atv-read'); side.append(read);
    grid.append(ctl, stage, side);
    const theory = mk('details', 'atv-theory');
    theory.append(mk('summary', '', 'Investigação matemática'));
    [
      'Forma tangencial: ∮ F·T ds = ∬ (∂Q/∂x − ∂P/∂y) dA. Forma normal: ∮ F·ν ds = ∬ div F dA. T percorre a fronteira com a região à esquerda; ν é a normal exterior, T girada −90°: projeções diferentes do mesmo campo na mesma curva.',
      'F_{a,b}: rot = 2b e div = 2a são constantes, então circulação = 2bπR² e fluxo = 2aπR² para qualquer centro. Campo radial só tem fluxo; campo rotacional só tem circulação.',
      'Anel: a fronteira positiva é o círculo externo anti-horário mais o interno horário. Para G, cada borda leva 2π do vórtice, com sinais opostos: eles se cancelam e sobra ∬ 2 dA = 2π(R² − r²).',
      'Se o disco contém a origem, G não é C¹ ali: a circulação continua finita (2π + 2πR²), mas não é igual a ∬ rot. A hipótese do teorema falha; por isso o lado interior aparece como singular.',
      'Dividindo a região em células, cada aresta interna é percorrida duas vezes em sentidos opostos e se cancela: a soma das circulações das células é a circulação da fronteira.'
    ].forEach(t => theory.append(mk('p', '', t)));
    const validBox = mk('div', 'atv-valid');
    wrap.append(head, grid, theory, validBox);
    root.appendChild(wrap);

    const prm = { a: 0.4, b: 0.7 }, disk = { cx: 0, cy: 0, R: 1.2 }, ann = { r: 0.5, R: 1.5 }, sub = { nr: 3, nt: 8 };
    let raf = 0;
    const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    const gF = P.group(boxF, [{ name: 'a', label: 'a', min: -1.5, max: 1.5, value: prm.a }, { name: 'b', label: 'b', min: -1.5, max: 1.5, value: prm.b }], v => { Object.assign(prm, v); schedule(); });
    const gD = P.group(boxD, [{ name: 'cx', label: 'centro x', min: -1.5, max: 1.5, value: disk.cx }, { name: 'cy', label: 'centro y', min: -1.5, max: 1.5, value: disk.cy }, { name: 'R', label: 'R', min: 0.1, max: 2, value: disk.R, gt: 0 }], v => { Object.assign(disk, v); schedule(); });
    const gA = P.group(boxA, [{ name: 'r', label: 'r (interno)', min: 0, max: 1.9, value: ann.r, ge: 0 }, { name: 'R', label: 'R (externo)', min: 0.2, max: 2, value: ann.R, gt: 0 }], v => { Object.assign(ann, v); schedule(); });
    const gC = P.group(boxC, [{ name: 'nr', label: 'células radiais', min: 1, max: 6, step: 1, value: sub.nr, integer: true, ge: 1 }, { name: 'nt', label: 'células angulares', min: 1, max: 16, step: 1, value: sub.nt, integer: true, ge: 1 }], v => { Object.assign(sub, v); schedule(); });
    kind.addEventListener('change', schedule);
    const table = V.table(validBox, '7', {
      onApply: p => {
        kind.value = p.campo;
        if (p.campo === 'Fab') { gF.setAll({ a: p.a, b: p.b }); gD.setAll({ cx: p.cx ?? 0, cy: p.cy ?? 0, R: p.R }); Object.assign(prm, gF.values()); Object.assign(disk, gD.values()); }
        else { gA.setAll({ r: p.r ?? 0, R: p.R }); Object.assign(ann, gA.values()); }
        schedule();
      }
    });

    function draw() {
      const name = kind.value, isF = name === 'Fab';
      boxF.style.display = boxD.style.display = isF ? '' : 'none'; boxA.style.display = isF ? 'none' : '';
      const reg = isF ? { c: [disk.cx, disk.cy], r: 0, R: disk.R } : { c: [0, 0], r: Math.max(0, Math.min(ann.r, ann.R - 0.01)), R: ann.R };
      expr.textContent = isF ? `F = (${fmt(prm.a)}x − ${fmt(prm.b)}y; ${fmt(prm.b)}x + ${fmt(prm.a)}y) no disco de raio ${fmt(reg.R)}`.replace(/− −/g, '+ ').replace(/\+ −/g, '− ')
        : `G = (−y, x)/(x² + y²) + (0, 2x) no ${reg.r > 0 ? `anel ${fmt(reg.r)} < ρ < ${fmt(reg.R)}` : `disco de raio ${fmt(reg.R)} (contém a origem)`}`;
      const F = fieldOf(name, prm), bd = boundary(name, prm, reg), it = interior(name, prm, reg, 16), cl = cells(name, prm, reg, sub.nr, sub.nt);

      const w = Math.max(220, stage.clientWidth || 300), h = Math.min(w, 440), d = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      cv.style.height = h + 'px';
      const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      const half = 2.4, s = Math.min(w, h) / (2 * half), X = x => w / 2 + x * s, Y = y => h / 2 - y * s;
      g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#dee1e4'; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(w, Y(0)); g.moveTo(X(0), 0); g.lineTo(X(0), h); g.stroke();
      // células
      if (cl.status === 'ok') {
        const big = Math.max(1e-12, ...cl.cells.map(c => Math.abs(c.circ)));
        for (const c of cl.cells) {
          const k = c.circ / big;
          g.fillStyle = k >= 0 ? `rgba(255,110,110,${0.08 + 0.4 * k})` : `rgba(110,160,255,${0.08 - 0.4 * k})`;
          g.beginPath(); g.arc(X(reg.c[0]), Y(reg.c[1]), c.r1 * s, -c.t0, -c.t1, true);
          if (c.r0 > 0) g.arc(X(reg.c[0]), Y(reg.c[1]), c.r0 * s, -c.t1, -c.t0, false); else g.lineTo(X(reg.c[0]), Y(reg.c[1]));
          g.closePath(); g.fill();
          g.setLineDash([3, 3]); g.strokeStyle = 'rgba(59,61,63,.35)'; g.lineWidth = 1; g.stroke(); g.setLineDash([]);
        }
      }
      // campo
      g.strokeStyle = 'rgba(112,151,184,.5)'; g.lineWidth = 1;
      const n = 17;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const p = [-half + (i + 0.5) * 2 * half / n, -half + (j + 0.5) * 2 * half / n], v = F(p), m = Math.hypot(...v);
        if (!(m > 1e-12) || !Number.isFinite(m)) continue;
        const L = 0.4 * 2 * half / n;
        g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); g.lineTo(X(p[0] + v[0] / m * L), Y(p[1] + v[1] / m * L)); g.stroke();
      }
      // fronteira orientada
      const orient = (rho, ccw) => {
        g.strokeStyle = '#222426'; g.lineWidth = 2; g.beginPath(); g.arc(X(reg.c[0]), Y(reg.c[1]), rho * s, 0, 2 * PI); g.stroke();
        for (let k = 0; k < 6; k++) {
          const th = 2 * PI * k / 6 + 0.3, p = [reg.c[0] + rho * Math.cos(th), reg.c[1] + rho * Math.sin(th)], tg = ccw ? [-Math.sin(th), Math.cos(th)] : [Math.sin(th), -Math.cos(th)];
          const bx = X(p[0]), by = Y(p[1]), ux = tg[0], uy = -tg[1];
          g.fillStyle = '#222426'; g.beginPath(); g.moveTo(bx + 7 * ux, by + 7 * uy); g.lineTo(bx - 5 * ux + 4 * uy, by - 5 * uy - 4 * ux); g.lineTo(bx - 5 * ux - 4 * uy, by - 5 * uy + 4 * ux); g.fill();
        }
      };
      orient(reg.R, true);
      if (reg.r > 0) orient(reg.r, false);
      if (!isF) { g.fillStyle = '#ce4046'; g.beginPath(); g.arc(X(0), Y(0), 4, 0, 2 * PI); g.fill(); }

      const rows = [
        ['∮ F·T ds (fronteira)', val(bd.circ)], ['∬ rot F dA (interior)', val(it.curl)],
        ['∮ F·ν ds (fronteira)', val(bd.flux)], ['∬ div F dA (interior)', val(it.div)]
      ];
      if (reg.r > 0) rows.push(['externo ∮ F·T (anti-horário)', val(bd.outerCirc)], ['interno ∮ F·T (horário)', val(bd.innerCirc)], ['externo ∮ F·ν', val(bd.outerFlux)], ['interno ∮ F·ν', val(bd.innerFlux)]);
      if (cl.status === 'ok') rows.push([`Σ ${cl.cells.length} células`, fmt(cl.sum)], ['arestas internas canceladas', String(cl.internal)]);
      if (isF) rows.push(['2bπR² / 2aπR²', `${fmt(2 * prm.b * PI * reg.R ** 2)} / ${fmt(2 * prm.a * PI * reg.R ** 2)}`]);
      else if (reg.r > 0) rows.push(['2π(R² − r²)', fmt(2 * PI * (reg.R ** 2 - reg.r ** 2))]);
      rowsTo(read, rows);
      const sing = bd.circ.status !== 'ok' ? 'A fronteira passa pela singularidade: a integral não existe.'
        : it.curl.status !== 'ok' ? `A região contém a origem: ∮ F·T = ${fmt(bd.circ.value)}, mas G não é C¹ no disco e Green não se aplica.`
          : null;
      msg.textContent = sing || (reg.r > 0 ? 'Anel: borda externa anti-horária e interna horária. As contribuições 2π do vórtice se cancelam.'
        : 'As duas formas usam o mesmo campo e a mesma região; fronteira e interior são calculados separadamente.');
      msg.className = 'atv-class' + (sing ? ' atv-bad' : '');
    }

    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => schedule()) : null;
    if (ro) ro.observe(stage);
    draw();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      gF.destroy(); gD.destroy(); gA.destroy(); gC.destroy(); table.destroy();
      wrap.remove();
    };
  }
})();
