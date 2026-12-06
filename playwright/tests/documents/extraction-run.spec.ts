import { expect, test, type Page } from '@playwright/test';

// "Start document AI extraction" run page. Staff session is faked in localStorage, API fully mocked.
// Synthetic data only.
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'none' })}.${b64({ sub: '1', role: 'admin', exp: 4102444800 })}.x`;

async function login(page: Page) {
  await page.addInitScript(token => {
    localStorage.setItem('taxla_auth_token', token);
    localStorage.setItem('taxla_user_session', JSON.stringify({ id: 1, email: 'staff@example.test', fullName: 'Test Staff', role: 'Admin' }));
  }, TOKEN);
}

test('runs extraction on every document, then fills the form', async ({ page }) => {
  await login(page);
  const runs: Record<number, number> = { 11: 1, 12: 5 };
  const extracted: number[] = [];
  let acceptHigh = 0;

  await page.route('**/api/v1/**', async route => {
    const url = new URL(route.request().url());
    const path = url.pathname.replace('/api/v1', '');
    const method = route.request().method();
    if (path === '/documents' && method === 'GET') {
      return route.fulfill({ json: [
        { id: 11, original_filename: 'pan.png', status: 'uploaded', mime_type: 'image/png' },
        { id: 12, original_filename: 'cheque.png', status: 'uploaded', mime_type: 'image/png' },
      ] });
    }
    const ex = path.match(/^\/documents\/(\d+)\/extract$/);
    if (ex && method === 'POST') {
      const id = Number(ex[1]);
      extracted.push(id);
      runs[id] += 1;
      return route.fulfill({ json: { queued: true, document_id: id } });
    }
    const st = path.match(/^\/documents\/(\d+)\/extraction$/);
    if (st) {
      const id = Number(st[1]);
      const isPan = id === 11;
      return route.fulfill({ json: {
        document_id: id, status: 'extracted', doc_type: isPan ? 'pan_card' : 'bank_proof', type_confidence: 0.97,
        run: { id: runs[id], status: 'completed', provider: 'docextract', ocr_engine: 'paddleocr', error: null,
          pages: 1, warnings: [], timings_ms: {}, completed_at: null },
        candidates: [{ id: id * 10, status: 'candidate' }, { id: id * 10 + 1, status: 'info' }],
      } });
    }
    if (path === '/applications/13/autofill/apply-to-form') {
      acceptHigh += 1;
      return route.fulfill({ json: { applied: ['pan', 'ifsc'], skipped: [] } });
    }
    if (path === '/applications/13/autofill') {
      return route.fulfill({ json: { application_id: 13, threshold: 0.9, documents: [], warnings: [], processing: false,
        fields: [{ field_key: 'bank_account', state: 'new', conflict: false, best: {}, candidates: [], current: {} }] } });
    }
    return route.fulfill({ json: {} });
  });

  await page.goto('/applications/13/document-extraction');
  await page.getByRole('button', { name: 'Start extraction' }).click();

  await expect(page.getByText('Extraction finished')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('Filled 2 fields in the application form.')).toBeVisible();
  await expect(page.getByText('Data found')).toHaveCount(2);
  await expect(page.getByText(/1 value needs a quick look/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Review values \(1\)/ })).toBeVisible();
  expect(extracted.sort()).toEqual([11, 12]);
  expect(acceptHigh).toBe(1);
});

test('no documents: clear message, nothing filled', async ({ page }) => {
  await login(page);
  let acceptHigh = 0;
  await page.route('**/api/v1/**', async route => {
    const path = new URL(route.request().url()).pathname.replace('/api/v1', '');
    if (path.endsWith('/apply-to-form')) acceptHigh += 1;
    return route.fulfill({ json: path === '/documents' ? [] : {} });
  });
  await page.goto('/applications/13/document-extraction');
  await page.getByRole('button', { name: 'Start extraction' }).click();
  await expect(page.getByRole('alert')).toContainText('no documents yet');
  expect(acceptHigh).toBe(0);
});
