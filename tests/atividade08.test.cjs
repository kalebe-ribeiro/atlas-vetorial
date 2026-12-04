// Atividade 8: Stokes, rotacional espacial e orientação. Rodar com: node tests/atividade08.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {}, Math };
for (const f of ['01-core.js', '11-parametros.js', '12-numerico.js', '13-validacao.js', 'atividades/06-superficies.js', 'atividades/08-stokes.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', f), 'utf8'), context);
}
const { atlasValid: V, atlasAtividade8: A, atlasNum: N } = context.window;
const PI = Math.PI;
const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b} (tol ${tol})`);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const tests = [
  ['casos de referência passam na tabela', () => {
    const rows = V.run('8');
    assert.equal(rows.length, 11);
    for (const r of rows) assert.equal(r.status, 'passa', `${r.label}: ${r.message || (r.sides[0] && r.sides[0].err)}`);
    assert.equal(V.coverage().find(c => c.activity === '8').ok, true);
  }],
  ['borda do disco: parametrização e derivada coerentes nas duas orientações', () => {
    for (const sigma of [1, -1]) {
      const { edge } = A.diskSides('G', { wz: 1 }, { p: [0.2, 0, 1], R: 0.7, theta: 30, phi: 40, sigma });
      for (const s of [0.3, 2, 5]) {
        const h = 1e-6, a = edge.at(s + h), b = edge.at(s - h), num = a.map((x, i) => (x - b[i]) / (2 * h));
        edge.d(s).forEach((x, i) => close(x, num[i], 1e-7));
      }
    }
  }],
  ['inverter a orientação troca o sinal dos dois lados', () => {
    const cfg = { p: [0.1, 0.4, -0.3], R: 0.5, theta: 110, phi: 75 };
    const a = A.diskSides('G', { wx: 0.3, wy: 1, wz: -0.6 }, cfg), b = A.diskSides('G', { wx: 0.3, wy: 1, wz: -0.6 }, { ...cfg, sigma: -1 });
    close(b.circ.value, -a.circ.value, 1e-10); close(b.flux.value, -a.flux.value, 1e-10);
    close(a.circ.value, a.flux.value, 1e-9);
  }],
  ['H: quociente é a média, erro cai com R² até o valor local', () => {
    const p = [0.5, 0.3, 0], loc = 3 * (0.25 + 0.09);
    const errs = [0.4, 0.2, 0.1].map(R => { const s = A.diskSides('H', {}, { p, R, theta: 0, phi: 0 }); return s.circ.value / s.area - loc; });
    errs.forEach((e, i) => close(e, 1.5 * [0.4, 0.2, 0.1][i] ** 2, 1e-9));
  }],
  ['superfícies: mesma borda, normais para cima e diferentes entre si', () => {
    const S = A.surfaces(1, 0.7), pt = [0.6, 0.8];
    const ns = Object.values(S).map(s => N.frame(s, s.u[0] + (s.u[1] - s.u[0]) * pt[0], s.v[0] + (s.v[1] - s.v[0]) * pt[1]).n);
    ns.forEach(n => assert.ok(n[2] > 0));
    assert.ok(Math.abs(dot(ns[0], ns[1]) - 1) > 1e-3 && Math.abs(dot(ns[0], ns[2]) - 1) > 1e-3);
    for (const s of Object.values(S)) {
      const e = s.at(s.u[1], 1.1);
      close(Math.hypot(e[0], e[1]), 1, 1e-12); close(e[2], 0, 1e-12);
    }
  }],
  ['G_ω nas três superfícies: 2ω·k πR² (só a componente z conta)', () => {
    const t = A.threeSides('G', { wx: 1.3, wy: -0.4, wz: 0.5 }, 0.8, 1.1);
    for (const k of ['borda', 'disco', 'hemisferio', 'paraboloide']) close(t[k].value, 2 * 0.5 * PI * 0.64, 1e-8);
  }],
  ['células: soma igual à borda para qualquer malha', () => {
    const S = A.surfaces(0.9, 0.5);
    for (const [nu, nv] of [[1, 1], [2, 5]]) close(A.cellSum('F0', {}, S.paraboloide, nu, nv), 2 * PI * 0.81, 1e-8);   // arestas sem derivada exata: velocidade por diferença central
  }]
];

let pass = 0;
for (const [name, run] of tests) {
  try { run(); pass++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${pass}/${tests.length} testes da atividade 8 passaram.`);
if (pass !== tests.length) process.exit(1);
