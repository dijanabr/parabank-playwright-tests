import { Locator, Page, expect } from '@playwright/test';
import BasePage from './basePage';

export default class TransferFundsPage extends BasePage {
    private amountInput: Locator;
    private fromAccountSelect: Locator;
    private toAccountSelect: Locator;
    private transferButton: Locator;
    public resultTitle: Locator;
    public amountResult: Locator;
    public fromAccountResult: Locator;
    public toAccountResult: Locator;
    public errorTitle: Locator;

    constructor(page: Page) {
        super(page);
        this.amountInput = page.locator('#amount');
        this.fromAccountSelect = page.locator('#fromAccountId');
        this.toAccountSelect = page.locator('#toAccountId');
        this.transferButton = page.getByRole('button', { name: 'Transfer' });
        this.resultTitle = page.locator('#showResult').getByRole('heading');
        this.amountResult = page.locator('#amountResult');
        this.fromAccountResult = page.locator('#fromAccountIdResult');
        this.toAccountResult = page.locator('#toAccountIdResult');
        this.errorTitle = page.locator('#showError').getByRole('heading');
    }

    public async open() {
        await this.openMenuLink('Transfer Funds');
    }

    public async transfer(amount: string, fromAccountId: number, toAccountId: number) {
        await expect(this.fromAccountSelect.locator('option')).not.toHaveCount(0);
        await this.fillValue(this.amountInput, amount);
        await this.fromAccountSelect.selectOption(String(fromAccountId));
        await this.toAccountSelect.selectOption(String(toAccountId));
        await this.clickElement(this.transferButton);
    }
}
