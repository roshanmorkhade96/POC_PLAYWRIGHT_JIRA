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
- **Requirement:** —
- **Automated in:** tests/checkout/checkout.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Leave the first name empty; enter a last name and postal code.
2. Click "Continue".

**Expected:**
- The error "First Name is required" is shown and checkout does not move on.

---

### CHK-03 — Last name is required
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** —
- **Automated in:** tests/checkout/checkout.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Leave the last name empty; enter a first name and postal code.
2. Click "Continue".

**Expected:**
- The error "Last Name is required" is shown and checkout does not move on.

---

### CHK-04 — Postal code is required
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** —
- **Automated in:** tests/checkout/checkout.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Leave the postal code empty; enter a first and last name.
2. Click "Continue".

**Expected:**
- The error "Postal Code is required" is shown and checkout does not move on.
