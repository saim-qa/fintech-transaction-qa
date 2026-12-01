
const Database = require('better-sqlite3');

// Create or open our SQLite database
const db = new Database(process.env.DB_FILE || 'fintech.db');

// Enable foreign key support
db.pragma('foreign_keys = ON');

// Create accounts table
db.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
        account_id TEXT PRIMARY KEY,
        customer_name TEXT NOT NULL,
        balance_paisa INTEGER NOT NULL,
        currency TEXT NOT NULL
    )
`);

// Create transactions table
db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
        transaction_id INTEGER PRIMARY KEY AUTOINCREMENT,
        from_account_id TEXT,
        to_account_id TEXT,
        transaction_type TEXT NOT NULL,
        amount_paisa INTEGER NOT NULL,
        status TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (from_account_id)
            REFERENCES accounts(account_id),

        FOREIGN KEY (to_account_id)
            REFERENCES accounts(account_id)
    )
`);

// Create ledger entries table
db.exec(`
    CREATE TABLE IF NOT EXISTS ledger_entries (
        entry_id INTEGER PRIMARY KEY AUTOINCREMENT,
        transaction_id INTEGER NOT NULL,
        account_id TEXT NOT NULL,
        entry_type TEXT NOT NULL
            CHECK (entry_type IN ('DEBIT', 'CREDIT')),
        amount_paisa INTEGER NOT NULL
            CHECK (amount_paisa > 0),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (transaction_id)
            REFERENCES transactions(transaction_id),

        FOREIGN KEY (account_id)
            REFERENCES accounts(account_id)
    )
`);

// Check existing transactions table columns
const transactionColumns = db.prepare(
    "PRAGMA table_info(transactions)"
).all();

// Add idempotency_key if it does not exist
if (!transactionColumns.some(column => column.name === 'idempotency_key')) {
    db.exec(`
        ALTER TABLE transactions
        ADD COLUMN idempotency_key TEXT
    `);
}

// Add response_json if it does not exist
if (!transactionColumns.some(column => column.name === 'response_json')) {
    db.exec(`
        ALTER TABLE transactions
        ADD COLUMN response_json TEXT
    `);
}

// Prevent duplicate idempotency keys
db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_idempotency_key
    ON transactions(idempotency_key)
`);

console.log('SQLite database connected successfully!');

module.exports = db;
