import { test as base, expect, Page } from '@playwright/test';
import BasePage from '../pages/basePage';
import LandingPage from '../pages/landingPage';
import RegisterPage, { UserData } from '../pages/registerPage';
import AccountsOverviewPage from '../pages/accountsOverviewPage';
import OpenAccountPage from '../pages/openAccountPage';
import TransferFundsPage from '../pages/transferFundsPage';
import registerData from '../data/registerPage.json';
import knownIssues from '../data/knownIssues.json';

export type Account = {
    id: number;
    balance: number;
};

type pages = {
    newUser: UserData;
    landingPage: LandingPage;
    registerPage: RegisterPage;
    registeredUser: UserData;
    signIn: UserData;
    accountsOverviewPage: AccountsOverviewPage;
    openAccountPage: OpenAccountPage;
    twoAccounts: { from: Account; to: Account };
    transferFundsPage: TransferFundsPage;
    otherCustomerAccount: Account;
};

function generateUser(): UserData {
    const uniqueId = `${Date.now() % 100000000}${Math.floor(Math.random() * 10000)}`;
    const { lastNamePrefix, usernamePrefix, ...user } = registerData.user;

    return {
        ...user,
        lastName: `${lastNamePrefix}${uniqueId}`,
        username: `${usernamePrefix}${uniqueId}`,
    };
}

async function registerCustomer(page: Page): Promise<UserData> {
    const user = generateUser();
    const landingPage = new LandingPage(page);
    const registerPage = new RegisterPage(page);

    await landingPage.open();
    await landingPage.clickElement(landingPage.registerLink);
    await registerPage.register(user);
    await expect(registerPage.pageTitle).toHaveText(`${registerData.messages.welcomePrefix} ${user.username}`);

    return user;
}

async function getFirstAccount(page: Page): Promise<Account> {
    const accountsOverviewPage = new AccountsOverviewPage(page);
    await accountsOverviewPage.open();
    const id = await accountsOverviewPage.getFirstAccountId();

    return { id, balance: await accountsOverviewPage.getBalance(id) };
}

export const test = base.extend<pages>({
    newUser: async ({}, use) => {
        await use(generateUser());
    },

    landingPage: async ({ page }, use) => {
        const landingPage = new LandingPage(page);
        await landingPage.open();
        await use(landingPage);
    },

    registerPage: async ({ page, landingPage }, use) => {
        await landingPage.clickElement(landingPage.registerLink);
        await use(new RegisterPage(page));
    },

    registeredUser: async ({ page }, use) => {
        const user = await registerCustomer(page);
        await new BasePage(page).openMenuLink('Log Out');
        await use(user);
    },

    signIn: async ({ page, registeredUser }, use) => {
        const landingPage = new LandingPage(page);
        await landingPage.signIn(registeredUser.username, registeredUser.password);
        await use(registeredUser);
    },

    accountsOverviewPage: async ({ page, signIn }, use) => {
        void signIn;
        await use(new AccountsOverviewPage(page));
    },

    openAccountPage: async ({ page, signIn }, use) => {
        void signIn;
        const openAccountPage = new OpenAccountPage(page);
        await openAccountPage.open();
        await use(openAccountPage);
    },

    twoAccounts: async ({ page, signIn }, use) => {
        void signIn;
        const openAccountPage = new OpenAccountPage(page);
        await openAccountPage.open();
        await openAccountPage.openAccount('CHECKING');
        const toAccountId = await openAccountPage.getNewAccountId();

        const from = await getFirstAccount(page);
        const toBalance = await new AccountsOverviewPage(page).getBalance(toAccountId);
        await use({ from, to: { id: toAccountId, balance: toBalance } });
    },

    transferFundsPage: async ({ page, twoAccounts }, use) => {
        void twoAccounts;
        const transferFundsPage = new TransferFundsPage(page);
        await transferFundsPage.open();
        await use(transferFundsPage);
    },

    otherCustomerAccount: async ({ browser, baseURL }, use) => {
        const context = await browser.newContext({ baseURL });
        const page = await context.newPage();
        await registerCustomer(page);
        const account = await getFirstAccount(page);
        await context.close();
        await use(account);
    },
});

export { expect, knownIssues };
