
-- ============================================
-- FINTECH QA PROJECT
-- Transaction-Level Ledger Reconciliation
-- ============================================

SELECT
    t.transaction_id,
    t.transaction_type,
    t.amount_paisa,

    COUNT(l.entry_id) AS ledger_entry_count,

    SUM(CASE
        WHEN l.entry_type = 'DEBIT'
        THEN l.amount_paisa ELSE 0
    END) AS total_debit,

    SUM(CASE
        WHEN l.entry_type = 'CREDIT'
        THEN l.amount_paisa ELSE 0
    END) AS total_credit,

    SUM(CASE
        WHEN l.entry_type = 'DEBIT'
         AND l.amount_paisa = t.amount_paisa
         AND (
            (
                t.transaction_type IN ('DEPOSIT', 'OPENING_BALANCE')
                AND l.account_id = 'BANK_CASH'
            )
            OR
            (
                t.transaction_type IN ('WITHDRAWAL', 'TRANSFER')
                AND l.account_id = t.from_account_id
            )
         )
        THEN 1 ELSE 0
    END) AS correct_debit_entries,

    SUM(CASE
        WHEN l.entry_type = 'CREDIT'
         AND l.amount_paisa = t.amount_paisa
         AND (
            (
                t.transaction_type IN ('DEPOSIT', 'TRANSFER', 'OPENING_BALANCE')
                AND l.account_id = t.to_account_id
            )
            OR
            (
                t.transaction_type = 'WITHDRAWAL'
                AND l.account_id = 'BANK_CASH'
            )
         )
        THEN 1 ELSE 0
    END) AS correct_credit_entries,

    CASE
        WHEN COUNT(l.entry_id) = 2
         AND SUM(CASE
             WHEN l.entry_type = 'DEBIT'
              AND l.amount_paisa = t.amount_paisa
              AND (
                 (
                    t.transaction_type IN ('DEPOSIT', 'OPENING_BALANCE')
                    AND l.account_id = 'BANK_CASH'
                 )
                 OR
                 (
                    t.transaction_type IN ('WITHDRAWAL', 'TRANSFER')
                    AND l.account_id = t.from_account_id
                 )
              )
             THEN 1 ELSE 0
         END) = 1
         AND SUM(CASE
             WHEN l.entry_type = 'CREDIT'
              AND l.amount_paisa = t.amount_paisa
              AND (
                 (
                    t.transaction_type IN ('DEPOSIT', 'TRANSFER', 'OPENING_BALANCE')
                    AND l.account_id = t.to_account_id
                 )
                 OR
                 (
                    t.transaction_type = 'WITHDRAWAL'
                    AND l.account_id = 'BANK_CASH'
                 )
              )
             THEN 1 ELSE 0
         END) = 1
         AND SUM(CASE
             WHEN l.entry_type = 'DEBIT'
             THEN l.amount_paisa ELSE 0
         END) = t.amount_paisa
         AND SUM(CASE
             WHEN l.entry_type = 'CREDIT'
             THEN l.amount_paisa ELSE 0
         END) = t.amount_paisa
        THEN 'VALID'
        ELSE 'INVALID'
    END AS reconciliation_status

FROM transactions t

LEFT JOIN ledger_entries l
    ON t.transaction_id = l.transaction_id

GROUP BY
    t.transaction_id,
    t.transaction_type,
    t.amount_paisa,
    t.from_account_id,
    t.to_account_id

ORDER BY t.transaction_id;
