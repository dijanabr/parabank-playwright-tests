import { test as base, expect, Page } from '@playwright/test';
import BasePage from '../pages/basePage';
import LandingPage from '../pages/landingPage';
import RegisterPage, { UserData } from '../pages/registerPage';
import AccountsOverviewPage from '../pages/accountsOverviewPage';
import OpenAccountPage from '../pages/openAccountPage';
import TransferFundsPage from '../pages/transferFundsPage';
import registerData from '../data/registerPage.json';
import knownIssues from '../data/knownIssues.json';

type Account = {
    id: number;
    balance: number;
};

type ParabankFixtures = {
    newUser: UserData;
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

async function openRegisterPage(page: Page): Promise<RegisterPage> {
    const landingPage = new LandingPage(page);
    await landingPage.open();
    await landingPage.clickElement(landingPage.registerLink);
    return new RegisterPage(page);
}

async function registerCustomer(page: Page): Promise<UserData> {
    const user = generateUser();
    const registerPage = await openRegisterPage(page);
    await registerPage.register(user);
    await expect(registerPage.pageTitle).toHaveText(`${registerData.messages.welcomePrefix} ${user.username}`);
    return user;
}

export const test = base.extend<ParabankFixtures>({
    newUser: async ({}, use) => {
        await use(generateUser());
    },

    registerPage: async ({ page }, use) => {
        await use(await openRegisterPage(page));
    },

    registeredUser: async ({ page }, use) => {
        const user = await registerCustomer(page);
        await new BasePage(page).openMenuLink('Log Out');
        await use(user);
    },

    signIn: async ({ page, registeredUser }, use) => {
        await new LandingPage(page).signIn(registeredUser.username, registeredUser.password);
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

    twoAccounts: async ({ openAccountPage, accountsOverviewPage }, use) => {
        await openAccountPage.openAccount('CHECKING');
        const toId = await openAccountPage.getNewAccountId();

        await accountsOverviewPage.open();
        const fromId = await accountsOverviewPage.getFirstAccountId();

        await use({
            from: { id: fromId, balance: await accountsOverviewPage.getBalance(fromId) },
            to: { id: toId, balance: await accountsOverviewPage.getBalance(toId) },
        });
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

        const accountsOverviewPage = new AccountsOverviewPage(page);
        await accountsOverviewPage.open();
        const id = await accountsOverviewPage.getFirstAccountId();
        const balance = await accountsOverviewPage.getBalance(id);

        await context.close();
        await use({ id, balance });
    },
});

export { expect, knownIssues };