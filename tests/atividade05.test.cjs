// Atividade 5: divergente, rotacional e limite local. Rodar com: node tests/atividade05.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {}, Math };
for (const f of ['01-core.js', '11-parametros.js', '12-numerico.js', '13-validacao.js', 'atividades/05-operadores.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', f), 'utf8'), context);
}
const { atlasValid: V, atlasAtividade5: A } = context.window;
const PI = Math.PI;
const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b} (tol ${tol})`);

const tests = [
  ['casos de referência passam na tabela', () => {
    const rows = V.run('5');
    assert.equal(rows.length, 10);
    for (const r of rows) assert.equal(r.status, 'passa', `${r.label}: ${r.message || r.sides[0].err}`);
    assert.equal(V.coverage().find(c => c.activity === '5').ok, true);
  }],
  ['F_{a,b,s}: quocientes exatos 2a e 2b para qualquer raio; s não entra', () => {
    for (const [a, b, s] of [[0.3, -0.7, 0], [0.3, -0.7, 0.9], [-1, 2, -0.5]]) for (const r of [1, 0.1, 0.003]) {
      const q = A.quotients('Fabs', { a, b, s }, [0.4, -1.1], r);
      close(q.flux, 2 * a, 1e-9); close(q.circ, 2 * b, 1e-9);
    }
  }],
  ['F₁ e F₂: erro 3r²/4 e ordem 2 ao dividir o raio', () => {
    const c = [0.8, -0.4], conv = A.convergence('F1', {}, c, 0.4, 5);
    for (const row of conv) close(row.flux, 3 * c[0] ** 2 + 3 * row.r ** 2 / 4, 1e-10);
    close(A.order(conv[0].errFlux, conv[1].errFlux), 2, 1e-4);
    const conv2 = A.convergence('F2', {}, c, 0.4, 3);
    for (const row of conv2) { close(row.circ, 3 * c[0] ** 2 + 3 * row.r ** 2 / 4, 1e-10); close(row.flux, 0, 1e-12); }
  }],
  ['ordem é null quando o erro já é ruído (campo linear)', () => {
    const conv = A.convergence('Fabs', { a: 1, b: 1, s: 0 }, [0.5, 0.5], 0.5, 2);
    assert.equal(A.order(conv[0].errFlux, conv[1].errFlux), null);
  }],
  ['cisalhamento: rotor ideal gira −t/2, região não gira como ele', () => {
    const st = A.transportRun('cis', {}, [0, 1], 0.5, 2);
    close(st.at(-1).angle, -1, 1e-9);
    close(st.at(-1).ctr[0], 2, 1e-9); close(st.at(-1).ctr[1], 1, 1e-12);   // x = x₀ + y₀t
    close(A.areaOf(st.at(-1).pts) / A.areaOf(st[0].pts), 1, 1e-9);
    const turn = A.markAngle(st.at(-1)) - A.markAngle(st[0]);
    assert.ok(Math.abs(turn - st.at(-1).angle) > 0.3, 'raio marcado acompanhou o rotor');
  }],
  ['rotação pura: região e rotor giram juntos (bt)', () => {
    const st = A.transportRun('Fabs', { a: 0, b: 1, s: 0 }, [1, 0], 0.4, 1);
    close(st.at(-1).angle, 1, 1e-9);
    close(A.markAngle(st.at(-1)) - A.markAngle(st[0]), 1, 1e-9);
  }],
  ['vórtice fora da origem: rotor não gira, partículas orbitam', () => {
    const st = A.transportRun('vortice', {}, [2, 0], 0.3, 2);
    close(st.at(-1).angle, 0, 1e-8);
    close(Math.hypot(...st.at(-1).ctr), 2, 1e-7);
    close(Math.atan2(st.at(-1).ctr[1], st.at(-1).ctr[0]), 2 / 4, 1e-7);   // ω = 1/ρ²
  }],
  ['vórtice: circulação 2π com a origem dentro, 0 fora, singular pela origem', () => {
    close(A.quotients('vortice', {}, [0.3, 0.2], 1).circTotal, 2 * PI, 1e-9);
    close(A.quotients('vortice', {}, [0.3, 0.2], 0.1).circTotal, 0, 1e-12);
    assert.equal(A.quotients('vortice', {}, [1, 0], 1).status, 'singular');
  }],
  ['campo desconhecido vira erro', () => { assert.throws(() => A.fieldOf('xyz'), /Campo desconhecido/); }]
];

let pass = 0;
for (const [name, run] of tests) {
  try { run(); pass++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${pass}/${tests.length} testes da atividade 5 passaram.`);
if (pass !== tests.length) process.exit(1);
