import type { Locator, Page } from '@playwright/test';
import BasePage from './basePage';

export type UserData = {
    firstName: string;
    lastName: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
    ssn: string;
    username: string;
    password: string;
};

export default class RegisterPage extends BasePage {
    private firstNameInput: Locator;
    private lastNameInput: Locator;
    private streetInput: Locator;
    private cityInput: Locator;
    private stateInput: Locator;
    private zipCodeInput: Locator;
    private phoneInput: Locator;
    private ssnInput: Locator;
    private usernameInput: Locator;
    private passwordInput: Locator;
    private confirmPasswordInput: Locator;
    private registerButton: Locator;
    public successMessage: Locator;

    constructor(page: Page) {
        super(page);
        this.firstNameInput = page.locator('[id="customer.firstName"]');
        this.lastNameInput = page.locator('[id="customer.lastName"]');
        this.streetInput = page.locator('[id="customer.address.street"]');
        this.cityInput = page.locator('[id="customer.address.city"]');
        this.stateInput = page.locator('[id="customer.address.state"]');
        this.zipCodeInput = page.locator('[id="customer.address.zipCode"]');
        this.phoneInput = page.locator('[id="customer.phoneNumber"]');
        this.ssnInput = page.locator('[id="customer.ssn"]');
        this.usernameInput = page.locator('[id="customer.username"]');
        this.passwordInput = page.locator('[id="customer.password"]');
        this.confirmPasswordInput = page.locator('#repeatedPassword');
        this.registerButton = page.getByRole('button', { name: 'Register' });
        this.successMessage = page.locator('#rightPanel p').first();
    }

    public async register(user: UserData) {
        await this.fillValue(this.firstNameInput, user.firstName);
        await this.fillValue(this.lastNameInput, user.lastName);
        await this.fillValue(this.streetInput, user.street);
        await this.fillValue(this.cityInput, user.city);
        await this.fillValue(this.stateInput, user.state);
        await this.fillValue(this.zipCodeInput, user.zipCode);
        await this.fillValue(this.phoneInput, user.phone);
        await this.fillValue(this.ssnInput, user.ssn);
        await this.fillValue(this.usernameInput, user.username);
        await this.fillValue(this.passwordInput, user.password);
        await this.fillValue(this.confirmPasswordInput, user.password);
        await this.clickElement(this.registerButton);
    }
}
