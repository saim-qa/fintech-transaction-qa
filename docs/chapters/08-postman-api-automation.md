# Chapter 8: Postman API Automation

Postman is more than a tool for sending API requests manually. It can also automate API testing by running JavaScript assertions against API responses.

In this chapter, we will understand how to turn individual API requests into an organized and reusable automated test collection.

We will use our FinTech banking project as the practical example.

## Learning Objectives

By the end of this chapter, you will understand:

- What Postman is and how it helps QA engineers.
- The difference between a request and a collection.
- How to configure API requests.
- How to use variables in Postman.
- How to write automated tests using JavaScript.
- How to validate API responses.
- How to organize positive and negative API test scenarios.
- How our FinTech Postman collection was built.

---

## 8.1 What Is Postman?

Postman is an API development and testing tool.

It allows us to send HTTP requests to an API and inspect the responses.

For example, suppose we want to deposit PKR 5,000 into Ali's account.

Our API endpoint might be:

`POST http://localhost:3000/api/accounts/1001/deposit`

We can send this request using Postman and inspect the response.

Without Postman, we would need another way to construct and send the HTTP request.

**Simple analogy:**

Think of Postman as a remote control for an API. We use it to send instructions and observe how the application responds.

## 8.2 Understanding an API Request in Postman

An API request generally contains several important parts.

| Component | Purpose |
|---|---|
| HTTP Method | Defines the type of operation |
| URL | Specifies the API endpoint |
| Headers | Provides additional request information |
| Body | Sends data to the API |
| Tests | Validates the API response |

For example, a deposit request:

**Method:** `POST`

**URL:** `http://localhost:3000/api/accounts/1001/deposit`

**Body:**

```json
{
  "amount": 5000
}
```

The API receives this request and processes the deposit.

Postman then displays the response, which we can inspect and validate.

## 8.3 Understanding Postman Collections

A collection is a group of related API requests.

Imagine testing a banking application with these operations:

- Get all accounts.
- Get a single account.
- Deposit money.
- Withdraw money.
- Transfer money.
- Check transaction history.

Instead of creating and managing each request separately, we can organize them into one Postman collection.

Our project uses:

`FinTech-Ledger.postman_collection.json`

This collection contains 18 API requests.

**Why collections are useful:**

1. Keep related requests organized.
2. Reuse requests.
3. Run multiple requests together.
4. Add automated tests to individual requests.
5. Export and share the collection.
6. Execute the collection through Newman.

A collection turns separate API requests into an organized testing suite.

## 8.4 Configuring a Request

Let's understand the main steps involved in configuring an API request.

**Step 1: Select the HTTP method**

For a deposit operation, we select:

`POST`

**Step 2: Enter the URL**

```text
http://localhost:3000/api/accounts/1001/deposit
```

**Step 3: Configure the request body**

Select the Body tab, choose raw, and select JSON.

Enter:

```json
{
  "amount": 5000
}
```

**Step 4: Send the request**

Click Send.

Postman sends the request to our Express API.

**Step 5: Inspect the response**

Check:

- HTTP status code.
- Response body.
- Response time.
- Returned transaction information.
- Whether the operation produced the expected result.

Remember: receiving a successful HTTP response does not automatically mean the banking operation was correct.

## 8.5 What Are Postman Variables?

Variables allow us to store values and reuse them in multiple requests.

For example, our API's base URL is:

```text
http://localhost:3000
```

Instead of repeating this URL in every request, we can create a variable:

```text
baseUrl = http://localhost:3000
```

Then use:

```text
{{baseUrl}}/api/accounts/1001/deposit
```

Postman replaces `{{baseUrl}}` with the stored value when sending the request.

**Why use variables?**

Imagine moving the application from a local environment to a test server.

Without variables, we might need to update the URL in every request.

With variables, we can update the base URL in one place.

Common examples include:

| Variable | Example |
|---|---|
| baseUrl | http://localhost:3000 |
| accountId | 1001 |
| amount | 5000 |

Variables make collections easier to maintain and reuse.

## 8.6 What Are Postman Tests?

This is where Postman becomes an API automation tool.

Postman allows us to write JavaScript code that checks whether an API response meets our expectations.

These checks are called assertions.

For example, suppose a successful deposit should return HTTP status code 200.

We can write:

```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});
```

Postman executes this test after receiving the response.

If the status code is 200, the test passes.

If the status code is different, the test fails.

**Important terms:**

- `pm`: Postman's scripting interface.
- `pm.test()`: Defines an individual test.
- `pm.response`: Provides access to the API response.
- `pm.response.to.have.status(200)`: Checks the HTTP status code.

A test is not successful simply because the request was sent. Its assertions must also pass.

## 8.7 Validating the Response Body

Checking the status code is useful, but it is not enough.

We should also validate the response body.

For example, imagine a successful deposit returns:

```json
{
  "message": "Deposit successful",
  "accountId": "1001",
  "amount": 5000
}
```

We can validate the returned amount:

```javascript
pm.test("Deposit amount is correct", function () {
    const response = pm.response.json();

    pm.expect(response.amount).to.eql(5000);
});
```

We can also validate the account ID:

```javascript
pm.test("Correct account ID is returned", function () {
    const response = pm.response.json();

    pm.expect(response.accountId).to.eql("1001");
});
```

These examples assume the API returns those fields in the response. Actual assertions must match the real response structure.

**Why is this important?**

An API might return HTTP 200 but contain an incorrect amount or account ID.

A status-code assertion alone would not detect that problem.

## 8.8 Understanding pm.expect()

`pm.expect()` is used to compare actual values with expected values.

Here are some common examples:

| Assertion | What it checks |
|---|---|
| `pm.expect(value).to.eql(5000)` | Value equals 5000 |
| `pm.expect(value).to.be.true` | Value is true |
| `pm.expect(value).to.be.false` | Value is false |
| `pm.expect(value).to.be.an("array")` | Value is an array |
| `pm.expect(value).to.have.lengthOf(3)` | Array or string has length 3 |

Example:

```javascript
pm.test("Response contains an account ID", function () {
    const response = pm.response.json();

    pm.expect(response.accountId).to.exist;
});
```

An assertion compares what actually happened with what should have happened.

## 8.9 Positive and Negative API Automation

A good API automation collection should cover both successful and unsuccessful scenarios.

**Positive testing**

Positive tests check whether valid requests work correctly.

Examples:

- Deposit a valid amount.
- Withdraw money when sufficient funds are available.
- Transfer money between valid accounts.
- Retrieve an existing account.

**Negative testing**

Negative tests check whether the API correctly rejects invalid requests.

Examples:

- Withdraw more money than the account balance.
- Submit a zero amount.
- Submit a negative amount.
- Submit a decimal amount when only whole paisa values are accepted.
- Transfer money to an invalid account.
- Transfer money to the same account.

For example, an insufficient-funds test should validate more than the error response.

It should also verify that the account balance remains unchanged.

This is especially important in financial applications.

## 8.10 Organizing Test Scripts

A Postman request can have its own test script.

For example:

```javascript
pm.test("Request returns a successful response", function () {
    pm.response.to.have.status(200);
});
```

We can add several assertions to one request.

For a banking operation, useful checks might include:

1. Correct HTTP status code.
2. Correct response message.
3. Correct transaction amount.
4. Correct account information.
5. No unexpected balance changes.

We should keep test names clear and meaningful.

For example:

- `Status code is 200`
- `Deposit amount is correct`
- `Account balance is updated`
- `Failed withdrawal does not change balance`

Clear test names make failures easier to investigate.

## 8.11 Why Test Execution Order Matters

Some API tests depend on earlier operations.

For example:

1. Retrieve Ali's account.
2. Deposit PKR 5,000.
3. Withdraw PKR 2,000.
4. Transfer PKR 1,000 to Sara.
5. Verify the resulting balances.

The expected balance after each operation depends on the previous operation.

This is called test dependency.

If tests share the same database, their execution order and starting data matter.

For reliable automation, we should:

- Use a predictable test database.
- Prepare the required test data.
- Avoid depending on unknown previous balances.
- Keep tests isolated where practical.
- Verify the final database state when necessary.

Our FinTech project uses a separate test database for automated execution. This prevents automated tests from modifying the original local banking database.

## 8.12 What Is a Postman Collection Runner?

The Collection Runner allows us to execute multiple requests from a collection.

Instead of clicking Send 18 times, we can run the entire collection.

The Runner executes the requests and their associated test scripts.

After execution, Postman displays a summary containing information such as:

- Total requests.
- Passed tests.
- Failed tests.
- Execution duration.

This is useful when a QA engineer wants to execute a complete API regression suite.

## 8.13 What We Actually Built in Our FinTech Project

We created a Postman collection named:

`FinTech-Ledger.postman_collection.json`

It contains 18 requests covering account operations, deposits, withdrawals, transfers, validation errors, and idempotency.

Our collection includes:

| Test area | Examples |
|---|---|
| Account management | Retrieve all accounts and individual accounts |
| Deposits | Successful deposit and idempotency |
| Withdrawals | Successful withdrawal, insufficient funds, invalid amounts |
| Transfers | Successful transfer, insufficient funds, invalid receiver, same account |
| Idempotency | Deposit, withdrawal, and transfer replay scenarios |
| Data integrity | Balance checks before and after failed operations |

### Actual automation results

Our collection was executed using Newman.

| Metric | Result |
|---|---:|
| Total requests | 18 |
| Test scripts | 18 |
| Assertions | 77 |
| Failed tests | 0 |

All 18 requests passed, with 77 successful assertions.

We also generated an HTML report using the Newman HTML Extra reporter.

The collection was subsequently integrated into GitHub Actions so that it could run automatically in our CI pipeline.

**Important distinction:** Postman helped us create and organize the API tests. Newman allowed us to execute the exported collection outside the Postman application.

## 8.14 Common Postman Automation Mistakes

| Mistake | Why it is a problem |
|---|---|
| Checking only HTTP status codes | Incorrect response data can go unnoticed |
| Using hardcoded values everywhere | Tests become difficult to maintain |
| Ignoring negative scenarios | Invalid requests may not be handled correctly |
| Depending on unknown database state | Tests can become unreliable |
| Using unclear test names | Failures become difficult to investigate |
| Not checking database integrity | Financial data problems may remain undetected |
| Treating a passing request as proof of correctness | The response may still contain incorrect business data |

A strong API test validates both the response and the expected business behaviour.

## 8.15 Key Takeaways

1. Postman is used to send and test API requests.
2. A collection groups related API requests.
3. Variables make requests reusable and easier to maintain.
4. Postman tests use JavaScript assertions.
5. Positive and negative scenarios are both important.
6. Test execution order and database state can affect results.
7. The Collection Runner executes multiple requests together.
8. Our FinTech collection contains 18 requests and 77 assertions.
9. Newman can execute exported Postman collections outside Postman.

**Remember:** Postman creates and organizes the API tests. Newman helps execute those tests from the command line and CI pipelines.

---

## Chapter 8 Quiz

**1. What is the main purpose of a Postman collection?**

A. To store database tables  
B. To organize related API requests  
C. To replace the backend application  
D. To create an operating system  

**2. What is the purpose of a Postman variable such as `{{baseUrl}}`?**

A. To store and reuse values  
B. To delete API requests  
C. To create database backups  
D. To change HTTP status codes  

**3. Which function is commonly used to define a Postman test?**

A. `console.log()`  
B. `pm.response()`  
C. `pm.test()`  
D. `database.test()`  

**4. Why should we test negative API scenarios?**

A. To make the collection larger  
B. To check whether invalid requests are handled correctly  
C. To avoid testing successful requests  
D. To increase response time  

**5. What is Newman used for?**

A. Creating SQLite tables  
B. Designing API endpoints  
C. Executing Postman collections from the command line  
D. Replacing GitHub Actions  

---

**End of Chapter 8**

**Next Chapter:** Chapter 9 — Newman and HTML Reporting.