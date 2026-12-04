// Gera TABELA_DE_TESTES.md e tabela-de-testes.csv a partir dos casos registrados
// em atlasValid.define (as mesmas linhas que a tabela mostra na tela).
// Rodar com: node tests/gerar-tabela.cjs        (sai com erro se algum caso não passar)
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const src = path.join(__dirname, '../src/js');
const ativ = fs.readdirSync(path.join(src, 'atividades')).filter(f => f.endsWith('.js')).sort().map(f => 'atividades/' + f);
const context = { window: {}, Math };
for (const f of ['01-core.js', '11-parametros.js', '12-numerico.js', '13-validacao.js', ...ativ]) {
  vm.runInNewContext(fs.readFileSync(path.join(src, f), 'utf8'), context);
}
const V = context.window.atlasValid;
const rows = V.all();
const cov = V.coverage();
const falhas = rows.filter(r => r.status !== 'passa');

const resumo = ['| Atividade | Título | Casos | Inéditos | Requisito (≥ 2 casos, ≥ 1 inédito) |', '|---|---|---:|---:|---|',
  ...cov.map(c => `| ${c.activity} | ${c.title} | ${c.cases} | ${c.inedito} | ${c.ok ? 'cumprido' : 'NÃO'} |`)].join('\n');
const md = `# Tabela de testes

Gerada por \`node tests/gerar-tabela.cjs\` a partir dos casos de validação de cada atividade
(\`atlasValid.define\`). A coluna "Analítico" vem da conta à mão; "Numérico" é calculado pelo
laboratório. Nos teoremas, cada lado aparece separado ("fronteira: …; interior: …").
E1 e E2 são os exemplos próprios (planar e espacial).

${rows.length} casos · ${rows.length - falhas.length} passam · ${falhas.length} falham.

## Cobertura

${resumo}

## Casos

${V.exportMarkdown(rows)}
`;
fs.writeFileSync(path.join(__dirname, '../TABELA_DE_TESTES.md'), md);
fs.writeFileSync(path.join(__dirname, '../tabela-de-testes.csv'), '﻿' + V.exportCSV(rows) + '\n');
console.log(`${rows.length} casos, ${falhas.length} falhas. TABELA_DE_TESTES.md e tabela-de-testes.csv gerados.`);
if (falhas.length) { for (const r of falhas) console.log('FALHA:', r.activity, r.label, r.message || ''); process.exit(1); }
