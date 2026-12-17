import { expect, test } from '@playwright/test';

import { onTop, openTab, saving, signInAs } from './app';

test('CAL-2: logging a period today moves the prediction', async ({ page }) => {
  const { button, radio } = onTop(page);
  await signInAs(page, 'Amara');
  await openTab(page, 'Calendar');
  const due = page.getByText(/^Next period due/);
  const before = await due.textContent();

  await openTab(page, 'Home');
  await button('Enter today’s data').click();
  await saving(page, () => radio('Heavy').click());
  await expect(radio('Heavy')).toBeChecked();
  await page.goto('/calendar');
  await expect(due).toBeVisible();
  await expect(due).not.toHaveText(before!);
});

test('JNL-2: saves a morning check-in, and shows it as logged', async ({ page }) => {
  const { button, checkbox } = onTop(page);
  await signInAs(page, 'Priya');
  await openTab(page, 'Journal');
  await button(/this morning\? Type it/).click();
  await button('More, How long did you sleep?').click();
  await checkbox('Vivid dreams').click();
  await saving(page, () => button('Save').click());
  await page.goto('/journal');
  await expect(button(/this morning\? Logged/)).toBeVisible();
});

test('JNL-3: turns words into symptoms, and saves only after a check', async ({ page }) => {
  const { button, checkbox } = onTop(page);
  await signInAs(page, 'Amara');
  await openTab(page, 'Journal');
  await button(/your day\? Say it/).click();
  await page
    .getByRole('textbox')
    .filter({ visible: true })
    .first()
    .fill('I had a migraine and I craved chocolate.');
  await button('Check what I heard').click();
  await expect(button('Save entry')).toBeVisible();
  await expect(checkbox('Migraine')).toBeChecked();
});
