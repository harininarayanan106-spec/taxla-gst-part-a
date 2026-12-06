import { expect, test, type Page } from '@playwright/test';

// Requirement form save: sends only real changes + the revisions it loaded, and a stale save
// (field changed elsewhere, e.g. filled from documents) reloads instead of overwriting. Synthetic data.
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'none' })}.${b64({
  sub: '2', role: 'associate', exp: 4102444800,
  permissions: ['applications.read', 'applications.update', 'documents.read', 'requirements.edit'],
})}.x`;

const STORED = { business_name: 'EXAMPLE TRADERS LLP', organization_type: 'Limited Liability Partnership (LLP)', pan: 'AAAFE1234K' };
const REVS = { business_name: 3, organization_type: 2, pan: 3 };

async function setup(page: Page, onPut: (body: any) => { status: number; json: any }, afterStale?: Record<string, any>) {
  await page.addInitScript(token => {
    localStorage.setItem('taxla_auth_token', token);
    localStorage.setItem('taxla_user_session', JSON.stringify({ id: 2, email: 'assoc@example.test', fullName: 'Test Associate', role: 'Associate' }));
  }, TOKEN);
  let gets = 0;
  await page.route('**/api/v1/**', async route => {
    const path = new URL(route.request().url()).pathname.replace('/api/v1', '');
    const method = route.request().method();
    if (path === '/applications/14' && method === 'GET') {
      return route.fulfill({ json: { id: 14, customer_id: null, stage: 'draft', status: 'draft', service_name: 'Udyam' } });
    }
    if (path === '/applications/14/requirements' && method === 'GET') {
      gets += 1;
      const values = gets > 1 && afterStale ? afterStale : STORED;
      return route.fulfill({ json: { application_id: 14, definitions: [], values, revisions: gets > 1 ? { ...REVS, pan: 4 } : REVS,
        completeness: { application_id: 14, total_mandatory: 0, completed_mandatory: 0, percentage: 0, is_complete: false, stage: 'draft' } } });
    }
    if (path === '/applications/14/requirements' && method === 'PUT') {
      const r = onPut(route.request().postDataJSON());
      return route.fulfill({ status: r.status, json: r.json });
    }
    if (path.startsWith('/crm/customers')) return route.fulfill({ json: [] });
    return route.fulfill({ json: {} });
  });
}

test('save sends only the changed field and the loaded revisions', async ({ page }) => {
  const bodies: any[] = [];
  await setup(page, body => {
    bodies.push(body);
    return { status: 200, json: { application_id: 14, definitions: [], values: { ...STORED, ...body.values },
      revisions: { ...REVS, business_name: 4 }, completeness: { application_id: 14, total_mandatory: 0, completed_mandatory: 0, percentage: 0, is_complete: false, stage: 'draft' } } };
  });
  await page.goto('/applications/14/requirements?step=0');
  const name = page.getByPlaceholder('e.g. Acme Industries Private Limited');
  await expect(name).toHaveValue('EXAMPLE TRADERS LLP');
  await name.fill('EXAMPLE TRADERS LLP NEW');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect.poll(() => bodies.length).toBe(1);
  const sent = bodies[0];
  expect(sent.values.business_name).toBe('EXAMPLE TRADERS LLP NEW');
  expect(sent.values).not.toHaveProperty('pan');               // untouched stored fields are never re-sent
  expect(sent.values).not.toHaveProperty('organization_type');
  expect(sent.base_revisions).toEqual(REVS);
});

test('stale save reloads the latest values, keeps my other edits and explains', async ({ page }) => {
  await setup(page, () => ({ status: 409, json: { detail: { code: 'stale', fields: ['pan'], message: 'changed elsewhere' } } }),
    { ...STORED, pan: 'AAAFE9999K' });
  await page.goto('/applications/14/requirements?step=0');
  await page.getByPlaceholder('e.g. Acme Industries Private Limited').fill('MY EDITED NAME');
  await page.getByPlaceholder('e.g. ABCDE1234F').fill('');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('changed elsewhere since you opened this form');
  await expect(page.getByPlaceholder('e.g. ABCDE1234F')).toHaveValue('AAAFE9999K');                 // newer value kept
  await expect(page.getByPlaceholder('e.g. Acme Industries Private Limited')).toHaveValue('MY EDITED NAME'); // my edit kept
});
