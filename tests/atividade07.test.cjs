// Atividade 7: Green, circulação e fluxo. Rodar com: node tests/atividade07.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {}, Math };
for (const f of ['01-core.js', '11-parametros.js', '12-numerico.js', '13-validacao.js', 'atividades/07-green.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', f), 'utf8'), context);
}
const { atlasValid: V, atlasAtividade7: A, atlasNum: N } = context.window;
const PI = Math.PI;
const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b} (tol ${tol})`);

const tests = [
  ['casos de referência passam na tabela', () => {
    const rows = V.run('7');
    assert.equal(rows.length, 10);
    for (const r of rows) assert.equal(r.status, 'passa', `${r.label}: ${r.message || (r.sides[0] && r.sides[0].err)}`);
    assert.equal(V.coverage().find(c => c.activity === '7').ok, true);
  }],
  ['casos de teorema comparam dois lados independentes', () => {
    const row = V.run('7').find(r => r.id === 'circ');
    assert.deepEqual([...row.sides.map(s => s.name)], ['fronteira', 'interior']);
    assert.ok(row.spread < 1e-8);
  }],
  ['arcos e raios: sentido e comprimento', () => {
    const c = [0.3, -0.2];
    close(N.length(A.arc(c, 2, 0, PI)).value, 2 * PI, 1e-10);
    close(N.length(A.ray(c, 1, 0.5, 1.5)).value, 1, 1e-12);
    // anti-horário dá circulação positiva para (−y, x) em torno do próprio centro
    const F = p => [-(p[1] - c[1]), p[0] - c[0]];
    close(N.lineWork(F, A.arc(c, 1, 0, 2 * PI)).value, 2 * PI, 1e-10);
    close(N.lineWork(F, A.arc(c, 1, 2 * PI, 0)).value, -2 * PI, 1e-10);
  }],
  ['fluxo usa normal exterior: campo radial dá 2πR² no disco', () => {
    const b = A.boundary('Fab', { a: 1, b: 0 }, { c: [0.4, 0.1], r: 0, R: 0.9 });
    close(b.flux.value, 2 * PI * 0.81, 1e-10); close(b.circ.value, 0, 1e-10);
  }],
  ['anel: no interno horário o fluxo de F radial é negativo (ν aponta para a origem)', () => {
    const b = A.boundary('Fab', { a: 1, b: 0 }, { c: [0, 0], r: 0.5, R: 1 });
    close(b.innerFlux.value, -2 * PI * 0.25, 1e-10);
    close(b.flux.value, 2 * PI * (1 - 0.25), 1e-10);
  }],
  ['anel com G: termos 2π do vórtice se cancelam', () => {
    const b = A.boundary('G', {}, { c: [0, 0], r: 0.4, R: 1.3 });
    close(b.outerCirc.value + b.innerCirc.value, 2 * PI * (1.69 - 0.16), 1e-9);
    close(b.outerCirc.value - 2 * PI * 1.69, 2 * PI, 1e-9);
  }],
  ['células: soma independe da subdivisão', () => {
    const reg = { c: [0.1, 0], r: 0, R: 1 };
    for (const [nr, nt] of [[1, 1], [2, 3], [4, 12]]) close(A.cells('Fab', { a: -0.4, b: 0.6 }, reg, nr, nt).sum, 2 * 0.6 * PI, 1e-9);
    const ann = A.cells('G', {}, { c: [0, 0], r: 0.5, R: 1.5 }, 2, 6);
    close(ann.sum, 2 * PI * (2.25 - 0.25), 1e-9);
    assert.equal(ann.internal, 2 * 6 + 1 * 6);
  }],
  ['disco com a origem: fronteira finita, interior singular', () => {
    const reg = { c: [0.2, 0], r: 0, R: 1 };
    close(A.boundary('G', {}, reg).circ.value, 2 * PI + 2 * PI, 1e-9);
    assert.equal(A.interior('G', {}, reg).curl.status, 'singular');
    assert.equal(A.boundary('G', {}, { c: [1, 0], r: 0, R: 1 }).circ.status, 'singular');
  }]
];

let pass = 0;
for (const [name, run] of tests) {
  try { run(); pass++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${pass}/${tests.length} testes da atividade 7 passaram.`);
if (pass !== tests.length) process.exit(1);
