# Atlas Vetorial — edição de desenvolvimento 3.0

Cálculo II | Engenharia da Computação. Duas equipes, mesmo projeto, nove dias.

## Começar

1. Extraia o ZIP em uma pasta própria.
2. Abra `Atlas_Vetorial_Projeto_v3.html` em um navegador moderno. Não é necessário instalar bibliotecas nem acessar a internet para usar a edição-base.
3. Na página inicial, consulte os seis desafios e as nove atividades. Os atalhos levam aos 14 módulos já funcionais. O enunciado completo revisado está em `ROTEIRO_DE_ENTREGA.md`.
4. Use o diário para registrar andamento, decisões e evidências. O diário é autodeclarado e não avalia nem certifica o projeto. Exporte o JSON para compartilhar o progresso ou o CSV para reunir as evidências numéricas; importar JSON da edição 3 substitui o diário atual. O armazenamento depende das permissões do navegador.

## Desenvolvimento

O HTML acima é o executável inicial. Para editar o código em equipe, recomendamos trabalhar na pasta `src` e executar, na raiz do projeto:

```
python3 build.py
```

O script (Python 3.9+; biblioteca padrão) reúne os arquivos CSS e JavaScript na ordem original e gera novamente `Atlas_Vetorial_Projeto_v3.html`. Reabra ou atualize esse HTML. Não edite o HTML gerado e os arquivos `src` em paralelo: o build sobrescreve o HTML gerado.

A equipe pode optar por editar diretamente uma cópia do HTML ou adotar outra arquitetura, desde que entregue a versão funcional, seu código-fonte e instruções de execução. O arquivo `DESENVOLVIMENTO.md` explica a estrutura e os pontos de extensão. A equipe decide como implementar as experiências; o código-base não inclui as novas soluções pedidas.

## Entrega

Entregue o laboratório completo, fontes efetivamente utilizadas, instruções, relatório breve e evidências de validação. Não é suficiente entregar apenas uma lista de alterações, ou marcar todas as atividades como testadas no diário.

Sugestão: distribua o trabalho entre os integrantes por experiências e componentes; use controle de versões, mantenha a edição-base intacta em um commit inicial e revise as integrações antes de entregar.

Há nove arquivos de extensão vazios em `src/js/atividades/` e testes básicos opcionais do núcleo (`node tests/core.test.cjs`). Consulte o guia de desenvolvimento.
