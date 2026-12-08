# Playwright + TypeScript (POM) with agentic test workflow

App under test: https://www.saucedemo.com (configurable via `BASE_URL` in `.env`).

## Layout
- `src/pages/` — page objects (extend `BasePage`); shared widgets in `src/pages/components/`.
- `src/fixtures/index.ts` — extends `test` with one fixture per page object, plus `loggedIn` and the `user`
  option (`test.use({ user: users.problem })`). `loggedIn` re-uses sessions saved by `tests/auth.setup.ts`
  (the `setup` project) and falls back to the login form when none is saved or it is about to expire.
- `src/utils/` — shared helpers (e.g. `parseMoney`).
- `src/data/` — users, products, customer data.
- `tests/` — specs grouped by feature; `tests/seed.spec.ts` is the agents' starting state.
- `test-cases/` — **source of truth**: plain-English test cases with ID + status (Draft / Approved / Automated /
  Needs-update / Deprecated). Format in `test-cases/README.md`.
- `requirements/` — requirement snapshots (docs, Jira issues) the cases were written from.
- `.claude/agents/` — test-case-writer + Playwright planner / generator / healer (MCP server in `.mcp.json`).
- `.claude/workflow/gated-automation.md` — the approval gates every command follows.
- `.claude/hooks/require-approved-cases.mjs` — enforces the gates on file edits; `guard-shell-writes.mjs` asks
  before shell commands that may change `tests/`, `test-cases/` or `src/pages/` (both wired in `.claude/settings.json`).
  Change guarded files with Edit/Write, not shell commands.
- `.githooks/pre-commit` + `.github/workflows/quality-gates.yml` — typecheck + cases:check for every contributor.

## Rules for specs and page objects
- Specs import `test`, `expect` from `@fixtures` only. No raw selectors, no `new XxxPage(page)` in specs.
- Locators are `readonly Locator` properties built in the page object's constructor.
- Locator priority: `getByTestId` (app uses `data-test`) > `getByRole` > `getByText`. No XPath, no CSS chains.
- Page objects expose actions; specs own assertions. `expectLoaded()` (URL check) is the only built-in assertion.
- No `waitForTimeout`, no `networkidle`. Rely on web-first assertions and auto-waiting.
- Each test is independent: start from `loggedIn` or `loginPage.goto()`.
- New page object → add a fixture for it in `src/fixtures/index.ts`.
- Every test title starts with its case ID (`'SORT-03 ...'`), and that case must be `Approved` or `Automated`.

## Approval rules (enforced by the hook)
- Nothing is automated until its plain-English case is **Approved** by a person (Gate 1).
- Agents never approve, retire or delete cases; any change into Approved / Automated / Deprecated asks the user.
- Changing or removing an **existing** locator in `src/pages/**` asks the user; adding new ones does not.
- The healer only proposes fixes; the main thread applies them after approval.
- The git index is the last approved state: review with `git diff`, accept with `git add`. Never commit
  unless asked; for a Jira-key run, Gate 5 ("Open PR") is that ask and Gate 6 ("Merge") approves the merge.
- Jira board: To Do → In Progress (Claude, at the start of `/new-requirement`) → In Review (PR opened) →
  Done (PR merged, only). The last two are moved by `jira-pr-status.yml`; test runs only comment.

## Commands
- `npm test` — all tests, all browsers · `npm run test:chromium` · `npm run test:ui` · `npm run report`
- `npm run typecheck` and `npm run lint` — must pass before finishing any change (`npm run format` fixes formatting).
- `npm run test:smoke` (High-priority cases, Chromium) · `npm run test:priority -- High,Medium`.
- Reports: `reports/traceability.md` (requirement → case → test → result) and `reports/junit.xml` after every run.
- Environments: `TEST_ENV=qa` reads `.env.qa` before `.env`.
- `npm run cases:check` — every test maps to an approved case; lists cases awaiting automation.
- CI (`.github/workflows/`): `quality-gates.yml` runs only the gates on push/PR (its e2e job runs only when
  started manually); manual `runSmokeSuite`, `runByFeature`, `runspecifictest`, `cron-release-checker`. All runners call the reusable `_run-playwright.yml`.
  `jira-pr-status.yml` moves the PR's Jira card (key from branch or title) to In Review on open, Done on merge.
- `npm run jira:move -- "<status>" <KEY>` — move a card by hand.

## Agentic workflow (gated)
- `/new-requirement <file | Jira key | text>` — requirement → cases (Gate 1) → plan (Gate 2) → code diff (Gate 3) → fixes (Gate 4)
  → open PR (Gate 5, card In Review) → merge after checks pass (Gate 6, card Done).
- `/agentic-test <feature>` — same gates, cases come from exploring the live app.
- `/heal-tests [spec | case ID]` — diagnose failures; each fix applied only after approval.
