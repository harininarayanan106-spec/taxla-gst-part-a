import { expect, test } from '@playwright/test';

declare const process: { env: Record<string, string | undefined> };

const registerPath = '**/api/v1/auth/register';
const loginPath = '**/api/v1/auth/login';

async function fillValidRegistration(page: import('@playwright/test').Page, email = `test-${Date.now()}@example.com`) {
  await page.getByLabel(/full name/i).fill('Test User');
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/phone/i).fill('9876543210');
  await page.getByLabel(/^password$/i).fill('Test@12345');
  await page.getByLabel(/confirm password/i).fill('Test@12345');
  return email;
}

test('login route displays the TAXLA sign-in form and registration link', async ({ page }) => {
  await page.goto('/login');

  await expect(page.getByRole('heading', { name: 'Sign in to TAXLA' })).toBeVisible();
  await expect(page.getByPlaceholder('you@company.in')).toBeVisible();
  await expect(page.getByPlaceholder('Enter your password')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByRole('link', { name: /create an account/i })).toBeVisible();

  await page.getByRole('link', { name: /create an account/i }).click();
  await expect(page).toHaveURL(/\/register$/);
});

test('registration route displays all account fields and login link', async ({ page }) => {
  await page.goto('/register');

  await expect(page.getByRole('heading', { name: /create your account/i })).toBeVisible();
  await expect(page.getByLabel(/full name/i)).toBeVisible();
  await expect(page.getByLabel(/email address/i)).toBeVisible();
  await expect(page.getByLabel(/phone number/i)).toBeVisible();
  await expect(page.getByLabel(/^password$/i)).toBeVisible();
  await expect(page.getByLabel(/confirm password/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /create account/i })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
});

test('empty registration form displays field validation', async ({ page }) => {
  await page.goto('/register');
  await page.getByRole('button', { name: /create account/i }).click();

  await expect(page.getByText('Enter your full name (at least 2 characters).')).toBeVisible();
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  await expect(page.getByText('Password must contain at least 8 characters.')).toBeVisible();
  await expect(page.getByText('Confirm your password.')).toBeVisible();
});

test('invalid email and phone display field validation', async ({ page }) => {
  await page.goto('/register');
  await page.getByLabel(/full name/i).fill('Test User');
  await page.getByLabel(/email address/i).fill('not-an-email');
  await page.getByLabel(/phone number/i).fill('12345');
  await page.getByLabel(/^password$/i).fill('Test@12345');
  await page.getByLabel(/confirm password/i).fill('Test@12345');
  await page.getByRole('button', { name: /create account/i }).click();

  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  await expect(page.getByText('Enter a valid Indian phone number.')).toBeVisible();
});

test('password mismatch displays field validation', async ({ page }) => {
  await page.goto('/register');
  await page.getByLabel(/full name/i).fill('Test User');
  await page.getByLabel(/email address/i).fill('test@example.com');
  await page.getByLabel(/^password$/i).fill('Test@12345');
  await page.getByLabel(/confirm password/i).fill('Different@123');
  await page.getByRole('button', { name: /create account/i }).click();

  await expect(page.getByText('Passwords do not match.')).toBeVisible();
});

test('successful registration posts to backend and redirects to login without authenticating', async ({ page }) => {
  let requestBody: unknown;
  await page.route(registerPath, async route => {
    const body = route.request().postDataJSON() as { email: string; name: string; phone: string };
    requestBody = body;
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        message: 'User registered successfully',
        user: {
          id: 101,
          email: body.email,
          name: body.name,
          phone: body.phone,
          is_active: true,
          
          role: null,
        },
      }),
    });
  });

  await page.goto('/register');
  const email = await fillValidRegistration(page);
  await page.getByRole('button', { name: /create account/i }).click();

  await expect(page.getByRole('status')).toContainText('Account created successfully');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Sign in to TAXLA' })).toBeVisible();
  expect(requestBody).toEqual({
    name: 'Test User',
    email: email.toLowerCase(),
    phone: '9876543210',
    password: 'Test@12345',
    confirm_password: 'Test@12345',
  });
  expect(await page.evaluate(() => localStorage.getItem('taxla_auth_token'))).toBeNull();
});

test('registration succeeds when optional phone is omitted', async ({ page }) => {
  let requestBody: Record<string, unknown> | undefined;
  await page.route(registerPath, async route => {
    requestBody = route.request().postDataJSON();
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        message: 'User registered successfully',
        user: {
          id: 102,
          email: 'optional-phone@example.com',
          name: 'Test User',
          phone: null,
          is_active: true,
          role: null,
        },
      }),
    });
  });

  await page.goto('/register');
  await page.getByLabel(/full name/i).fill('Test User');
  await page.getByLabel(/email address/i).fill(`test-${Date.now()}@example.com`);
  await page.getByLabel(/^password$/i).fill('Test@12345');
  await page.getByLabel(/confirm password/i).fill('Test@12345');
  await page.getByRole('button', { name: /create account/i }).click();

  await expect(page).toHaveURL(/\/login$/);
  expect(requestBody).not.toHaveProperty('phone');
});

test('duplicate email displays a useful message and preserves entered values', async ({ page }) => {
  await page.route(registerPath, route => route.fulfill({
    status: 409,
    contentType: 'application/json',
    body: JSON.stringify({ detail: 'An account with this email already exists' }),
  }));

  await page.goto('/register');
  const email = await fillValidRegistration(page, 'existing@example.com');
  await page.getByRole('button', { name: /create account/i }).click();

  await expect(page.getByRole('alert')).toHaveText('An account with this email already exists.');
  await expect(page.getByLabel(/email address/i)).toHaveValue(email);
  await expect(page).toHaveURL(/\/register$/);
});

test('backend validation and server errors display safe messages', async ({ page }) => {
  await page.route(registerPath, route => route.fulfill({
    status: 422,
    contentType: 'application/json',
    body: JSON.stringify({ detail: [{ loc: ['body', 'email'], msg: 'invalid' }] }),
  }));
  await page.goto('/register');
  await fillValidRegistration(page);
  await page.getByRole('button', { name: /create account/i }).click();
  await expect(page.getByRole('alert')).toHaveText('Some registration details are invalid. Please review the form.');

  await page.unroute(registerPath);
  await page.route(registerPath, route => route.fulfill({ status: 500, body: 'internal error details' }));
  await page.getByRole('button', { name: /create account/i }).click();
  await expect(page.getByRole('alert')).toHaveText('The service is temporarily unavailable. Please try again later.');
});

test('unexpected success response displays an error without redirecting', async ({ page }) => {
  await page.route(registerPath, route => route.fulfill({
    status: 201,
    contentType: 'application/json',
    body: JSON.stringify({ message: 'User registered successfully', user: {} }),
  }));

  await page.goto('/register');
  await fillValidRegistration(page);
  await page.getByRole('button', { name: /create account/i }).click();
  await expect(page.getByRole('alert')).toHaveText('The server returned an unexpected response. Please try again.');
  await expect(page).toHaveURL(/\/register$/);
});

test('network failure displays an understandable error', async ({ page }) => {
  await page.route(registerPath, route => route.abort('failed'));
  await page.goto('/register');
  await fillValidRegistration(page);
  await page.getByRole('button', { name: /create account/i }).click();

  await expect(page.getByRole('alert')).toHaveText('Unable to reach the server. Check your connection and try again.');
});

test('pending users see the admin approval message', async ({ page }) => {
  await page.route(loginPath, route => route.fulfill({
    status: 403,
    contentType: 'application/json',
    body: JSON.stringify({ code: 'ACCOUNT_PENDING', message: 'Your account registration is pending admin approval.' }),
  }));
  await page.goto('/login');
  await page.getByPlaceholder('you@company.in').fill('pending@example.com');
  await page.getByPlaceholder('Enter your password').fill('Password123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByText('Waiting for Admin Approval')).toBeVisible();
});

test('approved users with invalid credentials see the credential error', async ({ page }) => {
  await page.route(loginPath, route => route.fulfill({
    status: 401,
    contentType: 'application/json',
    body: JSON.stringify({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' }),
  }));
  await page.goto('/login');
  await page.getByPlaceholder('you@company.in').fill('approved@example.com');
  await page.getByPlaceholder('Enter your password').fill('WrongPassword123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByText('Incorrect Email or Password')).toBeVisible();
});

test('deactivated users see the account deactivated message', async ({ page }) => {
  await page.route(loginPath, route => route.fulfill({
    status: 403,
    contentType: 'application/json',
    body: JSON.stringify({ code: 'ACCOUNT_DEACTIVATED', message: 'Your account has been deactivated.' }),
  }));
  await page.goto('/login');
  await page.getByPlaceholder('you@company.in').fill('inactive@example.com');
  await page.getByPlaceholder('Enter your password').fill('Password123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByText('Account Deactivated')).toBeVisible();
});

test('connection failures show Unable to Connect', async ({ page }) => {
  await page.route(loginPath, route => route.abort('failed'));
  await page.goto('/login');
  await page.getByPlaceholder('you@company.in').fill('user@example.com');
  await page.getByPlaceholder('Enter your password').fill('Password123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByText('Unable to Connect')).toBeVisible();
});

test('users with other approval states see the account status message', async ({ page }) => {
  await page.route(loginPath, route => route.fulfill({
    status: 403,
    contentType: 'application/json',
    body: JSON.stringify({ code: 'ACCOUNT_NOT_APPROVED', message: 'Your account does not have an approved status.' }),
  }));
  await page.goto('/login');
  await page.getByPlaceholder('you@company.in').fill('rejected@example.com');
  await page.getByPlaceholder('Enter your password').fill('Password123');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByText('Sign In Failed')).toBeVisible();
});

test('login route handles invalid credentials without navigating away', async ({ page }) => {
  await page.route(loginPath, route => route.fulfill({
    status: 401,
    contentType: 'application/json',
    body: JSON.stringify({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' }),
  }));
  await page.goto('/login');
  await page.getByPlaceholder('you@company.in').fill('user@example.com');
  await page.getByPlaceholder('Enter your password').fill('bad');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByText('Incorrect Email or Password')).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});

test('live backend accepts a unique registration', async ({ page }) => {
  test.skip(process.env.PLAYWRIGHT_LIVE_AUTH !== 'true', 'Set PLAYWRIGHT_LIVE_AUTH=true to run against the configured API.');
  await page.goto('/register');
  await fillValidRegistration(page, `pw-${Date.now()}@example.com`);
  await page.getByRole('button', { name: /create account/i }).click();
  await expect(page).toHaveURL(/\/login$/);
});
