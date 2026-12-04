/**
 * Seed test for the Playwright agents (planner / generator / healer).
 * The agents run this test first to put the browser into a known starting state,
 * then explore or record from there. Keep it minimal and green.
 */
import { test, expect } from '@fixtures';

test.describe('Seed', () => {
  test('seed', async ({ loggedIn }) => {
    // Starting state: standard_user is logged in and on the inventory page.
    await expect(loggedIn.title).toHaveText('Products');
  });
});
