// Testes de 11-parametros.js. Rodar com: node tests/parametros.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

/* DOM mínimo: só o que slider, group e clock usam. */
class FakeEl {
  constructor(doc, tag) {
    this.ownerDocument = doc; this.tagName = tag.toUpperCase();
    this.children = []; this.parent = null; this.attrs = {}; this.listeners = {};
    this.className = ''; this.textContent = ''; this.value = ''; this.hidden = false;
  }
  setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'value') this.value = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  removeAttribute(k) { delete this.attrs[k]; }
  appendChild(c) { c.parent = this; this.children.push(c); return c; }
  append(...cs) { cs.forEach(c => this.appendChild(c)); }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; } }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter(f => f !== fn); }
  fire(type) { (this.listeners[type] || []).forEach(fn => fn({ type, target: this })); }
  find(cls) {
    if (this.className.split(' ').includes(cls)) return this;
    for (const c of this.children) { const r = c.find(cls); if (r) return r; }
    return null;
  }
}
function makeDoc() {
  const frames = new Map();
  let nextId = 1;
  const win = {
    requestAnimationFrame(fn) { const id = nextId++; frames.set(id, fn); return id; },
    cancelAnimationFrame(id) { frames.delete(id); },
    /** Roda os quadros pendentes no instante `now` (ms). */
    flush(now) { const fns = [...frames.values()]; frames.clear(); fns.forEach(fn => fn(now)); },
    pending: () => frames.size
  };
  const doc = { defaultView: win, listeners: {} };
  doc.createElement = tag => new FakeEl(doc, tag);
  doc.addEventListener = FakeEl.prototype.addEventListener;
  doc.removeEventListener = FakeEl.prototype.removeEventListener;
  doc.body = new FakeEl(doc, 'body');
  return doc;
}

const context = { window: {}, Math };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/js/11-parametros.js'), 'utf8'), context);
const P = context.window.atlasParam;

const close = (a, b, tol = 1e-12) => assert.ok(Number.isFinite(a) && Math.abs(a - b) <= tol, `${a} != ${b}`);
const throwsParam = (fn, re) => assert.throws(fn, e => e.name === 'AtlasParamError' && (!re || re.test(e.message)), `esperava AtlasParamError ${re || ''}`);
const value = (src, ponto = [], params = {}, opts = {}) => P.compile(src, opts)(ponto, params);

const tests = [
  ['precedência e associatividade', () => {
    close(value('1+2*3'), 7);
    close(value('(1+2)*3'), 9);
    close(value('2^3^2'), 512);
    close(value('-2^2'), -4);
    close(value('2^-1'), 0.5);
    close(value('8/4/2'), 1);
    close(value('2**3'), 8);
    close(value('1.5e2 + .5'), 150.5);
  }],
  ['variáveis e parâmetros', () => {
    const f = P.compile('a*x - b*y', { params: ['a', 'b'] });
    close(f([2, 3], { a: 1, b: -0.5 }), 3.5);
    close(f([2, 3], { a: 0, b: 1 }), -3);
    close(value('t^2', [3], {}, { vars: ['t'] }), 9);
  }],
  ['letras gregas por símbolo ou por extenso', () => {
    const f = P.compile('λ*x + lambda', { vars: ['x'], params: ['lambda'] });
    close(f([2], { lambda: 3 }), 9);
    close(f([2], { 'λ': 3 }), 9);
    const g = P.compile('alpha + β', { vars: [], params: ['α', 'beta'] });
    close(g([], { alpha: 1, beta: 2 }), 3);
  }],
  ['funções e constantes do legado', () => {
    close(value('sin(pi/2) + cos(0)'), 2);
    close(value('π'), Math.PI);
    close(value('e'), Math.E);
    close(value('atan2(1, 1)'), Math.PI / 4);
    close(value('max(1, 5, 3) + min(2)'), 7);
    close(value('ln(e) + log10(100) + sqrt(16)'), 7);
    close(value('2·3 − 1'), 5);
  }],
  ['parâmetro tem prioridade sobre constante', () => {
    close(value('e', [], { e: 5 }, { params: ['e'] }), 5);
  }],
  ['nome desconhecido é erro, nunca zero', () => {
    throwsParam(() => P.compile('a*x'), /Nome desconhecido "a"/);
    throwsParam(() => P.compile('x + foo(1)'), /Função desconhecida "foo"/);
    throwsParam(() => P.compile('sin + 1'), /é uma função/);
  }],
  ['erros de sintaxe com posição', () => {
    throwsParam(() => P.compile('2x'), /Falta "\*"/);
    throwsParam(() => P.compile('x y'), /Falta um operador/);
    throwsParam(() => P.compile('(x+1'), /Falta "\)"/);
    throwsParam(() => P.compile('x+'), /Esperava/);
    throwsParam(() => P.compile('x)'), /Sobrou/);
    throwsParam(() => P.compile(''), /vazia/);
    throwsParam(() => P.compile('x $ 1'), /Caractere inválido/);
    throwsParam(() => P.compile('atan2(1)'), /recebe 2/);
    try { P.compile('x + # '); } catch (e) { assert.equal(e.pos, 4); }
  }],
  ['parâmetro sem valor avisa', () => {
    const f = P.compile('a*x', { params: ['a'] });
    throwsParam(() => f([1], {}), /"a" não recebeu valor/);
  }],
  ['valores não finitos passam adiante', () => {
    const f = P.compile('1/(x^2+y^2)');
    assert.equal(f([0, 0, 0]), Infinity);
    assert.ok(Number.isNaN(value('sqrt(-1)')));
  }],
  ['campo 2D e 3D', () => {
    const F = P.field(['a*x-b*y', 'b*x+a*y'], { params: ['a', 'b'] });
    const v = F([1, 2], { a: 1, b: 2 });
    assert.equal(v.length, 2); close(v[0], -3); close(v[1], 4);
    const G = P.field(['-y', 'x', 'c*z'], { params: ['c'] });
    const w = G([1, 2, 3], { c: 2 });
    assert.equal(w.length, 3); close(w[2], 6);
  }],
  ['campo diz qual componente falhou', () => {
    throwsParam(() => P.field(['x', 'k*y']), /^Q: Nome desconhecido "k"/);
    throwsParam(() => P.field(['x', 'y', 'z+']), /^R:/);
    throwsParam(() => P.field(['x']), /2 ou 3/);
  }],
  ['names lista nomes livres', () => {
    assert.deepEqual([...P.names('a*x - b*y + sin(a) + pi')], ['a', 'x', 'b', 'y']);
    assert.deepEqual([...P.names('λ*x + lambda + e')], ['lambda', 'x']);
  }],
  ['slider: faixa, campo numérico e valor fora do intervalo', () => {
    const doc = makeDoc();
    const seen = [];
    const s = P.slider(doc.body, { name: 'a', min: -1, max: 1, value: 0.5, onChange: v => seen.push(v) });
    const range = s.el.find('ap-slider-range'), box = s.el.find('ap-slider-number'), flag = s.el.find('ap-slider-out');
    assert.equal(box.value, '0.5'); assert.equal(flag.hidden, true);
    range.value = '-0.25'; range.fire('input');
    close(s.get(), -0.25); assert.equal(box.value, '-0.25');
    box.value = '3'; box.fire('input');
    close(s.get(), 3); assert.equal(range.value, '1'); assert.equal(flag.hidden, false);
    box.value = 'abc'; box.fire('input');
    close(s.get(), 3); assert.equal(box.getAttribute('aria-invalid'), 'true');
    s.set(0.1);
    assert.deepEqual(seen, [-0.25, 3, 0.1]);
    s.destroy();
    assert.equal(doc.body.children.length, 0);
  }],
  ['group: objeto compartilhado e setAll avisa uma vez', () => {
    const doc = makeDoc();
    const calls = [];
    const g = P.group(doc.body, [
      { name: 'a', min: -2, max: 2, value: 1 },
      { name: 'b', min: -2, max: 2, value: 0 }
    ], v => calls.push(v));
    assert.deepEqual({ ...g.values() }, { a: 1, b: 0 });
    g.set('b', 1.5);
    assert.deepEqual({ ...calls.at(-1) }, { a: 1, b: 1.5 });
    g.setAll({ a: -0.5, b: 7 });
    assert.equal(calls.length, 2);
    assert.deepEqual({ ...calls.at(-1) }, { a: -0.5, b: 7 });
    const copy = g.values(); copy.a = 99;
    close(g.values().a, -0.5);
    assert.throws(() => g.set('c', 1));
    g.destroy();
    assert.equal(doc.body.children.length, 0);
  }],
  ['clock: tocar, pausar, retomar e parar em tMax', () => {
    const doc = makeDoc(), win = doc.defaultView;
    const ticks = [];
    const c = P.clock(doc.body, { tMax: 2, speed: 1, onTick: t => ticks.push(t) });
    c.play(); assert.equal(c.playing(), true);
    win.flush(0);            // primeiro quadro só marca o instante
    win.flush(50);           // +0,05 s
    close(c.t(), 0.05, 1e-9);
    c.pause(); assert.equal(win.pending(), 0);
    c.play(); win.flush(10000); win.flush(10050);  // retoma do mesmo t, sem saltar os 10 s parados
    close(c.t(), 0.1, 1e-9);
    for (let now = 10100; c.playing(); now += 100) win.flush(now);
    close(c.t(), 2); assert.equal(c.playing(), false);
    c.play(); close(c.t(), 0);  // tocar parado no fim recomeça
    c.destroy();
    assert.equal(win.pending(), 0);
    assert.ok(ticks.length > 3);
  }],
  ['clock: quadro longo limitado e loop', () => {
    const doc = makeDoc(), win = doc.defaultView;
    const c = P.clock(doc.body, { t0: 1, tMax: 1.25, speed: 1, loop: true, onTick: () => {} });
    c.play(); win.flush(0); win.flush(60000);   // aba oculta por 1 min: anda só 0,1
    close(c.t(), 1.1, 1e-9);
    win.flush(60100); win.flush(60200);          // 1,3 passa de 1,25 e volta para 1,05
    close(c.t(), 1.05, 1e-9); assert.equal(c.playing(), true);
    c.set(5); close(c.t(), 1.25);
    c.reset(); close(c.t(), 1); assert.equal(c.playing(), false);
    c.destroy();
  }]
];

let ok = 0;
for (const [name, run] of tests) {
  try { run(); ok++; console.log('OK:', name); }
  catch (e) { console.log('FALHOU:', name, '\n  ', e.message); }
}
console.log(`${ok}/${tests.length} testes de parâmetros passaram.`);
if (ok !== tests.length) process.exit(1);
