import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import type { CustomerInfo } from '@data/checkout';

/** Step one: customer information form. */
export class CheckoutInfoPage extends BasePage {
  protected readonly path = '/checkout-step-one.html';

  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.errorMessage = page.getByTestId('error');
  }

  async fill(info: Partial<CustomerInfo>): Promise<void> {
    if (info.firstName !== undefined) await this.firstNameInput.fill(info.firstName);
    if (info.lastName !== undefined) await this.lastNameInput.fill(info.lastName);
    if (info.postalCode !== undefined) await this.postalCodeInput.fill(info.postalCode);
  }

  async submit(info: Partial<CustomerInfo>): Promise<void> {
    await this.fill(info);
    await this.continueButton.click();
  }
}

/** Step two: order overview. */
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

  private static money(text: string | null): number {
    const m = text?.match(/\$([\d.]+)/);
    if (!m) throw new Error(`No amount in "${text}"`);
    return Number(m[1]);
  }

  async getSubtotal(): Promise<number> {
    return CheckoutOverviewPage.money(await this.subtotalLabel.textContent());
  }

  async getTax(): Promise<number> {
    return CheckoutOverviewPage.money(await this.taxLabel.textContent());
  }

  async getTotal(): Promise<number> {
    return CheckoutOverviewPage.money(await this.totalLabel.textContent());
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}

/** Final confirmation screen. */
export class CheckoutCompletePage extends BasePage {
  protected readonly path = '/checkout-complete.html';

  readonly completeHeader: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.completeHeader = page.getByTestId('complete-header');
    this.backHomeButton = page.getByTestId('back-to-products');
  }
}
