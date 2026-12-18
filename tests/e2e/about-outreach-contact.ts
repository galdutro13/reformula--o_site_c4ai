import { expect, test, type Locator, type Page } from '@playwright/test';
import { aboutUpdate } from './requirements';

function headingStyle(heading: Locator) {
  return heading.evaluate((node) => {
    const style = getComputedStyle(node);
    return [
      style.fontFamily,
      style.fontWeight,
      style.fontSize,
      style.lineHeight,
      style.letterSpacing,
      style.color,
      style.marginBottom,
    ];
  });
}

async function assertColumns(
  first: Locator,
  second: Locator,
  stacked: boolean,
) {
  const a = (await first.boundingBox())!;
  const b = (await second.boundingBox())!;
  if (stacked) {
    expect(b.y).toBeGreaterThanOrEqual(a.y + a.height);
    expect(Math.abs(a.x - b.x)).toBeLessThan(1);
  } else {
    expect(b.x).toBeGreaterThan(a.x + a.width);
    expect(Math.abs(a.y - b.y)).toBeLessThan(1);
  }
}

export async function assertOutreachContact(page: Page, locale: 'pt' | 'en') {
  const required = aboutUpdate[locale];
  const stepName = `${locale}: difusão, contato e privacidade seguem a hierarquia e a composição responsiva`;
  await test.step(stepName, async () => {
    const sections = [
      required.outreach,
      required.contact,
      required.privacy,
    ].map((id) => page.locator(`section[id="${id}"]`));
    const [outreach, contact] = sections;
    const reference = await headingStyle(
      page.locator('#about-leadership-title'),
    );
    for (const [i, section] of sections.entries()) {
      const heading = section.getByRole('heading', {
        level: 2,
        name: required.sectionTitles[i],
        exact: true,
      });
      await expect(heading).toBeVisible();
      if (i < 2) {
        expect(await headingStyle(heading)).toEqual(reference);
        await expect(heading.locator('*')).toHaveCount(0);
        await expect(heading).toHaveCSS('content', 'none', { pseudo: 'after' });
        await expect(heading).toHaveCSS('content', 'none', {
          pseudo: 'before',
        });
      }
    }
    const bounds = await Promise.all(sections.map((s) => s.boundingBox()));
    expect(bounds[0]!.y + bounds[0]!.height).toBeLessThan(bounds[1]!.y);
    expect(bounds[1]!.y + bounds[1]!.height).toBeLessThan(bounds[2]!.y);
    const stacked = page.viewportSize()!.width <= 900;
    await assertColumns(
      outreach.locator('.outreach-copy'),
      outreach.getByRole('article'),
      stacked,
    );
    await assertColumns(
      contact.locator('.contact-details'),
      contact.getByRole('figure'),
      stacked,
    );
  });
}

for (const locale of ['pt', 'en'] as const) {
  const required = aboutUpdate[locale];
  test(`${locale}: ações de difusão e privacidade, telefone e perfil funcionam por links nativos`, async ({
    page,
  }) => {
    await page.goto(required.path);
    const outreach = page.locator(`#${required.outreach}`);
    const contact = page.locator(`#${required.contact}`);
    const privacy = page.locator(`#${required.privacy}`);
    const coordinator = outreach.getByRole('article');
    await expect(coordinator.locator('img.leadership-photo')).toHaveAttribute(
      'src',
      '/media/f907124dd99d.jpg',
    );
    await expect(
      outreach.getByRole('link', { name: required.teamAction }),
    ).toHaveAttribute('href', 'mailto:c4ai@usp.br');
    await expect(
      privacy.getByRole('link', { name: required.privacyAction }),
    ).toHaveAttribute('href', 'mailto:c4ai@usp.br');
    await expect(
      contact.getByRole('link', { name: '+55 11 2648-1695' }),
    ).toHaveAttribute('href', 'tel:+551126481695');
    await expect(
      contact.getByRole('link', { name: 'c4ai@usp.br' }),
    ).toHaveAttribute('href', 'mailto:c4ai@usp.br');
    for (const section of [outreach, contact, privacy]) {
      for (const link of await section.getByRole('link').all()) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    }
    const profile = coordinator.getByRole('link', {
      name: required.profileAction,
    });
    await profile.focus();
    await profile.press('Enter');
    await expect(page).toHaveURL(required.path + '#leadership-fernando-osorio');
    await expect(page.locator('#leadership-fernando-osorio')).toBeInViewport();
  });
}
