# Requirements

Requirement text that test cases are written from. `/new-requirement` saves a snapshot here, so every case in
`test-cases/` can be traced to the exact wording it was based on.

| Source | File name | Requirement ID on the cases |
|---|---|---|
| Jira issue | `<KEY>-<slug>.md`, e.g. `SHOP-431-coupon-codes.md` (Jira URL and date at the top) | the Jira key, `SHOP-431` |
| Document or pasted text | `REQ-<NN>-<slug>.md`, e.g. `REQ-03-guest-checkout.md` | `REQ-03` |

Drop `.md`, `.txt`, `.docx` or `.pdf` files here and run `/new-requirement requirements/<file>`.
When a requirement changes, run the same command again: it shows what changed, marks affected cases
`Needs-update`, and sends them back through approval.
