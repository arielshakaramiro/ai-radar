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
