import { test, expect } from '@fixtures';
import { customer } from '@data/checkout';
import { products } from '@data/products';

test.describe('Checkout', () => {
  test.beforeEach(async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart(products.backpack);
    await loggedIn.addToCart(products.fleeceJacket);
    await loggedIn.header.openCart();
    await cartPage.checkout();
  });

  test('CHK-01 completes an order end to end', async ({
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    await checkoutInfoPage.submit(customer);

    await checkoutOverviewPage.expectLoaded();
    await expect(checkoutOverviewPage.itemNames).toHaveText([products.backpack, products.fleeceJacket]);

    const [subtotal, tax, total] = await Promise.all([
      checkoutOverviewPage.getSubtotal(),
      checkoutOverviewPage.getTax(),
      checkoutOverviewPage.getTotal(),
    ]);
    expect(total).toBeCloseTo(subtotal + tax, 2);

    await checkoutOverviewPage.finish();

    await checkoutCompletePage.expectLoaded();
    await expect(checkoutCompletePage.completeHeader).toHaveText('Thank you for your order!');
  });

  const required = [
    { id: 'CHK-02', field: 'First Name', info: { lastName: customer.lastName, postalCode: customer.postalCode } },
    { id: 'CHK-03', field: 'Last Name', info: { firstName: customer.firstName, postalCode: customer.postalCode } },
    { id: 'CHK-04', field: 'Postal Code', info: { firstName: customer.firstName, lastName: customer.lastName } },
  ];

  for (const { id, field, info } of required) {
    test(`${id} ${field} is required`, async ({ checkoutInfoPage }) => {
      await checkoutInfoPage.submit(info);

      await expect(checkoutInfoPage.errorMessage).toContainText(`${field} is required`);
    });
  }
});
