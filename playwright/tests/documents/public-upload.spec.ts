import { expect, test } from '@playwright/test';

// Public client document upload (link token, no login). API is mocked; synthetic data only.
const API = '**/api/v1/public/requirements/*/documents';
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4d60000000049454e44ae426082', 'hex');

test('client uploads a document and sees it listed without any extracted values', async ({ page }) => {
  const docs: { id: number; filename: string; size: number; document_type: string | null; status: string; uploaded_at: string }[] = [];
  let posts = 0;
  await page.route(API, async route => {
    if (route.request().method() === 'POST') {
      posts += 1;
      const doc = { id: 100 + posts, filename: 'pan.png', size: PNG.length, document_type: 'PAN card', status: 'Received - being reviewed', uploaded_at: new Date().toISOString() };
      docs.push(doc);
      return route.fulfill({ status: 201, json: { documents: [doc], errors: [] } });
    }
    return route.fulfill({ json: { documents: docs, max_documents: 15, max_file_mb: 10 } });
  });

  await page.goto('/public/requirements/synthetic-token/documents');
  await expect(page.getByText('Upload your documents', { exact: true })).toBeVisible();
  await expect(page.getByText('No documents uploaded yet.')).toBeVisible();

  await page.locator('input[type="file"]').setInputFiles({ name: 'pan.png', mimeType: 'image/png', buffer: PNG });
  await expect(page.getByRole('status')).toContainText('1 document received');
  await expect(page.getByText('PAN card', { exact: true })).toBeVisible();
  await expect(page.getByText('(1 of 15)')).toBeVisible();
  expect(posts).toBe(1);
});

test('wrong file type is refused before upload', async ({ page }) => {
  let posts = 0;
  await page.route(API, async route => {
    if (route.request().method() === 'POST') posts += 1;
    return route.fulfill({ json: { documents: [], max_documents: 15, max_file_mb: 10 } });
  });
  await page.goto('/public/requirements/synthetic-token/documents');
  await page.locator('input[type="file"]').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('synthetic') });
  await expect(page.getByRole('status')).toContainText('please upload a PDF, JPG or PNG');
  expect(posts).toBe(0);
});

test('expired or invalid link shows a clear message', async ({ page }) => {
  await page.route(API, route => route.fulfill({ status: 404, json: { detail: 'This link is invalid or has expired. Please ask your consultant for a new link.' } }));
  await page.goto('/public/requirements/expired-token/documents');
  await expect(page.getByRole('heading', { name: 'Link not available' })).toBeVisible();
  await expect(page.getByText(/invalid or has expired/)).toBeVisible();
});
