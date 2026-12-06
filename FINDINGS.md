# Findings

**Environment:** ParaBank, local Docker instance (`parasoft/parabank`) at http://localhost:8080/parabank/ · Chrome 157.0.8103.79 · Windows 11 Enterprise · tested on 5 Dec 2026

> The public demo (parabank.parasoft.com) returned HTTP 500 on most pages after login on 4–5 Dec 2026, so the bugs were reproduced on the official ParaBank Docker image. All accounts used belong to test customers created for this purpose. Server logs and the database are not accessible, so evidence is limited to screenshots, video, browser network/console logs and API responses.

---

## BUG-01 – A logged-in customer can view and transfer money from another customer's account

| Field | Value |
| --- | --- |
| Severity | Critical |
| Priority | High |
| Feature | Transfer Funds / Account Details |
| Type | Security – broken access control |
| Reproducible | Always |
| GitHub issue | #1 |
| Test case | TC-12 |
| Automated check | `tests/bugs/knownIssues.spec.ts` – "BUG-01" |

**Preconditions**
- Customer **Marija T** (customer ID 12656) has account **14010** with a balance of $515.50.
- Customer **Dijana B** has account **13566** and is logged in. She is not an owner of account 14010.

**Steps to reproduce**
1. Logged in as Dijana B, open `http://localhost:8080/parabank/activity.htm?id=14010`.
2. Open DevTools → Console and send the same request the Transfer Funds page sends:
   ```js
   fetch('/parabank/services_proxy/bank/transfer?fromAccountId=14010&toAccountId=13566&amount=500', { method: 'POST' })
     .then(r => r.text()).then(console.log)
   ```
3. Open `activity.htm?id=14010` again.
4. Log in as Marija T and open **Accounts Overview** and the account activity.

**Actual result**
- Step 1: Dijana B sees Marija T's **Account Details** page: account number, type, balance ($515.50) and activity. The API response behind the page (`GET …/accounts/14010`) contains `customerId: 12656`.
- Step 2: the response is `200 OK` – "Successfully transferred $500 from account #14010 to account #13566".
- Steps 3–4: Marija T's balance is now **$15.50**; $500 moved to Dijana B's account without Marija's action.

**Expected result**
- Step 1: access to an account that does not belong to the logged-in customer is denied (e.g. an error page or redirect, `403 Forbidden` from the API).
- Step 2: the transfer is rejected with `403 Forbidden` – the server must check that the source account belongs to the logged-in customer.
- No balance changes.

**Evidence**
- Screenshots: `docs/evidence/bug-01-other-account-details.png` (page + network response with `customerId: 12656`), `bug-01-console-transfer.png`, `bug-01-balance-after.png`, `bug-01-victim-activity.png`
- Video: `docs/evidence/bug-01.mp4`

**Impact**
Any logged-in customer can read other customers' account data and move their money only by changing the account number in the request. This is broken access control (OWASP Top 10 – A01) and the most serious type of defect for a bank: direct financial loss and exposure of customer data.

**Note**
The automated tests also call the REST API (`/services/bank/...`) without any login or token, and it creates accounts and transfers money. The API therefore has no authentication at all, which widens the same problem.

---

## BUG-02 – Transfer Funds accepts a negative amount and moves money in the reverse direction

| Field | Value |
| --- | --- |
| Severity | High |
| Priority | High |
| Feature | Transfer Funds |
| Type | Functional – input validation |
| Reproducible | Always |
| GitHub issue | #2 |
| Test case | TC-07 |
| Automated check | `tests/bugs/knownIssues.spec.ts` – "BUG-02" |

**Preconditions**
- A logged-in customer with two accounts (A = 13566, B = 13899).

**Steps to reproduce**
1. Open **Accounts Overview** and note the balances of A and B.
2. Open **Transfer Funds**.
3. Enter `-50` in **Amount**, select A in **From account #** and B in **To account #**.
4. Click **Transfer**.
5. Open **Accounts Overview** again.

**Actual result**
- The transfer is accepted: "Transfer Complete! -$50.00 has been transferred from account #13566 to account #13899."
- The balances change in the reverse direction: account A **increases** by $50.00 and account B **decreases** by $50.00.
- Account B's activity records the withdrawal as an incoming payment: "Funds Transfer Received", Type **Credit**, Amount **-$50.00** (transaction 15253), so the transaction history is misleading as well.
- The REST API behaves the same: a transfer with `amount=-50` returns `200 OK`.

**Expected result**
- The **Amount** field does not accept a minus sign – neither typed nor pasted (common behaviour in banking applications).
- The server also rejects a non-positive amount (e.g. `400 Bad Request` from the API), because UI validation alone can be bypassed by calling the API directly.
- No balance changes.

**Evidence**
- Screenshots: `docs/evidence/bug-02-balances-before.png`, `bug-02-confirmation.png`, `bug-02-balances-after.png`
- Network: `POST …/services_proxy/bank/transfer?fromAccountId=13566&toAccountId=13899&amount=-50` → `200 OK` (`docs/evidence/bug-02-network.png`)
- Video: `docs/evidence/bug-02.mp4`

**Impact**
There is no validation of the amount sign, neither in the UI nor in the API. A negative amount turns a payment *to* an account into a withdrawal *from* it, so the transfer moves money in the opposite direction from what the customer sees in the form. Combined with BUG-01, a negative amount could also be used to pull money from another customer's account.

---

## Other findings (not reported in full)

| # | Finding | Severity | Where |
| --- | --- | --- | --- |
| 1 | A transfer larger than the available balance is accepted: $1000 from an account with $915.50 leaves the balance at **-$84.50** (Available Amount $0.00), with no "insufficient funds" check. | High | Transfer Funds (TC-09) |
| 2 | Transfer Funds allows transferring money from an account to the same account (`200 OK`). Both lists can show the same account, so it is easy to do by mistake: the confirmation says "Transfer Complete!" while the balance does not change. | Medium | Transfer Funds (TC-10) |
| 3 | A transfer of $0.00 is accepted and recorded as a transaction. | Medium | Transfer Funds (TC-08) |
| 4 | An empty or non-numeric amount is rejected by the API with a clear `400` message ("Required parameter 'amount' is not present." / "Failed to convert 'amount' with value: 'abc'"), but the UI shows only the generic "Error! An internal error has occurred and has been logged." and has no field validation. | Medium | Transfer Funds (TC-05, TC-06) |
| 5 | Opening a protected page without a session (e.g. `transfer.htm` after Log Out) shows the generic "Error! An internal error has occurred and has been logged." instead of redirecting to the login page. The transfer form is not usable, so no data is exposed. | Medium | Transfer Funds (TC-11) |
| 6 | Registration accepts a username that differs from an existing one only by letter case (`dijanab` / `dijanaB`), creating a second customer with the same personal data. | Medium | Register |
| 7 | When the accounts API fails, `showError()` throws `ReferenceError: error is not defined`, so the user gets no error message (reproduced on the public demo on 5 Dec 2026). | Medium | Open New Account |
| 8 | A new account shows a $515.50 balance with no transaction in its history, so the balance cannot be traced. | Medium | Account Activity |
| 9 | The transaction search API does not validate its input (impossible date `13-45-2026`, start date after end date, negative amount `-5` all return `200 []`) and returns an HTML error page instead of a JSON 404 for an unknown account ID. | Low | API: `/transactions/...`, `/accounts/{id}/transactions` |
