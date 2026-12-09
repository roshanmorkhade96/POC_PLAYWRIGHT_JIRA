import { test, expect } from '@fixtures';
import { users } from '@data/users';
import { catalog, products } from '@data/products';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('AUTH-01 standard user can log in', async ({ loginPage, inventoryPage }) => {
    await loginPage.loginAs(users.standard);

    await inventoryPage.expectLoaded();
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('AUTH-02 locked out user sees an error', async ({ loginPage }) => {
    await loginPage.loginAs(users.lockedOut);

    await expect(loginPage.errorMessage).toContainText('Sorry, this user has been locked out.');
  });

  test('AUTH-03 invalid credentials are rejected', async ({ loginPage }) => {
    await loginPage.loginAs(users.invalid);

    await expect(loginPage.errorMessage).toContainText('Username and password do not match');
  });

  test('AUTH-04 username is required', async ({ loginPage }) => {
    await loginPage.login('', users.standard.password);

    await expect(loginPage.errorMessage).toContainText('Username is required');
  });

  test('AUTH-05 user can log out', async ({ loggedIn, loginPage }) => {
    await loggedIn.header.logout();

    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.usernameInput).toHaveValue('');
    await expect(loginPage.passwordInput).toHaveValue('');
  });

  test('AUTH-06 shop page cannot be opened directly after logout', async ({ loggedIn, loginPage, inventoryPage }) => {
    await loggedIn.header.logout();
    await inventoryPage.goto();

    await loginPage.expectLoaded();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText(
      "Epic sadface: You can only access '/inventory.html' when you are logged in.",
    );
    await expect(inventoryPage.items).toHaveCount(0);
  });

  test('AUTH-07 user can log in again after logging out', async ({ loggedIn, loginPage, inventoryPage }) => {
    await loggedIn.header.logout();
    await loginPage.loginAs(users.standard);

    await inventoryPage.expectLoaded();
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(catalog.length);
    await expect(inventoryPage.item(products.backpack)).toBeVisible();
  });
});
