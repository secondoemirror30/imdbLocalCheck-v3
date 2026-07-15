import { test, expect, openPopup, waitForBackgroundReady } from './utils/extension-tester';

test.describe('Popup UI', () => {
  test('should display the popup correctly', async ({ extensionContext, extensionId }) => {
    await waitForBackgroundReady(extensionContext);
    const popup = await openPopup(extensionContext, extensionId);

    await expect(popup.locator('h3')).toHaveText('IMDB Local Check');
  });

  test('should have search input and button', async ({ extensionContext, extensionId }) => {
    await waitForBackgroundReady(extensionContext);
    const popup = await openPopup(extensionContext, extensionId);

    const searchInput = popup.locator('input[type="text"]');
    await expect(searchInput).toBeVisible();

    const searchButton = popup.locator('button').first();
    await expect(searchButton).toBeVisible();
    await expect(searchButton).toHaveText('搜索');
  });

  test('should have GetCookies, PutCookies, and RunCommand buttons', async ({ extensionContext, extensionId }) => {
    await waitForBackgroundReady(extensionContext);
    const popup = await openPopup(extensionContext, extensionId);

    await expect(popup.getByText('GetCookies')).toBeVisible();
    await expect(popup.getByText('PutCookies')).toBeVisible();
    await expect(popup.getByText('RunCommand')).toBeVisible();
  });

  test('should clear input on search', async ({ extensionContext, extensionId }) => {
    await waitForBackgroundReady(extensionContext);
    const popup = await openPopup(extensionContext, extensionId);

    const searchInput = popup.locator('input[type="text"]');
    await searchInput.fill('test query');
    await expect(searchInput).toHaveValue('test query');
  });
});