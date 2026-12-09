import { expect, test, type Locator, type Page } from '@playwright/test';
import process from 'node:process';
import { globalHeader } from './requirements';

const articles = {
  pt: '/pt/noticias/c4ai-da-usp-debate-marco-regulatorio-da-inteligencia-artificial-no-brasil/',
  en: '/en/news/c4ai-seminar-perspectives-in-ai-dr-bouveyron-and-dr-villata-october-10th-2022-16h-17h30-brazil-time/',
} as const;

async function assertBelowHeader(target: Locator) {
  await expect
    .poll(() =>
      target.evaluate((el) => {
        const { top } = el.getBoundingClientRect();
        const bar = document.querySelector('header')!.getBoundingClientRect();
        return top >= bar.bottom - 1 && top < innerHeight;
      }),
    )
    .toBe(true);
}

async function checkScrollPositions(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const end = await page.evaluate(
    () => document.documentElement.scrollHeight - innerHeight,
  );
  expect(end).toBeGreaterThan(100);
  for (const y of [0, Math.floor(end / 2), end, Math.floor(end / 2)]) {
    await page.evaluate((position) => scrollTo(0, position), y);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(y, 0);
    expect((await page.locator('.site-header').boundingBox())!.y).toBe(0);
  }
}

// Com a configuração padrão do WebKit no macOS, Option+Tab inclui os links.
function tabToLink(browserName: string) {
  return browserName === 'webkit' && process.platform === 'darwin'
    ? 'Alt+Tab'
    : 'Tab';
}

async function checkSkipLink(page: Page, nextControl: string) {
  const skip = page.locator('.skip-link');
  await skip.focus();
  await skip.press('Enter');
  const main = page.getByRole('main');
  await expect(main).toBeFocused();
  await assertBelowHeader(main);
  await page.keyboard.press(nextControl);
  const focused = main.locator(':focus-visible');
  await expect(focused).toHaveCount(1);
  await assertBelowHeader(focused);
}

for (const locale of ['pt', 'en'] as const) {
  const header = globalHeader[locale];
  const about = header.menus[0];
  const [, outreach] = about.links[2];

  test(`cabeçalho persistente e destinos de seção em ${locale}`, async ({
    page,
    viewport,
    browserName,
  }) => {
    const nextControl = tabToLink(browserName);
    const mobile = viewport!.width < 1241;
    await page.setViewportSize({ width: mobile ? 1240 : 1241, height: 800 });
    for (const path of [articles[locale], about.firstHref]) {
      await page.goto(path);
      if (path === articles[locale]) await checkSkipLink(page, nextControl);
      await checkScrollPositions(page);
      const menuToggle = page.locator('.mobile-navigation > summary');
      if (mobile) await menuToggle.click();
      if (path === articles[locale]) {
        await expect(
          page.locator('.translation-missing:visible'),
        ).toBeInViewport();
      }
      const nav = page.getByRole('navigation', {
        name: mobile ? header.mobileMainName : header.mainName,
        exact: true,
      });
      await nav.locator('summary').first().press('Enter');
      await nav.locator(`a[href="${outreach}"]`).click();
      await expect(page).toHaveURL(outreach);
      await assertBelowHeader(page.locator('#about-outreach-title'));
    }

    await page.goto('about:blank');
    await page.goto(outreach);
    await assertBelowHeader(page.locator('#about-outreach-title'));
    await checkSkipLink(page, nextControl);
  });
}

test.describe('menu móvel em paisagem', () => {
  test.use({ hasTouch: true });

  test('alcança o último idioma e fecha o menu após rolar', async ({
    page,
    browserName,
  }) => {
    await page.setViewportSize({ width: 667, height: 320 });
    await page.goto('/pt/sobre/');
    await page.evaluate(() => scrollTo(0, 800));
    const toggle = page.locator('.mobile-navigation > summary');
    const panel = page.locator('.mobile-navigation-panel');
    await toggle.tap();
    await panel.locator('summary').last().press('Enter');
    const language = panel.getByRole('link', { name: 'English' });
    await panel.getByRole('link', { name: 'Português' }).focus();
    await page.keyboard.press(tabToLink(browserName));
    await expect(language).toBeFocused();
    await expect
      .poll(() => panel.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(0);
    await expect(language).toBeInViewport({ ratio: 1 });
    await expect(toggle).toBeInViewport({ ratio: 1 });
    await toggle.tap();
    await expect(panel).toBeHidden();
    expect((await page.locator('.site-header').boundingBox())!.y).toBe(0);
  });
});
