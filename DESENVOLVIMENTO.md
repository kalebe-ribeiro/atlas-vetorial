# Guia de desenvolvimento

## Organização do código

A separação respeita os blocos clássicos de scripts do laboratório existente. Não é uma reescrita em módulos ES: há variáveis e funções compartilhadas, wrappers instalados por ordem e dependências de elementos HTML. Por isso, não altere a ordem dos arquivos indiscriminadamente.

| Arquivo em `src` | Responsabilidade |
|---|---|
| `index.template.html` | Estrutura da interface e marcadores de inclusão |
| `css/01-base.css` | Estilos do laboratório clássico |
| `css/02-indice-legado.css` | Estilos originais da edição-base |
| `css/03-editores.css` | Estilos de caminhos e regiões |
| `css/04-laboratorio-3d.css` | Estilos da oficina tridimensional |
| `css/05-cortes.css` | Estilos complementares |
| `css/06-projeto.css` | Página inicial, índice, diário e atalhos |
| `js/01-core.js` | Vetores, RK4, projeção e decomposição de matrizes (`atlasCore`) |
| `js/02-camera.js` | Câmera ortográfica e controles (`atlasCamera`) |
| `js/03-laboratorio-legado.js` | Interpretador, estados, cálculos, renderização e módulos clássicos |
| `js/04-editores-regioes-caminhos.js` | Editores interativos (`v17Lab`) |
| `js/05-laboratorio-3d.js` | Laboratório de superfícies e sólidos (`v19Lab`) |
| `js/06-exemplos-e-busca.js` | Exemplos adicionais e pesquisa de módulos |
| `js/07-campos-adicionais.js` | Catálogo complementar de campos |
| `js/08-atividades.js` | Resumo das nove atividades |
| `js/09-interface-projeto.js` | Navegação, diário e registro de extensões |
| `js/10-extensoes-equipe.js` | Ponto de partida vazio para recursos compartilhados |

## Localizar os recursos existentes

No laboratório legado, procure `compileExpr`, `FIELD_PRESETS`, `CURVE_PRESETS`, `SURFACE_PRESETS`, `simpson`, `normSurface`, `analysisJacobian`, `calculateTheorem`, `updateAll`, `setTab` e `render`. Leia as implementações e os usos antes de modificá-las. A existência de uma função não garante adequação a todos os casos do projeto, especialmente singularidades, orientação, precisão e degenerescência.

A API `atlasCore` contém operações vetoriais, integração de trajetórias e recursos de projeção. Os editores usam suas próprias estruturas de estado. Reutilizar e integrar esses recursos faz parte do projeto, mas não é obrigatório manter uma arquitetura específica.

## Ponto de extensão opcional

O registro `atlasProjeto.register` acrescenta uma seção ao final do painel de visualização de um módulo. O exemplo abaixo apenas mostra como montar uma interface, sem resolver uma atividade matemática. Pode ser colocado em `10-extensoes-equipe.js`:

```js
atlasProjeto.register({
  id: 'minha-experiencia',
  tab: 'fields',
  title: 'Minha experiência',
  mount(root) {
    const texto = document.createElement('p');
    texto.textContent = 'Espaço de desenvolvimento da equipe';
    root.append(texto);
    // Crie controles e cálculos próprios aqui.
    // Retorne uma função para cancelar animações e remover listeners externos.
    return () => {};
  }
});
```

IDs devem ser únicos. O objeto `atlasProjeto.modules` lista as chaves disponíveis. `atlasProjeto.go('stokes')`, por exemplo, abre o módulo correspondente. `atlasProjeto.currentModule` informa o módulo ativo. A seção é desmontada ao trocar de módulo ou voltar ao roteiro; mantenha estado de uma experiência fora de `mount` se precisar restaurá-lo. O registro é apenas um ponto de extensão de interface, não uma API matemática completa; a ligação com estados, renderizadores e cálculos deverá ser construída pelas equipes.

Para acrescentar arquivos separados, crie-os em `src/js` ou `src/css` e acrescente um marcador `@@INCLUDE:js/arquivo.js@@` dentro de uma tag `script` no template (ou equivalente para CSS). O build mantém os scripts clássicos e os insere na ordem dos marcadores. Evite bibliotecas externas não documentadas.

## Controle de qualidade

- Valide cada experiência com pelo menos dois testes, inclusive parâmetros não predefinidos. Não use valores analíticos para simular dois cálculos numéricos independentes.
- Teste a inversão de orientação, a redução do raio, campos nulos e singularidades quando pertinentes.
- Ao mudar parâmetros, confira a coerência entre fórmula, vetores, geometria, gráficos e valores numéricos.
- Preserve os módulos que não são alvo de alterações; execute novamente os casos básicos após integrar contribuições.
- Faça commits pequenos e identificáveis. Documente os algoritmos e tolerâncias. Registre fontes de código ou bibliotecas adicionais e uso de IA de maneira transparente.

O roteiro orienta a atividade; não fornece gabaritos. O guia não substitui a investigação matemática.

## Trabalho por atividade

A pasta `src/js/atividades/` contém nove arquivos vazios, um por atividade, carregados após a API de extensões. Podem ser utilizados ou reorganizados. Mantenha os nomes de variáveis privados (por exemplo, com IIFEs), IDs HTML únicos e utilitários compartilhados em arquivos próprios. Os integrantes devem combinar a interface entre componentes antes de integrar mudanças.

O painel de validação registra dados preenchidos pela equipe: resultado analítico, computacional e tolerância, além de responsáveis e evidências. Ele só calcula a diferença absoluta entre os números informados; não testa automaticamente as experiências. O CSV facilita incorporar as evidências ao relatório. Diários V2 não são compatíveis devido à nova numeração.

## Teste rápido do núcleo

Se houver Node.js instalado, execute `node tests/core.test.cjs` na raiz. São testes básicos das operações vetoriais, projeção e integrador já existentes, não soluções das atividades. Acrescente testes próprios. Não é necessário instalar Node.js para abrir ou gerar o HTML.
