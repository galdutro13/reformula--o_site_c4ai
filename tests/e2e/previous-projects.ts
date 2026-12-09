import { expect, test } from '@playwright/test';
import { assertGridColumns } from './editorial-update';
import { previousProjects } from './requirements';

for (const locale of ['pt', 'en'] as const) {
  test(`${locale}: grade responsiva dos projetos anteriores separa a descrição da liderança`, async ({
    page,
  }) => {
    await page.goto(locale === 'pt' ? '/pt/pesquisas/' : '/en/research/');
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const cards = page.locator('#previous-research').getByRole('article');
    const availableWidth = await page
      .locator('.source-content')
      .evaluate((el) => el.clientWidth);
    await expect(cards.getByRole('heading', { level: 3 })).toHaveText(
      previousProjects.map((p) => p.acronym),
    );
    const columns = page.viewportSize()!.width > 700 ? 2 : 1;
    await assertGridColumns(cards, columns);
    if (columns === 2) {
      const edges = await cards.evaluateAll((els) =>
        els.map((el) => [
          el.getBoundingClientRect().bottom,
          ...['dl', 'dt', 'dd'].map(
            (tag) => el.querySelector(tag)!.getBoundingClientRect().top,
          ),
        ]),
      );
      expect(edges[0]).toEqual(edges[1]);
      expect(edges[2]).toEqual(edges[3]);
    }
    const expectedWidth =
      columns === 2 ? (availableWidth - 32) / 2 : availableWidth;
    const firstCard = (await cards.first().boundingBox())!;
    for (const [index, project] of previousProjects.entries()) {
      const card = cards.nth(index);
      const [title, names] = project[locale];
      await expect(card.locator('header p')).toHaveText(title);
      await expect(card.locator('dt')).toHaveText(
        locale === 'pt' ? 'Liderança' : 'Leadership',
      );
      await expect(card.locator('dd')).toHaveText(names);
      await expect(card.locator('dl')).toHaveCSS('border-top-style', 'solid');
      await expect(card.locator('dl')).toHaveCSS('border-top-width', '1px');
      const metrics = await card.evaluate((el) => {
        const box = (selector: string) =>
          el.querySelector(selector)!.getBoundingClientRect();
        const bounds = el.getBoundingClientRect();
        const description = box(':scope > p');
        const divider = box('dl');
        const label = box('dt');
        const names = box('dd');
        return {
          left: bounds.left,
          width: bounds.width,
          indent: description.left - bounds.left,
          beforeDivider: divider.top - description.bottom,
          afterDivider: label.top - divider.top - 1,
          labelGap: names.top - label.bottom,
          aligned: description.left === label.left && label.left === names.left,
          overflow: el.scrollWidth - el.clientWidth,
        };
      });
      expect(metrics.width).toBeCloseTo(expectedWidth, 1);
      expect(metrics.left).toBeCloseTo(
        firstCard.x + (index % columns) * (expectedWidth + 32),
        1,
      );
      expect(metrics).toMatchObject({
        indent: 25,
        beforeDivider: 16,
        afterDivider: 16,
        labelGap: 4,
        aligned: true,
        overflow: 0,
      });
    }
  });
}
