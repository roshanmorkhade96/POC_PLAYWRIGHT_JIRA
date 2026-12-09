# KAN-4 — Logout via menu

- **Source:** Jira https://roshan-morkhade.atlassian.net/browse/KAN-4
- **Snapshot taken:** 2026-12-08
- **Type / status / priority:** Feature / To Do / Medium
- **Labels:** automate
- **Jira last updated:** 2026-12-08T17:36:19.848+0530

## Description (as written in Jira)

As a shopper I can log out from the menu, and after logging out I can no longer see the shop pages.

Acceptance criteria:
# Given I am logged in on the Products page, when I open the menu (burger button, top left) and click "Logout", then I am back on the login page with empty Username and Password fields.
# After logging out, if I open the Products page address (/inventory.html) directly, I stay on the login page and see the error "Epic sadface: You can only access '/inventory.html' when you are logged in."
# After logging out, I can log in again with the same user and I land on the Products page.
