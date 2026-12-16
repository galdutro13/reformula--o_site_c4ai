import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import process from 'node:process';
import { test } from 'node:test';

const folders = [
  'publicacoes/noticias/pt',
  'publicacoes/noticias/en',
  'publicacoes/noticias/imagens',
  'publicacoes/imprensa',
  'publicacoes/rascunhos',
  'publicacoes/eventos/seminarios',
  'publicacoes/eventos/encontros',
  'publicacoes/eventos/chatgpt',
  'publicacoes/eventos/mesas-redondas',
  'publicacoes/eventos/tech-law',
];
const image = 'public/media/06fcd48f000b.jpg';

/** @param {string} root */
function prepare(root) {
  for (const name of [
    'src',
    'scripts',
    'public',
    'tsconfig.json',
    'package.json',
    'astro.config.mjs',
  ])
    cpSync(name, join(root, name), { recursive: true });
  // Cada compilação precisa de seu próprio node_modules/.astro e .vite.
  // Compartilhe só os pacotes instalados com o projeto que executa a suíte.
  const modules = join(root, 'node_modules');
  mkdirSync(modules);
  for (const name of readdirSync('node_modules')) {
    if (!name.startsWith('.'))
      symlinkSync(
        resolve('node_modules', name),
        join(modules, name),
        'junction',
      );
  }
  for (const folder of folders)
    mkdirSync(join(root, folder), { recursive: true });
  cpSync(image, join(root, 'publicacoes/noticias/imagens/foto.jpg'));
  cpSync(image, join(root, 'publicacoes/noticias/imagens/privada.jpg'));
}

/** @param {string} root @param {'local' | 'production'} kind @param {boolean} [shouldFail] */
function build(root, kind, shouldFail = false) {
  const result = spawnSync(
    process.execPath,
    ['scripts/astro.mjs', 'build', kind],
    {
      cwd: root,
      encoding: 'utf8',
      env: {
        ...process.env,
        SITE_URL: 'https://usp.br',
        BASE_PATH: kind === 'local' ? '/' : '/centro/',
      },
    },
  );
  if (result.error) throw result.error;
  const log = result.stdout + result.stderr;
  assert.equal(result.status, shouldFail ? 1 : 0, log);
  return log;
}

/** @param {string} folder */
function fingerprint(folder) {
  const hash = createHash('sha256');
  for (const file of readdirSync(folder, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (file.isFile())
      hash
        .update(file.parentPath)
        .update(file.name)
        .update(readFileSync(join(file.parentPath, file.name)));
  }
  return hash.digest('hex');
}

/** @param {string} root @param {Record<string,string>} files */
function write(root, files) {
  for (const [path, content] of Object.entries(files))
    writeFileSync(join(root, path), content);
}

/** @param {string} title @param {number} day @param {string} [fields] @param {string} [body] */
function article(title, day, fields = '', body = 'Texto **em destaque**.') {
  return `---
titulo: "${title}"
data: 2026-12-0${day}
resumo: "Resumo para a publicação de teste."
${fields}
---

${body}
`;
}

const fixtures = {
  'publicacoes/noticias/pt/anais.md': article(
    'Anais sintéticos',
    6,
    'autor: Autoria de teste\nimagem: foto.jpg\nimagem_alt: Capa de teste\nfonte: https://example.org/fonte',
    [
      '## Programa',
      '[Pesquisa](/pt/pesquisas/#languages) e **palavrachave**.',
      '    trecho de exemplo',
      '```python\n# Normalize os dados\n```',
      '[Inscrição](https://example.org/inscricao?online=1)',
    ].join('\n\n'),
  ),
  'publicacoes/noticias/en/anais.md': article(
    'Trial proceedings',
    6,
    '',
    'Trial text.\n\n![Inline photo](/media/noticias/foto.jpg)',
  ),
  'publicacoes/noticias/en/solo.md': article(
    'English only',
    5,
    '',
    [
      '[First](#main) [Second](#main-1) [Search](#news-query)',
      '[Other](https://example.org/#main)',
      '## Main',
      '## Main',
      '## Article Main',
      '## News Query',
    ].join('\n\n'),
  ),
  ...Object.fromEntries(
    [1, 2, 3, 4, 5].map((day) => [
      `publicacoes/noticias/pt/teste-${day}.md`,
      article('Teste ' + day, day),
    ]),
  ),
  'publicacoes/eventos/seminarios/duplo.yaml':
    'titulo: Seminário de teste\ntitulo_en: Test seminar\ndata: "2026-12-07"\nlink: https://youtu.be/XXXXXXXXXXX\ncreditos: Equipe P\ncreditos_en: Team E',
  'publicacoes/eventos/encontros/unico.yaml':
    'titulo: Encontro só em português\ndata: 2026-12-06\nlink: https://example.org/encontro',
  'publicacoes/eventos/tech-law/palestra.yaml':
    'titulo_en: English lecture\ndata: 2026-12-07\nlink: https://example.org/lecture\ncreditos: Ada',
  'publicacoes/imprensa/entrevista.yml':
    'titulo: Entrevista simulada\ntitulo_en: Trial interview\ndata: 2026-12-01\nlink: https://example.org/entrevista\ncreditos: Ana',
  'publicacoes/imprensa/reportagem.yaml':
    'titulo: Reportagem simulada\ndata: 2026-12-01\nlink: https://example.org/reportagem',
  'publicacoes/imprensa/avulsa.yaml':
    'titulo_en: Only in English\ndata: 2026-12-02\nlink: https://example.org/press',
};

/** @param {string} html @param {string} text */
function contains(html, text) {
  assert.ok(html.includes(text), 'Trecho ausente: ' + text);
}

/** @param {string} output @param {string} path */
function page(output, path) {
  return readFileSync(join(output, path, 'index.html'), 'utf8');
}

/** @param {string} html @param {string} id */
function archive(html, id) {
  const section = html.split(`<section aria-labelledby="${id}">`)[1];
  assert.ok(section, 'Seção ausente: ' + id);
  return section.split('</section>')[0];
}

/** @param {string} output */
function assertListings(output) {
  const pt = page(output, 'pt/noticias');
  const en = page(output, 'en/news');
  const seminar = archive(pt, 'seminar_port');
  contains(
    seminar,
    'href="https://youtu.be/XXXXXXXXXXX">Seminário de teste</a>',
  );
  contains(seminar, 'Equipe P');
  contains(archive(en, 'seminar'), 'Test seminar');
  contains(archive(en, 'seminar'), 'Team E');
  contains(archive(pt, '05_port'), 'Encontro só em português');
  contains(archive(en, 'techLaw'), 'English lecture');
  contains(archive(en, 'techLaw'), 'Ada');
  contains(archive(pt, 'press'), 'Entrevista simulada');
  contains(archive(pt, 'press'), 'Reportagem simulada');
  contains(archive(en, 'others'), 'Trial interview');
  contains(archive(en, 'others'), 'Ana');
  contains(archive(en, 'others'), 'Only in English');
  assert.doesNotMatch(pt, /Only in English|English lecture|Team E/);
  assert.doesNotMatch(
    en,
    /Encontro só em português|Reportagem simulada|Equipe P/,
  );
  const index = pt.match(
    /<script type="application\/json"[^>]*>([\s\S]*?)<\/script>/,
  )?.[1];
  assert.ok(index);
  for (const text of [
    'palavrachave',
    'Resumo para a publicação de teste.',
    'Autoria de teste',
    '/centro/pt/noticias/anais/',
    'Seminário de teste',
    'Equipe P',
    'Perspectivas em Seminários',
    'Entrevista simulada',
  ])
    contains(index, text);
  const first = pt.match(/class="news-card"[\s\S]*?<a href="([^"]+)"/)?.[1];
  assert.equal(first, '/centro/pt/noticias/anais/');
  const last = page(output, 'pt/noticias/page/3');
  assert.equal(last.match(/class="news-card"/g)?.length, 1);
  contains(last, 'href="/centro/pt/noticias/page/2/"');
  contains(last, 'href="/centro/en/news/"');
  assert.ok(
    !last.includes('rel="alternate"') && !last.includes('/en/news/page/3/'),
  );
  assert.ok(!existsSync(join(output, 'en/news/page/3/index.html')));
}

/** @param {string} html */
function assertAnchors(html) {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'IDs repetidos no artigo');
  contains(html, 'class="skip-link" href="#main"');
  contains(html, '<main id="main"');
  contains(html, 'id="news-query"');
  contains(html, '<h2 id="article-main">Article Main</h2>');
  contains(html, 'href="https://example.org/#main">Other</a>');
  const headings = [
    ...html.matchAll(/<h2 id="([^"]+)">(?:Main|News Query)<\/h2>/g),
  ];
  assert.equal(headings.length, 3);
  for (const [index, label] of ['First', 'Second', 'Search'].entries())
    contains(html, `href="#${headings[index][1]}">${label}</a>`);
}

/** @param {string} output */
function assertArticles(output) {
  const pt = page(output, 'pt/noticias/anais');
  const en = page(output, 'en/news/anais');
  contains(
    pt,
    'rel="canonical" href="https://usp.br/centro/pt/noticias/anais/"',
  );
  contains(pt, 'hreflang="en" href="https://usp.br/centro/en/news/anais/"');
  contains(
    en,
    'hreflang="pt-BR" href="https://usp.br/centro/pt/noticias/anais/"',
  );
  contains(
    pt,
    'name="description" content="Resumo para a publicação de teste."',
  );
  contains(pt, 'href="/centro/pt/pesquisas/#languages"');
  contains(pt, '<strong>palavrachave</strong>');
  contains(pt, '<pre><code>trecho de exemplo');
  contains(pt, '<pre><code class="language-python"># Normalize os dados');
  contains(pt, 'href="https://example.org/inscricao?online=1">Inscrição</a>');
  assert.doesNotMatch(pt, /<pre[^>]* style=/);
  contains(pt, 'Autoria de teste');
  contains(pt, 'href="https://example.org/fonte"');
  assert.ok(!pt.includes('name="robots"'));
  for (const path of ['pt/noticias/teste-1', 'en/news/solo']) {
    const html = page(output, path);
    assert.ok(!html.includes('rel="alternate"'));
    contains(html, 'class="translation-missing"');
  }
  for (const [html, alt] of [
    [pt, 'Capa de teste'],
    [en, 'Inline photo'],
  ]) {
    const tag = html.match(
      /<img\b[^>]*src="\/centro\/media\/noticias\/foto.jpg"[^>]*>/,
    )?.[0];
    assert.ok(tag);
    contains(tag, 'width="2560"');
    contains(tag, 'height="1707"');
    contains(tag, `alt="${alt}"`);
  }
  assert.deepEqual(readdirSync(join(output, 'media/noticias')), ['foto.jpg']);
  assert.deepEqual(
    readFileSync(join(output, 'media/noticias/foto.jpg')),
    readFileSync(image),
  );
}

test('fluxo editorial isolado com traduções, rascunhos, correções e retirada de publicações', () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'c4ai-editorial-')));
  try {
    prepare(root);
    write(root, fixtures);
    write(root, {
      'publicacoes/rascunhos/privado.md': article(
        'Texto confidencial',
        1,
        'rascunho: true\nimagem: privada.jpg',
      ),
    });
    build(root, 'local');
    const local = page(join(root, '.test-dist'), 'pt/noticias/anais');
    assertAnchors(page(join(root, '.test-dist'), 'en/news/solo'));
    contains(local, 'noindex, nofollow');
    contains(local, 'href="/pt/pesquisas/#languages"');
    build(root, 'production');
    const dist = join(root, 'dist');
    assertListings(dist);
    assertArticles(dist);
    assertAnchors(page(dist, 'en/news/solo'));
    assert.ok(!page(dist, 'pt/noticias').includes('Texto confidencial'));
    assert.ok(!existsSync(join(dist, 'rascunhos')));
    assert.ok(!existsSync(join(dist, 'publicacoes')));

    const before = fingerprint(dist);
    // O cabeçalho ainda informa as dimensões, mas faltam os pixels da foto.
    const photo = join(root, 'publicacoes/noticias/imagens/foto.jpg');
    writeFileSync(photo, readFileSync(image).subarray(0, 256));
    const damaged = build(root, 'production', true);
    contains(damaged, 'publicacoes/noticias/pt/anais.md');
    contains(damaged, 'publicacoes/noticias/en/anais.md');
    contains(damaged, 'foto.jpg');
    contains(damaged, 'nova cópia');
    assert.equal(fingerprint(dist), before);
    cpSync(image, photo);

    const localBefore = fingerprint(join(root, '.test-dist'));
    const errors = {
      'publicacoes/noticias/pt/privado.md': article(
        'Texto confidencial',
        1,
        'rascunho: true',
      ),
      'publicacoes/noticias/pt/capa.md': article(
        'Capa ausente',
        2,
        'imagem: ausente.jpg',
      ),
      'publicacoes/eventos/seminarios/data.yaml':
        'titulo: Teste\ndata: 2026-02-30\nlink: https://example.org',
      'publicacoes/imprensa/link.yaml':
        'titulo: Teste\ndata: 2026-02-22\nlink: invalido',
    };
    write(root, errors);
    contains(build(root, 'local', true), 'rascunho para false');
    assert.equal(fingerprint(join(root, '.test-dist')), localBefore);
    const log = build(root, 'production', true);
    for (const text of [
      ...Object.keys(errors),
      'rascunho',
      'ausente.jpg',
      'AAAA-MM-DD',
      'https://',
      'Não publique',
    ])
      contains(log, text);
    assert.equal(fingerprint(dist), before);

    // Mesma cópia e mesmo cache, agora sem uma única entrada nas três coleções.
    for (const name of [...Object.keys(fixtures), ...Object.keys(errors)])
      rmSync(join(root, name));
    build(root, 'production');
    for (const name of [
      'pt/noticias/anais/index.html',
      'en/news/solo/index.html',
      'pt/noticias/page/3/index.html',
      'media/noticias/foto.jpg',
    ])
      assert.ok(!existsSync(join(dist, name)), name);
    const listings = page(dist, 'pt/noticias') + page(dist, 'en/news');
    assert.ok(
      !/palavrachave|Seminário de teste|Only in English|Trial interview|Texto confidencial/.test(
        listings,
      ),
    );
    contains(listings, '/centro/pt/noticias/corpus-carolina-nlp-c4ai/');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
