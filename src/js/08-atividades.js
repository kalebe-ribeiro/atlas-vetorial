/* Roteiro: nove entregas integradas, sem gabaritos. */
const PROJECT_ACTIVITIES=[
  {
    "id": "1",
    "challenge": "1",
    "title": "Campos parametrizados em ℝ²",
    "formula": "Fₐ,ᵦ(x,y) = (ax−by, bx+ay)",
    "math": "Calcule divergente e rotacional; classifique as trajetórias não estacionárias e determine a área de uma região circular transportada pelo fluxo.",
    "build": "Crie controles independentes para a,b e raio inicial; sincronize campo, partículas, região material e gráfico de área no tempo. Compare a região inicial e a atual.",
    "cases": "Teste (a,b) = (1,0), (−1,0), (0,1), (0,−1), (1,1) e (0,0). Escolha também parâmetros não inteiros.",
    "criteria": [
      "Parâmetros contínuos atualizam campo, expressão e medidas.",
      "Reprodução, pausa e reinício mantêm o tempo coerente.",
      "Área numérica do disco transportado comparada à previsão analítica."
    ],
    "modules": [
      "fields",
      "material",
      "divergence",
      "curl"
    ]
  },
  {
    "id": "2",
    "challenge": "1",
    "title": "Campos espaciais e eixo de rotação",
    "formula": "Fₐ,ᵦ,𝑐=(ax−by,bx+ay,cz); Gω(r)=ω×r, ω=(α,β,γ)",
    "math": "Determine divergente e rotacional; explique direção do eixo, velocidade angular, expansão e conservação de volume. Relacione o rotacional escalar planar à componente z do vetor espacial.",
    "build": "Use uma cena 3D rotacionável com controles a,b,c e α,β,γ; partículas, eixo, vetor rotacional e esfera material transportada. Exiba volume inicial e atual. Reutilize os controles de tempo.",
    "cases": "Compare (x,y,z), (−x,−y,−z), (x,y,−2z), rotações em torno dos três eixos e de (1, 1, 1); inclua ω=0. Use (−y,x,1) como exemplo helicoidal.",
    "criteria": [
      "Eixo arbitrário, inclusive nulo, tratado sem normalização inválida.",
      "Comparação entre área planar e volume espacial.",
      "Região material 3D e vetor rotacional coerentes com o campo."
    ],
    "modules": [
      "fields",
      "material",
      "curl",
      "divergence"
    ]
  },
  {
    "id": "3",
    "challenge": "2",
    "title": "Integrais de linha e trabalho",
    "formula": "γ₁(t)=(R cos 2πt,R sin 2πt); γ₂(t)=(R cos 2πt²,R sin 2πt²), t∈[0,1]",
    "math": "Compare velocidade, comprimento e efeito da orientação sobre integrais escalares e vetoriais. Distinga circulação nula por cancelamento de circulação nula por perpendicularidade.",
    "build": "Integre os módulos de curvas, cortina e integrais: partícula, tangente, projeção, integrando e integral acumulada sincronizados. Permita inverter a orientação e comparar as duas parametrizações.",
    "cases": "Na circunferência, use f=1, F=(1,0), (x,y), (−y,x). Para γ(t)=(t,t²), t∈[0,1], use f=y−1/2. Hélice com R,h,c variáveis é extensão opcional.",
    "criteria": [
      "Integrais e figuras correspondem à curva realmente selecionada.",
      "Inverter orientação preserva integral escalar e troca o sinal da vetorial.",
      "Gráficos exibem contribuições locais e acumulação, sem confundir f(γ) com f(γ)‖γ′‖."
    ],
    "modules": [
      "curves",
      "scalarCurtain",
      "integrals"
    ]
  },
  {
    "id": "4",
    "challenge": "3",
    "title": "Potenciais, caminhos e singularidades",
    "formula": "Fλ=(2xy−λy,x²+λx); G=(−y,x)/(x²+y²)",
    "math": "Determine quando Fλ é conservativo; compare trabalhos entre A=(0,0) e B=(2,1). Investigue o rotacional e a circulação de G no plano perfurado. Explique por que o domínio importa.",
    "build": "Controle λ preservando caminhos e extremos. Compare percurso direto, poligonal e um caminho livre; exiba potencial quando aplicável. Para G, permita mover laços e sinalize cruzamento da origem.",
    "cases": "Teste λ=0 e λ≠0; compare laços que envolvem a origem e que não a envolvem, além de um laço que passa pela singularidade.",
    "criteria": [
      "Trabalhos são calculados a partir dos caminhos efetivos.",
      "Potencial não é apresentado como global quando não existe.",
      "Caso singular inválido é sinalizado, não tratado como resultado finito."
    ],
    "modules": [
      "conservative",
      "fields",
      "electric"
    ]
  },
  {
    "id": "5",
    "challenge": "4",
    "title": "Divergente, rotacional e limite local",
    "formula": "Fₐ,ᵦ,ₛ=((a+s)x−by,bx+(a−s)y); F₁=(x³,0); F₂=(0,x³)",
    "math": "Calcule os operadores; distinga expansão, rotação ideal e deformação real. Compare trajetórias de (y,0) e do vórtice G. Investigue fluxo e circulação por área em discos pequenos.",
    "build": "Reutilize a atividade 1 acrescentando s. Compare região material e rotor ideal; para F₁,F₂ use disco com centro e raio ajustáveis, leituras tangencial/normal e gráfico do erro de aproximação ao operador pontual.",
    "cases": "Teste a=b=0,s=1; a=s=0,b=1; cisalhamento e vórtice fora da origem. Reduza o raio sucessivamente pela metade para centros não nulos.",
    "criteria": [
      "Rotor ideal distinguido da região material.",
      "Quocientes calculados por integração sobre a fronteira, não por substituição do operador.",
      "Erro e convergência exibidos para raios diferentes."
    ],
    "modules": [
      "material",
      "divergence",
      "curl"
    ]
  },
  {
    "id": "6",
    "challenge": "5",
    "title": "Superfícies, referenciais e fluxo",
    "formula": "X(u,v)=(u,v,au²+bv²), (u,v)∈[−1,1]²; disco orientado, F=(a,b,c)",
    "math": "Determine tangentes, produto vetorial, normal e elemento de área. Diferencie normal à superfície n, conormal exterior ν e tangente de fronteira T; investigue T=n×ν. Estude fluxo de campo constante.",
    "build": "Retalho móvel com Δu,Δv independentes e comparação de área numérica com aproximação tangente. Disco com normal arbitrária, fluxo, projeção, n,ν,T no mesmo referencial; inversão de orientação compatível.",
    "cases": "Compare plano e superfície curva; reduza os incrementos; teste normais paralela, perpendicular e oposta ao campo. Inclua normal fora do plano xy.",
    "criteria": [
      "Retalho e domínio paramétrico sincronizados.",
      "Normais unitárias e orientação da fronteira corretas; n e ν distintas.",
      "Fluxo acompanha a projeção normal e muda de sinal com a orientação."
    ],
    "modules": [
      "surfaces",
      "surfaceIntegrals",
      "stokes"
    ]
  },
  {
    "id": "7",
    "challenge": "6",
    "title": "Green: circulação e fluxo",
    "formula": "Fₐ,ᵦ=(ax−by,bx+ay); disco de raio R; anel com G=(−y,x)/(x²+y²)+(0,2x)",
    "math": "Verifique as duas formas de Green. Distinga projeção tangencial da normal exterior planar. Explique as orientações no anel e as hipóteses junto à singularidade.",
    "build": "Compare simultaneamente as duas formas no mesmo campo e região. Reutilize o editor de regiões para destacar cancelamentos internos. No anel, separe contribuições das duas fronteiras.",
    "cases": "Varie a,b,R; teste campo radial e rotacional. Use anel com raios 0<r<R, sem incluir a origem.",
    "criteria": [
      "Mesmos parâmetros nas duas formas.",
      "Integrais de fronteira e interior calculadas independentemente.",
      "Orientações do anel e aviso de singularidade corretos."
    ],
    "modules": [
      "green",
      "divergence",
      "curl"
    ]
  },
  {
    "id": "8",
    "challenge": "6",
    "title": "Stokes: rotacional espacial e orientação",
    "formula": "Gω(r)=ω×r; H=(−y³,x³,0); disco de centro p, raio R e normal n",
    "math": "Investigue a circulação por unidade de área e sua relação com (∇×F)(p)·n no limite R→0. Distinga rotacional de normal; compare superfícies de mesma fronteira e orientação compatível.",
    "build": "Reutilize o disco da atividade 6 e o campo da 2. Permita mudar ω,p,R,n e câmera; mostre rotacional, normal, projeção, fronteira orientada, circulação e quociente por área. Compare disco, hemisfério superior e paraboloide z=h(1−(x²+y²)/R²), h>0, com fronteira comum; melhore o cancelamento de arestas.",
    "cases": "Use ω=(0, 0, 1), ângulos 0°,45°,90°,135°,180°; depois ω arbitrário e H com raios decrescentes. Compare as três superfícies usando F=(−y,x,0).",
    "criteria": [
      "Normal pode assumir qualquer direção e inversão troca também a fronteira.",
      "Circulação e fluxo do rotacional calculados separadamente; caso não linear distingue média e valor local.",
      "Três superfícies com mesma borda e normais distintas comparadas com orientação coerente."
    ],
    "modules": [
      "curl",
      "stokes",
      "surfaces"
    ]
  },
  {
    "id": "9",
    "challenge": "6",
    "title": "Gauss: fluxo e cavidades",
    "formula": "F=(ax,by,cz); casca a≤‖r‖≤b, 0<a<b; G(r)=r/‖r‖³",
    "math": "Calcule divergente e fluxo. Explique por que fluxo total nulo não implica fluxo local nulo. Determine normais e fluxos interno e externo da casca; justifique as hipóteses do teorema.",
    "build": "Parametrize a esfera e a casca; mostre sinais locais, normais exteriores ao sólido e fluxos separados. Use cortes apenas para visualização. Melhore a demonstração de cancelamento de faces internas.",
    "cases": "Teste (x,y,z), (−x,−y,−z), (x,y,−2z), campo constante e G na casca. Compare os dois membros com raios não inteiros.",
    "criteria": [
      "Normais da cavidade apontam para a cavidade.",
      "Fluxo e integral de volume calculados separadamente; cortes não alteram domínio.",
      "Campo singular não é tratado como regular em bola que contém a origem."
    ],
    "modules": [
      "gauss",
      "surfaceIntegrals"
    ]
  }
];
