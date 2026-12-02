# Chapter 6: Positive and Negative API Testing

## Introduction

In the previous chapters, we learned about APIs, HTTP, SQL, banking transactions and financial ledgers.

Now we will learn how QA engineers test APIs using different types of test data.

An API may work correctly when we provide valid information, but what happens when we send invalid information?

For example:

- What happens if a customer deposits PKR 5,000?
- What happens if a customer tries to deposit PKR -5,000?
- What happens if the amount is zero?
- What happens if the account does not exist?

A QA engineer must test both successful and unsuccessful scenarios.

## Learning Objectives

By the end of this chapter, you should understand:

- Positive API testing.
- Negative API testing.
- Boundary Value Analysis.
- Equivalence Partitioning.
- Required and optional fields.
- Data type validation.
- HTTP status code validation.
- Error response validation.
- Database verification.
- API response schema validation.
- Basic API security testing.
- Test data management and isolation.
- Practical API test case design.

---

## 6.1 What Is Positive Testing?

Positive testing means providing valid input to an application and checking whether it behaves as expected.

Let's consider our simulated banking application.

Example: A customer wants to deposit PKR 5,000.

**Request:**

`POST /api/accounts/1001/deposit`

```json
{
  "amount": 5000
}
```

Expected behaviour:

1. The application accepts the request.
2. The account balance increases by PKR 5,000.
3. A transaction record is created.
4. Appropriate ledger entries are created.
5. The API returns a successful response.

Example:

| Item | Expected result |
|---|---|
| Account ID | 1001 |
| Initial balance | PKR 10,000 |
| Deposit amount | PKR 5,000 |
| Final balance | PKR 15,000 |
| Expected status | 200, if defined by the API contract |

The QA engineer verifies that the application performs the operation correctly.

**Remember:** Positive testing checks whether valid operations work correctly.

## 6.2 What Is Negative Testing?

Negative testing means providing invalid or unexpected input and checking whether the application handles it correctly.

Example: A customer tries to deposit a negative amount.

```json
{
  "amount": -5000
}
```

Expected behaviour:

- The application rejects the request.
- An appropriate error response is returned.
- The account balance remains unchanged.
- No successful transaction or incorrect ledger entry is created.

Other negative scenarios:

| Scenario | Example input | Expected behaviour |
|---|---|---|
| Negative amount | -5000 | Reject |
| Zero amount | 0 | Reject |
| Invalid account | 9999 | Reject |
| Missing amount | No amount field | Reject |
| Incorrect data type | "hello" | Reject |
| Insufficient funds | Withdraw more than balance | Reject |

**Remember:** A negative test is successful when the application correctly rejects invalid input.

## 6.3 What Is Boundary Value Analysis?

Boundary Value Analysis (BVA) is a testing technique that focuses on the limits of an accepted input range.

Why?

Because software defects frequently occur around boundaries.

Imagine our deposit API accepts positive whole-number amounts, with a maximum deposit of PKR 100,000.

The valid range is:

PKR 1 to PKR 100,000.

Important boundary test cases:

| Test | Amount | Expected result |
|---|---:|---|
| Below minimum | 0 | Reject |
| Minimum valid | 1 | Accept |
| Just above minimum | 2 | Accept |
| Just below maximum | 99,999 | Accept |
| Maximum valid | 100,000 | Accept |
| Above maximum | 100,001 | Reject |

This approach helps identify defects that ordinary positive and negative tests might miss.

**Important:** The PKR 100,000 limit is an illustrative example, not a confirmed limit in our project API. Always obtain actual boundaries from business requirements or the API specification.

## 6.4 What Is Equivalence Partitioning?

Equivalence Partitioning is a testing technique in which we divide input data into groups expected to behave similarly.

Instead of testing every possible value, we select representative values from each group.

Imagine a deposit API accepts positive whole-number amounts.

We can divide the inputs into three groups:

| Group | Example | Expected behaviour |
|---|---|---|
| Valid positive amounts | 100, 500, 5000 | Accept |
| Zero and negative amounts | 0, -100 | Reject |
| Invalid data types | "hello", null | Reject |

Instead of testing hundreds of different negative values, we can select representative values from each group.

This makes testing more efficient while maintaining useful coverage.

### BVA vs Equivalence Partitioning

| Boundary Value Analysis | Equivalence Partitioning |
|---|---|
| Focuses on limits | Focuses on groups |
| Tests values near boundaries | Tests representative values |
| Example: 0, 1, 2 | Example: positive, negative, invalid type |

Both techniques can be used together.

## 6.5 Required and Optional Fields

API requests often contain required and optional fields.

Consider this example:

```json
{
  "amount": 5000,
  "description": "Monthly deposit"
}
```

For this example:

- `amount` is required.
- `description` is optional.

Possible test cases:

| Scenario | Request | Expected behaviour |
|---|---|---|
| Both fields provided | Amount + description | Accept |
| Optional field missing | Amount only | Accept |
| Required field missing | Description only | Reject |
| Both fields missing | Empty object | Reject |

A QA engineer should understand which fields are mandatory and which are optional.

Do not assume that every field is required.

Check the API requirements or implementation.

## 6.6 Data Type Validation

JSON supports different data types.

| Data type | Example |
|---|---|
| String | `"Ali"` |
| Number | `5000` |
| Boolean | `true` |
| Null | `null` |
| Array | `[100, 200]` |
| Object | `{"amount": 5000}` |

Consider the deposit API.

Correct:

```json
{
  "amount": 5000
}
```

Incorrect data type:

```json
{
  "amount": "5000"
}
```

Although both contain the digits 5000, the first is a number and the second is a string.

Other useful test cases:

```json
{
  "amount": true
}
```

```json
{
  "amount": null
}
```

```json
{
  "amount": []
}
```

The API should validate the amount according to its requirements.

For our project, the intended amount format is a positive whole-number amount.

## 6.7 HTTP Status Code Validation

A QA engineer should verify the HTTP status code returned by an API.

Common status codes:

| Status | Meaning | Example |
|---|---|---|
| 200 | OK | Successful request |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input |
| 401 | Unauthorized | Authentication missing or invalid |
| 403 | Forbidden | Permission denied |
| 404 | Not Found | Account does not exist |
| 409 | Conflict | Idempotency conflict |
| 500 | Internal Server Error | Unexpected server failure |

The exact status code depends on the API contract.

A successful HTTP response does not automatically mean the business operation was correct.

For example:

- API returns 200.
- Customer balance remains unchanged after a successful deposit.

The HTTP request succeeded, but the banking operation failed.

This is a functional defect.

## 6.8 Error Response Validation

Negative testing should not stop after checking the status code.

We should also inspect the response body.

Example:

```json
{
  "error": "Insufficient funds"
}
```

A QA engineer should verify:

1. The correct status code is returned.
2. The error message is meaningful.
3. The response structure is correct.
4. No sensitive information is exposed.
5. The account balance remains unchanged.
6. No incorrect transaction or ledger records are created.

A poor error response might expose database details, SQL statements or internal server information.

That can become a security concern.

## 6.9 Database Verification After API Requests

API testing should not always stop at the API response.

For financial applications, database verification is especially important.

Example:

Ali has PKR 10,000.

He attempts to withdraw PKR 15,000.

Expected result:

- API rejects the withdrawal.
- Balance remains PKR 10,000.
- No successful withdrawal transaction is created.
- No incorrect ledger entries are created.

We can verify the balance using SQL:

```sql
SELECT account_number, balance_paisa
FROM accounts
WHERE account_number = '1001';
```

We can verify transaction records:

```sql
SELECT *
FROM transactions
ORDER BY id DESC;
```

And ledger entries:

```sql
SELECT *
FROM ledger_entries
ORDER BY id DESC;
```

The important lesson is that an API response alone may not reveal every data integrity defect.

## 6.10 Building a Practical API Test Case Matrix

A test case matrix organizes scenarios so that a QA engineer can track what needs to be tested.

Example: Deposit API.

| Test ID | Scenario | Input | Expected result |
|---|---|---|---|
| DEP-001 | Valid deposit | 5000 | Success |
| DEP-002 | Negative amount | -5000 | Rejected |
| DEP-003 | Zero amount | 0 | Rejected |
| DEP-004 | Missing amount | No amount | Rejected |
| DEP-005 | String amount | "5000" | Rejected |
| DEP-006 | Null amount | null | Rejected |
| DEP-007 | Invalid account | 9999 | Rejected |
| DEP-008 | Decimal amount | 5000.50 | Rejected |
| DEP-009 | Maximum boundary | 100000 | Depends on configured limit |
| DEP-010 | Above maximum | 100001 | Depends on configured limit |

The last two cases use an illustrative limit. The actual expected result must come from the application requirements.

A useful test case normally contains:

- Test case ID.
- Scenario.
- Preconditions.
- Test data.
- Steps.
- Expected result.
- Actual result.
- Pass/fail status.

## 6.11 Common API Testing Mistakes

### Mistake 1: Checking only the status code

An API returns 200, but the account balance is incorrect.

**Better approach:** Verify the response, database state and business rules.

### Mistake 2: Testing only valid input

An API works for a valid deposit but crashes when the amount is negative.

**Better approach:** Include negative scenarios.

### Mistake 3: Ignoring data types

The API accepts `"5000"` even though the contract requires a number.

**Better approach:** Test strings, numbers, null, booleans and other relevant types.

### Mistake 4: Ignoring boundary values

The API works for 5000 but fails at the minimum or maximum permitted amount.

**Better approach:** Apply Boundary Value Analysis.

### Mistake 5: Ignoring database changes

An API rejects a withdrawal but still creates a transaction record.

**Better approach:** Verify database state after important operations.

### Mistake 6: Assuming every API uses the same status codes

Different APIs may use different status codes for similar business errors.

**Better approach:** Follow the documented API contract.

## 6.12 What We Actually Tested in Our FinTech Project

Our simulated banking API includes positive and negative scenarios.

The Postman collection contains 18 requests.

Examples of positive testing:

- Retrieving all accounts.
- Retrieving a valid account.
- Successful deposit.
- Successful withdrawal.
- Successful transfer.
- Successful idempotency replay.

Examples of negative testing:

- Invalid account ID.
- Insufficient funds.
- Zero withdrawal amount.
- Negative withdrawal amount.
- Decimal withdrawal amount.
- Invalid transfer receiver.
- Transfer to the same account.
- Idempotency key reused with a different request.

### Actual automation results

| Metric | Result |
|---|---:|
| API requests | 18 |
| Test scripts | 18 |
| Assertions | 77 |
| Failed assertions | 0 |

These results were verified in our local Newman report and GitHub Actions pipeline.

The project also includes database checks and ledger reconciliation.

### Important project limitation

Our collection does not cover every possible boundary value, data type, authentication scenario or security test.

The 18 requests represent the implemented test scope, not complete coverage of every possible API behaviour.

## 6.13 API Response Schema Validation

So far, we have learned to check individual response values.

But what if the API returns the correct values in an incorrect response structure?

This is where response schema validation becomes useful.

A response schema describes the expected structure and data types of an API response.

Imagine our API should return:

```json
{
  "account_id": "1001",
  "balance": 15000,
  "currency": "PKR"
}
```

A QA engineer should verify:

- `account_id` exists and is a string.
- `balance` exists and is a number.
- `currency` exists and is a string.
- The response contains the required fields.

For example, in Postman:

```javascript
const response = pm.response.json();

pm.test("Account response has required fields", function () {
    pm.expect(response).to.have.property("account_id");
    pm.expect(response).to.have.property("balance");
    pm.expect(response).to.have.property("currency");
});

pm.test("Balance is a number", function () {
    pm.expect(response.balance).to.be.a("number");
});
```

This example demonstrates the concept. The actual field names and expected types must match the API response.

**Why is this important?**

An API might return the correct balance but accidentally change its data type from a number to a string.

Schema validation helps detect these structural changes.

## 6.14 Basic API Security Testing

API testing is not limited to checking whether an endpoint works.

QA engineers should also consider whether the API protects information and restricts access correctly.

Two important concepts are:

**Authentication: Who are you?**

Authentication verifies the identity of a user or system.

Example: A customer signs in using valid credentials and receives an authentication token.

**Authorization: What are you allowed to do?**

Authorization checks whether an authenticated user has permission to perform a particular action.

Example:

Customer Ali should not be able to view or modify Sara's private account information without permission.

Useful security test scenarios include:

| Scenario | Expected behaviour |
|---|---|
| Missing authentication token | Access rejected if authentication is required |
| Invalid token | Access rejected |
| Expired token | Access rejected |
| Customer accesses another customer's account | Access denied |
| User attempts an unauthorized transaction | Access denied |

Another important check is sensitive data exposure.

An API should not unnecessarily return:

- Passwords.
- Authentication secrets.
- Private customer information.
- Internal database details.

**Important project limitation:** These are additional API security testing concepts. Our current FinTech collection does not implement a complete authentication and authorization test suite.

## 6.15 Test Data Management and Isolation

Test data is the information used while executing test cases.

For our banking application, test data includes:

- Account IDs.
- Account balances.
- Deposit amounts.
- Withdrawal amounts.
- Transfer amounts.
- Transaction records.

Why does test data matter?

Imagine we run a test that deposits PKR 5,000 into Ali's account.

The next time we execute the same test, the account already has the additional PKR 5,000.

If our test expects the original balance, it may fail.

This can make automated tests unreliable.

### What Is Test Data Isolation?

Test data isolation means keeping test execution separate from unrelated data and environments.

In our project, we use two database files:

| Database | Purpose |
|---|---|
| `fintech.db` | Local application database |
| `fintech-test.db` | Isolated test database |

Our GitHub Actions workflow sets:

```yaml
env:
  DB_FILE: fintech-test.db
```

This ensures that CI uses the test database instead of the default local database.

The workflow also initializes the test database before running Newman.

This provides a predictable starting point for automated testing.

**Important:** Never reset the original local database when you intend to initialize only the test database. Always verify the `DB_FILE` environment variable before running the seed script.

## 6.16 Additional Input Validation Scenarios

We have already covered several invalid input types.

Let's look at a few more cases.

### Empty string

```json
{
  "amount": ""
}
```

The API should reject this if the amount field requires a positive number.

### Empty object

```json
{}
```

This tests what happens when the entire request body contains no fields.

### Unexpected extra field

```json
{
  "amount": 5000,
  "admin": true
}
```

The API should handle unexpected fields according to its contract.

It should never allow an extra field to bypass business rules or grant unauthorized permissions.

### Incorrect structure

```json
{
  "amount": {
    "value": 5000
  }
}
```

Here, the amount is an object rather than a number.

The API should reject it if a numeric amount is required.

### Why test these cases?

Real users and external systems do not always send perfectly formatted requests.

QA engineers must verify that the API handles unexpected input safely and consistently.

## 6.17 Key Takeaways

1. Positive testing verifies valid operations.
2. Negative testing verifies correct rejection of invalid operations.
3. Boundary Value Analysis focuses on input limits.
4. Equivalence Partitioning divides input into representative groups.
5. Required and optional fields must be tested separately.
6. Data types matter, especially for financial amounts.
7. HTTP status codes and response bodies both need validation.
8. Database verification helps identify data integrity defects.
9. Response schema validation checks API response structure and data types.
10. Authentication and authorization protect API access.
11. Test data isolation helps make automation reliable.
12. Test case matrices help organize coverage.
13. QA engineers must test business behaviour, not just HTTP responses.

## 6.18 Chapter 6 Quiz

**Q1. What is the main purpose of positive testing?**

A. To send invalid data  
B. To verify that valid input produces the expected behaviour  
C. To delete database records  
D. To test only HTTP errors  

**Q2. Which testing technique focuses on values near the minimum and maximum limits?**

A. Equivalence Partitioning  
B. Regression Testing  
C. Boundary Value Analysis  
D. Exploratory Testing  

**Q3. What is the difference between authentication and authorization?**

A. Authentication checks who you are; authorization checks what you can access  
B. Authentication checks database records; authorization checks API response time  
C. Both mean exactly the same thing  
D. Authentication is only for administrators  

**Q4. Why do we use an isolated test database in our CI pipeline?**

A. To store customer passwords  
B. To make API responses slower  
C. To replace the local application database  
D. To provide predictable test data without modifying the local database  

**Q5. What does API response schema validation check?**

A. Only the HTTP response time  
B. The expected response structure and data types  
C. The GitHub repository name  
D. The number of database tables  

---

**Next Chapter:** Chapter 7 — Idempotency, Atomicity, and Rollback.