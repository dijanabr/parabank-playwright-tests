# Test Cases – Transfer Funds

**Feature:** Transfer Funds – a logged-in customer moves money between their own accounts.
**Application:** ParaBank – https://parabank.parasoft.com/parabank/
**Why this feature:** it is the core money flow of a bank; a defect here directly affects customer balances and data integrity.

**Common preconditions (all test cases):** the customer is registered and logged in and has at least two accounts (A and B).

## Execution summary

Executed manually on the public demo (https://parabank.parasoft.com/parabank/) on 6 Dec 2026, Chrome 157.0.8103.79, Windows 11 Enterprise, with accounts A = 16452 and B = 16563 of a test customer (start: $415.50 and $100.00). First run on the local Docker instance on 5 Dec 2026, when the public demo returned HTTP 500. TC-07 and TC-12 evidence comes from the bug reproductions in issues #2 and #1.

| ID | Title | Priority | Type | Status | Bug | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| TC-01 | Successful transfer between two own accounts | High | Positive | Pass | | [tc-01.png](docs/evidence/tc-01.png) |
| TC-02 | Balances are updated after a transfer | High | Positive | Pass | | [tc-02.png](docs/evidence/tc-02.png) |
| TC-03 | Transfer appears in the activity of both accounts | High | Positive | Pass | | [tc-03.png](docs/evidence/tc-03.png) |
| TC-04 | Transfer with a decimal amount | Medium | Positive | Pass | | [tc-04.png](docs/evidence/tc-04.png) |
| TC-05 | Empty amount | Medium | Negative | Fail | Other finding 4 | [tc-05.png](docs/evidence/tc-05.png) |
| TC-06 | Non-numeric amount | Medium | Negative | Fail | Other finding 4 | [tc-06.png](docs/evidence/tc-06.png) |
| TC-07 | Negative amount | High | Negative | Fail | BUG-02 | [tc-07.png](docs/evidence/tc-07.png) |
| TC-08 | Zero amount | Medium | Boundary | Fail | Other finding 3 | [tc-08.png](docs/evidence/tc-08.png) |
| TC-09 | Amount greater than the available balance | High | Negative | Fail | Other finding 1 | [tc-09.png](docs/evidence/tc-09.png) |
| TC-10 | Same account selected as source and destination | Medium | Negative | Fail | Other finding 2 | [tc-10.png](docs/evidence/tc-10.png) |
| TC-11 | Transfer page is not available without login | High | Negative | Fail | Other finding 5 | [tc-11.png](docs/evidence/tc-11.png) |
| TC-12 | Transfer from another customer's account is rejected | High | Negative / Security | Fail | BUG-01 | [tc-12.png](docs/evidence/tc-12.png) |

Status values: Pass · Fail · Blocked · Not run

---

## TC-01 – Successful transfer between two own accounts
**Priority:** High · **Type:** Positive
**Preconditions:** Account A has a balance of at least $50.
**Test data:** Amount = 50

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Click **Transfer Funds** in the left menu | The Transfer Funds page opens with the Amount field and the From account # and To account # lists |
| 2 | Enter `50` in **Amount** | 50 is shown in the field |
| 3 | Select account A in **From account #** and account B in **To account #** | Both accounts are selected |
| 4 | Click **Transfer** | "Transfer Complete!" is shown with "$50.00 has been transferred from account #A to account #B" |

**Actual result:** "Transfer Complete! $50.00 has been transferred from account #16452 to account #16563." – as expected.
**Status:** Pass

## TC-02 – Balances are updated after a transfer
**Priority:** High · **Type:** Positive
**Test data:** Amount = 50

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open **Accounts Overview** and note the balances of A and B | Both accounts and their balances are listed |
| 2 | Transfer 50 from A to B (steps of TC-01) | "Transfer Complete!" is shown |
| 3 | Open **Accounts Overview** again | A's balance is lower by exactly $50.00, B's balance is higher by exactly $50.00, and the total is unchanged |

**Actual result:** 16452 $415.50 → $365.50 and 16563 $100.00 → $150.00; the total stays $515.50 – as expected.
**Status:** Pass

## TC-03 – Transfer appears in the activity of both accounts
**Priority:** High · **Type:** Positive
**Test data:** Amount = 50

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Transfer 50 from A to B (steps of TC-01) | "Transfer Complete!" is shown |
| 2 | Open **Accounts Overview** and click account A | Account activity shows "Funds Transfer Sent", debit $50.00, today's date |
| 3 | Go back and click account B | Account activity shows "Funds Transfer Received", credit $50.00, today's date |

**Actual result:** Account 16452 shows "Funds Transfer Sent", debit $50.00, 12-06-2026; account 16563 shows "Funds Transfer Received", credit $50.00 – as expected.
**Status:** Pass

## TC-04 – Transfer with a decimal amount
**Priority:** Medium · **Type:** Positive
**Test data:** Amount = 10.55

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open **Transfer Funds**, enter `10.55`, select A and B | Values are shown |
| 2 | Click **Transfer** | "$10.55 has been transferred…" is shown |
| 3 | Open **Accounts Overview** | Both balances changed by exactly $10.55, without rounding |

**Actual result:** "$10.55 has been transferred from account #16452 to account #16563". Balances: 16452 $365.50 → $354.95, 16563 $150.00 → $160.55 – exact, no rounding.
**Status:** Pass

## TC-05 – Empty amount
**Priority:** Medium · **Type:** Negative
**Test data:** Amount = (empty)

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open **Transfer Funds**, leave **Amount** empty, select A and B | The Amount field is empty |
| 2 | Click **Transfer** | A validation message is shown (e.g. "The amount cannot be empty.") and no transfer is made |
| 3 | Open **Accounts Overview** | Balances are unchanged |

**Actual result:** UI shows only "Error! An internal error has occurred and has been logged."; the API returns 400 "Required parameter 'amount' is not present." No transfer is made, but there is no field validation message.
**Status:** Fail – Other finding 4

## TC-06 – Non-numeric amount
**Priority:** Medium · **Type:** Negative
**Test data:** Amount = `abc`

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open **Transfer Funds**, enter `abc`, select A and B | `abc` is shown or the field does not accept letters |
| 2 | Click **Transfer** | A validation message asks for a valid number and no transfer is made |

**Actual result:** The field accepts letters; UI shows only the generic internal error; the API returns 400 "Failed to convert 'amount' with value: 'abc'". No transfer is made.
**Status:** Fail – Other finding 4

## TC-07 – Negative amount
**Priority:** High · **Type:** Negative
**Test data:** Amount = -50

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open **Accounts Overview** and note the balances of A and B | Balances are listed |
| 2 | Open **Transfer Funds**, enter `-50`, select A and B, click **Transfer** | The transfer is rejected with a validation message |
| 3 | Open **Accounts Overview** | Balances are unchanged |

**Actual result:** The transfer is accepted ("-$50.00 has been transferred from account #23889 to account #24000") and the balances change in the reverse direction: 23889 $415.50 → $465.50, 24000 $100.00 → $50.00. See issue #2.
**Status:** Fail – BUG-02

## TC-08 – Zero amount
**Priority:** Medium · **Type:** Boundary
**Test data:** Amount = 0

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open **Transfer Funds**, enter `0`, select A and B, click **Transfer** | The transfer is rejected ("amount must be greater than 0") |
| 2 | Open account A's activity | No $0.00 transaction is recorded |

**Actual result:** The transfer is accepted: "$0.00 has been transferred from account #16452 to account #16563"; API 200 "Successfully transferred $0 from account #16452 to account #16563".
**Status:** Fail – Other finding 3

## TC-09 – Amount greater than the available balance
**Priority:** High · **Type:** Negative / Boundary
**Test data:** Amount = A's balance + 1

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open **Accounts Overview** and note A's balance | Balance is listed |
| 2 | Open **Transfer Funds**, enter A's balance + 1, select A and B, click **Transfer** | The transfer is rejected with an "insufficient funds" message |
| 3 | Open **Accounts Overview** | Balances are unchanged; A's balance is not negative |

**Actual result:** $1000 transferred from 16452 with a balance of $354.95: the transfer is accepted and the balance becomes **-$645.05** (Available Amount $0.00); 16563 becomes $1160.55. No "insufficient funds" message.
**Status:** Fail – Other finding 1

## TC-10 – Same account selected as source and destination
**Priority:** Medium · **Type:** Negative
**Test data:** Amount = 50

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open **Transfer Funds**, enter `50`, select account A in both **From** and **To** | The same account cannot be selected in both lists, or a warning is shown |
| 2 | Click **Transfer** (if possible) | The transfer is rejected and no transaction is recorded |

**Actual result:** The transfer is accepted ("$50.00 has been transferred from account #16452 to account #16452"); API 200 "Successfully transferred $50 from account #16452 to account #16452". The balance does not change.
**Status:** Fail – Other finding 2 (see FINDINGS.md)

## TC-11 – Transfer page is not available without login
**Priority:** High · **Type:** Negative
**Preconditions:** The user is logged out.

| # | Step | Expected result |
| --- | --- | --- |
| 1 | Open `https://parabank.parasoft.com/parabank/transfer.htm` directly in the browser | The user is redirected to the login page or sees an error; the transfer form cannot be used |

**Actual result:** After Log Out, opening `transfer.htm` directly shows "Error! An internal error has occurred and has been logged." instead of the login page. The form is not usable; nothing is logged in the browser console.
**Status:** Fail – Other finding 5

## TC-12 – Transfer from another customer's account is rejected
**Priority:** High · **Type:** Negative / Security
**Preconditions:** Customer X (logged in) has account A; another customer Y has account C. X is not an owner of C.
**Test data:** Amount = 500

| # | Step | Expected result |
| --- | --- | --- |
| 1 | As customer X, open `activity.htm?id=C` directly in the browser | Access is denied; C's details and balance are not shown |
| 2 | As customer X, send the transfer request with `fromAccountId=C`, `toAccountId=A`, `amount=500` (DevTools Console or an API client using X's session) | The request is rejected with `403 Forbidden` |
| 3 | Log in as customer Y and check account C | Balance and activity are unchanged |

**Actual result:** Customer X sees C's details and balance; the transfer returns `200 OK` and moves $500 from C (balance $515.50 → $15.50) to A. Reproduced on the public demo on 6 Dec 2026: $500 moved from account 27885 to 23889 – see issue #1.
**Status:** Fail – BUG-01

---
**Automated coverage:** TC-01 and TC-02 → `tests/ui/transferFunds.spec.ts` · TC-02, TC-03 and TC-04 (data level, via API, decimal amount 25.50) → `tests/api/transferFunds.spec.ts` · TC-12 and TC-07 → `tests/bugs/` (BUG-01, BUG-02)
