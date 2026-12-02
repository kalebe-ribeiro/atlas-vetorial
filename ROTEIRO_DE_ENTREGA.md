# Projeto Atlas Vetorial — Cálculo II

**Engenharia da Computação | Duas equipes | Nove dias | Mesmo enunciado e mesma edição-base**

## Proposta

Aprimorar diretamente o laboratório fornecido. Não construir um novo programa do zero. Os 14 módulos existentes são infraestrutura reutilizável; as nove atividades abaixo são as entregas do projeto. Não há exigência de desenvolver nove motores separados. As equipes podem compartilhar ferramentas entre atividades, não entre equipes.

## Atividades obrigatórias

### 1. Campos parametrizados em ℝ² (Desafio 1)

Fₐ,ᵦ(x,y) = (ax−by, bx+ay)

**Investigação matemática:** Calcule divergente e rotacional; classifique as trajetórias não estacionárias e determine a área de uma região circular transportada pelo fluxo.

**Desenvolvimento:** Crie controles independentes para a,b e raio inicial; sincronize campo, partículas, região material e gráfico de área no tempo. Compare a região inicial e a atual.

**Casos de referência:** Teste (a,b) = (1,0), (−1,0), (0,1), (0,−1), (1,1) e (0,0). Escolha também parâmetros não inteiros.

**Critérios de aceitação:**

- Parâmetros contínuos atualizam campo, expressão e medidas.

- Reprodução, pausa e reinício mantêm o tempo coerente.

- Área numérica do disco transportado comparada à previsão analítica.

### 2. Campos espaciais e eixo de rotação (Desafio 1)

Fₐ,ᵦ,𝑐=(ax−by,bx+ay,cz); Gω(r)=ω×r, ω=(α,β,γ)

**Investigação matemática:** Determine divergente e rotacional; explique direção do eixo, velocidade angular, expansão e conservação de volume. Relacione o rotacional escalar planar à componente z do vetor espacial.

**Desenvolvimento:** Use uma cena 3D rotacionável com controles a,b,c e α,β,γ; partículas, eixo, vetor rotacional e esfera material transportada. Exiba volume inicial e atual. Reutilize os controles de tempo.

**Casos de referência:** Compare (x,y,z), (−x,−y,−z), (x,y,−2z), rotações em torno dos três eixos e de (1,1,1); inclua ω=0. Use (−y,x,1) como exemplo helicoidal.

**Critérios de aceitação:**

- Eixo arbitrário, inclusive nulo, tratado sem normalização inválida.

- Comparação entre área planar e volume espacial.

- Região material 3D e vetor rotacional coerentes com o campo.

### 3. Integrais de linha e trabalho (Desafio 2)

γ₁(t)=(R cos 2πt,R sin 2πt); γ₂(t)=(R cos 2πt²,R sin 2πt²), t∈[0,1]

**Investigação matemática:** Compare velocidade, comprimento e efeito da orientação sobre integrais escalares e vetoriais. Distinga circulação nula por cancelamento de circulação nula por perpendicularidade.

**Desenvolvimento:** Integre os módulos de curvas, cortina e integrais: partícula, tangente, projeção, integrando e integral acumulada sincronizados. Permita inverter a orientação e comparar as duas parametrizações.

**Casos de referência:** Na circunferência, use f=1, F=(1,0), (x,y), (−y,x). Para γ(t)=(t,t²), t∈[0,1], use f=y−1/2. Hélice com R,h,c variáveis é extensão opcional.

**Critérios de aceitação:**

- Integrais e figuras correspondem à curva realmente selecionada.

- Inverter orientação preserva integral escalar e troca o sinal da vetorial.

- Gráficos exibem contribuições locais e acumulação, sem confundir f(γ) com f(γ)‖γ′‖.

### 4. Potenciais, caminhos e singularidades (Desafio 3)

Fλ=(2xy−λy,x²+λx); G=(−y,x)/(x²+y²)

**Investigação matemática:** Determine quando Fλ é conservativo; compare trabalhos entre A=(0,0) e B=(2,1). Investigue o rotacional e a circulação de G no plano perfurado. Explique por que o domínio importa.

**Desenvolvimento:** Controle λ preservando caminhos e extremos. Compare percurso direto, poligonal e um caminho livre; exiba potencial quando aplicável. Para G, permita mover laços e sinalize cruzamento da origem.

**Casos de referência:** Teste λ=0 e λ≠0; compare laços que envolvem a origem e que não a envolvem, além de um laço que passa pela singularidade.

**Critérios de aceitação:**

- Trabalhos são calculados a partir dos caminhos efetivos.

- Potencial não é apresentado como global quando não existe.

- Caso singular inválido é sinalizado, não tratado como resultado finito.

### 5. Divergente, rotacional e limite local (Desafio 4)

Fₐ,ᵦ,ₛ=((a+s)x−by,bx+(a−s)y); F₁=(x³,0); F₂=(0,x³)

**Investigação matemática:** Calcule os operadores; distinga expansão, rotação ideal e deformação real. Compare trajetórias de (y,0) e do vórtice G. Investigue fluxo e circulação por área em discos pequenos.

**Desenvolvimento:** Reutilize a atividade 1 acrescentando s. Compare região material e rotor ideal; para F₁,F₂ use disco com centro e raio ajustáveis, leituras tangencial/normal e gráfico do erro de aproximação ao operador pontual.

**Casos de referência:** Teste a=b=0,s=1; a=s=0,b=1; cisalhamento e vórtice fora da origem. Reduza o raio sucessivamente pela metade para centros não nulos.

**Critérios de aceitação:**

- Rotor ideal distinguido da região material.

- Quocientes calculados por integração sobre a fronteira, não por substituição do operador.

- Erro e convergência exibidos para raios diferentes.

### 6. Superfícies, referenciais e fluxo (Desafio 5)

X(u,v)=(u,v,au²+bv²), (u,v)∈[−1,1]²; disco orientado, F=(a,b,c)

**Investigação matemática:** Determine tangentes, produto vetorial, normal e elemento de área. Diferencie normal à superfície n, conormal exterior ν e tangente de fronteira T; investigue T=n×ν. Estude fluxo de campo constante.

**Desenvolvimento:** Retalho móvel com Δu,Δv independentes e comparação de área numérica com aproximação tangente. Disco com normal arbitrária, fluxo, projeção, n,ν,T no mesmo referencial; inversão de orientação compatível.

**Casos de referência:** Compare plano e superfície curva; reduza os incrementos; teste normais paralela, perpendicular e oposta ao campo. Inclua normal fora do plano xy.

**Critérios de aceitação:**

- Retalho e domínio paramétrico sincronizados.

- Normais unitárias e orientação da fronteira corretas; n e ν distintas.

- Fluxo acompanha a projeção normal e muda de sinal com a orientação.

### 7. Green: circulação e fluxo (Desafio 6)

Fₐ,ᵦ=(ax−by,bx+ay); disco de raio R; anel com G=(−y,x)/(x²+y²)+(0,2x)

**Investigação matemática:** Verifique as duas formas de Green. Distinga projeção tangencial da normal exterior planar. Explique as orientações no anel e as hipóteses junto à singularidade.

**Desenvolvimento:** Compare simultaneamente as duas formas no mesmo campo e região. Reutilize o editor de regiões para destacar cancelamentos internos. No anel, separe contribuições das duas fronteiras.

**Casos de referência:** Varie a,b,R; teste campo radial e rotacional. Use anel com raios 0<r<R, sem incluir a origem.

**Critérios de aceitação:**

- Mesmos parâmetros nas duas formas.

- Integrais de fronteira e interior calculadas independentemente.

- Orientações do anel e aviso de singularidade corretos.

### 8. Stokes: rotacional espacial e orientação (Desafio 6)

Gω(r)=ω×r; H=(−y³,x³,0); disco de centro p, raio R e normal n

**Investigação matemática:** Investigue a circulação por unidade de área e sua relação com (∇×F)(p)·n no limite R→0. Distinga rotacional de normal; compare superfícies de mesma fronteira e orientação compatível.

**Desenvolvimento:** Reutilize o disco da atividade 6 e o campo da 2. Permita mudar ω,p,R,n e câmera; mostre rotacional, normal, projeção, fronteira orientada, circulação e quociente por área. Compare disco, hemisfério superior e paraboloide z=h(1−(x²+y²)/R²), h>0, com fronteira comum; melhore o cancelamento de arestas.

**Casos de referência:** Use ω=(0,0,1), ângulos 0°,45°,90°,135°,180°; depois ω arbitrário e H com raios decrescentes. Compare as três superfícies usando F=(−y,x,0).

**Critérios de aceitação:**

- Normal pode assumir qualquer direção e inversão troca também a fronteira.

- Circulação e fluxo do rotacional calculados separadamente; caso não linear distingue média e valor local.

- Três superfícies com mesma borda e normais distintas comparadas com orientação coerente.

### 9. Gauss: fluxo e cavidades (Desafio 6)

F=(ax,by,cz); casca a≤‖r‖≤b, 0<a<b; G(r)=r/‖r‖³

**Investigação matemática:** Calcule divergente e fluxo. Explique por que fluxo total nulo não implica fluxo local nulo. Determine normais e fluxos interno e externo da casca; justifique as hipóteses do teorema.

**Desenvolvimento:** Parametrize a esfera e a casca; mostre sinais locais, normais exteriores ao sólido e fluxos separados. Use cortes apenas para visualização. Melhore a demonstração de cancelamento de faces internas.

**Casos de referência:** Teste (x,y,z), (−x,−y,−z), (x,y,−2z), campo constante e G na casca. Compare os dois membros com raios não inteiros.

**Critérios de aceitação:**

- Normais da cavidade apontam para a cavidade.

- Fluxo e integral de volume calculados separadamente; cortes não alteram domínio.

- Campo singular não é tratado como regular em bola que contém a origem.

## Requisitos comuns

- Desenvolver melhorias reais em todas as nove atividades; reutilizar motores e consolidar controles. A atividade 8 é central. A hélice é opcional; formas diferenciais e integrais múltiplas estão fora do escopo.

- Melhorar interface, legibilidade e navegabilidade; incluir dois exemplos próprios (um planar e um espacial).

- Registrar pelo menos dois casos de validação por atividade, com pelo menos um parâmetro não predefinido quando pertinente. Comparar resultado analítico e computacional, tolerância e limitações. Testar casos de orientação, degenerescência e singularidade quando aplicáveis.

- Nos teoremas, computar independentemente as integrais dos dois membros; resultados analíticos não podem preencher artificialmente os valores numéricos.

- Entregar HTML funcional, fontes utilizadas, instruções de execução, relatório breve, tabela de testes e contribuições individuais. O diário é apoio, não substitui demonstração nem comprova correção.

- IA permitida; todos devem justificar matemática e código, prever resultados com parâmetros inéditos e explicar ou modificar a implementação durante a apresentação.

## Cronograma

Dias 1–2: análise e cálculos; dias 3–6: desenvolvimento; dias 7–8: integração e testes; dia 9: entrega.

## Avaliação (10 pontos)

| Critério | Pontos |
|---|---:|
| Correção e fundamentação matemática | 3,0 |
| Funcionalidades | 2,0 |
| Interatividade e qualidade didática | 2,0 |
| Front-end | 1,0 |
| Criatividade | 0,5 |
| Testes e documentação | 0,5 |
| Apresentação e domínio individual | 1,0 |

## Escopo

Preservar funcionalidades úteis existentes ou justificar substituições. Documentar limitações. Não se exige reconstruir os renderizadores; o desafio é integrar, generalizar, validar e explicar.
