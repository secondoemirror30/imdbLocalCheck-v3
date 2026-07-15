import { test as base, expect, type BrowserContext, type Page } from '@playwright/test';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const EXTENSION_PATH = path.resolve(__dirname, '../..');

export function getExtensionPath(): string {
  if (!fs.existsSync(EXTENSION_PATH)) {
    throw new Error(
      `Extension not found at "${EXTENSION_PATH}". ` +
        `Make sure the extension directory exists.`,
    );
  }
  return EXTENSION_PATH;
}

export const test = base.extend<{
  popupPage: Page;
  extensionId: string;
  extensionContext: BrowserContext & { extensionId: string };
}>({
  extensionContext: async ({}, use) => {
    const extensionPath = getExtensionPath();
    const ctx = (await base.chromium.launchPersistentContext('', {
      headless: false,
      args: [
        `--disable-extensions-except=${extensionPath}`,
        `--load-extension=${extensionPath}`,
        '--no-first-run',
        '--no-default-browser-check',
      ],
    })) as BrowserContext & { extensionId: string };

    let attempts = 0;
    while (attempts < 20) {
      const background = ctx.backgroundPages()[0] || ctx.serviceWorkers()[0];
      if (background) {
        const url = background.url();
        const match = url.match(/chrome-extension:\/\/([^/]+)/);
        if (match) {
          ctx.extensionId = match[1];
          break;
        }
      }
      await new Promise((r) => setTimeout(r, 250));
      attempts++;
    }

    if (!ctx.extensionId) {
      throw new Error('Failed to retrieve extension ID within 5 seconds');
    }

    await use(ctx);
    await ctx.close();
  },

  popupPage: async ({ extensionContext, extensionId }, use) => {
    let popup: Page | null = null;

    const pages = extensionContext.pages();
    for (const page of pages) {
      if (page.url().includes(`chrome-extension://${extensionId}`)) {
        popup = page;
        break;
      }
    }

    if (!popup) {
      popup = pages[0] || (await extensionContext.newPage());
    }

    await use(popup);
  },

  extensionId: async ({ extensionContext }, use) => {
    await use(extensionContext.extensionId);
  },
});

export { expect };

export async function openPopup(context: BrowserContext, extensionId: string): Promise<Page> {
  const popupUrl = `chrome-extension://${extensionId}/popup.html`;
  const page = await context.newPage();
  await page.goto(popupUrl);
  return page;
}

export async function waitForBackgroundReady(context: BrowserContext): Promise<void> {
  let attempts = 0;
  while (attempts < 10) {
    const bg = context.backgroundPages()[0] || context.serviceWorkers()[0];
    if (bg) return;
    await new Promise((r) => setTimeout(r, 500));
    attempts++;
  }
  throw new Error('Background service worker did not start within 5 seconds');
}