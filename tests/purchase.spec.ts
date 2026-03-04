import { test, expect } from '@playwright/test';
import { HomePage }      from '../pages/HomePage';
import { ProductPage }   from '../pages/ProductPage';
import { CartPage }      from '../pages/CartPage';
import { CheckoutModal } from '../pages/CheckoutModal';
import {
  PRODUCTS,
  CHECKOUT_DATA,
  EXPECTED_ALERT_TEXT,
  EXPECTED_CONFIRMATION_TITLE,
} from '../utils/testData';

/**
 * E2E Purchase Flow — Demoblaze.com
 *
 * Scenario:
 *   1. Open the home page.
 *   2. Add the first product to the cart.
 *   3. Return to the home page and add the second product to the cart.
 *   4. Navigate to the cart and verify both products are present.
 *   5. Open the "Place Order" modal and fill in the checkout form.
 *   6. Submit the purchase and verify the confirmation message.
 */
test.describe('Demoblaze — Purchase Flow', () => {
  // Page objects are created per test so state doesn't leak between specs
  let homePage:      HomePage;
  let productPage:   ProductPage;
  let cartPage:      CartPage;
  let checkoutModal: CheckoutModal;

  test.beforeEach(async ({ page }) => {
    homePage      = new HomePage(page);
    productPage   = new ProductPage(page);
    cartPage      = new CartPage(page);
    checkoutModal = new CheckoutModal(page);

    // Start each test from the home page
    await homePage.goto();
  });

  // ─── Main happy-path test ──────────────────────────────────────────────────

  test('should add two products, view cart, complete checkout and confirm purchase', async ({ page }) => {

    // ── Step 1: Add first product to cart ────────────────────────────────────
    await test.step(`Add "${PRODUCTS[0].name}" to cart`, async () => {
      await homePage.openProductByName(PRODUCTS[0].name);

      // Verify we are on the correct product page
      await productPage.assertUrl(PRODUCTS[0].urlPattern);

      const productName = await productPage.getProductName();
      expect(productName).toBe(PRODUCTS[0].name);

      // Add to cart and capture the browser alert
      const alertMessage = await productPage.addToCart();
      expect(alertMessage).toContain(EXPECTED_ALERT_TEXT);
    });

    // ── Step 2: Go back home and add second product ───────────────────────────
    await test.step(`Add "${PRODUCTS[1].name}" to cart`, async () => {
      await homePage.goto();
      await homePage.openProductByName(PRODUCTS[1].name);

      await productPage.assertUrl(PRODUCTS[1].urlPattern);

      const productName = await productPage.getProductName();
      expect(productName).toBe(PRODUCTS[1].name);

      const alertMessage = await productPage.addToCart();
      expect(alertMessage).toContain(EXPECTED_ALERT_TEXT);
    });

    // ── Step 3: Navigate to cart and verify both products ────────────────────
    await test.step('View cart and verify products', async () => {
      await homePage.goToCart();
      await cartPage.waitForCartToLoad();

      const itemCount = await cartPage.getCartItemCount();
      expect(itemCount).toBe(2);

      const productNames = await cartPage.getCartProductNames();
      expect(productNames).toContain(PRODUCTS[0].name);
      expect(productNames).toContain(PRODUCTS[1].name);

      // Total should be a non-empty numeric value
      const total = await cartPage.getTotalPrice();
      expect(total).toBeTruthy();
      expect(Number(total)).toBeGreaterThan(0);
    });

    // ── Step 4: Open "Place Order" modal ────────────────────────────────────
    await test.step('Open Place Order modal', async () => {
      await cartPage.openPlaceOrderModal();
      await checkoutModal.assertVisible(checkoutModal.modal);
    });

    // ── Step 5: Fill checkout form ───────────────────────────────────────────
    await test.step('Fill checkout form', async () => {
      await checkoutModal.fillForm(CHECKOUT_DATA);
    });

    // ── Step 6: Submit purchase and verify confirmation ──────────────────────
    await test.step('Submit purchase and verify confirmation', async () => {
      await checkoutModal.submitPurchase();

      // Assert confirmation heading
      const title = await checkoutModal.getConfirmationTitle();
      expect(title).toBe(EXPECTED_CONFIRMATION_TITLE);

      // Assert confirmation body contains customer name and card (last 4 digits)
      const details = await checkoutModal.getConfirmationDetails();
      expect(details).toContain(CHECKOUT_DATA.name);
      expect(details).toContain(CHECKOUT_DATA.creditCard.slice(-4));

      // Dismiss the confirmation modal
      await checkoutModal.dismissConfirmation();
      // The site stays on cart.html after purchase — no redirect assertion needed
    });
  });

  // ─── Isolated unit-level tests ─────────────────────────────────────────────

  test('home page loads and displays products', async () => {
    const names = await homePage.getVisibleProductNames();
    expect(names.length).toBeGreaterThan(0);
    expect(names).toContain(PRODUCTS[0].name);
    expect(names).toContain(PRODUCTS[1].name);
  });

  test('product page shows correct name and price', async () => {
    await homePage.openProductByName(PRODUCTS[0].name);
    const name  = await productPage.getProductName();
    const price = await productPage.getProductPrice();

    expect(name).toBe(PRODUCTS[0].name);
    expect(price).toMatch(/\$\d+/); // e.g. "$360 *includes tax"
  });

  test('cart page is accessible and shows Place Order button', async () => {
    await cartPage.goto();
    await cartPage.assertVisible(cartPage.placeOrderButton);
  });
});
