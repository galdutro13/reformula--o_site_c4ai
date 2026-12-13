# Design System Web do C4AI

O [guia de adoção no Figma](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=20-2) orienta a composição. O conteúdo editorial, os vínculos de tradução e as URLs vêm das coleções e do mapa de rotas. Os exemplos do Figma mostram trechos. Mantenha as demais seções e deixe os componentes crescerem com o conteúdo.

## Fundamentos

`BaseLayout.astro` carrega `src/styles/tokens.css` e `global.css`. Preserve os nomes existentes ao evoluir a escala. Para um novo uso, prefira o token da função do elemento. A escala em rem considera uma base de 16 px.

| Uso                                  | Desktop | Até 760 px |
| ------------------------------------ | ------- | ---------- |
| Abertura interna, peso 400           | 48/56   | 32/38      |
| Abertura de Início, peso 700         | 40/48   | 32/38      |
| Seção principal, peso 400            | 36/44   | 28/34      |
| Cartão editorial, peso 700           | 24/32   | 20/26      |
| Título dos projetos atuais, peso 700 | 24/32   | 24/32      |
| Texto, peso 400                      | 16/26   | 16/26      |
| Metadados                            | 14/20   | 14/20      |

Os pares indicam tamanho e entrelinha em pixels. A família local Nunito Sans inclui também o peso 600 para seleções e destaques intermediários. O título das linhas em Início usa 32 px em negrito e o índice de Pesquisas usa 28,8 px, conforme as composições específicas. Use `--ds-type-*` e `--ds-line-*` para os papéis compartilhados.

- O texto principal usa `--color-text` e os créditos usam `--color-muted`. Use `--color-accent` em destinos e ações, `--ds-bg-highlight` para os eixos, `--ds-bg-info` nas superfícies institucionais e `--ds-bg-inverse` na abertura editorial de Notícias.
- A escala de espaço combina `--space-1` a `--space-6` com os intervalos de 4, 12, 20 e 28 px. A abertura reserva 48/32 px e as seções usam 40/24 px. O raio padrão é 4 px. Cartões informativos e suportes de ícones usam raios próprios.
- A grade central tem até 1.216 px e margens de 112 px a 1.440 px. A margem mínima de 24 px cai para 16 px até 600 px. A coluna de artigo, alinhada à esquerda, tem até 800 px.

## Ilustração de Início

Use [Imagem/Início · ilustração](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=4-118) sobre fundo claro. As quatro regiões têm curvas e pontos editáveis. Os cruzamentos densos usam contornos compostos. A cor `marca/ilustracao-inicio` vem de `paleta/abissal` (`#01484E`). A malha verde de fundo é um componente separado.

No site, use `Media.astro` com `/media/home-illustration-figma.svg`, proporção de 856 × 580, fundo transparente e `alt=""` para uso decorativo. A abertura limita a largura a 500 px na segunda coluna. Até 800 px de janela, centraliza a arte com 230 px abaixo da chamada. Preserve o enquadramento ao redimensionar. Consulte a [origem do vetor e a validação](reformulation/2026-12-12-home-illustration/validation.md).

## Controles e ícones

Use `Icon.astro` dentro de um título, link ou controle identificado por texto. Os 30 SVGs em `src/icons` vêm dos [fundamentos do Figma](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=15-2). Os 18 ícones de interface e oito temas usam máscaras com a cor do texto. Os símbolos compactos de NLP2, ProIndL, OBIA e HarpIA mantêm suas cores. `icons.css` define a área visível de cada vetor. O componente aceita `--icon-size` e não cria uma parada de foco.

Use links para navegação e `details` com `summary` para expansão. Uma seta acompanha o link e um chevron gira no painel aberto. Para indicar seleção, mantenha `aria-current` junto da mudança visual. Prefira `:focus-visible` para o contorno de 3 px afastado 4 px. Em superfícies escuras, use foco branco. O alvo móvel dos controles e links isolados é de pelo menos 44 × 44 px. Links dentro de parágrafos fluem com o texto. O destino de salto para o conteúdo tem contorno interno para evitar corte.

Os estados de passagem do ponteiro, pressionamento, foco e abertura usam fundos ou sublinhados. As transições respeitam movimento reduzido. Sem JavaScript, a busca permanece desabilitada com instruções, os links de origem continuam disponíveis, e o menu e os painéis usam a expansão nativa. Preserve a política de carregamento sob demanda ao alterar incorporações.

## Componentes e exemplos

| Área                                                                             | Arquivos principais                                                                                            | Regra de composição                                                                                                                                                                                       |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estrutura                                                                        | `Header.astro`, `Navigation.astro`, `Footer.astro`, `navigation.css`, `footer.css`                             | Separar o destino da página do acionador das subseções. Manter idiomas, tradução indisponível e créditos.                                                                                                 |
| [Início](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=12-2)      | `InstitutionalPage.astro`, `HomeResearchOverview.astro`, `home-*.css`                                          | Conservar a ilustração e a malha. Alinhar cabeçalhos, resumos e destinos por linha da grade. Cada um dos quatro links descritivos inclui título, resumo e seta. Os dois títulos de eixo também são links. |
| [Sobre](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=12-182)     | `About*.astro`, `about*.css`                                                                                   | Abertura fotográfica sem o rótulo anterior. Separar os verbos de acesso a vídeos e fotos do texto. Manter apresentação, Missão, Visão, sede, liderança, difusão e contato.                                |
| [Pesquisas](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=12-337) | `Research*.astro`, `ContentPanel.astro`, `PreviousProjectCard.astro`, `research-*.css`, `previous-project.css` | Usar links compactos no índice e um acesso separado ao histórico. Identificar projetos, frentes, créditos, contatos e painéis.                                                                            |
| [Notícias](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=12-587)  | `NewsPage.astro`, `NewsSearch.astro`, `news-listing.css`                                                       | Quatro atalhos equivalentes. Conservar a busca por idioma, a paginação, o acervo, a imprensa e os canais. Carregar o CSS da listagem somente nesta página.                                                |
| [Artigo](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=12-756)    | `ArticlePage.astro`, `NewsSidebar.astro`, `news.css`                                                           | Exibir data e, quando informada, autoria antes do corpo. Manter os recursos abaixo da navegação entre artigos e a agenda restrita aos artigos.                                                            |

As notícias em Markdown usam a mesma coluna e a mesma hierarquia tipográfica do acervo. Reserve a capa para uma imagem que comporte o recorte panorâmico e use o corpo para cartazes e imagens informativas. A autoria sem URL aparece como texto simples. Omita campos ausentes e seus separadores. Identifique rascunhos por texto na prévia, inclusive nos resultados de busca.

A busca por idioma abrange notícias, artigos, eventos e imprensa. O link de um registro externo indica “site externo” ou “external site”. Preserve a posição do título e do campo durante a digitação. Nas páginas de listagem sem equivalente, a troca de idioma leva à primeira página do outro idioma.

Use `publicationDateFormatter` de `src/i18n/news.ts` para exibir datas como “4 out. 2023” ou “Dec 19, 2023”. Preserve o valor ISO de `datetime`. A geração estática evita repetir uma capa somente quando o primeiro bloco é uma imagem sem texto alternativo e os arquivos são idênticos em bytes. As fontes migradas permanecem intactas. Cartazes informativos mantêm sua proporção e o conteúdo integral.

## Revisão responsiva

Compare os exemplos de 1.440 e 390 px nos dois idiomas. Use 320 e 768 px para conferir títulos extensos, nomes, contatos e foco. Verifique os dois lados de cada transição.

| Largura              | Comportamento                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| Até 600 px           | Margens de 16 px e símbolo compacto ao lado da sigla. Acima disso, ilustração de projeto de 240 px. |
| Até 700 px           | Atividades, liderança e projetos anteriores em uma coluna.                                          |
| Até 760 px           | Notícias em uma coluna e índice antes do histórico.                                                 |
| Até 800 px           | Abertura de Início e índice de Pesquisas empilhados.                                                |
| A partir de 1.040 px | Duas colunas de eixos e projetos atuais, com espaço de 32 px.                                       |
| A partir de 1.100 px | Liderança em três colunas e ação de atividade ao lado da descrição.                                 |
| Até 1.240 px         | Menu compacto. A partir de 1.241 px, navegação central e idiomas à direita.                         |

Execute `npm run quality`. Os [critérios de qualidade](quality.md) complementam a leitura visual. Verifique separadamente a abertura de âncoras sob o cabeçalho fixo, a troca de idioma na página 2 e o primeiro e último controle dos painéis com e sem JavaScript.
