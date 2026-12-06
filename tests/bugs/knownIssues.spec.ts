import { test, expect, knownIssues } from '../../fixtures/parabankFixtures';
import transferData from '../../data/transferFundsPage.json';

test('BUG-01: customer should not transfer money from another customer\'s account', {
    annotation: { type: 'issue', description: knownIssues.otherCustomerAccount },
}, async ({ page, accountsOverviewPage, otherCustomerAccount }) => {
    test.fail(true, 'BUG-01: a customer can transfer money from another customer\'s account');

    const ownAccountId = await accountsOverviewPage.getFirstAccountId();

    const response = await page.request.post('services_proxy/bank/transfer', {
        params: { fromAccountId: otherCustomerAccount.id, toAccountId: ownAccountId, amount: transferData.amounts.valid },
    });
    expect(response.status()).toBe(403);

    const otherAccount = await (await page.request.get(`services/bank/accounts/${otherCustomerAccount.id}`, {
        headers: { Accept: 'application/json' },
    })).json();
    expect(otherAccount.balance).toBe(otherCustomerAccount.balance);
});

test('BUG-02: transfer with a negative amount should be rejected', {
    annotation: { type: 'issue', description: knownIssues.negativeAmount },
}, async ({ transferFundsPage, twoAccounts }) => {
    test.fail(true, 'BUG-02: a negative transfer amount is accepted');

    await transferFundsPage.transfer(String(transferData.amounts.negative), twoAccounts.from.id, twoAccounts.to.id);

    await expect(transferFundsPage.resultTitle.or(transferFundsPage.errorTitle)).toBeVisible();
    await expect(transferFundsPage.errorTitle).toHaveText(transferData.messages.errorTitle);
});
