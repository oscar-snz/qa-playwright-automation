import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { CheckoutFormData } from '../utils/testData';

/**
 * CheckoutModal — represents the "Place Order" modal on /cart.html.
 *
 * Responsibilities:
 *  - Fill in all checkout form fields.
 *  - Submit the purchase.
 *  - Expose the confirmation modal content for assertions.
 */
export class CheckoutModal extends BasePage {
  // ─── Place Order modal selectors ─────────────────────────────────────────────

  readonly modal: Locator;
  readonly nameInput: Locator;
  readonly countryInput: Locator;
  readonly cityInput: Locator;
  readonly creditCardInput: Locator;
  readonly monthInput: Locator;
  readonly yearInput: Locator;
  readonly purchaseButton: Locator;
  readonly closeButton: Locator;

  // ─── Confirmation modal selectors ────────────────────────────────────────────

  /** Success alert/confirmation modal that appears after a successful purchase */
  readonly confirmationModal: Locator;

  /** The main confirmation text (e.g. "Thank you for your purchase!") */
  readonly confirmationTitle: Locator;

  /** Detail text containing order info (amount, card number, name, date) */
  readonly confirmationBody: Locator;

  /** "OK" button to dismiss the confirmation modal */
  readonly confirmationOkButton: Locator;

  constructor(page: Page) {
    super(page);

    // Place Order modal
    this.modal           = page.locator('#orderModal');
    this.nameInput       = page.locator('#name');
    this.countryInput    = page.locator('#country');
    this.cityInput       = page.locator('#city');
    this.creditCardInput = page.locator('#card');
    this.monthInput      = page.locator('#month');
    this.yearInput       = page.locator('#year');
    this.purchaseButton  = page.locator('#orderModal button', { hasText: 'Purchase' });
    this.closeButton     = page.locator('#orderModal button', { hasText: 'Close' });

    // Confirmation modal (SweetAlert)
    this.confirmationModal    = page.locator('.sweet-alert');
    this.confirmationTitle    = page.locator('.sweet-alert h2');
    this.confirmationBody     = page.locator('.sweet-alert p.lead');
    this.confirmationOkButton = page.locator('.sweet-alert button.confirm');
  }

  // ─── Form filling ────────────────────────────────────────────────────────────

  /**
   * Fill all checkout form fields from a data object.
   */
  async fillForm(data: CheckoutFormData): Promise<void> {
    await this.fill(this.nameInput, data.name);
    await this.fill(this.countryInput, data.country);
    await this.fill(this.cityInput, data.city);
    await this.fill(this.creditCardInput, data.creditCard);
    await this.fill(this.monthInput, data.month);
    await this.fill(this.yearInput, data.year);
  }

  // ─── Submission ──────────────────────────────────────────────────────────────

  /**
   * Click the "Purchase" button to submit the order.
   * Waits for the confirmation modal to appear.
   */
  async submitPurchase(): Promise<void> {
    await this.click(this.purchaseButton);
    await this.confirmationModal.waitFor({ state: 'visible', timeout: 15_000 });
  }

  // ─── Confirmation data ───────────────────────────────────────────────────────

  /**
   * Return the heading text from the confirmation modal
   * (expected: "Thank you for your purchase!").
   */
  async getConfirmationTitle(): Promise<string> {
    return this.getText(this.confirmationTitle);
  }

  /**
   * Return the full body text from the confirmation modal.
   * Includes amount, card number, name, and date.
   */
  async getConfirmationDetails(): Promise<string> {
    return this.getText(this.confirmationBody);
  }

  /**
   * Click "OK" to dismiss the confirmation modal.
   */
  async dismissConfirmation(): Promise<void> {
    await this.click(this.confirmationOkButton);
    await this.confirmationModal.waitFor({ state: 'hidden' });
  }
}
