// Atividade 2: campos espaciais e eixo de rotação. Rodar com: node tests/atividade02.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {}, Math };
for (const f of ['01-core.js', '11-parametros.js', '12-numerico.js', '13-validacao.js', 'atividades/02-campos-3d.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', f), 'utf8'), context);
}
const { atlasValid: V, atlasAtividade2: A, atlasNum: N } = context.window;
const PI = Math.PI;
const close = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b} (tol ${tol})`);

const tests = [
  ['casos de referência passam na tabela', () => {
    const rows = V.run('2');
    assert.equal(rows.length, 10);
    for (const r of rows) assert.equal(r.status, 'passa', `${r.label}: ${r.message || r.sides[0].err}`);
    assert.equal(V.coverage().find(c => c.activity === '2').ok, true);
  }],
  ['malha fechada e orientada para fora (volume positivo, converge para 4πr³/3)', () => {
    const coarse = A.sphereMesh([0, 0, 0], 1, 24, 12), fine = A.sphereMesh([0, 0, 0], 1, 192, 96);
    const vc = A.meshVolume(coarse.v, coarse.tri), vf = A.meshVolume(fine.v, fine.tri);
    assert.ok(vc > 0 && vc < vf && vf < 4 * PI / 3);
    close(vf, 4 * PI / 3, 2e-3);
    // cada aresta aparece exatamente duas vezes, com sentidos opostos
    const edges = new Map();
    for (const [i, j, k] of coarse.tri) for (const [a, b] of [[i, j], [j, k], [k, i]]) edges.set(a + ',' + b, (edges.get(a + ',' + b) || 0) + 1);
    for (const [key, n] of edges) { assert.equal(n, 1, key); const [a, b] = key.split(','); assert.ok(edges.has(b + ',' + a), 'aresta sem par ' + key); }
  }],
  ['volume não depende do centro (translação)', () => {
    const m = A.sphereMesh([2, -1, 3], 1, 24, 12), m0 = A.sphereMesh([0, 0, 0], 1, 24, 12);
    close(A.meshVolume(m.v, m.tri), A.meshVolume(m0.v, m0.tri), 1e-12);
  }],
  ['razão V(t)/V₀ da malha bate com e^((2a+c)t) mesmo em malha grossa', () => {
    const cfg = { kind: 'F', a: 0.4, b: 1.2, c: -0.5, t: 1.3 };
    const m = A.sphereMesh([0.5, 0, 0.3], 0.8, 24, 12);
    const ratio = A.meshVolume(A.transport(A.fieldOf(cfg), m.v, cfg.t), m.tri) / A.meshVolume(m.v, m.tri);
    close(ratio, Math.exp((2 * cfg.a + cfg.c) * cfg.t), 1e-6);   // linear: elipsoide inscrito escala igual
  }],
  ['(x, y, −2z): área planar cresce, volume se conserva', () => {
    const cfg = { kind: 'F', a: 1, b: 0, c: -2, t: 1 };
    const m = A.sphereMesh([0, 0, 0], 1, 24, 12);
    const out = A.transport(A.fieldOf(cfg), m.v, 1);
    close(A.meshVolume(out, m.tri) / A.meshVolume(m.v, m.tri), 1, 1e-6);
    close(Math.hypot(out[13][0], out[13][1]) / Math.hypot(m.v[13][0], m.v[13][1]), Math.E, 1e-6);
  }],
  ['div e rot de F e G', () => {
    for (const [a, b, c] of [[1, 0, 1], [-1, 0, -1], [1, 0, -2], [0.3, -0.8, -0.45]]) {
      const f = A.fieldOf({ kind: 'F', a, b, c }), p = [0.4, -0.2, 0.7];
      close(N.div(f, p), 2 * a + c, 1e-7);
      const r = N.curl3(f, p); close(r[0], 0, 1e-7); close(r[1], 0, 1e-7); close(r[2], 2 * b, 1e-7);
    }
    for (const w of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1], [0.4, -1.1, 0.7]]) {
      const g = A.fieldOf({ kind: 'G', alpha: w[0], beta: w[1], gamma: w[2] }), p = [1.1, 0.3, -0.6];
      close(N.div(g, p), 0, 1e-7);
      N.curl3(g, p).forEach((x, i) => close(x, 2 * w[i], 1e-7));
    }
    const h = A.fieldOf({ kind: 'livre', src: ['-y', 'x', '1'] });
    close(N.div(h, [1, 2, 3]), 0, 1e-7);
    N.curl3(h, [1, 2, 3]).forEach((x, i) => close(x, [0, 0, 2][i], 1e-7));
  }],
  ['eixo: direção ω/|ω|, velocidade |ω|; ω = 0 sem eixo', () => {
    const ax = A.axisOf([2, 2, 2]);
    ax.dir.forEach(x => close(x, 1 / Math.sqrt(3), 1e-12));
    close(ax.omega, Math.sqrt(3), 1e-12);
    assert.equal(A.axisOf([0, 0, 0]), null);
    assert.equal(A.axisOf([1e-12, 0, 0]), null);
  }],
  ['rotação em torno de (1, 1, 1) fixa pontos do eixo e gira o resto', () => {
    const g = A.fieldOf({ kind: 'G', alpha: 1, beta: 1, gamma: 1 });
    const [p, q] = A.transport(g, [[0.7, 0.7, 0.7], [1, 0, 0]], 1);
    p.forEach(x => close(x, 0.7, 1e-12));
    close(Math.hypot(...q), 1, 1e-8);                       // distância à origem preservada
    close(q[0] + q[1] + q[2], 1, 1e-8);                     // projeção no eixo preservada
  }],
  ['expressão de F sem "+ −", "1x" nem "0y"', () => {
    assert.equal(A.expressionF(1, 0, 1), 'F(x, y, z) = (x, y, z)');
    assert.equal(A.expressionF(0, 1, 0), 'F(x, y, z) = (−y, x, 0)');
    assert.equal(A.expressionF(0.2, 1, -0.3), 'F(x, y, z) = (0,2x − y; x + 0,2y; −0,3z)');
    assert.equal(A.expressionF(-1, -0.5, -2), 'F(x, y, z) = (−x + 0,5y; −0,5x − y; −2z)');
  }],
  ['expressão inválida vira erro', () => {
    assert.throws(() => A.fieldOf({ kind: 'livre', src: ['x', 'k', '1'] }), /Nome desconhecido "k"/);
  }]
];

let pass = 0;
for (const [name, run] of tests) {
  try { run(); pass++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${pass}/${tests.length} testes da atividade 2 passaram.`);
if (pass !== tests.length) process.exit(1);
