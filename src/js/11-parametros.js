/* 11-parametros.js — expressões com parâmetros, sliders e relógio de animação.
 *
 * CONTRATO (etapa 1). As assinaturas abaixo são o acordo entre as quatro
 * pessoas. A implementação entra na etapa 3; até lá cada função lança erro.
 * Responsável: pessoa B. Quem mudar uma assinatura avisa os outros antes.
 *
 * Por que um compilador novo: o compileExpr do legado só aceita
 * x, y, z, t, u, v, s, pi, e. As atividades precisam de a, b, c, λ, α, β, γ,
 * h, R etc. Este arquivo não depende do legado, para poder ser testado no
 * Node com vm (como tests/core.test.cjs).
 *
 * Convenções
 * - Ponto e vetor: arrays de números, [x, y] ou [x, y, z].
 * - Parâmetros: objeto simples, { a: 1, b: -0.5 }.
 * - Erros de digitação do usuário: lançam AtlasParamError com mensagem em
 *   português, pronta para mostrar na tela.
 */
window.atlasParam = (() => {
  'use strict';
  const pendente = nome => () => { throw Error(`${nome}: não implementado (etapa 3)`); };

  /** Erro de expressão. `pos` é o índice do caractere problemático, ou -1. */
  class AtlasParamError extends Error {
    constructor(message, pos = -1) { super(message); this.name = 'AtlasParamError'; this.pos = pos; }
  }

  /**
   * Compila uma expressão escalar.
   *
   * Aceita: números, + - * / ^, parênteses, as mesmas funções do legado
   * (sin, cos, tan, asin, acos, atan, atan2, sqrt, abs, exp, log, ln, log10,
   * floor, ceil, round, sign, min, max, pow, sinh, cosh, tanh), constantes
   * pi, π e e, e os nomes listados em `vars` e `params`. Letras gregas podem
   * ser digitadas como símbolo (λ, α, β, γ, ω) ou por extenso (lambda,
   * alpha, beta, gamma, omega). Multiplicação sempre explícita (2*x).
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
   * @throws {AtlasParamError}
   */
  const compile = pendente('compile');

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
  const field = pendente('field');

  /**
   * Lista os nomes livres de uma expressão, sem compilar.
   * Serve para montar sliders automaticamente a partir do que o usuário digitou.
   *
   * @param {string} src
   * @returns {string[]}  nomes em ordem de aparição, sem repetição, já
   *                      normalizados (λ → 'lambda'); exclui funções e constantes
   */
  const names = pendente('names');

  /**
   * Cria um slider com campo numérico ao lado, ligado ao mesmo valor.
   * Digitar no campo aceita valores fora de [min, max] (parâmetros não
   * predefinidos são exigência do roteiro); o slider só fica no limite.
   *
   * @param {HTMLElement} root
   * @param {object} spec
   * @param {string} spec.name       chave do parâmetro, ex.: 'a'
   * @param {string} [spec.label]    texto exibido, ex.: 'a (expansão)'; padrão = name
   * @param {number} spec.min
   * @param {number} spec.max
   * @param {number} [spec.step=0.01]
   * @param {number} spec.value
   * @param {(v: number) => void} [spec.onChange]  chamada a cada mudança, inclusive por set()
   * @returns {{ get(): number, set(v: number): void, el: HTMLElement, destroy(): void }}
   */
  const slider = pendente('slider');

  /**
   * Grupo de sliders que compartilha um único objeto de parâmetros.
   *
   * @param {HTMLElement} root
   * @param {object[]} specs                   uma entrada por slider (como em slider)
   * @param {(params: object) => void} onChange  recebe o objeto completo
   * @returns {{
   *   values(): object,                       cópia de { nome: valor }
   *   set(name: string, v: number): void,
   *   setAll(values: object): void,           usado pelos casos de referência
   *   destroy(): void
   * }}
   */
  const group = pendente('group');

  /**
   * Relógio de animação com tocar, pausar, reiniciar e barra de tempo.
   *
   * O tempo é a única fonte de verdade: pausar e retomar continua do mesmo t,
   * reiniciar volta a t0, arrastar a barra posiciona t direto. Usa
   * requestAnimationFrame e não avança quando a aba está oculta.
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
  const clock = pendente('clock');

  return Object.freeze({ AtlasParamError, compile, field, names, slider, group, clock });
})();
