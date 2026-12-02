# Chapter 4: SQL and SQLite Fundamentals

## Introduction

In the previous chapters, we learned how our FinTech application works, how APIs communicate, and how HTTP requests and responses are handled.

Now we will learn about databases.

Our banking application stores customer accounts, balances, transactions, and ledger entries in a database.

As QA engineers, we should not only check API responses. We should also understand how to verify the actual data stored in the database.

By the end of this chapter, you will understand basic SQL queries and how to use them to verify banking operations.

---

## 4.1 What Is a Database?

A database is an organized place where an application stores information.

Think of it like an Excel workbook.

For example, a bank needs to store:

- Customer names
- Account numbers
- Account balances
- Deposits
- Withdrawals
- Transfers

Instead of keeping this information in ordinary Excel files, applications commonly use databases.

Our FinTech application uses SQLite.

## 4.2 What Is SQL?

SQL stands for Structured Query Language.

It is a language used to communicate with relational databases.

We use SQL to:

- Read information.
- Search for specific records.
- Insert new records.
- Update existing records.
- Delete records.

For example, imagine we want to check Ali Khan's account balance.

We can use SQL to retrieve that information directly from the database.

**Important:** SQL is the language. SQLite is the database system that stores and manages our data.

## 4.3 What Is SQLite?

SQLite is a lightweight relational database.

Unlike some database systems, SQLite does not require a separate database server for a typical application.

Our project uses SQLite through the `better-sqlite3` Node.js package.

Our database file is:

`fintech.db`

We also created a separate test database:

`fintech-test.db`

Why two database files?

| Database | Purpose |
|---|---|
| fintech.db | Local application data |
| fintech-test.db | Isolated testing data |

**Important QA lesson:** Never accidentally reset the original database while preparing test data.

Our CI pipeline uses `fintech-test.db` so automated tests do not interfere with the local database.

## 4.4 Understanding Tables, Rows, and Columns

A relational database organizes information into tables.

Think of a table like an Excel sheet.

For example, our application has an `accounts` table:

| account_id | customer_name | balance_paisa | currency |
|---|---|---:|---|
| 1001 | Ali Khan | 8600000 | PKR |
| 1002 | Sara Ahmed | 8100000 | PKR |
| BANK_CASH | Bank Cash Account | 0 | PKR |

**Column:** A type of information, such as `customer_name` or `balance_paisa`.

**Row:** One complete record. Ali Khan's account is one row.

**Table:** A collection of related rows and columns.

Our application also stores transaction and ledger information in separate tables.

**Important:** Our application stores financial amounts as integer paisa, not decimal rupees.

For example:

- PKR 86,000 = 8,600,000 paisa.
- PKR 81,000 = 8,100,000 paisa.

This approach avoids floating-point precision problems when calculating financial amounts.

## 4.5 Understanding Important SQL Commands

Let's learn four basic SQL commands.

### A. SELECT — Read Data

`SELECT` retrieves information from a database.

Example:

```sql
SELECT * FROM accounts;
```

Meaning:

- `SELECT` means retrieve data.
- `*` means all columns.
- `FROM accounts` means retrieve information from the accounts table.

This query displays all account records.

### B. WHERE — Filter Data

`WHERE` retrieves records matching a condition.

Example:

```sql
SELECT * FROM accounts
WHERE account_id = '1001';
```

This retrieves only Ali Khan's account.

Without `WHERE`, the query may return every account.

### C. ORDER BY — Sort Data

`ORDER BY` sorts query results.

Example:

```sql
SELECT * FROM transactions
ORDER BY transaction_id DESC;
```

Meaning:

- `ORDER BY transaction_id` sorts using transaction IDs.
- `DESC` means descending order.

The newest transaction IDs appear first, assuming IDs increase as transactions are created.

### D. COUNT — Count Records

`COUNT` tells us how many records match a query.

Example:

```sql
SELECT COUNT(*) FROM accounts;
```

This returns the number of records in the accounts table.

---

## 4.6 Understanding Our Banking Database

Our application uses multiple tables.

The main tables include:

| Table | Purpose |
|---|---|
| accounts | Stores account information and balances |
| transactions | Stores deposit, withdrawal, and transfer records |
| ledger_entries | Stores debit and credit entries for financial transactions |

Each table has a different responsibility.

For example:

- `accounts` tells us how much money an account currently holds.
- `transactions` tells us which banking operations occurred.
- `ledger_entries` records the financial debit and credit entries.

This separation helps us verify financial operations from different perspectives.

**Important:** We can compare the balance stored in the `accounts` table with the balance calculated from ledger entries. This helps detect inconsistencies between account balances and financial records.

## 4.7 Practical Example: Checking an Account Balance

Imagine our API receives a deposit request:

```http
POST /api/accounts/1001/deposit
```

The customer deposits PKR 5,000.

The API returns HTTP 200.

Should QA immediately mark the test as passed?

No!

We should verify whether the database contains the correct balance.

Suppose the original balance was PKR 86,000.

**Expected balance:**

PKR 86,000 + PKR 5,000 = PKR 91,000.

We can use this SQL query:

```sql
SELECT account_id, balance_paisa
FROM accounts
WHERE account_id = '1001';
```

The result should show the correct updated balance in paisa.

**Important:** Our actual application stores monetary amounts as integer paisa.

Therefore:

- PKR 86,000 = 8,600,000 paisa.
- PKR 5,000 = 500,000 paisa.
- Expected balance = 9,100,000 paisa.

This is why our database may display a large integer instead of a normal PKR amount.

**QA takeaway:** An HTTP success response confirms that the API accepted the request. Database verification helps confirm that the expected financial change actually occurred.

## 4.8 Practical Example: Checking Transactions

Suppose Ali Khan makes three transactions:

1. Deposit PKR 5,000.
2. Withdrawal PKR 2,000.
3. Transfer PKR 1,000.

As QA engineers, we should verify that all three transactions were recorded.

Example:

```sql
SELECT * FROM transactions
ORDER BY transaction_id DESC;
```

This retrieves transaction records, showing the latest transaction IDs first.

We can also count the records:

```sql
SELECT COUNT(*) FROM transactions;
```

This helps us check how many transaction records exist.

If all three operations succeed, we should expect three corresponding transaction records to be created.

**QA takeaway:** A successful API response is not our only evidence. We should also verify that the expected transaction records exist in the database.

## 4.9 Why Database Testing Matters

Imagine the following situation:

| Check | Result |
|---|---|
| API response | HTTP 200 |
| Expected balance | PKR 91,000 |
| Actual database balance | PKR 96,000 |

The API returned a successful HTTP status, but the database contains an incorrect balance.

This is a defect.

Database testing helps QA engineers identify problems that may not be obvious from the API response alone.

Some important database checks include:

- Was the account balance updated correctly?
- Was the transaction recorded?
- Were duplicate transactions created?
- Did a failed withdrawal leave the balance unchanged?
- Were the correct debit and credit ledger entries created?
- Do the debit and credit entries balance for each transaction?

**QA takeaway:** API testing checks the application's responses. Database testing helps verify that the underlying financial records are correct.

## 4.10 Important SQL Safety Rules

Some SQL commands can permanently modify or delete data.

For example:

```sql
UPDATE accounts
SET balance = 0;
```

This updates every account's balance to zero because there is no `WHERE` condition.

Similarly:

```sql
DELETE FROM accounts;
```

This deletes every record from the accounts table.

As QA engineers, we must be careful when executing database commands.

**Golden rule:** Start with `SELECT` when inspecting data. Never execute `UPDATE` or `DELETE` on important databases without understanding the impact.

## 4.11 Key Takeaways

By completing this chapter, you should understand:

1. A database stores application information.
2. SQL is used to communicate with relational databases.
3. SQLite is the database system used in our project.
4. Tables contain rows and columns.
5. `SELECT` retrieves data.
6. `WHERE` filters records.
7. `ORDER BY` sorts records.
8. `COUNT` counts records.
9. Database validation helps QA verify actual application behaviour.
10. Our banking application stores monetary values in integer paisa.

---

## 4.12 Chapter 4 Quiz

Answer these five questions to test your understanding.

**Question 1. What does SQL stand for?**

A. Software Query Language

B. Structured Query Language

C. System Quality Language

D. Simple Question Language

**Question 2. What is SQLite in our project?**

A. An API testing tool

B. A programming language

C. A relational database system

D. A browser automation framework

**Question 3. Which SQL command retrieves records from a table?**

A. DELETE

B. UPDATE

C. SELECT

D. INSERT

**Question 4. What is the purpose of the WHERE clause?**

A. To filter records based on a condition

B. To delete a database

C. To sort records

D. To count all tables

**Question 5. Our API returns HTTP 200 after a deposit. What should QA do next?**

A. Automatically mark the test as passed

B. Ignore the database

C. Verify the updated account balance and transaction records

D. Restart the application

---

**End of Chapter 4**