
const fs = require('fs');
const path = require('path');
const db = require('./database');

try {
    // ==========================================
    // CHECK 1: Transaction-Level Reconciliation
    // ==========================================

    const transactionSql = fs.readFileSync(
        path.join(__dirname, 'ledger-reconciliation.sql'),
        'utf8'
    );

    const transactionRows = db.prepare(transactionSql).all();

    console.log('\nTRANSACTION-LEVEL RECONCILIATION');
    console.table(transactionRows);

    const invalidTransactions = transactionRows.filter(
        row => row.reconciliation_status === 'INVALID'
    );

    if (transactionRows.length === 0) {
        throw new Error('No transactions found.');
    }

    if (invalidTransactions.length > 0) {
        throw new Error(
            `${invalidTransactions.length} invalid transaction(s) found.`
        );
    }

    console.log(
        `PASSED: All ${transactionRows.length} transactions are valid.`
    );

    // ==========================================
    // CHECK 2: Account Balance Reconciliation
    // ==========================================

    const accountSql = fs.readFileSync(
        path.join(__dirname, 'account-balance-reconciliation.sql'),
        'utf8'
    );

    const accountRows = db.prepare(accountSql).all();

    console.log('\nACCOUNT-BALANCE RECONCILIATION');
    console.table(accountRows);

    const invalidAccounts = accountRows.filter(
        row => row.reconciliation_status === 'INVALID'
    );

    if (accountRows.length === 0) {
        throw new Error('No customer accounts found.');
    }

    if (invalidAccounts.length > 0) {
        throw new Error(
            `${invalidAccounts.length} account balance(s) do not match their ledger.`
        );
    }

    console.log(
        `PASSED: All ${accountRows.length} customer account balances match their ledger.`
    );

    // ==========================================
    // FINAL RESULT
    // ==========================================

    console.log('\n==========================================');
    console.log('RECONCILIATION PASSED');
    console.log('All transactions and account balances are valid.');
    console.log('==========================================');

} catch (error) {
    console.error('\n==========================================');
    console.error('RECONCILIATION FAILED');
    console.error(error.message);
    console.error('==========================================');

    process.exitCode = 1;

} finally {
    db.close();
}
