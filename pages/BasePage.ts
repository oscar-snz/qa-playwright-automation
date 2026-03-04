import { Page, Locator, expect } from '@playwright/test';

/**
 * BasePage — abstract base class for all Page Object classes.
 *
 * Encapsulates shared Playwright actions so that child pages stay
 * focused on page-specific behaviour rather than raw Playwright API calls.
 *
 * Design principles applied:
 *  - Encapsulation : raw Page instance is protected, not public.
 *  - DRY           : reusable helpers live here instead of in every child.
 *  - Extensibility : child pages override `url` and call super() once.
 */
export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ─── Navigation ─────────────────────────────────────────────────────────────

  /**
   * Navigate to the page's canonical URL (defined by each child class).
   */
  async navigate(path: string = '/'): Promise<void> {
    await this.page.goto(path);
  }

  // ─── Core interactions ───────────────────────────────────────────────────────

  /**
   * Click a locator with automatic actionability wait.
   */
  async click(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }

  /**
   * Clear and fill a text input.
   */
  async fill(locator: Locator, value: string): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.clear();
    await locator.fill(value);
  }

  /**
   * Return trimmed inner text of a locator.
   */
  async getText(locator: Locator): Promise<string> {
    await locator.waitFor({ state: 'visible' });
    return (await locator.innerText()).trim();
  }

  /**
   * Return whether the locator is currently visible on the page.
   */
  async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  // ─── Waits ───────────────────────────────────────────────────────────────────

  /**
   * Wait until a locator is in the desired state (default: visible).
   */
  async waitFor(
    locator: Locator,
    state: 'visible' | 'hidden' | 'attached' | 'detached' = 'visible',
  ): Promise<void> {
    await locator.waitFor({ state });
  }

  /**
   * Wait for the page URL to match a string or pattern.
   * Centralises `page.waitForURL()` so child pages don't call `page` directly.
   */
  async waitForUrl(pattern: string | RegExp): Promise<void> {
    await this.page.waitForURL(pattern);
  }

  /**
   * Wait for all in-flight network requests to finish ('networkidle').
   *
   * Use this only on pages that are known to reach a true idle state.
   * Avoid it on pages with persistent connections (e.g. video streams,
   * WebSockets, long-polling) because the state may never be reached,
   * causing a timeout. Prefer targeted DOM or response-based waits instead.
   */
  async waitForNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Wait for the first item in a collection locator to become visible.
   *
   * Useful when a dynamic list (products, cart rows) may be empty on arrival
   * and is populated shortly after by an API response.
   */
  async waitForFirstVisible(locator: Locator): Promise<void> {
    await locator.first().waitFor({ state: 'visible' });
  }

  /**
   * Wait for a browser alert dialog and optionally accept/dismiss it.
   */
  async handleAlert(accept: boolean = true): Promise<string> {
    return new Promise((resolve) => {
      this.page.once('dialog', async (dialog) => {
        const message = dialog.message();
        if (accept) {
          await dialog.accept();
        } else {
          await dialog.dismiss();
        }
        resolve(message);
      });
    });
  }

  // ─── Assertions ──────────────────────────────────────────────────────────────

  /**
   * Assert that a locator contains the expected text.
   */
  async assertTextContains(locator: Locator, expected: string): Promise<void> {
    await expect(locator).toContainText(expected);
  }

  /**
   * Assert that a locator is visible.
   */
  async assertVisible(locator: Locator): Promise<void> {
    await expect(locator).toBeVisible();
  }

  /**
   * Assert that the page URL matches the expected pattern.
   */
  async assertUrl(pattern: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(pattern);
  }
}
