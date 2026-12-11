import { test, expect } from '@fixtures';
import { annaSchmidt, customer } from '@data/checkout';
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
  ];

  for (const { id, field, info } of required) {
    test(`${id} ${field} is required`, async ({ checkoutInfoPage }) => {
      await checkoutInfoPage.submit(info);

      await expect(checkoutInfoPage.errorMessage).toHaveText(`Error: ${field} is required`);
      await expect(checkoutInfoPage.dismissErrorButton).toBeVisible();
      await checkoutInfoPage.expectLoaded();
      await expect(checkoutInfoPage.title).toHaveText('Checkout: Your Information');
    });
  }

  const postalCodeError = 'Error: Postal Code is required';
  const namesOnly = { firstName: annaSchmidt.firstName, lastName: annaSchmidt.lastName };

  test('CHK-04 Postal Code is required', async ({ checkoutInfoPage }) => {
    await checkoutInfoPage.submit(namesOnly);

    await expect(checkoutInfoPage.errorMessage).toHaveText(postalCodeError);
    await expect(checkoutInfoPage.dismissErrorButton).toBeVisible();
    await checkoutInfoPage.expectLoaded();
    await expect(checkoutInfoPage.title).toHaveText('Checkout: Your Information');
  });

  test('CHK-05 postal code error can be closed with the X button', async ({ checkoutInfoPage }) => {
    await checkoutInfoPage.submit(namesOnly);
    await expect(checkoutInfoPage.errorMessage).toHaveText(postalCodeError);

    await checkoutInfoPage.dismissError();

    await expect(checkoutInfoPage.errorMessage).toHaveCount(0);
    await checkoutInfoPage.expectLoaded();
    await expect(checkoutInfoPage.title).toHaveText('Checkout: Your Information');
    await expect(checkoutInfoPage.firstNameInput).toHaveValue(annaSchmidt.firstName);
    await expect(checkoutInfoPage.lastNameInput).toHaveValue(annaSchmidt.lastName);
  });

  test('CHK-06 continue works after the postal code error is fixed', async ({
    checkoutInfoPage,
    checkoutOverviewPage,
  }) => {
    await checkoutInfoPage.submit(namesOnly);
    await expect(checkoutInfoPage.errorMessage).toHaveText(postalCodeError);

    await checkoutInfoPage.submit({ postalCode: annaSchmidt.postalCode });

    await checkoutOverviewPage.expectLoaded();
    await expect(checkoutOverviewPage.title).toHaveText('Checkout: Overview');
    await expect(checkoutOverviewPage.itemNames).toHaveText([products.backpack, products.fleeceJacket]);
  });

  test('CHK-07 continue works after closing the postal code error and entering a postal code', async ({
    checkoutInfoPage,
    checkoutOverviewPage,
  }) => {
    await checkoutInfoPage.submit(namesOnly);
    await expect(checkoutInfoPage.errorMessage).toHaveText(postalCodeError);

    await checkoutInfoPage.dismissError();
    await checkoutInfoPage.submit({ postalCode: annaSchmidt.postalCode });

    await checkoutOverviewPage.expectLoaded();
    await expect(checkoutOverviewPage.title).toHaveText('Checkout: Overview');
  });
});
