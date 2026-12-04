# Product sorting: test plan

## Application overview
Swag Labs, `/inventory.html`. A logged-in user sees 6 products and a sort dropdown (`data-test="product-sort-container"`) with four options. The default is **Name (A to Z)**.

| Value | Label | Rule |
|---|---|---|
| `az` | Name (A to Z) | name ascending |
| `za` | Name (Z to A) | name descending |
| `lohi` | Price (low to high) | price ascending, numeric (`Number(text.replace('$','').trim())`) |
| `hilo` | Price (high to low) | price descending, numeric |

**What the live app does (checked 2026-12-04):**
- Bolt T-Shirt and Test.allTheThings() T-Shirt (Red) are both $15.99. The live app currently shows Bolt first in both price directions, but no secondary sort rule is documented, so the tests do **not** assert which of the two comes first.
- The chosen sort is not saved. It goes back to A-Z after a reload or when you come back from a product page.
- `problem_user` has a built-in defect: choosing a sort option does nothing.

**Seed:** `tests/seed.spec.ts` (standard_user, logged in). Automated in `tests/inventory/sorting.spec.ts`.

## Expected orders

| Sort | Order |
|---|---|
| A→Z | Backpack, Bike Light, Bolt T-Shirt, Fleece Jacket, Onesie, Test.allTheThings() (Red) |
| Z→A | Test.allTheThings() (Red), Onesie, Fleece Jacket, Bolt T-Shirt, Bike Light, Backpack |
| Low→High | Onesie $7.99, Bike Light $9.99, Bolt / Red $15.99 (either order), Backpack $29.99, Fleece $49.99 |
| High→Low | Fleece $49.99, Backpack $29.99, Bolt / Red $15.99 (either order), Bike Light $9.99, Onesie $7.99 |

## Positive cases
| ID | Case | Expected |
|---|---|---|
| TC-01 | Open inventory, change nothing | Dropdown value `az`, label "Name (A to Z)", A→Z order |
| TC-02 | Inspect the dropdown | Exactly 4 options, in the order of the table above |
| TC-03 | Choose each of the 4 options | Names match the exact expected order, prices match the catalog |
| TC-04 | Choose each price option | Every price parses as a number and the list is monotonic in the chosen direction |
| TC-08 | Choose each option | 6 cards; each has a known name, a non-empty description, a `$x.xx` price equal to the catalog price, and an enabled "Add to cart" button |
| TC-09 | Add Backpack, sort High→Low, add Onesie | Badge 1, then 2; Remove shows on the right cards; other cards still show "Add to cart" |
| TC-10 | Switch High→Low → Z→A → Low→High → Low→High again → A→Z | Each step shows the exact order; choosing the same option twice changes nothing; ends in the default order |

## Boundary and tie-breaker cases
| ID | Case | Expected |
|---|---|---|
| TC-05 | Low→High price labels | `$7.99, $9.99, $15.99, $15.99, $29.99, $49.99`, which is not string order (string order would put `$15.99` before `$7.99`) |
| TC-06 | Name sort with mixed prefixes | "Test.allTheThings()…" comes last in A→Z and first in Z→A (`T` > `S`) |
| TC-07 | Both price sorts: the $15.99 tie | Both shown at $15.99, next to each other, with cheaper or dearer items on the correct sides. Their order relative to each other is not asserted |
| — | Extremes | Cheapest ($7.99 Onesie) and most expensive ($49.99 Fleece) sit at opposite ends; covered by TC-03 |

## Negative cases
| ID | Case | Expected |
|---|---|---|
| TC-11 | Sort High→Low, then reload | Sort goes back to A→Z (the choice is not saved) |
| TC-12 | Open `/inventory.html` without logging in | Login error "You can only access '/inventory.html' when you are logged in"; no sort dropdown |
| TC-13 | `problem_user` chooses Z→A | Should reorder the list. It does not, a known defect, so the test is marked `test.fail()` and turns red if the defect is ever fixed |
