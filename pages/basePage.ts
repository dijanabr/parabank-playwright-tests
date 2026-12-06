import { Locator, Page } from '@playwright/test';

export default class BasePage {
    public page: Page;
    public pageTitle: Locator;

    constructor(page: Page) {
        this.page = page;
        this.pageTitle = page.locator('#rightPanel').getByRole('heading').first();
    }

    public async navigateTo(url: string) {
        await this.page.goto(url);
    }

    public async reloadPage() {
        await this.page.reload();
    }

    public async clickElement(element: Locator) {
        await element.click();
    }

    public async fillValue(element: Locator, value: string) {
        await element.fill(value);
    }

    public async openMenuLink(name: string) {
        await this.clickElement(this.page.locator('#leftPanel').getByRole('link', { name, exact: true }));
    }
}
