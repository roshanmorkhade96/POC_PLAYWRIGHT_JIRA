# Playwright + TypeScript — POM with agentic workflow

End-to-end test framework using the **Page Object Model** and Playwright's **Test Agents**
(planner → generator → healer) driven from Claude Code. Demo target: https://www.saucedemo.com.

## Setup
```bash
npm install
npx playwright install chromium firefox webkit
cp .env.example .env        # adjust BASE_URL / credentials if needed
# other environments: create .env.qa, .env.staging ... and run with TEST_ENV=qa npm test
npm test
```

## Structure
```
src/
  pages/            BasePage, LoginPage, InventoryPage, ProductDetailsPage, CartPage,
                    CheckoutInfo/Overview/CompletePage (+ components/Header)
  fixtures/         test.extend(...) — page objects as fixtures, `loggedIn`, and the `user` option
  data/             users, products, customer info
  utils/            shared helpers (money parsing)
tests/
  auth.setup.ts     `setup` project: signs in once per user, saves sessions to .auth/ for `loggedIn`
  seed.spec.ts      starting state for the agents
  auth/ inventory/ cart/ checkout/
test-cases/         plain-English test cases (source of truth), one file per feature
requirements/       requirement snapshots (docs, Jira issues) the cases come from
scripts/            cases:check + the shared case-catalog parser
.claude/agents/     test-case-writer, playwright-test-planner / -generator / -healer
.claude/commands/   /new-requirement, /agentic-test, /heal-tests
.claude/workflow/   gated-automation.md: the approval gates
.claude/hooks/      require-approved-cases.mjs + guard-shell-writes.mjs: enforce the gates (see .claude/settings.json)
.githooks/          pre-commit: typecheck + cases:check for every contributor (enabled by `npm install`)
.github/workflows/  quality-gates.yml (checks in CI) + on-demand / nightly runners (see "CI workflows")
.mcp.json           Playwright test MCP server used by the agents (started with `node`, works on any OS)
```

## A spec looks like this
```ts
import { test, expect } from '@fixtures';
import { products } from '@data/products';

test('adding items updates the cart badge', async ({ loggedIn }) => {
  await loggedIn.addToCart(products.backpack);
  await expect(loggedIn.header.cartBadge).toHaveText('1');
});
```

## Test cases in plain English
Every automated test belongs to a readable case in `test-cases/`, e.g. `test-cases/inventory/sorting.md`:

```markdown
### SORT-11 — Sort choice is not kept after reloading the page
- **Status:** Automated
...
**Steps:** 1. Choose "Price (high to low)". 2. Reload the page.
**Expected:** The sort menu is back to "Name (A to Z)".
```

The matching test's title starts with the ID: `test('SORT-11 sort choice is not kept after a page reload', ...)`.
Statuses: `Draft` → `Approved` → `Automated`, plus `Needs-update` (requirement changed) and `Deprecated`.
`npm run cases:check` cross-checks cases and tests.

## Agentic workflow, with an approval gate at every step
Open the project in Claude Code (approve the `playwright-test` MCP server when prompted), then:

| Command | Use it for |
|---|---|
| `/new-requirement requirements/REQ-03-guest-checkout.md` or `/new-requirement SHOP-431` | a new or changed requirement (file, Jira key, or pasted text) |
| `/agentic-test product details page` | covering a feature that has no written requirement |
| `/heal-tests tests/cart` or `/heal-tests SORT-03` | failing tests |

Each run stops for you at:

1. **Gate 1: test cases.** The `test-case-writer` agent drafts plain-English cases (Draft or Needs-update). You approve, request changes, or reject.
2. **Gate 2: automation plan.** Before any code is written you see the spec files, test titles, new locators and any changed locators, with every spec a change would affect.
3. **Gate 3: code diff.** `git diff` of the page objects, fixtures and data, plus the new specs, and the typecheck, test and cases:check results. You accept, request changes, or revert.
4. **Gate 4: fixes.** The healer only proposes. Each locator or test fix is applied after you approve it.

**Enforcement.** `.claude/hooks/require-approved-cases.mjs` runs before every file write:
- It blocks specs that use a case that isn't approved.
- It asks you before any case is approved, retired or deleted.
- It asks you before any existing locator in `src/pages/**` changes.

`.claude/hooks/guard-shell-writes.mjs` covers shell commands (Bash / PowerShell): it asks you before any command
that may change `tests/`, `test-cases/` or `src/pages/` (redirects, `sed -i`, `Set-Content`, `cp`/`mv`/`rm`,
`git checkout`/`restore`, inline scripts), so agents cannot get around the file-edit hook.

Those hooks only govern Claude. For people, `npm install` enables `.githooks/pre-commit` (typecheck +
cases:check before every commit), and `.github/workflows/quality-gates.yml` runs the same checks on every
push to `main` and every pull request.

### CI workflows

| Workflow | Trigger | What it runs |
|---|---|---|
| `quality-gates.yml` | push to `main`, every PR | typecheck, lint, format, cases:check, then all 4 browser projects |
| `runSmokeSuite.yml` | manual | cases by priority (default `High`) on a chosen project, or `all` |
| `runByFeature.yml` | manual | one feature folder: `auth`, `cart`, `checkout` or `inventory` |
| `runspecifictest.yml` | manual | by case IDs (`SORT-03, CART-01`), spec file(s), or a title pattern |
| `cron-release-checker.yml` | nightly 01:30 UTC, manual | full regression on all 4 browser projects |

The manual workflows (Actions tab → **Run workflow**) also take an optional `base_url` and `test_env`. All of
them call `_run-playwright.yml`, which runs one job per browser project, uploads the HTML report, JUnit XML
and traceability report, and adds the traceability report to the run summary.

The git index is the "last approved" baseline: accepting a gate runs `git add`. Nothing is committed unless you ask.

After upgrading Playwright, `npm run agents:init` regenerates the three `playwright-test-*` agent files. Afterwards, re-apply the repository sections at the end of each file: "Page Object Model", "Approval gates" (generator), "Propose-only mode" (healer), and "Project conventions" (planner). Also remove `Edit, MultiEdit, Write` from the healer's `tools:` line. `test-case-writer.md` is not touched by the upgrade. If it rewrites `.mcp.json` to use `npx`, restore the `node node_modules/@playwright/test/cli.js run-test-mcp-server` form (plain `npx` cannot be started by Claude Code on Windows; `cmd /c npx` only works on Windows).

## Scripts
| Script | What it does |
|---|---|
| `npm test` | all tests: Chromium, Firefox, WebKit, mobile Chrome (Pixel 7) |
| `npm run test:chromium` / `test:headed` / `test:ui` | narrower / visible / UI mode |
| `npm run test:smoke` | High-priority cases only, Chromium |
| `npm run test:priority -- High,Medium [options]` | tests whose case has that priority (read from `test-cases/`) |
| `npm run report` | open last HTML report |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | oxlint (type-aware) + CLAUDE.md rules: no raw selectors / `new XxxPage` in specs, no CSS/XPath in page objects, no `waitForTimeout` / `networkidle`, every promise awaited |
| `npm run format` / `format:check` | Prettier |
| `npm run cases:check` | every test maps to an approved case; lists cases still awaiting automation |

Every run also writes `reports/junit.xml` and `reports/traceability.md` (requirement → case → test → result per browser).
Lint uses oxlint, not ESLint: typescript-eslint does not support TypeScript 7, which this project uses.
