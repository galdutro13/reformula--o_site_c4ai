import { expect, test, type Locator } from '@playwright/test';
import { createHash } from 'node:crypto';
import requirements from './editorial-requirements.json' with { type: 'json' };
import { openMobileHeader } from './header';

const congress =
  'https://portal.fei.edu.br/noticia/322/bracis-2021-principal-conferencia-de-inteligencia-artificial-do-pais-destaca-importancia-dos-pesquisadores-brasileiros';
const workshop = 'https://www.youtube.com/watch?v=F5WwcP-bYEA';

async function expectWeight(elements: Locator, weight: '400' | '700') {
  const weights = await elements.evaluateAll((nodes) => [
    ...new Set(nodes.map((node) => getComputedStyle(node).fontWeight)),
  ]);
  expect(weights, elements.toString()).toEqual([weight]);
}

async function assertArchiveRecords(
  section: Locator,
  expected: { id: string; count: number; sha256: string },
  pt: boolean,
) {
  const rows = await section.locator('li').evaluateAll((elements) =>
    elements.map((row) => ({
      index: row.getAttribute('data-historical-index'),
      title: row.querySelector('a')!.textContent!.trim(),
      href: row.querySelector('a')!.getAttribute('href'),
      date: row.querySelector('time')!.dateTime,
      label: row.querySelector('time')!.textContent!.trim(),
      credits: row.querySelector('p')?.textContent?.trim() ?? '',
    })),
  );
  const formatter = new Intl.DateTimeFormat(pt ? 'pt-BR' : 'en-GB', {
    timeZone: 'UTC',
    day: '2-digit',
    month: pt ? '2-digit' : 'short',
    year: 'numeric',
  });
  const dates = rows.map((row) => row.date);
  expect(dates).toEqual([...dates].sort().reverse());
  for (const row of rows) {
    expect(row.title).not.toBe('');
    expect(row.href).toMatch(/^https?:\/\//);
    expect(row.label).toBe(formatter.format(new Date(row.date)));
  }

  // A assinatura preserva a ordem de origem, inclusive os dois registros de
  // imprensa de setembro e outubro de 2021 exibidos agora em ordem cronológica.
  const history = rows.filter((row) => row.index !== null);
  const original = [...history].sort(
    (a, b) => Number(a.index) - Number(b.index),
  );
  expect(original.map((row) => row.index)).toEqual(
    Array.from({ length: expected.count }, (_, i) => String(i)),
  );
  expect(history).toEqual(
    [...original].sort((a, b) => b.date.localeCompare(a.date)),
  );
  const records = original.map(({ title, href, date, credits }) => [
    title,
    href,
    date,
    credits,
  ]);
  expect(
    createHash('sha256').update(JSON.stringify(records)).digest('hex'),
    expected.id,
  ).toBe(expected.sha256);
}

for (const locale of ['pt', 'en']) {
  const pt = locale === 'pt';
  const path = pt ? '/pt/noticias/' : '/en/news/';
  const groups = requirements.find((entry) => entry.path === path)!.archive!;
  const navName = pt ? 'Nesta página' : 'On this page';
  const nextLocalePath = pt ? '/en/news/page/2/' : '/pt/noticias/page/2/';
  test(`${locale}: busca mantém a posição ao digitar e limpar nas duas páginas`, async ({
    page,
  }) => {
    const field = page.getByRole('searchbox');
    const heading = page.locator('.publication-heading');
    const title = heading.getByRole('heading');
    const clear = page.getByRole('button', {
      name: pt ? 'Limpar busca' : 'Clear search',
    });
    for (const url of [path, path + 'page/2/']) {
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      const initial = (await field.boundingBox())!;
      const titleBox = await title.boundingBox();
      const section = (await heading.boundingBox())!;
      if (url === path && page.viewportSize()!.width > 760) {
        expect(initial.x + initial.width).toBe(section.x + section.width);
        expect(initial.x).toBeGreaterThan(section.x);
      } else {
        expect(initial.x).toBe(section.x);
      }

      if (test.info().project.use.javaScriptEnabled === false) {
        await expect(field).toBeDisabled();
        continue;
      }
      for (const query of ['a', pt ? 'teste' : 'Lamb', 'zzzzinexistentezzzz']) {
        await field.fill(query);
        await expect(clear).toBeVisible();
        await expect(field).toBeFocused();
        expect(await field.boundingBox()).toEqual(initial);
        expect(await title.boundingBox()).toEqual(titleBox);
      }
      await clear.click();
      await expect(field).toBeFocused();
      await expect(field).toHaveValue('');
      expect(await field.boundingBox()).toEqual(initial);
      expect(await title.boundingBox()).toEqual(titleBox);
    }
  });

  test(`${locale}: pesos tipográficos por função nas duas páginas de notícias`, async ({
    page,
  }) => {
    await page.goto(path);
    const main = page.getByRole('main');
    await expectWeight(main.getByRole('heading', { level: 2 }), '400');
    await expectWeight(main.locator('.news-intro nav a'), '400');
    await expectWeight(main.locator('.archive-index a'), '400');
    await expectWeight(main.locator('.archive-group-heading > a'), '400');
    await expectWeight(main.locator('.archive-entries a'), '400');
    await expectWeight(main.locator('.news-channels a'), '400');
    await expectWeight(
      main.locator('.news-intro p, .archive-entries p, .news-channels p'),
      '400',
    );
    await expectWeight(main.locator('.archive-group-heading h3'), '400');
    await expectWeight(main.locator('.archive-index strong'), '700');
    await expect(main.locator('.archive-entries a').first()).toHaveCSS(
      'text-decoration-line',
      'underline',
    );

    for (const suffix of ['', 'page/2/']) {
      if (suffix) await main.locator('.pagination a').nth(1).click();
      await expect(page).toHaveURL(path + suffix);
      await expectWeight(main.getByRole('heading', { level: 1 }), '400');
      await expectWeight(main.locator('.news-card a'), '700');
      await expectWeight(main.locator('.news-search label'), '700');
      await expectWeight(main.locator('time'), '400');
      await expectWeight(
        main.locator('.pagination [aria-current="page"]'),
        '700',
      );
      await expectWeight(
        main.locator('.pagination a:not([aria-current])'),
        '400',
      );
    }
  });

  test(`${locale}: composição responsiva das notícias, índice e registros`, async ({
    page,
  }) => {
    await page.goto(path);
    for (const width of [page.viewportSize()!.width, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const desktop = width === 1440;
      const grid = page.locator('.news-grid');
      const cards = grid.locator('article');
      const first = (await cards.nth(0).boundingBox())!;
      const second = (await cards.nth(1).boundingBox())!;
      expect(first.x).toBe(desktop ? 112 : 16);
      expect(first.width).toBe(desktop ? 596 : width - 32);
      expect(first.y === second.y).toBe(desktop);
      const index = (await page.locator('#topo').boundingBox())!;
      const entries = (await page.locator('.archive-groups').boundingBox())!;
      if (desktop)
        expect(entries.x).toBeGreaterThanOrEqual(index.x + index.width);
      else expect(entries.y).toBeGreaterThanOrEqual(index.y + index.height);
      const clipped = await page
        .locator('.news-card, .archive-entries li')
        .evaluateAll(
          (rows) =>
            rows.filter(
              (row) =>
                row.scrollHeight > row.clientHeight + 1 ||
                row.scrollWidth > row.clientWidth + 1,
            ).length,
        );
      expect(clipped).toBe(0);
    }
  });

  test(`${locale}: integridade dos registros e dos destinos do acervo`, async ({
    page,
  }) => {
    await page.goto(path);
    const sections = page.locator('.archive-groups > section');
    await expect(sections).toHaveCount(groups.length);
    for (const [index, expected] of groups.entries()) {
      const section = sections.nth(index);
      await expect(section).toHaveAttribute('aria-labelledby', expected.id);
      await assertArchiveRecords(section, expected, pt);
    }
    const rows = page.locator('.archive-entries li[data-historical-index]');
    for (const [name, url, date] of [
      [
        /congresso brasileiro de sistemas inteligentes|brazilian conference on intelligent systems/i,
        congress,
        '2021-11-29',
      ],
      [/Workshop C4AI.*(?:co-realizado|co-hosted)/i, workshop, '2021-11-29'],
      [
        /Workshop do Centro de Inteligência Artificial/i,
        'https://youtu.be/F5WwcP-bYEA',
        '2021-11-29',
      ],
      [
        /Audiências públicas sobre inteligência artificial|Public hearings on artificial intelligence/i,
        'https://youtu.be/LMKzn16cdxQ',
        '2022-05-18',
      ],
    ] as const) {
      const row = rows.filter({ has: page.getByRole('link', { name }) });
      await expect(row.locator('a')).toHaveAttribute('href', url);
      await expect(row.locator('time')).toHaveAttribute('datetime', date);
    }
    const links = await page
      .getByRole('main')
      .getByRole('link')
      .evaluateAll((nodes) =>
        nodes.map((node) => (node as HTMLAnchorElement).hostname),
      );
    expect(links).not.toContain('c4ai.inova.usp.br');
    expect(links).not.toContain('c4ai2023.webhostusp.sti.usp.br');
    await expect(page.locator('.news-channels a')).toHaveText([
      'YouTube',
      'Instagram',
      'Flickr',
    ]);
    expect(
      await page
        .locator('.news-channels a')
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href'))),
    ).toEqual([
      'https://www.youtube.com/c/C4AIUSP',
      'https://www.instagram.com/c4aiusp/',
      'https://www.flickr.com/photos/195298871@N06/albums',
    ]);
    await expect(
      page.locator('main aside, main iframe, main .external-embed'),
    ).toHaveCount(0);
    await expect(
      page.getByRole('heading', {
        name: pt ? /Categorias|Agenda C4AI/ : /Categories|C4AI calendar/,
      }),
    ).toHaveCount(0);
  });

  test(`${locale}: atalhos por teclado, índice e troca de idioma na segunda página`, async ({
    page,
  }) => {
    await page.goto(path);
    const nav = page.getByRole('navigation', {
      name: navName,
    });
    const links = nav.getByRole('link');
    const targets = pt
      ? ['noticias', 'historico-de-eventos', 'press', 'canais']
      : ['news', 'event-history', 'others', 'channels'];
    await expect(links).toHaveText(
      pt
        ? ['Notícias', 'Histórico de eventos', 'Imprensa', 'Canais']
        : ['News', 'Event history', 'Press', 'Channels'],
    );
    await expect(page.getByRole('searchbox')).toHaveAccessibleName(
      pt
        ? 'Buscar em notícias, eventos e imprensa'
        : 'Search news, events and press',
    );
    for (const [index, id] of targets.entries()) {
      const link = links.nth(index);
      await link.focus();
      await expect(link).toHaveCSS('outline-style', 'solid');
      await link.press('Enter');
      await expect(page).toHaveURL(path + '#' + id);
      const heading = page.locator(`[id="${id}"]`);
      await expect(heading).toBeFocused();
      expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(
        (await page.locator('.site-header').boundingBox())!.height - 1,
      );
    }
    const index = page.locator('#topo');
    for (const group of groups) {
      await index.locator(`a[href="#${group.id}"]`).press('Enter');
      await expect(page.locator(`[id="${group.id}"]`)).toBeFocused();
    }
    await page.locator('.press-heading a').press('Enter');
    await expect(index).toBeFocused();
    await page.locator('.pagination a').nth(1).click();
    await expect(page).toHaveURL(path + 'page/2/');
    await openMobileHeader(page);
    await page
      .getByRole('navigation', {
        name: pt ? 'Idioma' : 'Language',
        exact: true,
      })
      .getByRole('link', { name: pt ? 'English' : 'Português', exact: true })
      .click();
    await expect(page).toHaveURL(nextLocalePath);
    await expect(page.locator('.pagination [aria-current="page"]')).toHaveText(
      pt ? 'Page 2' : 'Página 2',
    );
  });
}
