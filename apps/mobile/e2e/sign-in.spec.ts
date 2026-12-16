import { expect, test } from '@playwright/test';

import { onTop, openTab, signInAs } from './app';

test('signs up, reads the notice, explores, and signs back in', async ({ page }) => {
  const { button, checkbox, radio } = onTop(page);
  await page.goto('/');
  await button('Sign Up').click();
  await page.getByLabel('Your name').fill('Ada');
  await button('Next').click();
  await radio('They move around').click();
  await radio('Heavy').click();
  await button('Next').click();
  await checkbox('Feeling sad').click();
  await button('Create account').click();
  await expect(page.getByText('This is a demo', { exact: true })).toBeVisible();
  await button('I understand').click();

  await expect(page.getByText('Ada')).toBeVisible();
  await openTab(page, 'Journal');
  await expect(page.getByText('What would you like to keep track of?')).toBeVisible();
  await openTab(page, 'Insights');
  await expect(page.getByText('Feeling sad before your period')).toBeVisible();

  await button('Account').click();
  await button('Sign Out').click();
  await button('Sign In').click();
  await expect(page.getByText('Your accounts')).toBeVisible();
  await page.getByRole('button', { name: /^Continue as Ada/ }).click();
  await expect(page.getByRole('slider', { name: 'Cycle day' })).toBeVisible();
});

test('HOM-1: all nine people get the same Home', async ({ page }) => {
  const people = ['Amara', 'Priya', 'Tolani', 'Hannah', 'Maya', 'Chloe', 'Sade', 'Joanne', 'Imani'];
  const { button } = onTop(page);
  for (const name of people) {
    await signInAs(page, name);
    await expect(page.getByText(name)).toBeVisible();
    await expect(button('Enter today’s data')).toBeVisible();
    await expect(page.getByText('How are you feeling today?')).toBeVisible();
    await button('Account').click();
    await button('Sign Out').click();
  }
});
