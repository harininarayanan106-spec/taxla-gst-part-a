import { expect, test, type Page } from '@playwright/test';

// Application workspace: approve is for reviewers only (no 403 click-through) and Delete is available to
// users with applications.cancel, after the server's deletion check. API fully mocked, synthetic data.
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (claims: object) => `${b64({ alg: 'none' })}.${b64({ sub: '2', exp: 4102444800, ...claims })}.x`;
const ASSOCIATE = token({ role: 'associate', permissions: ['applications.read', 'applications.update', 'documents.read', 'requirements.edit'] });
const ADMIN = token({ role: 'admin' });

const APP = {
  id: 14, application_number: 'APP-2026-0014', customer_id: null, stage: 'awaiting_review', status: 'active',
  service_name: 'Udyam Registration', customer_name: 'Test Person', customer_business: 'EXAMPLE TRADERS LLP', priority: 'normal',
};

async function setup(page: Page, jwt: string, role: string, state: { deleted: number[]; approves: number; reasons?: string[]; retained?: boolean }) {
  await page.addInitScript(([t, r]) => {
    localStorage.setItem('taxla_auth_token', t);
    localStorage.setItem('taxla_user_session', JSON.stringify({ id: 2, email: 'user@example.test', fullName: 'Test User', role: r }));
  }, [jwt, role]);
  await page.route('**/api/v1/**', async route => {
    const path = new URL(route.request().url()).pathname.replace('/api/v1', '');
    const method = route.request().method();
    if (path === '/applications/14' && method === 'GET') return route.fulfill({ json: APP });
    if (path === '/applications/14/deletion-check') return route.fulfill({ json: { application_id: 14, can_delete: !state.reasons?.length, reasons: state.reasons ?? [], payment_status: state.retained ? 'paid' : 'pending', payments_retained: !!state.retained } });
    if (path === '/applications/14' && method === 'DELETE') {
      if (state.reasons?.length) return route.fulfill({ status: 409, json: { detail: { code: 'delete_blocked', message: 'blocked', reasons: state.reasons } } });
      state.deleted.push(14);
      return route.fulfill({ status: 204, body: '' });
    }
    if (path === '/applications/14/review/approve') { state.approves += 1; return route.fulfill({ status: 403, json: { detail: 'forbidden' } }); }
    if (path === '/applications/14/completeness') return route.fulfill({ json: { application_id: 14, total_mandatory: 1, completed_mandatory: 1, percentage: 100, is_complete: true, stage: 'awaiting_review' } });
    if (path === '/applications/14/missing-information') return route.fulfill({ json: { application_id: 14, missing_count: 0, missing_items: [] } });
    if (path === '/applications/14/validation') return route.fulfill({ json: { id: 1, application_id: 14, application_revision: 1, status: 'completed', is_passed: true, summary: {}, executed_at: '2026-12-06T10:00:00Z', issues: [] } });
    if (path === '/applications/14/review') return route.fulfill({ json: { application_id: 14, is_ready_for_approval: true, completeness_percentage: 100, validation_passed: true } });
    if (path === '/applications' || path === '/crm/customers' || path === '/crm/leads') return route.fulfill({ json: [] });
    if (path.startsWith('/employees')) return route.fulfill({ json: { items: [] } });
    if (path === '/documents') return route.fulfill({ json: [] });
    return route.fulfill({ json: {} });
  });
}

test('associate: approve explains who can approve, nothing is sent, no Delete button', async ({ page }) => {
  const state = { deleted: [] as number[], approves: 0 };
  await setup(page, ASSOCIATE, 'Associate', state);
  await page.goto('/applications/14?tab=approval');
  await expect(page.getByText(/Only a reviewer .* can approve/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Approve application|Approve again/ })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Delete', exact: true })).toHaveCount(0);
  expect(state.approves).toBe(0);
});

test('admin: Delete from the workspace confirms, deletes, shows a toast and returns to the list', async ({ page }) => {
  const state = { deleted: [] as number[], approves: 0 };
  await setup(page, ADMIN, 'Admin', state);
  await page.goto('/applications/14');
  await page.getByRole('button', { name: 'Delete', exact: true }).click();

  await expect(page.getByRole('heading', { name: 'Delete Application?' })).toBeVisible();
  await expect(page.getByText(/Are you sure you want to delete application APP-2026-0014 for .*This action cannot be undone\./)).toBeVisible();
  await page.getByRole('button', { name: 'Delete Application' }).click();

  await expect(page).toHaveURL(/\/applications$/);
  await expect(page.getByText('Application deleted successfully.')).toBeVisible();
  expect(state.deleted).toEqual([14]);
});

test('admin: Cancel closes the pop-up and deletes nothing', async ({ page }) => {
  const state = { deleted: [] as number[], approves: 0 };
  await setup(page, ADMIN, 'Admin', state);
  await page.goto('/applications/14');
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { name: 'Delete Application?' })).toHaveCount(0);
  await expect(page).toHaveURL(/\/applications\/14$/);
  expect(state.deleted).toEqual([]);
});

test('admin: a submitted / paid application shows why it cannot be deleted and offers no delete button', async ({ page }) => {
  const state = { deleted: [] as number[], approves: 0,
    reasons: ['A payment has been received for this application. Payment records must be kept.'] };
  await setup(page, ADMIN, 'Admin', state);
  await page.goto('/applications/14');
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByText('This application cannot be deleted.')).toBeVisible();
  await expect(page.getByText('A payment has been received for this application.', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Delete Application' })).toHaveCount(0);
  expect(state.deleted).toEqual([]);
});

test('admin: the Applications list has a Delete action that removes the row', async ({ page }) => {
  const state = { deleted: [] as number[], approves: 0 };
  await setup(page, ADMIN, 'Admin', state);
  let listed = true;
  await page.route('**/api/v1/applications', route =>
    route.request().method() === 'GET' ? route.fulfill({ json: listed ? [APP] : [] }) : route.fallback());
  page.on('request', r => { if (r.method() === 'DELETE') listed = false; });

  await page.goto('/applications');
  await expect(page.getByText('APP-2026-0014')).toBeVisible();
  const del = page.getByRole('button', { name: 'Delete Application APP-2026-0014' });
  await expect(del).toHaveAttribute('title', 'Delete Application');
  await del.click();
  await page.getByRole('button', { name: 'Delete Application', exact: true }).click();

  await expect(page.getByText('Application deleted successfully.')).toBeVisible();
  await expect(page.getByText('No applications found')).toBeVisible();
  await expect(page).toHaveURL(/\/applications$/);                       // did not open the workspace
  expect(state.deleted).toEqual([14]);
});

test('associate: the Applications list shows no Delete action', async ({ page }) => {
  const state = { deleted: [] as number[], approves: 0 };
  await setup(page, ASSOCIATE, 'Associate', state);
  await page.route('**/api/v1/applications', route =>
    route.request().method() === 'GET' ? route.fulfill({ json: [APP] }) : route.fallback());
  await page.goto('/applications');
  await expect(page.getByText('APP-2026-0014')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Delete Application/ })).toHaveCount(0);
});

test('admin: a paid application can be deleted - modal shows payment status and says the records are retained', async ({ page }) => {
  const state = { deleted: [] as number[], approves: 0, retained: true };
  await setup(page, ADMIN, 'Admin', state);
  await page.goto('/applications/14');
  await page.getByRole('button', { name: 'Delete', exact: true }).click();

  await expect(page.getByText('Payment: paid')).toBeVisible();
  await expect(page.getByText(/Its payment and financial records will be retained for audit purposes\./)).toBeVisible();
  await expect(page.getByText('This application cannot be deleted.')).toHaveCount(0);   // no restriction for the admin
  await page.getByRole('button', { name: 'Delete Application' }).click();
  await expect(page).toHaveURL(/\/applications$/);
  expect(state.deleted).toEqual([14]);
});
