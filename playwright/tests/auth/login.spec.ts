import { expect, test } from '@playwright/test';

test('login route displays the TAXLA sign-in form', async ({ page }) => {
  await page.goto('/login');

  await expect(page.getByRole('heading', { name: 'Sign in to TAXLA' })).toBeVisible();
  await expect(page.getByPlaceholder('you@company.in')).toBeVisible();
  await expect(page.getByPlaceholder('Enter your password')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
});

test('invalid sign-in displays an error without leaving the login route', async ({ page }) => {
  await page.goto('/login');
  await page.getByPlaceholder('Enter your password').fill('bad');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByText('Invalid email or password. Please try again.')).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});
