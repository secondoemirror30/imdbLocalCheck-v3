import { test, expect, waitForBackgroundReady } from './utils/extension-tester';

test.describe('Background Service Worker', () => {
  test('should start the background service worker', async ({ extensionContext }) => {
    await waitForBackgroundReady(extensionContext);

    const background = extensionContext.serviceWorkers()[0] || extensionContext.backgroundPages()[0];
    expect(background).toBeDefined();
  });

  test('should respond to callAPI message', async ({ extensionContext, extensionId }) => {
    await waitForBackgroundReady(extensionContext);

    const page = await extensionContext.newPage();
    await page.goto(`chrome-extension://${extensionId}/popup.html`);

    const response = await page.evaluate(async () => {
      return await chrome.runtime.sendMessage({ 
        type: 'callAPI', 
        apiUrl: 'http://localhost:9000/api/localCheckForExt/test' 
      });
    });

    expect(response).toBeDefined();
    expect(typeof response).toBe('object');
  });

  test('should respond to getCookies message', async ({ extensionContext, extensionId }) => {
    await waitForBackgroundReady(extensionContext);

    const page = await extensionContext.newPage();
    await page.goto(`chrome-extension://${extensionId}/popup.html`);

    const response = await page.evaluate(async () => {
      return await chrome.runtime.sendMessage({ 
        type: 'getCookies', 
        apiUrl: 'https://localhost:9000/api/115CookieGet/' 
      });
    });

    expect(response).toBeDefined();
    expect(typeof response).toBe('object');
  });

  test('should respond to putCookies message', async ({ extensionContext, extensionId }) => {
    await waitForBackgroundReady(extensionContext);

    const page = await extensionContext.newPage();
    await page.goto(`chrome-extension://${extensionId}/popup.html`);

    const response = await page.evaluate(async () => {
      return await chrome.runtime.sendMessage({ 
        type: 'putCookies', 
        apiUrl: 'https://localhost:9000/api/115CookiePut/' 
      });
    });

    expect(response).toBeDefined();
    expect(typeof response).toBe('object');
  });
});