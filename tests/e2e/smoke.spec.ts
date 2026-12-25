import { expect, test } from '@playwright/test';

for (const lang of ['en', 'id']) {
  test(`${lang} home shows four sources`, async ({ page }) => {
    await page.goto(`/${lang}`);
    await expect(page.locator('.sources section')).toHaveCount(4);
  });
}
for (const path of ['papers', 'models', 'leaderboard', 'trending']) {
  test(`${path} shows rows and no page errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`/en/${path}`);
    await expect(page.locator('tbody tr').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}
test('search finds something', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('searchbox').fill('agent');
  await expect(page.locator('.hits a').first()).toBeVisible();
});
test('brief archive opens', async ({ page }) => {
  expect((await page.goto('/id/briefs'))!.status()).toBe(200);
});
test('each page has its own title and a share preview', async ({ page, request }) => {
  for (const [path, title] of [['/en', 'AI Radar'], ['/en/papers', 'Papers · AI Radar'], ['/id/briefs', 'Brief mingguan · AI Radar']]) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    const res = await request.get(new URL(image!).pathname + new URL(image!).search);
    expect([res.status(), res.headers()['content-type']]).toEqual([200, 'image/png']);
  }
});
test('switching arenas leaves no old date labels behind', async ({ page }) => {
  await page.goto('/en/leaderboard');
  for (const arena of ['vision', 'webdev', 'text', 'vision']) await page.getByRole('button', { name: arena, exact: true }).click();
  await expect(page.locator('main > .fresh')).toHaveCount(1);
});
test('search result kind labels stay on one line', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('searchbox').fill('agent');
  await expect(page.locator('.hits a').first()).toBeVisible();
  const lines = await page.locator('.hits li > span').evaluateAll((els) =>
    els.map((el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getClientRects().length; }));
  expect(Math.max(...lines)).toBe(1);
});
