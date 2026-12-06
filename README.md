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

**Result:** Transfer Funds was tested as the most critical feature of a banking app. Transfers between own accounts work, but there are two serious bugs. The most critical: by changing the account number in the URL, a customer can see another customer's account, and with a small script in the browser console can take money from it. The second: a negative amount reverses the transfer and takes money from the target account; real banking apps do not accept a minus sign, not even when pasted. The other findings are about amount validation: zero, amounts above the balance and the same account are accepted, and invalid input shows only a generic error in the UI.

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

**Fixtures:** each fixture also opens its page, so the test continues from the moment the page is open and contains only the steps of the flow under test. Every test is independent, uses its own fixtures and starts with its own sign-in, so a problem is easier to locate in that one test. In this simple implementation, data that a test only needs as a precondition, and whose creation is not the flow under test (for example a second account), is created through the UI inside a fixture, not through the API.

**Test data**
- A function in the fixtures generates a unique user from the current time and a random number, so every test has its own customer and the tests are independent.
- Static test data is kept in JSON files in the `data/` folder.
- No cleanup: there is no access to the database, and ParaBank has no UI or API to delete a single customer. "Clean database" on the Admin page would delete the data of all users of the public demo. The public demo also seems to be cleaned automatically: after some time, a previously created user can no longer log in. In CI every run starts a new ParaBank container with a clean database.

**Environments:** one variable switches the whole suite – `TEST_ENV` = `public` (default) | `local` | `docker`. The URLs are in `data/environments.json`.

**Bugs and known issues:** each reported bug has a GitHub issue with the full report and screenshots, a line in FINDINGS.md and an automated test. The bugs are automated, so the check stays for the future: once a bug is fixed, the test becomes part of the regression suite. While the bugs exist, their tests are kept in a separate folder, `tests/bugs/`, so they can be run on their own without tags. They are marked with `test.fail()`, so Playwright expects them to fail: in the terminal they are marked ✘, but they are counted as passed and shown green in the report. The issue links are kept in `data/knownIssues.json` and shown in the HTML report next to each test. When a bug is fixed, the test is reported in red, which shows that it needs action: remove `test.fail()`, move the test to the folder of its page, remove "BUG-XX:" from the title and the issue annotation, so it looks like the other tests, close the issue and remove its link from `data/knownIssues.json`.

FINDINGS.md lists first the reported bugs, because they are the most important (Critical and High). The other findings were not reported as bugs to save time, but they were found during exploratory testing and the test case run, so they are listed to keep a record of them.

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
- The public demo was not usable on Friday evening and Saturday (4–5 Dec 2026): most pages returned errors and new accounts could not be created. This affected how the work was done until the ParaBank Docker image was found: running the app locally made it possible to analyse the application, find the bugs, write the test cases and then the E2E and API tests.
- On 6 Dec 2026, when the work was done, the public demo was available again: both bugs were reproduced there and the test cases were executed again to collect evidence.
- The E2E and API tests were also run in the pipeline against the public demo: on 6 Dec 2026 the run took 6 minutes instead of about 1, 4 tests failed and 3 were flaky (on registration and slow page loads), because the unstable shared environment sometimes makes tests fail. To save time, the tests were not adapted further to the public environment; the default CI run uses a fresh ParaBank container.
- Mobile was checked manually: ParaBank is not responsive (fixed-width layout), so there are no mobile test runs.
- ParaBank occasionally rejects a registration ("This username already exists") for a new, unique username, more often when several customers register at the same time. CI retries a failed test once, so such a case is shown as flaky in the report.

## With more time
- **Test data through the API:** a small API client to create accounts and read balances, so UI tests use the UI only for the flow under test and run faster.
- **CI strategy by tags and browsers:** tag the tests (`@smoke`, `@regression`), run `@smoke` on Chromium on every pull request for fast feedback, and add a scheduled nightly run of all tests on all browsers.
- **Docker Compose:** start ParaBank and the tests with one command, the same locally and in CI, instead of separate `docker run` steps.
- **Code quality:** ESLint with the Playwright plugin and a type-check step (`tsc --noEmit`) in CI.
- **More coverage:** Bill Pay and Request Loan.
