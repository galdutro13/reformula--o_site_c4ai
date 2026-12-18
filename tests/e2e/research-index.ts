import { test, expect, type Locator, type Page } from '@playwright/test';
import {
  researchIndex,
  researchHero,
  languageProjectIllustrations,
  governanceProjectIllustrations,
} from './requirements';

async function assertIndexLayout(
  cards: Locator,
  history: Locator,
  desktop: boolean,
) {
  const boxes = await cards.evaluateAll((els) =>
    els.map((el) => {
      const { x, y, width, bottom, right } = el.getBoundingClientRect();
      return { x, y, width, bottom, right };
    }),
  );
  expect(boxes).toHaveLength(2);
  expect(Math.abs(boxes[0].width - boxes[1].width)).toBeLessThan(2);
  if (desktop) {
    expect(Math.abs(boxes[0].y - boxes[1].y)).toBeLessThan(2);
    expect(boxes[1].x).toBeGreaterThan(boxes[0].right);
  } else {
    expect(Math.abs(boxes[0].x - boxes[1].x)).toBeLessThan(2);
    expect(boxes[1].y).toBeGreaterThanOrEqual(boxes[0].bottom);
  }
  const historyBox = await history.boundingBox();
  expect(historyBox).not.toBeNull();
  expect(historyBox!.y).toBeGreaterThan(
    Math.max(boxes[0].bottom, boxes[1].bottom),
  );
}

export async function assertResearchHero(page: Page, locale: 'pt' | 'en') {
  const stepName = `${locale}: destaque de pesquisas carrega uma fotografia decorativa local`;
  await test.step(stepName, async () => {
    const hero = page.locator('.page-research .page-hero');
    const image = hero.locator('img.hero-background');
    await expect(image).toHaveCount(1);
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute('src', researchHero.image);
    await expect(image).toHaveAttribute('alt', '');
    await expect(image).toHaveAttribute('width', String(researchHero.width));
    await expect(image).toHaveAttribute('height', String(researchHero.height));
    await expect(image).toHaveAttribute('loading', 'eager');
    await expect(image).toHaveAttribute('fetchpriority', 'high');
    await expect(image).toHaveCSS('object-fit', 'cover');
    await expect(image).toHaveCSS('opacity', researchHero.opacity);
    await expect(hero).toHaveCSS('background-color', researchHero.background);
    await expect(hero).toHaveCSS('background-image', 'none');
    await expect(hero).toHaveCSS(
      'background-image',
      /linear-gradient.*rgba\(12, 55, 63/,
      { pseudo: 'before' },
    );
    await expect(hero.locator('h1')).toHaveCSS('text-align', 'left');
    await expect
      .poll(() =>
        image.evaluate((el: HTMLImageElement) => [
          el.naturalWidth,
          el.naturalHeight,
        ]),
      )
      .toEqual([researchHero.width, researchHero.height]);
    const imageBox = (await image.boundingBox())!;
    const heroBox = (await hero.boundingBox())!;
    for (const dimension of ['x', 'y', 'width', 'height'] as const)
      expect(Math.abs(imageBox[dimension] - heroBox[dimension])).toBeLessThan(
        1,
      );
    await expect(page.locator('.source-gallery')).toHaveCount(0);
    await expect(hero.locator('script, astro-island')).toHaveCount(0);
  });
}

export async function assertKeyboardPanel(panel: Locator) {
  const summary = panel.locator(':scope > summary');
  await summary.focus();
  await expect(summary).toBeFocused();
  await expect(summary).toHaveCSS('outline-style', 'solid');
  await expect(summary).not.toHaveCSS('outline-width', '0px');
  await expect(panel.locator(':scope > .panel-body')).toBeHidden();
  await summary.press('Enter');
  await expect(panel).toHaveAttribute('open', '');
  await expect(panel.locator(':scope > .panel-body')).toBeVisible();
  await summary.press('Space');
  await expect(panel).not.toHaveAttribute('open');
  await expect(panel.locator(':scope > .panel-body')).toBeHidden();
}

type ProjectIllustration =
  | (typeof languageProjectIllustrations)[number]
  | (typeof governanceProjectIllustrations)[number];

async function assertIllustration(
  page: Page,
  expected: ProjectIllustration,
  layout: 'square' | 'native',
) {
  const card = page.locator(`#${expected.anchor}`);
  const introduction = card.locator('.project-card-introduction');
  const image = introduction.locator('img.project-card-illustration');
  await expect(image).toHaveCount(1);
  await expect(image).toBeVisible();
  const attrs = await image.evaluate((el) => ({
    src: el.getAttribute('src'),
    alt: el.getAttribute('alt'),
    hidden: el.getAttribute('aria-hidden'),
    width: el.getAttribute('width'),
    height: el.getAttribute('height'),
  }));
  expect(attrs, expected.anchor).toEqual({
    src: expected.src,
    alt: '',
    hidden: 'true',
    width: String(expected.width),
    height: String(expected.height),
  });
  await expect(card.getByRole('img')).toHaveCount(0);
  await expect
    .poll(() =>
      image.evaluate((el: HTMLImageElement) => ({
        complete: el.complete,
        width: el.naturalWidth,
        height: el.naturalHeight,
      })),
    )
    .toEqual({
      complete: true,
      width: expected.width,
      height: expected.height,
    });
  const imageBox = (await image.boundingBox())!;
  const introductionBox = (await introduction.boundingBox())!;
  const textBox = (await introduction.locator(':scope > div').boundingBox())!;
  expect(imageBox).not.toBeNull();
  expect(introductionBox).not.toBeNull();
  expect(textBox).not.toBeNull();
  expect(imageBox.x).toBeGreaterThanOrEqual(textBox.x + textBox.width);
  expect(imageBox.x + imageBox.width).toBeLessThanOrEqual(
    introductionBox.x + introductionBox.width + 1,
  );
  if (layout === 'square') {
    expect(Math.abs(imageBox.width - imageBox.height)).toBeLessThan(1);
  } else {
    expect(Math.abs(imageBox.width - expected.width)).toBeLessThan(1);
    expect(Math.abs(imageBox.height - expected.height)).toBeLessThan(1);
    expect(imageBox.y).toBeGreaterThanOrEqual(introductionBox.y);
    expect(imageBox.y + imageBox.height).toBeLessThanOrEqual(
      introductionBox.y + introductionBox.height + 1,
    );
  }
}

for (const locale of ['pt', 'en'] as const) {
  const required = researchIndex[locale];
  test(`${locale}: cards usam as ilustrações locais do Figma com proporção e decoração preservadas`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(required.path);
    await test.step(`${locale}: ilustrações quadradas dos projetos de línguas`, async () => {
      for (const expected of languageProjectIllustrations)
        await assertIllustration(page, expected, 'square');
    });
    const governance = `${locale}: governança usa as ilustrações locais do Figma em tamanho nativo e como decoração`;
    await test.step(governance, async () => {
      for (const expected of governanceProjectIllustrations)
        await assertIllustration(page, expected, 'native');
    });
    await test.step('As quatro ilustrações ficam ocultas em 320 px', async () => {
      await page.setViewportSize({ width: 320, height: 900 });
      for (const expected of [
        ...languageProjectIllustrations,
        ...governanceProjectIllustrations,
      ])
        await expect(
          page.locator(`#${expected.anchor} .project-card-illustration`),
        ).toBeHidden();
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
    });
  });

  test(`${locale}: índice de pesquisas com duas áreas e histórico complementar`, async ({
    page,
  }) => {
    await page.goto(required.path);
    const nav = page.getByRole('navigation', {
      name: required.title,
      exact: true,
    });
    const title = nav.getByRole('heading', {
      name: required.title,
      level: 2,
      exact: true,
    });
    await expect(title).toBeVisible();
    await expect(nav).toHaveAttribute(
      'aria-labelledby',
      (await title.getAttribute('id')) as string,
    );
    await expect(
      nav.getByText(required.introduction, { exact: true }),
    ).toBeVisible();
    const lists = nav.locator(':scope > ul');
    await expect(lists).toHaveCount(2);
    const cards = lists.first().locator(':scope > li');
    await expect(cards).toHaveCount(2);
    for (const [index, area] of required.areas.entries()) {
      const heading = cards.nth(index).getByRole('heading', {
        name: area.title,
        level: 3,
        exact: true,
      });
      await expect(heading).toBeVisible();
      await expect(heading.locator('a')).toHaveCount(0);
      await expect(
        cards.nth(index).getByText(area.description, { exact: true }),
      ).toBeVisible();
    }
    const history = lists.last().locator(':scope > li');
    await expect(history).toHaveCount(1);
    await expect(
      history.getByRole('heading', {
        name: required.history,
        level: 3,
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      history.getByText(required.historyDescription, { exact: true }),
    ).toBeVisible();
    const viewport = page.viewportSize()!;
    await assertIndexLayout(cards, history, viewport.width >= 1050);
    await page.setViewportSize({ width: 320, height: 800 });
    await assertIndexLayout(cards, history, false);
    await page.setViewportSize(viewport);

    const links = nav.getByRole('link');
    await expect(links).toHaveCount(4);
    expect(
      await links.evaluateAll((els) =>
        els.map((el) => el.getAttribute('href')),
      ),
    ).toEqual(required.links.map((link) => `#${link.anchor}`));
    await links.first().focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    for (const [index, link] of required.links.entries()) {
      const target = nav.getByRole('link', { name: link.label, exact: true });
      await expect(target).toBeFocused();
      await expect(target).toHaveCSS('outline-style', 'solid');
      await expect(target).not.toHaveCSS('outline-width', '0px');
      if (index < required.links.length - 1) await page.keyboard.press('Tab');
    }
    for (const link of required.links) {
      await nav.getByRole('link', { name: link.label, exact: true }).focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(required.path + '#' + link.anchor);
      await expect(page.locator(`[id="${link.anchor}"]`)).toHaveCount(1);
    }
  });
}
