# Chapter 3: Understanding APIs and HTTP

## Introduction

In Chapter 1, we learned about our simulated banking application.

In Chapter 2, we learned about the tools used to build and test it.

Now, we'll understand how applications communicate with each other.

This chapter covers APIs, REST, HTTP methods, status codes, JSON, and the request-response cycle.

---

## 3.1 What Is an API?

API stands for **Application Programming Interface**.

In simple words, an API allows two software applications to communicate with each other.

Imagine visiting a restaurant:

1. You look at the menu.
2. You tell the waiter what you want.
3. The waiter sends your order to the kitchen.
4. The kitchen prepares your food.
5. The waiter brings your food back.

An API works in a similar way.

| Restaurant | API |
|---|---|
| Customer | Client (e.g. Postman) |
| Waiter | API |
| Kitchen | Server |
| Food order | API Request |
| Prepared food | API Response |

**Example from our banking application:**

We want to deposit PKR 5,000 into Ali Khan's account.

Postman sends a request to:

`POST /api/accounts/1001/deposit`

The API processes the request, updates the database, and sends a response.

---

## 3.2 What Is REST?

REST stands for **Representational State Transfer**.

It is an architectural style used to design APIs.

In simple terms, REST provides guidelines for how applications should communicate over HTTP.

A REST API commonly uses:

- HTTP methods such as GET and POST.
- URLs to identify resources.
- JSON to exchange data.
- HTTP status codes to communicate results.

**Example:**

`GET /api/accounts`

This request asks the server to return the available accounts.

Our FinTech application uses REST-style API endpoints.

---

## 3.3 What Is HTTP?

HTTP stands for **Hypertext Transfer Protocol**.

It is a communication protocol that allows clients and servers to exchange information.

For example:

1. Postman sends an HTTP request.
2. The Express server receives it.
3. The server processes the request.
4. The server returns an HTTP response.
5. Postman displays the response.

HTTP is the communication method. The API defines what the application allows us to do.

---

## 3.4 Understanding HTTP Methods

HTTP methods tell the server what action we want to perform.

The five commonly used methods are:

| Method | Purpose | Banking Example |
|---|---|---|
| GET | Retrieve information | Get account details |
| POST | Create something or perform an operation | Deposit money |
| PUT | Replace an existing resource | Replace account details |
| PATCH | Update part of a resource | Update account name |
| DELETE | Remove a resource | Delete an account |

Let's understand them with simple examples.

### GET — Read Data

GET is used to retrieve information.

Example:

`GET /api/accounts/1001`

This asks the server to return Ali Khan's account details.

GET should not be used to change account balances.

### POST — Submit or Create Data

POST is used to submit data to the server, often to create a resource or perform an operation.

Example:

`POST /api/accounts/1001/deposit`

Request body:

```json
{
  "amount": 5000
}
```

This requests a deposit of PKR 5,000.

### PUT — Replace Existing Data

PUT is generally used to replace an existing resource.

Imagine replacing all editable details of an account with a new set of details.

### PATCH — Update Part of Existing Data

PATCH is used when we only want to update specific fields.

For example, changing an account holder's phone number without replacing all account details.

### DELETE — Remove Data

DELETE is used to request removal of a resource.

Example:

`DELETE /api/accounts/1001`

This is a general example. Our learning application does not necessarily implement this endpoint.

**Important QA lesson:** Never assume that an API supports all five HTTP methods. Always check its actual requirements and documentation.

---

## 3.5 Understanding HTTP Status Codes

When a server receives a request, it returns a status code.

The status code tells us what happened.

| Status Code | Meaning | Example |
|---|---|---|
| 200 | OK | Account details retrieved |
| 201 | Created | New resource created |
| 400 | Bad Request | Invalid amount submitted |
| 401 | Unauthorized | Authentication is missing or invalid |
| 403 | Forbidden | User does not have permission |
| 404 | Not Found | Account does not exist |
| 409 | Conflict | Idempotency key reused with different data |
| 500 | Internal Server Error | Unexpected server-side failure |

Status codes are grouped into five categories:

| Range | Category | Meaning |
|---|---|---|
| 1xx | Informational | Request received, processing continues |
| 2xx | Success | Request was successfully handled |
| 3xx | Redirection | Further action is needed to complete the request |
| 4xx | Client Error | Problem with the request |
| 5xx | Server Error | Server failed to handle the request |

### Important distinction

A successful HTTP response does not always mean the business operation was correct.

For example, an API might return HTTP 200 but contain an incorrect account balance.

A QA engineer must validate both:

1. The HTTP status code.
2. The actual response data and business rules.

---

## 3.6 What Is JSON?

JSON stands for **JavaScript Object Notation**.

It is a lightweight format used to exchange data between applications.

APIs commonly use JSON for request and response bodies.

Example:

```json
{
  "accountId": "1001",
  "accountHolder": "Ali Khan",
  "balance": 86000,
  "currency": "PKR"
}
```

Let's understand its structure:

| Element | Meaning |
|---|---|
| `{ }` | Defines a JSON object |
| `"accountId"` | Property name (key) |
| `"1001"` | Property value |
| `:` | Separates a key from its value |
| `,` | Separates properties |

JSON supports several data types:

| Data Type | Example |
|---|---|
| String | `"Ali Khan"` |
| Number | `86000` |
| Boolean | `true` |
| Null | `null` |
| Array | `["Ali", "Sara"]` |
| Object | `{"id": 1001}` |

**Important:** A string uses double quotes. A number does not.

For example:

- `"5000"` is a string.
- `5000` is a number.

This distinction matters when testing APIs.

---

## 3.7 Understanding an API Request and Response

Let's walk through a banking API example.

**Scenario:** Deposit PKR 5,000 into Ali Khan's account.

### Step 1: Client sends a request

Method:

`POST`

Endpoint:

`/api/accounts/1001/deposit`

Request body:

```json
{
  "amount": 5000
}
```

### Step 2: Server processes the request

The Express API:

1. Receives the request.
2. Validates the amount.
3. Checks the account.
4. Processes the deposit.
5. Updates the database.
6. Prepares a response.

### Step 3: Server returns a response

An example response might look like this:

```json
{
  "message": "Deposit successful",
  "accountId": "1001",
  "amount": 5000
}
```

The exact response structure depends on the API implementation.

### Step 4: QA engineer validates the response

A QA engineer should check:

- Is the HTTP status code correct?
- Is the response message correct?
- Is the account ID correct?
- Is the deposited amount correct?
- Did the account balance increase by PKR 5,000?
- Was the transaction recorded correctly?

**Remember:** Testing only the response message is not enough. We must also verify the actual business result.

---

## 3.8 How This Connects to Our FinTech Project

Our project uses the following communication flow:

```text
Postman
   |
   | HTTP Request
   v
Express API
   |
   | Processes Request
   v
SQLite Database
   |
   | Returns Data
   v
Express API
   |
   | HTTP Response (JSON)
   v
Postman
   |
   | Assertions
   v
PASS or FAIL
```

Each component has a different responsibility:

| Component | Responsibility |
|---|---|
| Postman | Sends API requests |
| HTTP | Defines the communication protocol |
| Express.js | Receives and processes requests |
| SQLite | Stores banking data |
| JSON | Carries request and response data |
| Postman Assertions | Validate expected results |

---

## 3.9 What Should a QA Engineer Test?

Here are some practical examples from our banking application.

| Test Scenario | Expected Result |
|---|---|
| GET a valid account | 200 OK |
| GET an invalid account | 404 Not Found |
| Deposit a valid amount | Successful deposit |
| Deposit a negative amount | 400 Bad Request |
| Withdraw more than available balance | Insufficient funds error |
| Transfer to an invalid account | Appropriate error |
| Submit a malformed JSON request | Request rejected appropriately |

The exact status code should match the API's documented behaviour.

### Common QA mistakes

1. Checking only status codes without validating response data.
2. Ignoring incorrect data types in JSON.
3. Testing only positive scenarios.
4. Assuming every POST request creates a new record.
5. Forgetting to verify database changes.
6. Assuming the API follows expected behaviour without checking its implementation.

---

## 3.10 Key Takeaways

Let's recap:

- **API:** Allows software applications to communicate.
- **REST:** An architectural style for designing APIs.
- **HTTP:** A protocol used for communication.
- **GET:** Retrieves information.
- **POST:** Submits data or performs an operation.
- **PUT:** Replaces a resource.
- **PATCH:** Updates part of a resource.
- **DELETE:** Requests removal of a resource.
- **HTTP Status Codes:** Communicate the result of a request.
- **JSON:** A common format for exchanging data.

A good QA engineer validates not only whether an API responds, but also whether it produces the correct business result.

---

## 3.11 Chapter 3 Quiz

Choose the correct answer for each question.

**Question 1:** What is the main purpose of an API?

A. To store data permanently  
B. To allow software applications to communicate  
C. To design website layouts  
D. To replace databases  

**Question 2:** Which HTTP method is commonly used to retrieve account details?

A. POST  
B. DELETE  
C. GET  
D. PATCH  

**Question 3:** What does HTTP status code 404 mean?

A. Request successful  
B. Resource not found  
C. Internal server error  
D. Unauthorized  

**Question 4:** Which of the following is a valid JSON number value?

A. `"5000"`  
B. `true`  
C. `5000`  
D. `null`  

**Question 5:** An API returns HTTP 200, but the account balance is incorrect. What should the QA engineer do?

A. Mark the test as passed because the status code is 200  
B. Ignore the balance  
C. Validate the response data and business rules, then report the failure  
D. Restart Postman  

**End of Chapter 3**