import { test, expect } from '../../fixtures/parabankFixtures';
import registerData from '../../data/registerPage.json';

test('new customer can register and is logged in', async ({ newUser, registerPage }) => {
    await registerPage.register(newUser);

    await expect(registerPage.pageTitle).toHaveText(`${registerData.messages.welcomePrefix} ${newUser.username}`);
    await expect(registerPage.successMessage).toHaveText(registerData.messages.success);
});
