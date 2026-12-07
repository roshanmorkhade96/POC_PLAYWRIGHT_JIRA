import fs from 'node:fs';
import path from 'node:path';
import { test as base, expect, type BrowserContext } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage';
import { InventoryPage } from '@pages/InventoryPage';
import { CartPage } from '@pages/CartPage';
import { CheckoutInfoPage } from '@pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '@pages/CheckoutOverviewPage';
import { CheckoutCompletePage } from '@pages/CheckoutCompletePage';
import { ProductDetailsPage } from '@pages/ProductDetailsPage';
import { users, type User } from '@data/users';

type Options = {
  /** User that `loggedIn` signs in as. Override per file or describe: `test.use({ user: users.problem })`. */
  user: User;
};

type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productDetailsPage: ProductDetailsPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
  /** Signs in as `user` (standard user by default) and lands on the inventory page. */
  loggedIn: InventoryPage;
};

/** Where the `setup` project (tests/auth.setup.ts) saves the signed-in session of a user. */
export function authFile(user: User): string {
  return path.join(process.cwd(), '.auth', `${user.username}.json`);
}

/**
 * Re-uses the session saved by the `setup` project, so tests skip the login form.
 * Returns false when there is no saved session or it is about to expire (saucedemo's session cookie
 * lasts 10 minutes), e.g. on a long run or when a spec is run without its project dependencies.
 */
async function restoreSession(context: BrowserContext, user: User): Promise<boolean> {
  const file = authFile(user);
  if (!fs.existsSync(file)) return false;
  const { cookies } = JSON.parse(fs.readFileSync(file, 'utf8')) as {
    cookies: Parameters<BrowserContext['addCookies']>[0];
  };
  const validUntil = Date.now() / 1000 + 60;
  const fresh =
    cookies.length > 0 && cookies.every((c) => c.expires === undefined || c.expires === -1 || c.expires > validUntil);
  if (!fresh) return false;
  await context.addCookies(cookies);
  return true;
}

/**
 * Import `test` and `expect` from here — never from '@playwright/test' — in every spec.
 * Page objects are injected as fixtures so specs never call `new XxxPage(page)`.
 */
export const test = base.extend<Options & Pages>({
  user: [users.standard, { option: true }],

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  productDetailsPage: async ({ page }, use) => use(new ProductDetailsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),

  loggedIn: async ({ user, context, loginPage, inventoryPage }, use) => {
    if (await restoreSession(context, user)) {
      await inventoryPage.goto();
    } else {
      await loginPage.goto();
      await loginPage.loginAs(user);
    }
    await inventoryPage.expectLoaded();
    await use(inventoryPage);
  },
});

export { expect };
