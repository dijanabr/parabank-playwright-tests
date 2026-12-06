import { Locator, Page } from '@playwright/test';
import BasePage from './basePage';

export default class LandingPage extends BasePage {
    private usernameInput: Locator;
    private passwordInput: Locator;
    private logInButton: Locator;
    public registerLink: Locator;

    constructor(page: Page) {
        super(page);
        this.usernameInput = page.locator('input[name="username"]');
        this.passwordInput = page.locator('input[name="password"]');
        this.logInButton = page.getByRole('button', { name: 'Log In' });
        this.registerLink = page.locator('#leftPanel').getByRole('link', { name: 'Register', exact: true });
    }

    public async open() {
        await this.navigateTo('index.htm');
    }

    public async signIn(username: string, password: string) {
        await this.fillValue(this.usernameInput, username);
        await this.fillValue(this.passwordInput, password);
        await this.clickElement(this.logInButton);
    }
}
