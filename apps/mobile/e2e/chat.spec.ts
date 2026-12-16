import { expect, test } from '@playwright/test';

import { onTop, signInAs } from './app';

test('HOM-5 and CHT-2: a smear test goes from Home, through Chat, to the calendar', async ({ page }) => {
  const { button, textbox } = onTop(page);
  await signInAs(page, 'Hannah');
  await button('Sort it with me').click();
  await button('This is my first').click();
  await button('Any weekday').click();
  await expect(page.getByText('Check before I save')).toBeVisible();
  await textbox('Name').fill('Smear test at 9am');
  const when = await button(/^When\?, /, false).getAttribute('aria-label');
  const day = when!.match(/\d+ \w+$/)![0];
  await button('Add to my calendar').click();
  await expect(page.getByText('Check before I save')).toBeHidden();

  await page.goto('/calendar');
  await button(new RegExp(`${day}.*Health task`), false).click();
  await expect(page.getByText('Smear test at 9am').first()).toBeVisible();
});

test('CHT-4: answers someone who is struggling with a person to call', async ({ page }) => {
  const { button, textbox } = onTop(page);
  await signInAs(page, 'Sade');
  await page.getByRole('tab', { name: 'Chat' }).click();
  await textbox(/message/i).fill('I feel hopeless');
  await button('Send').click();
  await expect(page.getByText(/Samaritans free on 116 123/)).toBeVisible();
});
