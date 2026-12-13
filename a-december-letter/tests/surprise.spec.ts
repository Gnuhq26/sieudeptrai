import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { DEVELOPMENT_PIN, DEVELOPMENT_SURPRISE } from '../dev/mock-auth';

test.describe.configure({ timeout: 70_000 });

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const story = (page: Page) => page.locator('[data-story]');
const progress = (page: Page, chapter: number) => page.getByRole('img', { name: `Chương ${chapter} trên 6` });

async function start(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByLabel('Mã mở quà', { exact: true }).fill(DEVELOPMENT_PIN);
  await button(page, 'Mở món quà').click();
  await expect(page.getByRole('heading', { name: 'Special Delivery' })).toBeFocused();
}

async function openParcel(page: Page): Promise<void> {
  await button(page, /Nhận bưu kiện này/).click();
  await button(page, /Mở bưu kiện/).click();
}

test('delivers once, opens the box, inspects gifts and celebrates at the last available scene', async ({ page }) => {
  await start(page);
  await expect(page.getByText(DEVELOPMENT_SURPRISE.delivery.trackingCode)).toBeVisible();
  await expect(page.getByText('DELIVERED', { exact: false })).toBeHidden();
  await expect(progress(page, 1)).toBeVisible();
  await button(page, /Nhận bưu kiện này/).press('Enter');
  await expect(page.locator('.delivered-stamp')).toHaveCount(1);
  await expect(button(page, /Mở bưu kiện/)).toBeFocused();
  await button(page, /Mở bưu kiện/).click();

  await expect(page.getByRole('heading', { name: 'Unbox Your Gift' })).toBeFocused();
  await expect(progress(page, 1).locator('span')).toHaveCount(6);
  await expect(page.locator('[data-box]')).toHaveAttribute('data-box', 'tied');
  await button(page, /Tháo nơ/).evaluate((element) => {
    (element as HTMLButtonElement).click();
    (element as HTMLButtonElement).click();
  });
  await expect(page.locator('[data-box]')).toHaveAttribute('data-box', 'untied');
  await expect(button(page, /Mở nắp hộp/)).toBeFocused();
  await button(page, /Mở nắp hộp/).press('Enter');
  await expect(page.locator('[data-box]')).toHaveAttribute('data-box', 'open');
  for (const gift of ['Chiếc bánh', 'Máy ảnh', 'Cuộn phim', 'Lá thư']) {
    await button(page, gift).click();
    await expect(button(page, gift)).toHaveAttribute('aria-pressed', 'true');
  }
  await button(page, /Đến bánh sinh nhật/).click();
  await expect(page.getByRole('heading', { name: 'Make a Wish' })).toBeFocused();
  await expect(progress(page, 2)).toBeVisible();
  await expect(button(page, /Thổi nến ♡/)).toBeDisabled();
  await button(page, 'Nến 2').press('Space');
  await expect(button(page, 'Nến 2')).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Nến 1')).toHaveAttribute('aria-pressed', 'false');
  await button(page, 'Nến 1').click();
  await expect(button(page, /Thổi nến ♡/)).toBeDisabled();
  await button(page, 'Nến 3').click();
  await expect(story(page)).toHaveAttribute('data-tone', 'candlelight');
  await expect(page.locator('.candle-flame')).toHaveCount(3);
  await button(page, /Thổi nến ♡/).press('Enter');
  await expect(page.getByRole('heading', { name: /Happy Birthday/ })).toBeFocused();
  await expect(page.locator('.candle-flame')).toHaveCount(0);
  await expect(page.getByText(DEVELOPMENT_SURPRISE.birthday.greeting[0])).toBeVisible();
  await expect(story(page)).toHaveAttribute('data-scene', 'wish');
  await expect(page.locator('audio, video')).toHaveCount(0);
});

test('keeps resolved states on revisit and resize, supports skips and replay, and clears away on lock', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page);
  await openParcel(page);
  await button(page, /Bỏ qua nghi thức mở hộp/).click();
  await expect(page.locator('[data-box]')).toHaveAttribute('data-box', 'open');
  await button(page, /Quay lại/).click();
  await expect(page.locator('.delivered-stamp')).toBeVisible();
  await button(page, /Mở bưu kiện/).click();
  await expect(page.locator('[data-box]')).toHaveAttribute('data-box', 'open');
  await button(page, /Đến bánh sinh nhật/).click();
  await button(page, 'Nến 1').click();
  await page.setViewportSize({ width: 375, height: 390 });
  await expect(button(page, 'Nến 1')).toHaveAttribute('aria-pressed', 'true');
  await button(page, /Quay lại/).click();
  await button(page, /Đến bánh sinh nhật/).click();
  await expect(button(page, 'Nến 1')).toHaveAttribute('aria-pressed', 'true');
  await button(page, /Bỏ qua nghi thức thổi nến/).click();
  await expect(page.getByRole('heading', { name: /Happy Birthday/ })).toBeVisible();
  await button(page, 'Thắp nến lại').click();
  await expect(button(page, 'Nến 1')).toBeFocused();
  await expect(page.locator('.candle-flame')).toHaveCount(0);
  await button(page, 'Khóa lại').click();
  await expect(story(page)).toBeEmpty();
  await expect(page.getByRole('heading', { name: 'Only For You.' })).toBeFocused();
  await page.getByLabel('Mã mở quà', { exact: true }).fill(DEVELOPMENT_PIN);
  await button(page, 'Mở món quà').click();
  await expect(page.locator('.delivered-stamp')).toHaveCount(0);
  await openParcel(page);
  await expect(page.locator('[data-box]')).toHaveAttribute('data-box', 'tied');
});

test('keeps delivery readable and interactive at compact and wide widths', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page);
  for (const viewport of [
    { width: 375, height: 667 }, { width: 430, height: 932 }, { width: 1366, height: 768 },
    { width: 1512, height: 982 }, { width: 320, height: 390 },
  ]) {
    await page.setViewportSize(viewport);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    const receive = button(page, /Nhận bưu kiện này/);
    await receive.scrollIntoViewIfNeeded();
    await expect(receive).toBeInViewport({ ratio: 1 });
  }
});

test('rejects a malformed manifest without mounting a private scene', async ({ page }) => {
  await page.route('**/api/content', (route) => route.fulfill({ json: {
    ...DEVELOPMENT_SURPRISE,
    birthday: { date: '2026-12-26', greeting: [] },
  } }), { times: 1 });
  await page.goto('/');
  await page.getByLabel('Mã mở quà', { exact: true }).fill(DEVELOPMENT_PIN);
  await button(page, 'Mở món quà').click();
  await expect(page.getByRole('status')).toHaveText(/Chưa tải được/);
  await expect(story(page)).toBeEmpty();
  await button(page, 'Thử tải lại').click();
  await expect(page.getByRole('heading', { name: 'Special Delivery' })).toBeFocused();
});
