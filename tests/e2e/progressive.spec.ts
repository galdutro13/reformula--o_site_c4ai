import { test, expect, type Page } from '@playwright/test';
import articles from './article-requirements.json' with { type: 'json' };

const historicalPaths = new Set(articles.map((article) => article.path));

// As publicações novas podem conter os mesmos termos dos registros migrados.
// Conferir separadamente o conjunto histórico e o total anunciado da lista inteira.
async function search(page: Page, locale: 'pt' | 'en', query: string) {
  const input = page.getByRole('searchbox');
  await expect(input).toBeEnabled();
  await input.fill(query);
  const links = await page.locator('.search-results a').evaluateAll((nodes) =>
    nodes.map((a) => ({
      href: a.getAttribute('href')!,
      text: a.textContent!.trim(),
    })),
  );
  const count = links.length;
  const noun = locale === 'pt' ? 'resultado' : 'result';
  await expect(page.locator('.search-results li')).toHaveCount(count);
  await expect(page.getByRole('status')).toHaveText(
    `${count} ${noun}${count === 1 ? '' : 's'}`,
  );
  return links;
}

for (const locale of ['pt', 'en'] as const) {
  test(`${locale}: busca local e incorporação sob ação explícita`, async ({
    page,
  }) => {
    const external: string[] = [];
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin === 'http://127.0.0.1:4321') return route.continue();
      external.push(url.href);
      return route.abort();
    });
    await page.goto(locale === 'pt' ? '/pt/noticias/' : '/en/news/');
    expect(external).toEqual([]);
    await expect(page.locator('.external-embed, iframe')).toHaveCount(0);
    const pt = locale === 'pt';
    const hits = await search(page, locale, pt ? 'Carolina' : 'Lamb');
    await expect(page.locator('.search-results')).toBeVisible();
    const article = articles.find(
      (item) =>
        item.locale === locale &&
        item.path.includes(pt ? 'corpus-carolina' : 'luis-lamb'),
    )!;
    expect(hits.filter((hit) => historicalPaths.has(hit.href))).toEqual([
      { href: article.path, text: article.title },
    ]);
    await page.locator(`.search-results a[href="${article.path}"]`).click();
    await expect(page).toHaveURL(article.path);
    const suffix = pt ? ' (site externo)' : ' (external site)';
    const seminar = await search(page, locale, 'Lamb');
    expect(seminar).toContainEqual({
      href: 'https://youtu.be/7a7vslr1q2w',
      text:
        (pt
          ? 'Modelos probabilísticos computacionais'
          : 'Computational probabilistic models') + suffix,
    });
    const press = await search(page, locale, 'Hi Innovation');
    expect(press).toContainEqual({
      href: 'https://youtu.be/1X_0rl4Td_g',
      text:
        (pt
          ? 'Webinar "Hi Innovation" - inteligência artificial com C4AI e IBM'
          : 'Webinar "Hi Innovation" - artificial intelligence with C4AI and IBM') +
        suffix,
    });
    expect(await search(page, locale, 'zzzzinexistentezzzz')).toEqual([]);
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(external).toEqual([]);
    const embed = page.locator('.external-embed[data-embed]').last();
    await expect(embed.locator('a')).toHaveAttribute('href', /^https:\/\//);
    await embed.getByRole('button').click();
    await expect(embed.locator('iframe')).toHaveCount(1);
    await expect(embed.locator('iframe')).toHaveAttribute(
      'title',
      locale === 'pt' ? 'Agenda C4AI' : 'C4AI calendar',
    );
    await expect(embed.locator('iframe')).toHaveAttribute(
      'referrerpolicy',
      'no-referrer',
    );
    await expect.poll(() => external.length).toBeGreaterThan(0);
  });
}

for (const locale of ['pt', 'en']) {
  test(`${locale}: Sobre carrega apenas o mapa externo e omite o Referer`, async ({
    page,
  }) => {
    const external: { url: string; referer: string | undefined }[] = [];
    await page.route('**/*', (route) => {
      const request = route.request();
      if (new URL(request.url()).origin === 'http://127.0.0.1:4321')
        return route.continue();
      external.push({
        url: request.url(),
        referer: request.headers()['referer'],
      });
      return route.abort();
    });
    await page.goto(
      (locale === 'pt' ? '/pt/sobre/' : '/en/about/') + '?origem=teste#main',
    );
    expect(external).toEqual([
      {
        url: expect.stringMatching(
          /^https:\/\/www\.google\.com\/maps\/embed\?pb=/,
        ),
        referer: undefined,
      },
    ]);
  });
}

const searchCases = [
  { query: 'o Laboratório Virtual', title: 'Corpus Carolina – NLP/C4AI' },
  {
    query: '  O   LABORATORIO\u00a0VIRTUAL  ',
    title: 'Corpus Carolina – NLP/C4AI',
  },
  {
    query: 'CEO & Founder',
    title:
      'C4AI – Mesa Redonda C4AI – AI em Foco: “Discriminação Algorítmica: o Papel da Diversidade e Inclusão em IA”',
  },
  { query: 'html', title: null },
];
for (const { query, title } of searchCases) {
  test(`busca textual: ${query}`, async ({ page }) => {
    await page.route('**/*', (route) =>
      new URL(route.request().url()).origin === 'http://127.0.0.1:4321'
        ? route.continue()
        : route.abort(),
    );
    await page.goto('/pt/noticias/');
    const hits = await search(page, 'pt', query);
    expect(
      hits
        .filter((hit) => historicalPaths.has(hit.href))
        .map((hit) => hit.text),
    ).toEqual(title ? [title] : []);
    await page.getByRole('button', { name: 'Limpar busca' }).click();
    await expect(page.getByRole('searchbox')).toBeFocused();
    await expect(page.getByRole('searchbox')).toHaveValue('');
    await page.getByRole('searchbox').fill('   ');
    await expect(page.locator('.search-results')).toBeHidden();
    await expect(page.locator('.search-results a')).toHaveCount(0);
    await expect(page.getByRole('status')).toHaveText('');
  });
}

test('busca interpreta HTML inerte e preserva limites textuais', async ({
  page,
}) => {
  // Fixture isolada no transporte: não altera coleções ou o contrato editorial.
  const fixture = [
    {
      title: 'Documento de teste',
      path: '/pt/noticias/corpus-carolina-nlp-c4ai/',
      segments: [
        {
          format: 'html',
          value:
            '<p>micro<strong>organismos</strong> &amp; pesquisa&nbsp;&#233;tica</p><p>Segundo<br>parágrafo</p><ul><li>Primeiro</li><li>Último</li></ul><p><a href="https://example.org/atributo-oculto">Endereço visível https://example.org/publico</a></p><img src="https://example.org/recurso-oculto" alt="Retrato da equipe">',
        },
        { format: 'text', value: 'Texto literal &amp; preservado' },
      ],
    },
  ];
  const external: string[] = [];
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://127.0.0.1:4321') {
      external.push(url.href);
      return route.abort();
    }
    if (url.pathname !== '/pt/noticias/') return route.continue();
    const response = await route.fetch();
    const html = await response.text();
    const json = JSON.stringify(fixture).replace(/</g, '\\u003c');
    const body = html.replace(
      /(<script\b[^>]*type="application\/json"[^>]*>)[\s\S]*?(<\/script>)/,
      (_, start, end) => start + json + end,
    );
    expect(body).not.toBe(html);
    await route.fulfill({ response, body });
  });
  await page.goto('/pt/noticias/');
  const input = page.getByRole('searchbox');
  await expect(input).toBeEnabled();
  for (const query of [
    'microorganismos & pesquisa etica',
    'ética Segundo parágrafo Primeiro Último',
    'https://example.org/publico',
    'Retrato da equipe',
    'literal &amp; preservado',
  ]) {
    await input.fill(query);
    await expect(page.locator('.search-results a')).toHaveText([
      'Documento de teste',
    ]);
  }
  for (const query of ['atributo-oculto', 'recurso-oculto', 'html']) {
    await input.fill(query);
    await expect(page.locator('.search-results a')).toHaveCount(0);
  }
  expect(external).toEqual([]);
});
