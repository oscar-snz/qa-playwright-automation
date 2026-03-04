import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * CartPage — represents the shopping cart page (/cart.html).
 *
 * Responsibilities:
 *  - List products currently in the cart.
 *  - Read the cart total.
 *  - Delete individual products.
 *  - Open the "Place Order" modal.
 */
export class CartPage extends BasePage {
  // ─── Selectors ───────────────────────────────────────────────────────────────

  /** Table body that holds cart rows */
  readonly cartTableBody: Locator;

  /** All rows in the cart (excluding the header row) */
  readonly cartRows: Locator;

  /** Total price text element */
  readonly totalPrice: Locator;

  /** "Place Order" button that opens the checkout modal */
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page);

    this.cartTableBody   = page.locator('#tbodyid');
    this.cartRows        = page.locator('#tbodyid tr');
    this.totalPrice      = page.locator('#totalp');
    this.placeOrderButton = page.locator('button', { hasText: 'Place Order' });
  }

  // ─── Navigation ─────────────────────────────────────────────────────────────

  /** Navigate directly to the cart page. */
  async goto(): Promise<void> {
    await this.navigate('/cart.html');
    await this.waitForCartToLoad();
  }

  /**
   * Wait until the cart table is present in the DOM and cart rows (if any)
   * have been injected by the async API call.
   *
   * Strategy:
   *  1. Wait for the tbody to be attached (it always exists, even when empty).
   *  2. Try to wait for the first row to be attached with a short timeout.
   *     If no rows arrive (empty cart), silently continue — that is valid.
   *
   * This avoids both fixed timeouts AND `waitForLoadState('networkidle')`,
   * which never resolves on this site because video.js keeps a live connection.
   */
  async waitForCartToLoad(): Promise<void> {
    await this.waitFor(this.cartTableBody, 'attached');
    try {
      await this.cartRows.first().waitFor({ state: 'attached', timeout: 5_000 });
    } catch {
      // Cart is empty — no rows were loaded; proceed without error.
    }
  }

  // ─── Cart data ───────────────────────────────────────────────────────────────

  /** Return the number of product rows currently in the cart. */
  async getCartItemCount(): Promise<number> {
    return this.cartRows.count();
  }

  /** Return an array of product names visible in the cart. */
  async getCartProductNames(): Promise<string[]> {
    const nameLocators = this.page.locator('#tbodyid tr td:nth-child(2)');
    const count = await nameLocators.count();
    if (count === 0) return [];
    return nameLocators.allInnerTexts();
  }

  /** Return the displayed cart total as a string. */
  async getTotalPrice(): Promise<string> {
    return this.getText(this.totalPrice);
  }

  // ─── Actions ─────────────────────────────────────────────────────────────────

  /**
   * Delete a product from the cart by its visible name.
   */
  async deleteProduct(productName: string): Promise<void> {
    const row = this.page.locator('#tbodyid tr', { hasText: productName });
    const deleteLink = row.locator('a', { hasText: 'Delete' });
    await this.click(deleteLink);
    // Wait for the row to disappear
    await row.waitFor({ state: 'detached' });
  }

  /**
   * Click "Place Order" to open the checkout modal.
   * Returns after the modal is visible.
   */
  async openPlaceOrderModal(): Promise<void> {
    await this.click(this.placeOrderButton);
    // Wait for the modal dialog to be visible
    await this.waitFor(this.page.locator('#orderModal'));
  }
}
