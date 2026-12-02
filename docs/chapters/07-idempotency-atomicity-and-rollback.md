# Chapter 7: Idempotency, Atomicity and Rollback

## Introduction

In financial applications, a single transaction can have serious consequences if it is processed incorrectly.

Imagine a customer clicks the Transfer button twice because the application is slow.

What happens if the bank transfers the same money twice?

Or imagine the application deducts money from one account but crashes before adding it to the receiving account.

These situations can cause financial inconsistencies.

Three important concepts help prevent these problems:

- Idempotency
- Atomicity
- Rollback

In this chapter, we will understand these concepts and learn how QA engineers test them.

## Learning Objectives

By the end of this chapter, you should understand:

- What idempotency means.
- Why duplicate financial transactions are dangerous.
- How idempotency keys work.
- How to test repeated API requests.
- What atomicity means.
- What database transactions are.
- How rollback works.
- How to test database failures.
- What we implemented in our FinTech project.

---

## 7.1 What Is Idempotency?

Idempotency means that performing the same operation multiple times produces the same final result as performing it once.

Let's consider a banking example.

Ali has PKR 50,000.

He sends a request to deposit PKR 5,000.

The first request succeeds:

- Initial balance: PKR 50,000
- Deposit: PKR 5,000
- Final balance: PKR 55,000

Now imagine the customer accidentally sends the exact same request again.

Without duplicate protection:

- Initial balance: PKR 55,000
- Second deposit: PKR 5,000
- Final balance: PKR 60,000

The customer has received the deposit twice.

This is a duplicate transaction problem.

With idempotency, the application recognizes that the second request is a replay of the original operation.

Expected result:

- First request: Deposit PKR 5,000.
- Second request: Return the original result.
- Final balance: PKR 55,000.

The money is deposited only once.

**Remember:** Idempotency prevents the same operation from being processed repeatedly when it should only happen once.

## 7.2 Why Is Idempotency Important in Banking?

Financial applications frequently experience situations where a request may be repeated.

Examples:

1. A customer clicks the Pay button twice.
2. A mobile application retries a request after a network timeout.
3. The server processes a request, but the response never reaches the customer.
4. A payment gateway sends the same notification more than once.
5. An application automatically retries an unsuccessful network call.

Without duplicate protection, these situations can result in:

- Duplicate deposits.
- Duplicate withdrawals.
- Duplicate transfers.
- Incorrect account balances.
- Incorrect financial records.

Idempotency helps protect financial operations from these problems.

## 7.3 What Is an Idempotency Key?

An idempotency key is a unique identifier sent with an API request.

It helps the application recognize repeated requests belonging to the same operation.

Example:

```http
POST /api/accounts/1001/deposit
Idempotency-Key: deposit-abc-123
```

Request body:

```json
{
  "amount": 5000
}
```

The application stores the key along with the result of the original request.

When the same request arrives again with the same key, the application can recognize it as a replay.

### Example workflow

| Request | Idempotency key | Expected behaviour |
|---|---|---|
| First deposit | deposit-abc-123 | Process deposit |
| Second identical request | deposit-abc-123 | Return original result |
| Third identical request | deposit-abc-123 | Return original result |

The account should receive only one deposit.

### What if the same key is used with different data?

Imagine the first request is:

```json
{
  "amount": 5000
}
```

The second request uses the same key but changes the amount:

```json
{
  "amount": 10000
}
```

The application should reject this conflicting request.

Our FinTech project returns HTTP 409 Conflict when an existing idempotency key is reused with a different request.

This prevents one operation identifier from being used for two different financial instructions.

## 7.4 How QA Engineers Test Idempotency

A QA engineer should test several scenarios.

| Test scenario | Expected result |
|---|---|
| First request with a new key | Operation succeeds |
| Same request with same key | Original result returned |
| Same key used three times | Operation processed only once |
| Same key with changed amount | Conflict response |
| New key with same amount | New operation processed |
| Duplicate transfer request | Money transferred only once |

### Example: Deposit idempotency

Initial balance:

PKR 50,000.

First request:

- Amount: PKR 5,000
- Key: deposit-abc-123
- Expected balance: PKR 55,000.

Second identical request:

- Amount: PKR 5,000
- Key: deposit-abc-123
- Expected balance: PKR 55,000.

The balance must not increase to PKR 60,000.

### Important distinction

Idempotency does not mean that two requests with identical amounts are always duplicates.

For example:

- First deposit: PKR 5,000 with key A.
- Second deposit: PKR 5,000 with key B.

These are two separate operations because they have different idempotency keys.

The second deposit can legitimately increase the balance again.

## 7.5 What Is Atomicity?

Atomicity is a database transaction property.

It means an operation must either complete entirely or have no partial effect.

This is commonly described as:

**All or nothing.**

Let's consider a transfer.

Ali transfers PKR 10,000 to Sara.

A successful transfer requires two important balance changes:

1. Deduct PKR 10,000 from Ali.
2. Add PKR 10,000 to Sara.

Both changes must succeed.

What if the application deducts money from Ali but encounters a database error before crediting Sara?

Without atomicity:

- Ali loses PKR 10,000.
- Sara receives nothing.
- The accounts become financially inconsistent.

With atomicity:

- The entire transfer is cancelled.
- Ali's original balance is restored.
- Sara's balance remains unchanged.

This is the all-or-nothing principle.

## 7.6 What Is a Database Transaction?

A database transaction is a group of database operations treated as one logical unit.

For example, a transfer may require:

1. Reading Ali's balance.
2. Checking whether sufficient funds exist.
3. Deducting money from Ali.
4. Adding money to Sara.
5. Creating a transaction record.
6. Creating ledger entries.

These operations belong together.

A database transaction ensures they are committed together or rolled back if something goes wrong.

In SQLite, database transactions can be controlled using commands such as:

```sql
BEGIN TRANSACTION;
```

To save the changes:

```sql
COMMIT;
```

To cancel the changes:

```sql
ROLLBACK;
```

### Simple workflow

```text
Start database transaction
          |
          v
    Deduct from Ali
          |
          v
    Credit Sara
          |
          v
    Create transaction record
          |
          v
    Create ledger entries
          |
          v
       Everything OK?
          |
      +---+---+
      |       |
     Yes      No
      |       |
      v       v
    COMMIT  ROLLBACK
      |       |
      v       v
   Save all  Cancel all
   changes   changes
```

The actual order of operations depends on the application implementation.

## 7.7 What Is Rollback?

Rollback means cancelling database changes made within an uncommitted transaction.

Imagine:

Ali has PKR 20,000.

Sara has PKR 10,000.

Ali transfers PKR 5,000 to Sara.

The application:

1. Deducts PKR 5,000 from Ali.
2. Encounters a database error before completing the operation.

A rollback restores the original state.

| Account | Before | After failed transfer |
|---|---:|---:|
| Ali | PKR 20,000 | PKR 20,000 |
| Sara | PKR 10,000 | PKR 10,000 |

No partial transfer should remain.

### COMMIT vs ROLLBACK

| COMMIT | ROLLBACK |
|---|---|
| Saves transaction changes | Cancels uncommitted changes |
| Used after successful operations | Used after failures |
| Makes changes permanent | Restores previous database state |

**Remember:** COMMIT saves the work. ROLLBACK cancels the incomplete work.

## 7.8 How QA Engineers Test Atomicity and Rollback

Testing only successful transfers is not enough.

A QA engineer should also test what happens when failures occur during the operation.

Important scenarios:

| Scenario | Expected behaviour |
|---|---|
| Successful transfer | Both account balances update |
| Database error after debit | Entire transfer rolls back |
| Database error before credit | No partial balance changes |
| Ledger insertion failure | Transfer and balance changes roll back |
| Transaction record insertion failure | Related changes roll back |
| Insufficient funds | Transfer rejected without balance changes |

### What should QA verify?

After a failed operation:

1. The sender's balance remains unchanged.
2. The receiver's balance remains unchanged.
3. No incomplete transaction record remains.
4. No incorrect ledger entries remain.
5. The API returns an appropriate error response.

This is particularly important in financial applications.

## 7.9 Understanding ACID Properties

Atomicity is one of four important database properties known as ACID.

| Property | Meaning |
|---|---|
| Atomicity | All operations succeed or all are rolled back |
| Consistency | Data remains valid according to database rules |
| Isolation | Concurrent transactions should not interfere incorrectly |
| Durability | Committed changes survive failures |

### Simple examples

**Atomicity:** A transfer cannot partially complete.

**Consistency:** Account balances must follow the application's financial rules.

**Isolation:** Two customers withdrawing money simultaneously should not cause incorrect balance calculations.

**Durability:** Once a successful transaction is committed, its data should persist even if the application restarts.

These properties help maintain database reliability.

## 7.10 Practical Difference Between Idempotency and Atomicity

These concepts solve different problems.

| Idempotency | Atomicity |
|---|---|
| Prevents duplicate processing | Prevents partial database operations |
| Handles repeated requests | Handles incomplete transactions |
| Uses an operation identifier such as an idempotency key | Uses database transaction boundaries |
| Example: Same deposit request sent twice | Example: Transfer fails after deduction |

A financial application may need both.

Idempotency protects against duplicate requests, while atomicity protects against incomplete database operations.

## 7.11 What We Actually Implemented in Our FinTech Project

Our simulated banking API includes idempotency and atomicity-related behaviour.

### Idempotency implementation

The Postman collection contains three idempotency scenarios:

1. Deposit idempotency.
2. Withdrawal idempotency.
3. Transfer idempotency.

We verified that:

- The first request processes successfully.
- Repeating the same request with the same key does not process the operation again.
- The original result is returned.
- Reusing an existing key with a different payload returns HTTP 409 Conflict.

### Atomicity and rollback implementation

The application uses database transactions for financial operations.

We also performed controlled database failure testing.

By introducing database trigger failures, we verified that incomplete operations did not leave partial financial changes.

### Actual project automation

Our Postman/Newman automation contains:

| Metric | Result |
|---|---:|
| API requests | 18 |
| Test scripts | 18 |
| Assertions | 77 |
| Failed assertions | 0 |

Our GitHub Actions pipeline also executes these tests automatically.

### Important project limitation

The project demonstrates basic idempotency, atomicity and rollback behaviour in a simulated banking application.

It does not implement a complete production payment-processing system.

For example, distributed payment processing, concurrent request stress testing, external payment gateway recovery and long-term idempotency key retention are outside the implemented scope.

## 7.12 Common QA Testing Mistakes

### Mistake 1: Testing only the first request

A deposit works once, so the tester assumes everything is correct.

**Better approach:** Repeat the same request with the same idempotency key.

### Mistake 2: Checking only the API response

The API returns an error, but the sender's balance was already deducted.

**Better approach:** Verify the database state after failure.

### Mistake 3: Confusing idempotency with atomicity

Both concepts are related to financial reliability, but they solve different problems.

**Better approach:** Test duplicate requests and partial failures separately.

### Mistake 4: Ignoring ledger records

Both account balances look correct, but the ledger contains incomplete entries.

**Better approach:** Verify transaction records and ledger entries too.

### Mistake 5: Assuming rollback works without testing it

A developer says database transactions are implemented, so QA skips failure testing.

**Better approach:** Introduce controlled failures and verify that changes are rolled back.

## 7.13 Key Takeaways

1. Idempotency prevents duplicate processing of the same operation.
2. Idempotency keys identify repeated requests.
3. Reusing a key with a different payload should be handled according to the API contract.
4. Atomicity means all-or-nothing execution.
5. Database transactions group related operations.
6. COMMIT saves successful changes.
7. ROLLBACK cancels incomplete changes.
8. ACID describes four important database properties.
9. Idempotency and atomicity solve different problems.
10. QA engineers must verify database state after failures.

## 7.14 Chapter 7 Quiz

**Question 1:** What is the main purpose of idempotency?

A. To increase database size.

B. To prevent duplicate processing of the same operation.

C. To make every request slower.

D. To delete transaction history.

**Question 2:** What does an idempotency key help an API identify?

A. The customer's password.

B. The database server.

C. A repeated request belonging to the same operation.

D. The HTTP method.

**Question 3:** What does atomicity mean?

A. An operation completes entirely or is rolled back.

B. Every API request must return HTTP 200.

C. A database can only store one transaction.

D. Every account must have the same balance.

**Question 4:** Which SQL command cancels uncommitted database changes?

A. SELECT

B. INSERT

C. COMMIT

D. ROLLBACK

**Question 5:** A transfer deducts money from Ali but fails before crediting Sara. What should happen?

A. Ali permanently loses the money.

B. Sara receives the money later without any database checks.

C. The incomplete transfer is rolled back.

D. The application ignores the failure.

---

**End of Chapter 7**

*Next chapter: Postman API Automation.*