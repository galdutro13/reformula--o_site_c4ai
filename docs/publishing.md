# Publicação estática e rollback

## Configuração

O servidor institucional recebe **somente o conteúdo de `dist/`**. Não instale Node, npm ou dependências do projeto nele. O administrador segue o [manual de publicação](../publicacoes/MANUAL-DE-PUBLICACAO.md). A equipe técnica prepara o ambiente uma vez, confirma o destino com a USP e mantém uma cópia de segurança dos arquivos editoriais.

Copie `.env.example` para `.env` e preencha `SITE_URL` com a origem HTTPS confirmada pela equipe responsável. Não há um domínio real presumido nesta base. A variável aceita somente origem, sem usuário/senha, caminho, query, fragmento ou porta não padrão. Domínios locais, IPs e domínios reservados para exemplos são rejeitados.

`BASE_PATH=/` publica na raiz. Para um subdiretório confirmado, use, por exemplo, `BASE_PATH=/c4ai/`; este exemplo representa apenas um caminho. A base deve começar e terminar com `/`, com segmentos de letras ASCII, números, `_` ou `-`, sem segmentos relativos. Links, favicon, CSS, canonical e hreflang incorporam a base. Não coloque a base dentro de `SITE_URL`.

`.env` é local e ignorado pelo Git. Variáveis do processo têm precedência sobre `.env`, pelo carregamento nativo do Node. `build:local` e E2E não carregam `.env`; a origem de teste é explicitamente `http://127.0.0.1:4321`.

## Preparação do ambiente e conferência técnica

```sh
nvm use
npm ci
npx playwright install chromium
npm run quality
npm run gerar
npm run preview
```

`build` falha sem origem válida. `preview` requer a mesma configuração de publicação e serve os arquivos de `dist/`; ele não é um servidor de produção. Inspecione o HTML e os metadados, verificando que o domínio corresponde ao aprovado. A validação sintática não comprova propriedade nem existência de um domínio.

O teste de publicação incluído em `quality` gera um artefato temporário com subdiretório, verifica HTML e o remove. Ele não cria uma publicação nem valida uma infraestrutura externa. `.test-dist/` tem `noindex` e nunca deve ser enviado ao servidor.

## Rotina editorial

Execute `npm run visualizar` e `npm run gerar` na raiz do projeto ou em `publicacoes/`. O npm usa o mesmo projeto nos dois casos. O arquivo `.env` e a saída `dist/` continuam na raiz.

`npm run visualizar` inicia o servidor de desenvolvimento local na raiz, com porta preferencial 4322, sem exigir domínio. Confira os conteúdos marcados com `[Rascunho]` ou `[Draft]`. Encerre a prévia antes de gerar. A pasta `publicacoes/rascunhos/` fica fora das coleções e do Git. Mantenha um backup separado.

`npm run gerar` e `npm run build` executam o mesmo processo de produção. A verificação dos arquivos ativos precede a do domínio. A geração local, a de produção e a verificação estática rejeitam rascunhos ativos. Uma data futura não adia a publicação.

A compilação completa ocorre em uma pasta temporária ao lado do destino. A substituição de `dist/` ou `.test-dist/` ocorre somente depois do sucesso e da verificação do índice. Se houver erro, corrija a causa e repita o comando antes de enviar arquivos. A pasta visível pode ser a versão anterior. Para os ensaios técnicos com `--outDir`, indique uma pasta nova ou vazia.

## Publicação manual

1. Confirme domínio, base e configurações do servidor com a equipe USP. Registre a versão/revisão e os resultados de qualidade.
2. Empacote o conteúdo de `dist/`, identifique a release com data e revisão e guarde seu checksum junto aos registros. Preserve o artefato anterior antes de substituir arquivos.
3. Transfira o conteúdo de `dist/` para um diretório novo e vazio. Após conferir a transferência, troque o diretório ou symlink ativo de forma atômica e mantenha a versão anterior fora da área pública. Se a infraestrutura exigir atualização no mesmo diretório, combine uma janela de manutenção com a USP. Compare as duas versões e sincronize a pasta do site, removendo somente arquivos da versão anterior ausentes em `dist/`. Confira a lista de exclusões antes de aplicar a mudança e preserve configurações do servidor e arquivos de outros serviços.
4. Configure `index.html` como índice dos diretórios, a base correta e `404.html` como documento de erro com **status HTTP 404**. Não configure fallback SPA que responda 200 a toda URL inexistente. Verifique também URLs sem barra final e preserve parâmetros ao normalizar rotas.
5. Faça verificações de `/`, `/pt/`, `/en/` e de uma URL inexistente, acrescidas da base quando houver. `/` deve abrir a Home portuguesa com 200 e manter a URL; `/pt/` deve permanecer acessível com 200, mesmo conteúdo e canonical da raiz; `/en/` deve abrir a Home inglesa. Confira troca de idioma pelo cabeçalho, logo/Início e retorno da 404, canonical, hreflang, favicon, demais assets, teclado e comportamento sem JavaScript. Não configure redirecionamento da raiz para `/pt/`, `/en/` ou tela de escolha.
6. Ajuste o cache de HTML para permitir atualização. Arquivos com hash podem ter cache longo. Invalide o cache das URLs alteradas ou retiradas e confira que a troca não mistura versões. Teste diretamente os endereços de páginas e imagens removidas sem substituição ou redirecionamento. Devem retornar HTTP 404.

Os modelos fictícios ficam fora das coleções. Confira os direitos de imagem e a aprovação editorial do material real antes de publicar.

## Rollback

Guarde a release anterior intacta, com seu checksum e configuração de domínio/base. Se houver falha, restaure o diretório ou ponteiro anterior, invalide o cache de HTML conforme o mecanismo adotado e repita as verificações das rotas e da 404. Prefira restaurar um artefato já validado a recompilar durante um incidente. Registre motivo, horário e release restaurada.

## Pendências da infraestrutura USP

Ainda desconhecidos: servidor HTTP e versão, domínio e subdiretório finais, acesso e protocolo de transferência, diretório público e permissões, TLS/DNS, cabeçalhos, cache/CDN, suporte a releases atômicas, configuração de página 404, redirecionamentos antigos e política de backup/rollback. Esses detalhes devem ser confirmados antes da publicação; não bloqueiam desenvolvimento e testes locais.

## GitHub Pages

O [workflow de publicação](../.github/workflows/deploy.yml) roda em envios à `main` e por acionamento manual nessa branch. Ele valida a qualidade, gera o site para a origem e o subdiretório do Pages e envia o artefato à hospedagem do GitHub. O fluxo da USP usa a configuração local e a transferência manual descrita acima. Os comandos locais não fazem upload. Registre as alterações editoriais com a equipe responsável pelo repositório para que futuras versões incluam o mesmo acervo.

O job `build` tem 20 minutos para executar `npm run quality`, gerar o site e enviar o pacote `github-pages`, retido por um dia. Só depois do sucesso começa o job `deploy`, com limite de 15 minutos. Ele confere o pacote pelo identificador da mesma execução e consulta o estado da implantação pelo commit. A primeira tentativa é imediata. Se o pacote ainda não aparecer ou a consulta sofrer uma falha temporária, as próximas tentativas aguardam 15, 30 e 60 segundos, respectivamente.

Se a ação de publicação falhar sem devolver a URL, o fluxo consulta novamente o Pages antes de tentar outro envio. A ação oficial não expõe o motivo da falha como saída. Erros de permissão identificados nas consultas, pacote expirado ou divergente e implantação em andamento interrompem o processo. Se a ação já devolveu uma URL e falhou ao acompanhar a implantação, confira o estado no Pages antes de intervir.

Se apenas `deploy` falhar, confira se o commit ainda é o desejado e se o pacote continua disponível. No GitHub Actions, abra a execução e escolha **Re-run failed jobs** para reutilizar o pacote sem repetir os testes. Se o pacote expirou ou foi apagado, inicie uma nova execução completa em `main`.
