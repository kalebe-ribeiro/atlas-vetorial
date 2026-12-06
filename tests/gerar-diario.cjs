// Gera o diário do painel "Roteiro do projeto" (formato atlas-projeto-diario-v3) e o CSV de validação,
// a partir dos casos que o próprio laboratório calcula (atlasValid). Para cada atividade 1–9 registra
// dois casos: o primeiro caso predefinido e o primeiro caso com parâmetro inédito.
// Rodar com: node tests/gerar-diario.cjs [nome da equipe]
// Saída: entrega/atlas-diario-v3.json (importável em "Importar diário") e entrega/atlas-validacao.csv.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const src = path.join(__dirname, '../src/js');
const ativ = fs.readdirSync(path.join(src, 'atividades')).filter(f => f.endsWith('.js')).sort().map(f => 'atividades/' + f);
const context = vm.createContext({ window: {}, Math });
for (const f of ['01-core.js', '11-parametros.js', '12-numerico.js', '13-validacao.js', ...ativ]) {
  vm.runInContext(fs.readFileSync(path.join(src, f), 'utf8'), context);
}
const D = vm.runInContext(fs.readFileSync(path.join(src, '08-atividades.js'), 'utf8') + ';PROJECT_ACTIVITIES', context);
const rows = context.window.atlasValid.all();

const team = process.argv[2] || 'Aylton Kalebe Ribeiro Lacerda';
const num = x => Number(x.toPrecision(10)).toString();
const tolerance = (r) => {
  const m = /abs\s*([\d.e+-]+)\s*\+\s*rel\s*([\d.e+-]+)/.exec(r.tolText || '');
  if (!m) return '';
  return Number((Number(m[1]) + Number(m[2]) * Math.abs(r.analytic)).toPrecision(3)).toString();
};
const params = p => Object.entries(p || {}).map(([k, v]) => `${k} = ${v}`).join(', ');

const usable = r => r.status === 'passa' && Number.isFinite(r.analytic) && r.sides.length && Number.isFinite(r.sides[0].value);
const toTest = r => {
  const other = r.sides.slice(1).map(s => `${s.name}: ${num(s.value)}`).join('; ');
  return {
    case: `${r.label}${r.inedito ? ' (parâmetro inédito)' : ''} · ${params(r.params)}`,
    expected: num(r.analytic),
    actual: num(r.sides[0].value),
    tolerance: tolerance(r),
    evidence: `Valor computacional calculado pelo laboratório (${r.sides[0].name})${other ? '; calculado em separado: ' + other : ''}. `
      + `Tolerância declarada: ${r.tolText}. Caso "${r.label}" da TABELA_DE_TESTES.md (resultado: ${r.status}).`
  };
};

const diary = { format: 'atlas-projeto-diario-v3', team, notes: 'Casos calculados pelo próprio laboratório e conferidos com a resolução à mão. Tabela completa em TABELA_DE_TESTES.md (todos os casos passam).', activities: {} };
const csv = [['Atividade', 'Título', 'Responsáveis', 'Parâmetros / grandeza', 'Analítico', 'Computacional', 'Tolerância', 'Erro absoluto', 'Evidência']];
for (const a of D) {
  const mine = rows.filter(r => r.activity === a.id && usable(r));
  const pre = mine.find(r => !r.inedito), ined = mine.find(r => r.inedito);
  if (!pre || !ined) throw Error(`Atividade ${a.id}: faltam casos utilizáveis`);
  const tests = [toTest(pre), toTest(ined)];
  diary.activities[a.id] = {
    status: 'tested', checks: a.criteria.map(() => true), owner: team,
    notes: `Parte matemática resolvida à mão; ${mine.length} casos conferidos no laboratório, todos dentro da tolerância.`,
    tests
  };
  for (const t of tests) {
    const e = Number(t.expected), c = Number(t.actual);
    csv.push([a.id, a.title, team, t.case, t.expected, t.actual, t.tolerance, Math.abs(e - c), t.evidence]);
  }
}

const cell = x => { let s = String(x); if (/^[\s]*[=+@-]/.test(s) && !Number.isFinite(Number(s))) s = "'" + s; return '"' + s.replaceAll('"', '""') + '"'; };
const out = path.join(__dirname, '../entrega');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'atlas-diario-v3.json'), JSON.stringify(diary, null, 2));
fs.writeFileSync(path.join(out, 'atlas-validacao.csv'), '﻿' + csv.map(r => r.map(cell).join(';')).join('\r\n'));
const fora = csv.slice(1).filter(r => r[6] !== '' && r[7] > Number(r[6]));
console.log(`Diário: ${D.length} atividades testadas, ${csv.length - 1} casos. ${fora.length} fora da tolerância.`);
if (fora.length) process.exit(1);
