# FinTech Transaction API – QA Automation Project

[![FinTech API Automation](https://github.com/saim-qa/fintech-transaction-qa/actions/workflows/newman-tests.yml/badge.svg?branch=main)](https://github.com/saim-qa/fintech-transaction-qa/actions/workflows/newman-tests.yml)

A simulated banking API built to demonstrate practical software quality assurance, API automation, financial transaction validation, database reconciliation, and continuous integration.

This project covers more than checking API status codes. It verifies whether financial transactions are processed correctly, whether ledger records remain consistent, and whether automated checks detect data integrity problems.

> **Note:** This is an educational simulation, not a real banking application.

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Financial Transaction Design](#financial-transaction-design)
- [API Automation](#api-automation)
- [Ledger Reconciliation](#ledger-reconciliation)
- [Failure Detection](#failure-detection)
- [Continuous Integration](#continuous-integration)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Running the Tests](#running-the-tests)
- [Test Results](#test-results)
- [Limitations](#limitations)
- [Learning Guide](#learning-guide)

---

## Project Overview

The project simulates a basic banking system with three accounts:

| Account | Type |
|---|---|
| Ali Khan (`1001`) | Customer |
| Sara Ahmed (`1002`) | Customer |
| BANK_CASH | Bank counterparty |

The API supports:

- Deposits
- Withdrawals
- Transfers between customer accounts

The main objective was to build a practical QA workflow that validates both API behaviour and the financial data stored in the database.

## Key Features

- REST API built with Express.
- SQLite database for persistent storage.
- Financial amounts stored as integer paisa.
- Double-entry ledger for financial transactions.
- Atomic database operations and rollback protection.
- Idempotency handling.
- Positive and negative API testing.
- Automated Postman collection execution through Newman.
- HTML test reports.
- Transaction-level ledger reconciliation.
- Account-balance reconciliation.
- GitHub Actions CI pipeline.
- Isolated test database to protect the local database.

## Technology Stack

| Category | Technology |
|---|---|
| Runtime | Node.js 24 |
| Package manager | npm |
| Backend | Express 5 |
| Database | SQLite |
| Database library | better-sqlite3 |
| API testing | Postman |
| Test automation | Newman 6 |
| HTML reporting | newman-reporter-htmlextra |
| Version control | Git |
| Repository | GitHub |
| CI | GitHub Actions |
| Scripting environment | Windows PowerShell |

## System Architecture

The project follows this basic flow:

```text
               Postman Collection
                      |
                      v
                    Newman
                      |
                      v
                Express API
                      |
                      v
                 SQLite Database
                      |
           +-----------+-----------+
           |                       |
           v                       v
     Transactions             Ledger Entries
           |                       |
           +-----------+-----------+
                      |
                      v
              Reconciliation Checks
                      |
                      v
                Test Results
                      |
                      v
               GitHub Actions
```

Newman executes the API collection against the running application. The reconciliation scripts independently examine the database to check financial consistency.

## Financial Transaction Design

### Integer-based currency storage

Financial amounts are stored in paisa rather than floating-point rupees.

For example:

| Rupees | Stored value |
|---|---:|
| PKR 100 | 10,000 paisa |
| PKR 500 | 50,000 paisa |
| PKR 1,000 | 100,000 paisa |

This avoids common floating-point precision problems in financial calculations.

### Double-entry ledger

Every financial transaction creates two ledger entries:

- One debit entry.
- One credit entry.

For example, when Ali transfers PKR 10,000 to Sara:

| Account | Entry | Amount |
|---|---|---:|
| Ali | Debit | 1,000,000 paisa |
| Sara | Credit | 1,000,000 paisa |

The transaction and its ledger entries are processed together inside a database transaction.

If an operation fails, the database transaction can roll back instead of leaving partially updated financial records.

### Idempotency

Idempotency helps prevent the same request from processing a financial operation more than once when a request is retried.

The API includes idempotency handling and automated conflict scenarios.

Automated tests cover idempotency conflicts. Exact same-payload replay was also manually verified.

## API Automation

The Postman collection, `FinTech-Ledger.postman_collection.json`, is stored in the repository root.

It contains 18 requests covering positive and negative scenarios.

Testing includes:

- Successful deposits, withdrawals, and transfers.
- Insufficient funds.
- Invalid receiving accounts.
- Transfers between the same account.
- Zero, negative, and decimal withdrawal amounts.
- Idempotency conflicts.
- API response and business-rule validation.

Newman executes the collection from the command line, making it suitable for local automation and CI execution.

## Ledger Reconciliation

API tests alone cannot prove that financial records are internally consistent.

For that reason, the project includes two additional reconciliation checks.

### 1. Transaction-level reconciliation

`ledger-reconciliation.sql` validates individual transactions against their ledger entries.

It checks:

- The expected number of ledger entries.
- Correct debit and credit accounts.
- Matching transaction and ledger amounts.
- Opening-balance transactions.

### 2. Account-level reconciliation

`account-balance-reconciliation.sql` calculates customer balances using ledger entries and compares them with the balances stored in the accounts table.

The calculation is:

```text
Calculated Balance =
Total Credits - Total Debits
```

If the calculated balance differs from the stored account balance, reconciliation reports the account as invalid.

The `BANK_CASH` counterparty is excluded from customer account-balance reconciliation.

The `npm.cmd run reconcile` command executes both reconciliation checks in Windows PowerShell.

## Failure Detection

A useful QA system should detect incorrect data, not just successful API responses.

I deliberately introduced a one-paisa discrepancy into Ali's test account balance.

The reconciliation process detected the mismatch:

- Transaction-level reconciliation: passed.
- Ali's account-balance reconciliation: failed.
- Sara's account-balance reconciliation: passed.
- Overall reconciliation: failed.

After restoring the test database, reconciliation passed again.

This demonstrated that the reconciliation checks could identify a financial data integrity problem.

## Continuous Integration

GitHub Actions automates the testing workflow.

The pipeline runs when changes are pushed to `main`, when a pull request targets `main`, or when manually triggered.

The workflow performs these steps:

1. Checks out the repository.
2. Sets up Node.js 24.
3. Installs dependencies using `npm ci`.
4. Initializes an isolated test database.
5. Starts the Express API.
6. Executes the Newman API collection.
7. Runs ledger and account-balance reconciliation.
8. Uploads the HTML test report as a workflow artifact.

Workflow configuration:

`.github/workflows/newman-tests.yml`

The pipeline uses `fintech-test.db`, keeping automated testing separate from the local database.

## Project Structure

```text
fintech-transaction-qa/
|
|-- .github/
|   `-- workflows/
|       `-- newman-tests.yml
|
|-- docs/
|   |-- README.md
|   `-- chapters/
|       |-- 01-understanding-the-fintech-application.md
|       |-- 02-setting-up-the-development-environment.md
|       |-- 03-understanding-apis-and-http.md
|       |-- 04-sql-and-sqlite-fundamentals.md
|       |-- 05-banking-transactions-and-ledger-testing.md
|       |-- 06-positive-and-negative-api-testing.md
|       |-- 07-idempotency-atomicity-and-rollback.md
|       |-- 08-postman-api-automation.md
|       |-- 09-newman-and-html-reporting.md
|       |-- 10-git-and-github.md
|       |-- 11-github-actions-and-ci.md
|       `-- 12-failure-simulation-and-debugging.md
|
|-- FinTech-Ledger.postman_collection.json
|-- account-balance-reconciliation.sql
|-- database.js
|-- ledger-reconciliation.sql
|-- reconcile-ledger.js
|-- seed-test-db.js
|-- server.js
|-- package.json
|-- package-lock.json
|-- .gitignore
`-- README.md
```

*The tree above shows the main project files and guidebook chapters. Generated databases, reports, and installed dependencies are not included.*

## Getting Started

### Prerequisites

Install:

- Node.js 24
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/saim-qa/fintech-transaction-qa.git
```

### 2. Enter the project directory

```bash
cd fintech-transaction-qa
```

### 3. Install dependencies

In Windows PowerShell:

```powershell
npm.cmd install
```

### 4. Initialize the test database

In PowerShell:

```powershell
$env:DB_FILE = "fintech-test.db"
node seed-test-db.js
```

**Important:** The seed script requires an explicit database path and refuses to reset the original `fintech.db`.

### 5. Start the API

Open a second PowerShell window, navigate to the project directory, and run:

```powershell
$env:DB_FILE = "fintech-test.db"
node server.js
```

Keep this window open while running the tests.

### 6. Run automated API tests

Open another PowerShell window, navigate to the project directory, and execute:

```powershell
npm.cmd test
```

The command runs the Postman collection through Newman and generates an HTML report.

### 7. Run reconciliation

```powershell
npm.cmd run reconcile
```

The reconciliation command checks transaction-level ledger consistency and customer account balances.

## Running the Tests

The project uses the following npm scripts:

| Command | Purpose |
|---|---|
| `npm.cmd test` | Execute the Newman API test collection and generate the HTML report |
| `npm.cmd run reconcile` | Run transaction-level and account-balance reconciliation |
| `node seed-test-db.js` | Initialize the isolated test database after setting `DB_FILE` |
| `node server.js` | Start the Express API |

The HTML report is generated as:

`fintech-test-report.html`

Open it in a browser to review the detailed test results.

## Test Results

### Verified local test results

| Check | Result |
|---|---|
| Postman requests | 18 |
| Test scripts | 18 |
| Assertions | 77 |
| Newman failures | 0 |
| Transaction-level reconciliation | Passed |
| Account reconciliation | Passed |
| Deliberate balance corruption detection | Detected |
| GitHub Actions workflow | Successful |
| HTML report artifact | Uploaded |

These are results from the completed project test run and reconciliation exercises, not a claim of exhaustive testing.

## Limitations

This is a learning and portfolio project, not a production banking platform.

The current implementation does not include:

- Real banking integrations.
- Authentication and user login.
- A transaction history endpoint.
- Concurrent transaction or load testing.
- Production-grade security controls.
- A full banking accounting or settlement system.

These limitations are important when interpreting the project's scope and test coverage.

## Learning Guide

A free 12-chapter guidebook accompanies this project.

It documents the concepts, tools, implementation decisions, testing approach, and CI workflow in simple English.

### Guidebook Chapters

1. Understanding the FinTech Application
2. Setting Up the Development Environment
3. Understanding APIs and HTTP
4. SQL and SQLite Fundamentals
5. Banking Transactions and Ledger Testing
6. Positive and Negative API Testing
7. Idempotency, Atomicity and Rollback
8. Postman API Automation
9. Newman and HTML Reporting
10. Git and GitHub
11. GitHub Actions and CI
12. Failure Simulation and Debugging

**[Read the complete FinTech API Testing Guidebook](https://github.com/saim-qa/fintech-transaction-qa/tree/main/docs)**

---

## Repository

**GitHub:** [saim-qa/fintech-transaction-qa](https://github.com/saim-qa/fintech-transaction-qa)

The project is publicly available for learning, review, and practice.