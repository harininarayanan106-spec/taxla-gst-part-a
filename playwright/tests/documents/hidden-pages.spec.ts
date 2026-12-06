import { expect, test } from '@playwright/test';

// Five pages are temporarily hidden by flags in src/config/features.ts (ENABLE_LEADS, ENABLE_FOLLOW_UPS,
// ENABLE_DOCUMENT_LIBRARY, ENABLE_CHECKPOINT_INBOX, ENABLE_INTEGRATIONS). Admin session, API mocked.
// When a flag is set back to true, update this spec.
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
const ADMIN = `${b64({ alg: 'none' })}.${b64({ sub: '1', role: 'admin', exp: 4102444800 })}.x`;

const HIDDEN = ['Leads', 'Follow-ups', 'Document Library', 'Checkpoint Inbox', 'Integrations'];
const STILL_THERE = [
  'Dashboard', 'Customers', 'All Applications', 'Review Queue', 'Workflow Monitor', 'Automation Queue', 'Run History',
  'Outcome Reconciliation', 'Recovery Panel', 'Workers & Portals', 'Payments', 'Quotes & Invoices', 'Groups', 'Tasks',
  'Users & Roles', 'Employee Management', 'User Requests', 'Settings', 'Security & Retention', 'Audit Logs',
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(t => {
    localStorage.setItem('taxla_auth_token', t);
    localStorage.setItem('taxla_user_session', JSON.stringify({ id: 1, email: 'admin@example.test', fullName: 'Test Admin', role: 'Admin' }));
  }, ADMIN);
  await page.route('**/api/v1/**', route => route.fulfill({ json: [] }));
});

test('sidebar hides exactly the five pages and keeps every other item', async ({ page }) => {
  await page.goto('/dashboard');
  const nav = page.locator('aside.sidebar');
  for (const name of STILL_THERE) await expect(nav.getByText(name, { exact: true }).first()).toBeVisible();
  for (const name of HIDDEN) await expect(nav.getByText(name, { exact: true })).toHaveCount(0);
});

test('opening a hidden page by URL goes to the dashboard; other workflow pages still open', async ({ page }) => {
  for (const path of ['/leads', '/follow-ups', '/documents', '/workflows/checkpoints', '/admin/integrations']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/dashboard$/);
  }
  await page.goto('/workflows/queue');
  await expect(page).toHaveURL(/\/workflows\/queue$/);
});
