import { expect, test, type Locator, type Page } from '@playwright/test';
import { additionalNewsPages } from './compiled-news';
import articles from './article-requirements.json' with { type: 'json' };

// Expectativas editoriais conferidas contra os rótulos congelados da migração.
// A data de publicação pode diferir da data do evento no título.
const publicationDates: Record<string, [string, string]> = {
  'February 27, 2022': ['2022-02-27', 'Feb 27, 2022'],
  'March 25, 2022': ['2022-03-25', 'Mar 25, 2022'],
  'June 5, 2022': ['2022-06-05', 'Jun 5, 2022'],
  'August 29, 2022': ['2022-08-29', 'Aug 29, 2022'],
  'October 9, 2022': ['2022-10-09', 'Oct 9, 2022'],
  'November 5, 2022': ['2022-11-05', 'Nov 5, 2022'],
  'May 24, 2023': ['2023-05-24', 'May 24, 2023'],
  'April 22, 2023': ['2023-04-22', 'Apr 22, 2023'],
  'September 18, 2023': ['2023-09-18', 'Sep 18, 2023'],
  'November 6, 2023': ['2023-11-06', 'Nov 6, 2023'],
  'December 19, 2023': ['2023-12-19', 'Dec 19, 2023'],
  'fevereiro 27, 2022': ['2022-02-27', '27 fev. 2022'],
  'março 15, 2022': ['2022-03-15', '15 mar. 2022'],
  'abril 19, 2022': ['2022-04-19', '19 abr. 2022'],
  'maio 12, 2022': ['2022-05-12', '12 mai. 2022'],
  'maio 29, 2022': ['2022-05-29', '29 mai. 2022'],
  'junho 29, 2022': ['2022-06-29', '29 jun. 2022'],
  'outubro 6, 2022': ['2022-10-06', '6 out. 2022'],
  'outubro 17, 2022': ['2022-10-17', '17 out. 2022'],
  'outubro 24, 2022': ['2022-10-24', '24 out. 2022'],
  'maio 28, 2023': ['2023-05-28', '28 mai. 2023'],
  'janeiro 17, 2023': ['2023-01-17', '17 jan. 2023'],
  'março 14, 2023': ['2023-03-14', '14 mar. 2023'],
  'maio 29, 2023': ['2023-05-29', '29 mai. 2023'],
  'outubro 4, 2023': ['2023-10-04', '4 out. 2023'],
};

function assertPublicationDate(path: string, iso: string, text: string) {
  const target = articles.find((a) => a.path === path);
  if (target) {
    expect([iso, text]).toEqual(publicationDates[target.dateLabel]);
    return;
  }
  expect(additionalNewsPages).toContain(path);
  expect(iso).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  const published = new Date(iso);
  expect(published.toISOString().slice(0, 10)).toBe(iso);
  const label = published.toLocaleDateString(
    path.startsWith('/pt/') ? 'pt-BR' : 'en-US',
    {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    },
  );
  expect(text).toBe(label.replaceAll(' de ', ' '));
}

export async function publicationRows(rows: Locator) {
  const entries = await rows.evaluateAll((items) =>
    items.map((item) => ({
      path: item.querySelector('a')!.getAttribute('href')!,
      iso: item.querySelector('time')!.dateTime,
      text: item.querySelector('time')!.textContent!.trim(),
    })),
  );
  for (const row of entries) assertPublicationDate(row.path, row.iso, row.text);
  return entries;
}

export async function assertPublication(page: Page, path: string) {
  const date = await page
    .locator('.article-heading time')
    .evaluate((el: HTMLTimeElement) => ({
      iso: el.dateTime,
      text: el.innerText.trim(),
    }));
  assertPublicationDate(path, date.iso, date.text);
  await expect(page.locator('.article-banner')).toHaveCount(0);
  await expect(
    page.locator(
      '.article-body:has(.article-navigation) + .article-resources .news-search',
    ),
  ).toHaveCount(1);
  const body = await page.locator('.article-body').boundingBox();
  expect(body?.width).toBe(page.viewportSize()!.width === 1440 ? 800 : 358);
  const recent = await publicationRows(
    page.locator('.article-resources aside li:has(time)'),
  );
  expect(recent).toHaveLength(5);
  expect(new Set(recent.map((row) => row.path)).size).toBe(5);
  const dates = recent.map((row) => row.iso);
  expect(dates).toEqual([...dates].sort().reverse());
  await expect(
    page.locator('.article-resources [data-embed*="calendar.google.com"]'),
  ).toHaveCount(1);
}

// As duas línguas compartilham a mesma 404.
export const headingPaths = [
  '/',
  '/en/',
  '/pt/sobre/',
  '/en/about/',
  '/pt/pesquisas/',
  '/en/research/',
  '/pt/noticias/',
  '/en/news/',
  '/pt/noticias/page/2/',
  '/en/news/page/2/',
  articles.find((a) => a.locale === 'pt')!.path,
  articles.find((a) => a.locale === 'en')!.path,
  '/404.html',
];

export async function assertPageHeading(page: Page, path: string) {
  await test.step('Escala e alinhamento das aberturas e dos títulos internos', async () => {
    const mobile = page.viewportSize()!.width === 390;
    const home = path === '/' || path === '/en/';
    const h1 = page.locator('h1');
    const size = mobile ? 32 : home ? 40 : 48;
    const line = mobile ? 38 : home ? 48 : 56;
    await expect(h1).toHaveCSS('font-size', size + 'px');
    await expect(h1).toHaveCSS('line-height', line + 'px');
    await expect(h1).toHaveCSS('font-weight', home ? '700' : '400');
    await expect(h1).toHaveCSS('font-family', /Nunito Sans/);
    expect((await h1.boundingBox())!.x).toBe(mobile ? 16 : 112);
  });
}

for (const locale of ['pt', 'en'] as const) {
  const pt = locale === 'pt';
  const research = pt ? '/pt/pesquisas/' : '/en/research/';
  const about = pt ? '/pt/sobre/' : '/en/about/';
  test(
    locale +
      ': símbolos institucionais, acessos e controles distintos de expansão',
    async ({ page }) => {
      await page.goto(about);
      const principle = page.locator('.about-principle-icon .icon');
      await expect(principle).toHaveCount(2);
      await expect(principle.nth(0)).toHaveCSS(
        'mask-image',
        /mission\..*\.svg/,
      );
      await expect(principle.nth(1)).toHaveCSS('mask-image', /vision\..*\.svg/);
      expect(
        (await page.locator('.about-contact-sections').boundingBox())!.x,
      ).toBe(page.viewportSize()!.width === 390 ? 16 : 112);
      const call = page.locator('.about-hero-action');
      await call.focus();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Shift+Tab');
      await expect(call).toHaveCSS('outline-width', '3px');
      await expect(call).toHaveCSS('outline-offset', '4px');
      await expect(call).toHaveCSS('outline-color', 'rgb(255, 255, 255)');
      await expect(call).toHaveCSS('border-radius', '4px');
      await page.goto(research);
      const panels = page.locator('.project-card-description > summary');
      await expect(panels.locator('.icon-chevron')).toHaveCount(2);
      await expect(
        page.locator('a.project-card-primary-link .icon-arrow'),
      ).toHaveCount(2);
      for (const panel of await panels.all()) {
        await panel.press('Enter');
        await expect(panel.locator('.icon-chevron')).toHaveCSS(
          'transform',
          'matrix(-1, 0, 0, -1, 0, 0)',
        );
        await panel.press('Space');
        await expect(panel.locator('.icon-chevron')).toHaveCSS(
          'transform',
          'none',
        );
      }
      const ids = ['nlp2', 'proindl', 'obia', 'harpia'];
      for (const width of [320, 390, 600, 601, 768, 1040, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        const cards = await page
          .locator('.research-project-card')
          .evaluateAll((nodes) =>
            nodes.map((node) => {
              const symbol = node.querySelector('.project-card-symbol')!;
              const picture = node.querySelector('.project-card-illustration')!;
              return {
                symbol: symbol.getBoundingClientRect().width,
                image: picture.getBoundingClientRect().width,
                url: getComputedStyle(symbol).backgroundImage,
                hidden: symbol.getAttribute('aria-hidden'),
              };
            }),
          );
        expect(cards).toHaveLength(4);
        for (const [i, card] of cards.entries()) {
          expect(card.hidden).toBe('true');
          expect(card.url).toContain('/' + ids[i] + '.');
          expect(card.symbol).toBe(width <= 600 ? 24 : 0);
          expect(card.image).toBe(width <= 600 ? 0 : 240);
        }
      }
    },
  );
}

test('Abertura de artigo distingue a capa repetida do cartaz informativo', async ({
  page,
  request,
}) => {
  const cover = '/media/304ae3d1ab24.jpeg';
  const original = '/media/8dc2ef19a636.jpeg';
  const [photo, block] = await Promise.all([
    request.get(cover),
    request.get(original),
  ]);
  expect(photo.ok()).toBe(true);
  expect(block.ok()).toBe(true);
  expect((await photo.body()).equals(await block.body())).toBe(true);
  await page.goto(
    '/pt/noticias/trabalhos-do-c4ai-sao-best-paper-do-bracis23-e-do-stil23/',
  );
  const article = page.locator('.article-body');
  const image = article.locator('.article-heading + img.article-cover');
  await expect(image).toHaveAttribute('src', cover);
  await expect(image).toBeVisible();
  await expect(article.locator('img[src="' + original + '"]')).toHaveCount(0);
  await expect(
    article.locator('.source-content > .rich-text:first-child'),
  ).toContainText('Artigos produzidos');
  await page.goto(
    '/en/news/c4ai-seminar-perspectives-in-ai-dr-susan-ariel-aaronson-dec-20th-2023-16h-brazil-time/',
  );
  const poster = article.locator('.source-content > img:first-child');
  await expect(poster).toHaveAttribute('src', '/media/18c84dfb7852.jpg');
  await expect(poster).toHaveCSS('object-fit', 'contain');
  await expect(poster).toBeVisible();
});

test('Os 30 SVGs do sistema são locais, decorativos e carregam no site compilado', async ({
  page,
  request,
}) => {
  const names = [
    'arrow',
    'chevron',
    'menu',
    'close',
    'mail',
    'phone',
    'location',
    'directions',
    'mission',
    'vision',
    'language',
    'governance',
    'video',
    'gallery',
    'research-paper',
    'scales',
    'folder',
    'privacy',
    'database',
    'speech',
    'book',
    'tools',
    'team',
    'observation',
    'indicators',
    'modules',
    'nlp2',
    'proindl',
    'obia',
    'harpia',
  ];
  const urls = new Set<string>();
  for (const route of ['/', '/pt/sobre/', '/pt/pesquisas/']) {
    await page.goto(route);
    await expect(
      page.locator('.icon:not([aria-hidden="true"]),.icon[tabindex]'),
    ).toHaveCount(0);
    const icons = await page.locator('.icon').evaluateAll((els) =>
      els.map((el) => {
        const style = getComputedStyle(el);
        const ref =
          style.maskImage === 'none' ? style.backgroundImage : style.maskImage;
        const url = new URL(ref.slice(5, -2), document.baseURI);
        return url.origin === location.origin ? url.pathname : '';
      }),
    );
    for (const url of icons) urls.add(url);
  }
  expect(
    [...urls].map((url) => url.split('/').at(-1)!.split('.')[0]).sort(),
  ).toEqual(names.sort());
  for (const url of urls) {
    const svg = await request.get(url);
    expect(svg.status()).toBe(200);
    expect(svg.headers()['content-type']).toMatch(/^image\/svg\+xml(?:;|$)/);
    expect(await svg.text()).toContain('viewBox=');
  }
});
