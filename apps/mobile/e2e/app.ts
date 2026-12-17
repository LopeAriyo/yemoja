import { expect, type Locator, type Page } from '@playwright/test';

/** Earlier screens stay mounted behind the current one, marked inert, so only what is on top counts. */
const isOnTop = (found: Locator) =>
  found.and(found.page().locator(':not([inert] *)')).filter({ visible: true }).last();

export const onTop = (page: Page) => ({
  button: (name: string | RegExp, exact = true) => isOnTop(page.getByRole('button', { name, exact })),
  radio: (name: string) => isOnTop(page.getByRole('radio', { name, exact: true })),
  checkbox: (name: string | RegExp) => isOnTop(page.getByRole('checkbox', { name, exact: true })),
  textbox: (name: string | RegExp) => isOnTop(page.getByRole('textbox', { name })),
  text: (text: string) => isOnTop(page.getByText(text)),
});

/** Waits for the swap to finish, as a button found on the screen that is leaving can never be tapped. */
export async function openTab(page: Page, name: string) {
  await page.getByRole('tab', { name }).click();
  const titles = page.getByRole('heading', { level: 1 }).and(page.locator(':not([inert] *)'));
  await expect(titles.filter({ visible: true })).toHaveText([name]);
}

export async function signInAs(page: Page, name: string) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.getByRole('button', { name: `Continue as ${name}` }).click();
  await page.getByRole('slider', { name: 'Cycle day' }).waitFor();
}

/** The app shows a change straight away, so leaving the page has to wait for the server. */
export async function saving(page: Page, act: () => Promise<void>) {
  const saved = page.waitForResponse((reply) => reply.request().method() === 'POST' && reply.ok());
  await act();
  await saved;
}
