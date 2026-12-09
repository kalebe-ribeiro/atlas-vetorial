# Tabela de testes

Gerada por `node tests/gerar-tabela.cjs` a partir dos casos de validação de cada atividade
(`atlasValid.define`). A coluna "Analítico" vem da conta à mão; "Numérico" é calculado pelo
laboratório. Nos teoremas, cada lado aparece separado ("fronteira: …; interior: …").
E1 e E2 são os exemplos próprios (planar e espacial).

100 casos · 100 passam · 0 falham.

## Cobertura

| Atividade | Título | Casos | Inéditos | Requisito (≥ 2 casos, ≥ 1 inédito) |
|---|---|---:|---:|---|
| 1 | Campos parametrizados em ℝ² | 7 | 1 | cumprido |
| 2 | Campos espaciais e eixo de rotação | 10 | 3 | cumprido |
| 3 | Integrais de linha e trabalho | 8 | 2 | cumprido |
| 4 | Potenciais, caminhos e singularidades | 11 | 3 | cumprido |
| 5 | Divergente, rotacional e limite local | 10 | 2 | cumprido |
| 6 | Superfícies, referenciais e fluxo | 10 | 2 | cumprido |
| 7 | Green: circulação e fluxo | 10 | 3 | cumprido |
| 8 | Stokes: rotacional espacial e orientação | 11 | 2 | cumprido |
| 9 | Gauss: fluxo e cavidades | 11 | 2 | cumprido |
| E1 | Exemplo próprio planar · cilindro girando (Magnus) | 7 | 2 | cumprido |
| E2 | Exemplo próprio espacial · tornado (Lamb–Oseen + corrente ascendente) | 5 | 2 | cumprido |

## Casos

| Atividade | Caso | Parâmetros | Inédito | Analítico | Numérico | Erro | Tolerância | Resultado | Observação |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Expansão (1, 0) | a = 1, b = 0, r = 1, cx = 1, cy = 0.5, t = 1.5 |  | 63.100575 | 63.098773 | 1.8e-3 | abs 1.0e-9 + rel 1.0e-4 | passa |  |
| 1 | Contração (−1, 0) | a = -1, b = 0, r = 1, cx = 1, cy = 0.5, t = 1.5 |  | 0.15641069 | 0.15640622 | 4.5e-6 | abs 1.0e-9 + rel 1.0e-4 | passa |  |
| 1 | Rotação (0, 1) | a = 0, b = 1, r = 1, cx = 1, cy = 0.5, t = 1.5 |  | 3.1415927 | 3.1415029 | 9.0e-5 | abs 1.0e-9 + rel 1.0e-4 | passa |  |
| 1 | Rotação horária (0, −1) | a = 0, b = -1, r = 1, cx = 1, cy = 0.5, t = 1.5 |  | 3.1415927 | 3.1415029 | 9.0e-5 | abs 1.0e-9 + rel 1.0e-4 | passa |  |
| 1 | Espiral (1, 1) | a = 1, b = 1, r = 1, cx = 1, cy = 0.5, t = 1.5 |  | 63.100575 | 63.098773 | 1.8e-3 | abs 1.0e-9 + rel 1.0e-4 | passa |  |
| 1 | Campo nulo (0, 0) | a = 0, b = 0, r = 1, cx = 1, cy = 0.5, t = 1.5 |  | 3.1415927 | 3.1415029 | 9.0e-5 | abs 1.0e-9 + rel 1.0e-4 | passa |  |
| 1 | Parâmetros não inteiros | a = -0.37, b = 1.3, r = 0.8, cx = -0.6, cy = 1.1, t = 2.2 | sim | 0.39472845 | 0.39471718 | 1.1e-5 | abs 1.0e-9 + rel 1.0e-4 | passa | Área do polígono inscrito de 480 lados: erro relativo ≈ 2,9·10⁻⁵, o mesmo para qualquer campo, porque o fluxo é linear. |
| 2 | Volume: (x, y, z), div 3 | r = 1, t = 1, kind = F, a = 1, b = 0, c = 1 |  | 84.1341 | 83.984041 | 1.5e-1 | abs 1.0e-9 + rel 2.0e-3 | passa |  |
| 2 | Volume: (−x, −y, −z), div −3 | r = 1, t = 1, kind = F, a = -1, b = 0, c = -1 |  | 0.20854758 | 0.20817563 | 3.7e-4 | abs 1.0e-9 + rel 2.0e-3 | passa |  |
| 2 | Volume: (x, y, −2z), div 0 (área planar cresce) | r = 1, t = 1, kind = F, a = 1, b = 0, c = -2 |  | 4.1887902 | 4.1813194 | 7.5e-3 | abs 1.0e-9 + rel 2.0e-3 | passa |  |
| 2 | Volume: rotação em torno de x | r = 1, t = 1, kind = G, alpha = 1, beta = 0, gamma = 0 |  | 4.1887902 | 4.1813192 | 7.5e-3 | abs 1.0e-9 + rel 2.0e-3 | passa |  |
| 2 | Volume: rotação em torno de (1, 1, 1) | r = 1, t = 1, kind = G, alpha = 1, beta = 1, gamma = 1 |  | 4.1887902 | 4.1813192 | 7.5e-3 | abs 1.0e-9 + rel 2.0e-3 | passa |  |
| 2 | Volume: ω = 0 (campo nulo, sem eixo) | r = 1, t = 1, kind = G, alpha = 0, beta = 0, gamma = 0 |  | 4.1887902 | 4.1813192 | 7.5e-3 | abs 1.0e-9 + rel 2.0e-3 | passa |  |
| 2 | \|rot G\| = 2\|ω\| em ω = (0, 1, 0) | alpha = 0, beta = 1, gamma = 0 |  | 2 | 2 | 5.2e-13 | abs 1.0e-7 + rel 1.0e-6 | passa |  |
| 2 | div F = 2a + c | a = 0.3, b = -0.8, c = -0.45 | sim | 0.15 | 0.15 | 1.5e-12 | abs 1.0e-7 + rel 1.0e-6 | passa |  |
| 2 | Volume: a, b, c não inteiros | r = 0.7, t = 1.7, kind = F, a = 0.3, b = -0.8, c = -0.45 | sim | 1.8540772 | 1.8507704 | 3.3e-3 | abs 1.0e-9 + rel 2.0e-3 | passa | Malha de 96 × 48 faixas inscrita na esfera: o volume inicial já fica ≈ 7·10⁻⁴ abaixo de (4/3)πr³; tolerância relativa 2·10⁻³. |
| 2 | Volume: ω = (0,4; −1,1; 0,7) | r = 0.9, t = 2, kind = G, alpha = 0.4, beta = -1.1, gamma = 0.7 | sim | 3.0536281 | 3.0481817 | 5.4e-3 | abs 1.0e-9 + rel 2.0e-3 | passa |  |
| 3 | Comprimento de γ₁ | R = 1 |  | 6.2831853 | 6.2831853 | 2.7e-15 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 3 | Comprimento de γ₂ (não regular em t = 0) | R = 1 |  | 6.2831853 | 6.2831853 | 0 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 3 | f = 1 em γ₂ invertida (escalar não muda) | R = 1.37 | sim | 8.6079639 | 8.6079639 | 1.8e-15 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 3 | F = (1, 0) em γ₁: cancelamento | R = 1 |  | 0 | 2.4584e-16 | 2.5e-16 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 3 | F = (x, y) em γ₂: perpendicular | R = 1 |  | 0 | -3.1010e-18 | 3.1e-18 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 3 | F = (−y, x) em γ₁ | R = 1 |  | 6.2831853 | 6.2831853 | 1.8e-15 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 3 | F = (−y, x) em γ₂ invertida (vetorial troca sinal) | R = 1.37 | sim | -11.792911 | -11.792911 | 1.8e-15 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 3 | f = y − 1/2 na parábola (t, t²) |  |  | -0.13313411 | -0.13313411 | 5.6e-17 | abs 1.0e-9 + rel 1.0e-9 | passa | Analítico: √5/32 − (9/64)·arcsenh 2. O integrando é negativo até t = 1/√2 e positivo depois. |
| 4 | λ = 0, direto: W = φ(B) − φ(A) = 4 | lambda = 0, caminho = direto |  | 4 | 4 | 8.9e-16 | abs 1.0e-10 + rel 1.0e-10 | passa |  |
| 4 | λ = 0, poligonal por (2, 0): W = 4 | lambda = 0, caminho = poli1 |  | 4 | 4 | 9.8e-15 | abs 1.0e-10 + rel 1.0e-10 | passa |  |
| 4 | λ = 1,5, direto: W = 4 | lambda = 1.5, caminho = direto |  | 4 | 4 | 4.4e-16 | abs 1.0e-10 + rel 1.0e-10 | passa |  |
| 4 | λ = 1,5, poligonal por (2, 0): W = 4 + 2λ | lambda = 1.5, caminho = poli1 |  | 7 | 7 | 2.7e-14 | abs 1.0e-10 + rel 1.0e-10 | passa |  |
| 4 | λ = −0,7, poligonal por (0, 1): W = 4 − 2λ | lambda = -0.7, caminho = poli2 | sim | 5.4 | 5.4 | 0 | abs 1.0e-10 + rel 1.0e-10 | passa |  |
| 4 | λ = 0,8, livre (2t, t²): W = 4 + 2λ/3 | lambda = 0.8, caminho = livre, x = 2*t, y = t^2 | sim | 4.5333333 | 4.5333333 | 1.9e-11 | abs 1.0e-10 + rel 1.0e-10 | passa |  |
| 4 | λ = 1: poligonais diferem por ∬ 2λ dA = 4λ | lambda = 1 |  | 4 | 4 | 6.7e-15 | abs 1.0e-10 + rel 1.0e-6 | passa |  |
| 4 | G: laço em volta da origem = 2π | cx = 0.3, cy = 0.2, r = 1, voltas = 1 |  | 6.2831853 | 6.2831853 | 1.8e-15 | abs 1.0e-9 + rel 1.0e-6 | passa |  |
| 4 | G: duas voltas horárias = −4π | cx = -0.2, cy = 0.1, r = 0.6, voltas = -2 | sim | -12.566371 | -12.566371 | 1.8e-15 | abs 1.0e-9 + rel 1.0e-6 | passa |  |
| 4 | G: laço que não envolve a origem = 0 | cx = 2, cy = 1, r = 0.5, voltas = 1 |  | 0 | 2.0513e-16 | 2.1e-16 | abs 1.0e-9 + rel 1.0e-6 | passa |  |
| 4 | G: laço pela origem é singular | cx = 1, cy = 0, r = 1, voltas = 1 |  | espera singular | singular | n/d | abs 1.0e-6 + rel 1.0e-6 | passa |  |
| 5 | a = b = 0, s = 1: fluxo/área = div = 0 | campo = Fabs, q = fluxo, a = 0, b = 0, s = 1, x0 = 0.7, y0 = -0.3, r = 0.5 |  | 0 | 1.1485e-16 | 1.1e-16 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 5 | a = s = 0, b = 1: circulação/área = rot = 2 | campo = Fabs, q = circ, a = 0, b = 1, s = 0, x0 = 0.7, y0 = -0.3, r = 0.5 |  | 2 | 2 | 4.4e-16 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 5 | Cisalhamento (y, 0) fora da origem: circulação/área = −1 | campo = cis, q = circ, x0 = 1, y0 = 2, r = 0.3 |  | -1 | -1 | 4.6e-15 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 5 | Vórtice, disco fora da origem: circulação = 0 | campo = vortice, q = circ, x0 = 2, y0 = 0, r = 1 |  | 0 | 1.1361e-16 | 1.1e-16 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 5 | Vórtice, origem dentro do disco: circulação = 2π (não é rot·área) | campo = vortice, x0 = 0.3, y0 = 0, r = 1 |  | 6.2831853 | 6.2831853 | 8.9e-16 | abs 1.0e-9 + rel 1.0e-6 | passa |  |
| 5 | Vórtice, círculo pela origem: singular | campo = vortice, x0 = 1, y0 = 0, r = 1 |  | espera singular | singular | n/d | abs 1.0e-6 + rel 1.0e-6 | passa |  |
| 5 | F₁: fluxo/área = 3c₁² + 3r²/4 | campo = F1, q = fluxo, x0 = 1, y0 = 0.5, r = 0.2 |  | 3.03 | 3.03 | 0 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 5 | F₂: circulação/área = 3c₁² + 3r²/4 | campo = F2, q = circ, x0 = -0.6, y0 = 1.2, r = 0.35 | sim | 1.171875 | 1.171875 | 4.4e-16 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 5 | F₁: erro(r)/erro(r/2) = 4 (ordem 2) | campo = F1, x0 = 0.8, y0 = -0.4, r = 0.4 |  | 4 | 4 | 9.4e-9 | abs 1.0e-4 + rel 1.0e-6 | passa | O operador pontual vem de diferença central (erro ~10⁻¹⁰); por isso a razão bate com 4 só até ~10⁻⁵ em r/2 = 0,2. |
| 5 | Região material: área πr²e^(2at) com s ≠ 0 | campo = Fabs, a = 0.2, b = 0.4, s = 0.7, r = 0.6, t = 1.5 | sim | 2.0607678 | 2.0605324 | 2.4e-4 | abs 1.0e-6 + rel 1.0e-3 | passa | Polígono de 240 vértices inscrito na curva: erro relativo ≈ 2·10⁻⁴ antes de qualquer transporte. |
| 6 | Área do retalho plano (a = b = 0) | parte = retalho, a = 0, b = 0 |  | 4 | 4 | 1.2e-13 | abs 1.0e-9 + rel 1.0e-8 | passa |  |
| 6 | Área com a = 1, b = 0 | parte = retalho, a = 1, b = 0 |  | 5.9157714 | 5.9157714 | 2.5e-14 | abs 1.0e-9 + rel 1.0e-8 | passa |  |
| 6 | Área com a = 0, b = −1/2 | parte = retalho, a = 0, b = -0.5 | sim | 4.5911743 | 4.5911743 | 8.9e-16 | abs 1.0e-9 + rel 1.0e-8 | passa |  |
| 6 | Retalho pequeno: área / paralelogramo tangente → 1 | parte = retalho, a = 1, b = 1, u0 = 0.3, v0 = -0.6, du = 0.001, dv = 0.001 |  | 1 | 0.99978613 | 2.1e-4 | abs 1.0e-3 + rel 1.0e-6 | passa | O erro relativo do paralelogramo é O(Δu + Δv); com Δ = 10⁻³ fica ≈ 2·10⁻⁴. |
| 6 | Fluxo de F = (1, 2, 3) no retalho a = b = 1: 4F₃ | parte = retalho, a = 1, b = 1, F1 = 1, F2 = 2, F3 = 3 |  | 12 | 12 | 4.3e-14 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 6 | Disco: normal paralela a F = (0, 0, 2) | parte = disco, R = 1, phi = 0, sigma = 1, theta = 0, F1 = 0, F2 = 0, F3 = 2 |  | 6.2831853 | 6.2831853 | 6.0e-14 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 6 | Disco: normal perpendicular a F | parte = disco, R = 1, phi = 0, sigma = 1, theta = 0, F1 = 1, F2 = 0, F3 = 0 |  | 0 | 0 | 0 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 6 | Disco: normal oposta a F | parte = disco, R = 1, phi = 0, sigma = 1, theta = 180, F1 = 0, F2 = 0, F3 = 2 |  | -6.2831853 | -6.2831853 | 6.0e-14 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 6 | Disco: normal fora do plano xy (θ = 60°, φ = 30°) | parte = disco, R = 0.8, phi = 30, sigma = 1, theta = 60, px = 0.5, py = -1, pz = 2, F1 = 1, F2 = 2, F3 = 3 | sim | 6.2651408 | 6.2651408 | 2.9e-14 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 6 | Disco: mesmo caso com orientação invertida | parte = disco, R = 0.8, phi = 30, sigma = -1, theta = 60, px = 0.5, py = -1, pz = 2, F1 = 1, F2 = 2, F3 = 3 |  | -6.2651408 | -6.2651408 | 2.9e-14 | abs 1.0e-9 + rel 1.0e-9 | passa |  |
| 7 | Disco, F_{a,b}: circulação = 2bπR² (fronteira e interior) | campo = Fab, forma = circ, a = 0.5, b = -0.3, R = 1.2 |  | -2.7143361 | fronteira: -2.7143361; interior: -2.7143361 | 4.0e-15; 3.6e-12 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 7 | Disco, F_{a,b}: fluxo = 2aπR² (mesmos parâmetros) | campo = Fab, forma = fluxo, a = 0.5, b = -0.3, R = 1.2 |  | 4.5238934 | fronteira: 4.5238934; interior: 4.5238934 | 9.8e-15; 6.7e-12 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 7 | Campo radial (x, y): circulação 0 | campo = Fab, forma = circ, a = 1, b = 0, R = 1 |  | 0 | fronteira: 2.5171e-17; interior: 0 | 2.5e-17; 0 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 7 | Rotacional (−y, x) fora da origem: circulação 2πR² | campo = Fab, forma = circ, a = 0, b = 1, cx = 0.5, cy = -0.4, R = 0.7 | sim | 3.0787608 | fronteira: 3.0787608; interior: 3.0787608 | 1.3e-15; 4.5e-12 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 7 | Anel com G: circulação = 2π(R² − r²) | campo = G, forma = circ, r = 0.5, R = 1.5 |  | 12.566371 | fronteira: 12.566371; interior: 12.566371 | 3.6e-15; 2.8e-11 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 7 | Anel com G: borda externa (anti-horária) = 2π + 2πR² | campo = G, r = 0.5, R = 1.5 |  | 20.420352 | 20.420352 | 3.6e-15 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 7 | Anel com G: borda interna (horária) = −(2π + 2πr²) | campo = G, r = 0.5, R = 1.5 |  | -7.8539816 | -7.8539816 | 2.7e-15 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 7 | Anel com G: fluxo = 0 | campo = G, forma = fluxo, r = 0.3, R = 2 | sim | 0 | fronteira: 4.8222e-16; interior: -3.5865e-12 | 4.8e-16; 3.6e-12 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 7 | Disco com a origem e G: interior singular (Green não vale) | campo = G, R = 1 |  | espera singular | singular | n/d | abs 1.0e-6 + rel 1.0e-6 | passa |  |
| 7 | Σ circulações de 3 × 8 células = fronteira | campo = Fab, a = 0.3, b = 0.8, cx = 0.2, cy = 0.1, R = 1.1 | sim | 6.0821234 | 6.0821234 | 1.8e-15 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 8 | ω = (0, 0, 1), normal a 0° de z: circulação/área = 2 cos α | campo = G, wx = 0, wy = 0, wz = 1, px = 0.3, py = -0.2, pz = 0.5, R = 0.8, theta = 0, phi = 0 |  | 2 | circulacao: 2; fluxo_rot: 2 | 8.9e-16; 1.8e-12 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 8 | ω = (0, 0, 1), normal a 45° de z: circulação/área = 2 cos α | campo = G, wx = 0, wy = 0, wz = 1, px = 0.3, py = -0.2, pz = 0.5, R = 0.8, theta = 45, phi = 0 |  | 1.4142136 | circulacao: 1.4142136; fluxo_rot: 1.4142136 | 8.9e-16; 1.2e-12 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 8 | ω = (0, 0, 1), normal a 90° de z: circulação/área = 2 cos α | campo = G, wx = 0, wy = 0, wz = 1, px = 0.3, py = -0.2, pz = 0.5, R = 0.8, theta = 90, phi = 0 |  | 1.2246e-16 | circulacao: 9.5769e-17; fluxo_rot: 1.2246e-16 | 2.7e-17; 8.9e-30 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 8 | ω = (0, 0, 1), normal a 135° de z: circulação/área = 2 cos α | campo = G, wx = 0, wy = 0, wz = 1, px = 0.3, py = -0.2, pz = 0.5, R = 0.8, theta = 135, phi = 0 |  | -1.4142136 | circulacao: -1.4142136; fluxo_rot: -1.4142136 | 4.4e-16; 1.2e-12 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 8 | ω = (0, 0, 1), normal a 180° de z: circulação/área = 2 cos α | campo = G, wx = 0, wy = 0, wz = 1, px = 0.3, py = -0.2, pz = 0.5, R = 0.8, theta = 180, phi = 0 |  | -2 | circulacao: -2; fluxo_rot: -2 | 4.4e-16; 1.8e-12 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 8 | ω arbitrário, normal (70°, 200°), orientação invertida: −2ω·n₀ | campo = G, wx = 0.4, wy = -1.1, wz = 0.7, px = -0.5, py = 0.2, pz = 1, R = 0.6, theta = 70, phi = 200, sigma = -1 | sim | -0.47947679 | circulacao: -0.47947679; fluxo_rot: -0.47947679 | 3.3e-16; 9.6e-13 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 8 | H, disco horizontal: circulação/área = 3\|p_xy\|² + 3R²/2 (média ≠ valor local) | campo = H, px = 0.5, py = 0.3, pz = 0, R = 0.4 |  | 1.26 | circulacao: 1.26; fluxo_rot: 1.26 | 6.7e-16; 2.0e-10 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 8 | H: erro(R)/erro(R/2) = 4 (ordem 2) | campo = H, px = 0.5, py = 0.3, pz = 0, R = 0.4 |  | 4 | 4 | 5.9e-14 | abs 1.0e-6 + rel 1.0e-6 | passa |  |
| 8 | F₀ = (−y, x, 0): borda, disco, hemisfério e paraboloide = 2πR² | campo = F0, R = 1, h = 0.7 |  | 6.2831853 | borda: 6.2831853; disco: 6.2831853; hemisferio: 6.2831853; paraboloide: 6.2831853 | 8.9e-15; 1.4e-9; 1.5e-9; 1.4e-9 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 8 | H: borda e três superfícies = 3πR⁴/2 | campo = H, R = 0.9, h = 1.2 | sim | 3.0917984 | borda: 3.0917984; disco: 3.0917984; hemisferio: 3.0917984; paraboloide: 3.0917984 | 6.2e-15; 2.0e-10; 2.7e-10; 2.0e-10 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 8 | Σ circulações de 3 × 6 células do hemisfério = borda | campo = H, R = 0.9 |  | 3.0917984 | 3.0917984 | 5.8e-11 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 9 | (x, y, z) na bola: 4πR³ (superfície e volume) | campo = F, a = 1, b = 1, c = 1, r2 = 1.3 |  | 27.608316 | superficie: 27.608316; volume: 27.608316 | 6.0e-14; 3.1e-11 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 9 | (−x, −y, −z) na bola: −4πR³ | campo = F, a = -1, b = -1, c = -1, r2 = 0.7 |  | -4.3102651 | superficie: -4.3102651; volume: -4.3102651 | 1.2e-13; 5.2e-13 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 9 | (x, y, −2z) na casca: fluxo total 0 | campo = F, a = 1, b = 1, c = -2, r1 = 0.6, r2 = 1.7 |  | 0 | superficie: 1.0122e-13; volume: 1.1727e-11 | 1.0e-13; 1.2e-11 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 9 | (x, y, −2z): parte positiva do fluxo = 8πR³/(3√3) ≠ 0 | campo = F, a = 1, b = 1, c = -2, r2 = 1 | sim | 4.8367983 | 4.8367983 | 0 | abs 1.0e-6 + rel 1.0e-6 | passa | O integrando max(F·n, 0) tem quina em \|cos θ\| = 1/√3; os zeros são localizados e só os trechos positivos são integrados. |
| 9 | Campo constante (1; 0,5; −0,3): fluxo 0 | campo = const, a = 1, b = 0.5, c = -0.3, r2 = 1.1 |  | 0 | superficie: -1.5787e-15; volume: 0 | 1.6e-15; 0 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 9 | G na casca: esfera externa = 4π | campo = G, r1 = 0.5, r2 = 1.5 |  | 12.566371 | 12.566371 | 3.3e-13 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 9 | G na casca: esfera interna (normal para a cavidade) = −4π | campo = G, r1 = 0.5, r2 = 1.5 |  | -12.566371 | -12.566371 | 3.3e-13 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 9 | G na casca: total 0 = ∭ div G | campo = G, r1 = 0.5, r2 = 1.5 |  | 0 | superficie: 0; volume: -2.8048e-11 | 0; 2.8e-11 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 9 | G na bola com a origem: volume singular | campo = G, r2 = 1 |  | espera singular | singular | n/d | abs 1.0e-6 + rel 1.0e-6 | passa |  |
| 9 | Casca com raios não inteiros: (a + b + c)·vol | campo = F, a = 0.7, b = -0.4, c = 1.3, r1 = 0.35, r2 = 1.45 | sim | 20.14473 | superficie: 20.14473; volume: 20.14473 | 8.9e-14; 3.3e-11 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| 9 | Σ fluxos de 5 cunhas = fronteira (faces internas se cancelam) | campo = F, a = 1, b = 2, c = -0.5, r1 = 0.4, r2 = 1.2, k = 5 |  | 17.425367 | 17.425367 | 9.0e-9 | abs 1.0e-8 + rel 1.0e-8 | passa |  |
| E1 | Laço que envolve o cilindro: circulação = Γ | U = 1, R = 1, G = 3, cx = 0.3, cy = -0.2, r = 2 |  | 3 | 3 | 2.7e-15 | abs 1.0e-9 + rel 1.0e-6 | passa |  |
| E1 | Laço fora do cilindro: circulação = 0 | U = 1, R = 1, G = 3, cx = 2.5, cy = 1, r = 0.8 |  | 0 | -6.1312e-16 | 6.1e-16 | abs 1.0e-9 + rel 1.0e-6 | passa |  |
| E1 | Fluxo por um laço que envolve o cilindro = 0 | U = 1, R = 1, G = 3, cx = 0, cy = 0, r = 1.7 |  | 0 | 2.2204e-16 | 2.2e-16 | abs 1.0e-9 + rel 1.0e-6 | passa |  |
| E1 | max \|F·n\| na parede do cilindro = 0 | U = 1, R = 1, G = 3 |  | 0 | 3.3307e-16 | 3.3e-16 | abs 1.0e-12 + rel 1.0e-6 | passa |  |
| E1 | Estagnação: sen θ = Γ/(4πUR) | U = 0.8, R = 1.2, G = 5 | sim | 0.42735595 | 0.42735595 | 5.6e-17 | abs 1.0e-12 + rel 1.0e-6 | passa |  |
| E1 | Força vertical = −UΓ (Kutta–Joukowski) | U = 1.3, R = 0.7, G = 2.2 | sim | -2.86 | -2.86 | 1.3e-15 | abs 1.0e-9 + rel 1.0e-6 | passa |  |
| E1 | Laço pela origem: singular | U = 1, R = 1, G = 3, cx = 0.5, cy = 0, r = 0.5 |  | espera singular | singular | n/d | abs 1.0e-6 + rel 1.0e-6 | passa |  |
| E2 | Círculo r = a em z = 1: borda, disco e hemisfério = Γ(1 − e⁻¹) | G = 6, a = 0.6, W = 1.5, r = 0.6, z = 1 |  | 3.7927234 | borda: 3.7927234; disco: 3.7927234; hemisferio: 3.7927234 | 0; 3.0e-10; 1.2e-9 | abs 1.0e-7 + rel 1.0e-7 | passa |  |
| E2 | Círculo grande (r = 4a): circulação → Γ | G = 6, a = 0.6, W = 1.5, r = 2.4, z = -0.5 | sim | 5.9999993 | 5.9999993 | 5.3e-15 | abs 1.0e-9 + rel 1.0e-6 | passa |  |
| E2 | Fluxo vertical pelo disco = πa²W(1 − e^(−r²/a²)) | G = 6, a = 0.6, W = 1.5, r = 0.9, z = 0.3 |  | 1.5176545 | 1.5176545 | 3.6e-15 | abs 1.0e-9 + rel 1.0e-6 | passa |  |
| E2 | Cilindro fechado: fluxo total 0 (div = 0) | G = 6, a = 0.6, W = 1.5, r = 1.1, z0 = -1, z1 = 1.5 |  | 0 | 3.9126e-17 | 3.9e-17 | abs 1.0e-9 + rel 1.0e-6 | passa |  |
| E2 | rot T·k no eixo = Γ/(πa²) | G = 4.5, a = 0.8, W = 0.7 | sim | 2.2381164 | 2.2381164 | 1.7e-10 | abs 1.0e-6 + rel 1.0e-6 | passa |  |
