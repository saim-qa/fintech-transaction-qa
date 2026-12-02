# Chapter 11: GitHub Actions and CI

## 11.1 What Is CI/CD?

CI/CD is a set of practices used to automate software development and delivery.

CI stands for **Continuous Integration**.

CD can stand for **Continuous Delivery** or **Continuous Deployment**.

Let's understand them simply.

**Continuous Integration (CI):**

Whenever developers push code changes to a GitHub repository, automated checks can run to verify that the changes have not broken the application.

**Continuous Delivery:**

The application is automatically prepared for release, but a person may still need to approve the production deployment.

**Continuous Deployment:**

Changes that pass the required checks can be deployed to production automatically.

In our FinTech project, we implemented CI. We did not implement production deployment.

## 11.2 What Is GitHub Actions?

GitHub Actions is an automation service provided by GitHub.

It allows us to run tasks automatically when certain events happen in a repository.

For example:

- A developer pushes new code.
- Someone creates a pull request.
- A team member manually starts a workflow.

GitHub Actions can then install dependencies, start an application, execute automated tests, and generate reports.

**Simple example:**

A developer pushes an API change → GitHub Actions starts → Newman executes the Postman collection → results determine whether the workflow passes or fails.

## 11.3 What Is a Workflow?

A workflow is an automated process defined in a YAML file.

Our project contains this workflow:

`.github/workflows/newman-tests.yml`

A workflow file tells GitHub:

- When automation should run.
- Which machine should execute it.
- Which tasks should be performed.
- What should happen if a task fails.

Think of a workflow as an instruction manual for GitHub Actions.

## 11.4 What Is YAML?

YAML stands for **YAML Ain't Markup Language**.

It is a human-readable format used to store configuration.

GitHub Actions uses YAML to define workflows.

Example:

```yaml
name: FinTech API Automation

on:
  push:
    branches: [main]

jobs:
  api-tests:
    runs-on: ubuntu-latest
```

Let's understand the important parts:

| YAML property | Meaning |
|---|---|
| `name` | Name of the workflow |
| `on` | Event that triggers the workflow |
| `push` | Run when code is pushed |
| `branches` | Specify which branch triggers it |
| `jobs` | Tasks that GitHub must execute |
| `runs-on` | Machine environment used for the job |

**Important:** YAML uses indentation to define structure. Incorrect indentation can cause workflow errors.

## 11.5 What Is a Runner?

A runner is the machine that executes a GitHub Actions workflow.

Our workflow uses:

```yaml
runs-on: ubuntu-latest
```

This tells GitHub to use an Ubuntu Linux runner.

GitHub provides a fresh hosted runner for each job.

The runner checks out our repository and performs the configured tasks.

For our project, the runner:

1. Downloads the repository code.
2. Installs Node.js dependencies.
3. Creates a test database.
4. Starts the FinTech API.
5. Executes Newman tests.
6. Runs ledger reconciliation.
7. Uploads the HTML report.

## 11.6 Understanding Jobs and Steps

A **job** is a group of tasks that run on a runner.

A **step** is an individual task inside a job.

Our workflow has one main job:

```yaml
jobs:
  api-tests:
    runs-on: ubuntu-latest
```

Inside this job, we define several steps.

For example:

```yaml
- name: Checkout repository
  uses: actions/checkout@v7

- name: Setup Node.js
  uses: actions/setup-node@v7
  with:
    node-version: 24
```

The first step checks out our repository code.

The second step prepares Node.js version 24.

**Remember:**

- Workflow = complete automated process.
- Job = group of tasks.
- Step = individual task.

## 11.7 When Does Our Workflow Run?

Our workflow supports three triggers:

```yaml
on:
  push:
    branches: [main]

  pull_request:
    branches: [main]

  workflow_dispatch:
```

Let's understand them.

| Trigger | What happens? |
|---|---|
| `push` | Runs when code is pushed to the main branch |
| `pull_request` | Runs when a pull request targeting main is opened or updated |
| `workflow_dispatch` | Allows a team member to start the workflow manually |

This means we can test changes automatically without manually opening Postman every time.

## 11.8 Installing Project Dependencies

Our workflow contains:

```yaml
- name: Install dependencies
  run: npm ci
```

What does `npm ci` do?

It installs the project's dependencies using the versions recorded in `package-lock.json`.

Why use `npm ci` instead of `npm install` in CI?

- It follows the lock file.
- It provides a more consistent installation.
- It is designed for automated build environments.
- It fails if the package configuration and lock file are out of sync.

This helps ensure that the runner uses the expected dependency versions.

## 11.9 Creating an Isolated Test Database

This is particularly important in our banking application.

Our workflow contains:

```yaml
env:
  DB_FILE: fintech-test.db
```

This tells the application to use `fintech-test.db` instead of its default database file.

The database initialization step is:

```yaml
- name: Initialize test database
  run: node seed-test-db.js
```

The seed script creates the test accounts and prepares the database with initial balances.

Why is this important?

Imagine that our automated tests deposit PKR 5,000 into Ali's account.

If every test run uses an existing database, account balances may keep changing.

This can make test results unpredictable.

An isolated test database gives the workflow a clean starting point.

**Important:** Our CI runner uses its own fresh environment. It does not connect to or reset our local database.

## 11.10 Starting the FinTech API

Newman needs an API to send requests to.

Therefore, our workflow starts the Express application before executing the tests.

```yaml
- name: Start FinTech API
  run: |
    node server.js > server.log 2>&1 &
    for i in {1..30}; do
      if curl -fsS http://127.0.0.1:3000/ > /dev/null; then
        echo "API is ready"
        exit 0
      fi
      sleep 1
    done
    echo "API failed to start"
    cat server.log
    exit 1
```

Let's understand the important commands:

| Command | Purpose |
|---|---|
| `node server.js` | Starts our Express API |
| `> server.log` | Saves standard output in a log file |
| `2>&1` | Sends error output to the same log |
| `&` | Runs the server in the background |
| `curl` | Checks whether the API responds |
| `sleep 1` | Waits one second before checking again |
| `exit 1` | Marks the step as failed |

The loop checks whether the API is ready, up to 30 times.

Why do we need this?

Starting a server takes time. If Newman starts sending requests before the API is ready, the tests may fail for the wrong reason.

This readiness check helps avoid that problem.

## 11.11 Running Newman Automatically

Once the API is running, GitHub Actions executes:

```yaml
- name: Run Newman tests
  run: npm test
```

Our `package.json` contains:

```json
"test": "newman run FinTech-Ledger.postman_collection.json --reporters cli,htmlextra --reporter-htmlextra-export fintech-test-report.html"
```

This command:

1. Runs our exported Postman collection.
2. Executes the collection's automated test scripts.
3. Displays results in the command line.
4. Generates an HTML test report.

If an assertion fails, Newman returns a failure exit code.

GitHub Actions then marks the step and workflow as failed.

## 11.12 Running Ledger Reconciliation in CI

API tests alone are not enough for a banking application.

We also need to verify that the financial ledger is consistent.

Our workflow runs:

```yaml
- name: Run Ledger Reconciliation
  run: npm run reconcile
```

This executes the reconciliation script.

The script checks whether:

- Each business transaction has the expected ledger entries.
- Each transaction has one debit entry and one credit entry.
- Debit and credit totals are equal.
- Calculated account balances match the balances stored in the accounts table.

The customer account-balance reconciliation excludes the internal `BANK_CASH` counterparty.

Our verified transaction-level output included:

```text
Transaction 1: DEPOSIT
Total Debit: 500000
Total Credit: 500000
Status: VALID

Transaction 2: WITHDRAWAL
Total Debit: 200000
Total Credit: 200000
Status: VALID

Transaction 3: TRANSFER
Total Debit: 1000000
Total Credit: 1000000
Status: VALID

RECONCILIATION PASSED:
All 3 transactions are valid.
```

These amounts are stored in paisa, not PKR.

The reconciliation script exits with a failure code if its checks fail.

This allows GitHub Actions to detect ledger inconsistencies automatically.

## 11.13 Uploading the HTML Test Report

Our workflow also contains:

```yaml
- name: Upload HTML test report
  if: always()
  uses: actions/upload-artifact@v7
  with:
    name: fintech-test-report
    path: fintech-test-report.html
    if-no-files-found: warn
```

What is an artifact?

An artifact is a file generated during a workflow that GitHub stores so that team members can access it later.

In our project, the artifact is the HTML test report.

The `if: always()` condition tells GitHub to attempt this upload even if an earlier step fails.

However, the report must actually exist for GitHub to upload it.

The `if-no-files-found: warn` setting means GitHub issues a warning rather than failing this upload step when the file is missing.

**Why is this useful?**

A QA engineer can open the workflow run and download the HTML report to investigate test results.

## 11.14 Understanding a Successful Workflow

When every required step passes, GitHub Actions displays a successful workflow run.

Our successful pipeline performs these tasks:

1. Checkout repository.
2. Setup Node.js 24.
3. Install dependencies.
4. Initialize isolated test database.
5. Start FinTech API.
6. Run Newman tests.
7. Run ledger reconciliation.
8. Upload HTML test report.

Our latest verified workflow completed successfully.

The Newman report showed:

| Metric | Result |
|---|---:|
| Requests | 18 |
| Test scripts | 18 |
| Assertions | 77 |
| Failed assertions | 0 |

Ledger reconciliation also passed for all three business transactions exercised by the API tests.

The database additionally contains two opening-balance transactions created during seeding. These are separate from the three business transactions.

## 11.15 What Happens When a Test Fails?

Let's imagine a developer changes an API response.

**Illustrative example only:**

Before the change, an API might return:

```json
{
  "balance": 86000
}
```

But after the change, it returns:

```json
{
  "balance": 85000
}
```

Suppose our Postman test expects a balance of 86000.

The assertion fails.

Newman reports the failure, and GitHub Actions marks the workflow as failed.

The QA engineer can then:

1. Open the failed workflow run.
2. Identify the failed step.
3. Open the Newman output.
4. Identify the failing request and assertion.
5. Investigate whether the issue is in the API, test data, or test script.
6. Report the defect or correct the test if its expectation was wrong.
7. Run the workflow again after the fix.

**Important:** A failed workflow does not automatically mean the application is defective. The failure must be investigated.

Also, GitHub Actions normally skips subsequent steps after a step fails unless those steps have conditions that allow them to run. Our HTML report upload uses `if: always()` so it can still be attempted.

## 11.16 What We Actually Built

In this project, we implemented a working CI pipeline using GitHub Actions.

Our actual implementation includes:

- Automatic execution on pushes and pull requests targeting `main`.
- Manual workflow execution.
- Node.js 24 environment.
- Dependency installation using `npm ci`.
- Isolated SQLite test database.
- Automatic Express API startup.
- Newman API automation.
- HTML test report generation.
- Automated ledger reconciliation.
- Account-balance reconciliation.
- Report artifact upload.
- Failure detection through GitHub Actions.

We also deliberately introduced an incorrect Postman assertion to verify that the pipeline detected the failure.

The workflow failed as expected. After restoring the correct assertion, the workflow passed again.

This was an important practical exercise because it demonstrated that the CI pipeline was detecting real test failures rather than simply displaying a green status.

## 11.17 Common QA Mistakes in CI

| Mistake | Why it is a problem |
|---|---|
| Using a real customer database | Tests may modify real data |
| Not waiting for API readiness | Tests may fail before the API starts |
| Ignoring failed assertions | Defects may go unnoticed |
| Not saving test reports | Investigation becomes harder |
| Using inconsistent dependencies | Results may differ between machines |
| Assuming a green workflow proves everything | The workflow only validates the checks that were implemented |
| Ignoring database reconciliation | Financial inconsistencies may go undetected |

## 11.18 Key Takeaways

- CI means automatically checking code changes.
- GitHub Actions automates workflows inside GitHub.
- A workflow contains jobs, and jobs contain steps.
- A runner is the machine that executes the workflow.
- YAML defines the workflow configuration.
- `npm ci` installs dependencies using the lock file.
- Newman runs Postman collections from the command line.
- An isolated test database protects local data and provides repeatable test conditions.
- Artifacts allow us to download reports after workflow execution.
- A failed workflow helps identify problems, but QA engineers must investigate the actual cause.
- Reconciliation helps verify both ledger entries and account balances.

**Remember:**

Manual API testing helps us verify an application.

Automated API testing helps us repeat those checks.

CI makes those checks run automatically whenever the configured development events occur.

---

## Chapter 11 Quiz

**Q1. What does CI stand for?**

A. Continuous Inspection  
B. Continuous Integration  
C. Code Installation  
D. Central Integration  

**Q2. What is a GitHub Actions runner?**

A. A database table  
B. A Postman request  
C. A machine that executes workflow tasks  
D. A Git branch  

**Q3. Why does our workflow use `DB_FILE: fintech-test.db`?**

A. To store HTML reports  
B. To use an isolated test database  
C. To install Node.js  
D. To upload code to GitHub  

**Q4. What does Newman do in our CI pipeline?**

A. Runs the exported Postman collection  
B. Creates GitHub branches  
C. Installs SQLite  
D. Deploys the application to production  

**Q5. What is the purpose of uploading an HTML report as an artifact?**

A. To delete failed tests  
B. To modify the database  
C. To make the test report available for later review  
D. To restart the API  

---

**Next Chapter:** Chapter 12 — Failure Simulation and Debugging.