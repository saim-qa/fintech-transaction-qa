# Chapter 2: Setting Up the Development Environment

## 2.1 What Is a Development Environment?

Before building an application, developers need a few tools installed on their computers.

These tools together form a **development environment**.

Think of building a house. You need bricks, cement, tools, and a workspace.

Similarly, when building software, you need programming tools, a runtime, a package manager, and a code editor.

For our FinTech project, we used:

- Node.js
- npm
- Express.js
- SQLite
- Visual Studio Code
- PowerShell

## 2.2 What Is Node.js?

Node.js allows us to run JavaScript outside a web browser.

Normally, JavaScript runs inside browsers such as Chrome.

But we wanted to build a backend API. Node.js allows JavaScript to run on our computer or server.

**In our project:**

We used Node.js to run the FinTech banking API.

For example:

```powershell
node server.js
```

This command starts our backend application.

Our installed version:

- Node.js: 24.21.0

## 2.3 What Is npm?

npm stands for Node Package Manager.

Think of npm as an app store for JavaScript developers.

Developers use it to install packages that provide ready-made functionality.

For example, instead of writing an entire web server from scratch, we can install Express.js using npm.

Our installed version:

- npm: 11.19.0

Example:

```powershell
npm.cmd install express
```

This installs Express.js into the project.

**Important:** On our Windows PowerShell setup, we used `npm.cmd` instead of `npm` because PowerShell blocked the npm PowerShell script.

This is a Windows execution-policy issue, not a problem with npm itself.

## 2.4 What Is Express.js?

Express.js is a framework for building web applications and APIs using Node.js.

It helps us define API endpoints and decide what happens when someone sends a request.

For example:

```javascript
app.get('/api/accounts', (req, res) => {
    res.json(accounts);
});
```

Let's understand the important parts:

| Code | Meaning |
|---|---|
| `app.get()` | Defines a GET API endpoint |
| `/api/accounts` | API endpoint URL path |
| `req` | Contains information about the incoming request |
| `res` | Used to send a response |
| `res.json()` | Sends a JSON response |

**In our project:**

Express.js receives requests for operations such as:

- Getting account details
- Depositing money
- Withdrawing money
- Transferring money
- Checking transaction history

Our project uses Express 5.3.0.

## 2.5 What Is SQLite?

SQLite is a lightweight database.

A database stores application information in an organised way.

Our simulated banking application needs to store:

- Customer accounts
- Account balances
- Transactions
- Ledger entries
- Idempotency records

We chose SQLite for this learning project because it is simple to set up and does not require a separate database server.

We also used a Node.js package called `better-sqlite3` to allow our application to communicate with SQLite.

Our installed version:

- better-sqlite3: 13.2.0

**Important:** SQLite is our database. `better-sqlite3` is the package that helps Node.js interact with it.

## 2.6 What Is a Package?

A package is reusable code that someone has created and made available for other developers.

Instead of writing every feature ourselves, we can install packages that already provide the functionality we need.

Some packages in our project:

| Package | Purpose |
|---|---|
| express | Build API endpoints |
| better-sqlite3 | Communicate with SQLite |
| newman | Execute Postman collections |
| newman-reporter-htmlextra | Generate HTML test reports |

We will study Newman and HTML reporting in later chapters.

## 2.7 Understanding package.json

Every Node.js project can have a file called `package.json`.

It acts like an information file for the project.

It stores information such as:

- Project name
- Project version
- Dependencies
- Available npm scripts

For example:

```json
{
  "name": "fintech-transaction-qa",
  "version": "1.0.0",
  "scripts": {
    "start": "node server.js",
    "test": "newman run FinTech-Ledger.postman_collection.json",
    "reconcile": "node reconcile-ledger.js"
  }
}
```

The actual project file contains additional configuration, but this simplified example shows the main idea.

## 2.8 What Is package-lock.json?

When we install packages, npm also maintains a file called `package-lock.json`.

Why?

Imagine that our project depends on Express.

Today, we install a particular version of Express.

A few weeks later, another developer installs the project.

We want that developer to receive the same dependency versions that we tested.

That is one of the main purposes of `package-lock.json`.

It records the exact dependency tree so installations can be reproduced more consistently.

For automated installations, we use:

```powershell
npm.cmd ci
```

This command installs dependencies based on the lock file.

It is particularly useful in CI pipelines.

## 2.9 Understanding Our Project Structure

Our FinTech project contains several files and folders.

A simplified view:

```text
fintech-transaction-qa/
│
├── .github/
│   └── workflows/
│       └── newman-tests.yml
│
├── docs/
│   ├── README.md
│   └── chapters/
│
├── node_modules/
│
├── database.js
├── server.js
├── seed-test-db.js
├── reconcile-ledger.js
│
├── FinTech-Ledger.postman_collection.json
├── package.json
├── package-lock.json
├── README.md
└── .gitignore
```

Let's understand some important files:

| File / Folder | Purpose |
|---|---|
| `server.js` | Starts and configures the API |
| `database.js` | Creates the SQLite database connection |
| `seed-test-db.js` | Prepares the isolated test database |
| `reconcile-ledger.js` | Checks ledger consistency |
| `FinTech-Ledger.postman_collection.json` | Contains our API test collection |
| `package.json` | Stores project information and scripts |
| `package-lock.json` | Records dependency versions |
| `node_modules/` | Contains installed packages |
| `.github/workflows/` | Contains GitHub Actions workflow files |
| `.gitignore` | Lists files Git should ignore |
| `docs/` | Contains our free learning guidebook |

This is a simplified structure. Your actual project also contains other files.

## 2.10 How Do These Tools Work Together?

Let's understand the overall flow:

```text
Node.js
   |
   v
Express.js
   |
   v
better-sqlite3
   |
   v
SQLite Database
```

Explanation:

1. Node.js runs our application.
2. Express.js receives and processes API requests.
3. better-sqlite3 allows our application to communicate with SQLite.
4. SQLite stores the banking data.

Our QA automation tools interact with this application separately:

```text
Postman Collection
       |
       v
     Newman
       |
       v
   API Requests
       |
       v
   FinTech API
       |
       v
   Test Results
```

## 2.11 Important Commands We Used

| Command | Purpose |
|---|---|
| `node server.js` | Start the application |
| `npm.cmd install` | Install dependencies |
| `npm.cmd ci` | Install dependencies from the lock file |
| `npm.cmd start` | Run the configured start script |
| `npm.cmd test` | Execute our Newman API tests |
| `npm.cmd run reconcile` | Run ledger reconciliation |

Remember: these are Windows PowerShell commands for our environment. On other operating systems, the command syntax may differ.

## 2.12 Key Takeaways

By completing this chapter, you should understand:

1. Node.js runs JavaScript outside the browser.
2. npm manages JavaScript packages.
3. Express.js helps us build APIs.
4. SQLite stores application data.
5. better-sqlite3 connects Node.js with SQLite.
6. package.json stores project configuration.
7. package-lock.json records dependency versions.
8. Project structure helps us understand where different responsibilities belong.

## 2.13 Chapter 2 Quiz

**Question 1:** What is the primary purpose of Node.js?

A. To store database records  
B. To run JavaScript outside a browser  
C. To generate HTML test reports  
D. To manage GitHub repositories

**Question 2:** What is npm mainly used for?

A. Installing and managing packages  
B. Storing banking transactions  
C. Testing API responses  
D. Creating SQL tables

**Question 3:** What is Express.js used for in our project?

A. Managing Git commits  
B. Generating Postman reports  
C. Building and handling API endpoints  
D. Storing customer balances

**Question 4:** What is the purpose of package-lock.json?

A. It stores customer passwords  
B. It records the dependency versions and dependency tree  
C. It starts the API server  
D. It contains API test cases

**Question 5:** Which component actually stores our banking data?

A. Newman  
B. Express.js  
C. Node.js  
D. SQLite

---

**End of Chapter 2**