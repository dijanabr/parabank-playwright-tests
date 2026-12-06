# Findings

**Environment:** ParaBank local Docker instance (`parasoft/parabank`) on 5 Dec 2026 and the public demo (https://parabank.parasoft.com/parabank/) on 6 Dec 2026 · Chrome 157.0.8103.79 · Windows 11 Enterprise

> The public demo returned HTTP 500 on most pages on 4–5 Dec 2026, so testing started on the official ParaBank Docker image; both bugs were then confirmed on the public demo. All accounts used belong to test customers created for this purpose.

## Reported bugs

Full reports – preconditions, steps, actual and expected results, screenshots – are in the GitHub issues.

| Bug | Severity | Priority | Summary | Test case | Automated check |
| --- | --- | --- | --- | --- | --- |
| [BUG-01 – #1](https://github.com/dijanabr/parabank-playwright-tests/issues/1) | Critical | High | A logged-in customer can view and transfer money from another customer's account by changing the account number in the request (broken access control, OWASP A01). | TC-12 | `tests/bugs/knownIssues.spec.ts` – "BUG-01" |
| [BUG-02 – #2](https://github.com/dijanabr/parabank-playwright-tests/issues/2) | High | High | Transfer Funds accepts a negative amount and moves money in the reverse direction; the history records it as a Credit of -$50.00. | TC-07 | `tests/bugs/knownIssues.spec.ts` – "BUG-02" |

**Why these two:** Transfer Funds is the most critical and most risky feature of a banking system, and these two bugs are the most serious in it: in both, money moves the wrong way. BUG-01 means direct financial loss and exposure of customer data. BUG-02 shows there is no amount validation in the UI or the API, and combined with BUG-01 it could pull money from any account. The other findings are about validation and error messages, so they are listed without full reports.

## Other findings (not reported in full)

| # | Finding | Severity | Where |
| --- | --- | --- | --- |
| 1 | A transfer larger than the available balance is accepted: $1000 from an account with $354.95 leaves the balance at **-$645.05** (Available Amount $0.00), with no "insufficient funds" check – a defect unless overdraft is an intended product rule. | High | Transfer Funds (TC-09) |
| 2 | Transfer Funds allows transferring money from an account to the same account (`200 OK`). Both lists can show the same account, so it is easy to do by mistake: the confirmation says "Transfer Complete!" while the balance does not change. | Low | Transfer Funds (TC-10) |
| 3 | A transfer of $0.00 is accepted and recorded as a transaction. | Low | Transfer Funds (TC-08) |
| 4 | An empty or non-numeric amount is rejected by the API with a clear `400` message ("Required parameter 'amount' is not present." / "Failed to convert 'amount' with value: 'abc'"), but the UI shows only the generic "Error! An internal error has occurred and has been logged." and has no field validation. | Low | Transfer Funds (TC-05, TC-06) |
| 5 | Opening a protected page without a session (e.g. `transfer.htm` after Log Out) shows the generic "Error! An internal error has occurred and has been logged." instead of redirecting to the login page. The transfer form is not usable, so no data is exposed. | Low | Transfer Funds (TC-11) |
| 6 | Registration accepts a second customer with the same SSN and personal data as an existing one (e.g. usernames `dijanab` and `dijanaB`), so one person can have several customer records. | Medium | Register |
| 7 | When the accounts API fails, `showError()` throws `ReferenceError: error is not defined`, so the user gets no error message (reproduced on the public demo on 5 Dec 2026). | Medium | Open New Account |
| 8 | A new account shows a $515.50 balance with no transaction in its history, so the balance cannot be traced. | Medium | Account Activity |
| 9 | The transaction search API does not validate its input (impossible date `13-45-2026`, start date after end date, negative amount `-5` all return `200 []`) and returns an HTML error page instead of a JSON 404 for an unknown account ID. | Low | API: `/transactions/...`, `/accounts/{id}/transactions` |