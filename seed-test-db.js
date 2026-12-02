
const path = require('path');

// SAFETY CHECK 1: Require an explicitly selected database.
if (!process.env.DB_FILE) {
    console.error('ERROR: DB_FILE is not set.');
    console.error('Set DB_FILE to fintech-test.db before running this script.');
    process.exit(1);
}

// SAFETY CHECK 2: Never allow the original development database.
const databaseFile = path.basename(process.env.DB_FILE).toLowerCase();

if (databaseFile === 'fintech.db') {
    console.error('ERROR: Refusing to reset the original fintech.db database.');
    process.exit(1);
}

// Connect only after passing the safety checks.
const db = require('./database');

try {
    // Prepare account insertion and update.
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

    // Prepare opening-balance transaction insertion.
    const insertTransaction = db.prepare(`
        INSERT INTO transactions (
            from_account_id,
            to_account_id,
            transaction_type,
            amount_paisa,
            status
        )
        VALUES (?, ?, 'OPENING_BALANCE', ?, 'SUCCESS')
    `);

    // Prepare opening-balance ledger entries.
    const insertLedgerEntry = db.prepare(`
        INSERT INTO ledger_entries (
            transaction_id,
            account_id,
            entry_type,
            amount_paisa
        )
        VALUES (?, ?, ?, ?)
    `);

    // Reset and initialize everything atomically.
    const seedDatabase = db.transaction(() => {

        // Remove old ledger entries first.
        db.prepare('DELETE FROM ledger_entries').run();

        // Remove old transactions.
        db.prepare('DELETE FROM transactions').run();

        // Reset transaction ID counters.
        db.prepare(`
            DELETE FROM sqlite_sequence
            WHERE name IN ('transactions', 'ledger_entries')
        `).run();

        // Initialize the three accounts.
        insertAccount.run('1001', 'Ali Khan', 9300000);
        insertAccount.run('1002', 'Sara Ahmed', 7100000);
        insertAccount.run('BANK_CASH', 'Bank Cash Account', 0);

        // Define customer opening balances.
        const openingBalances = [
            {
                accountId: '1001',
                amountPaisa: 9300000
            },
            {
                accountId: '1002',
                amountPaisa: 7100000
            }
        ];

        // Create an opening transaction and two ledger entries
        // for each customer account.
        for (const account of openingBalances) {

            const transactionResult = insertTransaction.run(
                'BANK_CASH',
                account.accountId,
                account.amountPaisa
            );

            const transactionId = Number(
                transactionResult.lastInsertRowid
            );

            // Debit BANK_CASH.
            insertLedgerEntry.run(
                transactionId,
                'BANK_CASH',
                'DEBIT',
                account.amountPaisa
            );

            // Credit the customer's account.
            insertLedgerEntry.run(
                transactionId,
                account.accountId,
                'CREDIT',
                account.amountPaisa
            );
        }
    });

    seedDatabase();

    console.log('Test database initialized successfully!');
    console.log(`Database: ${process.env.DB_FILE}`);
    console.log('Old transactions and ledger entries cleared.');
    console.log('Three test accounts initialized.');
    console.log('Two opening-balance transactions created.');

} catch (error) {
    console.error('ERROR: Test database initialization failed.');
    console.error(error.message);
    process.exitCode = 1;

} finally {
    db.close();
}
