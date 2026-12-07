/**
 * `setup` project: signs in once per user and saves the session to .auth/<username>.json.
 * The `loggedIn` fixture re-uses it instead of filling the login form in every test, and falls back to the
 * form when the saved session is missing or about to expire. Not a test case: no case ID needed.
 */
import { test as setup, authFile } from '@fixtures';
import { sessionUsers } from '@data/users';

for (const user of sessionUsers) {
  setup(`sign in as ${user.username}`, async ({ loginPage, inventoryPage, page }) => {
    await loginPage.goto();
    await loginPage.loginAs(user);
    await inventoryPage.expectLoaded();
    await page.context().storageState({ path: authFile(user) });
  });
}
