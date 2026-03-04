/**
 * testData.ts — centralised test data for the Demoblaze E2E suite.
 *
 * Keeping data separate from test logic makes it easy to maintain
 * and swap datasets (e.g. for different environments or locales).
 */

// ─── Types ────────────────────────────────────────────────────────────────────

/** Shape of the checkout form in the "Place Order" modal. */
export interface CheckoutFormData {
  name: string;
  country: string;
  city: string;
  creditCard: string;
  month: string;
  year: string;
}

/** Describes a product to add to the cart. */
export interface ProductData {
  name: string;
  /** Expected URL segment, e.g. "prod.html?idp_=1" */
  urlPattern: RegExp;
}

// ─── Products ─────────────────────────────────────────────────────────────────

/**
 * Two products used in the purchase-flow E2E test.
 * Both are always visible on the default home page without category filtering.
 */
export const PRODUCTS: [ProductData, ProductData] = [
  {
    name: 'Samsung galaxy s6',
    urlPattern: /prod\.html\?idp_=1/,
  },
  {
    name: 'Nokia lumia 1520',
    urlPattern: /prod\.html\?idp_=2/,
  },
];

// ─── Checkout form ────────────────────────────────────────────────────────────

/** Default customer data used when filling the "Place Order" form. */
export const CHECKOUT_DATA: CheckoutFormData = {
  name:       'Oscar Sanchez',
  country:    'Mexico',
  city:       'Guadalajara',
  creditCard: '4111111111111111',
  month:      '03',
  year:       '2026',
};

// ─── Expected strings ─────────────────────────────────────────────────────────

export const EXPECTED_ALERT_TEXT         = 'Product added';
export const EXPECTED_CONFIRMATION_TITLE = 'Thank you for your purchase!';
