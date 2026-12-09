import { test, expect } from '@fixtures';
import { products } from '@data/products';

test.describe('Cart', () => {
  test('CART-01 adding items updates the cart badge', async ({ loggedIn }) => {
    await loggedIn.addToCart(products.backpack);
    await loggedIn.addToCart(products.bikeLight);

    await expect(loggedIn.header.cartBadge).toHaveText('2');
  });

  test('CART-02 added items appear in the cart', async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart(products.backpack);
    await loggedIn.addToCart(products.onesie);
    await loggedIn.header.openCart();

    await cartPage.expectLoaded();
    await expect(cartPage.itemNames).toHaveText([products.backpack, products.onesie]);
  });

  test('CART-03 removing an item from the cart', async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart(products.backpack);
    await loggedIn.addToCart(products.bikeLight);
    await loggedIn.header.openCart();

    await cartPage.remove(products.backpack);

    await expect(cartPage.itemNames).toHaveText([products.bikeLight]);
    await expect(cartPage.header.cartBadge).toHaveText('1');
  });

  test('CART-04 reset app state clears the cart', async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart(products.backpack);
    await expect(loggedIn.header.cartBadge).toHaveText('1');

    await loggedIn.header.resetAppState();
    await expect(loggedIn.header.cartBadge).toBeHidden();

    await loggedIn.header.openCart();
    await cartPage.expectLoaded();
    await expect(cartPage.items).toHaveCount(0);
  });
});
