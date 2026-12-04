// Testes de 12-numerico.js (partes de A e B). Rodar com: node tests/numerico.test.cjs
// Os valores esperados são resultados conhecidos de cálculo, não saídas do próprio código.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {}, Math };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js/12-numerico.js'), 'utf8'), context);
const N = context.window.atlasNum;

const close = (a, b, tol = 1e-10) => assert.ok(Number.isFinite(a) && Math.abs(a - b) <= tol, `${a} != ${b} (tol ${tol})`);
const okVal = (r, b, tol) => { assert.equal(r.status, 'ok', r.message); close(r.value, b, tol); };
const PI = Math.PI;
// Superfícies sem du/dv usam diferença central (h = 1e-5) para Xu e Xv: erro relativo ≈ 1e-10 a 1e-9.
const TOL_SURF = 1e-7;

const circle = (R = 1, c = [0, 0]) => ({ a: 0, b: 2 * PI, at: t => [c[0] + R * Math.cos(t), c[1] + R * Math.sin(t)], d: t => [-R * Math.sin(t), R * Math.cos(t)] });
// Mesma circunferência com velocidade não constante (φ(s) = 2π s², s ∈ [0, 1]), sem derivada dada.
const circleSlow = (R = 1) => ({ a: 0, b: 1, at: s => [R * Math.cos(2 * PI * s * s), R * Math.sin(2 * PI * s * s)] });
// Esfera em (φ, θ): Xφ × Xθ aponta para fora. Disco em polares no plano z = 0, normal +z.
const sphere = R => ({ at: (ph, th) => [R * Math.sin(ph) * Math.cos(th), R * Math.sin(ph) * Math.sin(th), R * Math.cos(ph)], u: [0, PI], v: [0, 2 * PI] });
const diskSurface = R => ({ at: (r, th) => [r * Math.cos(th), r * Math.sin(th), 0], u: [0, R], v: [0, 2 * PI] });
const vortex = ([x, y]) => [-y / (x * x + y * y), x / (x * x + y * y)];

const tests = [
  ['ok e checkFinite', () => {
    assert.deepEqual({ ...N.ok(2) }, { value: 2, status: 'ok' });
    assert.equal(N.checkFinite(1e3), null);
    assert.equal(N.checkFinite(Infinity, [0, 0]).status, 'indefinido');
    assert.equal(N.checkFinite(NaN).status, 'indefinido');
    assert.equal(N.checkFinite(2e8).status, 'indefinido');
    assert.equal(N.checkFinite(2e8, null, 1e9), null);
  }],
  ['derivadas de (ax−by, bx+ay): div = 2a, rot = 2b', () => {
    const a = 0.3, b = -1.2;
    const F = ([x, y]) => [a * x - b * y, b * x + a * y];
    close(N.div(F, [0.7, -2]), 2 * a, 1e-8);
    close(N.curl2(F, [5, 3]), 2 * b, 1e-8);
    const J = N.jacobian(F, [1, 1]);
    close(J[0][0], a, 1e-8); close(J[0][1], -b, 1e-8); close(J[1][0], b, 1e-8); close(J[1][1], a, 1e-8);
  }],
  ['derivadas não lineares e campo escalar', () => {
    const F = ([x, y]) => [Math.sin(x) * y, x * x * y];
    close(N.partial(F, [1, 2], 0, 0), Math.cos(1) * 2, 1e-8);
    close(N.partial(F, [1, 2], 1, 0), 4, 1e-8);
    close(N.partial(([x, y]) => x * y * y, [3, 2], 0, 1), 12, 1e-8);
  }],
  ['rotacional 3D de ω×r = 2ω e divergente = 0', () => {
    const w = [0.5, -1, 2];
    const F = ([x, y, z]) => [w[1] * z - w[2] * y, w[2] * x - w[0] * z, w[0] * y - w[1] * x];
    const c = N.curl3(F, [1, -2, 3]);
    c.forEach((v, i) => close(v, 2 * w[i], 1e-8));
    close(N.div(F, [1, -2, 3]), 0, 1e-8);
    close(N.div(([x, y, z]) => [x, y, z], [4, 5, 6]), 3, 1e-8);
  }],
  ['integrate1', () => {
    okVal(N.integrate1(Math.sin, 0, PI), 2, 1e-12);
    okVal(N.integrate1(t => t ** 9, 0, 1, { n: 5 }), 0.1, 1e-14);   // grau 9 é exato num painel
    okVal(N.integrate1(Math.exp, -1, 2), Math.exp(2) - Math.exp(-1), 1e-12);
  }],
  ['integrate1 avisa valor não finito', () => {
    const r = N.integrate1(t => 1 / t, -1, 1, { n: 5 });  // um painel: o nó central é t = 0
    assert.equal(r.status, 'indefinido'); assert.deepEqual([...r.where], [0]);
    const bad = N.integrate1(t => (t > 0.5 ? NaN : 1), 0, 1);
    assert.equal(bad.status, 'indefinido'); assert.equal(bad.value, null);
    assert.ok(bad.where[0] > 0.5);
  }],
  ['integrate2', () => {
    okVal(N.integrate2((u, v) => u * u * v, [0, 2, -1, 3]), (8 / 3) * 4, 1e-11);
    okVal(N.integrate2((u, v) => Math.cos(u) * Math.cos(v), [0, PI / 2, 0, PI / 2]), 1, 1e-12);
  }],
  ['comprimento: circunferência com duas parametrizações e poligonal', () => {
    okVal(N.length(circle(2)), 4 * PI, 1e-10);
    okVal(N.length(circleSlow(2)), 4 * PI, 1e-6);
    okVal(N.length(N.polyline([[0, 0], [3, 0], [3, 4]])), 7, 1e-12);
    okVal(N.length(N.polyline([[0, 0], [1, 0], [1, 1], [0, 1]], true)), 4, 1e-12);
  }],
  ['integral escalar não muda com a orientação', () => {
    const f = ([x, y]) => y - 0.5;
    // f = y − 1/2 no segmento de (0,0) a (0,1): ∫ (y − 1/2) dy = 0
    okVal(N.lineScalar(f, N.polyline([[0, 0], [0, 1]])), 0, 1e-12);
    const g = ([x, y]) => x * x;
    okVal(N.lineScalar(g, circle()), PI, 1e-10);
    okVal(N.lineScalar(g, N.reverse(circle())), PI, 1e-10);
    okVal(N.lineScalar(g, circleSlow()), PI, 1e-6);
  }],
  ['trabalho: (−y, x) na circunferência = 2π e troca de sinal ao inverter', () => {
    const F = ([x, y]) => [-y, x];
    okVal(N.lineWork(F, circle()), 2 * PI, 1e-10);
    okVal(N.lineWork(F, N.reverse(circle())), -2 * PI, 1e-10);
    okVal(N.lineWork(F, circleSlow()), 2 * PI, 1e-6);
    okVal(N.lineWork(([x, y]) => [1, 0], circle()), 0, 1e-10);
  }],
  ['gradiente: trabalho só depende das pontas', () => {
    const grad = ([x, y]) => [2 * x * y, x * x];         // ∇(x²y)
    const A = [0, 0], B = [2, 1];                          // φ(B) − φ(A) = 4
    okVal(N.lineWork(grad, N.polyline([A, B])), 4, 1e-12);
    okVal(N.lineWork(grad, N.polyline([A, [2, 0], B])), 4, 1e-12);
    okVal(N.lineWork(grad, N.polyline([A, [-1, 3], [0.5, -2], B])), 4, 1e-11);
  }],
  ['fluxo plano: (x, y) pela circunferência = 2πR², horária troca o sinal', () => {
    const F = ([x, y]) => [x, y];
    okVal(N.lineFlux2(F, circle(1.5)), 2 * PI * 2.25, 1e-10);
    okVal(N.lineFlux2(F, N.reverse(circle(1.5))), -2 * PI * 2.25, 1e-10);
    okVal(N.lineFlux2(([x, y]) => [-y, x], circle()), 0, 1e-10);
  }],
  ['série: acumulada termina no valor total e local é f(γ)‖γ′‖', () => {
    const r = N.lineScalar(([x, y]) => 1, circle(3), { series: true, seriesN: 50 });
    okVal(r, 6 * PI, 1e-10);
    const s = r.series;
    assert.equal(s.t.length, 51);
    close(s.acc[0], 0); close(s.acc[50], 6 * PI, 1e-10);
    close(s.local[10], 3, 1e-10);                       // f = 1, ‖γ′‖ = 3
    const w = N.lineWork(([x, y]) => [-y, x], N.polyline([[1, 0], [0, 1], [-1, 0]]), { series: true });
    close(w.series.acc.at(-1), w.value, 1e-10);
  }],
  ['vórtice G: circulação 2π em volta da origem, 0 fora dela', () => {
    okVal(N.lineWork(vortex, circle(0.5)), 2 * PI, 1e-10);
    okVal(N.lineWork(vortex, circle(0.5, [2, 0])), 0, 1e-10);
    okVal(N.lineWork(vortex, N.polyline([[1, -1], [1, 1], [-1, 1], [-1, -1]], true)), 2 * PI, 1e-8);
  }],
  ['curva que passa pela singularidade é sinalizada', () => {
    const through = circle(1, [1, 0]);                  // passa por (0, 0) em t = π
    const r = N.lineWork(vortex, through, { singular: [[0, 0]] });
    assert.equal(r.status, 'singular'); assert.equal(r.value, null);
    assert.deepEqual([...r.where], [0, 0]);
    const chk = N.checkPath(through, [[0, 0]]);
    assert.equal(chk.ok, false); close(chk.t, PI, 1e-6);
    const far = N.checkPath(circle(), [[0, 0]]);
    assert.equal(far.ok, true); close(far.minDist, 1, 1e-12);
    assert.equal(N.lineWork(vortex, circle(), { singular: [[0, 0]] }).status, 'ok');
  }],
  ['número de voltas', () => {
    assert.equal(N.winding(circle(), [0, 0]), 1);
    assert.equal(N.winding(N.reverse(circle()), [0, 0]), -1);
    assert.equal(N.winding(circle(1, [3, 0]), [0, 0]), 0);
    const twice = { a: 0, b: 4 * PI, at: t => [Math.cos(t), Math.sin(t)] };
    assert.equal(N.winding(twice, [0.2, 0.1]), 2);
    assert.equal(N.winding(N.polyline([[1, -1], [1, 1], [-1, 1], [-1, -1]], true), [0, 0]), 1);
    assert.throws(() => N.winding(circle(1, [1, 0]), [0, 0]), /passa pelo ponto/);
    assert.throws(() => N.winding(N.polyline([[0, 0], [1, 1]]), [5, 5]), /não é fechada/);
  }],
  ['área com sinal do polígono', () => {
    close(N.polygonArea([[0, 0], [1, 0], [1, 1], [0, 1]]), 1);
    close(N.polygonArea([[0, 0], [0, 1], [1, 1], [1, 0]]), -1);
    const n = 2000, disc = Array.from({ length: n }, (_, k) => [2 * Math.cos(2 * PI * k / n), 2 * Math.sin(2 * PI * k / n)]);
    close(N.polygonArea(disc), 4 * PI, 1e-4);
  }],
  ['integrate3: caixa e bola em esféricas', () => {
    okVal(N.integrate3((x, y, z) => x * y * z, [0, 1, 0, 1, 0, 1]), 1 / 8, 1e-14);
    okVal(N.integrate3((x, y, z) => x * x, [0, 2, 0, 1, 0, 3]), 8, 1e-12);
    const R = 1.7;
    okVal(N.integrate3((r, th, ph) => r * r * Math.sin(ph), [0, R, 0, 2 * PI, 0, PI]), 4 / 3 * PI * R ** 3, 1e-10);
    const bad = N.integrate3((r, s, t) => (t > 0.5 ? NaN : 1), [0, 1, 0, 1, 0, 1]);
    assert.equal(bad.status, 'indefinido');
  }],
  ['frame: esfera, normal exterior e polo degenerado', () => {
    const R = 2, S = sphere(R);
    const fr = N.frame(S, PI / 3, 0.4);
    close(fr.dA, R * R * Math.sin(PI / 3), 1e-8);
    const X = S.at(PI / 3, 0.4);
    fr.n.forEach((v, i) => close(v, X[i] / R, 1e-8));          // aponta para fora
    const pole = N.frame(S, 0, 1);
    assert.equal(pole.dA, 0); assert.deepEqual([...pole.n], [0, 0, 0]);
  }],
  ['área de superfície: esfera, disco e paraboloide', () => {
    okVal(N.surfaceArea(sphere(1.5)), 4 * PI * 2.25, TOL_SURF);
    okVal(N.surfaceArea(diskSurface(2)), 4 * PI, TOL_SURF);
    const parab = { at: (r, t) => [r * Math.cos(t), r * Math.sin(t), r * r], u: [0, 1], v: [0, 2 * PI] };
    okVal(N.surfaceArea(parab), PI / 6 * (5 * Math.sqrt(5) - 1), TOL_SURF);
  }],
  ['integral escalar de superfície: z² na esfera unitária = 4π/3', () => {
    okVal(N.surfaceScalar(([x, y, z]) => z * z, sphere(1)), 4 * PI / 3, TOL_SURF);
  }],
  ['fluxo: r pela esfera, orientação e disco', () => {
    const R = 1.3;
    okVal(N.surfaceFlux(p => p, sphere(R)), 4 * PI * R ** 3, TOL_SURF);
    okVal(N.surfaceFlux(p => p, sphere(R), { orientation: -1 }), -4 * PI * R ** 3, TOL_SURF);
    okVal(N.surfaceFlux(() => [0, 0, 1], diskSurface(1)), PI, TOL_SURF);
  }],
  ['Gauss com os dois membros independentes: r na bola', () => {
    const R = 0.9, F = p => p;
    const fluxo = N.surfaceFlux(F, sphere(R));
    const volume = N.integrate3((r, th, ph) => {
      const p = [r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)];
      return N.div(F, p) * r * r * Math.sin(ph);
    }, [0, R, 0, 2 * PI, 0, PI]);
    okVal(fluxo, 4 * PI * R ** 3, TOL_SURF);
    okVal(volume, 4 * PI * R ** 3, 1e-7);
  }],
  ['Stokes: hemisfério e disco com a mesma borda', () => {
    const curl = p => N.curl3(([x, y, z]) => [-y, x, 0], p);        // (0, 0, 2)
    const hemi = { at: (ph, th) => [Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph)], u: [0, PI / 2], v: [0, 2 * PI] };
    okVal(N.surfaceFlux(curl, hemi), 2 * PI, 1e-8);
    okVal(N.surfaceFlux(curl, diskSurface(1)), 2 * PI, 1e-8);
    okVal(N.lineWork(([x, y]) => [-y, x], circle()), 2 * PI, 1e-10);
  }],
  ['superfície pela singularidade é sinalizada', () => {
    const coulomb = p => { const r = Math.hypot(...p); return p.map(x => x / r ** 3); };
    okVal(N.surfaceFlux(coulomb, sphere(2), { singular: [[0, 0, 0]] }), 4 * PI, TOL_SURF);
    const through = { ...sphere(1), at: (ph, th) => [1 + Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph)] };
    const r = N.surfaceFlux(coulomb, through, { singular: [[0, 0, 0]] });
    assert.equal(r.status, 'singular'); assert.equal(r.value, null);
  }]
];

let pass = 0;
for (const [name, run] of tests) {
  try { run(); pass++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${pass}/${tests.length} testes numéricos passaram.`);
if (pass !== tests.length) process.exit(1);
