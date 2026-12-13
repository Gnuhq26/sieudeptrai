import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { DEVELOPMENT_GATE_WELCOME, DEVELOPMENT_PIN, DEVELOPMENT_SURPRISE, DEVELOPMENT_TOKEN_PREFIX } from '../dev/mock-auth';

test('production artifacts contain only the public gate, approved art and fonts', async () => {
  const directory = join(process.cwd(), 'dist');
  const files = (await readdir(directory, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(directory.length + 1).replaceAll('\\', '/'));
  const image = /^assets\/(bow|burgundy-velvet|dried-flowers|envelope-closed|paper-texture|ribbon|single-lily|white-lilies)-[\w-]+\.webp$/;
  const font = /^assets\/(cormorant-garamond|lora)-(latin|vietnamese)-(400|500|600)-(normal|italic)-[\w-]+\.woff2?$/;
  const vector = /^assets\/(parcel|box-body|box-lid|box-ribbon|cake|camera|film-roll)-[\w-]+\.svg$/;
  const code = /^assets\/(index|story)-[\w-]+\.(css|js)$/;
  const license = /^font-licenses\/(cormorant-garamond|lora)\.txt$/;

  expect(files).toContain('index.html');
  expect(files.filter((file) => image.test(file))).toHaveLength(8);
  expect(files.filter((file) => vector.test(file))).toHaveLength(7);
  expect(files.filter((file) => code.test(file))).toHaveLength(4);
  expect(files.filter((file) => license.test(file))).toHaveLength(2);
  expect(files.filter((file) => file !== 'index.html' && ![image, vector, font, code, license].some((rule) => rule.test(file)))).toEqual([]);

  for (const file of files.filter((entry) => entry === 'index.html' || code.test(entry))) {
    const text = await readFile(join(directory, file), 'utf8');
    expect(text).not.toContain(DEVELOPMENT_PIN);
    expect(text).not.toContain(DEVELOPMENT_TOKEN_PREFIX);
    expect(text).not.toContain(DEVELOPMENT_GATE_WELCOME.heading);
    expect(text).not.toContain(DEVELOPMENT_GATE_WELCOME.note);
    expect(text).not.toContain(DEVELOPMENT_SURPRISE.delivery.trackingCode);
    expect(text).not.toContain(DEVELOPMENT_SURPRISE.birthday.greeting[0]);
    expect(text).not.toMatch(/Vân Anh|private-content|PIN demo|mock-auth|\[OWNER_/i);
  }
});

test('static preview cannot authenticate and serves no handoff files', async ({ page, request }) => {
  for (const path of ['/api/content', '/api/media/voice', '/dev/mock-auth.ts', '/prototype/index.html', '/handoff-v2/prototype/index.html', '/asset-manifest.json', '/AGENTS.md']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  const response = await request.post('/api/unlock', { data: { pin: DEVELOPMENT_PIN } });
  expect(response.status()).toBe(404);

  const storyRequests: string[] = [];
  page.on('request', (outgoing) => {
    const path = new URL(outgoing.url()).pathname;
    if (/\/assets\/(story-|parcel-|cake-|box-)/.test(path)) storyRequests.push(path);
  });
  await page.goto('/');
  await expect(page).toHaveTitle('A December Letter');
  await page.getByLabel('Mã mở quà', { exact: true }).fill(DEVELOPMENT_PIN);
  await page.getByRole('button', { name: 'Mở món quà', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText(/Tạm thời chưa thể mở/);
  await expect(page.locator('[data-story]')).toBeEmpty();
  await expect(page.locator('[data-story]')).toBeHidden();
  expect(storyRequests).toEqual([]);
});
