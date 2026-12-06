import { Locator, Page, expect } from '@playwright/test';
import BasePage from './basePage';

export default class OpenAccountPage extends BasePage {
    private accountTypeSelect: Locator;
    private fromAccountSelect: Locator;
    private openAccountButton: Locator;
    public resultTitle: Locator;
    private newAccountIdLink: Locator;

    constructor(page: Page) {
        super(page);
        this.accountTypeSelect = page.locator('#type');
        this.fromAccountSelect = page.locator('#fromAccountId');
        this.openAccountButton = page.getByRole('button', { name: 'Open New Account' });
        this.resultTitle = page.locator('#openAccountResult').getByRole('heading');
        this.newAccountIdLink = page.locator('#newAccountId');
    }

    public async open() {
        await this.openMenuLink('Open New Account');
    }

    public async openAccount(accountType: 'CHECKING' | 'SAVINGS') {
        await expect(this.fromAccountSelect.locator('option')).not.toHaveCount(0);
        await this.accountTypeSelect.selectOption({ label: accountType });
        await this.clickElement(this.openAccountButton);
    }

    public async getNewAccountId(): Promise<number> {
        await expect(this.newAccountIdLink).toHaveText(/^\d+$/);
        return Number(await this.newAccountIdLink.innerText());
    }
}
