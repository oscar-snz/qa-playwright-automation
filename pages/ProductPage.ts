import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * ProductPage — represents a single product detail page (/prod.html?idp_=N).
 *
 * Responsibilities:
 *  - Expose product name and price.
 *  - Click "Add to cart" and handle the resulting browser alert.
 */
export class ProductPage extends BasePage {
  // ─── Selectors ───────────────────────────────────────────────────────────────

  /** Product name heading */
  readonly productName: Locator;

  /** Product price element */
  readonly productPrice: Locator;

  /** "Add to cart" button */
  readonly addToCartButton: Locator;

  constructor(page: Page) {
    super(page);

    this.productName      = page.locator('.name');
    this.productPrice     = page.locator('.price-container');
    this.addToCartButton  = page.locator('a.btn-success');
  }

  // ─── Page data ───────────────────────────────────────────────────────────────

  /** Return the displayed product name. */
  async getProductName(): Promise<string> {
    return this.getText(this.productName);
  }

  /** Return the displayed product price (e.g. "$360 *includes tax"). */
  async getProductPrice(): Promise<string> {
    return this.getText(this.productPrice);
  }

  // ─── Cart actions ────────────────────────────────────────────────────────────

  /**
   * Click "Add to cart" and accept the confirmation alert that the site raises.
   * Returns the alert message text so tests can assert on it if needed.
   */
  async addToCart(): Promise<string> {
    // Register the dialog handler BEFORE clicking so we don't miss the event
    const alertPromise = this.handleAlert(true);
    await this.click(this.addToCartButton);
    const alertMessage = await alertPromise;
    return alertMessage;
  }
}
