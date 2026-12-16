# Como publicar no site do C4AI

Abra a pasta `publicacoes/`, onde está este manual. Todas as pastas de modelos, textos, fotos e rascunhos citadas abaixo ficam aqui.

**Na primeira vez**, peça à equipe técnica que [prepare o computador e o acesso ao servidor](../docs/publishing.md). O domínio e a pasta do site ficam no arquivo `.env`. Você pode visualizar o conteúdo antes de definir o domínio.

## 1. Escolha o modelo

Faça uma cópia do modelo na pasta indicada e dê um nome à cópia. Os exemplos são fictícios. Substitua os textos, datas e endereços antes de publicar.

| O que você quer publicar             | Modelo                                 | Onde salvar a cópia                 |
| ------------------------------------ | -------------------------------------- | ----------------------------------- |
| Notícia ou convite com texto próprio | [noticia.md](modelos/noticia.md)       | `noticias/pt/` ou `noticias/en/`    |
| Gravação ou link de evento           | [evento.yaml](modelos/evento.yaml)     | Uma das pastas de `eventos/` abaixo |
| Entrevista ou reportagem externa     | [imprensa.yaml](modelos/imprensa.yaml) | `imprensa/`, sem subpastas          |

Para eventos, a pasta determina a categoria no **Histórico de eventos**.

| Categoria                  | Pasta                     |
| -------------------------- | ------------------------- |
| Perspectivas em Seminários | `eventos/seminarios/`     |
| Mesa Redonda               | `eventos/mesas-redondas/` |
| Tech Law                   | `eventos/tech-law/`       |
| Encontros C4AI             | `eventos/encontros/`      |
| ChatBot & ChatGPT          | `eventos/chatgpt/`        |

Escolha um nome curto e estável, como `oficina-de-dados.md` ou `debate-sobre-ia-2026.yaml`. Use letras minúsculas sem acentos, números e hífens entre palavras. Mantenha a extensão original e remova `.txt` se o editor a acrescentar.

## 2. Preencha a cópia

Use um editor de texto simples. Mantenha os nomes dos campos, o espaço depois dos dois-pontos e as aspas retas. Para usar uma linha opcional iniciada por `# `, retire esses dois caracteres e preencha o campo. Escreva a data na ordem ano, mês e dia, como `'2026-03-17'`. A data define a ordem na página. **Uma data futura não agenda a publicação.**

### Notícias

Preencha `titulo`, `data` de publicação e `resumo`. Se quiser, informe `autor` e `fonte` com o endereço completo da publicação original. Preserve as duas linhas com `---` e escreva o texto depois da segunda. Use Markdown, sem código HTML.

- Separe os parágrafos com uma linha em branco.
- Use `## Programação` para um subtítulo. O site já mostra o título principal.
- Para levar o leitor a um subtítulo como `## Inscrições`, escreva `[Veja como participar](#inscrições)`. Confira o destino do link na prévia.
- Para mostrar um exemplo de código, coloque uma linha com três crases antes dele e outra depois. Dentro do exemplo, um comentário como `# Normalize os dados` aparece como parte do código.
- Para um link interno, escreva `[Conheça as pesquisas](/pt/pesquisas/)`. Comece o endereço com `/`, sem o domínio ou a pasta do servidor.

**Imagens.** Copie fotos autorizadas para `noticias/imagens/`. Use arquivos JPG, JPEG, PNG ou WebP com nome e extensão em minúsculas. A mesma foto pode servir aos dois idiomas.

- Para uma capa, informe `imagem: 'oficina.jpg'` e descreva o que a foto mostra em `imagem_alt`.
- Para uma foto dentro do texto, escreva `![Participantes comparam gráficos](/media/noticias/oficina.jpg)`. Adapte a descrição à imagem.
- Se a prévia ou a geração indicar uma imagem incompleta ou danificada, copie novamente a foto original para `noticias/imagens/` e tente de novo. Se o erro persistir, abra a original em um editor de imagens e salve uma nova cópia.

**Tradução.** Salve as versões em `noticias/pt/` e `noticias/en/` com o mesmo nome. Você pode acrescentar a tradução depois. O nome define o endereço público. Por exemplo, `noticias/pt/oficina-de-dados.md` gera `/pt/noticias/oficina-de-dados/`. Mesmo se o título mudar, preserve o nome do arquivo para manter os links.

### Eventos e imprensa

Use um arquivo por registro. Preencha `data` de realização do evento ou da publicação na imprensa, `link` e pelo menos um título. Cole o endereço completo, como o link de compartilhamento do YouTube.

Use `titulo` para português e `titulo_en` para inglês. Inclua ambos **no mesmo arquivo** ou apague a linha do idioma que não deseja publicar.

Se quiser, identifique participantes ou veículos em `creditos`. Esse texto vale para ambos os idiomas. Preencha `creditos_en` para exibir créditos diferentes em inglês.

## 3. Confira a prévia

Abra o terminal em `publicacoes/` ou na pasta do projeto, um nível acima. Digite o comando e pressione Enter.

```sh
npm run visualizar
```

Abra [a prévia local](http://127.0.0.1:4322/) ou o endereço indicado no terminal. Ela funciona somente neste computador. Em **Notícias e eventos**, confira a seção correta, as imagens, os links e a troca de idioma. Abra a gravação ou reportagem e confirme o destino. O sistema verifica o formato do link, mas não confirma se o conteúdo está disponível.

Para encerrar, pressione **Ctrl+C** no terminal. Se criar um arquivo com a prévia aberta, encerre e execute o comando novamente.

## 4. Gere o site

Os modelos vêm com `rascunho: true`. Esses itens aparecem na prévia e **bloqueiam a geração de todo o site** enquanto estiverem nas pastas de publicação.

- Para publicar, troque a linha por `rascunho: false`, sem aspas, e salve.
- Para guardar um texto e publicar os demais, mova o arquivo para `rascunhos/`. Essa pasta fica fora do site e do Git. Guarde uma cópia de segurança separada.

Encerre a prévia e execute o comando abaixo no mesmo terminal.

```sh
npm run gerar
```

Aguarde **Site gerado em** e confira se o destino termina em `dist`. A pasta `dist/` fica ao lado de `publicacoes/`, na pasta do projeto. Se ocorrer um erro, **não envie arquivos**. Uma versão anterior pode continuar em `dist/`. Leia o nome do arquivo e a orientação no terminal, corrija a cópia e tente novamente. Para erros de `SITE_URL` ou `BASE_PATH`, peça à equipe técnica que confira o arquivo `.env`.

## 5. Publique no servidor da USP

**Substitua a versão completa do site.** Se você apenas copiar os novos arquivos por cima dos antigos, uma notícia ou foto retirada poderá continuar acessível pelo endereço antigo.

1. Guarde uma cópia dos arquivos editoriais e das imagens. Preserve a versão anterior do site fora da área pública para poder restaurá-la.
2. Pelo método combinado com a USP, envie **todo o conteúdo de `dist/`**, incluindo `_astro/`, para uma pasta nova e vazia. Não envie a própria pasta `dist/`, a pasta `.test-dist/`, o arquivo `.env` ou o projeto inteiro.
3. Depois de concluir a transferência, ative a nova pasta como versão pública. Se o servidor só permitir atualizar a pasta atual, peça à equipe da USP que sincronize o conteúdo de `dist/` e remova apenas os arquivos da versão anterior que saíram do site. Preserve as configurações do servidor.
4. Confira a página inicial, o novo conteúdo e os links. Se retirou uma notícia ou foto sem substituí-la, abra o endereço antigo e confirme que aparece “Página não encontrada” (404). Se o conteúdo ainda aparecer, peça à equipe da USP que verifique os arquivos antigos e o cache do servidor.
5. Se a nova versão apresentar falhas, restaure a cópia anterior com a equipe da USP e confira o site novamente.

O comando de geração prepara arquivos no computador. A publicação da USP é manual. O GitHub Pages tem um processo de publicação separado.
