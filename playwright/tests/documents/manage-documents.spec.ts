import { expect, test, type Page } from '@playwright/test';

// Documents tab: edit (name / type), replace the file, delete. API fully mocked, synthetic data only.
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (claims: object) => `${b64({ alg: 'none' })}.${b64({ sub: '2', exp: 4102444800, ...claims })}.x`;
const ASSOCIATE = token({ role: 'associate', permissions: ['applications.read', 'documents.read', 'documents.upload'] });
const OPS_LEAD = token({ role: 'ops_lead', permissions: ['applications.read', 'documents.read', 'documents.upload', 'documents.delete'] });

const APP = {
  id: 14, application_number: 'APP-2026-0014', customer_id: null, stage: 'collecting_documents', status: 'active',
  service_name: 'Udyam Registration', customer_name: 'Test Person', customer_business: 'EXAMPLE TRADERS LLP', priority: 'normal',
};

interface Seen { patch: any[]; replaced: number[]; deleted: number[]; deleteParams?: string[] }

async function setup(page: Page, jwt: string, seen: Seen, failDelete = false) {
  await page.addInitScript(t => {
    localStorage.setItem('taxla_auth_token', t);
    localStorage.setItem('taxla_user_session', JSON.stringify({ id: 2, email: 'user@example.test', fullName: 'Test User', role: 'Associate' }));
  }, jwt);
  let docs = [
    { id: 7, original_filename: 'scan1.png', status: 'extracted', classification: 'pan_card', mime_type: 'image/png', created_at: '2026-12-06T10:00:00Z' },
    { id: 8, original_filename: 'bank.pdf', status: 'extracted', classification: 'bank_proof', mime_type: 'application/pdf', created_at: '2026-12-06T10:00:00Z' },
    { id: 9, original_filename: 'aadhaar.jpg', status: 'processing', classification: null as string | null, mime_type: 'image/jpeg', created_at: '2026-12-06T10:00:00Z' },
  ];
  await page.route('**/api/v1/**', async route => {
    const req = route.request();
    const path = new URL(req.url()).pathname.replace('/api/v1', '');
    const method = req.method();
    if (path === '/applications/14' && method === 'GET') return route.fulfill({ json: APP });
    if (path === '/documents' && method === 'GET') return route.fulfill({ json: docs });
    if (path === '/documents/7' && method === 'PATCH') {
      const body = req.postDataJSON();
      seen.patch.push(body);
      docs = docs.map(d => (d.id === 7 ? { ...d, ...body } : d));
      return route.fulfill({ json: docs[0] });
    }
    if (path === '/documents/7/replace' && method === 'POST') { seen.replaced.push(7); return route.fulfill({ json: docs[0] }); }
    if (path === '/documents/7' && method === 'DELETE') {
      if (failDelete) return route.fulfill({ status: 409, json: { detail: 'Portal filing is running for this application. Stop the filing first, then change documents.' } });
      seen.deleted.push(7);
      (seen.deleteParams ??= []).push(new URL(req.url()).search);
      docs = docs.filter(d => d.id !== 7);
      return route.fulfill({ json: { deleted_document_id: 7, application_id: 14, unverified_fields: ['pan'] } });
    }
    if (path === '/applications/14/autofill') return route.fulfill({ json: { application_id: 14, threshold: 0.9, processing: false, warnings: [], documents: [], fields: [] } });
    if (path === '/applications/14/completeness') return route.fulfill({ json: { application_id: 14, total_mandatory: 1, completed_mandatory: 0, percentage: 0, is_complete: false, stage: 'collecting_documents' } });
    if (path === '/applications/14/missing-information') return route.fulfill({ json: { application_id: 14, missing_count: 0, missing_items: [] } });
    if (path === '/applications/14/validation') return route.fulfill({ json: { id: 1, application_id: 14, application_revision: 1, status: 'completed', is_passed: true, summary: {}, executed_at: '2026-12-06T10:00:00Z', issues: [] } });
    if (path === '/applications/14/review') return route.fulfill({ json: { application_id: 14, is_ready_for_approval: false, completeness_percentage: 0, validation_passed: false } });
    if (path === '/applications' || path === '/crm/customers' || path === '/crm/leads') return route.fulfill({ json: [] });
    if (path.startsWith('/employees')) return route.fulfill({ json: { items: [] } });
    return route.fulfill({ json: {} });
  });
}

test('associate can edit and replace but has no Delete', async ({ page }) => {
  const seen: Seen = { patch: [], replaced: [], deleted: [] };
  await setup(page, ASSOCIATE, seen);
  await page.goto('/applications/14?tab=documents');
  await expect(page.getByRole('button', { name: 'Edit document 7' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Delete document 7' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Edit document 7' }).click();
  const save = page.getByRole('button', { name: 'Save', exact: true });
  await expect(save).toBeDisabled();                                    // nothing changed yet
  await page.getByLabel('File name').fill('pan-front.png');
  await page.getByLabel('Document type').selectOption('aadhaar_card');
  await save.click();
  await expect(page.getByText('Saved. Reading the document again as the new type…')).toBeVisible();
  expect(seen.patch).toEqual([{ original_filename: 'pan-front.png', classification: 'aadhaar_card' }]);

  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Replace file of document 7' }).click();
  await (await chooser).setFiles({ name: 'new.png', mimeType: 'image/png', buffer: Buffer.from('x') });
  await expect(page.getByText('File replaced. Reading the new file now…')).toBeVisible();
  expect(seen.replaced).toEqual([7]);
});

test('ops lead deletes a document after confirming', async ({ page }) => {
  const seen: Seen = { patch: [], replaced: [], deleted: [] };
  await setup(page, OPS_LEAD, seen);
  await page.goto('/applications/14?tab=documents');
  await page.getByRole('button', { name: 'Delete document 7' }).click();
  await expect(page.getByRole('heading', { name: 'Delete Document?' })).toBeVisible();
  await expect(page.getByText(/Are you sure you want to delete scan1\.png from this application\? This action cannot be undone\./)).toBeVisible();
  await expect(page.getByText(/APP-2026-0014/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Delete Document', exact: true }).click();

  await expect(page.getByText('Document deleted successfully.')).toBeVisible();
  await expect(page.getByText(/now marked as not verified/)).toBeVisible();          // filled fields flagged
  await expect(page.getByRole('button', { name: 'Delete document 7' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Delete document 8' })).toBeVisible();   // others unchanged
  await expect(page.getByRole('button', { name: 'Delete document 9' })).toBeVisible();
  expect(seen.deleted).toEqual([7]);
  expect(seen.deleteParams).toEqual(['?application_id=14']);
});

test('cancel keeps the document; a document being read cannot be deleted', async ({ page }) => {
  const seen: Seen = { patch: [], replaced: [], deleted: [] };
  await setup(page, OPS_LEAD, seen);
  await page.goto('/applications/14?tab=documents');
  await expect(page.getByRole('button', { name: 'Delete document 9' })).toBeDisabled();       // processing
  await page.getByRole('button', { name: 'Delete document 7' }).click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { name: 'Delete Document?' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Delete document 7' })).toBeVisible();
  expect(seen.deleted).toEqual([]);
});

test('delete refused by the server shows the reason and keeps the document', async ({ page }) => {
  const seen: Seen = { patch: [], replaced: [], deleted: [] };
  await setup(page, OPS_LEAD, seen, true);
  await page.goto('/applications/14?tab=documents');
  await page.getByRole('button', { name: 'Delete document 7' }).click();
  await page.getByRole('button', { name: 'Delete Document', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Portal filing is running');
  await expect(page.getByRole('button', { name: 'Delete document 7' })).toBeVisible();
  expect(seen.deleted).toEqual([]);
});
