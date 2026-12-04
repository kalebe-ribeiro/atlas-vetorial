// Exemplos próprios (planar e espacial). Rodar com: node tests/exemplos.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {}, Math };
for (const f of ['01-core.js', '11-parametros.js', '12-numerico.js', '13-validacao.js', 'atividades/10-exemplos-proprios.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', f), 'utf8'), context);
}
const { atlasValid: V, atlasExemplos: E, atlasNum: N } = context.window;
const PI = Math.PI;
const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b} (tol ${tol})`);

const tests = [
  ['casos dos dois exemplos passam na tabela', () => {
    for (const id of ['E1', 'E2']) for (const r of V.run(id)) assert.equal(r.status, 'passa', `${id} ${r.label}: ${r.message || (r.sides[0] && r.sides[0].err)}`);
  }],
  ['Magnus: div e rot nulos fora do cilindro; velocidade ao longe → (U, 0)', () => {
    const F = E.magnus({ U: 1.2, R: 0.9, G: -4 });
    for (const p of [[1.5, 0.3], [-2, 1], [0.2, -1.4]]) { close(N.div(F, p), 0, 1e-7); close(N.curl2(F, p), 0, 1e-7); }
    const far = F([4000, 3000]);   // termo do vórtice ~ Γ/(2πr) close(far[0], 1.2, 1e-3); close(far[1], 0, 1e-3);
  }],
  ['Magnus: sem estagnação na parede quando |Γ| > 4πUR; força horizontal 0', () => {
    assert.equal(E.stagnation({ U: 0.5, R: 1, G: 10 }).length, 0);
    assert.equal(E.stagnation({ U: 1, R: 1, G: 0 }).length, 2);
    close(E.force({ U: 1, R: 1, G: 4 })[0], 0, 1e-9);
  }],
  ['tornado: campo regular no eixo e div 0', () => {
    const T = E.tornado({ G: 5, a: 0.5, W: 1 });
    const v = T([1e-9, 0, 0]); assert.ok(v.every(Number.isFinite));
    for (const p of [[0, 0, 0], [0.1, 0.2, 1], [1.3, -0.7, -0.4]]) close(N.div(T, p), 0, 1e-6);
  }],
  ['tornado: circulação não depende da altura', () => {
    const p = { G: 3, a: 0.7, W: 2 };
    const c = z => E.stokesTornado(p, 0.5, z).borda.value;
    close(c(-1), c(1.3), 1e-12);
  }]
];

let pass = 0;
for (const [name, run] of tests) {
  try { run(); pass++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${pass}/${tests.length} testes dos exemplos próprios passaram.`);
if (pass !== tests.length) process.exit(1);
