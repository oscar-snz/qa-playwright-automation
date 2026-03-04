import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * HomePage — represents the Demoblaze store home page (/).
 *
 * Responsibilities:
 *  - Navigate to the home page.
 *  - Locate and click individual product cards.
 *  - Navigate to the Cart page via the navbar.
 *  - Filter products by category.
 */
export class HomePage extends BasePage {
  // ─── Selectors ───────────────────────────────────────────────────────────────

  /** Navbar "Cart" link */
  readonly cartLink: Locator;

  /** Category sidebar links */
  readonly phonesCategory: Locator;
  readonly laptopsCategory: Locator;
  readonly monitorsCategory: Locator;

  /** Product grid container */
  readonly productGrid: Locator;

  constructor(page: Page) {
    super(page);

    this.cartLink        = page.locator('#cartur');
    this.phonesCategory  = page.locator('a', { hasText: 'Phones' });
    this.laptopsCategory = page.locator('a', { hasText: 'Laptops' });
    this.monitorsCategory = page.locator('a', { hasText: 'Monitors' });
    this.productGrid     = page.locator('#tbodyid');
  }

  // ─── Navigation ─────────────────────────────────────────────────────────────

  /** Navigate to the home page. */
  async goto(): Promise<void> {
    await this.navigate('/index.html');
  }

  // ─── Product interactions ────────────────────────────────────────────────────

  /**
   * Click a product by its visible name and wait for the product page to load.
   * Uses a case-insensitive text match so minor spacing differences don't fail.
   */
  async openProductByName(productName: string): Promise<void> {
    // Wait for the product grid to be populated (dynamic content)
    await this.waitFor(this.productGrid);

    const productLink = this.page.locator('.card-title a', { hasText: productName });
    await this.click(productLink);

    // Product detail page loads asynchronously
    await this.waitForUrl(/prod\.html/);
  }

  /**
   * Return the names of all products currently visible in the grid.
   */
  async getVisibleProductNames(): Promise<string[]> {
    const titles = this.page.locator('.card-title a');
    await this.waitForFirstVisible(titles);
    return titles.allInnerTexts();
  }

  // ─── Category navigation ─────────────────────────────────────────────────────

  /**
   * Private helper: click a category link and wait for the product grid to
   * re-render with new results. Avoids any fixed timeout by waiting for the
   * first visible product card instead.
   */
  private async selectCategory(categoryLocator: Locator): Promise<void> {
    await this.click(categoryLocator);
    await this.waitForFirstVisible(this.page.locator('.card-title a'));
  }

  /** Filter the product grid to show only Phones. */
  async selectPhonesCategory(): Promise<void> {
    await this.selectCategory(this.phonesCategory);
  }

  /** Filter the product grid to show only Laptops. */
  async selectLaptopsCategory(): Promise<void> {
    await this.selectCategory(this.laptopsCategory);
  }

  /** Navigate to the Cart page via the navbar link. */
  async goToCart(): Promise<void> {
    await this.click(this.cartLink);
    await this.waitForUrl(/cart\.html/);
  }
}
