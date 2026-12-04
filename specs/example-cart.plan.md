# Cart — Test Plan

## Application overview
Swag Labs demo store. Logged-in users browse products on `/inventory.html`, add them to a cart and check out.

## Test scenarios

### 1. Cart management
**Seed:** `tests/seed.spec.ts`

#### 1.1 Adding items updates the cart badge
**Steps:**
1. Click "Add to cart" on "Sauce Labs Backpack"
2. Click "Add to cart" on "Sauce Labs Bike Light"

**Expected:** The cart badge in the header shows "2".

#### 1.2 Removing an item from the cart page
**Steps:**
1. Add "Sauce Labs Backpack" and "Sauce Labs Bike Light" to the cart
2. Open the cart
3. Click "Remove" on "Sauce Labs Backpack"

**Expected:** Only "Sauce Labs Bike Light" is listed; the badge shows "1".
