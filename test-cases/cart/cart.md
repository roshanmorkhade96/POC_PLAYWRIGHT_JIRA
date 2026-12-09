# Cart

**Feature:** Adding products to the cart and managing it.
**Spec file:** `tests/cart/cart.spec.ts`
**Starting point for every case unless stated:** Logged in as the standard user, on the Products page, with an empty cart.

---

### CART-01 — Adding products updates the cart count
- **Status:** Automated
- **Priority:** High
- **Requirement:** —
- **Automated in:** tests/cart/cart.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Click "Add to cart" on "Sauce Labs Backpack".
2. Click "Add to cart" on "Sauce Labs Bike Light".

**Expected:**
- The cart icon in the header shows the number 2.

---

### CART-02 — Added products are listed in the cart
- **Status:** Automated
- **Priority:** High
- **Requirement:** —
- **Automated in:** tests/cart/cart.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Add "Sauce Labs Backpack" and "Sauce Labs Onesie" to the cart.
2. Click the cart icon.

**Expected:**
- The cart page opens.
- It lists exactly "Sauce Labs Backpack" and "Sauce Labs Onesie", in that order.

---

### CART-03 — Removing a product from the cart
- **Status:** Automated
- **Priority:** High
- **Requirement:** KAN-1
- **Automated in:** tests/cart/cart.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Add "Sauce Labs Backpack" and "Sauce Labs Bike Light" to the cart.
2. Open the cart.
3. Click "Remove" next to "Sauce Labs Backpack".

**Expected:**
- Only "Sauce Labs Bike Light" is left in the cart.
- The cart icon shows 1.

---

### CART-04 — Reset App State clears the cart
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** KAN-5
- **Automated in:** tests/cart/cart.spec.ts
- **Approved:** roshanmorkhade96, 2026-12-08

**Starting point:** Logged in as the standard user, on the Products page, with an empty cart.

**Steps:**
1. Click "Add to cart" on "Sauce Labs Backpack".
2. Check that the cart icon in the header shows the number 1.
3. Open the side menu (the menu button at the top left).
4. Click "Reset App State".
5. Click the cart icon.

**Expected:**
- After step 2, the cart icon shows 1.
- After step 4, the cart icon no longer shows a number.
- After step 5, the cart page ("Your Cart") opens and lists no products.
