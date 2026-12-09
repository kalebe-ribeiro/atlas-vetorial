# Atlas Vetorial

Trabalho de Cálculo II (Engenharia da Computação). O professor entregou o Atlas Vetorial 3.0, um laboratório interativo de cálculo vetorial que roda num único arquivo HTML, e pediu que cada equipe o melhorasse em nove dias. Este repositório guarda a nossa versão.

**Site:** https://atlas-vetorial.vercel.app (o mesmo HTML do repositório; também funciona aberto direto do arquivo, sem internet).

O primeiro commit é a edição-base exatamente como recebemos. Tudo o que vier depois é trabalho da equipe, e o histórico de commits mostra o que mudou e quando.

## Situação atual

As nove atividades e os dois exemplos próprios (planar e espacial) estão implementados, cada um em `src/js/atividades/`. São 100 casos de validação, todos passando; a tabela completa está em `TABELA_DE_TESTES.md` (e em `tabela-de-testes.csv`). Os 14 módulos originais continuam abrindo sem erro.

Além das atividades, a interface foi reorganizada para quem abre o laboratório pela primeira vez:

- barra superior com menus **Atividades** e **Módulos**, e uma busca única (tecla `/`) que acha atividades, módulos e controles dos painéis e leva direto ao controle;
- painéis laterais recolhíveis, e seções do painel de controles que abrem e fecham (o estado fica salvo no navegador);
- cada atividade escolhida no menu, na busca ou nos atalhos do módulo leva ao módulo certo, já rolado até o painel dela, que fica fechado até a pessoa abrir;
- o diário da equipe (`entrega/`) já vem carregado na página **Início**;
- a página inicial oferece três caminhos (atividade 1, aula guiada, exploração livre); o registro da equipe, o diário e as tabelas de validação ficam recolhidos, com o resumo à vista;
- tudo o que abre e fecha começa recolhido: as seções do painel de controles, os painéis das atividades e os blocos de investigação e validação; cada painel mostra os títulos das três primeiras seções, e o resto fica em "Mais controles". As seções que a pessoa abre ficam salvas no navegador;
- tudo nos módulos pode ser digitado, e os exemplos prontos continuam nos seletores: campo, curva e superfície (com as mesmas caixas em todo módulo que os usa), reparametrização ψ(s) da curva e (U, V)(s, t) da superfície, região de Green entre dois gráficos, superfície de Stokes X(u, v) com borda em u = 1, sólido de Gauss 0 ≤ ‖r‖ ≤ ρ(θ, φ), cargas do potencial elétrico (q; x; y) e região do fluxo material limitada por uma curva fechada. Cada entrada passa por uma checagem das regras matemáticas (monotonia, bijeção do quadrado, g₁ ≤ g₂, ρ > 0, curva fechada e simples etc.), e o motivo aparece quando falha;
- nos campos numéricos das atividades, valores fora do domínio (raio ≤ 0, número de células ou de cunhas não inteiro) são recusados, com o motivo ao lado do campo; valores dentro do domínio e fora da faixa do slider continuam aceitos;
- uma aula guiada em andamento fica numa faixa fixa abaixo do módulo, com anterior, próxima e "Encerrar aula";
- a roda do mouse rola a página; o zoom do gráfico é com Ctrl + roda, pinça ou os botões + e −;
- acessibilidade: atalho "Pular para o conteúdo", gráfico operável pelo teclado (setas, + e −, 0), um título principal por tela, rótulos em todos os campos, textos com no mínimo 12 px e alvos de clique com no mínimo 24 px; no celular, o gráfico vem antes dos controles;
- visual de livro-texto: fundo claro (projeta melhor em sala), títulos em Palatino, uma única cor de destaque, réguas finas no lugar de cartões e a Figura 1 da capa desenhada a partir do campo da atividade 1.

### Arquivos da equipe

| Arquivo | Papel |
|---|---|
| `js/11-parametros.js` | `atlasParam`: compila expressões digitadas, cria controles de parâmetro e o relógio das animações |
| `js/12-numerico.js` | `atlasNum`: integrais de linha e de superfície, Gauss–Legendre em 1, 2 e 3 dimensões, rotacional, divergente, número de voltas |
| `js/13-validacao.js` | `atlasValid`: casos de validação, comparação com tolerância declarada, exportação da tabela |
| `js/atividades/01-*.js` … `09-*.js` | Uma atividade por arquivo, registrada com `atlasProjeto.register` na aba do módulo que estende |
| `js/atividades/10-exemplos-proprios.js` | E1 (cilindro girando, aba Green) e E2 (tornado, aba Stokes) |
| `js/14-visual.js` | Menus da barra superior, painéis recolhíveis, menu Atividades, dica de primeira visita |
| `js/15-busca-paineis.js` | Busca do topo, seções recolhíveis e "Mais controles" no painel de controles |
| `js/16-acessivel.js` | Caminhos da página inicial, aula guiada fixa, roda do mouse, teclado no gráfico, rótulos |
| `js/17-capa.js` | Figura 1 da página inicial: campo da atividade 1 e trajetórias por Runge-Kutta |
| `css/07-parametros.css` … `css/11-acessivel.css` | Estilos das camadas acima |
| `css/12-livro.css` | Linguagem visual: papel, tinta, tipografia e réguas; fica por último e define as variáveis |
| `tests/*.test.cjs`, `tests/gerar-*.cjs` | Testes em Node e geradores da tabela e do diário |

## O que é o laboratório

Abrindo `Atlas_Vetorial_Projeto_v3.html` no navegador, aparecem 14 módulos que já funcionam: campos, curvas, integral escalar, integrais de linha, campos conservativos, potencial elétrico, divergente, rotacional, fluxo material, superfícies, fluxo e área, Green, Stokes e Gauss. Não precisa de internet nem de instalar nada.

O código fica em `src/` e é dividido em arquivos CSS e JS que o `build.py` junta, na ordem, para gerar o HTML. Os scripts são clássicos e compartilham variáveis globais, então a ordem de inclusão importa. O `DESENVOLVIMENTO.md` do professor explica cada arquivo e o ponto de extensão `atlasProjeto.register`.

## O que vamos fazer

O enunciado (`ROTEIRO_DE_ENTREGA.md`) pede melhorias reais em nove atividades, reaproveitando os módulos existentes em vez de escrever um programa novo:

| # | Atividade | Ideia central |
|---|---|---|
| 1 | Campos parametrizados em ℝ² | Controles de a, b e raio; disco transportado pelo fluxo com área numérica comparada à analítica |
| 2 | Campos espaciais e eixo de rotação | Cena 3D com F = (ax−by, bx+ay, cz) e ω×r; esfera material e volume ao longo do tempo |
| 3 | Integrais de linha e trabalho | Duas parametrizações da mesma circunferência; inversão de orientação; integrando e integral acumulada sincronizados |
| 4 | Potenciais, caminhos e singularidades | Fλ conservativo ou não conforme λ; vórtice G no plano perfurado com laços móveis |
| 5 | Divergente, rotacional e limite local | Parâmetro de cisalhamento s; fluxo e circulação por área em discos cada vez menores, com gráfico do erro |
| 6 | Superfícies, referenciais e fluxo | Retalho X(u,v) com Δu, Δv; disco de normal arbitrária mostrando n, ν e T |
| 7 | Green | As duas formas do teorema lado a lado; anel com singularidade e fronteiras separadas |
| 8 | Stokes | Atividade central: disco, hemisfério e paraboloide com a mesma borda, normal livre, circulação e fluxo do rotacional calculados em separado |
| 9 | Gauss | Esfera e casca esférica, normais da cavidade, fluxo interno e externo; campo r/‖r‖³ |

O enunciado também exige:

- melhorias de interface e navegação, e dois exemplos nossos (um no plano, outro no espaço);
- pelo menos dois casos de validação por atividade, com algum parâmetro fora dos pré-definidos, comparando resultado analítico e numérico com tolerância declarada;
- nos teoremas (Green, Stokes, Gauss), os dois lados da igualdade calculados de forma independente. O valor analítico não pode ser copiado para o campo do valor numérico;
- casos de orientação invertida, raio indo a zero e singularidade tratados e sinalizados.

## Como vamos trabalhar

- Editar só `src/` e rodar `python build.py` para gerar o HTML. O HTML gerado não é editado à mão.
- Código de cada atividade em `src/js/atividades/NN-*.js`, isolado em IIFE. O que for comum a várias atividades (integração numérica em curva, disco orientado, controles de tempo) vai para arquivos próprios em `src/js/`.
- Testes novos em `tests/`, rodando com `node`.
- Commits pequenos, cada um ligado a uma atividade.
- Cada integrante precisa saber explicar e alterar o que entregou.

## Cronograma

| Dias | Etapa |
|---|---|
| 1–2 | Cálculos à mão de cada atividade e leitura do código existente |
| 3–6 | Desenvolvimento |
| 7–8 | Integração e testes |
| 9 | Entrega |

## Rodar

Para usar, abra `Atlas_Vetorial_Projeto_v3.html` num navegador recente.

Para desenvolver, edite os arquivos em `src/` e gere o HTML de novo:

```
python build.py
```

Para rodar todos os testes (precisa de Node.js 18 ou superior):

```
for f in tests/*.test.cjs; do node "$f"; done
```

No PowerShell:

```
Get-ChildItem tests\*.test.cjs | ForEach-Object { node $_.FullName }
```

Para regenerar a tabela de testes a partir dos casos de validação:

```
node tests/gerar-tabela.cjs
```

Para regenerar o diário da página Início (2 casos por atividade, um com parâmetro inédito):

```
node tests/gerar-diario.cjs
```

O `python build.py` embute `entrega/atlas-diario-v3.json` no HTML: quem abre o laboratório pela primeira vez já vê o diário da equipe (um diário salvo no navegador tem prioridade). O mesmo arquivo também entra pelo botão "Importar diário"; `entrega/atlas-validacao.csv` é o mesmo CSV que o botão de exportar gera.

## Site

O laboratório é publicado na Vercel a partir deste repositório: cada push no `main` gera uma nova versão, e cada PR recebe um link de prévia. Não há etapa de build no servidor; a Vercel serve o `Atlas_Vetorial_Projeto_v3.html` já gerado (por isso ele continua no repositório) na raiz do site. A configuração está em `vercel.json`, e o `.vercelignore` deixa `src/` e `tests/` fora do site.

Antes de dar push, rode `python build.py` para o HTML publicado refletir o `src/`.

## Entrega

HTML funcional, código-fonte, instruções de execução, relatório curto, tabela de testes (`TABELA_DE_TESTES.md`, `tabela-de-testes.csv`), diário exportado (`entrega/`) e a contribuição de cada integrante.

## Créditos

A edição-base do Atlas Vetorial e o enunciado são do professor da disciplina. As alterações a partir do segundo commit são da equipe.
