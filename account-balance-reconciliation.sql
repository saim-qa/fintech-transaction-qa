
-- ============================================
-- FINTECH QA PROJECT
-- Account Balance Reconciliation
-- ============================================

SELECT
    a.account_id,
    a.customer_name,

    a.balance_paisa AS stored_balance_paisa,

    COALESCE(
        SUM(CASE
            WHEN l.entry_type = 'CREDIT'
            THEN l.amount_paisa
            ELSE 0
        END), 0
    ) AS total_credits_paisa,

    COALESCE(
        SUM(CASE
            WHEN l.entry_type = 'DEBIT'
            THEN l.amount_paisa
            ELSE 0
        END), 0
    ) AS total_debits_paisa,

    COALESCE(
        SUM(CASE
            WHEN l.entry_type = 'CREDIT'
            THEN l.amount_paisa
            WHEN l.entry_type = 'DEBIT'
            THEN -l.amount_paisa
            ELSE 0
        END), 0
    ) AS calculated_balance_paisa,

    CASE
        WHEN a.balance_paisa = COALESCE(
            SUM(CASE
                WHEN l.entry_type = 'CREDIT'
                THEN l.amount_paisa
                WHEN l.entry_type = 'DEBIT'
                THEN -l.amount_paisa
                ELSE 0
            END), 0
        )
        THEN 'VALID'
        ELSE 'INVALID'
    END AS reconciliation_status

FROM accounts a

LEFT JOIN ledger_entries l
    ON a.account_id = l.account_id

WHERE a.account_id != 'BANK_CASH'

GROUP BY
    a.account_id,
    a.customer_name,
    a.balance_paisa

ORDER BY a.account_id;
