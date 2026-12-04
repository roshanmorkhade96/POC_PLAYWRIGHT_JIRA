# Test cases (plain English)

This folder is the **source of truth** for what we test. Every automated test in `tests/` belongs to a
case here, and no case is automated until a person has approved it.

Cases are written for people, not for code: a manual tester or business analyst should be able to run
them by hand. No selectors, no code, no `data-test` names. Technical notes for automation go in the
"Notes for automation" section at the bottom of a file, never in the steps.

## Folder layout

One file per feature, grouped like `tests/`:

```
test-cases/
  auth/login.md          -> tests/auth/login.spec.ts
  cart/cart.md           -> tests/cart/cart.spec.ts
  checkout/checkout.md   -> tests/checkout/checkout.spec.ts
  inventory/sorting.md   -> tests/inventory/sorting.spec.ts
```

## Case format

Copy this block. The scripts parse the heading and the `Status` line, so keep their shape exactly.

```markdown
### SORT-03 — Sort products by price, low to high
- **Status:** Draft
- **Priority:** High
- **Requirement:** REQ-12
- **Automated in:** —
- **Approved:** —

**Starting point:** Logged in as a standard user, on the Products page.

**Steps:**
1. Choose "Price (low to high)" in the sort menu.

**Expected:**
- The cheapest product (Sauce Labs Onesie, $7.99) is first.
- Each price is the same as or higher than the one before it.
```

- **ID:** feature prefix + two digits (`AUTH-01`, `CART-02`, `CHK-03`, `SORT-11`). IDs are never reused.
  Prefixes in use: `AUTH`, `CART`, `CHK`, `SORT`. A new feature picks a new prefix.
- **Priority:** High / Medium / Low.
- **Requirement:** the requirement or Jira key the case came from (`REQ-12`, `SHOP-431`), or `—`.
- **Automated in:** spec file path once automated, otherwise `—`.
- **Approved:** `<name>, <YYYY-MM-DD>` once approved.

## Status lifecycle

| Status | Meaning | Who sets it |
|---|---|---|
| `Draft` | Written by the agent or a person, not reviewed yet | case-writer agent |
| `Approved` | Reviewed and accepted at **Gate 1**; may be automated | you, at the gate |
| `Automated` | Has a passing (or deliberately `test.fail` / `fixme`) test in `tests/` | workflow, after Gate 3 |
| `Needs-update` | The requirement changed; the test may be out of date | case-writer agent on a changed requirement |
| `Deprecated` | No longer applies; its test should be removed | you, at the gate |

Only `Approved` and `Automated` cases may appear in a spec. A hook
(`.claude/hooks/require-approved-cases.mjs`) blocks any agent edit to `tests/**/*.spec.ts` that refers to a
case in any other status, or to an ID that does not exist.

## Linking cases to tests

Each Playwright test title starts with its case ID:

```ts
test('SORT-11 sort choice is not kept after a page reload', async ({ loggedIn }) => { ... });
```

One case may map to several tests (for example one test per sort option). Run `npm run cases:check` to list
approved cases with no test, tests with no case, and `Automated` cases whose test is missing.
