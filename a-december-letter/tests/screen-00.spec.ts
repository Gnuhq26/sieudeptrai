import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { SESSION_DURATION_MS } from '../app/src/auth/contract';
import { DEVELOPMENT_GATE_WELCOME, DEVELOPMENT_PIN } from '../dev/mock-auth';

const pinInput = (page: Page) => page.getByLabel('Mã mở quà', { exact: true });
const submit = (page: Page) => page.getByRole('button', { name: 'Mở món quà', exact: true });
const completion = (page: Page) => page.getByRole('heading', { name: 'Special Delivery', exact: true });
const gate = (page: Page) => page.locator('[data-gate]');

async function paste(input: Locator, text: string): Promise<void> {
  await input.evaluate((element, value) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', value);
    element.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }));
  }, text);
}

async function useFixturePin(page: Page): Promise<void> {
  await pinInput(page).fill(DEVELOPMENT_PIN);
  await submit(page).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('starts with a blank gate, one native input and a usable focus order', async ({ page }) => {
  const calls: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/')) calls.push(request.url());
  });
  await page.reload();

  await expect(page.getByRole('heading', { name: 'Only For You.' })).toBeVisible();
  await expect(page.getByText('Có một món quà nhỏ đang đợi em.', { exact: true })).toBeVisible();
  await expect(page.locator('#pin-hint')).toHaveText('Nhập mã bí mật để mở nhé. ♡');
  await expect(page.locator('.gate-footer')).toBeVisible();
  await expect(page.locator('[data-story]')).toBeEmpty();
  await expect(pinInput(page)).toHaveValue('');
  await expect(pinInput(page)).toHaveAttribute('type', 'password');
  await expect(pinInput(page)).toHaveAttribute('inputmode', 'numeric');
  await expect(pinInput(page)).toHaveAttribute('maxlength', '6');
  await expect(page.locator('.pin__slots span')).toHaveCount(6);
  await expect(page.locator('.pin__slots [data-filled]')).toHaveCount(0);
  await expect(pinInput(page)).not.toBeFocused();

  await pinInput(page).focus();
  await expect(pinInput(page)).toBeFocused();
  await pinInput(page).press('Tab');
  await expect(submit(page)).toBeFocused();
  await submit(page).press('Enter');
  await expect(page.getByRole('status')).toHaveText('Bạn nhập đủ 6 chữ số nhé.');
  await expect(pinInput(page)).toBeFocused();
  expect(calls).toEqual([]);
});

test('retains leading zero, ignores invalid characters, pastes and submits with Enter', async ({ page }) => {
  const input = pinInput(page);
  await input.pressSequentially('0x4');
  await expect(input).toHaveValue('04');
  await expect(page.locator('.pin__slots [data-filled]')).toHaveCount(2);
  await paste(input, 'ướ1');
  await expect(input).toHaveValue('04');
  await input.press('Backspace');
  await expect(input).toHaveValue('0');
  await paste(input, DEVELOPMENT_PIN);
  await expect(input).toHaveValue(DEVELOPMENT_PIN);
  await expect(page.locator('.pin__slots [data-filled]')).toHaveCount(6);

  await input.press('Enter');
  await expect(completion(page)).toBeVisible();
  await expect(completion(page)).toBeFocused();
  await expect(page.getByText(DEVELOPMENT_GATE_WELCOME.note, { exact: true })).toBeVisible();
  await expect(input).toHaveValue('');
});

test('clears a rejected code and focuses the labeled input for retry', async ({ page }) => {
  await pinInput(page).fill('000000');
  await submit(page).click();
  await expect(page.getByRole('status')).toHaveText('Mã mở quà chưa đúng. Bạn thử lại nhé.');
  await expect(pinInput(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(pinInput(page)).toHaveValue('');
  await expect(pinInput(page)).toBeFocused();
  await useFixturePin(page);
  await expect(completion(page)).toBeVisible();
});

test('distinguishes rate limit, network failure and API unavailability', async ({ page }) => {
  await page.route('**/api/unlock', (route) => route.fulfill({
    status: 429,
    headers: { 'Retry-After': '17' },
    json: { error: 'limited' },
  }), { times: 1 });
  await useFixturePin(page);
  await expect(page.getByRole('status')).toHaveText(/thử lại sau 17 giây/);
  await expect(pinInput(page)).toHaveValue('');

  await page.route('**/api/unlock', (route) => route.abort('internetdisconnected'), { times: 1 });
  await useFixturePin(page);
  await expect(page.getByRole('status')).toHaveText(/kiểm tra mạng/);

  await page.route('**/api/unlock', (route) => route.fulfill({ status: 503 }), { times: 1 });
  await useFixturePin(page);
  await expect(page.getByRole('status')).toHaveText(/Tạm thời chưa thể mở/);
  await expect(completion(page)).toBeHidden();
});

test('suppresses duplicate requests and waits until protected content is ready', async ({ page }) => {
  let release!: () => void;
  const waiting = new Promise<void>((resolve) => { release = resolve; });
  let attempts = 0;

  await page.route('**/api/unlock', (route) => {
    attempts += 1;
    return route.continue();
  });
  await page.route('**/api/content', async (route) => {
    expect(route.request().headers().authorization).toMatch(/^Bearer /);
    await waiting;
    await route.continue();
  });

  await useFixturePin(page);
  await expect(gate(page)).toHaveAttribute('data-state', 'loading-content');
  await expect(page.getByRole('status')).toHaveText(/Đang tải/);
  await expect(page.getByRole('button', { name: 'Đang mở món quà…' })).toBeDisabled();
  await page.locator('form').dispatchEvent('submit');
  await expect(completion(page)).toBeHidden();
  expect(attempts).toBe(1);
  release();
  await expect(completion(page)).toBeVisible();
});

test('retries content with the current session and asks for the code after a 401', async ({ page }) => {
  const authorizedRequests: string[] = [];
  let attempts = 0;
  page.on('request', (request) => {
    if (request.url().endsWith('/api/unlock')) attempts += 1;
    if (request.url().endsWith('/api/content')) authorizedRequests.push(request.headers().authorization);
  });

  await page.route('**/api/content', (route) => route.fulfill({ status: 503 }), { times: 1 });
  await useFixturePin(page);
  await expect(page.getByRole('status')).toHaveText(/Chưa tải được/);
  await expect(page.getByRole('button', { name: 'Thử tải lại' })).toBeFocused();
  await page.getByRole('button', { name: 'Thử tải lại' }).click();
  await expect(completion(page)).toBeVisible();
  expect(attempts).toBe(1);
  expect(authorizedRequests).toHaveLength(2);
  expect(authorizedRequests[0]).toBe(authorizedRequests[1]);

  await page.getByRole('button', { name: 'Khóa lại' }).click();
  await page.route('**/api/content', (route) => route.fulfill({ status: 401 }), { times: 1 });
  await useFixturePin(page);
  await expect(page.getByRole('status')).toHaveText(/hết hạn/);
  await expect(pinInput(page)).toBeVisible();
});

for (const endpoint of ['unlock', 'content'] as const) {
  test(`restoring the document cancels a pending ${endpoint} request`, async ({ page }) => {
    let release!: () => void;
    const waiting = new Promise<void>((resolve) => { release = resolve; });
    let finished!: () => void;
    const routed = new Promise<void>((resolve) => { finished = resolve; });
    let reached = false;

    await page.route(`**/api/${endpoint}`, async (route) => {
      const response = await route.fetch();
      reached = true;
      await waiting;
      await route.fulfill({ response }).catch(() => {
        // The browser may already have canceled the intercepted request.
      });
      finished();
    }, { times: 1 });

    await useFixturePin(page);
    await expect.poll(() => reached).toBe(true);
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
    await expect(gate(page)).toHaveAttribute('data-state', 'locked');
    await expect(pinInput(page)).toHaveValue('');
    release();
    await routed;
    await expect(completion(page)).toBeHidden();
    await useFixturePin(page);
    await expect(completion(page)).toBeVisible();
  });
}

test('keeps a valid in-document session and requires the PIN on new tab, reload and restore', async ({ page, context }) => {
  await useFixturePin(page);
  await expect(completion(page)).toBeVisible();

  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(completion(page)).toBeVisible();
  await page.setViewportSize({ width: 768, height: 680 });
  await expect(completion(page)).toBeVisible();

  const tab = await context.newPage();
  await tab.goto(page.url());
  await expect(pinInput(tab)).toHaveValue('');
  await tab.close();

  await page.reload();
  await expect(pinInput(page)).toHaveValue('');
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);

  await useFixturePin(page);
  await expect(completion(page)).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
  await expect(pinInput(page)).toHaveValue('');
  await expect(completion(page)).toBeHidden();
});

test('gives lock priority over reveal and expires the in-memory session', async ({ page }) => {
  await page.clock.install();
  await useFixturePin(page);
  await expect(completion(page)).toBeVisible();
  await page.getByRole('button', { name: 'Khóa lại' }).click();
  await expect(gate(page)).toHaveAttribute('data-state', 'locked');
  await expect(page.locator('[data-story]')).toBeEmpty();
  await expect.poll(() => page.locator('[data-story]').evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
  await expect(page.getByRole('heading', { name: 'Only For You.' })).toBeFocused();

  await useFixturePin(page);
  await expect(completion(page)).toBeVisible();
  await page.clock.fastForward(SESSION_DURATION_MS + 2000);
  await expect(page.getByRole('status')).toHaveText(/hết hạn/);
  await expect(pinInput(page)).toHaveValue('');
});

test('reduced motion enters delivery without an entrance animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await useFixturePin(page);
  await expect(completion(page)).toBeVisible();
  await expect(page.locator('.story-spread')).toHaveCSS('animation-name', 'none');
});

test('keeps the PIN draft during resize and lets the form scroll into a short viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await pinInput(page).fill('04');
  await page.setViewportSize({ width: 375, height: 390 });
  await expect(pinInput(page)).toHaveValue('04');
  await submit(page).scrollIntoViewIfNeeded();
  await expect(submit(page)).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('keeps the fixture API off the public files and denies a direct content request', async ({ page, request }) => {
  const response = await request.get('/api/content');
  expect(response.status()).toBe(401);
  expect(response.headers()['cache-control']).toBe('private, no-store');
  const foreign = await request.post('/api/unlock', {
    headers: { Origin: 'https://example.invalid' },
    data: { pin: DEVELOPMENT_PIN },
  });
  expect(foreign.status()).toBe(403);

  const mockSource = await request.get(`/@fs/${process.cwd().replaceAll('\\', '/')}/dev/mock-auth.ts`);
  expect(mockSource.status()).toBeGreaterThanOrEqual(400);
  const handoff = await request.get('/prototype/index.html');
  expect(handoff.status()).toBe(404);
  await expect(page.locator('audio, video')).toHaveCount(0);
});
