// Atividade 3: integrais de linha e trabalho. Rodar com: node tests/atividade03.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {}, Math };
for (const f of ['01-core.js', '11-parametros.js', '12-numerico.js', '13-validacao.js', 'atividades/03-integrais-linha.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', f), 'utf8'), context);
}
const { atlasValid: V, atlasAtividade3: A, atlasNum: N } = context.window;
const PI = Math.PI;
const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b} (tol ${tol})`);

const tests = [
  ['casos de referência passam na tabela', () => {
    const rows = V.run('3');
    assert.equal(rows.length, 8);
    for (const r of rows) assert.equal(r.status, 'passa', `${r.label}: ${r.message || r.sides[0].err}`);
    assert.equal(V.coverage().find(c => c.activity === '3').ok, true);
  }],
  ['valor da parábola confere com a regra do trapézio fina (independente)', () => {
    const n = 200000; let s = 0;
    for (let k = 0; k <= n; k++) { const t = k / n, w = k === 0 || k === n ? 0.5 : 1; s += w * (t * t - 0.5) * Math.sqrt(1 + 4 * t * t); }
    close(s / n, A.parabolaExact, 1e-9);
    close(A.parabolaExact, -0.133134, 1e-6);
  }],
  ['velocidades: γ₁ constante, γ₂ = 4πRt', () => {
    const R = 1.3, g1 = A.curveOf('g1', R), g2 = A.curveOf('g2', R);
    for (const t of [0, 0.3, 0.9]) {
      close(Math.hypot(...N.velocity(g1, t)), 2 * PI * R, 1e-12);
      close(Math.hypot(...N.velocity(g2, t)), 4 * PI * R * t, 1e-12);
    }
  }],
  ['as duas parametrizações dão o mesmo valor; inverter troca só a vetorial', () => {
    for (const [mode, src] of [['escalar', 'x^2 + y'], ['vetorial', ['-y', 'x*y']]]) {
      const a = A.integral({ kind: 'g1', R: 0.8, mode, src }).value;
      const b = A.integral({ kind: 'g2', R: 0.8, mode, src }).value;
      const inv = A.integral({ kind: 'g2', R: 0.8, mode, src, reversed: true }).value;
      close(a, b, 1e-9);
      close(inv, mode === 'escalar' ? a : -a, 1e-9);
    }
  }],
  ['série: f(γ) e f(γ)‖γ′‖ diferem em γ₂ e a acumulada termina no total', () => {
    const r = A.integral({ kind: 'g2', R: 1, mode: 'escalar', src: '1' }, { series: true, seriesN: 100 });
    const k = 25, t = r.series.t[k];
    close(r.series.local[k], 4 * PI * t, 1e-10);   // f = 1, então local = ‖γ′‖ ≠ f(γ) = 1
    close(r.series.acc.at(-1), r.value, 1e-10);
  }],
  ['cancelamento × perpendicularidade', () => {
    const c1 = A.curveOf('g1', 1);
    const local = F => t => { const p = c1.at(t), d = N.velocity(c1, t), v = F(p); return v[0] * d[0] + v[1] * d[1]; };
    const cte = A.parts(local(() => [1, 0])), rad = A.parts(local(p => p));
    assert.match(A.whyZero(0, cte.pos, cte.neg, 1), /cancelamento/);
    assert.match(A.whyZero(0, rad.pos, rad.neg, 1), /perpendicularidade/);
    assert.equal(A.whyZero(2 * PI, 2 * PI, 0, 1), null);
  }],
  ['expressão inválida vira erro de compilação', () => {
    assert.throws(() => A.integral({ kind: 'g1', R: 1, mode: 'escalar', src: 'x + k' }), /Nome desconhecido "k"/);
  }]
];

let pass = 0;
for (const [name, run] of tests) {
  try { run(); pass++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${pass}/${tests.length} testes da atividade 3 passaram.`);
if (pass !== tests.length) process.exit(1);
