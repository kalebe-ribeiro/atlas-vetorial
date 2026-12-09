// Atividade 1: campos parametrizados em ℝ². Rodar com: node tests/atividade01.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {}, Math };
for (const f of ['01-core.js', '11-parametros.js', '12-numerico.js', '13-validacao.js', 'atividades/01-campos-2d.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', f), 'utf8'), context);
}
const { atlasValid: V, atlasAtividade1: A, atlasNum: N, atlasParam: P } = context.window;
const PI = Math.PI;
const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b} (tol ${tol})`);

const tests = [
  ['casos de referência do roteiro passam na tabela', () => {
    const rows = V.run('1');
    assert.equal(rows.length, 7);
    for (const r of rows) assert.equal(r.status, 'passa', `${r.label}: ${r.message || r.sides[0].err}`);
    const cov = V.coverage().find(c => c.activity === '1');
    assert.equal(cov.ok, true);
  }],
  ['numérico é cálculo de verdade (erro não nulo, abaixo da tolerância)', () => {
    const p = { a: 0.5, b: -0.7, r: 1.2, cx: 0.3, cy: -0.4, t: 1 };
    const num = A.areaNumeric(p), ana = A.areaAnalytic(p);
    assert.ok(num !== ana);
    close(num / ana, 1, 1e-4);
  }],
  ['área não depende do centro nem de b', () => {
    const base = { a: 0.3, r: 0.9, t: 2 };
    const a1 = A.areaNumeric({ ...base, b: 0, cx: 0, cy: 0 });
    const a2 = A.areaNumeric({ ...base, b: 1.7, cx: -1.5, cy: 2 });
    close(a1, a2, 1e-7 * a1);   // só o erro do RK4 (h = 0,01), que cresce com |a + ib|
  }],
  ['rotação pura leva o ponto (1, 0) para (cos bt, sin bt)', () => {
    const b = 1.3, t = 2;
    const states = A.transportSteps({ a: 0, b }, [[1, 0]], t);
    const p = A.stateAt({ a: 0, b }, states, t)[0];
    close(p[0], Math.cos(b * t), 1e-9); close(p[1], Math.sin(b * t), 1e-9);
  }],
  ['estado em t fora da grade de passos usa passo parcial', () => {
    const prm = { a: -0.4, b: 0.8 }, t = 1.2345;
    const states = A.transportSteps(prm, [[1, 1]], 3);
    const p = A.stateAt(prm, states, t)[0];
    const s = Math.exp(prm.a * t), c = Math.cos(prm.b * t), sn = Math.sin(prm.b * t);
    close(p[0], s * (c - sn), 1e-9); close(p[1], s * (sn + c), 1e-9);
  }],
  ['div e rot numéricos batem com 2a e 2b', () => {
    const F = P.field(['a*x - b*y', 'b*x + a*y'], { params: ['a', 'b'] });
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [0, 0], [-0.37, 1.3]]) {
      const f = p => F(p, { a, b });
      close(N.div(f, [0.7, -1.2]), 2 * a, 1e-8);
      close(N.curl2(f, [0.7, -1.2]), 2 * b, 1e-8);
    }
  }],
  ['classificação das trajetórias', () => {
    assert.equal(A.classify(0, 0).tipo, 'Campo nulo');
    assert.equal(A.classify(0, 1).tipo, 'Centro');
    assert.equal(A.classify(0, -1).tipo, 'Centro');
    assert.match(A.classify(0, -1).texto, /horário/);
    assert.equal(A.classify(1, 0).tipo, 'Nó estrela');
    assert.match(A.classify(-1, 0).texto, /sorvedouro/);
    assert.equal(A.classify(1, 1).tipo, 'Espiral (foco)');
    assert.match(A.classify(-0.37, 1.3).texto, /anti-horário/);
  }],
  ['expressão sem "+ −" nem "1x"', () => {
    assert.equal(A.expression(1, 0), 'F(x, y) = (x, y)');
    assert.equal(A.expression(0, 1), 'F(x, y) = (−y, x)');
    assert.equal(A.expression(1, 1), 'F(x, y) = (x − y, x + y)');
    assert.equal(A.expression(0, 0), 'F(x, y) = (0, 0)');
    assert.equal(A.expression(-0.37, 1.3), 'F(x, y) = (−0,37x − 1,3y; 1,3x − 0,37y)');
  }]
];

let pass = 0;
for (const [name, run] of tests) {
  try { run(); pass++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${pass}/${tests.length} testes da atividade 1 passaram.`);
if (pass !== tests.length) process.exit(1);
