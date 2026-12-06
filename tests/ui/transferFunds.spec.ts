import { test, expect } from '../../fixtures/parabankFixtures';
import transferData from '../../data/transferFundsPage.json';

test('customer can transfer funds between own accounts', async ({ transferFundsPage, twoAccounts, accountsOverviewPage }) => {
    const amount = transferData.amounts.valid;
    const { from, to } = twoAccounts;

    await transferFundsPage.transfer(String(amount), from.id, to.id);

    await expect(transferFundsPage.resultTitle).toHaveText(transferData.messages.title);
    await expect(transferFundsPage.amountResult).toHaveText(`$${amount.toFixed(2)}`);
    await expect(transferFundsPage.fromAccountResult).toHaveText(String(from.id));
    await expect(transferFundsPage.toAccountResult).toHaveText(String(to.id));

    await accountsOverviewPage.open();
    expect(await accountsOverviewPage.getBalance(from.id)).toBeCloseTo(from.balance - amount, 2);
    expect(await accountsOverviewPage.getBalance(to.id)).toBeCloseTo(to.balance + amount, 2);
});
