const express = require('express');
const db = require('./database');

const app = express();
const PORT = 3000;

// Allow our application to receive JSON requests
app.use(express.json());

// Prepare reusable SQL queries
const getAllAccounts = db.prepare(`
    SELECT
        account_id AS accountId,
        customer_name AS customerName,
        balance_paisa AS balancePaisa,
        currency
    FROM accounts
`);

const getAccountById = db.prepare(`
    SELECT
        account_id AS accountId,
        customer_name AS customerName,
        balance_paisa AS balancePaisa,
        currency
    FROM accounts
    WHERE account_id = ?
`);

const updateBalance = db.prepare(`
    UPDATE accounts
    SET balance_paisa = ?
    WHERE account_id = ?
`);

// Find a previous transaction using its idempotency key
const getTransactionByIdempotencyKey = db.prepare(`
    SELECT
        transaction_id AS transactionId,
        from_account_id AS fromAccountId,
        to_account_id AS toAccountId,
        transaction_type AS transactionType,
        amount_paisa AS amountPaisa,
        response_json AS responseJson
    FROM transactions
    WHERE idempotency_key = ?
`);

// Save the original API response for future retries
const saveTransactionResponse = db.prepare(`
    UPDATE transactions
    SET response_json = ?
    WHERE transaction_id = ?
`);

// Insert a transaction record
const insertTransaction = db.prepare(`
    INSERT INTO transactions (
        from_account_id,
        to_account_id,
        transaction_type,
        amount_paisa,
        status,
        idempotency_key
    )
    VALUES (?, ?, ?, ?, ?, ?)
`);

// Insert a debit or credit ledger entry
const insertLedgerEntry = db.prepare(`
    INSERT INTO ledger_entries (
        transaction_id,
        account_id,
        entry_type,
        amount_paisa
    )
    VALUES (?, ?, ?, ?)
`);

// Record one transaction and its two ledger entries
function recordTransaction(
    fromAccountId,
    toAccountId,
    transactionType,
    amountPaisa,
    debitAccountId,
    creditAccountId,
    idempotencyKey = null
) {
    const transactionResult = insertTransaction.run(
        fromAccountId,
        toAccountId,
        transactionType,
        amountPaisa,
        'SUCCESS',
        idempotencyKey
    );

    const transactionId = Number(transactionResult.lastInsertRowid);

    insertLedgerEntry.run(
        transactionId,
        debitAccountId,
        'DEBIT',
        amountPaisa
    );

    insertLedgerEntry.run(
        transactionId,
        creditAccountId,
        'CREDIT',
        amountPaisa
    );

    return transactionId;
}

// Get all bank accounts
app.get('/api/accounts', (req, res) => {
    const accounts = getAllAccounts.all();

    res.status(200).json({
        accounts: accounts
    });
});

// Get a single bank account by ID
app.get('/api/accounts/:accountId', (req, res) => {
    const account = getAccountById.get(req.params.accountId);

    if (!account) {
        return res.status(404).json({
            error: "Account not found"
        });
    }

    res.status(200).json(account);
});

// Deposit money into a bank account with idempotency protection
app.post('/api/accounts/:accountId/deposit', (req, res) => {
    const { amountPaisa } = req.body || {};
    const headerKey = req.get('Idempotency-Key');
    const idempotencyKey = headerKey ? headerKey.trim() : '';

    // Validate the idempotency key
    if (!idempotencyKey) {
        return res.status(400).json({
            error: "Idempotency-Key header is required"
        });
    }

    if (idempotencyKey.length > 200) {
        return res.status(400).json({
            error: "Idempotency key must not exceed 200 characters"
        });
    }

    // Validate the deposit amount
    if (!Number.isInteger(amountPaisa) || amountPaisa <= 0) {
        return res.status(400).json({
            error: "Deposit amount must be a positive integer"
        });
    }

    try {
        const deposit = db.transaction(() => {

            // Step 1: Check whether this key was used before
            const existingTransaction =
                getTransactionByIdempotencyKey.get(idempotencyKey);

            if (existingTransaction) {

                // Step 2: Make sure the retry has the same details
                const sameRequest =
                    existingTransaction.transactionType === 'DEPOSIT' &&
                    existingTransaction.toAccountId === req.params.accountId &&
                    existingTransaction.amountPaisa === amountPaisa;

                if (!sameRequest) {
                    return {
                        error: "Idempotency key was already used for a different request",
                        status: 409
                    };
                }

                // Step 3: Return the original response
                if (!existingTransaction.responseJson) {
                    throw new Error(
                        'Stored transaction response is missing'
                    );
                }

                return {
                    response: JSON.parse(existingTransaction.responseJson),
                    replayed: true
                };
            }

            // Step 4: Process a genuinely new deposit
            const account = getAccountById.get(req.params.accountId);

            if (!account) {
                return {
                    error: "Account not found",
                    status: 404
                };
            }

            const newBalance = account.balancePaisa + amountPaisa;

            updateBalance.run(newBalance, account.accountId);

            // Step 5: Record transaction and ledger entries
            const transactionId = recordTransaction(
                null,
                account.accountId,
                'DEPOSIT',
                amountPaisa,
                'BANK_CASH',
                account.accountId,
                idempotencyKey
            );

            // Step 6: Build and save the original response
            const response = {
                message: "Deposit successful",
                transactionId,
                accountId: account.accountId,
                depositedAmountPaisa: amountPaisa,
                newBalancePaisa: newBalance
            };

            saveTransactionResponse.run(
                JSON.stringify(response),
                transactionId
            );

            return {
                response,
                replayed: false
            };
        });

        const result = deposit();

        if (result.error) {
            return res.status(result.status).json({
                error: result.error
            });
        }

        // Tell the client when an earlier response is being replayed
        if (result.replayed) {
            res.set('Idempotency-Replayed', 'true');
        }

        res.status(200).json(result.response);

    } catch (error) {
        console.error('Deposit failed:', error);

        res.status(500).json({
            error: "Deposit failed due to a server error"
        });
    }
});

// Withdraw money from a bank account with idempotency protection
app.post('/api/accounts/:accountId/withdraw', (req, res) => {
    const { amountPaisa } = req.body || {};
    const headerKey = req.get('Idempotency-Key');
    const idempotencyKey = headerKey ? headerKey.trim() : '';

    // Validate the idempotency key
    if (!idempotencyKey) {
        return res.status(400).json({
            error: "Idempotency-Key header is required"
        });
    }

    if (idempotencyKey.length > 200) {
        return res.status(400).json({
            error: "Idempotency key must not exceed 200 characters"
        });
    }

    // Validate the withdrawal amount
    if (!Number.isInteger(amountPaisa) || amountPaisa <= 0) {
        return res.status(400).json({
            error: "Withdrawal amount must be a positive integer"
        });
    }

    try {
        const withdrawal = db.transaction(() => {

            // Step 1: Check whether this key was used before
            const existingTransaction =
                getTransactionByIdempotencyKey.get(idempotencyKey);

            if (existingTransaction) {

                // Step 2: Make sure this is the same withdrawal
                const sameRequest =
                    existingTransaction.transactionType === 'WITHDRAWAL' &&
                    existingTransaction.fromAccountId === req.params.accountId &&
                    existingTransaction.toAccountId === null &&
                    existingTransaction.amountPaisa === amountPaisa;

                if (!sameRequest) {
                    return {
                        error: "Idempotency key was already used for a different request",
                        status: 409
                    };
                }

                // Step 3: Return the original response
                if (!existingTransaction.responseJson) {
                    throw new Error(
                        'Stored transaction response is missing'
                    );
                }

                return {
                    response: JSON.parse(existingTransaction.responseJson),
                    replayed: true
                };
            }

            // Step 4: Process a genuinely new withdrawal
            const account = getAccountById.get(req.params.accountId);

            if (!account) {
                return {
                    error: "Account not found",
                    status: 404
                };
            }

            if (amountPaisa > account.balancePaisa) {
                return {
                    error: "Insufficient funds",
                    status: 400
                };
            }

            const newBalance = account.balancePaisa - amountPaisa;

            updateBalance.run(newBalance, account.accountId);

            // Step 5: Record transaction and ledger entries
            const transactionId = recordTransaction(
                account.accountId,
                null,
                'WITHDRAWAL',
                amountPaisa,
                account.accountId,
                'BANK_CASH',
                idempotencyKey
            );

            // Step 6: Build and save the original response
            const response = {
                message: "Withdrawal successful",
                transactionId,
                accountId: account.accountId,
                withdrawnAmountPaisa: amountPaisa,
                newBalancePaisa: newBalance
            };

            saveTransactionResponse.run(
                JSON.stringify(response),
                transactionId
            );

            return {
                response,
                replayed: false
            };
        });

        const result = withdrawal();

        if (result.error) {
            return res.status(result.status).json({
                error: result.error
            });
        }

        // Tell the client when an earlier response is being replayed
        if (result.replayed) {
            res.set('Idempotency-Replayed', 'true');
        }

        res.status(200).json(result.response);

    } catch (error) {
        console.error('Withdrawal failed:', error);

        res.status(500).json({
            error: "Withdrawal failed due to a server error"
        });
    }
});

// Transfer money between two bank accounts with idempotency protection
app.post('/api/transfers', (req, res) => {
    const { fromAccountId, toAccountId, amountPaisa } = req.body || {};

    const headerKey = req.get('Idempotency-Key');
    const idempotencyKey = headerKey ? headerKey.trim() : '';

    // Validate the idempotency key
    if (!idempotencyKey) {
        return res.status(400).json({
            error: "Idempotency-Key header is required"
        });
    }

    if (idempotencyKey.length > 200) {
        return res.status(400).json({
            error: "Idempotency key must not exceed 200 characters"
        });
    }

    // Validate that sender and receiver account IDs are present
    if (!fromAccountId || !toAccountId) {
        return res.status(400).json({
            error: "Sender and receiver account IDs are required"
        });
    }

    // Validate that sender and receiver are different
    if (fromAccountId === toAccountId) {
        return res.status(400).json({
            error: "Cannot transfer money to the same account"
        });
    }

    // Validate the transfer amount
    if (!Number.isInteger(amountPaisa) || amountPaisa <= 0) {
        return res.status(400).json({
            error: "Transfer amount must be a positive integer"
        });
    }

    try {
        const transfer = db.transaction(() => {

            // Step 1: Check whether this key was used before
            const existingTransaction =
                getTransactionByIdempotencyKey.get(idempotencyKey);

            if (existingTransaction) {

                // Step 2: Make sure the retry has the same details
                const sameRequest =
                    existingTransaction.transactionType === 'TRANSFER' &&
                    existingTransaction.fromAccountId === fromAccountId &&
                    existingTransaction.toAccountId === toAccountId &&
                    existingTransaction.amountPaisa === amountPaisa;

                if (!sameRequest) {
                    return {
                        error: "Idempotency key was already used for a different request",
                        status: 409
                    };
                }

                // Step 3: Return the original response
                if (!existingTransaction.responseJson) {
                    throw new Error(
                        'Stored transaction response is missing'
                    );
                }

                return {
                    response: JSON.parse(existingTransaction.responseJson),
                    replayed: true
                };
            }

            // Step 4: Find both accounts
            const sender = getAccountById.get(fromAccountId);
            const receiver = getAccountById.get(toAccountId);

            if (!sender || !receiver) {
                return {
                    error: "Sender or receiver account not found",
                    status: 404
                };
            }

            // Step 5: Check sender's available balance
            if (amountPaisa > sender.balancePaisa) {
                return {
                    error: "Insufficient funds",
                    status: 400
                };
            }

            // Step 6: Calculate the new balances
            const senderNewBalance = sender.balancePaisa - amountPaisa;
            const receiverNewBalance = receiver.balancePaisa + amountPaisa;

            // Step 7: Update both account balances
            updateBalance.run(senderNewBalance, sender.accountId);
            updateBalance.run(receiverNewBalance, receiver.accountId);

            // Step 8: Record transaction and ledger entries
            const transactionId = recordTransaction(
                sender.accountId,
                receiver.accountId,
                'TRANSFER',
                amountPaisa,
                sender.accountId,
                receiver.accountId,
                idempotencyKey
            );

            // Step 9: Build the original API response
            const response = {
                message: "Transfer successful",
                transactionId,
                fromAccountId: sender.accountId,
                toAccountId: receiver.accountId,
                transferredAmountPaisa: amountPaisa,
                senderNewBalancePaisa: senderNewBalance,
                receiverNewBalancePaisa: receiverNewBalance
            };

            // Step 10: Save the response for future retries
            saveTransactionResponse.run(
                JSON.stringify(response),
                transactionId
            );

            return {
                response,
                replayed: false
            };
        });

        const result = transfer();

        if (result.error) {
            return res.status(result.status).json({
                error: result.error
            });
        }

        // Tell the client when an earlier response is being replayed
        if (result.replayed) {
            res.set('Idempotency-Replayed', 'true');
        }

        res.status(200).json(result.response);

    } catch (error) {
        console.error('Transfer failed:', error);

        res.status(500).json({
            error: "Transfer failed due to a server error"
        });
    }
});

// Health check endpoint
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Fintech Transaction QA Lab is running!',
        status: 'OK'
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Fintech API server running at http://localhost:${PORT}`);
});
