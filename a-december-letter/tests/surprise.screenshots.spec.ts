import { mkdir } from 'node:fs/promises';
import { devices, expect, test } from '@playwright/test';
import { DEVELOPMENT_PIN, DEVELOPMENT_SURPRISE } from '../dev/mock-auth';

const folder = 'qa/v2-a';

for (const viewport of [{ width: 393, height: 852 }, { width: 1440, height: 900 }]) {
  const size = `${viewport.width}x${viewport.height}`;
  test(`captures The Surprise at ${size}`, async ({ browser }) => {
    await mkdir(folder, { recursive: true });
    const page = await browser.newPage({
      ...(viewport.width < 480 ? devices['iPhone 16'] : {}),
      viewport,
      reducedMotion: 'reduce',
    });

    try {
      await page.route('**/api/content', async (route) => {
        const response = await route.fetch();
        if (!response.ok()) return route.fulfill({ response });
        return route.fulfill({ response, json: {
          ...DEVELOPMENT_SURPRISE,
          gateWelcome: { heading: 'Bưu kiện đã đến.', note: 'Lời chào mẫu cho bản duyệt.' },
        } });
      });
      const capture = async (name: string) => {
        await page.evaluate(async () => {
          await document.fonts.ready;
          const images = [...document.querySelectorAll<HTMLImageElement>('[data-story] img')];
          await Promise.all(images.map((image) => image.decode()));
          window.scrollTo(0, 0);
        });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
        await page.screenshot({ path: `${folder}/${name}-${size}.png`, scale: 'css', fullPage: true });
      };
      const click = (name: string | RegExp) => page.getByRole('button', { name }).click();

      await page.goto('http://127.0.0.1:5173/');
      await page.getByLabel('Mã mở quà', { exact: true }).fill(DEVELOPMENT_PIN);
      await click('Mở món quà');
      await expect(page.getByRole('heading', { name: 'Special Delivery' })).toBeVisible();
      await capture('01-pending');
      await click(/Nhận bưu kiện này/);
      await capture('01-confirmed');
      await click(/Mở bưu kiện/);
      await capture('01-5-tied');
      await click(/Tháo nơ/);
      await click(/Mở nắp hộp/);
      await capture('01-5-open');
      await click(/Đến bánh sinh nhật/);
      await capture('02-unlit');
      for (const candle of [1, 2, 3]) await click(`Nến ${candle}`);
      await capture('02-lit');
      await click(/Thổi nến ♡/);
      await capture('02-celebrated');
    } finally {
      await page.close();
    }
  });
}
