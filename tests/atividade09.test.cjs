// Atividade 9: Gauss, fluxo e cavidades. Rodar com: node tests/atividade09.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {}, Math };
for (const f of ['01-core.js', '11-parametros.js', '12-numerico.js', '13-validacao.js', 'atividades/09-gauss.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', f), 'utf8'), context);
}
const { atlasValid: V, atlasAtividade9: A, atlasNum: N } = context.window;
const PI = Math.PI;
const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b} (tol ${tol})`);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const tests = [
  ['casos de referência passam na tabela', () => {
    const rows = V.run('9');
    assert.equal(rows.length, 11);
    for (const r of rows) assert.equal(r.status, 'passa', `${r.label}: ${r.message || (r.sides[0] && r.sides[0].err)}`);
    assert.equal(V.coverage().find(c => c.activity === '9').ok, true);
  }],
  ['esfera: Xθ × Xφ aponta para fora; meio-plano: Xρ × Xθ = ρ e_φ', () => {
    const S = A.sphere(1.3);
    for (const [t, f] of [[0.4, 1], [2, 4], [1.57, 0.2]]) {
      const fr = N.frame(S, t, f), p = S.at(t, f);
      assert.ok(dot(fr.n, p) > 0); close(fr.dA, 1.69 * Math.sin(t), 1e-12);
    }
    const H = A.halfPlane(0.7, 0.2, 1), fr = N.frame(H, 0.5, 1.1);
    fr.n.forEach((x, i) => close(x, [-Math.sin(0.7), Math.cos(0.7), 0][i], 1e-12));
  }],
  ['normal da cavidade aponta para a origem (fluxo de r̂ na interna é −área)', () => {
    const s = A.surfaceSide('F', { a: 1, b: 1, c: 1 }, { r1: 0.5, r2: 1 }, 30);
    close(s.inner.value, -3 * (4 / 3) * PI * 0.125, 1e-9);  // ∯ (x,y,z)·(−r̂) = −r·4πr² = −4πr³
    close(s.outer.value, 4 * PI, 1e-9);
  }],
  ['fronteira e volume concordam para campos lineares aleatórios', () => {
    for (const [a, b, c, r1, r2] of [[0.3, -1.1, 0.5, 0.2, 0.9], [2, 0, -0.7, 0, 1.6]]) {
      const s = A.surfaceSide('F', { a, b, c }, { r1, r2 }, 30).total.value, v = A.volumeSide('F', { a, b, c }, { r1, r2 }).value;
      close(s, v, 1e-9); close(s, (a + b + c) * (4 / 3) * PI * (r2 ** 3 - r1 ** 3), 1e-9);
    }
  }],
  ['volume de campo não linear (independente): F = (x³, 0, 0)', () => {
    // ∭ 3x² dV na bola de raio R = 4πR⁵/5
    const F = { name: 'F' };
    const v = N.integrate3((r, t, f) => 3 * (r * Math.sin(t) * Math.cos(f)) ** 2 * r * r * Math.sin(t), [0, 1, 0, PI, 0, 2 * PI], { n: 20 }).value;
    close(v, 4 * PI / 5, 1e-8);   // 20 nós de Gauss por dimensão
    assert.ok(F);
  }],
  ['cunhas: soma igual à fronteira para qualquer número; faces internas se cancelam', () => {
    const reg = { r1: 0.3, r2: 1.1 }, p = { a: 0.4, b: 1.5, c: -0.2 };
    const total = A.surfaceSide('F', p, reg, 30).total.value;
    for (const k of [1, 2, 3, 7]) close(A.wedges('F', p, reg, k, 16).sum, total, 1e-8);   // cunhas com 20 nós por dimensão
    const w = A.wedges('F', p, reg, 4, 16).wedges;
    for (let j = 0; j < 4; j++) close(w[j].faces.fim + w[(j + 1) % 4].faces.inicio, 0, 1e-12);
  }],
  ['G: fluxo 4π em qualquer esfera centrada; bola com a origem é singular no volume', () => {
    for (const R of [0.3, 1, 2.7]) close(A.surfaceSide('G', {}, { r1: 0, r2: R }, 30).total.value, 4 * PI, 1e-9);
    assert.equal(A.volumeSide('G', {}, { r1: 0, r2: 1 }).status, 'singular');
    close(A.volumeSide('G', {}, { r1: 0.5, r2: 1 }).value, 0, 1e-6);
  }],
  ['campo constante: F·n troca de sinal mas fluxo é 0', () => {
    const p = { a: 1, b: 0.5, c: -0.3 };
    close(A.surfaceSide('const', p, { r1: 0, r2: 0.8 }, 30).total.value, 0, 1e-12);
    assert.ok(A.positivePart('const', p, 0.8).value > 0.5);
  }]
];

let pass = 0;
for (const [name, run] of tests) {
  try { run(); pass++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${pass}/${tests.length} testes da atividade 9 passaram.`);
if (pass !== tests.length) process.exit(1);
