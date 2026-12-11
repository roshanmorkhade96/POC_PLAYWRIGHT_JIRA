# Checkout

**Feature:** Placing an order from the cart.
**Spec file:** `tests/checkout/checkout.spec.ts`
**Starting point for every case unless stated:** Logged in as the standard user, with "Sauce Labs Backpack" and
"Sauce Labs Fleece Jacket" in the cart, on the "Your Information" step of checkout (cart → "Checkout").

---

### CHK-01 — Complete an order from start to finish
- **Status:** Automated
- **Priority:** High
- **Requirement:** —
- **Automated in:** tests/checkout/checkout.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Enter a first name, last name and postal code.
2. Click "Continue".
3. Review the order overview.
4. Click "Finish".

**Expected:**
- The overview lists "Sauce Labs Backpack" and "Sauce Labs Fleece Jacket".
- The total equals the item subtotal plus tax.
- After "Finish", the confirmation page says "Thank you for your order!".

---

### CHK-02 — First name is required
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** KAN-6
- **Automated in:** tests/checkout/checkout.spec.ts
- **Approved:** roshanmorkhade96, 2026-12-11

**Steps:**
1. Leave the first name empty; enter a last name and postal code.
2. Click "Continue".

**Expected:**
- The error "Error: First Name is required" is shown below the fields, with an X button beside it.
- Checkout does not move on: the page is still "Checkout: Your Information".

---

### CHK-03 — Last name is required
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** KAN-6
- **Automated in:** tests/checkout/checkout.spec.ts
- **Approved:** roshanmorkhade96, 2026-12-11

**Steps:**
1. Leave the last name empty; enter a first name and postal code.
2. Click "Continue".

**Expected:**
- The error "Error: Last Name is required" is shown below the fields, with an X button beside it.
- Checkout does not move on: the page is still "Checkout: Your Information".

---

### CHK-04 — Postal code is required
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** KAN-3
- **Automated in:** tests/checkout/checkout.spec.ts
- **Approved:** roshanmorkhade96, 2026-12-08

**Steps:**
1. Enter the first name "Anna" and the last name "Schmidt". Leave the postal code empty.
2. Click "Continue".

**Expected:**
- The error "Error: Postal Code is required" is shown below the fields, with an X button beside it.
- Checkout does not move on: the page is still "Checkout: Your Information".

---

### CHK-05 — Postal code error can be closed with the X button
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** KAN-3
- **Automated in:** tests/checkout/checkout.spec.ts
- **Approved:** roshanmorkhade96, 2026-12-08

**Steps:**
1. Enter the first name "Anna" and the last name "Schmidt". Leave the postal code empty.
2. Click "Continue". The error "Error: Postal Code is required" appears.
3. Click the X button on the error.

**Expected:**
- The error message disappears and no error is shown.
- The page is still "Checkout: Your Information".
- The first name "Anna" and last name "Schmidt" are still filled in.

---

### CHK-06 — Continue works after the postal code error is fixed
- **Status:** Automated
- **Priority:** High
- **Requirement:** KAN-3
- **Automated in:** tests/checkout/checkout.spec.ts
- **Approved:** roshanmorkhade96, 2026-12-08

**Steps:**
1. Enter the first name "Anna" and the last name "Schmidt". Leave the postal code empty.
2. Click "Continue". The error "Error: Postal Code is required" appears.
3. Enter the postal code "10115".
4. Click "Continue".

**Expected:**
- The "Checkout: Overview" page opens.
- The overview lists "Sauce Labs Backpack" and "Sauce Labs Fleece Jacket".

---

### CHK-07 — Continue works after closing the postal code error and entering a postal code
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** KAN-3
- **Automated in:** tests/checkout/checkout.spec.ts
- **Approved:** roshanmorkhade96, 2026-12-08

**Steps:**
1. Enter the first name "Anna" and the last name "Schmidt". Leave the postal code empty.
2. Click "Continue". The error "Error: Postal Code is required" appears.
3. Click the X button on the error.
4. Enter the postal code "10115".
5. Click "Continue".

**Expected:**
- The "Checkout: Overview" page opens.
