# Ilustração vetorial de Início — 12/12/2026

## Origem e edição

O anexo e o [PNG preservado](../../../public/media/d59b07c37db0.png) têm os mesmos pixels RGBA em 856 × 580. O [componente principal](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=4-118) continua em Fundamentos, na seção Fotografia e ilustração. Apenas o conteúdo da ilustração mudou. A malha verde permanece independente.

A reconstrução usou o canal alfa da referência para localizar os pontos, ajustar elipses aos limites visíveis e traçar as curvas com segmentos Bézier. Os cruzamentos densos preservam contornos compostos. O vetor tem quatro regiões, 107 caminhos e 346 elipses editáveis. As 453 formas usam a variável `marca/ilustracao-inicio`, ligada a `paleta/abissal` (`#01484E`). A cor fica gravada no SVG externo.

A camada [Ilustração vetorial](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=155-637) foi exportada em 856 × 580 antes do ajuste ao quadro de 360 × 244 do componente. O [SVG local](../../../public/media/home-illustration-figma.svg) preserva os 127.107 bytes da exportação transparente, sem imagens incorporadas. SHA-256 `740b1372e0826f573914f04d442b69d4e1cf20c905802603d1a140223fa55ba0`.

## Fidelidade

- Na [sobreposição em tamanho original](sobreposicao.png), azul indica maior opacidade no PNG e vermelho indica maior opacidade no SVG. As regiões escuras coincidem. A cobertura de tinta, medida pela soma do canal alfa dividida pela área, passou de 5,99% para 6,05%. Há pequenas diferenças nas bordas e nos cruzamentos.
- As dez instâncias do Figma conservaram seus vínculos, dimensões e posições. Cada uma contém as 453 formas. Conferência nas aberturas [ampla](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=10-513) e [compacta](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=10-564) em ampliação de 4×.
- A [comparação ampliada](figma-web-4x.png) mostra o Figma à esquerda e o Chromium à direita. Nos quadros de 2.000 × 1.356 e 920 × 624 sobre branco, a diferença absoluta média no canal vermelho foi de 0,87 e 1,74 níveis em 255, respectivamente. O quadro do Figma tem proporção arredondada e o navegador preserva a proporção intrínseca do SVG.

## Integração no site

Foram comparadas capturas de página inteira antes e depois, no Chromium, com janelas de 900 px de altura e larguras de 320, 390, 800, 801, 1.024 e 1.440 px. A [tabela das 36 comparações](comparacao.csv) inclui `/`, `/pt/` e `/en/` com e sem JavaScript. Não houve transbordamento horizontal nem pixels alterados fora do retângulo da ilustração. As dimensões e posições do título, da chamada e da arte permaneceram iguais.

| Abertura sem JavaScript | PNG anterior               | SVG integrado                |
| ----------------------- | -------------------------- | ---------------------------- |
| Português, 1.440 px     | [Antes](pt-1440-antes.png) | [Depois](pt-1440-depois.png) |
| Inglês, 390 px          | [Antes](en-390-antes.png)  | [Depois](en-390-depois.png)  |

A revisão visual em PT e EN confirmou a centralização abaixo da chamada até 800 px e o retorno à segunda coluna em 801 px. Nenhuma alteração de CSS, componente Astro, dependência do site ou JavaScript cliente foi necessária.

## Qualidade

`npm run quality` passou com Node 24.21.0 e npm 11.19.0. Prettier, ESLint e Stylelint passaram. O Astro verificou 97 arquivos sem diagnósticos. Passaram os 25 testes de configuração, incluindo a publicação em subdiretório, e os 946 testes de navegador nos quatro projetos Chromium (3,2 minutos). O aviso de ambiente sobre `NO_COLOR` e `FORCE_COLOR` diz respeito às cores do terminal.

A verificação adicionada confere a integridade do SVG. Os testes de navegador passaram a exigir também a largura responsiva, a centralização em telas compactas, a transição de 800 para 801 px e o carregamento prioritário. Não foram reduzidos limites nem excluídos cenários. Safari e Firefox não foram testados.
