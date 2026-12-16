import { expect, test } from '@playwright/test';

import { onTop, openTab, signInAs } from './app';

test('steps through the cycle graph, and hides a line', async ({ page }) => {
  const { button, checkbox } = onTop(page);
  await signInAs(page, 'Hannah');
  await openTab(page, 'Insights');
  const graph = page.getByRole('slider', { name: 'Day of your cycle' });
  const day = Number(await graph.getAttribute('aria-valuenow'));
  await graph.press('ArrowLeft');
  await expect(graph).toHaveAttribute('aria-valuenow', String(day - 1));

  await page.getByRole('button', { name: 'Earlier' }).first().click();
  await expect(page.getByText('Last cycle', { exact: true })).toBeVisible();
  await checkbox('LH').click();
  await expect(checkbox('LH')).not.toBeChecked();
  await expect(button('Earlier')).toBeVisible();
});

test('INS-5: downloads a report for a doctor', async ({ page }) => {
  await signInAs(page, 'Priya');
  await openTab(page, 'Insights');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download a report for the last 3 months' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
});
