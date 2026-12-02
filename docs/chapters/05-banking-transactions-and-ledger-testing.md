# Chapter 5: Banking Transactions and Ledger Testing

## Introduction

In the previous chapters, we learned about APIs, HTTP, SQL, and SQLite.

Now we will explore the most important part of our simulated banking application: **financial transactions**.

As QA engineers, we must verify more than whether an API returns a successful response. We must also verify that money moves correctly and that the database remains consistent.

In this chapter, we will learn:

- How deposits work.
- How withdrawals work.
- How transfers work.
- What a financial ledger is.
- What double-entry bookkeeping means.
- How to test transactions using SQL.
- How to identify financial data inconsistencies.

---

## 5.1 What Is a Banking Transaction?

A banking transaction is an operation that changes an account's financial balance.

Our simulated banking application supports three main transaction types:

1. Deposit
2. Withdrawal
3. Transfer

Let's understand each one.

## 5.2 Deposit

A deposit adds money to a customer's account.

**Illustrative example:**

Ali currently has PKR 10,000.

He deposits PKR 5,000.

| Description | Amount |
|---|---:|
| Previous balance | PKR 10,000 |
| Deposit | PKR 5,000 |
| New balance | PKR 15,000 |

The application must:

1. Receive the deposit request.
2. Validate the amount.
3. Update Ali's account balance.
4. Create a transaction record.
5. Record the corresponding ledger entries.
6. Return an appropriate API response.

### What should QA verify?

- Is the deposit amount valid?
- Did Ali's balance increase by exactly PKR 5,000?
- Was a transaction record created?
- Were the ledger entries recorded correctly?
- Did the application reject invalid amounts?

A successful HTTP response alone is not enough.

## 5.3 Withdrawal

A withdrawal removes money from a customer's account.

**Illustrative example:**

Ali currently has PKR 15,000.

He withdraws PKR 2,000.

| Description | Amount |
|---|---:|
| Previous balance | PKR 15,000 |
| Withdrawal | PKR 2,000 |
| New balance | PKR 13,000 |

The application must:

1. Receive the withdrawal request.
2. Validate the amount.
3. Check whether Ali has sufficient funds.
4. Update his balance.
5. Create a transaction record.
6. Record the corresponding ledger entries.

### What should QA verify?

- Does the balance decrease by the correct amount?
- Can a customer withdraw more money than they have?
- Are zero and negative amounts rejected?
- Does a failed withdrawal leave the balance unchanged?
- Is the transaction history accurate?

**Important:** A failed withdrawal must not accidentally reduce the customer's balance.

## 5.4 Transfer

A transfer moves money from one customer's account to another.

**Illustrative example:**

Ali has PKR 13,000.

Sara has PKR 7,000.

Ali transfers PKR 3,000 to Sara.

| Account | Before | After |
|---|---:|---:|
| Ali | PKR 13,000 | PKR 10,000 |
| Sara | PKR 7,000 | PKR 10,000 |

The application must:

1. Validate the transfer amount.
2. Verify that the sender exists.
3. Verify that the receiver exists.
4. Check the sender's available balance.
5. Deduct money from Ali.
6. Add money to Sara.
7. Record the transaction and corresponding ledger entries.

### What should QA verify?

- Did Ali lose exactly PKR 3,000?
- Did Sara receive exactly PKR 3,000?
- Did the total money across both accounts remain unchanged?
- Was the transaction recorded correctly?
- Was an invalid receiver rejected?
- Was a transfer between the same account rejected?
- Did an unsuccessful transfer leave both balances unchanged?

**Key rule:** A transfer must not create or destroy money.

## 5.5 What Is a Financial Ledger?

A ledger is a record of financial activity.

Think of it as a detailed financial history that records where money comes from and where it goes.

Our application uses three important database tables:

| Table | Purpose |
|---|---|
| accounts | Stores account information and balances |
| transactions | Stores deposit, withdrawal, and transfer records |
| ledger_entries | Stores the accounting entries associated with transactions |

For example, when Ali deposits PKR 5,000, the application records the transaction and its associated ledger entries.

The ledger provides additional information beyond simply looking at the customer's current balance.

### Why does this matter?

Imagine Ali's balance increases by PKR 5,000, but the application fails to create the transaction record.

The balance might look correct, but the financial history is incomplete.

That is a serious data integrity problem.

## 5.6 What Is Double-Entry Bookkeeping?

Double-entry bookkeeping is an accounting method in which each financial transaction is represented by corresponding debit and credit entries.

The central accounting rule is:

**Total debits must equal total credits.**

Example:

A transaction has the following ledger entries:

| Entry | Amount |
|---|---:|
| Debit | PKR 5,000 |
| Credit | PKR 5,000 |

Total debit = PKR 5,000.

Total credit = PKR 5,000.

The entries balance.

Our project verifies that each business transaction has two ledger entries: one debit and one credit, with equal amounts.

**Note:** The exact debit/credit direction depends on the accounting design and the type of account. The important reconciliation rule demonstrated in our project is that the debit and credit amounts must balance.

## 5.7 Why Is Ledger Testing Important?

Consider three situations:

**Situation 1: Correct transaction**

Ali deposits PKR 5,000.

- Account balance increases correctly.
- Transaction record is created.
- Ledger entries balance.

Result: Expected behaviour.

**Situation 2: Missing ledger entry**

Ali deposits PKR 5,000.

- Account balance increases correctly.
- Transaction record is created.
- One ledger entry is missing.

Result: Financial data inconsistency.

**Situation 3: Incorrect account balance**

Ali deposits PKR 5,000.

- Transaction record is created.
- Ledger entries balance.
- Account balance increases by PKR 7,000.

Result: Financial data inconsistency.

This is why QA must verify multiple layers of the application.

## 5.8 Understanding Atomicity

Atomicity means a database transaction should complete entirely or not happen at all.

Consider a transfer of PKR 3,000 from Ali to Sara.

The application needs to:

1. Deduct PKR 3,000 from Ali.
2. Add PKR 3,000 to Sara.
3. Create the transaction record.
4. Create the ledger entries.

What happens if the application deducts money from Ali but fails before adding it to Sara?

Ali loses money, but Sara receives nothing.

This must not happen.

With a correctly implemented database transaction, the application rolls back all changes if an operation fails.

The result should be:

- Ali's original balance remains unchanged.
- Sara's original balance remains unchanged.
- No incomplete transaction remains.
- No incomplete ledger entries remain.

This behaviour is called rollback.

We will explore atomicity and rollback in greater detail in Chapter 7.

## 5.9 Practical SQL: Verify Account Balances

We can use SQL to inspect account balances.

```sql
SELECT account_id, balance_paisa
FROM accounts;
```

This retrieves account IDs and their stored balances.

Remember: our project stores money in integer paisa.

For example:

- PKR 1 = 100 paisa.
- PKR 5,000 = 500,000 paisa.
- PKR 86,000 = 8,600,000 paisa.

To understand the value in PKR, divide the stored amount by 100.

## 5.10 Practical SQL: Verify Transactions

To inspect transaction records:

```sql
SELECT *
FROM transactions
ORDER BY transaction_id DESC;
```

This displays the latest transaction IDs first.

To count all transactions:

```sql
SELECT COUNT(*) AS total_transactions
FROM transactions;
```

To inspect ledger entries:

```sql
SELECT *
FROM ledger_entries;
```

These queries help QA investigate whether the application recorded the expected financial activity.

## 5.11 QA Transaction Testing Checklist

Use this checklist when testing banking operations.

| Test Scenario | Expected Result |
|---|---|
| Valid deposit | Balance increases correctly |
| Valid withdrawal | Balance decreases correctly |
| Valid transfer | Sender decreases and receiver increases |
| Zero amount | Request rejected |
| Negative amount | Request rejected |
| Decimal amount | Rejected if unsupported by the API |
| Insufficient funds | Request rejected without balance changes |
| Invalid receiver | Transfer rejected |
| Same sender and receiver | Transfer rejected |
| Missing transaction record | Test identifies the inconsistency |
| Missing ledger entry | Reconciliation identifies the inconsistency |
| Unbalanced ledger entries | Reconciliation fails |
| Database operation fails | All related changes roll back |

**Note:** This is a QA test-design checklist. It describes expected behaviour to verify; it does not mean every listed scenario was independently tested in our project.

## 5.12 What We Actually Verified in Our Project

Our project includes an automated ledger reconciliation check.

During the verified CI run, the reconciliation output reported three business transactions:

- DEPOSIT
- WITHDRAWAL
- TRANSFER

For each of these transactions, the reconciliation process checked:

- Two ledger entries.
- Equal total debit and credit amounts.
- One debit entry.
- One credit entry.

The result was:

`RECONCILIATION PASSED: All 3 transactions are valid.`

**A clarification about the database:** The test database also contains two opening-balance transactions created during seeding. These are separate from the three business transactions exercised by the API test scenarios.

The reconciliation process runs automatically in our GitHub Actions pipeline after the Newman API tests.

It demonstrates how API testing and database-level validation can work together.

## 5.13 Key Takeaways

By completing this chapter, you should understand:

1. A deposit increases an account balance.
2. A withdrawal decreases an account balance.
3. A transfer moves money between accounts.
4. A ledger records financial activity.
5. Double-entry bookkeeping requires equal total debits and credits.
6. Atomicity prevents partially completed financial operations.
7. SQL helps QA verify account balances, transactions, and ledger entries.
8. A successful API response does not guarantee financial correctness.

---

## 5.14 Chapter 5 Quiz

Choose the correct answer for each question.

**Question 1:** What happens during a deposit?

A. Money is removed from the customer's account.

B. Money is added to the customer's account.

C. The customer's account is deleted.

D. The transaction history is cleared.

**Question 2:** What should happen during a successful transfer of PKR 3,000 from Ali to Sara?

A. Both accounts increase by PKR 3,000.

B. Ali's balance decreases and Sara's balance increases by PKR 3,000.

C. Both accounts decrease by PKR 3,000.

D. Only the transaction history changes.

**Question 3:** What is the main rule of double-entry bookkeeping?

A. Total debits must equal total credits.

B. Every account must have the same balance.

C. Every transaction must be a deposit.

D. A transaction can have only one ledger entry.

**Question 4:** What does atomicity mean?

A. A transaction must always be successful.

B. A transaction must take less than one second.

C. A database operation completes entirely or is rolled back.

D. A database cannot contain more than one transaction.

**Question 5:** A transfer deducts money from Ali but fails before Sara receives it. What should happen?

A. Ali permanently loses the money.

B. The application should ignore the error.

C. The application should roll back the incomplete operation.

D. The application should create another account.

---

**End of Chapter 5**