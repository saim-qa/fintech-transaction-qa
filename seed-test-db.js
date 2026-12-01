
const db = require('./database');

const insertAccount = db.prepare(`
    INSERT INTO accounts (
        account_id,
        customer_name,
        balance_paisa,
        currency
    )
    VALUES (?, ?, ?, 'PKR')
    ON CONFLICT(account_id) DO UPDATE SET
        customer_name = excluded.customer_name,
        balance_paisa = excluded.balance_paisa,
        currency = excluded.currency
`);

const seedAccounts = db.transaction(() => {
    insertAccount.run('1001', 'Ali Khan', 9300000);
    insertAccount.run('1002', 'Sara Ahmed', 7100000);
    insertAccount.run('BANK_CASH', 'Bank Cash Account', 0);
});

seedAccounts();

console.log('Test accounts initialized successfully!');

db.close();
