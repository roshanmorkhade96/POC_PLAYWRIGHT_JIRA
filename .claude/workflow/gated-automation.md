# Gated automation workflow

Shared procedure for `/new-requirement`, `/agentic-test` and `/heal-tests`. The **main thread** (you, not a
subagent) runs every gate: subagents cannot ask the user anything, so they only produce drafts and
proposals, and you stop for approval between them.

Never skip a gate, merge two gates into one question, or treat silence, an earlier approval, or a
subagent's report as approval. A gate is passed only by the user's answer to that gate's question.

## Step 0 — Clean baseline

1. Run `git status --porcelain`. The git **index** is the "last approved" state: `git diff` (working tree vs
   index) shows exactly what is waiting for review.
2. If there are unstaged changes or untracked files **outside** what this run will touch, ask the user
   (AskUserQuestion) whether to stage them as the baseline (`git add -A`) or stop. Do not stage silently.
3. Note today's date and the approver name: `git config user.name`, or "user" if unset.

## Gate 1 — Approve the plain-English test cases

Input: the change summary from the `test-case-writer` agent (new / changed / proposed-for-retirement cases,
plus open questions).

1. Show the user, per case: ID, title, priority, and the steps and expected results **in full** for new or
   changed cases. For changed cases show what changed. List the open questions from the agent.
2. AskUserQuestion — "Do you approve these test cases?":
   - **Approve all**
   - **Approve some** (the user names which IDs in "Other"/notes; the rest stay Draft)
   - **Request changes** (the user's notes go back to `test-case-writer`, then repeat Gate 1)
   - **Reject** (delete the new Draft cases, revert changed ones with `git checkout -- <file>`, stop)
3. On approval, **you** edit the case files: set `Status: Approved` and `Approved: <name>, <date>` for the
   approved IDs, and `Status: Deprecated` for approved retirements. The approval hook will show a
   confirmation prompt for this edit; that prompt is the hard gate, so expect it.
4. `git add test-cases/` — the approved cases are now the baseline.

## Gate 2 — Approve the automation plan (before any code is written)

1. Launch `playwright-test-generator` in **PLAN-ONLY mode** (see its "Modes" section) with the approved
   cases. It explores the live app and returns a proposed plan; it writes no files.
2. Check the plan yourself against `CLAUDE.md` (locator priority, no raw selectors in specs, fixtures).
   For every **changed** existing locator, run Grep to list every spec and page object that uses it.
3. Show the user the plan as tables:
   - **Specs:** case ID → spec file → test title(s) (each title starts with the case ID)
   - **New locators / methods:** page object → name → locator → why this locator (testid / role / text)
   - **Changed locators:** page object → name → old → new → evidence → other specs affected
   - **New page objects / fixtures / test data**
4. AskUserQuestion — "Approve this automation plan?": **Approve** / **Request changes** (re-plan with
   notes) / **Cancel** (stop; approved cases stay Approved for later).

## Build — implement exactly the approved plan

1. **Changed existing locators:** apply them yourself, in the main thread, exactly as approved. The approval
   hook asks for confirmation on each one; that prompt is expected.
2. Launch `playwright-test-generator` in **BUILD mode** with the approved plan, one agent per spec file.
   Run agents in parallel only when they touch different page objects; otherwise run them one after
   another, so two agents never edit the same file.
3. If a generator reports that it needed something outside the plan, do not accept that silently: add it
   to the Gate 3 review and call it out explicitly.

## Gate 3 — Review the code diff

1. Run `npm run typecheck`, `npx playwright test <spec files> --project=chromium` and `npm run cases:check`.
2. Show the user: `git status --short`, then `git diff --stat`, then the full `git diff` for
   `src/pages/**`, `src/fixtures/**` and `src/data/**`, plus the full text of every new spec file
   (untracked files do not appear in `git diff`). Then give the typecheck, test and cases:check results.
   Flag anything that was not in the approved plan.
3. AskUserQuestion — "Accept these code changes?":
   - **Accept** → continue to Gate 4 (if any test failed) or Finish
   - **Request changes** → apply the user's notes yourself or via the generator, then repeat Gate 3
   - **Reject and revert** → `git checkout -- <modified files>` and delete the new files this run created
     (list them first; never `git clean` the whole repo). Approved cases stay Approved.

## Gate 4 — Approve each fix (only if tests fail)

1. Launch `playwright-test-healer` (it is **propose-only**; it edits nothing) on the failing tests.
2. For each proposal show: test, root cause, category (`locator` / `test-logic` / `expected-value` /
   `app-defect`), file, old → new, evidence, other specs affected.
3. AskUserQuestion, one question per proposal (at most 4 per call): **Apply** / **Skip** /
   **Mark test.fixme with this explanation** / **It is an app defect, mark test.fail**.
   - `expected-value` changes mean the app behaves differently from the approved case. Say so plainly, and
     suggest updating the case (→ Needs-update → Gate 1) rather than quietly changing the assertion.
4. Apply the approved fixes yourself (the hook asks again for any locator change), re-run the affected
   specs **and every other spec that uses a changed page object**, and repeat Gate 4 for new failures.
   Stop after 3 rounds and report what is still failing.

## Finish

1. Set every case that now has a passing (or deliberately `fixme`/`fail`) test to `Status: Automated` and
   fill `Automated in:`. The approval hook asks you to confirm this edit.
2. `npm run typecheck` and `npm run cases:check` must pass.
3. `git add` the accepted files so they become the new baseline. Do **not** commit unless the user asks.
4. Report: requirement, cases (new / changed / retired, with IDs), spec files, page objects and locators
   added or changed, pass / fail / fixme counts, and anything still open.
