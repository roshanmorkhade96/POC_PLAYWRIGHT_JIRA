import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Common behaviour shared by every page object.
 * Rule: page objects expose *intent* (methods) and *locators* (readonly props).
 * Assertions about business outcomes belong in specs, not here.
 */
export abstract class BasePage {
  /** Relative path of the page, resolved against `baseURL`. */
  protected abstract readonly path: string;

  readonly title: Locator;

  constructor(protected readonly page: Page) {
    this.title = page.getByTestId('title');
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  /** URL ends with this page's path, optionally followed by a query string (e.g. `?id=4`). */
  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${this.escape(this.path)}(\\?.*)?$`));
  }

  private escape(s: string): string {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
