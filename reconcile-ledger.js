
const fs = require('fs');
const path = require('path');
const db = require('./database');

try {
    // Read our existing reconciliation SQL file
    const sql = fs.readFileSync(
        path.join(__dirname, 'ledger-reconciliation.sql'),
        'utf8'
    );

    // Execute the reconciliation query
    const rows = db.prepare(sql).all();

    // Display individual transaction results
    console.table(rows);

    const invalidRows = rows.filter(
        row => row.reconciliation_status === 'INVALID'
    );

    // Fail if no transactions were found
    if (rows.length === 0) {
        console.error('RECONCILIATION FAILED: No transactions found.');
        process.exitCode = 1;
    }
    // Fail if any transaction is invalid
    else if (invalidRows.length > 0) {
        console.error(
            `RECONCILIATION FAILED: ${invalidRows.length} invalid transaction(s) found.`
        );
        process.exitCode = 1;
    }
    // All transactions passed
    else {
        console.log(
            `RECONCILIATION PASSED: All ${rows.length} transactions are valid.`
        );
    }

} catch (error) {
    console.error('RECONCILIATION ERROR:', error.message);
    process.exitCode = 1;

} finally {
    db.close();
}
