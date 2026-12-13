import { mkdir } from 'node:fs/promises';
import { devices, expect, test } from '@playwright/test';

const folder = 'qa/screen-00';
const sizes = [
  { width: 393, height: 852 },
  { width: 1440, height: 900 },
  { width: 375, height: 667 },
  { width: 1366, height: 768 },
];

test.beforeAll(async () => {
  await mkdir(folder, { recursive: true });
});

for (const viewport of sizes) {
  const size = `${viewport.width}x${viewport.height}`;
  test(`captures the public gate at ${size}`, async ({ browser, baseURL }) => {
    const mobile = viewport.width < 480;
    const page = await browser.newPage({
      ...(mobile ? devices['iPhone 16'] : {}),
      viewport,
      baseURL,
      reducedMotion: 'reduce',
    });

    try {
      await page.goto('/');
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.images, (image) => image.decode()));
      });
      const submit = page.getByRole('button', { name: 'Mở món quà', exact: true });
      await expect(submit).toBeEnabled();
      await expect(submit).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      await page.screenshot({ path: `${folder}/gate-${size}.png`, scale: 'css' });
    } finally {
      await page.close();
    }
  });
}

test('captures PIN focus and validation in a shortened mobile viewport', async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    ...devices['iPhone 16'],
    viewport: { width: 375, height: 390 },
    baseURL,
    reducedMotion: 'reduce',
  });

  try {
    await page.goto('/');
    await page.evaluate(async () => { await document.fonts.ready; });
    const submit = page.getByRole('button', { name: 'Mở món quà', exact: true });
    await submit.click();
    await expect(page.getByLabel('Mã mở quà', { exact: true })).toBeFocused();
    await expect(page.getByRole('status')).toHaveText('Bạn nhập đủ 6 chữ số nhé.');
    await submit.scrollIntoViewIfNeeded();
    await expect(submit).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: `${folder}/gate-375x390-focus.png`, scale: 'css' });
  } finally {
    await page.close();
  }
});

