import { expect, test, type Page } from '@playwright/test';

// "Apply in requirement form" on the auto-fill review page. Associate session (no intelligence.review)
// is faked in localStorage; API fully mocked. Synthetic data only.
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'none' })}.${b64({
  sub: '2', role: 'associate', exp: 4102444800,
  permissions: ['applications.read', 'documents.read', 'requirements.edit', 'intelligence.extract'],
})}.x`;

async function login(page: Page) {
  await page.addInitScript(token => {
    localStorage.setItem('taxla_auth_token', token);
    localStorage.setItem('taxla_user_session', JSON.stringify({ id: 2, email: 'assoc@example.test', fullName: 'Test Associate', role: 'Associate' }));
  }, TOKEN);
}

const cand = (id: number, key: string, value: string, confidence: number, band: string) => ({
  id, document_id: 1, document_name: 'pan.png', doc_type: 'pan_card', field_key: key, value, confidence, band,
  page: 1, bbox: null, issue: null, warning: null, status: 'candidate', client_upload: false,
});
const field = (key: string, c: ReturnType<typeof cand>) => ({
  field_key: key, state: 'new', conflict: false, best: c, candidates: [c],
  current: { value: null, has_value: false, human_entered: false, verification_state: null, source_document_id: null },
});

async function mockApi(page: Page, applied: string[], calls: { body: any }[]) {
  await page.route('**/api/v1/**', async route => {
    const path = new URL(route.request().url()).pathname.replace('/api/v1', '');
    if (path === '/applications/14/autofill') {
      return route.fulfill({ json: {
        application_id: 14, threshold: 0.9, processing: false, warnings: [],
        documents: [{ id: 1, name: 'pan.png', doc_type: 'pan_card', status: 'extracted', client_upload: false }],
        fields: [
          field('pan', cand(1, 'pan', 'ABCDE1234F', 0.97, 'high')),
          field('pan_name', cand(2, 'pan_name', 'TEST PERSON', 0.85, 'medium')),
          field('dob', cand(3, 'dob', '2000-01-01', 0.4, 'low')),
        ],
      } });
    }
    if (path === '/applications/14/autofill/apply-to-form') {
      calls.push({ body: route.request().postDataJSON() });
      return route.fulfill({ json: { applied, skipped: [{ field_key: 'dob', reason: 'confidence too low' }] } });
    }
    return route.fulfill({ json: {} });
  });
}

test('associate fills the requirement form from documents and lands on it', async ({ page }) => {
  await login(page);
  const calls: { body: any }[] = [];
  await mockApi(page, ['pan', 'pan_name'], calls);
  await page.goto('/applications/14/auto-fill-review');

  // high + medium are counted, low is not; review-only button is hidden for an associate
  const btn = page.getByRole('button', { name: 'Apply in requirement form (2)' });
  await expect(btn).toBeVisible();
  await expect(page.getByRole('button', { name: /Accept all high/ })).toHaveCount(0);

  await btn.click();
  await expect(page).toHaveURL(/\/applications\/14\/requirements$/);
  expect(calls).toEqual([{ body: { include_medium: true } }]);
});

test('nothing could be filled: stays on the page and explains why', async ({ page }) => {
  await login(page);
  const calls: { body: any }[] = [];
  await mockApi(page, [], calls);
  await page.goto('/applications/14/auto-fill-review');
  await page.getByRole('button', { name: /Apply in requirement form/ }).click();
  await expect(page.getByText('No empty field could be filled')).toBeVisible();
  await expect(page.getByText(/confidence too low/)).toBeVisible();
  await expect(page).toHaveURL(/auto-fill-review$/);
});
