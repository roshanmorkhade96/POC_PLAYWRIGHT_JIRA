import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { requireMoney } from '@utils/money';

/** Checkout step two: order overview. */
export class CheckoutOverviewPage extends BasePage {
  protected readonly path = '/checkout-step-two.html';

  readonly itemNames: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;

  constructor(page: Page) {
    super(page);
    this.itemNames = page.getByTestId('inventory-item-name');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
  }

  async getSubtotal(): Promise<number> {
    return requireMoney(await this.subtotalLabel.textContent());
  }

  async getTax(): Promise<number> {
    return requireMoney(await this.taxLabel.textContent());
  }

  async getTotal(): Promise<number> {
    return requireMoney(await this.totalLabel.textContent());
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
