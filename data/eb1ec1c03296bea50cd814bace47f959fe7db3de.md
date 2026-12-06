# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api/transferFunds.spec.ts >> API: transfer between own accounts updates both balances and creates transactions
- Location: tests/api/transferFunds.spec.ts:5:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('#rightPanel').getByRole('heading').first()
Expected: "Welcome qa_621225956148"
Received: "Signing up is easy!"
Timeout:  10000ms

Call log:
  - Expect "toHaveText" locator('#rightPanel').getByRole('heading').first() with timeout 10000ms
  - waiting for locator('#rightPanel').getByRole('heading').first()
    24 × locator resolved to <h1 class="title">Signing up is easy!</h1>
       - unexpected value "Signing up is easy!"

```

```yaml
- heading "Signing up is easy!" [level=1]
```

# Test source

```ts
  1   | import { test as base, expect, Page } from '@playwright/test';
  2   | import BasePage from '../pages/basePage';
  3   | import LandingPage from '../pages/landingPage';
  4   | import RegisterPage, { UserData } from '../pages/registerPage';
  5   | import AccountsOverviewPage from '../pages/accountsOverviewPage';
  6   | import OpenAccountPage from '../pages/openAccountPage';
  7   | import TransferFundsPage from '../pages/transferFundsPage';
  8   | import registerData from '../data/registerPage.json';
  9   | import knownIssues from '../data/knownIssues.json';
  10  | 
  11  | type Account = {
  12  |     id: number;
  13  |     balance: number;
  14  | };
  15  | 
  16  | type ParabankFixtures = {
  17  |     newUser: UserData;
  18  |     registerPage: RegisterPage;
  19  |     registeredUser: UserData;
  20  |     signIn: UserData;
  21  |     accountsOverviewPage: AccountsOverviewPage;
  22  |     openAccountPage: OpenAccountPage;
  23  |     twoAccounts: { from: Account; to: Account };
  24  |     transferFundsPage: TransferFundsPage;
  25  |     otherCustomerAccount: Account;
  26  | };
  27  | 
  28  | function generateUser(): UserData {
  29  |     const uniqueId = `${Date.now() % 100000000}${Math.floor(Math.random() * 10000)}`;
  30  |     const { lastNamePrefix, usernamePrefix, ...user } = registerData.user;
  31  | 
  32  |     return {
  33  |         ...user,
  34  |         lastName: `${lastNamePrefix}${uniqueId}`,
  35  |         username: `${usernamePrefix}${uniqueId}`,
  36  |     };
  37  | }
  38  | 
  39  | async function openRegisterPage(page: Page): Promise<RegisterPage> {
  40  |     const landingPage = new LandingPage(page);
  41  |     await landingPage.open();
  42  |     await landingPage.clickElement(landingPage.registerLink);
  43  |     return new RegisterPage(page);
  44  | }
  45  | 
  46  | async function registerCustomer(page: Page): Promise<UserData> {
  47  |     const user = generateUser();
  48  |     const registerPage = await openRegisterPage(page);
  49  |     await registerPage.register(user);
> 50  |     await expect(registerPage.pageTitle).toHaveText(`${registerData.messages.welcomePrefix} ${user.username}`);
      |                                          ^ Error: expect(locator).toHaveText(expected) failed
  51  |     return user;
  52  | }
  53  | 
  54  | export const test = base.extend<ParabankFixtures>({
  55  |     newUser: async ({}, use) => {
  56  |         await use(generateUser());
  57  |     },
  58  | 
  59  |     registerPage: async ({ page }, use) => {
  60  |         await use(await openRegisterPage(page));
  61  |     },
  62  | 
  63  |     registeredUser: async ({ page }, use) => {
  64  |         const user = await registerCustomer(page);
  65  |         await new BasePage(page).openMenuLink('Log Out');
  66  |         await use(user);
  67  |     },
  68  | 
  69  |     signIn: async ({ page, registeredUser }, use) => {
  70  |         await new LandingPage(page).signIn(registeredUser.username, registeredUser.password);
  71  |         await use(registeredUser);
  72  |     },
  73  | 
  74  |     accountsOverviewPage: async ({ page, signIn }, use) => {
  75  |         void signIn;
  76  |         await use(new AccountsOverviewPage(page));
  77  |     },
  78  | 
  79  |     openAccountPage: async ({ page, signIn }, use) => {
  80  |         void signIn;
  81  |         const openAccountPage = new OpenAccountPage(page);
  82  |         await openAccountPage.open();
  83  |         await use(openAccountPage);
  84  |     },
  85  | 
  86  |     twoAccounts: async ({ openAccountPage, accountsOverviewPage }, use) => {
  87  |         await openAccountPage.openAccount('CHECKING');
  88  |         const toId = await openAccountPage.getNewAccountId();
  89  | 
  90  |         await accountsOverviewPage.open();
  91  |         const fromId = await accountsOverviewPage.getFirstAccountId();
  92  | 
  93  |         await use({
  94  |             from: { id: fromId, balance: await accountsOverviewPage.getBalance(fromId) },
  95  |             to: { id: toId, balance: await accountsOverviewPage.getBalance(toId) },
  96  |         });
  97  |     },
  98  | 
  99  |     transferFundsPage: async ({ page, twoAccounts }, use) => {
  100 |         void twoAccounts;
  101 |         const transferFundsPage = new TransferFundsPage(page);
  102 |         await transferFundsPage.open();
  103 |         await use(transferFundsPage);
  104 |     },
  105 | 
  106 |     otherCustomerAccount: async ({ browser, baseURL }, use) => {
  107 |         const context = await browser.newContext({ baseURL });
  108 |         const page = await context.newPage();
  109 |         await registerCustomer(page);
  110 | 
  111 |         const accountsOverviewPage = new AccountsOverviewPage(page);
  112 |         await accountsOverviewPage.open();
  113 |         const id = await accountsOverviewPage.getFirstAccountId();
  114 |         const balance = await accountsOverviewPage.getBalance(id);
  115 | 
  116 |         await context.close();
  117 |         await use({ id, balance });
  118 |     },
  119 | });
  120 | 
  121 | export { expect, knownIssues };
```