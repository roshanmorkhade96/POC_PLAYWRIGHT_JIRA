import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { HeaderComponent } from './components/HeaderComponent';
import type { SortOption } from '@data/products';

export type { SortOption } from '@data/products';

/** What one product card shows, as read from the page. */
export interface InventoryItemDetails {
  name: string;
  description: string;
  /** Parsed from the "$xx.xx" label as a number, so values compare numerically. */
  price: number;
  /** Raw price label as displayed, e.g. "$15.99". */
  priceText: string;
}

export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';

  readonly header: HeaderComponent;
  readonly sortSelect: Locator;
  /** `<option>` elements of the sort dropdown. */
  readonly sortOptions: Locator;
  /** Label of the selected sort option, as rendered next to the dropdown. */
  readonly activeSortOption: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemDescriptions: Locator;
  readonly itemPrices: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.sortSelect = page.getByTestId('product-sort-container');
    this.sortOptions = this.sortSelect.getByRole('option');
    this.activeSortOption = page.getByTestId('active-option');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemDescriptions = page.getByTestId('inventory-item-desc');
    this.itemPrices = page.getByTestId('inventory-item-price');
  }

  /** Card for a single product, located by its visible name. */
  item(name: string): Locator {
    return this.items.filter({ has: this.page.getByTestId('inventory-item-name').getByText(name, { exact: true }) });
  }

  addToCartButton(name: string): Locator {
    return this.item(name).getByRole('button', { name: 'Add to cart' });
  }

  removeButton(name: string): Locator {
    return this.item(name).getByRole('button', { name: 'Remove' });
  }

  async addToCart(name: string): Promise<void> {
    await this.addToCartButton(name).click();
  }

  async removeFromCart(name: string): Promise<void> {
    await this.removeButton(name).click();
  }

  async openItem(name: string): Promise<void> {
    await this.item(name).getByTestId('inventory-item-name').click();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async getNames(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  async getPrices(): Promise<number[]> {
    const raw = await this.itemPrices.allTextContents();
    return raw.map(InventoryPage.parsePrice);
  }

  /** Name, description and price of every card, in the order they are displayed. */
  async getItemDetails(): Promise<InventoryItemDetails[]> {
    const cards = await this.items.all();
    return Promise.all(
      cards.map(async (card) => {
        const priceText = (await card.getByTestId('inventory-item-price').textContent())?.trim() ?? '';
        return {
          name: (await card.getByTestId('inventory-item-name').textContent())?.trim() ?? '',
          description: (await card.getByTestId('inventory-item-desc').textContent())?.trim() ?? '',
          price: InventoryPage.parsePrice(priceText),
          priceText,
        };
      }),
    );
  }

  /** "$15.99" -> 15.99. Returns NaN for anything that is not a price. */
  static parsePrice(text: string): number {
    return Number(text.replace('$', '').trim());
  }
}
