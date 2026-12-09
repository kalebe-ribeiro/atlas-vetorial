/* Atividade 2 · Campos espaciais e eixo de rotação.  Frente C.
 *
 * F(x, y, z) = (ax − by, bx + ay, cz)      G(r) = ω × r,  ω = (α, β, γ)
 *
 * Conta à mão (valores esperados da tabela de validação):
 *   div F = a + a + c = 2a + c          rot F = (0, 0, ∂Q/∂x − ∂P/∂y) = (0, 0, 2b)
 *   A componente z do rotacional espacial é o rotacional escalar planar 2b.
 *   O fluxo de F gira/escala o plano xy como na atividade 1 e faz z(t) = z₀e^(ct);
 *   o jacobiano tem determinante e^((2a+c)t), logo uma bola de raio r vira um
 *   elipsoide de volume V(t) = (4/3)πr³ e^((2a+c)t). A área planar escala por
 *   e^(2at): (x, y, −2z) expande áreas no plano mas conserva volume (div = 0).
 *   div G = 0 e rot G = 2ω: rotação rígida em torno do eixo ω/|ω| com velocidade
 *   angular |ω|; volume conservado. ω = 0: não há eixo (não se normaliza ω).
 *   (−y, x, 1): div 0, rot (0, 0, 2); trajetórias helicoidais.
 *
 * O numérico não usa nada disso: a esfera é uma malha de triângulos cujos
 * vértices são transportados por RK4; o volume sai de (1/6)Σ p₀·(p₁ × p₂).
 * div e rot saem de atlasNum.div e curl3.
 */
(() => {
  'use strict';
  const P = window.atlasParam, N = window.atlasNum, V = window.atlasValid, C = window.atlasCore;
  const PI = Math.PI;
  const FIELD_F = P.field(['a*x - b*y', 'b*x + a*y', 'c*z'], { params: ['a', 'b', 'c'] });
  const FIELD_G = P.field(['beta*z - gamma*y', 'gamma*x - alpha*z', 'alpha*y - beta*x'], { params: ['alpha', 'beta', 'gamma'] });
  const H = 0.02, T_MAX = 2;

  /* ---------- Malha da esfera e volume ---------- */

  /** Esfera em latitude/longitude: vértices e triângulos orientados para fora. */
  function sphereMesh(c, r, nLon = 48, nLat = 24) {
    const v = [[c[0], c[1], c[2] + r]];
    for (let i = 1; i < nLat; i++) {
      const ph = PI * i / nLat;
      for (let j = 0; j < nLon; j++) {
        const th = 2 * PI * j / nLon;
        v.push([c[0] + r * Math.sin(ph) * Math.cos(th), c[1] + r * Math.sin(ph) * Math.sin(th), c[2] + r * Math.cos(ph)]);
      }
    }
    v.push([c[0], c[1], c[2] - r]);
    const S = v.length - 1, ring = i => 1 + (i - 1) * nLon, tri = [];
    for (let j = 0; j < nLon; j++) tri.push([0, ring(1) + j, ring(1) + (j + 1) % nLon]);
    for (let i = 1; i < nLat - 1; i++) {
      for (let j = 0; j < nLon; j++) {
        const a = ring(i) + j, b = ring(i) + (j + 1) % nLon, d = ring(i + 1) + j, e = ring(i + 1) + (j + 1) % nLon;
        tri.push([a, d, e], [a, e, b]);
      }
    }
    for (let j = 0; j < nLon; j++) tri.push([S, ring(nLat - 1) + (j + 1) % nLon, ring(nLat - 1) + j]);
    return { v, tri, nLon, nLat };
  }

  /** Volume com sinal de uma malha fechada: (1/6) Σ p₀ · (p₁ × p₂). */
  function meshVolume(v, tri) {
    let s = 0;
    for (const [i, j, k] of tri) {
      const a = v[i], b = v[j], c = v[k];
      s += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
    }
    return s / 6;
  }

  /** Campo da configuração: { kind: 'F' | 'G' | 'livre', a, b, c, alpha, beta, gamma, src }. */
  function fieldOf(cfg) {
    if (cfg.kind === 'F') { const q = { a: cfg.a, b: cfg.b, c: cfg.c }; return p => FIELD_F(p, q); }
    if (cfg.kind === 'G') { const q = { alpha: cfg.alpha, beta: cfg.beta, gamma: cfg.gamma }; return p => FIELD_G(p, q); }
    const F = P.field(cfg.src); return p => F(p);
  }

  function transport(F, pts, t) {
    const steps = Math.ceil(t / H - 1e-9), h = steps ? t / steps : 0;
    let cur = pts;
    for (let k = 0; k < steps; k++) cur = cur.map(p => C.rk4(F, p, h));
    return cur;
  }

  /** Volume numérico da esfera transportada até t. */
  function volumeNumeric(cfg, mesh = null) {
    const m = mesh || sphereMesh([cfg.cx ?? 0.5, cfg.cy ?? 0, cfg.cz ?? 0.3], cfg.r, 96, 48);
    return meshVolume(transport(fieldOf(cfg), m.v, cfg.t), m.tri);
  }
  const volumeAnalytic = cfg => (4 / 3) * PI * cfg.r ** 3 * Math.exp(cfg.kind === 'F' ? (2 * cfg.a + cfg.c) * cfg.t : 0);

  /** Eixo e velocidade angular a partir do rotacional; null quando rot ≈ 0. */
  function axisOf(rot) {
    const m = Math.hypot(...rot);
    if (!(m > 1e-9)) return null;
    return { dir: rot.map(x => x / m), omega: m / 2 };
  }

  /* ---------- Validação ---------- */

  const TOL = { abs: 1e-9, rel: 2e-3 };
  const NOTE = 'Malha de 96 × 48 faixas inscrita na esfera: o volume inicial já fica ≈ 7·10⁻⁴ abaixo de (4/3)πr³; tolerância relativa 2·10⁻³.';
  const vcase = (id, label, cfg, extra = {}) => ({
    id, label, params: { r: 1, t: 1, ...cfg }, analytic: volumeAnalytic, run: volumeNumeric, tol: TOL, ...extra
  });
  const F = (a, b, c) => ({ kind: 'F', a, b, c });
  const G = (alpha, beta, gamma) => ({ kind: 'G', alpha, beta, gamma });
  V.define('2', {
    title: 'Campos espaciais e eixo de rotação',
    cases: [
      vcase('xyz', 'Volume: (x, y, z), div 3', F(1, 0, 1)),
      vcase('neg', 'Volume: (−x, −y, −z), div −3', F(-1, 0, -1)),
      vcase('xy-2z', 'Volume: (x, y, −2z), div 0 (área planar cresce)', F(1, 0, -2)),
      vcase('Gx', 'Volume: rotação em torno de x', G(1, 0, 0)),
      vcase('G111', 'Volume: rotação em torno de (1, 1, 1)', G(1, 1, 1)),
      vcase('G0', 'Volume: ω = 0 (campo nulo, sem eixo)', G(0, 0, 0)),
      { id: 'rotG', label: '|rot G| = 2|ω| em ω = (0, 1, 0)', params: { alpha: 0, beta: 1, gamma: 0 },
        analytic: p => 2 * Math.hypot(p.alpha, p.beta, p.gamma),
        run: p => Math.hypot(...N.curl3(fieldOf({ kind: 'G', ...p }), [0.3, -0.7, 1.1])), tol: { abs: 1e-7 } },
      { id: 'divF', label: 'div F = 2a + c', params: { a: 0.3, b: -0.8, c: -0.45 },
        analytic: p => 2 * p.a + p.c, run: p => N.div(fieldOf({ kind: 'F', ...p }), [0.4, 0.2, -0.6]), tol: { abs: 1e-7 }, inedito: true },
      vcase('ined', 'Volume: a, b, c não inteiros', { ...F(0.3, -0.8, -0.45), r: 0.7, t: 1.7 }, { inedito: true, note: NOTE }),
      vcase('Gined', 'Volume: ω = (0,4; −1,1; 0,7)', { ...G(0.4, -1.1, 0.7), r: 0.9, t: 2 }, { inedito: true })
    ]
  });

  const fmt = v => (!Number.isFinite(v) ? 'n/d' : Math.abs(v) < 1e-10 ? '0' : String(Number(v.toPrecision(5))).replace('.', ',').replace('-', '−'));
  const fv = v => `(${v.map(fmt).join('; ')})`;

  /** Soma de termos coef·var sem "+ −", "1x" nem "0y". */
  function linear(terms) {
    let out = '';
    for (const [k, name] of terms) {
      if (Math.abs(k) < 1e-12) continue;
      const m = Math.abs(k), body = (Math.abs(m - 1) < 1e-12 ? '' : fmt(m)) + name;
      out += out ? (k < 0 ? ' − ' : ' + ') + body : (k < 0 ? '−' : '') + body;
    }
    return out || '0';
  }
  /** Separa componentes com '; ' quando algum tem vírgula decimal, para não ler 0,2x − y, x como três números. */
  const tupla = parts => `(${parts.join(parts.some(p => /\d,\d/.test(p)) ? '; ' : ', ')})`;
  const expressionF = (a, b, c) => `F(x, y, z) = ${tupla([linear([[a, 'x'], [-b, 'y']]), linear([[b, 'x'], [a, 'y']]), linear([[c, 'z']])])}`;

  window.atlasAtividade2 = Object.freeze({ expressionF, sphereMesh, meshVolume, fieldOf, transport, volumeNumeric, volumeAnalytic, axisOf });

  /* ---------- Interface ---------- */

  if (!window.atlasProjeto) return;
  window.atlasProjeto.register({ id: 'atividade-2', tab: 'curl', title: 'Atividade 2 · Campos espaciais e eixo de rotação', mount });

  function mount(root) {
    const doc = root.ownerDocument;
    const mk = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    const labeled = (text, el) => { const l = mk('label', 'atv-field'); l.append(mk('span', '', text), el); return l; };

    const wrap = mk('div', 'atv');
    const head = mk('div', 'atv-head');
    const expr = mk('p', 'atv-expr'), msg = mk('p', 'atv-class');
    head.append(expr, msg);
    const left = mk('div', 'atv-controls');
    const kindSel = mk('select', 'atv-select');
    for (const [k, l] of [['F', 'F = (ax − by, bx + ay, cz)'], ['G', 'G = ω × r'], ['livre', 'Campo livre (P, Q, R)']]) { const o = mk('option', '', l); o.value = k; kindSel.appendChild(o); }
    left.appendChild(labeled('Campo', kindSel));
    const boxF = mk('div', 'atv-controls'), boxG = mk('div', 'atv-controls'), boxL = mk('div', 'atv-controls'), boxR = mk('div', 'atv-controls');
    const inputs = ['-y', 'x', '1'].map((v, i) => { const e = mk('input', 'atv-input'); e.value = v; e.setAttribute('aria-label', 'PQR'[i]); boxL.appendChild(labeled('PQR'[i] + '(x, y, z)', e)); return e; });
    left.append(boxF, boxG, boxL, boxR);

    const stage = mk('div', 'atv-stage');
    const canvas = mk('canvas', 'atv-canvas');
    canvas.setAttribute('aria-label', 'Cena 3D: campo, partículas, eixo e esfera material');
    canvas.style.touchAction = 'none';
    stage.append(canvas, mk('p', 'atv-legend', 'Arraste para girar · tracejado: esfera inicial · teal: região em t · laranja: rot F (eixo) · pontos: partículas'));
    const right = mk('div', 'atv-side');
    const read = mk('dl', 'atv-read');
    right.append(read);
    const grid = mk('div', 'atv-grid');
    grid.append(left, stage, right);
    const clockBox = mk('div', 'atv-clock');
    const theory = mk('details', 'atv-theory');
    theory.append(mk('summary', '', 'Investigação matemática'));
    [
      'F = (ax − by, bx + ay, cz): div F = 2a + c e rot F = (0, 0, 2b). A componente z do rotacional espacial é o rotacional escalar planar 2b da atividade 1.',
      'O fluxo gira e escala o plano xy (fator e^(at), giro bt) e faz z(t) = z₀e^(ct). Áreas no plano xy escalam por e^(2at); volumes por e^((2a+c)t). Em (x, y, −2z) a área planar cresce, mas o volume se conserva porque div = 0.',
      'G = ω × r: div G = 0 e rot G = 2ω. O fluxo é uma rotação rígida em torno do eixo ω/|ω| com velocidade angular |ω|; volumes se conservam. Com ω = 0 não existe eixo: o painel diz isso em vez de normalizar o vetor nulo.',
      '(−y, x, 1) é helicoidal: gira em torno de z com velocidade angular 1 e sobe com velocidade 1; div = 0, rot = (0, 0, 2).'
    ].forEach(t => theory.append(mk('p', '', t)));
    const validBox = mk('div', 'atv-valid');
    wrap.append(head, clockBox, grid, theory, validBox);
    root.appendChild(wrap);

    let prm = { a: 0.2, b: 1, c: -0.3, alpha: 0.4, beta: 0.6, gamma: 1, r: 0.8 };
    let t = 0, yaw = -0.7, pitch = 0.45, raf = 0, dirty = true;
    let mesh = null, states = null, particles = [], lastT = 0, Ffn = null, err = null, view = 2.4;
    const gF = P.group(boxF, [
      { name: 'a', label: 'a', min: -1, max: 1, value: prm.a }, { name: 'b', label: 'b', min: -2, max: 2, value: prm.b }, { name: 'c', label: 'c', min: -1.5, max: 1.5, value: prm.c }
    ], v => { Object.assign(prm, v); schedule(); });
    const gG = P.group(boxG, [
      { name: 'alpha', label: 'α', min: -2, max: 2, value: prm.alpha }, { name: 'beta', label: 'β', min: -2, max: 2, value: prm.beta }, { name: 'gamma', label: 'γ', min: -2, max: 2, value: prm.gamma }
    ], v => { Object.assign(prm, v); schedule(); });
    const gR = P.group(boxR, [{ name: 'r', label: 'raio da esfera', min: 0.2, max: 1.5, value: prm.r, gt: 0 }], v => { Object.assign(prm, v); schedule(); });
    let table = null;
    const clock = P.clock(clockBox, { tMax: T_MAX, speed: 0.5, onTick: tt => { t = tt; draw(); } });
    table = V.table(validBox, '2', {
      onApply: p => {
        kindSel.value = p.kind || (p.alpha !== undefined ? 'G' : 'F');
        if (kindSel.value === 'F') gF.setAll({ a: p.a ?? 0, b: p.b ?? 0, c: p.c ?? 0 }); else gG.setAll({ alpha: p.alpha, beta: p.beta, gamma: p.gamma });
        if (p.r) gR.setAll({ r: p.r });
        schedule(); if (p.t !== undefined) clock.set(p.t);
      }
    });

    const cfg = () => ({ kind: kindSel.value, ...prm, src: inputs.map(e => e.value) });

    function recompute() {
      const c = cfg();
      for (const [box, on] of [[boxF, c.kind === 'F'], [boxG, c.kind === 'G'], [boxL, c.kind === 'livre']]) box.style.display = on ? '' : 'none';
      try {
        Ffn = fieldOf(c); err = null;
        mesh = sphereMesh([0.5, 0, 0.3], prm.r, 32, 16);
        states = [mesh.v];
        const steps = Math.round(T_MAX / H);
        let cur = mesh.v;
        for (let k = 0; k < steps; k++) { cur = cur.map(p => C.rk4(Ffn, p, H)); states.push(cur); }
        let m = 2;
        for (const p of states[states.length - 1]) m = Math.max(m, ...p.map(Math.abs));
        view = Math.min(m * 1.15, 12);
        particles = Array.from({ length: 160 }, spawn); lastT = t;
      } catch (e) { err = e.message; }
      dirty = false;
    }
    function schedule() { dirty = true; if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); }
    function spawn() { return { p: [0, 0, 0].map(() => (Math.random() * 2 - 1) * view * 0.8), age: Math.random() * 2 }; }

    const stateAt = tt => {
      const k = Math.min(states.length - 1, Math.floor(tt / H + 1e-9)), rest = tt - k * H;
      return rest <= 1e-12 ? states[k] : states[k].map(p => C.rk4(Ffn, p, rest));
    };

    function sizeCanvas(cv, h) {
      const w = Math.max(200, cv.parentNode.clientWidth || 300), d = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      cv.style.height = h + 'px';
      const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      return { g, w, h };
    }

    function draw() {
      if (dirty) recompute();
      const c = cfg();
      expr.textContent = c.kind === 'F' ? expressionF(prm.a, prm.b, prm.c)
        : c.kind === 'G' ? `G = ω × r, ω = ${fv([prm.alpha, prm.beta, prm.gamma])}` : `F = (${c.src.join(', ')})`;
      if (err) { msg.textContent = 'Erro na expressão: ' + err; msg.className = 'atv-class atv-err'; return; }
      msg.className = 'atv-class';
      // partículas
      const dt = t - lastT; lastT = t;
      if (dt < 0 || dt > 0.5) particles = Array.from({ length: 160 }, spawn);
      else if (dt > 0) for (const q of particles) { q.p = C.rk4(Ffn, q.p, dt); q.age += dt; if (q.p.some(x => Math.abs(x) > view) || q.age > 3 || !q.p.every(Number.isFinite)) Object.assign(q, spawn(), { age: 0 }); }

      const probe = [0.5, 0, 0.3];
      const dv = N.div(Ffn, probe), rot = N.curl3(Ffn, probe), ax = axisOf(rot);
      const cur = stateAt(t);
      const V0n = meshVolume(states[0], mesh.tri), Vn = meshVolume(cur, mesh.tri);
      const rows = [['t', fmt(t)], ['div (numérico)', fmt(dv)], ['rot (numérico)', fv(rot)]];
      if (c.kind === 'F') rows.push(['div = 2a + c', fmt(2 * prm.a + prm.c)], ['rot = (0, 0, 2b)', fv([0, 0, 2 * prm.b])]);
      if (c.kind === 'G') rows.push(['rot = 2ω', fv([2 * prm.alpha, 2 * prm.beta, 2 * prm.gamma])]);
      rows.push(['eixo', ax ? fv(ax.dir) : 'não definido (rot = 0)'], ['velocidade angular |rot|/2', ax ? fmt(ax.omega) : '0']);
      if (c.kind !== 'livre') {
        const Va = volumeAnalytic({ ...c, t });
        rows.push(['V(t) analítico', fmt(Va)], ['V(t)/V₀ analítico', fmt(Va / volumeAnalytic({ ...c, t: 0 }))]);
      }
      rows.push(['V(t)/V₀ malha transportada', fmt(Vn / V0n)]);
      if (c.kind === 'F') rows.push(['área planar A(t)/A₀ = e^(2at)', fmt(Math.exp(2 * prm.a * t))]);
      while (read.firstChild) read.firstChild.remove();
      for (const [k, v] of rows) { read.appendChild(mk('dt', '', k)); read.appendChild(mk('dd', '', v)); }
      msg.textContent = !ax ? 'Rotacional nulo: não há eixo de rotação.' + (Math.abs(dv) < 1e-7 ? ' Divergente nulo: volume conservado.' : '')
        : `Eixo ${fv(ax.dir)}, velocidade angular ${fmt(ax.omega)}. ` + (Math.abs(dv) < 1e-7 ? 'Divergente nulo: volume conservado.' : dv > 0 ? 'Divergente positivo: volume cresce.' : 'Divergente negativo: volume diminui.');

      /* cena */
      const { g, w, h } = sizeCanvas(canvas, Math.min(Math.max(200, stage.clientWidth || 300), 460));
      const B = window.atlasCamera.basis(yaw, pitch), s = Math.min(w, h) / (2.4 * view);
      const pr = p => [w / 2 + s * (p[0] * B.right[0] + p[1] * B.right[1] + p[2] * B.right[2]), h / 2 - s * (p[0] * B.up[0] + p[1] * B.up[1] + p[2] * B.up[2])];
      const line = (a, b, color, wd = 1, dash) => { g.strokeStyle = color; g.lineWidth = wd; g.setLineDash(dash || []); g.beginPath(); g.moveTo(...pr(a)); g.lineTo(...pr(b)); g.stroke(); g.setLineDash([]); };
      const arrowhead = (a, b, color) => { const A = pr(a), Bp = pr(b), dx = Bp[0] - A[0], dy = Bp[1] - A[1], m = Math.hypot(dx, dy); if (m < 1) return; const ux = dx / m, uy = dy / m; g.fillStyle = color; g.beginPath(); g.moveTo(...Bp); g.lineTo(Bp[0] - 8 * ux + 4 * uy, Bp[1] - 8 * uy - 4 * ux); g.lineTo(Bp[0] - 8 * ux - 4 * uy, Bp[1] - 8 * uy + 4 * ux); g.fill(); };
      g.fillStyle = '#fdfdfc'; g.fillRect(0, 0, w, h);
      const L = view * 0.9;
      [[[L, 0, 0], 'x'], [[0, L, 0], 'y'], [[0, 0, L], 'z']].forEach(([e, n]) => { line([0, 0, 0], e, '#d2d5d8'); g.fillStyle = '#4c6e7e'; g.font = '12px system-ui'; g.fillText(n, ...pr(e)); });
      // campo
      const n = 5, cell = 2 * view * 0.8 / (n - 1);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
        const p = [-view * 0.8 + i * cell, -view * 0.8 + j * cell, -view * 0.8 + k * cell], v = Ffn(p), m = Math.hypot(...v);
        if (!(m > 1e-12) || !Number.isFinite(m)) continue;
        const q = p.map((x, l) => x + v[l] / m * cell * 0.35);
        line(p, q, 'rgba(112,151,184,.5)');
      }
      // eixo de rotação
      if (ax) { const e = ax.dir.map(x => x * view * 0.95); line(e.map(x => -x), e, 'rgba(153,90,0,.35)', 1, [6, 5]); line([0, 0, 0], rot.map(x => x / Math.hypot(...rot) * Math.min(view * 0.7, 0.5 + Math.hypot(...rot) * 0.4)), '#995a00', 3); arrowhead([0, 0, 0], rot.map(x => x / Math.hypot(...rot) * Math.min(view * 0.7, 0.5 + Math.hypot(...rot) * 0.4)), '#995a00'); }
      // esfera inicial e atual (paralelos e meridianos)
      const wire = (vs, color, wd, dash) => {
        const { nLon, nLat } = mesh, ring = i => 1 + (i - 1) * nLon;
        for (let i = 1; i < nLat; i += 2) for (let j = 0; j < nLon; j++) line(vs[ring(i) + j], vs[ring(i) + (j + 1) % nLon], color, wd, dash);
        for (let j = 0; j < nLon; j += 4) { let prev = vs[0]; for (let i = 1; i < nLat; i++) { line(prev, vs[ring(i) + j], color, wd, dash); prev = vs[ring(i) + j]; } line(prev, vs[vs.length - 1], color, wd, dash); }
      };
      wire(states[0], 'rgba(93,96,98,.45)', 1, [3, 4]);
      wire(cur, '#007d74', 1.4);
      g.fillStyle = '#4c436a';
      for (const q of particles) { const [x, y] = pr(q.p); g.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); }
      g.fillStyle = '#4c6e7e'; g.font = '11px system-ui'; g.fillText(`janela ±${fmt(view)}`, 8, h - 8);
    }

    let drag = null;
    const down = e => { drag = { x: e.clientX, y: e.clientY, yaw, pitch }; canvas.setPointerCapture(e.pointerId); };
    const move = e => { if (!drag) return; yaw = drag.yaw + (e.clientX - drag.x) * 0.01; pitch = Math.max(-1.5, Math.min(1.5, drag.pitch - (e.clientY - drag.y) * 0.01)); draw(); };
    const up = () => { drag = null; };
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    kindSel.addEventListener('change', schedule);
    inputs.forEach(e => e.addEventListener('input', schedule));
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => draw()) : null;
    if (ro) ro.observe(stage);
    draw();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move);
      clock.destroy(); gF.destroy(); gG.destroy(); gR.destroy(); table.destroy();
      wrap.remove();
    };
  }
})();
