# Chapter 1: Understanding the FinTech Application

## 1.1 What Are We Building?

Before writing test cases or automating APIs, we need to understand the application we are testing.

In this project, we are working with a simulated banking application.

The application allows users to perform three basic financial operations:

1. Deposit money into an account.
2. Withdraw money from an account.
3. Transfer money from one account to another.

Our objective is not to build a real banking platform. Instead, we want to create a small application that behaves like a basic banking system so we can explore practical software testing concepts.

We will use this application to understand API testing, database validation, financial transaction testing, automation, and Continuous Integration (CI).

**Important:** This is a learning project. It is not connected to any real bank or payment gateway.

## 1.2 Understanding Our Banking Accounts

Our application starts with three accounts.

| Account ID | Account Name | Purpose |
|---|---|---|
| 1001 | Ali Khan | Customer account |
| 1002 | Sara Ahmed | Customer account |
| BANK_CASH | Bank Cash Account | Counter-account for deposits and withdrawals |

Let's understand each account.

**Ali Khan (1001)**

Ali is one of our customers. He can deposit money, withdraw money, and send money to another account.

**Sara Ahmed (1002)**

Sara is another customer. She can receive transfers from Ali and perform other supported banking operations.

**BANK_CASH**

This is not a normal customer account. It represents the bank's cash account in our simplified transaction model.

We use it as the other side of deposits and withdrawals when recording financial transactions.

## 1.3 Understanding the Three Main Operations

Let's understand how money moves in our application.

### A. Deposit

A deposit means adding money to a customer's account.

Example:

Ali deposits PKR 5,000.

Before the deposit:

| Account | Balance |
|---|---:|
| Ali Khan | PKR 10,000 |
| BANK_CASH | PKR 0 |

After the deposit:

| Account | Balance |
|---|---:|
| Ali Khan | PKR 15,000 |
| BANK_CASH | PKR 5,000 |

The customer's balance increases by PKR 5,000.

The BANK_CASH balance also increases because it represents the other side of the transaction in our simplified model.

### B. Withdrawal

A withdrawal means removing money from a customer's account.

Example:

Ali withdraws PKR 2,000.

Before the withdrawal:

| Account | Balance |
|---|---:|
| Ali Khan | PKR 15,000 |
| BANK_CASH | PKR 5,000 |

After the withdrawal:

| Account | Balance |
|---|---:|
| Ali Khan | PKR 13,000 |
| BANK_CASH | PKR 7,000 |

Ali's balance decreases by PKR 2,000, while BANK_CASH increases by the same amount.

### C. Transfer

A transfer means moving money from one customer's account to another.

Example:

Ali transfers PKR 3,000 to Sara.

Before the transfer:

| Account | Balance |
|---|---:|
| Ali Khan | PKR 13,000 |
| Sara Ahmed | PKR 7,000 |

After the transfer:

| Account | Balance |
|---|---:|
| Ali Khan | PKR 10,000 |
| Sara Ahmed | PKR 10,000 |

Ali loses PKR 3,000, and Sara receives PKR 3,000.

The total amount across both customer accounts remains unchanged.

## 1.4 What Is an API?

API stands for **Application Programming Interface**.

Think of an API as a waiter in a restaurant.

- You (the customer) make a request.
- The waiter takes your request to the kitchen.
- The kitchen processes it.
- The waiter brings back the result.

An API works in a similar way.

A client sends a request to the application. The application processes that request and returns a response.

For example, when we want to deposit money into Ali's account, we send a request to:

`POST /api/accounts/1001/deposit`

The application processes the deposit and returns a response.

We will explore HTTP methods, endpoints, status codes, and JSON in Chapter 3.

## 1.5 Understanding the Application's Main Components

Our project uses a simple architecture with three important components.

| Component | Responsibility |
|---|---|
| API Server (Express.js) | Receives requests and processes application operations |
| Database (SQLite) | Stores accounts, transactions, and ledger entries |
| Testing Tools (Postman/Newman) | Send requests and verify application behaviour |

Here is the simplified flow:

Postman -> Express API -> SQLite Database -> API Response -> Postman Assertions

Let's break it down:

1. Postman sends an API request.
2. Express receives and processes the request.
3. The application interacts with SQLite when database operations are required.
4. The API returns a response.
5. Postman checks whether the response matches our expectations.

Later, Newman will allow us to execute these Postman tests automatically from the command line.

## 1.6 What Should a QA Engineer Validate?

Knowing how an application works is only the beginning.

Our responsibility as QA engineers is to verify that it behaves correctly.

For example:

| Scenario | Expected Behaviour |
|---|---|
| Deposit PKR 5,000 | Customer balance increases by PKR 5,000 |
| Withdraw PKR 2,000 | Customer balance decreases by PKR 2,000 |
| Transfer PKR 3,000 | Sender decreases and receiver increases by PKR 3,000 |
| Withdraw more than available balance | Transaction is rejected |
| Deposit zero amount | Transaction is rejected |
| Transfer to an invalid account | Transaction is rejected |

We should also verify that rejected operations do not accidentally change account balances or leave incomplete database records.

This is why API testing alone is not always enough. We also need to examine what happened inside the database.

We will explore these concepts in later chapters.

## 1.7 Key Takeaways

By completing this chapter, you should understand:

- What our simulated banking application does.
- The purpose of its three accounts.
- How deposits, withdrawals, and transfers work.
- What an API does.
- How Postman communicates with our application.
- Why QA engineers must validate both API responses and database changes.

## 1.8 Chapter 1 Quiz

Choose the best answer for each question.

**Question 1:** What is the primary purpose of our FinTech application?

A. Process real banking payments.

B. Simulate banking operations for QA learning and testing.

C. Replace an actual banking system.

D. Manage stock market investments.

**Question 2:** What is the purpose of the BANK_CASH account?

A. It is another customer's personal account.

B. It stores API credentials.

C. It acts as the counter-account for deposits and withdrawals in our simplified model.

D. It stores Postman test results.

**Question 3:** Ali transfers PKR 3,000 to Sara. What should happen?

A. Both balances increase.

B. Ali's balance decreases and Sara's balance increases.

C. Ali's balance increases and Sara's balance decreases.

D. Neither balance changes.

**Question 4:** What is the responsibility of Express.js in our project?

A. Store Postman collections.

B. Receive and process API requests.

C. Generate GitHub repositories.

D. Execute SQL manually.

**Question 5:** Why should a QA engineer verify database changes in addition to API responses?

A. API responses are never useful.

B. Database verification helps confirm that the application actually stored the correct changes.

C. It replaces functional testing.

D. It eliminates the need for automation.

---

**End of Chapter 1**

Next Chapter: Setting Up the Development Environment