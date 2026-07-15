import { test, expect, waitForBackgroundReady } from './utils/extension-tester';

test.describe('Content Script', () => {
  test('should inject the extension functionality on a web page', async ({ extensionContext }) => {
    await waitForBackgroundReady(extensionContext);

    const page = await extensionContext.newPage();
    await page.goto('https://example.com');

    await page.waitForTimeout(2000);

    const result = await page.evaluate(() => {
      return typeof window.IMDBUtils === 'object';
    });

    expect(result).toBe(true);
  });

  test('should have localCheck function available', async ({ extensionContext }) => {
    await waitForBackgroundReady(extensionContext);

    const page = await extensionContext.newPage();
    await page.goto('https://example.com');

    await page.waitForTimeout(2000);

    const result = await page.evaluate(() => {
      return typeof window.IMDBUtils?.callApi === 'function';
    });

    expect(result).toBe(true);
  });
});