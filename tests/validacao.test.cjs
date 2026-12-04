// Testes de 13-validacao.js. Rodar com: node tests/validacao.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { makeDoc } = require('./helpers/fake-dom.cjs');

const context = { window: {}, Math };
for (const f of ['01-core.js', '12-numerico.js', '13-validacao.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js', f), 'utf8'), context);
}
const { atlasCore: C, atlasNum: N, atlasValid: V } = context.window;
const PI = Math.PI;

/* Exemplo de uso real (atividade 1): disco de raio r transportado por
 * F = (ax − by, bx + ay) durante t. Analítico: πr²·e^(2at). Numérico: área
 * do polígono da fronteira transportada por RK4. Um não usa o outro. */
function discArea({ a, b, r, t }) {
  const F = ([x, y]) => [a * x - b * y, b * x + a * y];
  const steps = 200, h = t / steps, n = 400;
  const pts = Array.from({ length: n }, (_, k) => {
    let p = [r * Math.cos(2 * PI * k / n), r * Math.sin(2 * PI * k / n)];
    for (let s = 0; s < steps; s++) p = C.rk4(F, p, h);
    return p;
  });
  return N.polygonArea(pts);
}
const disc = {
  title: 'Campos parametrizados em ℝ²',
  cases: [
    { id: 'rot', label: 'Rotação pura', params: { a: 0, b: 1, r: 1, t: 2 }, analytic: p => PI * p.r ** 2 * Math.exp(2 * p.a * p.t), run: discArea, tol: { rel: 1e-4 } },
    { id: 'exp', label: 'Expansão', params: { a: 1, b: 0, r: 1, t: 1 }, analytic: p => PI * p.r ** 2 * Math.exp(2 * p.a * p.t), run: discArea, tol: { rel: 1e-4 } },
    { id: 'ined', label: 'Parâmetros não inteiros', params: { a: -0.37, b: 1.3, r: 0.8, t: 1.5 }, analytic: p => PI * p.r ** 2 * Math.exp(2 * p.a * p.t), run: discArea, tol: { rel: 1e-4 }, inedito: true, note: 'Polígono de 400 lados: erro relativo ≈ 4e-5 vindo da fronteira.' }
  ]
};

const vortex = ([x, y]) => [-y / (x * x + y * y), x / (x * x + y * y)];
const circle = (R, c = [0, 0]) => ({ a: 0, b: 2 * PI, at: t => [c[0] + R * Math.cos(t), c[1] + R * Math.sin(t)], d: t => [-R * Math.sin(t), R * Math.cos(t)] });

const tests = [
  ['compare: tolerância absoluta e relativa', () => {
    assert.equal(V.compare(1, 1 + 5e-7).pass, true);
    assert.equal(V.compare(1, 1 + 5e-6).pass, false);
    assert.equal(V.compare(1000, 1000.5, { rel: 1e-3 }).pass, true);
    assert.equal(V.compare(1000, 1000.5, 0.1).pass, false);
    const r = V.compare(2, { value: null, status: 'singular', message: 'x' });
    assert.equal(r.pass, false); assert.equal(r.status, 'singular');
    assert.equal(V.compare(2, Infinity).status, 'indefinido');
  }],
  ['caso real: área do disco transportado', () => {
    V.define('1', disc);
    const rows = V.run('1');
    rows.forEach(r => assert.equal(r.status, 'passa', `${r.label}: erro ${r.sides[0].err}`));
    assert.ok(rows[0].sides[0].err > 0);   // numérico de verdade, não cópia do analítico
  }],
  ['caso que espera singularidade', () => {
    V.define('4', {
      cases: [
        { id: 'volta', label: 'Laço em volta da origem', params: { R: 0.5 }, analytic: 2 * PI, run: p => N.lineWork(vortex, circle(p.R), { singular: [[0, 0]] }), inedito: true },
        { id: 'pela', label: 'Laço pela singularidade', params: { R: 1 }, expect: 'singular', run: p => N.lineWork(vortex, circle(p.R, [p.R, 0]), { singular: [[0, 0]] }) },
        { id: 'falso', label: 'Laço fora da origem', params: { R: 1 }, expect: 'singular', run: p => N.lineWork(vortex, circle(p.R, [3, 0]), { singular: [[0, 0]] }) }
      ]
    });
    const [a, b, c] = V.run('4');
    assert.equal(a.status, 'passa');
    assert.equal(b.status, 'passa'); assert.equal(b.sides[0].status, 'singular');
    assert.equal(c.status, 'falha');     // esperava singular e veio ok
  }],
  ['teorema: vários lados comparados com o analítico e entre si', () => {
    // Green para (−y, x) no disco de raio R: circulação = ∬ 2 dA = 2πR²
    V.define('7', {
      cases: [{
        id: 'disco', label: 'Disco', params: { R: 1.3 }, analytic: p => 2 * PI * p.R ** 2,
        run: p => ({
          linha: N.lineWork(([x, y]) => [-y, x], circle(p.R)),
          area: N.integrate2((r, th) => 2 * r, [0, p.R, 0, 2 * PI])
        })
      }, {
        id: 'errado', label: 'Lado com erro', params: { R: 1 }, analytic: 2 * PI,
        run: () => ({ linha: 2 * PI, area: 2 * PI + 0.01 })
      }]
    });
    const [ok, bad] = V.run('7');
    assert.equal(ok.status, 'passa');
    assert.deepEqual([...ok.sides.map(s => s.name)], ['linha', 'area']);
    assert.ok(ok.spread < 1e-9);
    assert.equal(bad.status, 'falha');
    assert.ok(Math.abs(bad.spread - 0.01) < 1e-12);
  }],
  ['erro dentro de run vira linha de erro, sem derrubar a tabela', () => {
    V.define('9', { cases: [
      { id: 'boom', label: 'Quebra', params: {}, analytic: 1, run: () => { throw Error('campo inválido'); } },
      { id: 'nan', label: 'Analítico infinito', params: { R: 0 }, analytic: p => 1 / p.R, run: () => 1 }
    ] });
    const [a, b] = V.run('9');
    assert.equal(a.status, 'erro'); assert.match(a.message, /campo inválido/);
    assert.equal(b.status, 'erro'); assert.match(b.message, /analítico não é finito/);
  }],
  ['parâmetros não numéricos (ex.: tipo do campo) aparecem como texto', () => {
    assert.equal(V.formatParams({ kind: 'F', a: 0.5, ok: true }), 'kind = F, a = 0.5, ok = true');
  }],
  ['define recusa caso mal formado', () => {
    assert.throws(() => V.define('x', { cases: [{ id: 'a', run: () => 1 }] }), /analytic ou expect/);
    assert.throws(() => V.define('x', { cases: [{ id: 'a', analytic: 1 }] }), /falta run/);
    assert.throws(() => V.define('x', { cases: [{ id: 'a', analytic: 1, run: () => 1 }, { id: 'a', analytic: 1, run: () => 1 }] }), /repetido/);
    assert.throws(() => V.run('nada'), /não tem casos/);
  }],
  ['cobertura do requisito: 2 casos e 1 inédito', () => {
    const cov = Object.fromEntries(V.coverage().map(c => [c.activity, c]));
    assert.equal(cov['1'].ok, true);
    assert.equal(cov['4'].ok, true);
    assert.equal(cov['7'].ok, false);   // sem caso inédito
    assert.equal(cov['7'].inedito, 0);
  }],
  ['exportação Markdown e CSV', () => {
    const md = V.exportMarkdown(V.run('1'));
    const lines = md.split('\n');
    assert.equal(lines.length, 2 + 3);
    assert.match(lines[0], /\| Atividade \| Caso \|/);
    assert.match(lines[4], /Parâmetros não inteiros \| a = -0\.37, b = 1\.3, r = 0\.8, t = 1\.5 \| sim \|/);
    assert.match(lines[4], /\| passa \|/);
    const csv = V.exportCSV(V.run('4'));
    assert.match(csv.split('\n')[0], /^atividade;caso;/);
    assert.match(csv, /"espera singular"/);
    assert.equal(V.exportMarkdown().split('\n').length, 2 + 3 + 3 + 2 + 2);
  }],
  ['tabela na tela: linhas, aplicar e parâmetros atuais', () => {
    const doc = makeDoc();
    let applied = null, cur = { a: 0.21, b: -0.4, r: 1.7, t: 0.9 };
    const t = V.table(doc.body, '1', { onApply: p => { applied = p; }, current: () => cur, currentCase: 'ined' });
    const tbody = doc.body.find('av-valid-table').children[1];
    const rows = tbody.children.filter(r => r.className.includes('av-row'));
    assert.equal(rows.length, 4);
    assert.ok(rows[3].className.includes('av-current'));
    assert.equal(rows[3].children[0].textContent, 'Parâmetros atuais');
    assert.ok(rows[3].className.includes('av-passa'));
    assert.match(doc.body.find('av-valid-summary').textContent, /^3 de 3 casos passam\.$/);
    rows[2].find('av-apply').fire('click');
    assert.deepEqual({ ...applied }, { a: -0.37, b: 1.3, r: 0.8, t: 1.5 });
    cur = { a: 0.5, b: 0, r: 1, t: 1 };
    const out = t.refresh();
    assert.deepEqual({ ...out.at(-1).params }, cur);
    t.destroy();
    assert.equal(doc.body.children.length, 0);
  }],
  ['tabela avisa quando falta caso inédito', () => {
    const doc = makeDoc();
    V.table(doc.body, '7');
    assert.match(doc.body.find('av-valid-summary').textContent, /falta um caso com parâmetro inédito/);
  }]
];

let pass = 0;
for (const [name, run] of tests) {
  try { run(); pass++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${pass}/${tests.length} testes de validação passaram.`);
if (pass !== tests.length) process.exit(1);
