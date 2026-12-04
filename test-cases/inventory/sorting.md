# Product sorting

**Feature:** Sorting the product list on the Products page.
**Spec file:** `tests/inventory/sorting.spec.ts`
**Starting point for every case unless stated:** Logged in as the standard user, on the Products page.

The sort menu has four options: Name (A to Z), Name (Z to A), Price (low to high), Price (high to low).
The six products and their prices:

| Product | Price |
|---|---|
| Sauce Labs Onesie | $7.99 |
| Sauce Labs Bike Light | $9.99 |
| Sauce Labs Bolt T-Shirt | $15.99 |
| Test.allTheThings() T-Shirt (Red) | $15.99 |
| Sauce Labs Backpack | $29.99 |
| Sauce Labs Fleece Jacket | $49.99 |

---

### SORT-01 — Products are sorted A to Z by default
- **Status:** Automated
- **Priority:** High
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Open the Products page and change nothing.

**Expected:**
- The sort menu shows "Name (A to Z)".
- Products are listed alphabetically: Backpack, Bike Light, Bolt T-Shirt, Fleece Jacket, Onesie, Test.allTheThings() T-Shirt (Red).

---

### SORT-02 — Sort menu offers exactly four options
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Open the sort menu.

**Expected:**
- It lists, in this order: Name (A to Z), Name (Z to A), Price (low to high), Price (high to low). Nothing else.

---

### SORT-03 — Each sort option gives the exact expected order
- **Status:** Automated
- **Priority:** High
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Choose each of the four sort options in turn.

**Expected:**
- The sort menu shows the chosen option.
- Products appear in the exact order for that option (see the table at the top), and every price matches the product.
- For the price sorts, the two $15.99 T-shirts may appear in either order.

---

### SORT-04 — Price sorts go steadily up or down
- **Status:** Automated
- **Priority:** High
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Choose "Price (low to high)", then separately "Price (high to low)".

**Expected:**
- Every price is a real amount.
- Low to high: each price is the same as or higher than the one before it. High to low: the same or lower.

---

### SORT-05 — Prices are sorted as amounts, not as text
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Choose "Price (low to high)".

**Expected:**
- Prices read $7.99, $9.99, $15.99, $15.99, $29.99, $49.99.
- $7.99 and $9.99 come before $15.99 (sorting as text would wrongly put $15.99 first).

---

### SORT-06 — "Test.allTheThings()" sorts after the "Sauce Labs" products
- **Status:** Automated
- **Priority:** Low
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Choose "Name (Z to A)".
2. Choose "Name (A to Z)".

**Expected:**
- Z to A: "Test.allTheThings() T-Shirt (Red)" is first.
- A to Z: it is last.

---

### SORT-07 — The two $15.99 products sit together in price sorts
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Choose "Price (low to high)", then separately "Price (high to low)".

**Expected:**
- Both $15.99 T-shirts are shown, next to each other.
- Every cheaper product is on one side of them and every dearer product on the other.
- Which of the two comes first is **not** checked: the app has no documented tie-break rule.

---

### SORT-08 — Product details are unchanged after sorting
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Choose each of the four sort options in turn.

**Expected:**
- There are always six product cards.
- Each card has a known product name, a description, a price in the form `$x.xx` that matches the product, and an "Add to cart" button that can be clicked.

---

### SORT-09 — Cart contents and buttons survive re-sorting
- **Status:** Automated
- **Priority:** High
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Add "Sauce Labs Backpack" to the cart.
2. Choose "Price (high to low)".
3. Add "Sauce Labs Onesie" to the cart.

**Expected:**
- After step 2 the cart icon still shows 1 and the Backpack card shows "Remove".
- After step 3 the cart icon shows 2 and the Onesie card shows "Remove".
- Products not added (for example Bike Light) still show "Add to cart".

---

### SORT-10 — Switching between options always gives the right order
- **Status:** Automated
- **Priority:** Medium
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Choose, in order: Price (high to low), Name (Z to A), Price (low to high), Price (low to high) again, Name (A to Z).

**Expected:**
- After each choice the list is in the correct order for that option.
- Choosing the same option twice changes nothing.
- The list ends in the default A to Z order.

---

### SORT-11 — Sort choice is not kept after reloading the page
- **Status:** Automated
- **Priority:** Low
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Steps:**
1. Choose "Price (high to low)".
2. Reload the page.

**Expected:**
- The sort menu is back to "Name (A to Z)" and the list is in A to Z order.

---

### SORT-12 — Products page needs a logged-in user
- **Status:** Automated
- **Priority:** High
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Starting point:** Logged out.

**Steps:**
1. Go straight to the Products page address (`/inventory.html`).

**Expected:**
- The login page shows an error saying you can only open that page when logged in.
- No sort menu is shown.

---

### SORT-13 — "problem_user" sorting (known app defect)
- **Status:** Automated
- **Priority:** Low
- **Requirement:** —
- **Automated in:** tests/inventory/sorting.spec.ts
- **Approved:** baseline (existing test), 2026-12-04

**Starting point:** Logged out.

**Steps:**
1. Log in as `problem_user`.
2. Choose "Name (Z to A)".

**Expected:**
- The list should be in Z to A order.
- **Known defect:** for this user the list does not change. The test is marked as an expected failure, so it
  will turn red (and needs review) if the defect is ever fixed.

---

## Notes for automation
- Checked against the live app on 2026-12-04. The live app currently shows Bolt T-Shirt before the Red
  T-Shirt in both price sorts, but this is not asserted (no documented tie-break rule).
- The sort choice is not saved; it resets after a reload or after coming back from a product page.
- Sort menu values: `az`, `za`, `lohi`, `hilo`. Expected orders live in `src/data/products.ts`.
