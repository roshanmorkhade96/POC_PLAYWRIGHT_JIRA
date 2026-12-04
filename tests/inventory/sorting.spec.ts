import { test, expect } from '@fixtures';
import { products } from '@data/checkout';
import { users } from '@data/users';
import {
  catalog,
  defaultSort,
  expectedOrder,
  pricesFor,
  sortLabels,
  tiedPrice,
  tiedProducts,
  type SortOption,
} from '@data/products';
import type { InventoryPage } from '@pages/InventoryPage';

const allSorts = Object.keys(sortLabels) as SortOption[];
const priceSorts: { option: SortOption; direction: 1 | -1 }[] = [
  { option: 'lohi', direction: 1 },
  { option: 'hilo', direction: -1 },
];

const TIE_SLOT = `<tied at $${tiedPrice}>`;
const isTied = (name: string) => (tiedProducts as readonly string[]).includes(name);

/**
 * Order to compare for an option. For price sorts the two $15.99 products are
 * masked, so only their positions are checked, not which of the two comes
 * first: the app documents no secondary sort rule. `tied` still requires both.
 */
function comparableOrder(option: SortOption, names: readonly string[]) {
  if (!priceSorts.some((sort) => sort.option === option)) return { order: [...names] };
  return { order: names.map((name) => (isTied(name) ? TIE_SLOT : name)), tied: names.filter(isTied).sort() };
}

/** Web-first: retries until the list shows the expected order for `option`. */
async function expectOrder(inventory: InventoryPage, option: SortOption): Promise<void> {
  await expect
    .poll(async () => comparableOrder(option, await inventory.getNames()), {
      message: `product order for "${sortLabels[option]}"`,
    })
    .toEqual(comparableOrder(option, expectedOrder[option]));
}

test.describe('Product sorting', () => {
  test.describe('Default state', () => {
    test('SORT-01 defaults to Name (A to Z)', async ({ loggedIn }) => {
      await expect(loggedIn.sortSelect).toHaveValue(defaultSort);
      await expect(loggedIn.activeSortOption).toHaveText(sortLabels[defaultSort]);
      await expectOrder(loggedIn, defaultSort);
    });

    test('SORT-02 dropdown offers exactly the four sort options, in order', async ({ loggedIn }) => {
      await expect(loggedIn.sortOptions).toHaveText(Object.values(sortLabels));
    });
  });

  test.describe('Exact ordering', () => {
    for (const option of allSorts) {
      test(`SORT-03 "${sortLabels[option]}" orders names and prices exactly`, async ({ loggedIn }) => {
        await loggedIn.sortBy(option);

        await expect(loggedIn.activeSortOption).toHaveText(sortLabels[option]);
        // Web-first: retries until the list has re-rendered in the expected order.
        await expectOrder(loggedIn, option);
        expect(await loggedIn.getPrices()).toEqual(pricesFor(expectedOrder[option]));
      });
    }

    for (const { option, direction } of priceSorts) {
      test(`SORT-04 "${sortLabels[option]}" is numeric and monotonic`, async ({ loggedIn }) => {
        await loggedIn.sortBy(option);
        await expectOrder(loggedIn, option);

        const prices = await loggedIn.getPrices();
        prices.forEach((price) => expect(Number.isFinite(price), `price ${price} parses as a number`).toBe(true));
        for (let i = 1; i < prices.length; i++) {
          expect((prices[i] - prices[i - 1]) * direction, `price at index ${i} is in order`).toBeGreaterThanOrEqual(0);
        }
      });
    }

    test('SORT-05 price sort is numeric, not string order ($9.99 before $15.99)', async ({ loggedIn }) => {
      await loggedIn.sortBy('lohi');
      await expectOrder(loggedIn, 'lohi');

      const labels = await loggedIn.itemPrices.allTextContents();
      expect(labels).toEqual(['$7.99', '$9.99', '$15.99', '$15.99', '$29.99', '$49.99']);
      // Sorting the labels as strings would put "$15.99" before "$7.99"; the app must not do that.
      expect(labels).not.toEqual([...labels].sort());
    });

    test('SORT-06 names sort with the "Test.allTheThings()" item after every "Sauce Labs" item', async ({ loggedIn }) => {
      await loggedIn.sortBy('za');
      await expect(loggedIn.itemNames.first()).toHaveText(products.redTShirt);

      await loggedIn.sortBy('az');
      await expect(loggedIn.itemNames.last()).toHaveText(products.redTShirt);
    });
  });

  test.describe('Tied prices ($15.99)', () => {
    for (const { option, direction } of priceSorts) {
      test(`SORT-07 "${sortLabels[option]}" shows both $15.99 items side by side, between the right prices`, async ({
        loggedIn,
      }) => {
        await loggedIn.sortBy(option);
        await expectOrder(loggedIn, option);

        const items = await loggedIn.getItemDetails();
        const tied = items.filter((item) => item.price === tiedPrice);
        // Both present at $15.99; which comes first is not asserted (no documented tie-break rule).
        expect(tied.map((item) => item.name).sort()).toEqual([...tiedProducts].sort());

        const positions = tiedProducts.map((name) => items.findIndex((item) => item.name === name));
        const [first, last] = [Math.min(...positions), Math.max(...positions)];
        expect(last - first, 'tied items are adjacent').toBe(1);

        for (const item of items.slice(0, first)) {
          expect((tiedPrice - item.price) * direction, `"${item.name}" comes before the tie`).toBeGreaterThan(0);
        }
        for (const item of items.slice(last + 1)) {
          expect((item.price - tiedPrice) * direction, `"${item.name}" comes after the tie`).toBeGreaterThan(0);
        }
      });
    }
  });

  test.describe('Product details survive sorting', () => {
    for (const option of allSorts) {
      test(`SORT-08 "${sortLabels[option]}" keeps every card's name, description, price and Add to cart`, async ({
        loggedIn,
      }) => {
        await loggedIn.sortBy(option);
        await expectOrder(loggedIn, option);

        const items = await loggedIn.getItemDetails();
        expect(items).toHaveLength(catalog.length);

        for (const item of items) {
          const listed = catalog.find((p) => p.name === item.name);
          expect(listed, `"${item.name}" is a known product`).toBeDefined();
          expect(item.description, `"${item.name}" has a description`).not.toBe('');
          expect(item.priceText, `"${item.name}" price label`).toMatch(/^\$\d+\.\d{2}$/);
          expect(item.price, `"${item.name}" price matches the catalog`).toBe(listed?.price);
          await expect(loggedIn.addToCartButton(item.name)).toBeEnabled();
        }
      });
    }

    test('SORT-09 cart state is kept and buttons still target the right product after re-sorting', async ({
      loggedIn,
    }) => {
      await loggedIn.addToCart(products.backpack);
      await loggedIn.sortBy('hilo');
      await expectOrder(loggedIn, 'hilo');

      await expect(loggedIn.header.cartBadge).toHaveText('1');
      await expect(loggedIn.removeButton(products.backpack)).toBeVisible();

      await loggedIn.addToCart(products.onesie);
      await expect(loggedIn.header.cartBadge).toHaveText('2');
      await expect(loggedIn.removeButton(products.onesie)).toBeVisible();
      await expect(loggedIn.addToCartButton(products.bikeLight)).toBeVisible();
    });
  });

  test.describe('Switching and resetting', () => {
    test('SORT-10 switching through every option and back restores the default order', async ({ loggedIn }) => {
      for (const option of ['hilo', 'za', 'lohi', 'lohi', 'az'] as const) {
        await loggedIn.sortBy(option);
        await expectOrder(loggedIn, option);
      }
    });

    test('SORT-11 sort choice is not kept after a page reload', async ({ loggedIn, page }) => {
      await loggedIn.sortBy('hilo');
      await expectOrder(loggedIn, 'hilo');

      await page.reload();

      await expect(loggedIn.activeSortOption).toHaveText(sortLabels[defaultSort]);
      await expectOrder(loggedIn, defaultSort);
    });
  });

  test.describe('Negative', () => {
    test('SORT-12 the product list and sort dropdown need a logged-in user', async ({ inventoryPage, loginPage }) => {
      await inventoryPage.goto();

      await expect(loginPage.errorMessage).toHaveText(/can only access '\/inventory\.html' when you are logged in/);
      await expect(inventoryPage.sortSelect).toBeHidden();
    });

    test('SORT-13 problem_user: sorting should reorder the list (known app defect)', async ({
      loginPage,
      inventoryPage,
    }) => {
      test.fail(true, 'Swag Labs seeds a defect for problem_user: the sort dropdown does not reorder products.');
      await loginPage.goto();
      await loginPage.loginAs(users.problem);
      await inventoryPage.expectLoaded();

      await inventoryPage.sortBy('za');

      await expect(inventoryPage.itemNames).toHaveText([...expectedOrder.za], { timeout: 3_000 });
    });
  });
});
