// Atividade 4: potenciais, caminhos e singularidades. Rodar com: node tests/atividade04.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {}, Math };
for (const f of ['01-core.js', '11-parametros.js', '12-numerico.js', '13-validacao.js', 'atividades/04-conservativos.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', f), 'utf8'), context);
}
const { atlasValid: V, atlasAtividade4: A, atlasNum: N } = context.window;
const PI = Math.PI;
const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b} (tol ${tol})`);

const tests = [
  ['casos de referência passam na tabela', () => {
    const rows = V.run('4');
    assert.equal(rows.length, 11);
    for (const r of rows) assert.equal(r.status, 'passa', `${r.label}: ${r.message || (r.sides[0] && r.sides[0].err)}`);
    assert.equal(V.coverage().find(c => c.activity === '4').ok, true);
  }],
  ['rot F_λ = 2λ (numérico) em vários pontos', () => {
    for (const lam of [0, 1, -0.7]) for (const p of [[0.3, 0.4], [-1.2, 2]]) close(N.curl2(A.fieldF(lam), p), 2 * lam, 1e-8);
  }],
  ['λ = 0: trabalho igual em qualquer caminho, inclusive livre', () => {
    for (const src of [['2*t', 't^2'], ['2*t^3', 'sin(pi*t/2)'], ['2*t + sin(pi*t)', 't']]) close(A.work(0, 'livre', src).value, 4, 1e-9);
  }],
  ['trabalho é linear em λ e depende do caminho só pelo termo λ∫(x dy − y dx)', () => {
    for (const k of ['direto', 'poli1', 'poli2']) {
      const w0 = A.work(0, k).value, w1 = A.work(1, k).value, w2 = A.work(2, k).value;
      close(w2 - w1, w1 - w0, 1e-10);
    }
  }],
  ['caminho livre fora de A ou B é recusado', () => {
    assert.throws(() => A.pathOf('livre', ['t', 't']), /precisa ir de A = \(0, 0\) a B = \(2, 1\)/);
    assert.throws(() => A.pathOf('livre', ['2*t', 'k*t']), /Nome desconhecido "k"/);
  }],
  ['G: voltas com sinal e laço pela origem', () => {
    const r1 = A.circulationG([0.2, -0.1], 0.8, 3);
    close(r1.value, 6 * PI, 1e-9); assert.equal(r1.winding, 3);
    const r2 = A.circulationG([0.2, -0.1], 0.8, -1);
    close(r2.value, -2 * PI, 1e-9); assert.equal(r2.winding, -1);
    const r3 = A.circulationG([0, 0.5], 0.5, 1);
    assert.equal(r3.status, 'singular'); assert.equal(r3.value, null);
  }],
  ['G tem rot 0 fora da origem', () => {
    for (const p of [[1, 0], [-0.3, 0.2], [2, -3]]) close(N.curl2(A.fieldG, p), 0, 1e-6);
  }],
  ['θ é potencial local: laço fora da origem tem circulação 0', () => {
    close(A.circulationG([-1.5, 1.5], 1, 2).value, 0, 1e-10);
  }]
];

let pass = 0;
for (const [name, run] of tests) {
  try { run(); pass++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${pass}/${tests.length} testes da atividade 4 passaram.`);
if (pass !== tests.length) process.exit(1);
