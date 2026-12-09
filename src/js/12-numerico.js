/* 12-numerico.js — derivadas, integrais e singularidades.
 *
 * As assinaturas foram combinadas na etapa 1. Cada bloco indica a frente
 * de trabalho (A–D) a que pertence; mudar uma assinatura exige revisar
 * quem a usa.
 *
 * Por que existe: o legado espalha integradores pelos módulos e trata
 * qualquer valor não finito com uma exceção genérica (validVal). Aqui os
 * cálculos devolvem um Resultado que diz se o valor é confiável, e a
 * interface decide como avisar.
 *
 * Regra do roteiro: nenhuma função daqui recebe o valor analítico. Os dois
 * lados de um teorema são calculados por chamadas independentes.
 *
 * Convenções
 * - Ponto e vetor: arrays, [x, y] ou [x, y, z].
 * - Campo: (p: number[]) => number[]. Escalar: (p: number[]) => number.
 *   Campos com parâmetros vêm de atlasParam.field já com os params fixados.
 * - Curva:      { at(t): number[], d?(t): number[], a: number, b: number, breaks?: number[] }
 *               d é a derivada; se faltar, é calculada numericamente.
 *               breaks são valores de t onde a curva tem quina (a poligonal
 *               preenche sozinha); a integração quebra o intervalo neles.
 * - Superfície: { at(u, v): number[], u: [u0, u1], v: [v0, v1] }
 * - Resultado:  {
 *     value: number | null,          null quando status não é 'ok'
 *     status: 'ok' | 'singular' | 'indefinido',
 *     message?: string,              em português, pronta para a tela
 *     where?: number[],              ponto onde o problema apareceu
 *     series?: { t: number[], local: number[], acc: number[] }  só quando pedido
 *   }
 *   'singular'   = o domínio de integração toca ou chega perto demais de um
 *                  ponto singular declarado.
 *   'indefinido' = apareceu NaN/Infinity ou |valor| acima de `limit` sem
 *                  singularidade declarada.
 *
 * Opções comuns a todos os integradores
 * - n: número de nós por dimensão (padrão em cada função). É arredondado
 *   para cima até um múltiplo de 5 (Gauss–Legendre de 5 pontos por painel).
 * - singular: lista de pontos singulares conhecidos, ex.: [[0, 0]], em
 *   coordenadas do espaço. Vale para curvas e superfícies.
 * - eps: distância mínima aceitável a um ponto singular (padrão 1e-6 × escala,
 *   com escala = max(1, maior lado da caixa que contém a curva)).
 * - limit: módulo máximo aceito para o integrando (padrão 1e8).
 *
 * Atenção: integrate1/2/3 recebem só (u, v) ou (r, s, t) e não sabem onde
 * fica a singularidade no espaço. Os nós de Gauss quase nunca caem em cima
 * dela, então um campo como G = (−y, x)/(x² + y²) num disco que contém a
 * origem dá um número finito e errado. Quem chama confere a região antes
 * (o disco contém a origem? a bola contém a origem?) e não integra se sim.
 */
window.atlasNum = (() => {
  'use strict';

  const LIMIT = 1e8;
  const dist = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
  const fmt = v => Number(v.toPrecision(4)).toString().replace('.', ',').replace('-', '−');
  const fmtPt = p => `(${p.map(fmt).join('; ')})`;

  /* ---------- Básico · frente B ---------- */

  /**
   * Monta um Resultado 'ok'.
   * @param {number} value
   * @param {object} [extra]  campos a mais, ex.: { series }
   * @returns {Resultado}
   */
  const ok = (value, extra = {}) => ({ value, status: 'ok', ...extra });

  /**
   * Verifica um número. Devolve null se ele é finito e |v| ≤ limit;
   * caso contrário devolve um Resultado 'indefinido' com `where`.
   * @param {number} v
   * @param {number[]} [where]
   * @param {number} [limit=1e8]
   * @returns {object | null}
   */
  function checkFinite(v, where, limit = LIMIT) {
    if (Number.isFinite(v) && Math.abs(v) <= limit) return null;
    const onde = where ? ` em ${fmtPt(where)}` : '';
    const message = Number.isNaN(v)
      ? `O integrando não está definido${onde}.`
      : `O integrando explode${onde} (|valor| acima de ${limit.toExponential(0)}).`;
    return { value: null, status: 'indefinido', message, ...(where ? { where } : {}) };
  }

  /* ---------- Derivadas · frente B ----------
   * Diferença central, h relativo: h = 1e-5 × max(1, |p_j|).
   * Erro de truncamento O(h²); documentar no relatório como tolerância.
   * Campos escalares (que devolvem número) também são aceitos: nesse caso
   * o índice i é ignorado.
   */

  const stepAt = x => 1e-5 * Math.max(1, Math.abs(x));
  const asVec = v => (typeof v === 'number' ? [v] : v);
  /** Coluna j da jacobiana: (F(p + h e_j) − F(p − h e_j)) / 2h. */
  function column(F, p, j) {
    const h = stepAt(p[j]);
    const pp = p.slice(), pm = p.slice();
    pp[j] += h; pm[j] -= h;
    const fp = asVec(F(pp)), fm = asVec(F(pm));
    return fp.map((v, i) => (v - fm[i]) / (2 * h));
  }

  /** ∂F_i/∂x_j em p. @returns {number} */
  function partial(F, p, i, j) {
    const col = column(F, p, j);
    return col.length === 1 ? col[0] : col[i];
  }

  /** Matriz jacobiana J[i][j] = ∂F_i/∂x_j. @returns {number[][]} */
  function jacobian(F, p) {
    const cols = p.map((_, j) => column(F, p, j));
    return cols[0].map((_, i) => cols.map(c => c[i]));
  }

  /** Divergente em p (2D ou 3D, pelo tamanho de p). @returns {number} */
  function div(F, p) {
    let s = 0;
    for (let j = 0; j < p.length; j++) s += column(F, p, j)[j];
    return s;
  }

  /** Rotacional escalar planar ∂Q/∂x − ∂P/∂y. @returns {number} */
  function curl2(F, p) {
    return column(F, p, 0)[1] - column(F, p, 1)[0];
  }

  /** Rotacional espacial. @returns {number[]} */
  function curl3(F, p) {
    const dx = column(F, p, 0), dy = column(F, p, 1), dz = column(F, p, 2);
    return [dy[2] - dz[1], dz[0] - dx[2], dx[1] - dy[0]];
  }

  /* ---------- Quadratura · frente B ----------
   * Gauss–Legendre composta, 5 pontos por painel (exata para polinômios de
   * grau ≤ 9 em cada painel). Devolvem Resultado, nunca lançam por valor
   * não finito.
   */

  const GL_X = [-0.9061798459386640, -0.5384693101056831, 0, 0.5384693101056831, 0.9061798459386640];
  const GL_W = [0.2369268850561891, 0.4786286704993665, 0.5688888888888889, 0.4786286704993665, 0.2369268850561891];

  /**
   * Nós e pesos da regra composta em [a, b] com pelo menos n nós.
   * Uso interno (integrate1, integrate2, integrate3 e superfícies).
   * @returns {{ x: number[], w: number[] }}
   */
  function glNodes(a, b, n) {
    const panels = Math.max(1, Math.ceil(n / 5));
    const H = (b - a) / panels;
    const x = [], w = [];
    for (let k = 0; k < panels; k++) {
      const mid = a + (k + 0.5) * H;
      for (let q = 0; q < 5; q++) { x.push(mid + GL_X[q] * H / 2); w.push(GL_W[q] * H / 2); }
    }
    return { x, w };
  }

  /**
   * Soma f nos nós; para no primeiro valor ruim.
   * whereOf(t) diz que ponto mostrar no aviso (padrão [t]).
   */
  function sum1(f, a, b, n, limit, whereOf) {
    const { x, w } = glNodes(a, b, n);
    let s = 0;
    for (let k = 0; k < x.length; k++) {
      const v = f(x[k]);
      const bad = checkFinite(v, whereOf ? whereOf(x[k]) : [x[k]], limit);
      if (bad) return bad;
      s += w[k] * v;
    }
    return ok(s);
  }

  /** ∫_a^b f(t) dt. Padrão n = 400. @returns {Resultado} */
  function integrate1(f, a, b, opts = {}) {
    return sum1(f, a, b, opts.n || 400, opts.limit || LIMIT);
  }

  /**
   * ∬ f(u, v) du dv no retângulo [u0,u1]×[v0,v1]. Padrão n = 80 por dimensão.
   * @param {(u: number, v: number) => number} f
   * @param {number[]} bounds  [u0, u1, v0, v1]
   * @returns {Resultado}
   */
  function integrate2(f, bounds, opts = {}) {
    return sum2(f, bounds, opts.n || 80, opts.limit || LIMIT);
  }

  /** Soma dupla; whereOf(u, v) diz que ponto mostrar no aviso (padrão [u, v]). */
  function sum2(f, [u0, u1, v0, v1], n, limit, whereOf) {
    const U = glNodes(u0, u1, n), V = glNodes(v0, v1, n);
    let s = 0;
    for (let i = 0; i < U.x.length; i++) {
      for (let j = 0; j < V.x.length; j++) {
        const val = f(U.x[i], V.x[j]);
        const bad = checkFinite(val, whereOf ? whereOf(U.x[i], V.x[j]) : [U.x[i], V.x[j]], limit);
        if (bad) return bad;
        s += U.w[i] * V.w[j] * val;
      }
    }
    return ok(s);
  }

  /**
   * ∭ f(r, s, t) dr ds dt na caixa [r0,r1]×[s0,s1]×[t0,t1].
   * Para esfera e casca, quem chama passa o integrando já com o jacobiano,
   * ex.: bola de raio R em esféricas = integrate3((r, θ, φ) => g(...) * r*r*sin(φ), [0, R, 0, 2π, 0, π]).
   * Padrão n = 25 por dimensão (o contrato dizia 24; arredonda para múltiplo de 5).
   * @param {(r: number, s: number, t: number) => number} f
   * @param {number[]} bounds  [r0, r1, s0, s1, t0, t1]
   * @param {object} [opts]    { n, limit }
   * @returns {Resultado}
   */
  function integrate3(f, bounds, opts = {}) {
    const [r0, r1, s0, s1, t0, t1] = bounds;
    const n = opts.n || 24, limit = opts.limit || LIMIT;
    const R = glNodes(r0, r1, n), S = glNodes(s0, s1, n), T = glNodes(t0, t1, n);
    let sum = 0;
    for (let i = 0; i < R.x.length; i++) {
      for (let j = 0; j < S.x.length; j++) {
        for (let k = 0; k < T.x.length; k++) {
          const val = f(R.x[i], S.x[j], T.x[k]);
          const bad = checkFinite(val, [R.x[i], S.x[j], T.x[k]], limit);
          if (bad) return bad;
          sum += R.w[i] * S.w[j] * T.w[k] * val;
        }
      }
    }
    return ok(sum);
  }

  /* ---------- Curvas · frente B ---------- */

  /** γ′(t), usando curve.d se existir. @returns {number[]} */
  function velocity(curve, t) {
    if (curve.d) return curve.d(t);
    const h = stepAt(t);
    const p = curve.at(t + h), m = curve.at(t - h);
    return p.map((v, i) => (v - m[i]) / (2 * h));
  }

  /** Mesma curva percorrida ao contrário: t ↦ a + b − t. @returns {Curva} */
  function reverse(curve) {
    const { a, b } = curve;
    return {
      a, b,
      at: t => curve.at(a + b - t),
      d: t => velocity(curve, a + b - t).map(v => -v),
      ...(curve.breaks ? { breaks: curve.breaks.map(t => a + b - t).reverse() } : {})
    };
  }

  /**
   * Curva poligonal por pontos, parametrizada em [0, 1] proporcional ao
   * comprimento. Usada pelos caminhos da atividade 4.
   * @param {number[][]} pts
   * @param {boolean} [closed=false]
   * @returns {Curva}
   */
  function polyline(pts, closed = false) {
    const P = closed ? [...pts, pts[0]] : pts.slice();
    if (P.length < 2) throw Error('polyline: precisa de pelo menos 2 pontos.');
    const segLen = [];
    for (let k = 0; k + 1 < P.length; k++) segLen.push(dist(P[k], P[k + 1]));
    const L = segLen.reduce((s, v) => s + v, 0);
    if (!(L > 0)) throw Error('polyline: todos os pontos coincidem.');
    const cum = [0];
    segLen.forEach(l => cum.push(cum[cum.length - 1] + l / L));
    cum[cum.length - 1] = 1;
    const seg = s => {
      let k = 0;
      while (k < segLen.length - 1 && (s > cum[k + 1] || segLen[k] === 0)) k++;
      return k;
    };
    return {
      a: 0, b: 1,
      breaks: cum.slice(1, -1),
      at(s) {
        const k = seg(s);
        const w = segLen[k] === 0 ? 0 : (s - cum[k]) / (cum[k + 1] - cum[k]);
        return P[k].map((v, i) => v + w * (P[k + 1][i] - v));
      },
      d(s) {
        const k = seg(s);
        return P[k].map((v, i) => (P[k + 1][i] - v) * L / segLen[k]);
      }
    };
  }

  /** Intervalos lisos da curva: [a, b] quebrado nos breaks. */
  function pieces(curve) {
    const cuts = (curve.breaks || []).filter(t => t > curve.a && t < curve.b).sort((x, y) => x - y);
    const ts = [curve.a, ...cuts, curve.b];
    return ts.slice(0, -1).map((t, k) => [t, ts[k + 1]]);
  }

  /** Escala da curva para o eps padrão: maior lado da caixa, no mínimo 1. */
  function scaleOf(curve, n = 200) {
    let lo = null, hi = null;
    for (let k = 0; k <= n; k++) {
      const p = curve.at(curve.a + (curve.b - curve.a) * k / n);
      lo = lo ? lo.map((v, i) => Math.min(v, p[i])) : p.slice();
      hi = hi ? hi.map((v, i) => Math.max(v, p[i])) : p.slice();
    }
    return Math.max(1, ...hi.map((v, i) => v - lo[i]));
  }

  /**
   * Integral de linha genérica: ∫ g(t) dt sobre os pedaços lisos da curva,
   * com checagem de singularidade antes e série opcional.
   */
  function lineIntegral(curve, g, opts) {
    const limit = opts.limit || LIMIT;
    if (opts.singular && opts.singular.length) {
      const chk = checkPath(curve, opts.singular, { eps: opts.eps });
      if (!chk.ok) {
        return {
          value: null, status: 'singular', where: chk.point,
          message: `A curva passa a ${fmt(chk.minDist)} do ponto singular ${fmtPt(chk.point)} (t = ${fmt(chk.t)}). A integral não existe ou não é confiável.`
        };
      }
    }
    const parts = pieces(curve);
    const n = Math.max(5, Math.round((opts.n || 400) / parts.length));
    let total = 0;
    for (const [t0, t1] of parts) {
      const r = sum1(g, t0, t1, n, limit, t => curve.at(t));
      if (r.status !== 'ok') return r;
      total += r.value;
    }
    if (!opts.series) return ok(total);

    /* Série: contribuição local g(t) e acumulada ∫_a^t g, em m + 1 instantes.
     * A acumulada usa Gauss em cada subintervalo, não trapézio. */
    const m = opts.seriesN || 200;
    const t = [], local = [], acc = [];
    let run = 0;
    for (let k = 0; k <= m; k++) {
      const tk = curve.a + (curve.b - curve.a) * k / m;
      if (k > 0) {
        const tPrev = t[k - 1];
        const inner = (curve.breaks || []).filter(x => x > tPrev && x < tk);
        const ends = [tPrev, ...inner, tk];
        for (let q = 0; q + 1 < ends.length; q++) {
          const r = sum1(g, ends[q], ends[q + 1], 10, limit, s => curve.at(s));
          if (r.status !== 'ok') return r;
          run += r.value;
        }
      }
      t.push(tk); local.push(g(tk)); acc.push(run);
    }
    return ok(total, { series: { t, local, acc } });
  }

  const norm = v => Math.hypot(...v);
  const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);

  /** Comprimento ∫‖γ′‖ dt. @returns {Resultado} */
  function length(curve, opts = {}) {
    return lineIntegral(curve, t => norm(velocity(curve, t)), opts);
  }

  /**
   * Integral escalar ∫ f(γ(t)) ‖γ′(t)‖ dt.
   * Com opts.series = true, devolve a contribuição local f(γ)‖γ′‖ e a
   * acumulada em cada t (atividade 3 exige mostrar as duas sem confundir
   * f(γ) com f(γ)‖γ′‖). opts.seriesN = número de intervalos (padrão 200).
   * @returns {Resultado}
   */
  function lineScalar(f, curve, opts = {}) {
    return lineIntegral(curve, t => f(curve.at(t)) * norm(velocity(curve, t)), opts);
  }

  /**
   * Trabalho / circulação ∫ F(γ(t)) · γ′(t) dt. Mesmo opts.series.
   * @returns {Resultado}
   */
  function lineWork(F, curve, opts = {}) {
    return lineIntegral(curve, t => dot(F(curve.at(t)), velocity(curve, t)), opts);
  }

  /**
   * Fluxo plano pela curva ∫ F · n ds, com n = (y′, −x′) (normal à direita
   * do sentido de percurso; exterior quando a curva fechada é anti-horária).
   * Usado pelas atividades 5 e 7.
   * @returns {Resultado}
   */
  function lineFlux2(F, curve, opts = {}) {
    return lineIntegral(curve, t => {
      const [P, Q] = F(curve.at(t));
      const [dx, dy] = velocity(curve, t);
      return P * dy - Q * dx;
    }, opts);
  }

  /* ---------- Singularidades · frente B ---------- */

  /**
   * Menor distância da curva a cada ponto singular. Amostra n + 1 pontos e
   * refina perto do mais próximo por seção áurea.
   * @param {Curva} curve
   * @param {number[][]} singular
   * @param {object} [opts]  { n = 2000, eps }
   * @returns {{ ok: boolean, minDist: number, t: number, point: number[] | null }}
   *          point = o ponto singular mais próximo; ok = false quando minDist < eps
   */
  function checkPath(curve, singular, opts = {}) {
    const n = opts.n || 2000;
    if (!singular || !singular.length) return { ok: true, minDist: Infinity, t: curve.a, point: null };
    const eps = opts.eps ?? 1e-6 * scaleOf(curve);
    const { a, b } = curve, H = (b - a) / n;
    let best = { minDist: Infinity, t: a, point: null };
    for (const s of singular) {
      const d = t => dist(curve.at(t), s);
      let kBest = 0, dBest = Infinity;
      for (let k = 0; k <= n; k++) {
        const v = d(a + k * H);
        if (v < dBest) { dBest = v; kBest = k; }
      }
      // seção áurea em volta da melhor amostra
      let lo = Math.max(a, a + (kBest - 1) * H), hi = Math.min(b, a + (kBest + 1) * H);
      const g = (Math.sqrt(5) - 1) / 2;
      let x1 = hi - g * (hi - lo), x2 = lo + g * (hi - lo), f1 = d(x1), f2 = d(x2);
      for (let it = 0; it < 60; it++) {
        if (f1 < f2) { hi = x2; x2 = x1; f2 = f1; x1 = hi - g * (hi - lo); f1 = d(x1); }
        else { lo = x1; x1 = x2; f1 = f2; x2 = lo + g * (hi - lo); f2 = d(x2); }
      }
      const tRef = (lo + hi) / 2, dRef = d(tRef);
      const [tm, dm] = dRef < dBest ? [tRef, dRef] : [a + kBest * H, dBest];
      if (dm < best.minDist) best = { minDist: dm, t: tm, point: s };
    }
    return { ok: best.minDist >= eps, ...best };
  }

  /**
   * Número de voltas de uma curva fechada plana em torno de um ponto.
   * Inteiro; lança erro se a curva passa pelo ponto (use checkPath antes)
   * ou se não é fechada.
   * @param {Curva} curve
   * @param {number[]} p
   * @param {object} [opts]  { n = 2000 }
   * @returns {number}
   */
  function winding(curve, p, opts = {}) {
    const n = opts.n || 2000;
    const scale = scaleOf(curve);
    if (dist(curve.at(curve.a), curve.at(curve.b)) > 1e-6 * scale) {
      throw Error('winding: a curva não é fechada.');
    }
    const chk = checkPath(curve, [p], { n, eps: 1e-9 * scale });
    if (!chk.ok) throw Error(`winding: a curva passa pelo ponto ${fmtPt(p)}.`);
    const ts = [];
    for (let k = 0; k <= n; k++) ts.push(curve.a + (curve.b - curve.a) * k / n);
    (curve.breaks || []).forEach(t => ts.push(t));
    ts.sort((x, y) => x - y);
    let total = 0, prev = null;
    for (const t of ts) {
      const q = curve.at(t);
      const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
      if (prev !== null) {
        let d = ang - prev;
        if (d > Math.PI) d -= 2 * Math.PI;
        if (d < -Math.PI) d += 2 * Math.PI;
        total += d;
      }
      prev = ang;
    }
    return Math.round(total / (2 * Math.PI)) || 0;  // || 0 evita −0
  }

  /* ---------- Regiões planas · frente A ---------- */

  /**
   * Área com sinal de um polígono (fórmula do laço). Positiva quando os
   * vértices estão em sentido anti-horário. Usada pela região material.
   * O último vértice não precisa repetir o primeiro.
   * @param {number[][]} pts
   * @returns {number}
   */
  function polygonArea(pts) {
    let s = 0;
    for (let k = 0; k < pts.length; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[(k + 1) % pts.length];
      s += x0 * y1 - x1 * y0;
    }
    return s / 2;
  }

  /* ---------- Superfícies · frente D ----------
   * Superfície { at(u, v), u: [u0, u1], v: [v0, v1], du?(u, v), dv?(u, v) }.
   * du e dv são as derivadas parciais, opcionais como curve.d; sem elas,
   * diferença central com o mesmo h relativo das derivadas acima.
   * Opções dos integradores: n (padrão 80 por dimensão), limit e singular
   * (pontos do espaço; a superfície é amostrada numa grade de 200 × 200 e,
   * se chegar a menos de eps de um deles, o resultado é 'singular').
   */

  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  function partialU(S, u, v) {
    if (S.du) return S.du(u, v);
    const h = stepAt(u), p = S.at(u + h, v), m = S.at(u - h, v);
    return p.map((x, i) => (x - m[i]) / (2 * h));
  }
  function partialV(S, u, v) {
    if (S.dv) return S.dv(u, v);
    const h = stepAt(v), p = S.at(u, v + h), m = S.at(u, v - h);
    return p.map((x, i) => (x - m[i]) / (2 * h));
  }

  /**
   * Vetores tangentes e normal em (u, v).
   * @returns {{ Xu: number[], Xv: number[], N: number[], n: number[], dA: number }}
   *          N = Xu × Xv (não unitário), n = N/‖N‖, dA = ‖N‖
   *          Se ‖N‖ ≤ 1e-12 · ‖Xu‖‖Xv‖ (ponto degenerado, como o polo da
   *          esfera), n = [0,0,0] e dA = 0.
   */
  function frame(S, u, v) {
    const Xu = partialU(S, u, v), Xv = partialV(S, u, v);
    const N = cross(Xu, Xv), dA = norm(N);
    if (!(dA > 1e-12 * norm(Xu) * norm(Xv))) return { Xu, Xv, N, n: [0, 0, 0], dA: 0 };
    return { Xu, Xv, N, n: N.map(x => x / dA), dA };
  }

  /** Confere se a superfície passa perto de algum ponto singular. */
  function checkSurface(S, singular, eps, m = 200) {
    const [u0, u1] = S.u, [v0, v1] = S.v;
    let best = { minDist: Infinity, point: null, uv: null };
    let lo = null, hi = null;
    for (let i = 0; i <= m; i++) {
      for (let j = 0; j <= m; j++) {
        const u = u0 + (u1 - u0) * i / m, v = v0 + (v1 - v0) * j / m, X = S.at(u, v);
        lo = lo ? lo.map((x, k) => Math.min(x, X[k])) : X.slice();
        hi = hi ? hi.map((x, k) => Math.max(x, X[k])) : X.slice();
        for (const s of singular) {
          const d = dist(X, s);
          if (d < best.minDist) best = { minDist: d, point: s, uv: [u, v] };
        }
      }
    }
    const scale = Math.max(1, ...hi.map((x, k) => x - lo[k]));
    return { ...best, ok: best.minDist >= (eps ?? 1e-6 * scale) };
  }

  /** Integral de superfície genérica: ∬ g(u, v) du dv com singularidade e aviso em X(u, v). */
  function surfaceIntegral(S, g, opts) {
    if (opts.singular && opts.singular.length) {
      const chk = checkSurface(S, opts.singular, opts.eps);
      if (!chk.ok) {
        return {
          value: null, status: 'singular', where: chk.point,
          message: `A superfície passa a ${fmt(chk.minDist)} do ponto singular ${fmtPt(chk.point)}. A integral não existe ou não é confiável.`
        };
      }
    }
    return sum2(g, [...S.u, ...S.v], opts.n || 80, opts.limit || LIMIT, (u, v) => S.at(u, v));
  }

  /** Área ∬‖Xu × Xv‖ du dv. @returns {Resultado} */
  function surfaceArea(S, opts = {}) {
    return surfaceIntegral(S, (u, v) => frame(S, u, v).dA, opts);
  }

  /** ∬ f(X) ‖Xu × Xv‖ du dv. @returns {Resultado} */
  function surfaceScalar(f, S, opts = {}) {
    return surfaceIntegral(S, (u, v) => {
      const { dA } = frame(S, u, v);
      return dA === 0 ? 0 : f(S.at(u, v)) * dA;
    }, opts);
  }

  /**
   * Fluxo ∬ F(X) · (Xu × Xv) du dv.
   * opts.orientation = +1 (padrão, normal Xu × Xv) ou −1.
   * @returns {Resultado}
   */
  function surfaceFlux(F, S, opts = {}) {
    const o = opts.orientation === -1 ? -1 : 1;
    return surfaceIntegral(S, (u, v) => {
      const { N, dA } = frame(S, u, v);
      return dA === 0 ? 0 : o * dot(F(S.at(u, v)), N);
    }, opts);
  }

  return Object.freeze({
    ok, checkFinite,
    partial, jacobian, div, curl2, curl3,
    glNodes, integrate1, integrate2, integrate3,
    velocity, reverse, polyline, length, lineScalar, lineWork, lineFlux2,
    checkPath, winding,
    polygonArea,
    frame, surfaceArea, surfaceScalar, surfaceFlux
  });
})();
