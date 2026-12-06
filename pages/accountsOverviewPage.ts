import { Locator, Page } from '@playwright/test';
import BasePage from './basePage';

export default class AccountsOverviewPage extends BasePage {
    public accountsTable: Locator;
    public accountLinks: Locator;

    constructor(page: Page) {
        super(page);
        this.accountsTable = page.locator('#accountTable');
        this.accountLinks = this.accountsTable.getByRole('link');
    }

    public async open() {
        await this.openMenuLink('Accounts Overview');
    }

    public accountLink(accountId: number): Locator {
        return this.accountsTable.getByRole('link', { name: String(accountId), exact: true });
    }

    public async getFirstAccountId(): Promise<number> {
        return Number(await this.accountLinks.first().innerText());
    }

    // public async getBalance(accountId: number): Promise<number> {
    //     const row = this.accountsTable.getByRole('row').filter({ has: this.accountLink(accountId) });
    //     const balanceText = await row.getByRole('cell').nth(1).innerText();
    //     return Number(balanceText.replace(/[^0-9.-]/g, ''));
    // }

    public async getBalance(accountId: number): Promise<number> {
        const row = this.accountsTable.locator('tr').filter({ has: this.page.getByRole('link', { name: String(accountId), exact: true }) });
        const balanceText = await row.locator('td').nth(1).innerText();
        return Number(balanceText.replace(/[^0-9.-]/g, ''));
    }
}
