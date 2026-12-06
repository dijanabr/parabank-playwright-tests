import { test, expect } from '../../fixtures/parabankFixtures';
import openAccountData from '../../data/openAccountPage.json';

test('customer can open a new savings account', async ({ openAccountPage, accountsOverviewPage }) => {
    await openAccountPage.openAccount('SAVINGS');

    await expect(openAccountPage.resultTitle).toHaveText(openAccountData.messages.title);
    const newAccountId = await openAccountPage.getNewAccountId();

    await accountsOverviewPage.open();
    await expect(accountsOverviewPage.accountLink(newAccountId)).toBeVisible();
    await expect(accountsOverviewPage.accountLinks).toHaveCount(2);
});
