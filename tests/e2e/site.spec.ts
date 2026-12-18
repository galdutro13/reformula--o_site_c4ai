import { test, expect, type Page } from '@playwright/test';
import { readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import {
  type RequiredPage,
  requiredPages,
  principalPages,
  challenges,
  aboutAnchors,
  newsAnchors,
  researchIndex,
  aboutIntro,
  aboutUpdate,
  governanceProjects,
  homeHero,
  homeResearch,
  languageProjects,
  globalHeader,
  favicon,
} from './requirements';
import editorial from './editorial-requirements.json' with { type: 'json' };
import articleRequirements from './article-requirements.json' with { type: 'json' };
import {
  assertPageHeading,
  assertPublication,
  headingPaths,
  publicationRows,
} from './design-system';
import { additionalNewsPages } from './compiled-news';
import newsOrder from './news-order.json' with { type: 'json' };
import {
  assertGovernanceLinks,
  assertGovernanceOverview,
  assertLeadershipGrid,
  assertResearchHistory,
  assertSharedEditorial,
} from './editorial-update';
import './news-archive';
import { assertResearchHero } from './research-index';
import { assertPreviousProjects } from './previous-projects';
import './harpia';
import { assertLanguageProjects } from './language-projects';
import { assertGovernanceProjects } from './governance-projects';
import { assertHomeResearch } from './home-research';
import { assertHomeHero } from './home-hero';
import { assertAboutIntro } from './about-intro';
import './about-overview';
import './about-leadership';
import { assertOutreachContact } from './about-outreach-contact';
import './access-entry';
import './sticky-header';
import { assertSharedHeader, openMobileHeader } from './header';
const origin = 'http://127.0.0.1:4321';
// A barra delimita a origem inteira, inclusive a porta. Só as requisições
// externas precisam chegar ao callback de interceptação do Playwright.
const externalRequest = new RegExp(`^(?!${RegExp.escape(origin)}/)`);
const compact = (value: string) => value.replace(/\s/g, '');
test.beforeEach(async ({ page }) => {
  await page.route(externalRequest, (route) => route.abort());
});
async function assertCanonicalLinks(
  page: Page,
  required: Pick<RequiredPage, 'path' | 'lang' | 'pair'>,
  canonical: string,
) {
  const links = await page.evaluate(() => ({
    canonical: Array.from(
      document.querySelectorAll('link[rel="canonical"]'),
      (link) => link.getAttribute('href'),
    ),
    alternates: Array.from(
      document.querySelectorAll('link[rel="alternate"]'),
      (link) => [link.getAttribute('hreflang'), link.getAttribute('href')],
    ),
  }));
  const missing = required.path === '/404.html';
  expect(links.canonical).toEqual(missing ? [] : [origin + canonical]);
  if (missing)
    await expect(page.locator('main [lang="en"]').first()).toBeVisible();
  expect(links.alternates).toHaveLength(required.pair ? 3 : 0);
  if (required.pair) {
    const pt = required.lang === 'pt-BR' ? canonical : required.pair;
    const en = required.lang === 'en' ? required.path : required.pair;
    expect(links.alternates).toEqual(
      expect.arrayContaining([
        ['pt-BR', origin + pt],
        ['en', origin + en],
        ['x-default', origin + '/'],
      ]),
    );
  }
}

async function assertMetadata(page: Page, required: RequiredPage) {
  const meta = await page.evaluate(() => {
    const contents = (name: string) =>
      Array.from(document.querySelectorAll(`meta[name="${name}"]`), (tag) =>
        tag.getAttribute('content'),
      );
    return {
      language: document.documentElement.getAttribute('lang'),
      icons: Array.from(
        document.querySelectorAll('head link[rel~="icon"]'),
        (link) => ({
          href: link.getAttribute('href'),
          type: link.getAttribute('type'),
        }),
      ),
      descriptions: contents('description'),
      robots: contents('robots'),
    };
  });
  expect(meta.language).toBe(required.lang);
  expect(meta.icons).toEqual([
    {
      href: `${favicon.href}&page=${encodeURIComponent(required.path)}`,
      type: favicon.type,
    },
  ]);
  if (required.description)
    expect(meta.descriptions).toEqual([required.description]);
  else {
    expect(meta.descriptions).toHaveLength(1);
    expect(meta.descriptions[0]?.length).toBeGreaterThan(20);
  }
  expect(meta.robots).toEqual(['noindex, nofollow']);
}

async function assertNoOverflow(page: Page) {
  // Medir depois das verificações que dependem do viewport original.
  for (const width of [page.viewportSize()!.width, 320]) {
    await test.step(`Sem transbordamento em ${width} × 800`, async () => {
      await page.setViewportSize({ width, height: 800 });
      const { scroll, client } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(scroll, `${page.url()} em ${width} px`).toBeLessThanOrEqual(
        client,
      );
    });
  }
}

// Cada verificação usa o caminho da própria fixture no viewport inicial.
// Um caminho sem teste obrigatório deve interromper a coleta.
const sections = [
  [homeHero, assertHomeHero],
  [homeResearch, assertHomeResearch],
  [homeResearch, assertGovernanceLinks],
  [aboutIntro, assertAboutIntro],
  [aboutUpdate, assertOutreachContact],
  [aboutUpdate, assertLeadershipGrid],
  [researchIndex, assertResearchHero],
  [languageProjects, assertLanguageProjects],
  [governanceProjects, assertGovernanceProjects],
  [governanceProjects, assertGovernanceOverview],
  [researchIndex, assertResearchHistory],
  [researchIndex, assertPreviousProjects],
] as const;
type PageCheck = (page: Page) => Promise<void>;
const pageChecks = new Map<string, PageCheck[]>();
function addPageCheck(path: string, check: PageCheck) {
  if (!requiredPages.some((entry) => entry.path === path))
    throw new Error(`Página obrigatória ausente para a verificação: ${path}`);
  const checks = pageChecks.get(path) ?? [];
  checks.push(check);
  pageChecks.set(path, checks);
}
for (const path of headingPaths)
  addPageCheck(path, (page) => assertPageHeading(page, path));
for (const locale of ['pt', 'en'] as const) {
  for (const [fixture, check] of sections)
    addPageCheck(fixture[locale].path, (page) => check(page, locale));
}

for (const required of requiredPages) {
  const canonical = required.canonical ?? required.path;
  test(`${required.path}: conteúdo, metadados e estrutura`, async ({
    page,
  }) => {
    await test.step('Conteúdo, metadados e estrutura', async () => {
      expect((await page.goto(required.path))?.status()).toBe(200);
      expect(page.url()).toBe(origin + required.path);
      await expect(page).toHaveTitle(required.title);
      await assertMetadata(page, required);
      await expect(page.getByRole('main')).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        required.heading,
      );
      await assertCanonicalLinks(page, required, canonical);
      await assertSharedEditorial(page, required.lang);
      const article = articleRequirements.find((a) => a.path === required.path);
      if (article) {
        await expect(page.locator('.article-heading')).toContainText(
          article.author,
        );
        await assertPublication(page, article.path);
      }
      const expected = editorial.find((e) => e.path === canonical);
      if (expected) {
        const text = compact((await page.locator('main').textContent()) ?? '');
        for (const fragment of expected.texts)
          expect(
            text,
            `Trecho obrigatório da fonte ${expected.source}: ${fragment}`,
          ).toContain(compact(fragment));
      }
    });
    for (const check of pageChecks.get(required.path) ?? []) await check(page);
    await assertNoOverflow(page);
  });
}
for (const path of additionalNewsPages) {
  test(`${path}: publicação adicional e tradução correspondente`, async ({
    page,
  }) => {
    await test.step('Publicação adicional e tradução correspondente', async () => {
      expect((await page.goto(path))?.status()).toBe(200);
      const pt = path.startsWith('/pt/');
      const other = pt
        ? path.replace('/pt/noticias/', '/en/news/')
        : path.replace('/en/news/', '/pt/noticias/');
      const pair = additionalNewsPages.includes(other) ? other : undefined;
      await assertCanonicalLinks(
        page,
        { path, lang: pt ? 'pt-BR' : 'en', pair },
        path,
      );
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      if (!/\/page\/\d+\/$/.test(path)) await assertPublication(page, path);
    });
    await assertNoOverflow(page);
  });
}
test('favicon versionado entrega o SVG circular preservado', async ({
  request,
}) => {
  const response = await request.get(`${favicon.href}&page=%2F`);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toMatch(
    /^image\/svg\+xml(?:\s*;|$)/,
  );
  expect(
    createHash('sha256')
      .update(await response.body())
      .digest('hex'),
  ).toBe(favicon.sha256);
});
for (const required of principalPages) {
  test(`${required.path}: idioma correspondente e retorno`, async ({
    page,
  }) => {
    await page.goto(required.path);
    const english = required.lang === 'pt-BR';
    await openMobileHeader(page);
    await page
      .getByRole('navigation', {
        name: english ? 'Idioma' : 'Language',
        exact: true,
      })
      .getByRole('link', {
        name: english ? 'English' : 'Português',
        exact: true,
      })
      .click();
    await expect(page).toHaveURL(required.pair);
    await openMobileHeader(page);
    await page
      .getByRole('navigation', {
        name: english ? 'Language' : 'Idioma',
        exact: true,
      })
      .getByRole('link', {
        name: english ? 'Português' : 'English',
        exact: true,
      })
      .click();
    await expect(page).toHaveURL(required.path);
    // A URL pode mudar antes de o navegador terminar de carregar o destino.
    await page.waitForLoadState('load');
  });
}
// Três artigos em PT pertencem ao complemento da migração. Eles continuam
// disponíveis na busca e em publicações recentes, fora dos cartões paginados.
const complementary = [
  {
    path: '/pt/noticias/projeto-que-utiliza-inteligencia-artificial-pretende-fortalecer-linguas-indigenas-no-brasil/',
    iso: '2023-05-29',
  },
  { path: '/pt/noticias/corpus-carolina-nlp-c4ai/', iso: '2023-05-28' },
  {
    path: '/pt/noticias/demonumentara-aplicativo-para-localizacao-de-monumentos-e-patrimonios-arquitetonicos/',
    iso: '2023-01-17',
  },
];

async function assertNewsPagination(page: Page, locale: 'pt' | 'en') {
  const pt = locale === 'pt';
  const path = pt ? '/pt/noticias/' : '/en/news/';
  const other = pt ? complementary : [];
  const otherPaths = other.map((a) => a.path);
  const history = articleRequirements
    .filter((a) => a.locale === locale && !otherPaths.includes(a.path))
    .map((a) => a.path);
  const additions = additionalNewsPages.filter(
    (url) => url.startsWith(path) && !/\/page\/\d+\/$/.test(url),
  );
  const allPaths = [...history, ...additions];
  const recent = await publicationRows(page.locator('.recent-posts li'));
  expect(
    await page
      .locator('.publication-resources ul:not(.recent-posts) a')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
  ).toEqual(otherPaths);
  const pages = Math.ceil(allPaths.length / 8);
  const navigation = page.getByRole('navigation', {
    name: pt ? 'Paginação de notícias' : 'News pagination',
  });
  const rows = [];
  for (let i = 0; i < pages; i++) {
    const url = path + (i ? `page/${i + 1}/` : '');
    if (i)
      await navigation
        .getByRole('link', {
          name: (pt ? 'Página ' : 'Page ') + (i + 1),
          exact: true,
        })
        .click();
    await expect(page).toHaveURL(url);
    await expect(navigation.getByRole('link')).toHaveCount(pages);
    await expect(navigation.locator('[aria-current="page"]')).toHaveAttribute(
      'href',
      url,
    );
    const size = Math.min(8, allPaths.length - i * 8);
    await expect(page.locator('.news-card')).toHaveCount(size);
    await expect(
      page.locator(i ? '.news-card h2 a' : '.news-card h3 a'),
    ).toHaveCount(size);
    rows.push(...(await publicationRows(page.locator('.news-card'))));
  }
  const paths = rows.map((row) => row.path);
  expect([...paths].sort()).toEqual(allPaths.sort());
  expect(paths.filter((url) => history.includes(url)).slice(0, 8)).toEqual(
    newsOrder[locale],
  );
  const dates = rows.map((row) => row.iso);
  expect(dates).toEqual([...dates].sort().reverse());
  const allRows = [...rows, ...other].sort((a, b) =>
    b.iso.localeCompare(a.iso),
  );
  expect(recent.map((row) => row.iso)).toEqual(
    allRows.slice(0, 5).map((row) => row.iso),
  );
  expect(new Set(recent.map((row) => row.path)).size).toBe(5);
  for (const { path, iso } of recent)
    expect(allRows).toContainEqual(expect.objectContaining({ path, iso }));
}

for (const locale of ['pt', 'en'] as const) {
  const pt = locale === 'pt';
  test(`${locale}: submenus, âncoras e teclado`, async ({ page }) => {
    await page.goto(pt ? '/pt/sobre/' : '/en/about/');
    const mobile = await openMobileHeader(page);
    const nav = page.getByRole('navigation', {
      name: pt
        ? mobile
          ? 'Principal móvel'
          : 'Principal'
        : mobile
          ? 'Mobile main'
          : 'Main',
      exact: true,
    });
    const summary = nav.locator('.submenu > summary').first();
    await expect(summary).toHaveAccessibleName(
      globalHeader[locale].menus[0].name,
    );
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(summary).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Tab');
    await expect(
      nav.getByRole('link', {
        name: pt ? 'Visão geral' : 'Overview',
        exact: true,
      }),
    ).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(
      nav.locator(`a[href$="#${aboutAnchors[locale][0]}"]`),
    ).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(
      nav.getByRole('link', {
        name: pt ? 'Visão geral' : 'Overview',
        exact: true,
      }),
    ).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(summary).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`#${aboutAnchors[locale][0]}$`));
    for (const id of aboutAnchors[locale])
      await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
    await page.goto(pt ? '/pt/noticias/' : '/en/news/');
    for (const id of newsAnchors[locale])
      await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
  });
  test(`${locale}: nove registros de pesquisa e painéis nativos`, async ({
    page,
  }) => {
    await page.goto(pt ? '/pt/pesquisas/' : '/en/research/');
    for (const name of challenges[locale])
      await expect(
        page.getByRole('heading', { name, exact: true }),
      ).toBeVisible();
    const panels = page.locator('main details');
    expect(await panels.count()).toBeGreaterThanOrEqual(10);
    for (const panel of await panels.all()) {
      const summary = panel.locator('summary');
      await summary.focus();
      await page.keyboard.press('Enter');
      await expect(panel).toHaveAttribute('open', '');
      await expect(panel.locator('.panel-body')).toBeVisible();
      await page.keyboard.press('Enter');
      await expect(panel).not.toHaveAttribute('open');
    }
  });
  test(`${locale}: paginação e ausência de tradução`, async ({
    page,
    javaScriptEnabled,
  }) => {
    const path = pt ? '/pt/noticias/' : '/en/news/';
    await page.goto(path);
    const input = page.getByRole('searchbox');
    if (javaScriptEnabled) await expect(input).toBeEnabled();
    else await expect(input).toBeDisabled();
    await assertNewsPagination(page, locale);
    const unpaired = articleRequirements.find(
      (a) => a.locale === locale && !a.path.includes('luis-lamb'),
    )!;
    await page.goto(unpaired.path);
    await openMobileHeader(page);
    const languages = page.getByRole('navigation', {
      name: pt ? 'Idioma' : 'Language',
      exact: true,
    });
    await expect(languages.locator('.translation-missing')).toContainText(
      pt
        ? 'Este artigo não possui tradução disponível.'
        : 'No translation is available for this article.',
    );
    await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
    await languages.locator('.translation-missing a').click();
    await expect(page).toHaveURL(pt ? '/en/news/' : '/pt/noticias/');
  });
}
test('entrada direta, recuperação da 404 e salto por teclado', async ({
  page,
}) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await expect(skip).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Conheça o C4AI', exact: true }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/pt/sobre/');
  expect((await page.goto('/pagina-que-nao-existe/'))?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Página não encontrada',
  );
  await page.getByRole('link', { name: 'Return to home', exact: true }).click();
  await expect(page).toHaveURL('/en/');
});
test('links, âncoras, imagens e arquivos locais de todos os HTML compilados', async ({
  page,
  request,
}) => {
  test.setTimeout(120000);
  const files = readdirSync('.test-dist', {
    recursive: true,
    encoding: 'utf8',
  }).filter((f) => f.endsWith('.html'));
  for (const required of requiredPages)
    expect(files).toContain(
      required.path.endsWith('.html')
        ? required.path.slice(1)
        : required.path.slice(1) + 'index.html',
    );
  const destinations = new Map<string, string>();
  const idsByPath = new Map<string, string[]>();
  for (const file of files) {
    const path = `/${file.replace(/(^|\/)index\.html$/, '$1')}`;
    await page.goto(path);
    await assertSharedHeader(page);
    const { ids, urls, missingAlt } = await page.evaluate(() => ({
      ids: Array.from(document.querySelectorAll('[id]'), (el) => el.id),
      urls: Array.from(
        document.querySelectorAll('a[href],img[src],script[src],link[href]'),
        (el) => el.getAttribute('href') ?? el.getAttribute('src') ?? '',
      ),
      missingAlt: Array.from(
        document.querySelectorAll('img:not([alt])'),
        (img) => img.getAttribute('src'),
      ),
    }));
    expect(missingAlt, `Imagens sem alt em ${path}`).toEqual([]);
    expect(new Set(ids).size, `IDs duplicados em ${path}`).toBe(ids.length);
    idsByPath.set(path, ids);
    for (const value of urls) {
      const url = new URL(value, origin + path);
      if (url.origin === origin) destinations.set(url.href, path);
    }
  }
  const checked = new Set<string>();
  for (const [href, from] of destinations) {
    const url = new URL(href);
    if (url.hash)
      expect(idsByPath.get(url.pathname), `${from} → ${href}`).toContain(
        decodeURIComponent(url.hash.slice(1)),
      );
    // Cada âncora precisa existir. A requisição HTTP só distingue caminho e consulta.
    url.hash = '';
    if (checked.has(url.href)) continue;
    checked.add(url.href);
    const response = await request.get(url.href);
    expect(response.status(), `${from} → ${href}`).toBe(200);
    if (/\.(png|jpe?g|gif|webp|svg)$/.test(url.pathname)) {
      expect(response.headers()['content-type']).toMatch(/^image\//);
      expect((await response.body()).length, href).toBeGreaterThan(100);
    }
  }
});

test('par real de artigos: seletor explícito e retorno', async ({ page }) => {
  const pt = articleRequirements.find(
    (a) => a.locale === 'pt' && a.path.includes('luis-lamb'),
  )!;
  const en = articleRequirements.find(
    (a) => a.locale === 'en' && a.path.includes('luis-lamb'),
  )!;
  await page.goto(pt.path);
  await openMobileHeader(page);
  await page
    .getByRole('navigation', { name: 'Idioma', exact: true })
    .getByRole('link', { name: 'English', exact: true })
    .click();
  await expect(page).toHaveURL(en.path);
  await openMobileHeader(page);
  await page
    .getByRole('navigation', { name: 'Language', exact: true })
    .getByRole('link', { name: 'Português', exact: true })
    .click();
  await expect(page).toHaveURL(pt.path);
  await page.waitForLoadState('load');
});

for (const scenario of [
  {
    locale: 'pt',
    home: '/',
    research: '/pt/pesquisas/',
    titles: [
      'Processamento de língua natural para as línguas do Brasil',
      'Governança de IA',
    ],
    history: 'Projetos anteriores',
    notice: 'Registro da fase anterior:',
    terms: ['português', 'línguas indígenas', 'Governança'],
  },
  {
    locale: 'en',
    home: '/en/',
    research: '/en/research/',
    titles: [
      'Natural language processing for the languages of Brazil',
      'AI governance',
    ],
    history: 'Previous projects',
    notice: 'Record of the previous phase:',
    terms: ['Portuguese', 'Indigenous languages', 'governance'],
  },
]) {
  test(`${scenario.locale}: duas linhas atuais e histórico preservado`, async ({
    page,
  }) => {
    await page.goto(scenario.home);
    await expect(page.locator('.home-hero h1')).toHaveAttribute(
      'lang',
      scenario.locale === 'pt' ? 'pt-BR' : 'en',
    );
    await expect(page.locator('.home-hero .rich-text')).toHaveCount(0);
    const cards = page.locator('.focus-card');
    await expect(cards).toHaveCount(2);
    for (const term of scenario.terms)
      await expect(page.locator('main')).toContainText(term);
    for (const [i, anchor] of ['languages', 'governance'].entries()) {
      if (i > 0) await page.goto(scenario.home);
      const link = cards
        .nth(i)
        .getByRole('link', { name: scenario.titles[i], exact: true });
      await expect(link).toHaveAttribute(
        'href',
        `${scenario.research}#${anchor}`,
      );
      await link.focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(origin + scenario.research + '#' + anchor);
    }
    await page.goto(scenario.research);
    await expect(page.locator('.current-research')).toHaveCount(2);
    for (const [i, anchor] of ['languages', 'governance'].entries()) {
      const section = page.locator(`#${anchor}`);
      await expect(
        section.getByRole('heading', { name: scenario.titles[i], exact: true }),
      ).toBeVisible();
      await expect(section).not.toContainText(scenario.notice);
    }
    expect(
      await page
        .locator('#languages .group-records > [id]')
        .evaluateAll((els) => els.map((el) => el.id)),
    ).toEqual(['NLP2_B_eng', 'ProIndL_B_eng']);
    expect(
      await page
        .locator(
          '#governance-macro .group-records > [id], #governance-micro .group-records > [id]',
        )
        .evaluateAll((els) => els.map((el) => el.id)),
    ).toEqual(['OBIA_B_eng', 'harpia']);
    const history = page.locator('#previous-research');
    await expect(
      history.getByRole('heading', { name: scenario.history, exact: true }),
    ).toBeVisible();
    await expect(history).not.toContainText(scenario.notice);
    expect(
      await history
        .locator('.group-records > [id]')
        .evaluateAll((els) => els.map((el) => el.id)),
    ).toEqual([
      'OceanML_B_eng',
      'Climate_B_eng',
      'AlHealth_B_eng',
      'AgriBio_B_eng',
      'KEML_B_eng',
    ]);
    expect(
      await page
        .locator('.current-research, .previous-research')
        .evaluateAll((els) => els.map((el) => el.id)),
    ).toEqual(['languages', 'governance', 'previous-research']);
    await expect(page.locator('.page-hero')).not.toContainText('250');
    await page
      .getByRole('navigation', {
        name: researchIndex[scenario.locale as 'pt' | 'en'].title,
        exact: true,
      })
      .getByRole('link', {
        name: researchIndex[scenario.locale as 'pt' | 'en'].links[3].label,
        exact: true,
      })
      .click();
    await expect(page).toHaveURL(
      origin + scenario.research + '#previous-research',
    );
  });
}
