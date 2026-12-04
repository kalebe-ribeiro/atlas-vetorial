// Atividade 6: superfícies, referenciais e fluxo. Rodar com: node tests/atividade06.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {}, Math };
for (const f of ['01-core.js', '11-parametros.js', '12-numerico.js', '13-validacao.js', 'atividades/06-superficies.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', f), 'utf8'), context);
}
const { atlasValid: V, atlasAtividade6: A, atlasNum: N } = context.window;
const PI = Math.PI;
const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b} (tol ${tol})`);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const tests = [
  ['casos de referência passam na tabela', () => {
    const rows = V.run('6');
    assert.equal(rows.length, 10);
    for (const r of rows) assert.equal(r.status, 'passa', `${r.label}: ${r.message || r.sides[0].err}`);
    assert.equal(V.coverage().find(c => c.activity === '6').ok, true);
  }],
  ['área sem derivadas analíticas (diferença central) bate com a fórmula fechada', () => {
    const S = { at: (u, v) => [u, v, u * u], u: [-1, 1], v: [-1, 1] };
    close(N.surfaceArea(S).value, 2 * Math.sqrt(5) + Math.asinh(2), 1e-8);
  }],
  ['tangentes, normal e dA no ponto', () => {
    const f = A.patch({ a: 0.5, b: -2, u0: 0.4, v0: 0.3, du: 0.1, dv: 0.1 }).frame;
    assert.deepEqual([...f.Xu], [1, 0, 0.4]); assert.deepEqual([...f.Xv], [0, 1, -1.2]);
    const Nexp = [-0.4, 1.2, 1];
    f.N.forEach((x, i) => close(x, Nexp[i], 1e-12));
    close(f.dA, Math.hypot(...Nexp), 1e-12);
    close(Math.hypot(...f.n), 1, 1e-12);
  }],
  ['retalho e paralelogramo: razão → 1 com erro O(Δ)', () => {
    const errs = [0.2, 0.02, 0.002].map(d => { const r = A.patch({ a: 1, b: 1, u0: 0.3, v0: -0.6, du: d, dv: d }); return Math.abs(r.exact / r.tangent - 1); });
    assert.ok(errs[0] > errs[1] && errs[1] > errs[2]);
    close(errs[1] / errs[2], 10, 1);   // linear em Δ
  }],
  ['área do retalho plano é exatamente ΔuΔv', () => {
    const r = A.patch({ a: 0, b: 0, u0: -0.7, v0: 0.1, du: 0.33, dv: 0.21 });
    close(r.exact, 0.33 * 0.21, 1e-14); close(r.tangent, 0.33 * 0.21, 1e-14);
  }],
  ['fluxo de F constante no retalho só depende de F₃ (projeção em xy)', () => {
    for (const [a, b] of [[0, 0], [1, 1], [-0.7, 1.3]]) close(A.patchFlux({ a, b, F: [5, -4, 1.5] }), 6, 1e-9);
  }],
  ['base do disco: e₁ × e₂ = n, ortonormal, para qualquer normal', () => {
    for (const [t, p] of [[0, 0], [180, 0], [90, 0], [90, 90], [60, 30], [123, 250], [5, 300]]) {
      const n = A.normalOf(t, p), { e1, e2 } = A.basis(n);
      close(Math.hypot(...e1), 1, 1e-12); close(Math.hypot(...e2), 1, 1e-12); close(dot(e1, n), 0, 1e-12); close(dot(e1, e2), 0, 1e-12);
      cross(e1, e2).forEach((x, i) => close(x, n[i], 1e-12));
    }
  }],
  ['borda: ν ⟂ n, T = n × ν = ∂X/∂s / R; inverter troca n e T, mantém ν', () => {
    const cfg = { p: [0.5, -1, 2], R: 0.8, theta: 60, phi: 30 };
    const D = A.disk(cfg), Di = A.disk({ ...cfg, sigma: -1 });
    for (const s of [0, 1, 2.5, 4]) {
      const b = D.boundary(s), bi = Di.boundary(s);
      close(dot(b.nu, D.n), 0, 1e-12);
      b.T.forEach((x, i) => close(x, b.dXds[i] / cfg.R, 1e-12));
      // X(R, s) está a distância R do centro, na direção ν
      b.X.forEach((x, i) => close(x, cfg.p[i] + cfg.R * b.nu[i], 1e-12));
      bi.nu.forEach((x, i) => close(x, b.nu[i], 1e-12));
      bi.T.forEach((x, i) => close(x, -b.T[i], 1e-12));
    }
    D.n.forEach((x, i) => close(Di.n[i], -x, 1e-12));
  }],
  ['circulação de G = (−y, x, 0) no sentido de T é positiva quando n·k > 0', () => {
    const D = A.disk({ R: 1, theta: 30, phi: 10 }); let c = 0; const m = 400;
    for (let k = 0; k < m; k++) { const b = D.boundary(2 * PI * k / m); c += dot([-b.X[1], b.X[0], 0], b.dXds) * 2 * PI / m; }
    close(c, 2 * PI * D.n[2], 1e-9);   // Stokes: rot G = (0, 0, 2), fluxo = 2 πR² n·k
  }],
  ['fluxo do disco: área numérica πR² e sinal da orientação', () => {
    const cfg = { p: [0, 0, 0], R: 1.3, theta: 75, phi: 200, F: [1, -2, 0.5] };
    const D = A.disk(cfg);
    close(N.surfaceArea(D.S).value, PI * 1.69, 1e-10);
    close(A.diskFlux({ ...cfg, sigma: -1 }), -A.diskFlux(cfg), 1e-12);
  }]
];

let pass = 0;
for (const [name, run] of tests) {
  try { run(); pass++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${pass}/${tests.length} testes da atividade 6 passaram.`);
if (pass !== tests.length) process.exit(1);
