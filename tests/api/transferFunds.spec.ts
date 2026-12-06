import { test, expect } from '../../fixtures/parabankFixtures';
import transferData from '../../data/transferFundsPage.json';
import openAccountData from '../../data/openAccountPage.json';

test('API: transfer between own accounts updates both balances and creates transactions', async ({ request, registeredUser }) => {
    const headers = { Accept: 'application/json' };
    const amount = transferData.amounts.decimal;

    async function getJson(path: string) {
        const response = await request.get(`services/bank/${path}`, { headers });
        expect(response.status()).toBe(200);
        return response.json();
    }

    const customer = await getJson(`login/${registeredUser.username}/${registeredUser.password}`);
    const [fromAccount] = await getJson(`customers/${customer.id}/accounts`);
    const toAccount = await (await request.post('services/bank/createAccount', {
        headers,
        params: { customerId: customer.id, newAccountType: openAccountData.apiAccountTypes.SAVINGS, fromAccountId: fromAccount.id },
    })).json();
    const toBalanceBefore = (await getJson(`accounts/${toAccount.id}`)).balance;
    const fromBalanceBefore = (await getJson(`accounts/${fromAccount.id}`)).balance;

    const response = await request.post('services/bank/transfer', {
        params: { fromAccountId: fromAccount.id, toAccountId: toAccount.id, amount },
    });

    expect(response.status()).toBe(200);
    expect(await response.text()).toContain(`${transferData.messages.apiSuccessPrefix} $${amount}`);
    expect((await getJson(`accounts/${fromAccount.id}`)).balance).toBeCloseTo(fromBalanceBefore - amount, 2);
    expect((await getJson(`accounts/${toAccount.id}`)).balance).toBeCloseTo(toBalanceBefore + amount, 2);
    expect(await getJson(`accounts/${fromAccount.id}/transactions`)).toContainEqual(expect.objectContaining({ type: 'Debit', amount }));
    expect(await getJson(`accounts/${toAccount.id}/transactions`)).toContainEqual(expect.objectContaining({ type: 'Credit', amount }));
});