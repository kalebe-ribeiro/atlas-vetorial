/* 13-validacao.js — casos de validação: analítico × numérico com tolerância.
 *
 * Frente A.
 *
 * Cada atividade declara seus casos de referência com define(). Um caso tem
 * o valor analítico (calculado à mão, como fórmula dos parâmetros) e uma
 * função run que calcula o numérico. run nunca recebe o analítico: os dois
 * lados são independentes, como o roteiro exige.
 *
 * table() mostra a tabela dentro da atividade, com uma linha extra para os
 * parâmetros atuais da tela (o parâmetro inédito). exportMarkdown() e
 * exportCSV() juntam todas as atividades na tabela de testes da entrega.
 *
 * O diário de 09-interface-projeto.js continua sendo o lugar das anotações
 * manuais; este arquivo é o que efetivamente calcula.
 *
 * Caso
 * {
 *   id: string,                      único dentro da atividade
 *   label: string,                   ex.: 'Rotação pura'
 *   params: object,                  ex.: { a: 0, b: 1, r: 1, t: 2 }
 *   analytic: number | (params) => number,
 *                                    valor esperado; ou expect no lugar dele
 *   expect?: 'singular' | 'indefinido',
 *                                    o caso passa se o numérico vier com esse
 *                                    status (ex.: laço pela singularidade)
 *   run: (params) => number | Resultado | { [lado]: number | Resultado },
 *                                    um objeto com vários lados serve aos
 *                                    teoremas: cada lado é comparado com o
 *                                    analítico e entre si
 *   tol?: number | { abs?: number, rel?: number },
 *                                    passa se |num − ana| ≤ abs + rel·|ana|;
 *                                    padrão { abs: 1e-6, rel: 1e-6 }
 *   inedito?: boolean,               parâmetro fora dos predefinidos
 *   note?: string                    limitação ou observação para o relatório
 * }
 *
 * Linha (o que run devolve depois de comparado)
 * {
 *   activity, id, label, params, analytic, inedito, note, tolText,
 *   sides: [{ name, value | null, status, err, message? }],
 *   spread: number | null,           maior diferença entre lados (teoremas)
 *   status: 'passa' | 'falha' | 'erro'
 *   message?: string
 * }
 */
window.atlasValid = (() => {
  'use strict';

  const DEFAULT_TOL = { abs: 1e-6, rel: 1e-6 };
  const registry = new Map();   // atividade → { title, cases }

  const fmt = v => (v === null || v === undefined || Number.isNaN(v)) ? 'n/d'
    : typeof v !== 'number' ? String(v)
    : Math.abs(v) !== 0 && (Math.abs(v) < 1e-4 || Math.abs(v) >= 1e6) ? v.toExponential(4)
      : String(Number(v.toPrecision(8)));
  const fmtErr = v => (v === null || v === undefined) ? 'n/d' : v === 0 ? '0' : v.toExponential(1);
  const fmtParams = p => Object.entries(p || {}).map(([k, v]) => `${k} = ${fmt(v)}`).join(', ');

  function normTol(tol) {
    if (typeof tol === 'number') return { abs: tol, rel: 0 };
    return { ...DEFAULT_TOL, ...(tol || {}) };
  }
  const tolText = t => [t.abs ? `abs ${fmtErr(t.abs)}` : '', t.rel ? `rel ${fmtErr(t.rel)}` : ''].filter(Boolean).join(' + ') || '0';

  /** Converte número ou Resultado de atlasNum para { value, status, message }. */
  function asResult(r) {
    if (typeof r === 'number') {
      return Number.isFinite(r) ? { value: r, status: 'ok' } : { value: null, status: 'indefinido', message: 'Valor não finito.' };
    }
    if (r && typeof r === 'object' && 'status' in r) return r;
    throw Error('run precisa devolver número, Resultado ou { lado: Resultado }.');
  }

  /**
   * Compara um valor numérico com o analítico.
   * @param {number} analytic
   * @param {number | Resultado} numeric
   * @param {number | { abs?: number, rel?: number }} [tol]
   * @returns {{ pass: boolean, err: number | null, bound: number, status: string, message?: string }}
   */
  function compare(analytic, numeric, tol) {
    const t = normTol(tol);
    const r = asResult(numeric);
    const bound = t.abs + t.rel * Math.abs(analytic);
    if (r.status !== 'ok') return { pass: false, err: null, bound, status: r.status, message: r.message };
    const err = Math.abs(r.value - analytic);
    return { pass: err <= bound, err, bound, status: 'ok' };
  }

  /** Separa o que run devolveu em lados nomeados. */
  function sidesOf(out) {
    if (typeof out === 'number' || (out && 'status' in out)) return [['numérico', asResult(out)]];
    if (out && typeof out === 'object') return Object.entries(out).map(([k, v]) => [k, asResult(v)]);
    throw Error('run precisa devolver número, Resultado ou { lado: Resultado }.');
  }

  /** Roda um caso e devolve a Linha. Nunca lança. */
  function evaluate(activity, c, params = c.params) {
    const t = normTol(c.tol);
    const base = {
      activity, id: c.id, label: c.label, params: { ...params },
      inedito: !!c.inedito, note: c.note || '', tolText: tolText(t),
      analytic: null, expect: c.expect || null, sides: [], spread: null
    };
    try {
      if (!c.expect) base.analytic = typeof c.analytic === 'function' ? c.analytic(params) : c.analytic;
      if (!c.expect && !Number.isFinite(base.analytic)) throw Error('O valor analítico não é finito para estes parâmetros.');
      const sides = sidesOf(c.run({ ...params }));
      let pass = true;
      base.sides = sides.map(([name, r]) => {
        if (c.expect) {
          const hit = r.status === c.expect;
          pass = pass && hit;
          return { name, value: r.value ?? null, status: r.status, err: null, message: r.message };
        }
        const cmp = compare(base.analytic, r, t);
        pass = pass && cmp.pass;
        return { name, value: r.value ?? null, status: r.status, err: cmp.err, message: cmp.message };
      });
      const vals = base.sides.map(s => s.value).filter(v => v !== null);
      if (vals.length > 1) base.spread = Math.max(...vals) - Math.min(...vals);
      base.status = pass ? 'passa' : 'falha';
    } catch (e) {
      base.status = 'erro';
      base.message = e.message;
    }
    return base;
  }

  /**
   * Registra (ou substitui) os casos de uma atividade.
   * @param {string} activity   número da atividade, ex.: '1', ou id de exemplo próprio
   * @param {{ title?: string, cases: Caso[] }} spec
   */
  function define(activity, { title = `Atividade ${activity}`, cases }) {
    const ids = new Set();
    for (const c of cases) {
      if (!c.id || ids.has(c.id)) throw Error(`define ${activity}: id de caso ausente ou repetido (${c.id}).`);
      ids.add(c.id);
      if (typeof c.run !== 'function') throw Error(`define ${activity}/${c.id}: falta run.`);
      if (!c.expect && c.analytic === undefined) throw Error(`define ${activity}/${c.id}: falta analytic ou expect.`);
    }
    registry.set(String(activity), { title, cases: cases.slice() });
  }

  /** Roda todos os casos de uma atividade. @returns {Linha[]} */
  function run(activity) {
    const entry = registry.get(String(activity));
    if (!entry) throw Error(`Atividade ${activity} não tem casos definidos.`);
    return entry.cases.map(c => evaluate(String(activity), c));
  }

  /**
   * Situação do requisito do roteiro: pelo menos dois casos por atividade,
   * pelo menos um com parâmetro inédito.
   * @returns {{ activity, title, cases, inedito, ok }[]}
   */
  function coverage() {
    return [...registry].map(([activity, { title, cases }]) => {
      const inedito = cases.filter(c => c.inedito).length;
      return { activity, title, cases: cases.length, inedito, ok: cases.length >= 2 && inedito >= 1 };
    });
  }

  /** Roda tudo o que foi definido. */
  const all = () => [...registry.keys()].flatMap(run);

  const numericText = row => row.sides.map(s => {
    const v = s.value !== null ? fmt(s.value) : s.status;
    return row.sides.length > 1 ? `${s.name}: ${v}` : v;
  }).join('; ');
  const errText = row => row.sides.map(s => fmtErr(s.err)).join('; ');
  const analyticText = row => row.expect ? `espera ${row.expect}` : fmt(row.analytic);

  /** Tabela de testes da entrega, em Markdown. */
  function exportMarkdown(rows = all()) {
    const esc = s => String(s).replace(/\|/g, '\\|');
    const head = '| Atividade | Caso | Parâmetros | Inédito | Analítico | Numérico | Erro | Tolerância | Resultado | Observação |\n|---|---|---|---|---|---|---|---|---|---|';
    const body = rows.map(r => '| ' + [
      r.activity, r.label, fmtParams(r.params), r.inedito ? 'sim' : '', analyticText(r),
      numericText(r), errText(r), r.tolText, r.status, r.message || r.note || ''
    ].map(esc).join(' | ') + ' |');
    return [head, ...body].join('\n');
  }

  /** Mesma tabela em CSV (separador ;, para abrir direto em planilha pt-BR). */
  function exportCSV(rows = all()) {
    const q = s => `"${String(s).replace(/"/g, '""')}"`;
    const head = ['atividade', 'caso', 'parametros', 'inedito', 'analitico', 'numerico', 'erro', 'tolerancia', 'resultado', 'observacao'];
    const body = rows.map(r => [
      r.activity, r.label, fmtParams(r.params), r.inedito ? 'sim' : 'não', analyticText(r),
      numericText(r), errText(r), r.tolText, r.status, r.message || r.note || ''
    ].map(q).join(';'));
    return [head.join(';'), ...body].join('\n');
  }

  /* ---------- Interface ---------- */

  const STATUS_TEXT = { passa: '✓ passa', falha: '✗ falha', erro: '⚠ erro' };

  /**
   * Mostra a tabela de uma atividade.
   *
   * @param {HTMLElement} root
   * @param {string} activity
   * @param {object} [opts]
   * @param {(params: object) => void} [opts.onApply]
   *        botão "aplicar" em cada caso: leva os parâmetros para a tela
   *        (normalmente group.setAll)
   * @param {() => object} [opts.current]
   *        parâmetros atuais da tela; gera a linha "parâmetros atuais",
   *        calculada com cada caso cujo id esteja em opts.currentCase
   * @param {string} [opts.currentCase]  id do caso que dá analytic e run para a linha atual
   * @returns {{ refresh(all?: boolean): Linha[], destroy(): void }}
   *          refresh() recalcula só a linha dos parâmetros atuais; refresh(true), tudo
   */
  function table(root, activity, opts = {}) {
    const doc = root.ownerDocument;
    const entry = registry.get(String(activity));
    if (!entry) throw Error(`Atividade ${activity} não tem casos definidos.`);
    const mk = (tag, cls, text) => {
      const e = doc.createElement(tag);
      if (cls) e.className = cls;
      if (text !== undefined) e.textContent = text;
      return e;
    };
    // Recolhida por padrão: o resumo ("7 de 7 casos passam") fica à vista e a tabela abre num clique.
    const wrap = mk('details', 'av-valid');
    const head = mk('summary', 'av-valid-head');
    const title = mk('h3', 'av-valid-title', `Validação · ${entry.title}`);
    const summary = mk('p', 'av-valid-summary');
    const scroll = mk('div', 'av-valid-scroll');
    const tbl = mk('table', 'av-valid-table');
    const thead = mk('thead');
    const hr = mk('tr');
    ['Caso', 'Parâmetros', 'Analítico', 'Numérico', 'Erro', 'Tolerância', 'Resultado', ''].forEach(h => hr.appendChild(mk('th', '', h)));
    thead.appendChild(hr);
    const tbody = mk('tbody');
    tbl.append(thead, tbody);
    head.append(title, summary);
    scroll.appendChild(tbl);
    wrap.append(head, scroll);
    root.appendChild(wrap);

    const listeners = [];
    const clearRows = () => {
      listeners.splice(0).forEach(([b, fn]) => b.removeEventListener('click', fn));
      while (tbody.children.length) tbody.children[0].remove();
    };
    const addRow = (row, caseDef, isCurrent) => {
      const tr = mk('tr', `av-row av-${row.status}${isCurrent ? ' av-current' : ''}`);
      tr.setAttribute('data-case', row.id);
      const name = mk('td', 'av-case', isCurrent ? 'Parâmetros atuais' : row.label);
      if (row.inedito && !isCurrent) name.appendChild(mk('span', 'av-tag', 'inédito'));
      tr.appendChild(name);
      tr.appendChild(mk('td', 'av-params', fmtParams(row.params)));
      tr.appendChild(mk('td', 'av-num', analyticText(row)));
      tr.appendChild(mk('td', 'av-num', numericText(row)));
      tr.appendChild(mk('td', 'av-num', errText(row)));
      tr.appendChild(mk('td', 'av-num', row.tolText));
      const st = mk('td', 'av-status', STATUS_TEXT[row.status]);
      if (row.message) st.setAttribute('title', row.message);
      tr.appendChild(st);
      const act = mk('td', 'av-act');
      if (opts.onApply && !isCurrent) {
        const b = mk('button', 'av-apply', 'Aplicar');
        b.setAttribute('type', 'button');
        const fn = () => opts.onApply({ ...caseDef.params });
        b.addEventListener('click', fn);
        listeners.push([b, fn]);
        act.appendChild(b);
      }
      tr.appendChild(act);
      tbody.appendChild(tr);
      if (row.message || row.note) {
        const nr = mk('tr', 'av-note-row');
        const td = mk('td', 'av-note', row.message || row.note);
        td.setAttribute('colspan', '8');
        nr.appendChild(td);
        tbody.appendChild(nr);
      }
    };

    /* Os casos fixos não dependem da tela: são calculados uma vez (ou de novo
     * com refresh(true)). refresh() sem argumento recalcula só a linha atual,
     * para não travar os sliders quando o numérico é caro. */
    let rows = null;
    function refresh(all = false) {
      clearRows();
      if (all || !rows) rows = entry.cases.map(c => evaluate(String(activity), c));
      rows.forEach((r, i) => addRow(r, entry.cases[i], false));
      let current = null;
      if (opts.current && opts.currentCase) {
        const c = entry.cases.find(x => x.id === opts.currentCase);
        if (!c) throw Error(`table: caso ${opts.currentCase} não existe.`);
        current = evaluate(String(activity), { ...c, inedito: false, note: '' }, opts.current());
        addRow(current, c, true);
      }
      const passed = rows.filter(r => r.status === 'passa').length;
      const inedito = entry.cases.filter(c => c.inedito).length;
      const falta = [];
      if (entry.cases.length < 2) falta.push('o roteiro pede pelo menos 2 casos');
      if (!inedito) falta.push('falta um caso com parâmetro inédito');
      summary.textContent = `${passed} de ${rows.length} casos passam.` + (falta.length ? ` Atenção: ${falta.join('; ')}.` : '');
      return current ? [...rows, current] : rows;
    }
    refresh();
    return { refresh, destroy() { clearRows(); wrap.remove(); } };
  }

  return Object.freeze({ compare, define, run, all, coverage, table, exportMarkdown, exportCSV, formatParams: fmtParams });
})();
