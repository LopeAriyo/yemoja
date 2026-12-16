import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { openTab, signInAs } from './app';

const TABS = ['Home', 'Calendar', 'Journal', 'Insights', 'Chat'];

async function findProblems(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    // The large "y." on Welcome is decoration, and the name is written under it.
    .exclude('[aria-hidden="true"]')
    .analyze();
  return violations.map(({ id, nodes }) => `${id} on ${nodes[0]?.html}`);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    test('ALL-6: the ways in pass an accessibility scan', async ({ page }) => {
      // A scan reads every element on the page.
      test.slow();
      for (const path of ['/', '/sign-in', '/sign-up', '/nowhere']) {
        await page.goto(path);
        await page.getByRole('button').first().waitFor();
        expect(await findProblems(page), path).toEqual([]);
      }
    });

    test('ALL-6: every tab passes an accessibility scan', async ({ page }) => {
      // A scan reads every element on the page.
      test.slow();
      await signInAs(page, 'Tolani');
      for (const tab of TABS) {
        await openTab(page, tab);
        await expect(page.getByRole('progressbar').filter({ visible: true })).toHaveCount(0);
        expect(await findProblems(page), tab).toEqual([]);
      }
    });
  });
}
