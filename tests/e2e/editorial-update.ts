import { test, expect, type Page, type Locator } from '@playwright/test';
import {
  researchIndex,
  researchSubareas,
  researchTeams,
  aboutUpdate,
  leadershipPhotos,
  footerSocialLinks,
} from './requirements';
const origin = 'http://127.0.0.1:4321';

export async function assertSharedEditorial(page: Page, lang: string) {
  await expect(
    page.locator(
      'header a[href="https://c4ai.inova.usp.br/pt/oportunidades/"], header a[href="https://c4ai.inova.usp.br/opportunities/"]',
    ),
  ).toHaveCount(0);
  await expect(
    page.getByRole('banner').getByRole('link', {
      name: /^(Oportunidades|Opportunities)(?:\s|$)/,
      includeHidden: true,
    }),
  ).toHaveCount(0);
  const header = page.getByRole('banner');
  await expect(header.getByText(/^(Recursos|Resources)$/i)).toHaveCount(0);
  await expect(
    header.locator(
      'a[href="https://c4ai.inova.usp.br/pt/publicacoes/"], a[href="https://c4ai.inova.usp.br/publications/"], a[href="https://sites.google.com/icmc.usp.br/nlp2"]',
    ),
  ).toHaveCount(0);
  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText(
    lang === 'en' ? 'C4AI is hosted by CIAAM' : 'C4AI é sediado no CIAAM',
  );
  const { logos, social } = await footer.evaluate((element) => ({
    logos: Array.from(element.querySelectorAll('img'), (image) => ({
      alt: image.getAttribute('alt'),
      src: image.getAttribute('src'),
    })),
    social: Array.from(element.querySelectorAll('nav a'), (link) =>
      link.getAttribute('href'),
    ),
  }));
  expect(logos).toEqual([
    { alt: 'CIAAM', src: expect.stringMatching(/^\/media\//) },
    { alt: 'USP', src: expect.stringMatching(/^\/media\//) },
  ]);
  await expect(footer).not.toContainText(/IBM|FAPESP|InovaUSP/);
  expect(social).toEqual(footerSocialLinks);
  await expect(
    page.locator(
      'header a[href*="#diversidade"], header a[href*="#diversity"], header a[href*="#impacto"], header a[href*="#impact"], header a[href*="/cid/"], header a[href*="/partners/"], header a[href*="/parceiros/"]',
    ),
  ).toHaveCount(0);
}

export async function assertGridColumns(items: Locator, columns: number) {
  const boxes = await items.evaluateAll((els) =>
    els.map((el) => {
      const { x, y } = el.getBoundingClientRect();
      return { x, y };
    }),
  );
  for (let index = 1; index < boxes.length; index++) {
    const previous = boxes[index - 1];
    const current = boxes[index];
    if (index % columns === 0) expect(current.y).toBeGreaterThan(previous.y);
    else {
      expect(Math.abs(current.y - previous.y)).toBeLessThan(2);
      expect(current.x).toBeGreaterThan(previous.x);
    }
  }
}

export async function assertLeadershipGrid(page: Page, locale: 'pt' | 'en') {
  const required = aboutUpdate[locale];
  const stepName = `${locale}: destaques e liderança respeitam colunas e ordem visual`;
  await test.step(stepName, async () => {
    const width = page.viewportSize()!.width;
    const columns = width >= 1100 ? 3 : width > 700 ? 2 : 1;
    const photos = page.locator(`#${required.leadership} img`);
    await expect(photos).toHaveCount(6);
    for (const id of ['leadership-executive', 'leadership-management']) {
      const groupPhotos = page.locator(`#${required.leadership} #${id} img`);
      await expect(groupPhotos).toHaveCount(3);
      await assertGridColumns(groupPhotos, columns);
    }
    const promos = page.locator('#Overlappable h3');
    await expect(promos).toHaveCount(2);
    await expect(page.locator('#Overlappable h2')).toHaveCount(1);
    await assertGridColumns(promos, page.viewportSize()!.width > 700 ? 2 : 1);
  });
}

export async function assertResearchHistory(page: Page, locale: 'pt' | 'en') {
  const pt = locale === 'pt';
  const stepName = `${locale}: histórico omite contatos e preserva equipe e recursos da KEML`;
  await test.step(stepName, async () => {
    await expect(page.locator('.current-research #KEML_B_eng')).toHaveCount(0);
    const keml = page.locator('#previous-research #KEML_B_eng');
    await expect(keml).toHaveCount(1);
    await expect(
      keml.getByRole('heading', { name: 'KEML', exact: true, level: 3 }),
    ).toBeVisible();
    await expect(keml.locator('details > summary')).toHaveText(
      pt ? ['Equipe', 'Recursos'] : ['Team', 'Resources'],
    );
    await expect(keml).toContainText('Sarajane Peres');
    await expect(keml).toContainText('Fabio Cozman');
    const history = page.locator('#previous-research');
    await expect(history.locator('a[href^="mailto:" i]')).toHaveCount(0);
    await expect(history.getByText(/^(Contato|Contact)$/i)).toHaveCount(0);
    await expect(history).not.toContainText(
      /Contato a confirmar|Contact to be confirmed|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i,
    );
    await expect(
      keml.locator('details').last().locator('a').first(),
    ).toHaveAttribute(
      'href',
      pt ? 'https://sites.usp.br/keml' : 'https://sites.usp.br/keml/en/keml-en',
    );
  });
}

export async function assertGovernanceLinks(page: Page, locale: 'pt' | 'en') {
  const stepName = `${locale}: Macro/OBIA e Micro/HarpIA, grid e links`;
  await test.step(stepName, async () => {
    await expect(page.locator('main')).not.toContainText(
      /Nós nos preocupamos com diversidade e inclusão!|We care about diversity and inclusion!/,
    );
    await expect(
      page.locator('main a[href*="#diversidade"], main a[href*="#diversity"]'),
    ).toHaveCount(0);
    const cards = page.locator('.focus-card');
    const boxes = await cards.evaluateAll((els) =>
      els.map((el) => {
        const { x, y } = el.getBoundingClientRect();
        return { x, y };
      }),
    );
    if (page.viewportSize()!.width >= 1050) {
      expect(Math.abs(boxes[0].y - boxes[1].y)).toBeLessThan(2);
      expect(boxes[1].x).toBeGreaterThan(boxes[0].x);
    } else {
      expect(boxes[1].y).toBeGreaterThan(boxes[0].y);
    }
    for (const subarea of researchSubareas[locale]) {
      const link = cards
        .nth(1)
        .getByRole('link', { name: subarea.title, exact: true });
      await expect(link).toHaveAttribute(
        'href',
        `${researchIndex[locale].path}#${subarea.anchor}`,
      );
    }
  });
}

export async function assertSubareaDestination(
  page: Page,
  locale: 'pt' | 'en',
  subarea: (typeof researchSubareas)[typeof locale][number],
) {
  await test.step(`Destino de ${subarea.title}`, async () => {
    await expect(page).toHaveURL(
      `${origin}${researchIndex[locale].path}#${subarea.anchor}`,
    );
    const section = page.locator(`#${subarea.anchor}`);
    await expect(
      section.getByRole('heading', {
        name: subarea.title,
        exact: true,
        level: 3,
      }),
    ).toBeVisible();
    await expect(
      section.getByRole('heading', {
        name: subarea.projectTitle,
        exact: true,
        level: 4,
      }),
    ).toBeVisible();
    await expect(section.locator('.group-records > [id]')).toHaveCount(1);
    await expect(section.locator(`#${subarea.record}`)).toHaveCount(1);
  });
}

export async function assertGovernanceOverview(
  page: Page,
  locale: 'pt' | 'en',
) {
  const pt = locale === 'pt';
  await test.step(`${locale}: subdivisões de governança e links de HarpIA`, async () => {
    expect(
      await page
        .locator('#governance [id^="governance-"]:not([id$="-title"])')
        .evaluateAll((els) => els.map((el) => el.id)),
    ).toEqual(['governance-macro', 'governance-micro']);
    await expect(page.locator('#governance-macro')).toContainText(
      pt ? 'regulação de IA' : 'AI regulation',
    );
    await expect(page.locator('#governance-micro')).toContainText(
      pt ? 'empresas' : 'companies',
    );
    const harpia = page.locator('#governance-micro #harpia');
    await expect(
      harpia.getByRole('link', {
        name: pt
          ? 'Conhecer a plataforma HarpIA'
          : 'Explore the HarpIA platform',
        exact: true,
      }),
    ).toHaveAttribute(
      'href',
      pt
        ? 'https://sites.usp.br/keml/harpia/'
        : 'https://sites.usp.br/keml/en/harpia-2/',
    );
    await expect(harpia.locator('details > summary')).toHaveText(
      pt
        ? ['Sobre a plataforma', 'Equipe', 'Recursos']
        : ['About the platform', 'Team', 'Resources'],
    );
    await expect(harpia.locator('a[href^="mailto:"]')).toHaveCount(0);
  });
}

for (const locale of ['pt', 'en'] as const) {
  const pt = locale === 'pt';
  test(`${locale}: painéis de equipe exibem somente os nomes na ordem das fontes`, async ({
    page,
  }) => {
    await page.goto(pt ? '/pt/pesquisas/' : '/en/research/');
    const label = pt ? 'Equipe' : 'Team';
    await expect(
      page.getByText(
        /Role para ver todos os integrantes|Scroll to see all team members/i,
      ),
    ).toHaveCount(0);
    await expect(
      page.locator('main a[href*="/Equipes/" i][href*=".pdf" i]'),
    ).toHaveCount(0);
    for (const anchor of ['Climate_B_eng', 'OceanML_B_eng']) {
      const project = page.locator(`#${anchor}`);
      await expect(project).toBeVisible();
      await expect(
        project.locator('summary').filter({ hasText: label }),
      ).toHaveCount(0);
    }
    for (const team of researchTeams) {
      const project = page.locator(`#${team.anchor}`);
      await expect(project).not.toContainText(
        /ex-(membros|integrantes)|former members/i,
      );
      const panel = project.locator(`details[id="${team[locale]}"]`);
      const summary = panel.locator('summary');
      const body = panel.locator('.panel-body');
      await expect(summary).toHaveText(label);
      await summary.press('Enter');
      const list = body.getByRole('list');
      await expect(list).toBeVisible();
      await expect(list.locator(':scope > li')).toHaveText(team.names);
      await expect(body).toHaveText(team.names.join(' '), {
        useInnerText: true,
      });
      await expect(body.locator('a')).toHaveCount(0);
      expect(
        await list.evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1);
      const region = body.getByRole('region', {
        name: pt ? `Equipe do projeto ${team.project}` : `${team.project} team`,
        exact: true,
      });
      await page.keyboard.press('Tab');
      await expect(region).toBeFocused();
      await expect(region).toHaveCSS('outline-style', 'solid');
      await expect(region).toHaveCSS('overflow-y', 'scroll');
      const dimensions = await region.evaluate((el) => ({
        supportsScrollbar: CSS.supports('selector(::-webkit-scrollbar)'),
        scrollbar:
          Math.round(el.getBoundingClientRect().width) - el.clientWidth,
        height: el.clientHeight,
        full: el.scrollHeight,
        limit: Math.min(
          10 * parseFloat(getComputedStyle(el).lineHeight),
          innerHeight / 2,
        ),
      }));
      if (dimensions.supportsScrollbar)
        expect(dimensions.scrollbar).toBeGreaterThan(0);
      expect(dimensions.full).toBeGreaterThan(dimensions.height);
      expect(
        Math.abs(dimensions.height - dimensions.limit),
      ).toBeLessThanOrEqual(1);
      await page.keyboard.press('End');
      // Verificar também o fim da rolagem entre as sondagens de 100 e 350 ms.
      await expect
        .poll(
          () =>
            region.evaluate(
              (el) => el.scrollHeight - el.clientHeight - el.scrollTop,
            ),
          { intervals: [100, 50, 50, 150, 250, 500, 1000] },
        )
        .toBeLessThanOrEqual(1);
      await expect(list.locator('li').last()).toBeInViewport();
      await page.keyboard.press('Tab');
      await expect(region).not.toBeFocused();
      await page.emulateMedia({ media: 'print' });
      expect(
        await region.evaluate((el) => el.scrollHeight - el.clientHeight),
      ).toBeLessThanOrEqual(1);
      await page.emulateMedia({ media: 'screen' });
      await summary.press('Space');
      await expect(body).toBeHidden();
    }
  });

  test(`${locale}: Sobre preserva seis lideranças, fotografias, Difusão e contato`, async ({
    page,
  }) => {
    const required = aboutUpdate[locale];
    const mapRequest = page.waitForRequest((request) =>
      request.url().startsWith('https://www.google.com/maps/embed?'),
    );
    await page.goto(required.path);
    const request = await mapRequest;
    expect(request.headers().referer).toBeUndefined();
    expect(await page.evaluate(() => scrollY)).toBe(0);
    const leadership = page.locator(`#${required.leadership}`);
    await expect(leadership.getByRole('heading', { level: 4 })).toHaveText([
      ...required.people,
    ]);
    expect(
      await leadership
        .locator('img')
        .evaluateAll((els) => els.map((el) => el.getAttribute('src'))),
    ).toEqual(leadershipPhotos);
    const links = await leadership
      .locator('a')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(links).toEqual([
      'http://sites.poli.usp.br/p/fabio.cozman/',
      'http://lattes.cnpq.br/7396818382676736',
      'http://lattes.cnpq.br/1059788774957753',
    ]);
    for (const name of [
      'Claudio Pinhanez',
      'Cláudio Pinhanez',
      'Glauco Arbix',
      'Alexandre Delbem',
      'Joca',
    ])
      await expect(page.locator('main')).not.toContainText(name);
    for (const id of required.removedAnchors)
      await expect(page.locator(`[id="${id}"]`)).toHaveCount(0);
    for (const title of required.committees)
      await expect(
        page.getByRole('heading', { name: title, exact: true }),
      ).toHaveCount(0);
    await expect(page.locator('#about-gallery img')).toHaveCount(2);
    expect(
      await page
        .locator('#about-gallery img')
        .evaluateAll((els) => els.map((el) => el.getAttribute('src'))),
    ).toEqual(['/media/d353c08ee8d0.jpg', '/media/face5360cac4.jpg']);
    for (const image of await page.locator('#about-gallery img').all())
      expect((await image.getAttribute('alt'))!.length).toBeGreaterThan(20);
    for (const src of ['/media/8b64dc5090e1.jpg', '/media/42ddc70db70c.jpg'])
      await expect(page.locator(`main img[src="${src}"]`)).toHaveCount(1);
    const outreach = page.locator(`#${required.outreach}`);
    await expect(
      outreach.getByRole('heading', { name: 'Fernando Osório' }),
    ).toBeVisible();
    await expect(outreach).toContainText(required.affiliation);
    await expect(
      outreach.getByRole('heading', {
        level: 3,
        name: required.education,
      }),
    ).toBeVisible();
    const mailLinks = page.locator('main a[href^="mailto:"]');
    expect(await mailLinks.count()).toBeGreaterThan(0);
    for (const link of await mailLinks.all())
      await expect(link).toHaveAttribute('href', 'mailto:c4ai@usp.br');
    await expect(page.locator('main')).not.toContainText(
      /c4ai-(ouvidoria|ombudsman|outreach|cis|cid|impact)@usp\.br/,
    );
    const contact = page.locator(`#${required.contact}`);
    await expect(contact).toContainText(
      'Av. Prof. Lúcio Martins Rodrigues, 370',
    );
    await expect(contact).toContainText(
      pt
        ? 'Butantã, São Paulo – SP · CEP 05508-020'
        : 'Butantã, São Paulo – SP, 05508-020, Brazil',
    );
    await expect(contact).toContainText('+55 11 2648-1695');
    await expect(
      page.getByText(required.workshop, { exact: false }),
    ).toHaveCount(0);
    await expect(
      page.locator(
        '[href*="F5WwcP-bYEA"], [data-embed*="F5WwcP-bYEA"], iframe[src*="F5WwcP-bYEA"]',
      ),
    ).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(
      /Assista o vídeo do Workshop!|See the Workshop video!/,
    );
    await expect(page.locator('iframe')).toHaveCount(1);
    const frame = page.locator('iframe');
    await expect(frame).toHaveAttribute(
      'title',
      pt
        ? 'Localização do C4AI no Google Maps'
        : 'C4AI location on Google Maps',
    );
    await expect(frame).toHaveAttribute('src', request.url());
    await expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer');
    await expect(frame).toHaveAttribute('loading', 'eager');
    const map = contact.getByRole('figure');
    await expect(map.locator('iframe')).toHaveCount(1);
    await expect(map.locator('figcaption')).toContainText(required.campus);
    const route = map.getByRole('link', {
      name: required.directions,
      exact: true,
    });
    const destination = new URL((await route.getAttribute('href'))!);
    expect(destination.origin + destination.pathname).toBe(
      'https://www.google.com/maps/dir/',
    );
    expect(destination.searchParams.get('destination')).toBe(
      'Centro de Inteligência Artificial C4AI, Av. Prof. Lúcio Martins Rodrigues, 370, São Paulo, SP, Brasil',
    );
    await expect(map.getByRole('link')).toHaveCount(1);
    await expect(map.locator('button')).toHaveCount(0);
    await expect(frame).toHaveAttribute(
      'src',
      /google\.com\/maps\/embed\?pb=.*Center%20for%20Artificial%20Intelligence/,
    );
    const promos = page.locator('#Overlappable');
    await expect(promos.getByRole('heading', { level: 2 })).toHaveCount(1);
    await expect(promos.getByRole('heading', { level: 3 })).toHaveCount(2);
    await expect(
      promos.locator('a[href="https://www.youtube.com/c/C4AIUSP"]'),
    ).toHaveCount(1);
    await expect(
      promos.locator('a[href^="https://www.flickr.com/"]'),
    ).toHaveCount(1);
    await expect(page.locator('main')).not.toContainText(
      /C4Ai DOIS ANOS|C4Ai two years/,
    );
  });
}
