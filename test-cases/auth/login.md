# Login

**Feature:** Signing in to and out of Swag Labs.
**Spec file:** `tests/auth/login.spec.ts`
**Starting point for every case unless stated:** Logged out, on the login page.

---

### AUTH-01 — Standard user can log in
- **Status:** Automated
- **Priority:** High
- **Requirement:** —
- **Automated in:** tests/auth/login.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Enter the standard user's username and password.
2. Click "Login".

**Expected:**
- The Products page opens.
- The page title reads "Products".

---

### AUTH-02 — Locked-out user cannot log in
- **Status:** Automated
- **Priority:** High
- **Requirement:** —
- **Automated in:** tests/auth/login.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Enter the username `locked_out_user` and the correct password.
2. Click "Login".

**Expected:**
- The user stays on the login page.
- The error "Sorry, this user has been locked out." is shown.

---

### AUTH-03 — Wrong username or password is rejected
- **Status:** Automated
- **Priority:** High
- **Requirement:** —
- **Automated in:** tests/auth/login.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Enter a username that does not exist and a wrong password.
2. Click "Login".

**Expected:**
- The error says the username and password do not match any user.

---

### AUTH-04 — Username is required
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** —
- **Automated in:** tests/auth/login.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Leave the username empty and enter a valid password.
2. Click "Login".

**Expected:**
- The error "Username is required" is shown.

---

### AUTH-05 — Logged-in user can log out
- **Status:** Automated
- **Priority:** High
- **Requirement:** KAN-4
- **Automated in:** tests/auth/login.spec.ts
- **Approved:** roshanmorkhade96, 2026-12-08

**Starting point:** Logged in as the standard user, on the Products page.

**Steps:**
1. Open the menu (top left).
2. Click "Logout".

**Expected:**
- The login page is shown again, with the "Login" button visible.
- The Username field is empty.
- The Password field is empty.

---

### AUTH-06 — Shop page cannot be opened directly after logout
- **Status:** Automated
- **Priority:** High
- **Requirement:** KAN-4
- **Automated in:** tests/auth/login.spec.ts
- **Approved:** roshanmorkhade96, 2026-12-08

**Starting point:** Logged in as the standard user, on the Products page.

**Steps:**
1. Open the menu (top left).
2. Click "Logout".
3. In the browser address bar, enter the Products page address directly: https://www.saucedemo.com/inventory.html

**Expected:**
- The login page is shown; the Products page is not shown.
- The error "Epic sadface: You can only access '/inventory.html' when you are logged in." is shown.
- No products are visible.

---

### AUTH-07 — User can log in again after logging out
- **Status:** Automated
- **Priority:** High
- **Requirement:** KAN-4
- **Automated in:** tests/auth/login.spec.ts
- **Approved:** roshanmorkhade96, 2026-12-08

**Starting point:** Logged in as the standard user, on the Products page.

**Steps:**
1. Open the menu (top left).
2. Click "Logout".
3. Enter the username `standard_user` and the password `secret_sauce`.
4. Click "Login".

**Expected:**
- The Products page opens.
- The page title reads "Products".
- The six products (for example "Sauce Labs Backpack") are listed.
