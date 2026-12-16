# Requisitos

## Design System Web — 11/12/2026

As regras abaixo valem para os 38 HTML de português e inglês. O [guia de implementação](design-system.md) registra os exemplos do Figma e as exceções de composição. Quando uma medida histórica divergir, prevalece a regra desta revisão.

| ID   | Requisito                                                                                                                                                                                                         | Como verificar                                                                                                        |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| DS01 | Usar Nunito Sans local em 400, 600 e 700. Limitar conteúdo a 1.216 px e leitura a 800 px. Manter 16 px de cada lado a 320 e 390 px.                                                                               | Conferir as duas línguas, as duas páginas da listagem, artigos e erro bilíngue.                                       |
| DS02 | Usar títulos de abertura de 48/32 px nas internas e 40/32 px em Início. Aplicar 36/28 px às seções principais, respeitando os títulos específicos dos componentes.                                                | Medir tamanho, entrelinha, peso e alinhamento em desktop e celular.                                                   |
| DS03 | Carregar localmente os 18 ícones de interface, os oito temas e os quatro símbolos de projeto. Conservar os rótulos acessíveis e um único foco por destino.                                                        | Conferir os 30 arquivos do site compilado, a troca das identidades em 600/601 px e a distinção entre seta e expansão. |
| DS04 | Preservar as seis ações de Início e as quatro do índice. Posicionar Sobre e Pesquisas à esquerda sobre fotografia. Retirar “C4AI — USP” da abertura de Sobre e manter a referência institucional na apresentação. | Conferir os títulos, as duas ações de atividades, Missão, Visão, os seis perfis e os painéis em PT/EN.                |
| DS05 | Apresentar os 26 artigos com autoria, data localizada e imagens. Dispor busca, categorias, recentes e agenda depois da navegação entre artigos. Conservar o carregamento externo sob demanda.                     | Conferir data visível e atributo datetime, distinguir repetição de capa e cartaz e testar sem JavaScript.             |
| DS06 | Manter foco de 3 px com afastamento de 4 px nos controles, alvos móveis de 44 px, preferência de movimento reduzido, navegação direta e expansão separadas.                                                       | Testar menu até 1.240 px, teclado, retorno do foco, âncoras, busca, paginação, traduções e rolagem.                   |

## Títulos das áreas de governança — 30/10/2026

Na Home e em Pesquisas, incluindo índice e seções, os títulos das áreas passam a ser “IA e políticas públicas” e “Implantação e avaliação de IAs”, com equivalentes “AI and public policy” e “AI deployment and evaluation”. Essa decisão substitui somente os títulos anteriormente prefixados por Governança Macro/Micro ou Macro/Micro governance. Textos explicativos e metadados permanecem, assim como as âncoras estáveis `governance-macro`/`governance-micro` e as associações OBIA/HarpIA. Ver [registro da alteração](reformulation.md#títulos-das-áreas-de-governança--30102026).

## Objetivo

Permitir que outro desenvolvedor compreenda, execute, edite, valide e publique o projeto pela documentação. Site institucional bilíngue, com atualizações pouco frequentes por desenvolvedores e manutenção por uma pessoa com auxílio de agentes.

## Implementados na base e na migração aprovada em 19/09/2026

| ID  | Requisito                                                                 | Evidência executável                                                           |
| --- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| R01 | Astro totalmente estático, TypeScript estrito, CSS nativo                 | Configuração, `check`, build e inspeção do HTML                                |
| R02 | 38 HTML: raiz, 404, oito páginas principais, 26 artigos e duas paginações | Fixtures independentes e E2E                                                   |
| R03 | Correspondência PT/EN por ID estável                                      | Seletor e testes de ida e volta                                                |
| R04 | Conteúdo institucional recuperado, com origem e validação de pares        | Esquema e validação de pares no build; conteúdo renderizado em E2E             |
| R05 | Navegação essencial sem JavaScript                                        | Mesmos testes funcionais nos projetos `*-no-js`                                |
| R06 | Semântica, foco visível, salto ao conteúdo, teclado                       | E2E, axe e revisão visual                                                      |
| R07 | Links internos e fragmentos válidos                                       | Percurso de todos os HTML compilados                                           |
| R08 | Título, descrição, idioma, canonical e hreflang                           | E2E com expectativas independentes; 404 deliberadamente sem canonical/hreflang |
| R09 | Configuração explícita de origem e subdiretório                           | Testes de rejeição e build de publicação temporário                            |
| R10 | Layout responsivo sem transbordamento horizontal                          | Desktop 1440, mobile 390 e largura adicional 320                               |
| R11 | Verificação única reproduzível e CI                                       | `npm run quality`, lockfile e workflow                                         |

O favicon usa o símbolo circular do logo C4AI presente no cabeçalho, conforme a [substituição de 29/10/2026](reformulation.md#favicon-circular--29102026). Desde 30/10/2026, todas as páginas o referenciam por `/favicon.svg?v=c4ai-circular-1&page=<caminho codificado>`, incorporando a base de publicação no arquivo e no caminho da página. A identificação estável por página renova as associações antigas armazenadas pelo Safari mesmo quando o SVG já foi baixado por outra página. A versão é fixa e deve mudar somente quando o desenho mudar; o SVG circular permanece intacto. A identidade visual foi adaptada das referências existentes, com diferenças intencionais documentadas na migração; não representa nova aprovação institucional. Desde 29/10/2026, a raiz abre diretamente a Home portuguesa, conforme os requisitos de acesso abaixo. A 404 usa português como idioma principal e marca seus trechos ingleses com `lang="en"`.

## Acesso direto e idioma — 29/10/2026

O plano aprovado substitui a escolha inicial de idioma pela Home portuguesa em `/`, sem alterar a URL ou redirecionar o visitante. A Home inglesa continua em `/en/`; `/pt/` permanece como alias estático da Home portuguesa, sem redirecionamento. As duas entradas portuguesas usam canonical `/`; nas Homes, hreflang aponta para `/` em português e `/en/` em inglês, com x-default `/`. Todos esses caminhos incorporam a base de publicação.

O idioma inicial é português mesmo com navegador configurado em inglês. Não há detecção por navegador/geolocalização nem armazenamento de preferência. Os controles existentes no cabeçalho e no menu móvel preservam a troca para a página equivalente; os avisos de artigos sem tradução permanecem. Logo, Início, Português na Home inglesa e retorno português da 404 apontam para `/` pelo mapa de identificadores estáveis.

A lista obrigatória mantém 38 HTML, substituindo a entrada neutra por uma Home e incluindo explicitamente o alias `/pt/`. Conteúdo editorial, hero, cards, teclado, foco, acessibilidade, funcionamento com/sem JavaScript e publicação em subdiretório continuam obrigatórios. A mudança não acrescenta dependências ou scripts e tem [registro próprio](reformulation.md#acesso-direto-em-português--29102026).

## Reformulação de 22/09/2026

Naquela etapa, Home e Pesquisas passaram a apresentar dois eixos: processamento de linguagem natural para as línguas do Brasil (NLP2/ProIndL) e governança de IA e avaliação de LLMs (OBIA/KEML). OceanML, MClimate, AI Health e AgriBio foram colocados ao final em Trabalhos anteriores. Os dados detalhados dos oito grupos permaneceram históricos, sem confirmação de atualidade de equipes ou contatos. O registro daquela entrega e suas evidências permanecem em [reformulação](reformulation.md). A organização vigente é definida pela atualização abaixo.

## Atualização editorial de 06/10/2026

O escopo aprovado reúne a reunião de 29/09, o email de Fábio Cozman de 30/09 e as resoluções expressas do mantenedor. Aplica-se a Home, Sobre e Pesquisas em PT/EN e à navegação e ao rodapé compartilhados; não altera o conteúdo editorial das notícias e dos artigos históricos. O [registro editorial](reformulation/2026-10-06/editorial.md) detalha fontes, traduções, preservações e retirada de fragmentos. A implementação e sua validação devem ser avaliadas pelo [registro de validação](reformulation/2026-10-06/validation.md), sem tratar resultados de setembro como evidência desta atualização.

| ID  | Requisito editorial atual                                                                                                                   | Evidência exigida                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| E01 | Exatamente dois eixos em Home/Pesquisas: línguas do Brasil e governança de IA; Macro → OBIA e Micro → HarpIA                                | Contrato independente, validação de associações e navegação com/sem JavaScript   |
| E02 | Âncoras `languages`, `governance`, `governance-macro`, `governance-micro` e `harpia` iguais em PT/EN                                        | Links e fragmentos dos HTML compilados                                           |
| E03 | Histórico na ordem OceanML, MClimate, AI Health, AgriBio e KEML; KEML com lista nominal e âncora `KEML_B_eng`                               | Fixtures dos grupos históricos e testes de agrupamento/ordem                     |
| E04 | Home com dois cartões responsivos, frase aprovada e sem destaque de diversidade; Sobre com apresentação revisada e destaques YouTube/Flickr | Textos, imagens, grid e navegação nos quatro projetos Chromium                   |
| E05 | Sobre com seis integrantes na ordem aprovada, sem os blocos textuais dos cinco comitês; duas fotografias preservadas                        | Pessoas, descrições, links, ordem, imagens e textos alternativos                 |
| E06 | Sobre sem Diversidade e Inclusão e Impacto & Parceiros; Difusão com Fernando Osório; somente `c4ai@usp.br` como email                       | Ausências restritas aos locais aprovados e conteúdo preservado das outras seções |
| E07 | Seção do workshop de 2022 removida de Sobre/About; endereço, telefone e mapa preservados                                                    | Mapa automático com legenda do campus e rota, ausência do vídeo e `Referer`      |
| E08 | Navegação sem os destinos retirados; rodapé CIAAM/USP em todas as páginas, mantendo redes sociais                                           | Menus, links, imagens locais, assinatura institucional e artigos                 |
| E09 | `blocks: []` permitido somente para Home; demais páginas, grupos e painéis com conteúdo obrigatório                                         | Casos positivos e rejeições de esquema, sem enfraquecer campos obrigatórios      |

HarpIA recebe registros próprios com síntese bilíngue, lideranças, equipe atribuída aos créditos oficiais, recursos e formulário de contato, conforme a complementação autorizada em 13/10/2026. Os dois painéis Equipe e Recursos devem funcionar sem JavaScript; o painel Módulos foi retirado por solicitação posterior do mantenedor. Os links de documentação permanecem, com HarpIA Recursos identificado como em construção. Fontes e datas reais de consulta estão no [registro editorial](reformulation/2026-10-13-harpia/editorial.md). Essa adição não transfere a procedência, equipes ou contatos de KEML. A frase de sede no CIAAM é distinta da localização física no InovaUSP. A menção histórica ao apoio de IBM e FAPESP permanece na apresentação de Sobre; retirar seus logos do rodapé não autoriza apagar referências históricas.

## Redesign do índice de Pesquisas — 13/10/2026

O índice interno de Pesquisas PT/EN passa a apresentar os dois eixos como grupos de mesma importância: títulos identificáveis, descrição breve e links subordinados. Os grupos ocupam duas colunas equivalentes no desktop e uma coluna no mobile; Trabalhos anteriores ocupa uma faixa complementar abaixo de ambos. O escopo é limitado à navegação inicial da página, conforme a proposta e a segunda imagem fornecidas pelo mantenedor. O [registro de reformulação](reformulation.md#redesign-do-índice-de-pesquisas--13102026) descreve os textos e as expectativas substituídos.

| ID  | Requisito do índice                                                                                                               | Evidência exigida                                                            |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| I01 | Navegação nomeada pelo título “Explore nossas pesquisas” / “Explore our research”, com introdução e listas sem marcadores visuais | Nome acessível, títulos e estrutura HTML no contrato independente            |
| I02 | Dois grupos com títulos e descrições, lado a lado em telas grandes e empilhados no mobile; histórico complementar abaixo          | Ordem semântica e geometria nos quatro projetos Chromium e largura de 320 px |
| I03 | Quatro links nativos em ordem: línguas, Macro, Micro e histórico; destinos existentes e foco visível                              | Navegação por teclado, fragmentos e estados de foco com/sem JavaScript       |

O destino `#governance` permanece na seção existente e no acesso da Home. Os textos completos, grupos, registros históricos, identificadores e demais componentes do site não são alterados por esta correção de composição.

## Cards de NLP2 e ProIndL — 13/10/2026

A segunda correção de Pesquisas solicitada pelo mantenedor limita-se à apresentação de NLP2 e ProIndL em PT/EN. Os projetos passam a usar um componente reutilizável de visão geral: nome completo em destaque, sigla, resumo, três frentes de pesquisa e liderança separados. A descrição detalhada existente permanece disponível no próprio card pelo controle nativo “Conhecer o projeto” / “Explore the project”. Equipe, recursos e contatos são preservados. A síntese fornecida pelo mantenedor constitui uma orientação editorial autorizada, sem afirmar novos resultados, vínculos ou capacidades verificadas dos projetos. Ver [registro editorial](reformulation/2026-10-13-languages/editorial.md).

| ID  | Requisito dos cards                                                                                                                | Evidência exigida                                                                     |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| L01 | NLP2 e ProIndL como cards equivalentes, nessa ordem, com título completo `h3`, sigla e resumo próprios                             | Contrato manual de conteúdo, hierarquia de títulos e ordem semântica em PT/EN         |
| L02 | Três frentes de pesquisa em lista e liderança separada em cada card, sem misturá-la ao título                                      | Textos independentes e estrutura acessível                                            |
| L03 | Descrição extensa no controle nativo Conhecer o projeto; Equipe e Recursos e publicações abaixo, todos inicialmente fechados       | Abertura/fechamento por teclado, foco visível e conteúdo acessível com/sem JavaScript |
| L04 | Preservar `NLP2_B_eng`, `ProIndL_B_eng`, IDs dos painéis, listas nominais, URLs de recursos e os dois emails                       | Contrato de fragmentos, conteúdo detalhado e destinos preservados                     |
| L05 | Duas colunas quando cada card dispõe de pelo menos 30 rem; uma coluna no espaço menor, sem cortar textos, ilustrações ou controles | Geometria a 1440, 800, 390 e 320 px e revisão visual                                  |
| L06 | Componente Astro estático, CSS nativo e ilustrações SVG decorativas; nenhum novo script cliente, dependência ou destino de página  | Check/build, axe, links, publicação em subdiretório e inspeção do artefato            |

As descrições extensas continuam exigidas no HTML e nos controles expandidos; diminuir o texto inicialmente exposto não autoriza apagá-lo. A única correção textual adicional autorizada pelo mantenedor nesta tarefa remove da primeira pergunta de ProIndL EN um fragmento estranho sobre textos sintaticamente anotados, alinhando-a ao equivalente português. Os outros textos longos permanecem preservados. A âncora `languages`, o índice recém-revisado, Macro/Micro, HarpIA, KEML e os demais registros históricos não são alterados por esta correção. A execução e a revisão visual pertencem ao [registro de validação desta etapa](reformulation/2026-10-13-languages/validation.md), não aos resultados anteriores.

### Ilustrações fornecidas no Figma — 13/10/2026

O pedido posterior do mantenedor substitui as duas ilustrações grandes criadas na implementação por seus componentes exportados do Figma, aplicados aos respectivos cards em PT/EN. Os SVGs devem ser locais e íntegros, com dimensões intrínsecas de 240 × 240 e `viewBox="0 0 240 240"`, mantendo o caráter decorativo. O [registro editorial](reformulation/2026-10-13-figma-icons/editorial.md) identifica o arquivo, os nós, os nomes, os hashes e a data real de consulta.

| ID  | Requisito das ilustrações                                                                                                            | Evidência exigida                                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| L07 | NLP2 usa `research-nlp2-figma.svg`; ProIndL usa `research-proindl-figma.svg`, em PT/EN, sem redesenho ou mudança dos SVGs exportados | Associação manual por projeto, integridade dos arquivos, dimensões e revisão visual |
| L08 | Assets decorativos locais funcionam sem JavaScript e em publicação em subdiretório, mantendo proporções e conteúdo dos cards         | HTML compilado, nomes acessíveis preservados, URLs locais e geometria responsiva    |

Os requisitos L01–L06 continuam ativos. A substituição não altera os resumos, as descrições, as equipes, os recursos, os contatos ou os pequenos símbolos existentes. A qualidade e a revisão visual desta troca devem ser registradas separadamente em [validation.md](reformulation/2026-10-13-figma-icons/validation.md).

## Cards de governança — 13/10/2026

OBIA e HarpIA reutilizam o componente e a escala tipográfica dos cards de NLP2 e ProIndL. Governança continua sendo um único eixo: os cabeçalhos Macro e Micro ficam fora dos cards, imediatamente acima de OBIA e HarpIA, respectivamente. Os títulos dos projetos são `h4`, abaixo das frentes `h3` e do eixo `h2`. A síntese e as traduções estão no [registro editorial](reformulation/2026-10-13-governance-cards/editorial.md).

| ID  | Requisito                                                                                                                 | Evidência exigida                                                                                                        |
| --- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| G01 | Macro → OBIA e Micro → HarpIA, com cabeçalhos separados, títulos completos e identificadores discretos                    | Hierarquia semântica, ordem e associações independentes em PT/EN                                                         |
| G02 | Três frentes por projeto, com ícone, título e descrição; liderança separada                                               | Textos manuais e tipografia equivalente aos cards de línguas                                                             |
| G03 | Descrição integral de OBIA e HarpIA em Sobre o projeto / Sobre a plataforma, incluindo junho de 2022 e condições de uso   | Texto obrigatório preservado, expansão e fechamento por teclado com/sem JavaScript                                       |
| G04 | OBIA com dois painéis; HarpIA com três; recursos, equipe e contatos existentes preservados                                | Destinos e âncoras legados; formulário HarpIA sem email inventado; consolidação autorizada dos dois Resources EN de OBIA |
| G05 | CTA OBIA revela sua descrição; CTA HarpIA mantém a página oficial; nenhum destino vazio                                   | Foco visível, revelação nativa por fragmento e URLs PT/EN                                                                |
| G06 | Duas colunas quando há espaço para 30 rem por card; alturas e faixas alinhadas; cada frente precede seu projeto no mobile | Geometria a 1440, 800, 390 e 320 px, sem transbordamento, e revisão visual                                               |

O modelo admite frentes descritivas e contato externo. OBIA pode omitir Equipe e mantém email; HarpIA exige equipe e contato externo; NLP2/ProIndL continuam exigindo Equipe e email. Painéis e grupos continuam exigindo conteúdo; chamadas externas aceitam somente HTTP(S) e chamadas internas somente fragmentos definidos. A primeira implementação dos cards de governança usou ilustrações decorativas próprias; a substituição pelos SVGs fornecidos no Figma é definida abaixo. Os SVGs de NLP2 e ProIndL fornecidos no Figma permanecem intactos.

### Ilustrações de OBIA e HarpIA fornecidas no Figma — 13/10/2026

O mantenedor solicitou adotar as ilustrações de seu [arquivo Figma](https://www.figma.com/design/oRyXiLWMBUDsiVWzDeSs4k/?node-id=2-81) nos cabeçalhos de OBIA e HarpIA em PT/EN. Os SVGs completos exportados substituem as ilustrações próprias da primeira implementação, preservando dimensões intrínsecas de 240 × 240, proporções, transparência e todas as camadas. O [registro editorial](reformulation/2026-10-13-governance-figma-icons/editorial.md) identifica os nós, os assets, os hashes e a consulta de 13/10/2026.

| ID  | Requisito das ilustrações de governança                                                                                                 | Evidência exigida                                                                  |
| --- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| G07 | OBIA usa `research-obia-figma.svg`; HarpIA usa `research-harpia-figma.svg`, em PT/EN, preservando integralmente os exports SVG do Figma | Associação manual por projeto, integridade dos arquivos e revisão visual           |
| G08 | Imagens decorativas locais mantêm dimensões e proporções e funcionam sem JavaScript e em subdiretório                                   | Carregamento, geometria, nomes acessíveis preservados e URLs no artefato compilado |

Os requisitos G01–G06 continuam ativos. A troca altera somente a ilustração selecionada para cada cabeçalho, preservando layout, conteúdo, CSS, pequenos símbolos, controles, contatos e as imagens anteriores como registros do trabalho existente. A arte de HarpIA é adotada como fornecida pelo mantenedor no Figma; essa procedência não constitui verificação independente de um logo oficial. A consulta aos assets não altera `source` ou `retrievedAt` dos conteúdos institucionais. Resultados e capturas desta substituição devem ser registrados em [validation.md](reformulation/2026-10-13-governance-figma-icons/validation.md).

## Cards de linhas de pesquisa na Home — 14/10/2026

A seção “Nossas linhas de pesquisa” passa a apresentar os dois eixos em cards de estrutura equivalente, em PT/EN. Cada card contém título, descrição geral e região de navegação: NLP2 e ProIndL no eixo de línguas; Macro e Micro no eixo de governança. Os novos resumos são exclusivos da Home e seguem os textos fornecidos pelo mantenedor, com traduções equivalentes; a página Pesquisas conserva seus conteúdos. O [registro editorial](reformulation/2026-10-14-home-research/editorial.md) fixa os textos, os destinos e o limite de escopo.

| ID  | Requisito da Home                                                                                                                                                     | Evidência exigida                                                                                                   |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| H01 | Exatamente dois cards, na ordem línguas → governança, com título, resumo e rótulo de região navegável equivalentes                                                    | Conteúdo e hierarquia semântica independentes em PT/EN                                                              |
| H02 | Dois blocos de projetos e dois de governança; cada link reúne título, descrição curta e indicador decorativo                                                          | Textos, nomes acessíveis e agrupamento dos blocos                                                                   |
| H03 | Preservar os acessos gerais `#languages` e `#governance`; acrescentar acessos a `#NLP2_B_eng`, `#ProIndL_B_eng`, `#governance-macro` e `#governance-micro`            | Destinos válidos em PT/EN, navegação por teclado e foco visível com/sem JavaScript                                  |
| H04 | Duas colunas equivalentes quando houver pelo menos 30 rem por card, espaçamento de 32 px e regiões alinhadas; empilhamento com altura natural no espaço menor         | Geometria em desktop, tablet, mobile e 320 px, sem transbordamento, e revisão visual                                |
| H05 | Preservar fundo claro, borda superior institucional e escala tipográfica; símbolos e setas decorativos                                                                | Consistência visual, acessibilidade e nomes acessíveis preservados                                                  |
| H06 | Cards em Astro estático e CSS nativo, sem scripts próprios, páginas ou dependências; somente o incremento global do cabeçalho autorizado na revisão abaixo é admitido | Check/build, ausência de scripts nos cards, módulo global limitado ao cabeçalho, links e publicação em subdiretório |

As quatro sínteses editoriais da Home, duas por idioma, são alteradas por decisão expressa; as sínteses e os registros compartilhados de Pesquisas não mudam. Os quatro novos resumos são acrescentados à fixture editorial, preservando as frases iniciais anteriormente obrigatórias. A única expectativa anterior substituída é a substring PT `governança` por `Governança`, conforme a capitalização dos títulos preservados; EN e as demais assertivas continuam iguais. A fixture permanece manual e independente da aplicação. Resultados e capturas desta etapa pertencem ao [registro de validação](reformulation/2026-10-14-home-research/validation.md), sem reutilizar como aprovação os resultados de 13/10.

## Hero da Home — 14/10/2026

A apresentação inicial da Home PT/EN conserva seus títulos e a ilustração abstrata, reorganizando texto, chamada e imagem conforme a proposta do mantenedor. O novo acesso a Sobre usa “Conheça o C4AI” / “Discover C4AI”, com seta decorativa. O [registro editorial](reformulation/2026-10-14-home-hero/editorial.md) delimita esta correção e o ajuste da margem superior do título da seção seguinte; os cards de linhas de pesquisa, logos e demais componentes permanecem sujeitos aos contratos anteriores.

| ID   | Requisito do hero                                                                                                                                                                              | Evidência exigida                                                                                                                |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| HH01 | Preservar o título institucional `h1` em cada idioma e a ilustração abstrata original, local e proporcional, sem cortes; altura máxima da imagem de 400 px em desktop e 288 px no empilhamento | Conteúdo independente, imagem carregada, idioma, geometria e revisão visual                                                      |
| HH02 | Chamada Conheça o C4AI / Discover C4AI, com seta decorativa, destino Sobre por ID estável e altura mínima de 48 px                                                                             | Nome acessível, links PT/EN, teclado e foco visível com/sem JavaScript                                                           |
| HH03 | Duas colunas aproximadamente 52/48, separadas por 48–64 px, título de 40 px e entrelinha de 1,2 em desktop; 28 px entre título e chamada e padding vertical de 48 px                           | Geometria e hierarquia tipográfica, sem altura fixa do hero                                                                      |
| HH04 | Até 800 px, uma coluna na ordem título → chamada → imagem, título responsivo de 32–40 px e padding vertical de 32 px; altura natural e ausência de transbordamento em 320 px                   | Geometria em tablet/mobile e revisão visual PT/EN                                                                                |
| HH05 | Hero sem scripts próprios, dependências ou páginas; cards, logos, metadados e conteúdos preservados; somente o incremento global do cabeçalho autorizado na revisão abaixo é admitido          | Requisitos anteriores, ausência de scripts no hero, módulo global limitado ao cabeçalho, check/build, axe e URLs em subdiretório |

Somente as expectativas das chamadas “Saiba mais” / “About us” são substituídas pelos textos expressamente autorizados. Títulos, imagens e demais requisitos permanecem obrigatórios; a fixture não é derivada da implementação. Resultados desta etapa devem ser documentados em [validation.md](reformulation/2026-10-14-home-hero/validation.md), sem reutilizar a validação anterior dos cards como prova desta mudança.

### Fundo do banner inicial — 06/12/2026

HH06 — A malha verde-limão cobre o banner da Home em português e inglês até a borda inferior. O SVG local da camada Linhas usa traços de 1 px em `#8BFF56`. Sobre branco, a camada decorativa recebe 38% de opacidade e desfoque CSS de 0,213 px. O recorte repetível de 38 × 307 px mantém o passo horizontal de 38 px e oito intervalos verticais de 38 a 39 px, independentemente da largura da tela. A malha se alinha pela borda inferior, com a última fileira parcial de 16,5 px. A transição linear para branco começa no topo da terceira fileira de baixo para cima, a 93,25 px da borda inferior. A máscara atua apenas na malha. O teste responsivo verifica a escala, a repetição, a opacidade, a suavização, o alinhamento e o gradiente. [Quadro de referência no Figma](https://www.figma.com/design/XemNp33wSVJiBOCpKGvdHG/?node-id=1-2)

## Cabeçalho compartilhado — 14/10/2026

O cabeçalho PT/EN alinha logo, navegação principal e idiomas em telas largas, com navegação nativa recolhida nas larguras menores. O [registro da primeira implementação](reformulation/2026-10-14-header/editorial.md) permanece como histórico. A revisão solicitada posteriormente pelo mantenedor corrige seus controles e painéis conforme o [novo registro editorial](reformulation/2026-10-14-header-interactions/editorial.md). Na orientação final desta revisão, o mantenedor prefere hover no desktop e clique no texto com acesso direto às páginas gerais. Sobre/About e Notícias/News mantêm link de texto e controle de seta independente, sem divisor. No menu compacto, um divisor separa as opções de idioma dos destinos principais. Desde 06/12/2026, a ordem é Início/Home, Sobre/About, Pesquisas/Research e Notícias/News. O cabeçalho não inclui Recursos/Resources nem seus links para Publicações/Publications e NLP2 – Web Portal. Visão geral/Overview e Todas as notícias/All news continuam como primeiro link dos respectivos submenus. A troca de idioma permanece disponível.

| ID  | Requisito do cabeçalho                                                                                                                                                                                                                                         | Evidência exigida                                                                                                                       |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| C01 | Preservar o logo Figma, com largura proporcional de 144 px em desktop e 128 px no menu compacto                                                                                                                                                                | Asset íntegro, dimensões, nome acessível e revisão visual                                                                               |
| C02 | A partir de 1241 px, centralizar o menu entre duas colunas iguais na malha de até 1216 px. Barra branca de 72 px com borda inferior de 1 px. Em artigos sem tradução, reservar 112 px e permitir crescimento                                                   | Geometria em PT/EN, sem sobreposição ou corte                                                                                           |
| C03 | Início/Home e destinos preservados; links principais exatos com `aria-current="page"` e Notícias/News com `aria-current="location"` em artigos/paginações; seleção de idioma preservada                                                                        | Contrato independente de rótulos, rotas e indicação acessível do contexto                                                               |
| C04 | Até 1240 px, logo e controle nativo em Grid/Flexbox; Menu fechado e Fechar/Close aberto; barra fechada de 64 px e ícones de 16 px; opções em linhas completas e idiomas ao final                                                                               | Teclado, estados nativos, foco visível, ordem de leitura e funcionamento com/sem JavaScript                                             |
| C05 | Somente a variante correspondente à largura é visível/focável; idiomas e tradução ausente preservados; IDs únicos e grupos `name` distintos entre desktop e compacto                                                                                           | Percurso de foco, grupos nativos, idioma, artigos sem tradução e 320 px sem transbordamento                                             |
| C06 | Alvos de 44 × 44 px, exceto setas desktop de 24 × 44 px conforme orientação final; chevrons decorativos sem transição com movimento reduzido, links primários em Nunito Sans local de 16 px, página atual com peso 700 e traço de 2 px                         | Geometria dos alvos, nomes acessíveis, hover/foco, axe e revisão visual                                                                 |
| C07 | Sobre/About e Notícias/News com link direto e seta própria de 24 px no desktop ou 44 px no compacto, sem divisor; nomes Seções de/Sections of; links gerais primeiro nos painéis                                                                               | Clique no texto, expansão pela seta, nomes distintos, teclado, dimensões por variante e destinos PT/EN                                  |
| C08 | Menu compacto com logo no fluxo, opções em linhas completas; texto ocupa a largura restante e seta mantém 44 px à direita; sublinks indentados imediatamente abaixo deslocam as opções seguintes                                                               | Geometria dos dois controles, foco, texto legível, 320 px, zoom e transição 1240/1241 px                                                |
| C09 | Painéis desktop posicionados pelo próprio acionador; Sobre/About e Notícias/News alinhados ao início                                                                                                                                                           | Painel contido na janela, dimensões adequadas aos textos e revisão visual PT/EN                                                         |
| C10 | Página atual com peso/sublinhado; hover com fundo suave; submenu aberto com fundo persistente no conjunto texto/seta e seta invertida instantaneamente com movimento reduzido; foco visível independente desses estados                                        | Estados fechados/abertos, mouse/teclado, contraste, axe e movimento reduzido                                                            |
| C11 | Desktop com um submenu aberto; hover de mouse abre; saída de ponteiro ou foco fecha após 150 ms somente quando ambos estão fora; clique externo fecha e Escape fecha devolvendo foco à seta; sem JavaScript, expansão pela seta e destinos nativos preservados | Hover, travessia até o painel, exclusividade por name/fallback, clique externo, Escape/foco e projetos sem JavaScript                   |
| C12 | Astro estático, TypeScript estrito e CSS nativo; somente um incremento de interação do cabeçalho, sem dependências; cards e hero não recebem scripts próprios                                                                                                  | HTML/módulo compilados, escopo do código, artefato de publicação em subdiretório e suíte completa                                       |
| C13 | Distância visual rótulo–chevron de 8 px, igual nos dois grupos desktop; SVG centralizado na área de seta de 24 × 44 px no desktop ou 44 × 44 px na coluna compacta; sem divisores texto/seta                                                                   | Medir bordas do rótulo e do SVG nos dois grupos PT/EN e conferir geometria por variante                                                 |
| C14 | Três distâncias visuais iguais de 32 px entre as quatro opções desktop, medidas do último conteúdo visível ao próximo rótulo; chevron comum de 12 × 12 px; setas de 24 × 44 px sem extensão clicável no espaço entre itens                                     | Medir três intervalos PT/EN e limites clicáveis reais, sem margens negativas ou sobreposição; igualdade não inferida somente do gap CSS |
| C15 | No compacto, os dois chevrons de Sobre/About e Notícias/News alinhados no mesmo eixo à direita; slots de 44 px centralizados a 22 px da borda direita do menu e rótulos a 12 px da esquerda                                                                    | Geometria PT/EN a 320, 390, 800, 1239 e 1240 px, antes/depois de expandir; foco e nomes acessíveis preservados                          |
| C16 | Cabeçalho visível durante a rolagem em PT/EN, inclusive em artigos com aviso de tradução. Âncoras e foco visíveis abaixo da barra. Em telas baixas, as opções do menu móvel rolam com o controle de fechar ao alcance.                                         | Verificar início, meio e fim, teclado, toque e fragmentos, com e sem JavaScript, a 1240 e 1241 px e em paisagem.                        |

A seleção de idioma usa texto de 16 px. O idioma atual recebe peso 600 e fundo `#EDF3F3` em uma área visual de 44 px de altura, raio de 4 px e 12 px de cada lado. Os dois links têm alvo mínimo de 44 × 44 px e contorno de foco independente. As medidas do seletor e do menu seguem o [Design System Web](https://www.figma.com/design/KemsrYxKoX7h1XeKTNlKqW/?node-id=12-2). H06 e HH05 admitem exclusivamente o incremento global autorizado para abrir painéis desktop por hover de mouse, fechar após saída com tolerância de 150 ms, fechar ao clicar fora ou pressionar Escape e preservar exclusividade em navegadores sem suporte a `details[name]`; a Home continua sem scripts de hero/cards. Isso substitui a expectativa de ausência absoluta de scripts na Home por uma verificação limitada desse módulo compartilhado, preservando a navegação essencial sem JavaScript.

## Banner e canais de Sobre — 15/10/2026

A abertura de Sobre/About passa a seguir a segunda referência visual fornecida pelo mantenedor: fotografia institucional preservada, conteúdo alinhado à esquerda, título direto, descrição complementar e ação principal para Pesquisas no mesmo idioma. Os canais YouTube/Flickr passam a uma seção compacta e semanticamente subordinada, sem competir com a apresentação. O [registro editorial](reformulation/2026-10-15-about-intro/editorial.md) documenta os textos, destinos e expectativas substituídas.

| ID  | Requisito da abertura de Sobre                                                                                                                            | Evidência exigida                                                            |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| S01 | Um h1, descrição breve e CTA nativo para Pesquisas, com rota PT/EN por identificador estável                                                              | Contrato independente, metadados e navegação por teclado nos quatro projetos |
| S02 | Fotografia original, gradiente horizontal, eixo esquerdo compartilhado e altura ajustável ao conteúdo                                                     | Revisão visual, geometria e ausência de sobreposição                         |
| S03 | Um h2 contextual, dois h3 dos canais, descrições curtas, ícones/setas decorativos e links originais preservados                                           | Conteúdo, semântica, nomes acessíveis, foco e URLs                           |
| S04 | Dois cartões claros e compactos no desktop; ações abaixo do texto em larguras intermediárias e cartões empilhados até 700 px                              | Geometria em 1440, 1280, 1024, 768, 390 e 320 px, com/sem JavaScript         |
| S05 | Sequência banner → canais → apresentação institucional; a segunda correção de 15/10 distribui apresentação, missão/visão e localização em blocos próprios | Ordem, espaçamento, conteúdo histórico e capturas                            |
| S06 | Astro estático, CSS nativo e ausência de dependências ou scripts próprios na seção                                                                        | Build, inspeção do HTML e suíte completa                                     |

## Apresentação e localização de Sobre — 15/10/2026

A segunda correção reorganiza a antiga composição assimétrica em três blocos independentes, conforme a nova referência fornecida pelo mantenedor. O [registro editorial](reformulation/2026-10-15-about-overview/editorial.md) documenta a preservação integral do conteúdo e o destino das ações.

| ID  | Requisito dos blocos institucionais                                                                                               | Evidência exigida                                                                 |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| A01 | Apresentação com dois parágrafos visíveis, foto principal à direita e detalhamento nativo do restante do texto                    | Conteúdo independente, uma foto, abertura por clique/teclado com e sem JavaScript |
| A02 | Missão e visão completas, lado a lado e com mesma hierarquia, largura e altura no desktop                                         | Textos obrigatórios, títulos e geometria                                          |
| A03 | Localização própria com segunda foto à esquerda, título, descrição, endereço/CEP e ação para o contato com mapa existente         | Conteúdo, URL PT/EN, fragmento válido e chegada ao contato por Enter              |
| A04 | Fotos únicas, alturas desktop proporcionais (principal 320 px e localização 256 px), enquadramento e descrição alternativa visual | Assets, dimensões, revisão visual e leitura acessível                             |
| A05 | Duas colunas acima de 900 px; empilhamento e ordem de leitura coerentes até 900 px; sem transbordamento com detalhamento aberto   | Geometria em 1440, 1280, 1024, 900, 768, 390 e 320 px                             |
| A06 | Banner/canais anteriores e todas as seções após a antiga apresentação preservados; site estático sem dependências novas           | Comparação estruturada, testes anteriores e suíte completa                        |

## Liderança de Sobre — 16/10/2026

A terceira reformulação de Sobre/About apresenta os seis profissionais em cartões padronizados, conforme a segunda referência visual fornecida pelo mantenedor. Os subtítulos descrevem os cargos e a ordem já aprovados: não instituem departamentos ou um novo organograma. A condensação das biografias substitui as versões extensas de E05; as fontes, correções de informações conflitantes e expectativas anteriores estão no [registro editorial](reformulation/2026-10-16-about-leadership/editorial.md).

| ID   | Requisito de liderança                                                                                                                                                                | Evidência exigida                                                              |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| LD01 | Título h2, introdução contextual, dois grupos com h3 e os seis nomes como h4 na ordem aprovada                                                                                        | Contrato manual independente em PT/EN e estrutura semântica                    |
| LD02 | Cartões com foto, nome, cargo, afiliação e biografia separados; cargo de João Paulo Veiga sem qualificadores                                                                          | Textos, cargos, afiliações e ordem de leitura, com e sem JavaScript            |
| LD03 | Retratos originais circulares de 128 px, alinhados à esquerda; bordas discretas e superfície clara; nome 21 px, cargo 16 px, afiliação 14 px e biografia 16 px                        | Assets, texto alternativo, geometria e revisão visual                          |
| LD04 | Três colunas a partir de 1100 px, duas entre 701 e 1099 px e uma até 700 px; altura automática e bordas alinhadas em cada linha                                                       | Geometria em 1440, 1100, 1099, 701, 700, 390 e 320 px, sem transbordamento     |
| LD05 | Biografias concisas com até 45 palavras, sem completar textos curtos com fatos não confirmados; três URLs existentes com rótulos consistentes e seta decorativa; nenhum link fictício | Conteúdo independente, destinos preservados, teclado, foco e posição dos links |
| LD06 | Preservar pessoas, ordem, fotos, âncoras, composição anterior de apresentação/canais e seções seguintes; Astro estático e CSS nativo sem dependências ou scripts próprios             | Comparação estruturada, hashes, testes anteriores e suíte completa             |

## Escopo migrado e futuro

A tarefa de migração autorizou Home, Sobre, Pesquisas e Notícias em PT/EN, mais os 26 artigos distintos inventariados (14 PT/12 EN). As rotas e o mapa antigo–novo estão em [migração](migration.md). Na migração, Sobre incluía pessoas, comitês, difusão, diversidade, parceiros e contato; a atualização de 06/10 altera essa seleção conforme o contrato acima. Pesquisas preserva os oito registros migrados com descrições, lideranças, equipes, recursos e contatos, agora com KEML no histórico, e acrescenta a síntese de HarpIA. Notícias mantém submenus temáticos, oito entradas por página, busca progressiva e indicação de traduções ausentes. Fontes e imagens recuperáveis são locais. Arquivos de categoria/autor/data, bibliografia, oportunidades, parceiros e portais associados permanecem externos; a retirada de links dos menus não remove esses acervos.

O contrato original prevê aproximadamente seis páginas por idioma: inicial, apresentação, dois subprojetos, equipe e contato. A identificação dos **dois subprojetos** e a extração de equipe/contato para páginas próprias ainda são futuras. Os oito desafios encontrados não são automaticamente esses subprojetos. A ampliação autorizada nesta tarefa não autoriza migração integral de todos os acervos encontrados.

A aprovação editorial de 06/10 limita-se aos textos e às mudanças explicitamente indicados. A revisão institucional dos demais dados, direitos, traduções ausentes, redirecionamentos de servidor, design definitivo e infraestrutura USP permanecem pendentes. Não há formulário de contato ou backend. A raiz neutra e o antigo `/` inglês exigem decisão explícita no lançamento.

## Fora desta etapa

React, Tailwind, backend, banco de dados, CMS, autenticação e publicação automática no servidor da USP. Nenhuma dependência nova foi instalada na migração. Lighthouse CI, mutação, comparação automatizada de screenshots, medição global de cobertura e ferramentas de fronteiras arquiteturais não são dependências deste projeto.

As rotas futuras não são usadas como origem da suíte. `tests/e2e/requirements.ts` é um contrato independente: excluir uma página ou uma entrada do mapa não altera as expectativas obrigatórias. Mudanças de requisitos devem ser explicadas no PR, junto com seus novos testes.

## Primeiro clique após hover — 14/10/2026

No desktop, a abertura de um painel fechado por hover de mouse fica pendente de confirmação: o primeiro clique no acionador mantém o painel aberto e consome essa marcação; o segundo fecha normalmente. Reentrar em um painel já aberto não renova a confirmação. Fechamento, mudança de breakpoint e ativação por Enter/Espaço limpam a marcação. Teclado, toque, links diretos e navegação sem JavaScript preservam a alternância nativa.

O teste de regressão cobre PT/EN e os três acionadores, com clique real partindo de fora do menu, segundo clique, hover explícito, reabertura, reentrada e Enter/Espaço após hover. Os projetos sem JavaScript verificam os dois cliques nativos; nenhuma verificação anterior é removida.

## Marcas, galeria e sede em Sobre — 30/10/2026

Em Sobre/About, os links dos canais devem usar exatamente “Acessar YouTube”/“Visit YouTube” e “Acessar flickr”/“Visit flickr”. O YouTube mantém `https://www.youtube.com/c/C4AIUSP`; o flickr passa a apontar para a galeria de álbuns do C4AI em `https://www.flickr.com/photos/195298871@N06/albums`, em vez de uma fotografia específica. Essa decisão substitui a preservação do destino original prevista em S03, mantendo os demais requisitos de conteúdo, semântica, nomes acessíveis e navegação.

O pequeno rótulo acima de “Onde estamos”/“Where we are” passa a “Sede”/“Headquarters”, com a estilização existente em caixa alta. Títulos, descrição CIAAM/InovaUSP, endereço/CEP, fotografias, âncoras, contato e mapa permanecem. A alteração se restringe ao conteúdo de Sobre/About; rodapé e artigos históricos mantêm suas grafias e destinos. A implementação e os resultados pertencem ao [registro da etapa](reformulation.md#marcas-galeria-e-sede-em-sobre--30102026).

## Projetos anteriores e foto de Pesquisas — 30/10/2026

O índice e o título da seção histórica de Pesquisas passam a usar “Projetos anteriores”/“Previous projects”, com o link “Consultar projetos anteriores”/“Browse previous projects”. Essa decisão substitui os rótulos anteriores de I02/I03 e da organização histórica, preservando a descrição, a âncora `previous-research`, seus destinos e a ordem OceanML, MClimate, AI Health, AgriBio e KEML.

O destaque de Pesquisas PT/EN deve conter uma única fotografia decorativa local: `/media/06fcd48f000b.jpg`, já utilizada em Sobre. Deve carregar prioritariamente, com `alt` vazio, dimensões naturais de 2560 × 1707, enquadramento `cover` e opacidade de 25%. Somente esse destaque recebe a base escura `#173f46`; título, descrição, alinhamento e espaçamento permanecem. Não há galeria, carrossel, novo arquivo de imagem ou JavaScript adicional. O caminho deve incorporar a base de publicação. Decisões, procedência e validação pertencem ao [registro da etapa](reformulation.md#projetos-anteriores-e-foto-de-pesquisas--30102026).

## Equipes dos projetos — 06/12/2026

Em PT/EN, os painéis Equipe/Team de NLP2, ProIndL, KEML, AI Health e AgriBio exibem apenas os nomes, um por item, na ordem das [tabelas de referência](migration.md#equipes-dos-projetos). A decisão atualiza E03 e L04. Omitir os painéis de equipe de OceanML e MClimate e as listas de ex-integrantes de KEML e AgriBio. Preservar os demais painéis, contatos e links de recursos.

O cabeçalho exibe apenas Equipe ou Team. A contagem serve exclusivamente para ativar a rolagem. Na HarpIA, contar as nove pessoas citadas nas quatro funções e manter o link para os créditos. Até dez integrantes, usar altura automática. Acima de dez, restringir apenas a lista a dez linhas de texto ou metade da altura visível da tela, o que for menor. Omitir o aviso de rolagem em PT/EN, identificar a região pelo projeto e permitir foco e rolagem nativos. Na impressão, os painéis abertos exibem todos os nomes.

Nos painéis abertos com mais de dez pessoas, manter a barra vertical visível em repouso, com trilho e indicador contrastantes. Respeitar as cores forçadas do sistema e a impressão integral.

## Difusão, contato e privacidade em Sobre/About — 07/12/2026

A implementação segue os [mockups bilíngues ajustados no Figma](https://www.figma.com/design/GPv8QFJSCK8FgLxwaFvJqb?node-id=7-38). Difusão e Contato usam o H2 de Liderança, com 1 rem de espaço inferior e sem filete. No desktop, a descrição de difusão acompanha o cartão compacto do coordenador, e os dados de contato ficam à esquerda do mapa. As duas grades passam a uma coluna até 900 px. O bloco de privacidade fecha a sequência com título próprio e link para a equipe.

As âncoras do menu e da sede continuam sendo `#difusao` / `#outreach` e `#contato` / `#contact`. O aviso pode ser acessado por `#privacidade` / `#privacy`. O cartão usa o retrato e a identificação de Fernando Osório em Liderança e aponta para `#leadership-fernando-osorio`. Os três contatos por e-mail usam `c4ai@usp.br`; o telefone usa `tel:+551126481695`. A figura mantém o iframe interativo do Google Maps, com carregamento inicial e política `no-referrer`. Sua legenda identifica o campus Butantã e oferece a rota para o endereço do C4AI mesmo se o provedor do mapa estiver indisponível.

Os seis ícones lineares são exportações dos componentes do Figma baseados em Feather v4.29.2. A [licença dos ícones](../public/media/about-icons-LICENSE.txt) acompanha os arquivos distribuídos pelo site.

## Terminologia de PLN em português

Usar “processamento de língua natural”, “modelos de língua”, “grandes modelos de língua” e “língua falada” na redação editorial, inclusive nos metadados. Preservar a grafia dos nomes oficiais e das citações, além de expressões com sentido próprio como “linguagem neutra”.

Em Pesquisas/Research, os registros de OceanML, MClimate, AI Health, AgriBio e KEML apresentam os dados de pesquisa sem blocos de contato. A regra se aplica à seção de projetos anteriores nos dois idiomas.

## Cards de projetos anteriores — 09/12/2026

Os cinco projetos usam a grade de duas colunas da página de pesquisa. OceanML e MClimate ocupam a primeira linha, AI Health e AgriBio a segunda, e KEML inicia a terceira. Os cartões de cada par alinham a borda inferior, o divisor e a liderança pela altura do conteúdo. Até 700 px, passam a uma coluna na mesma ordem de leitura.

Cada card apresenta a sigla, o nome completo e a descrição. Uma linha de 1 px com 16 px de espaço acima e abaixo separa a descrição do rótulo Liderança/Leadership. Os nomes aparecem 4 px abaixo do rótulo. Os painéis nativos de equipe e recursos, quando presentes, ficam depois da liderança. O peso seminegrito da Nunito Sans é servido localmente, sob a mesma licença dos demais pesos. [Mockups no Figma](https://www.figma.com/design/sB1so7cSwyUMywYZeDuFxD?node-id=2-25)

## Notícias e eventos em português e inglês — 11/12/2026

A página de entrada dá acesso a Notícias, Histórico de eventos, Imprensa e Canais, nessa ordem, com quatro links internos de igual destaque. Na versão inglesa, os atalhos são News, Event history, Press e Channels. A busca abrange os títulos e textos de notícias e artigos do idioma atual. O texto de cada notícia leva à sua página no novo site. A segunda página mantém a busca, a paginação, a ordem editorial e a troca de idioma na página correspondente. [Referência visual no Figma](https://www.figma.com/design/qY9mtrq5O8RJKkD4Vmzk6p/?node-id=4-21)

O índice do acervo usa as âncoras públicas existentes e inclui a seção de imprensa. Cada registro contém título, destino, data e créditos quando disponíveis. Os cinco grupos de eventos reúnem 54 registros por idioma. A imprensa reúne 32 registros em português e 30 em inglês. A área de publicações oferece os demais artigos disponíveis no idioma e os cinco posts mais recentes. YouTube, Instagram e Flickr aparecem antes do rodapé. A listagem dispensa a agenda e a navegação pelas categorias do site anterior. Os artigos individuais conservam a barra lateral e a agenda sob demanda.

A listagem PT/EN segue o padrão de Sobre e Pesquisas. O título da página, os títulos das seções, os atalhos, os links do acervo e dos canais, as datas, os créditos e as descrições usam Nunito Sans regular (400). Os títulos dos grupos de eventos usam 400. Os títulos dos cartões, o rótulo da busca e o do índice usam negrito (700). Na paginação, o destino atual recebe peso 700 e os demais usam 400. Os títulos dos cartões conservam o mesmo peso nas duas páginas.

Na primeira página, a busca fica à direita do título em telas acima de 760 px. Em telas menores e na segunda página, fica abaixo dele. O título e o campo mantêm suas posições e dimensões ao digitar, exibir resultados e limpar a consulta. A ação “Limpar busca” / “Clear search” apaga a consulta e devolve o foco ao campo. O título dos canais segue a escala das seções principais. No celular, o cabeçalho da imprensa usa a superfície neutra dos grupos do acervo.

## Publicação editorial — 13/12/2026

Os números de 11/12 descrevem o acervo de referência. Novas publicações seguem o [manual do administrador](../publicacoes/MANUAL-DE-PUBLICACAO.md) e devem entrar sem edição do código ou das referências históricas. O site permanece estático. A prévia aceita rascunhos identificados, mas qualquer rascunho ativo bloqueia a compilação. A pasta de guarda e os modelos ficam fora do conteúdo publicado.

O idioma das notícias vem da pasta. Nomes iguais em PT e EN formam pares. Eventos e imprensa aparecem nos idiomas dos títulos fornecidos no mesmo arquivo. Cada grupo é exibido em ordem cronológica decrescente, preservando a ordem histórica em empates. As notícias mantêm oito entradas por página cheia e cinco publicações recentes. Se uma listagem paginada não tiver equivalente, o seletor leva ao início da outra listagem e o HTML não declara alternativas inexistentes.

A busca local por idioma inclui também resumo e autoria de novas notícias, títulos e créditos de eventos e imprensa e a categoria dos eventos. Os resultados distinguem páginas internas de destinos externos diretos. O acervo e os links funcionam sem JavaScript.
