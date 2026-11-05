import { expect, test } from '@playwright/test';

test('feature routes show their expected page landmarks', async ({ page }) => {
  const routes = [
    { path: '/leads', text: 'Manage enquiry pipeline and lead qualification.' },
    { path: '/customers', text: 'Central directory of all customer records.' },
    { path: '/follow-ups', text: 'Prioritised queue of pending follow-up actions.' },
    { path: '/applications', text: 'Manage statutory service filings' },
    { path: '/documents', text: 'Documents' },
    { path: '/review', text: 'Applications awaiting employee review' },
    { path: '/services', text: 'Configure and manage statutory services' },
    { path: '/payments', text: 'Payments' },
    { path: '/team/employees', text: 'Employees' },
  ];

  for (const { path, text } of routes) {
    await page.goto(path);
    await expect(page.getByText(text, { exact: false }).first(), `${path} should render its page content`).toBeVisible();
  }
});
