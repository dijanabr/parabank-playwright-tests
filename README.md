# ParaBank – QA Challenge

Manual test cases, Playwright E2E (UI) and API tests, and bug reports for the [ParaBank](https://parabank.parasoft.com/parabank/index.htm) demo banking application.

**Latest test report:** https://dijanabr.github.io/parabank-playwright-tests/

## Deliverables

| | Where |
| --- | --- |
| Test cases – Transfer Funds (12, executed manually) | [TEST_CASES.md](TEST_CASES.md) |
| Bug reports (2) | [GitHub Issues](../../issues) – #1, #2 |
| Other findings and a summary of the bugs | [FINDINGS.md](FINDINGS.md) |
| E2E (UI) tests (3) | `tests/ui/` |
| API test (1) | `tests/api/` |
| Tests that reproduce the reported bugs | `tests/bugs/` |

**Result:** the main Transfer Funds flow works, but the server does not validate transfers – it accepts transfers from another customer's account, negative and zero amounts, amounts above the balance and transfers to the same account.

## Automated tests

| Test | Checks |
| --- | --- |
| `ui/register.spec.ts` | A new customer registers and is logged in |
| `ui/openAccount.spec.ts` | A savings account is opened and listed in Accounts Overview |
| `ui/transferFunds.spec.ts` | A transfer between own accounts shows the right confirmation and changes both balances by exactly the amount |
| `api/transferFunds.spec.ts` | Create account → transfer → both balances and the Debit/Credit transactions, all through the REST API |
| `bugs/knownIssues.spec.ts` | BUG-01 and BUG-02, linked to their GitHub issues |

UI and bug tests run on Chromium, Firefox and WebKit; the API test runs on Chromium only, because the browser does not affect it.

## How to run

```bash
npm ci
npx playwright install
npm test                 # all tests on the public demo (default)
npm run test:local       # against ParaBank running locally in Docker
npm run test:api         # one group: test:ui, test:api, test:bugs
npm run report           # open the HTML report
```

## Approach

**Structure**
```
data/        Test data in JSON, one file per page + environments.json + knownIssues.json
pages/       Page objects – BasePage with shared helpers, one class per page
fixtures/    parabankFixtures.ts – test customers, sign-in, accounts and page objects
tests/       ui, api and bugs
```

**Locators:** `getByRole` for buttons, links and headings; form fields by ID because they have no `<label>`; table rows and cells by `tr`/`td`.

**Fixtures:** each test gets its page already open. A new customer is registered through the UI, logs out and signs in through the login form, so every test starts from a real sign-in. The Transfer Funds fixture also opens a second account first.

**Test data**
- A new customer per test with a unique username, so tests are independent, run in any order and work the same on every environment.
- Static values in JSON per page (`data/`).
- No cleanup: ParaBank has no API or UI to delete customers or accounts, and "Clean database" on the Admin page wipes the whole shared demo. In CI every run starts a new ParaBank container with a clean database.

**Environments:** one variable switches the whole suite – `TEST_ENV` = `public` (default) | `local` | `docker`. The URLs are in `data/environments.json`.

**Bugs and known issues:** each reported bug has a GitHub issue with the full report and screenshots, a line in FINDINGS.md and a test in `tests/bugs/` marked with `test.fail()`. The suite stays green while the bug exists and flags the test once it is fixed. The issue links are kept in `data/knownIssues.json` and shown in the HTML report. Smaller findings are listed in FINDINGS.md without issues.

## Extras: Docker, CI and report

- The tests run in Docker with the official Playwright image, the same locally and in CI.
- Every pull request and push to `main` starts a fresh ParaBank container and runs all tests. A manual run can target the public demo instead.
- `main` is protected: a pull request can be merged only when the tests pass.
- The HTML report of the latest run on `main` is published to GitHub Pages.

Run locally:
```bash
# ParaBank only
docker run -d --name parabank -p 8080:8080 parasoft/parabank

# Tests in Docker, same as CI
docker network create qa
docker run -d --name parabank --network qa parasoft/parabank
docker build -t parabank-tests .
docker run --rm --ipc=host --network qa -e TEST_ENV=docker -v "${PWD}/playwright-report:/app/playwright-report" parabank-tests
```

## Notes
- The public demo returned HTTP 500 on most pages on 4–5 Dec 2026, so testing started on the official `parasoft/parabank` Docker image. The test cases were re-run and both bugs confirmed on the public demo on 6 Dec 2026.
- Mobile was checked manually: ParaBank is not responsive (fixed-width layout), so there are no mobile test runs.
- ParaBank occasionally rejects a registration ("This username already exists") for a new, unique username, more often when several customers register at the same time. CI retries a failed test once, so such a case is shown as flaky in the report.
- A manual CI run against the public demo is possible but not stable: on 6 Dec 2026 it took 6 minutes and 4 tests failed and 3 were flaky (on registration and slow page loads) because the shared demo is slow and under load. The default CI run uses a fresh ParaBank container.

## With more time
- **Test data through the API:** a small API client to create accounts and read balances, so UI tests use the UI only for the flow under test and run faster.
- **More stable locators:** agree with the developers on `data-testid` attributes for the form fields and the accounts table, then replace the ID and `tr`/`td` locators.
- **CI in a real project:** run the tests in the application's own pipeline against an environment built from each pull request: `@smoke` tests on Chromium on every pull request for fast feedback, the full suite on Chromium on merge to `main`, and a scheduled nightly run of all tests on all browsers, so a fresh report is ready when the team starts.
- **Docker Compose:** start ParaBank and the tests with one command, the same locally and in CI, instead of separate `docker run` steps.
- **Code quality:** ESLint with the Playwright plugin and a type-check step (`tsc --noEmit`) in CI.
- **More coverage:** Bill Pay and Request Loan.
