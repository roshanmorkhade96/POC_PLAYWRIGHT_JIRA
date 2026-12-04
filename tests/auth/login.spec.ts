import { test, expect } from '@fixtures';
import { users } from '@data/users';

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
  });
});
