/* 11-parametros.js — expressões com parâmetros, sliders e relógio de animação.
 *
 * Frente B. As assinaturas foram combinadas na etapa 1; mudar uma
 * assinatura exige revisar quem a usa.
 *
 * Por que um compilador novo: o compileExpr do legado só aceita
 * x, y, z, t, u, v, s, pi, e. As atividades precisam de a, b, c, λ, α, β, γ,
 * h, R etc. Este arquivo não depende do legado, para poder ser testado no
 * Node com vm (tests/parametros.test.cjs).
 *
 * A expressão vira uma árvore de funções, sem eval nem new Function.
 *
 * Convenções
 * - Ponto e vetor: arrays de números, [x, y] ou [x, y, z].
 * - Parâmetros: objeto simples, { a: 1, b: -0.5 }. Chaves gregas podem vir
 *   como símbolo ou por extenso ({ λ: 1 } e { lambda: 1 } valem o mesmo).
 * - Erros de digitação do usuário: lançam AtlasParamError com mensagem em
 *   português, pronta para mostrar na tela.
 */
window.atlasParam = (() => {
  'use strict';

  /** Erro de expressão. `pos` é o índice do caractere problemático, ou -1. */
  class AtlasParamError extends Error {
    constructor(message, pos = -1) { super(message); this.name = 'AtlasParamError'; this.pos = pos; }
  }

  /* ---------- Léxico ---------- */

  const FUNCS = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos,
    atan: Math.atan, atan2: Math.atan2, sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp,
    log: Math.log, ln: Math.log, log10: Math.log10, floor: Math.floor, ceil: Math.ceil,
    round: Math.round, sign: Math.sign, min: Math.min, max: Math.max, pow: Math.pow,
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh
  };
  /** Número de argumentos: [mínimo, máximo]. */
  const ARITY = { atan2: [2, 2], pow: [2, 2], min: [1, Infinity], max: [1, Infinity] };
  const arity = f => ARITY[f] || [1, 1];

  const CONSTS = { pi: Math.PI, e: Math.E };

  const GREEK = {
    'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'ε': 'epsilon', 'θ': 'theta',
    'λ': 'lambda', 'μ': 'mu', 'ρ': 'rho', 'σ': 'sigma', 'τ': 'tau', 'φ': 'phi', 'ω': 'omega'
  };
  /** Normaliza um nome: símbolo grego vira o nome por extenso; π vira pi. */
  const norm = name => name === 'π' ? 'pi' : (GREEK[name] || name);

  const isDigit = c => c >= '0' && c <= '9';
  const isIdStart = c => /[A-Za-z_]/.test(c);
  const isIdChar = c => /[A-Za-z0-9_]/.test(c);

  function tokenize(src) {
    if (typeof src !== 'string') throw new AtlasParamError('A expressão precisa ser um texto.');
    const out = [];
    let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (isDigit(c) || (c === '.' && isDigit(src[i + 1] || ''))) {
        const m = /^(\d*\.?\d*)([eE][+-]?\d+)?/.exec(src.slice(i));
        // "2e" sem expoente: o número para no 2 e o "e" vira nome (erro adiante: falta *).
        out.push({ type: 'num', value: Number(m[0]), pos: i });
        i += m[0].length;
        continue;
      }
      if (isIdStart(c)) {
        let j = i + 1;
        while (j < src.length && isIdChar(src[j])) j++;
        out.push({ type: 'name', value: src.slice(i, j), pos: i });
        i = j;
        continue;
      }
      if (c === 'π' || GREEK[c]) { out.push({ type: 'name', value: norm(c), pos: i }); i++; continue; }
      if (c === '*' && src[i + 1] === '*') { out.push({ type: 'op', value: '^', pos: i }); i += 2; continue; }
      if ('+-*/^(),'.includes(c)) { out.push({ type: 'op', value: c, pos: i }); i++; continue; }
      if (c === '−') { out.push({ type: 'op', value: '-', pos: i }); i++; continue; }  // sinal de menos tipográfico
      if (c === '·' || c === '×') { out.push({ type: 'op', value: '*', pos: i }); i++; continue; }
      throw new AtlasParamError(`Caractere inválido "${c}" na posição ${i + 1}.`, i);
    }
    out.push({ type: 'end', value: '', pos: src.length });
    return out;
  }

  /* ---------- Sintaxe ----------
   * expr    := term (('+' | '-') term)*
   * term    := unary (('*' | '/') unary)*
   * unary   := ('+' | '-') unary | power
   * power   := primary ('^' unary)?        ^ associa à direita; -x^2 = -(x^2)
   * primary := número | nome | função '(' args ')' | '(' expr ')'
   *
   * Cada nó é uma função (ponto, params) => number.
   */
  function parse(tokens, resolve) {
    let k = 0;
    const peek = () => tokens[k];
    const next = () => tokens[k++];
    const isOp = v => peek().type === 'op' && peek().value === v;
    const expect = (v, msg) => {
      if (!isOp(v)) throw new AtlasParamError(msg, peek().pos);
      next();
    };
    const describe = t => t.type === 'end' ? 'o fim da expressão' : `"${t.value}"`;

    function expr() {
      let left = term();
      while (isOp('+') || isOp('-')) {
        const op = next().value, a = left, b = term();
        left = op === '+' ? (p, q) => a(p, q) + b(p, q) : (p, q) => a(p, q) - b(p, q);
      }
      return left;
    }
    function term() {
      let left = unary();
      while (isOp('*') || isOp('/')) {
        const op = next().value, a = left, b = unary();
        left = op === '*' ? (p, q) => a(p, q) * b(p, q) : (p, q) => a(p, q) / b(p, q);
      }
      return left;
    }
    function unary() {
      if (isOp('-')) { next(); const a = unary(); return (p, q) => -a(p, q); }
      if (isOp('+')) { next(); return unary(); }
      return power();
    }
    function power() {
      const base = primary();
      if (!isOp('^')) return base;
      next();
      const ex = unary();
      return (p, q) => Math.pow(base(p, q), ex(p, q));
    }
    function primary() {
      const t = peek();
      if (t.type === 'num') {
        next();
        const v = t.value;
        if (peek().type === 'name' || isOp('(')) {
          throw new AtlasParamError(`Falta "*" depois de ${t.value} (posição ${peek().pos + 1}). Escreva a multiplicação, ex.: 2*x.`, peek().pos);
        }
        return () => v;
      }
      if (t.type === 'name') {
        next();
        if (isOp('(')) {
          if (!Object.prototype.hasOwnProperty.call(FUNCS, t.value)) {
            throw new AtlasParamError(`Função desconhecida "${t.value}".`, t.pos);
          }
          next();
          const args = [];
          if (!isOp(')')) {
            args.push(expr());
            while (isOp(',')) { next(); args.push(expr()); }
          }
          expect(')', `Falta ")" para fechar ${t.value}( (posição ${peek().pos + 1}).`);
          const [lo, hi] = arity(t.value);
          if (args.length < lo || args.length > hi) {
            const esperado = lo === hi ? `${lo}` : `pelo menos ${lo}`;
            throw new AtlasParamError(`${t.value} recebe ${esperado} argumento(s), mas recebeu ${args.length}.`, t.pos);
          }
          const f = FUNCS[t.value];
          if (args.length === 1) { const a = args[0]; return (p, q) => f(a(p, q)); }
          if (args.length === 2) { const a = args[0], b = args[1]; return (p, q) => f(a(p, q), b(p, q)); }
          return (p, q) => f(...args.map(a => a(p, q)));
        }
        const node = resolve(t.value, t.pos);
        if (peek().type === 'name' || peek().type === 'num') {
          throw new AtlasParamError(`Falta um operador entre "${t.value}" e ${describe(peek())} (posição ${peek().pos + 1}).`, peek().pos);
        }
        return node;
      }
      if (isOp('(')) {
        next();
        const a = expr();
        expect(')', `Falta ")" (posição ${peek().pos + 1}).`);
        return a;
      }
      throw new AtlasParamError(`Esperava um número, nome ou "(", mas veio ${describe(t)} (posição ${t.pos + 1}).`, t.pos);
    }

    if (peek().type === 'end') throw new AtlasParamError('A expressão está vazia.', 0);
    const root = expr();
    if (peek().type !== 'end') {
      const t = peek();
      throw new AtlasParamError(`Sobrou ${describe(t)} na posição ${t.pos + 1}.`, t.pos);
    }
    return root;
  }

  /** Lê params[nome] aceitando a chave por extenso ou como símbolo grego. */
  const SYMBOL_OF = Object.fromEntries(Object.entries(GREEK).map(([s, n]) => [n, s]));
  function readParam(params, name) {
    if (params) {
      if (name in params) return params[name];
      const sym = SYMBOL_OF[name];
      if (sym && sym in params) return params[sym];
    }
    throw new AtlasParamError(`O parâmetro "${name}" não recebeu valor.`);
  }

  /**
   * Compila uma expressão escalar.
   *
   * Aceita: números, + - * / ^ (e ** como ^), parênteses, as mesmas funções
   * do legado (sin, cos, tan, asin, acos, atan, atan2, sqrt, abs, exp, log,
   * ln, log10, floor, ceil, round, sign, min, max, pow, sinh, cosh, tanh),
   * constantes pi, π e e, e os nomes listados em `vars` e `params`. Letras
   * gregas podem ser digitadas como símbolo (λ, α, β, γ, ω) ou por extenso
   * (lambda, alpha, beta, gamma, omega). Multiplicação sempre explícita (2*x).
   * Um nome em `vars` ou `params` tem prioridade sobre a constante de mesmo
   * nome (um parâmetro chamado e deixa de ser 2,718…).
   *
   * Qualquer outro nome é erro de compilação, nunca vira zero em silêncio.
   *
   * @param {string} src                 ex.: 'a*x - b*y'
   * @param {object} opts
   * @param {string[]} [opts.vars=['x','y','z']]  variáveis lidas de `ponto`
   * @param {string[]} [opts.params=[]]           parâmetros lidos de `params`
   * @returns {(ponto: number[], params?: object) => number}
   *          `ponto[i]` corresponde a `vars[i]`. Pode devolver NaN ou ±Infinity;
   *          quem chama decide o que fazer (ver atlasNum.checkFinite).
   *          Lança AtlasParamError se um parâmetro usado não vier em `params`.
   * @throws {AtlasParamError}
   */
  function compile(src, { vars = ['x', 'y', 'z'], params = [] } = {}) {
    const varIndex = new Map(vars.map((v, i) => [norm(v), i]));
    const paramSet = new Set(params.map(norm));
    const resolve = (name, pos) => {
      if (varIndex.has(name)) { const i = varIndex.get(name); return p => p[i]; }
      if (paramSet.has(name)) return (p, q) => readParam(q, name);
      if (Object.prototype.hasOwnProperty.call(CONSTS, name)) { const v = CONSTS[name]; return () => v; }
      if (Object.prototype.hasOwnProperty.call(FUNCS, name)) {
        throw new AtlasParamError(`"${name}" é uma função: use ${name}(...).`, pos);
      }
      const aceitos = [...varIndex.keys(), ...paramSet].join(', ') || 'nenhum';
      throw new AtlasParamError(`Nome desconhecido "${name}". Nomes aceitos aqui: ${aceitos}.`, pos);
    };
    const root = parse(tokenize(src), resolve);
    return (ponto, values) => root(ponto, values);
  }

  /**
   * Compila um campo vetorial a partir das componentes.
   *
   * @param {string[]} comps   2 ou 3 strings, ex.: ['a*x-b*y', 'b*x+a*y']
   * @param {object} opts      mesmos `vars` e `params` de compile;
   *                           `vars` padrão = ['x','y'] para 2 componentes,
   *                           ['x','y','z'] para 3
   * @returns {(p: number[], params?: object) => number[]}  vetor com comps.length entradas
   * @throws {AtlasParamError} a mensagem diz qual componente falhou (P, Q ou R)
   */
  function field(comps, opts = {}) {
    if (!Array.isArray(comps) || comps.length < 2 || comps.length > 3) {
      throw new AtlasParamError('Um campo precisa de 2 ou 3 componentes.');
    }
    const vars = opts.vars || (comps.length === 2 ? ['x', 'y'] : ['x', 'y', 'z']);
    const labels = ['P', 'Q', 'R'];
    const fs = comps.map((src, i) => {
      try { return compile(src, { vars, params: opts.params || [] }); }
      catch (e) {
        if (e instanceof AtlasParamError) throw new AtlasParamError(`${labels[i]}: ${e.message}`, e.pos);
        throw e;
      }
    });
    if (fs.length === 2) { const [P, Q] = fs; return (p, q) => [P(p, q), Q(p, q)]; }
    const [P, Q, R] = fs;
    return (p, q) => [P(p, q), Q(p, q), R(p, q)];
  }

  /**
   * Lista os nomes livres de uma expressão, sem compilar.
   * Serve para montar sliders automaticamente a partir do que o usuário digitou.
   *
   * @param {string} src
   * @returns {string[]}  nomes em ordem de aparição, sem repetição, já
   *                      normalizados (λ → 'lambda'); exclui funções e constantes
   * @throws {AtlasParamError} se houver caractere inválido
   */
  function names(src) {
    const tokens = tokenize(src);
    const seen = [];
    tokens.forEach((t, i) => {
      if (t.type !== 'name') return;
      const nextTok = tokens[i + 1];
      const isCall = nextTok.type === 'op' && nextTok.value === '(' && Object.prototype.hasOwnProperty.call(FUNCS, t.value);
      if (isCall || Object.prototype.hasOwnProperty.call(CONSTS, t.value)) return;
      if (!seen.includes(t.value)) seen.push(t.value);
    });
    return seen;
  }

  /* ---------- Interface ---------- */

  const el = (doc, tag, cls, attrs = {}) => {
    const e = doc.createElement(tag);
    if (cls) e.className = cls;
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
    return e;
  };
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  /** Mostra o número sem ruído de ponto flutuante (0.30000000000000004 → 0.3). */
  const fmt = v => String(Number(v.toPrecision(10)));

  /**
   * Cria um slider com campo numérico ao lado, ligado ao mesmo valor.
   * Digitar no campo aceita valores fora de [min, max] (parâmetros não
   * predefinidos são exigência do roteiro); o slider só fica no limite.
   * Valores fora do domínio (gt, ge, integer) não são aplicados: o campo
   * fica marcado como inválido, com o motivo ao lado, até sair do campo.
   *
   * @param {HTMLElement} root
   * @param {object} spec
   * @param {string} spec.name       chave do parâmetro, ex.: 'a'
   * @param {string} [spec.label]    texto exibido, ex.: 'a (expansão)'; padrão = name
   * @param {number} spec.min
   * @param {number} spec.max
   * @param {number} [spec.step=0.01]
   * @param {number} spec.value
   * @param {number} [spec.gt]       domínio: o valor digitado precisa ser > gt (ex.: raio > 0)
   * @param {number} [spec.ge]       domínio: o valor digitado precisa ser ≥ ge
   * @param {boolean} [spec.integer] domínio: o valor digitado precisa ser inteiro (ex.: número de células)
   * @param {(v: number) => void} [spec.onChange]  chamada a cada mudança, inclusive por set()
   * @returns {{ get(): number, set(v: number): void, el: HTMLElement, destroy(): void }}
   */
  function slider(root, spec) {
    const { name, label = name, min, max, step = 0.01, onChange, gt, ge, integer = false } = spec;
    if (!(min < max)) throw new Error(`slider ${name}: min precisa ser menor que max.`);
    const doc = root.ownerDocument;
    let value = Number(spec.value);

    const wrap = el(doc, 'div', 'ap-slider', { 'data-param': name });
    const text = el(doc, 'label', 'ap-slider-label');
    text.textContent = label;
    const range = el(doc, 'input', 'ap-slider-range', { type: 'range', min, max, step, 'aria-label': label });
    const box = el(doc, 'input', 'ap-slider-number', { type: 'number', step, 'aria-label': `${label} (valor exato)` });
    const flag = el(doc, 'span', 'ap-slider-out');
    flag.textContent = 'fora do intervalo do slider';
    const bad = el(doc, 'span', 'ap-slider-bad');
    bad.hidden = true;
    wrap.append(text, range, box, flag, bad);
    /** Motivo de recusa, ou '' se o valor está no domínio. */
    const reason = v => {
      if (integer && !Number.isInteger(v)) return ge !== undefined ? `precisa ser inteiro, ≥ ${fmt(ge)}` : 'precisa ser inteiro';
      if (gt !== undefined && !(v > gt)) return `precisa ser maior que ${fmt(gt)}`;
      if (ge !== undefined && !(v >= ge)) return `precisa ser ≥ ${fmt(ge)}`;
      return '';
    };
    root.appendChild(wrap);

    const paint = fromBox => {
      range.value = String(clamp(value, min, max));
      if (!fromBox) box.value = fmt(value);
      flag.hidden = value >= min && value <= max;
    };
    const commit = (v, fromBox) => {
      value = v;
      paint(fromBox);
      if (onChange) onChange(value);
    };
    const onRange = () => commit(Number(range.value), false);
    const onBox = () => {
      const v = Number(box.value);
      const why = box.value.trim() !== '' && Number.isFinite(v) ? reason(v) : 'número inválido';
      bad.textContent = why; bad.hidden = !why;
      if (!why) { box.removeAttribute('aria-invalid'); commit(v, true); }
      else box.setAttribute('aria-invalid', 'true');
    };
    const onBlur = () => { box.removeAttribute('aria-invalid'); bad.hidden = true; paint(false); };
    range.addEventListener('input', onRange);
    box.addEventListener('input', onBox);
    box.addEventListener('change', onBlur);
    paint(false);

    return {
      get: () => value,
      set: v => commit(Number(v), false),
      el: wrap,
      destroy() {
        range.removeEventListener('input', onRange);
        box.removeEventListener('input', onBox);
        box.removeEventListener('change', onBlur);
        wrap.remove();
      },
      /* interno: muda sem avisar, usado por group.setAll */
      _quiet(v) { value = Number(v); paint(false); }
    };
  }

  /**
   * Grupo de sliders que compartilha um único objeto de parâmetros.
   *
   * @param {HTMLElement} root
   * @param {object[]} specs                   uma entrada por slider (como em slider)
   * @param {(params: object) => void} onChange  recebe o objeto completo
   * @returns {{
   *   values(): object,                       cópia de { nome: valor }
   *   set(name: string, v: number): void,
   *   setAll(values: object): void,           usado pelos casos de referência; avisa uma vez só
   *   destroy(): void
   * }}
   */
  function group(root, specs, onChange) {
    const doc = root.ownerDocument;
    const box = el(doc, 'div', 'ap-group');
    root.appendChild(box);
    const values = {};
    const sliders = new Map();
    const emit = () => { if (onChange) onChange({ ...values }); };
    for (const spec of specs) {
      values[spec.name] = Number(spec.value);
      sliders.set(spec.name, slider(box, {
        ...spec,
        onChange: v => { values[spec.name] = v; if (spec.onChange) spec.onChange(v); emit(); }
      }));
    }
    const need = name => {
      const s = sliders.get(name);
      if (!s) throw new Error(`group: não existe slider "${name}".`);
      return s;
    };
    return {
      values: () => ({ ...values }),
      set: (name, v) => need(name).set(v),
      setAll(next) {
        for (const [name, v] of Object.entries(next)) { need(name)._quiet(v); values[name] = Number(v); }
        emit();
      },
      destroy() { sliders.forEach(s => s.destroy()); box.remove(); }
    };
  }

  /**
   * Relógio de animação com tocar, pausar, reiniciar e barra de tempo.
   *
   * O tempo é a única fonte de verdade: pausar e retomar continua do mesmo t,
   * reiniciar volta a t0, arrastar a barra posiciona t direto. Usa
   * requestAnimationFrame e não avança quando a aba está oculta (um quadro
   * nunca anda mais que 0,1 s de tempo real).
   *
   * Ao chegar em tMax: com loop, volta a t0 e continua; sem loop, para em tMax.
   * play() parado em tMax recomeça de t0.
   *
   * @param {HTMLElement} root
   * @param {object} opts
   * @param {number} [opts.t0=0]
   * @param {number} opts.tMax
   * @param {number} [opts.speed=1]   unidades de t por segundo real
   * @param {boolean} [opts.loop=false]
   * @param {(t: number) => void} opts.onTick  chamada a cada quadro e a cada mudança manual
   * @returns {{
   *   t(): number,
   *   set(t: number): void,
   *   play(): void, pause(): void, reset(): void,
   *   playing(): boolean,
   *   destroy(): void                  cancela o requestAnimationFrame; chamar no cleanup do mount
   * }}
   */
  function clock(root, { t0 = 0, tMax, speed = 1, loop = false, onTick }) {
    if (!(tMax > t0)) throw new Error('clock: tMax precisa ser maior que t0.');
    const doc = root.ownerDocument;
    const win = doc.defaultView || window;
    const raf = win.requestAnimationFrame.bind(win);
    const caf = win.cancelAnimationFrame.bind(win);
    const MAX_FRAME = 0.1;

    let t = t0, running = false, handle = 0, last = null;

    const wrap = el(doc, 'div', 'ap-clock');
    const playBtn = el(doc, 'button', 'ap-clock-play', { type: 'button' });
    const resetBtn = el(doc, 'button', 'ap-clock-reset', { type: 'button' });
    resetBtn.textContent = '↺ Reiniciar';
    const bar = el(doc, 'input', 'ap-clock-bar', { type: 'range', min: t0, max: tMax, step: (tMax - t0) / 1000, 'aria-label': 'Tempo' });
    const out = el(doc, 'output', 'ap-clock-t');
    wrap.append(playBtn, resetBtn, bar, out);
    root.appendChild(wrap);

    const paint = () => {
      playBtn.textContent = running ? '❚❚ Pausar' : '▶ Tocar';
      playBtn.setAttribute('aria-pressed', String(running));
      bar.value = String(t);
      out.textContent = `t = ${t.toFixed(2).replace(".", ",")}`;
    };
    const tick = () => { paint(); if (onTick) onTick(t); };

    const frame = now => {
      if (!running) return;
      const dt = last === null ? 0 : Math.min(MAX_FRAME, (now - last) / 1000);
      last = now;
      t += dt * speed;
      if (t >= tMax) {
        if (loop) t = t0 + ((t - t0) % (tMax - t0));
        else { t = tMax; running = false; }
      }
      tick();
      if (running) handle = raf(frame);
    };

    const play = () => {
      if (running) return;
      if (t >= tMax) t = t0;
      running = true;
      last = null;
      paint();
      handle = raf(frame);
    };
    const pause = () => {
      if (!running) return;
      running = false;
      caf(handle);
      paint();
    };
    const set = v => { t = clamp(Number(v), t0, tMax); last = null; tick(); };
    const reset = () => { pause(); set(t0); };

    const onPlay = () => (running ? pause() : play());
    const onBar = () => set(Number(bar.value));
    const onVisible = () => { last = null; };
    playBtn.addEventListener('click', onPlay);
    resetBtn.addEventListener('click', reset);
    bar.addEventListener('input', onBar);
    doc.addEventListener('visibilitychange', onVisible);
    paint();

    return {
      t: () => t,
      set, play, pause, reset,
      playing: () => running,
      destroy() {
        running = false;
        caf(handle);
        playBtn.removeEventListener('click', onPlay);
        resetBtn.removeEventListener('click', reset);
        bar.removeEventListener('input', onBar);
        doc.removeEventListener('visibilitychange', onVisible);
        wrap.remove();
      }
    };
  }

  return Object.freeze({ AtlasParamError, compile, field, names, slider, group, clock });
})();
