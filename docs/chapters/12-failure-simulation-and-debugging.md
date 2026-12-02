# Chapter 12: Failure Simulation and Debugging

## 12.1 Why Should QA Engineers Simulate Failures?

A QA engineer should not only verify that an application works correctly.

We must also verify that it detects and handles problems correctly.

Imagine testing a fire alarm.

Would you only check whether the alarm looks good?

No. You would also simulate smoke or fire conditions to verify that the alarm actually works.

The same principle applies to software testing.

We deliberately introduce controlled failures to check whether our tests and automation pipeline detect them.

This is called **failure simulation**.

## 12.2 What Is Debugging?

Debugging is the process of finding and investigating the cause of a problem.

For example:

Our API test expects a balance of PKR 86,000.

But the API returns PKR 85,000.

The test fails.

A QA engineer investigates:

- What was expected?
- What was actually returned?
- Which request failed?
- Is the API behaving incorrectly?
- Is the test expectation incorrect?
- Is the test database in the expected state?

Debugging helps us find the actual cause instead of guessing.

## 12.3 What Is a Test Assertion?

An assertion is a condition that an automated test expects to be true.

Example:

```javascript
pm.test("Account balance is correct", function () {
    pm.expect(pm.response.json().balance).to.eql(86000);
});
```

Let's understand it:

| Code | Meaning |
|---|---|
| `pm.test()` | Defines a test |
| `pm.response.json()` | Reads the JSON response |
| `.balance` | Gets the balance field |
| `pm.expect()` | Defines an expectation |
| `.to.eql(86000)` | Checks whether the value equals 86000 |

If the actual balance is 86000, the assertion passes.

If the actual balance is 85000, the assertion fails.

**Important:** An assertion failure means the actual result did not match the expected result. It does not automatically prove that the application is defective.

## 12.4 What Is Failure Simulation in Automation?

Failure simulation means deliberately changing something to create a controlled failure.

For example:

- Change an expected API response value.
- Change an expected array length.
- Introduce an invalid test condition.
- Temporarily break a test script.
- Deliberately introduce incorrect database data.

The purpose is to verify that our automated testing system detects the problem.

We must always restore the original code, assertion, or test data after the exercise.

## 12.5 Our First Failure Simulation: Incorrect Postman Assertion

In our FinTech project, we deliberately changed one Postman assertion.

Originally, the assertion expected three records:

```javascript
pm.expect(pm.response.json().length).to.eql(3);
```

We temporarily changed it to:

```javascript
pm.expect(pm.response.json().length).to.eql(4);
```

But the API actually returned three records.

Therefore:

- Expected result: 4
- Actual result: 3
- Test result: Failed

We pushed the incorrect assertion to GitHub.

This triggered our GitHub Actions workflow.

## 12.6 How GitHub Actions Detected the Failure

Our CI pipeline executed the usual steps:

1. Checked out the repository.
2. Installed dependencies.
3. Initialized the test database.
4. Started the FinTech API.
5. Executed the Newman collection.
6. Detected the failed assertion.

Because Newman returned a failure exit code, GitHub Actions marked the workflow as failed.

This demonstrated that our pipeline was not simply running commands. It was also checking their results.

## 12.7 How to Read a Newman Failure

When an assertion fails, Newman provides information about the failed test.

For example:

```text
AssertionError

expected 3 to deeply equal 4
```

Let's understand this message.

| Part | Meaning |
|---|---|
| `AssertionError` | An expected condition was not satisfied |
| `expected 3` | Actual value received |
| `to deeply equal 4` | Expected value was 4 |

The message tells us that the test expected four records but received three.

This is useful because we can identify the exact mismatch rather than investigating the entire application blindly.

## 12.8 Our Second Failure Simulation: Corrupting the Database Balance

Our first experiment verified that GitHub Actions could detect an incorrect Postman assertion.

But we also wanted to test something more important for a banking application:

**Could our reconciliation script detect an incorrect account balance stored in the database?**

We deliberately introduced a small database inconsistency.

Ali's correct stored balance after the test suite was:

8,600,000 paisa (PKR 86,000).

We manually increased the stored balance by just 1 paisa.

The database now contained:

| Description | Balance |
|---|---:|
| Stored balance | 8,600,001 paisa |
| Calculated balance from ledger | 8,600,000 paisa |
| Difference | 1 paisa |

The reconciliation script detected the mismatch.

<text id="failure-result">**Result: Reconciliation FAILED.**</text>

Even though the difference was only 1 paisa, the reconciliation check correctly identified the inconsistency.

This demonstrated that our database validation was checking actual financial values rather than simply confirming that records existed.

### What did we do afterward?

We restored the clean test database using our test database seeding script.

We ran reconciliation again.

The balances matched, and reconciliation passed.

**Important:** This was a deliberate manual corruption experiment. It was not an automatically scheduled CI failure test.

## 12.9 How to Investigate a Failed CI Workflow

When GitHub Actions reports a failure, follow a structured approach.

**Step 1: Open the failed workflow**

Go to the repository's GitHub Actions tab.

Find the workflow run marked as failed.

**Step 2: Identify the failed job**

Open the workflow run and select the failed job.

**Step 3: Identify the failed step**

Look for the step marked with a red cross.

For example:

`Run Newman tests`

**Step 4: Read the error message**

Find the failing request, assertion, and actual versus expected values.

**Step 5: Investigate the cause**

Check whether the issue is related to:

- Application behaviour.
- Test script.
- Test data.
- Database state.
- Environment configuration.
- API availability.

**Step 6: Fix the actual problem**

Correct the application or test, depending on the root cause.

**Step 7: Run the tests again**

Verify that the corrected workflow passes.

## 12.10 What Is Root Cause Analysis?

Root Cause Analysis (RCA) is the process of identifying the underlying reason a problem occurred.

Let's use an example.

**Problem:** A transfer API test failed.

Possible reasons:

| Possible cause | Investigation |
|---|---|
| Incorrect transfer logic | Check API implementation |
| Insufficient balance | Check account balance |
| Incorrect test data | Review seeded accounts |
| Wrong expected response | Review Postman assertion |
| Database not initialized | Check database setup |
| API did not start | Review server logs |

A good QA engineer does not immediately change the assertion just to make the test pass.

First, we must understand why it failed.

**Zinger:** Never fix a red test by blindly turning it green.

## 12.11 What Are False Positives and False Negatives?

These are two important concepts in software testing.

**False Positive:**

A test reports a failure even though the application is working correctly.

Example:

The API correctly returns three records, but our test incorrectly expects four.

The application is fine. The test expectation is wrong.

**False Negative:**

A test passes even though a real defect exists.

Example:

The API returns an incorrect account balance, but our test only checks whether the response status is 200.

The test passes without detecting the financial error.

| Concept | Meaning |
|---|---|
| False Positive | Reports a problem when there is no actual defect |
| False Negative | Fails to detect an actual defect |

Good automation should minimize both.

## 12.12 What Is Test Flakiness?

A flaky test sometimes passes and sometimes fails without any relevant code change.

For example:

A test depends on an API response that occasionally takes longer than expected.

Sometimes the response arrives in time.

Sometimes the test times out.

Possible reasons include:

- Unstable network connections.
- Incorrect wait conditions.
- Shared or changing test data.
- Unreliable external dependencies.
- Environment instability.

Flaky tests reduce confidence in automation.

QA engineers should investigate and stabilize them instead of repeatedly rerunning them without understanding the cause.

## 12.13 How We Restored the Correct Assertion

After confirming that the failure was caused by our intentionally incorrect expectation, we restored the original assertion:

```javascript
pm.expect(pm.response.json().length).to.eql(3);
```

We then pushed the corrected collection to GitHub.

GitHub Actions automatically started another workflow.

This time:

- Newman tests passed.
- Ledger reconciliation passed.
- The HTML report was uploaded.
- The workflow completed successfully.

This completed our controlled Postman failure simulation.

## 12.14 Understanding Logs

Logs are records of events that happen inside an application or automation process.

In our project, we used logs to help investigate failures.

Examples include:

| Log source | What it helps investigate |
|---|---|
| Express server logs | API startup and application errors |
| Newman output | Failed requests and assertions |
| GitHub Actions logs | Which workflow step failed |
| Ledger reconciliation output | Transaction and ledger validation |

Logs are important because they provide evidence about what happened.

A QA engineer should learn to read logs rather than rely only on a green or red status.

## 12.15 Practical Debugging Checklist

When an automated API test fails, use this checklist:

- [ ] Identify the failed request.
- [ ] Read the assertion error.
- [ ] Compare expected and actual values.
- [ ] Check the HTTP status code.
- [ ] Review the response body.
- [ ] Check the test data.
- [ ] Verify the database state.
- [ ] Review API and CI logs.
- [ ] Identify the root cause.
- [ ] Fix the actual problem.
- [ ] Run the tests again.
- [ ] Confirm that the workflow passes.

## 12.16 What We Actually Learned from the Project

During this project, we experienced several practical testing and debugging situations.

| Experience | What we learned |
|---|---|
| Negative API testing | Invalid inputs must be rejected |
| Idempotency testing | Repeated requests should not create duplicate transactions |
| Atomicity and rollback implementation | Related financial changes should not remain partially committed |
| Ledger reconciliation | Financial entries must remain balanced |
| Account-balance corruption experiment | Reconciliation can detect even a 1-paisa mismatch |
| Database isolation | Automated tests need a separate test database |
| Newman execution | Postman collections can run without the Postman interface |
| CI failure simulation | GitHub Actions can detect failed automated assertions |
| HTML reporting | Test results can be saved and reviewed later |

We also learned that automation requires more than writing test scripts.

It requires reliable test data, environment setup, meaningful assertions, useful reports, and proper failure investigation.

## 12.17 Final Project Summary

We started with a simple idea: build a simulated banking application and test its APIs.

During the project, we developed and tested:

**Application development**

- Node.js and Express.
- SQLite database.
- Accounts and transaction APIs.
- Deposits, withdrawals, and transfers.
- Double-entry ledger.
- Idempotency and atomicity.

**API testing and automation**

- Postman collection.
- Positive and negative test scenarios.
- Automated assertions.
- Newman command-line execution.
- HTML test reporting.

**Version control and CI**

- Git and GitHub.
- Public GitHub repository.
- GitHub Actions workflow.
- Isolated test database.
- Automated ledger reconciliation.
- CI failure simulation.

**Final verified API automation results:**

| Metric | Result |
|---|---:|
| Postman requests | 18 |
| Automated test scripts | 18 |
| Assertions | 77 |
| Failed assertions | 0 |
| Ledger reconciliation | Passed |
| GitHub Actions workflow | Passed |

These results describe our implemented test suite. They do not mean that every possible banking scenario or production risk has been tested.

## 12.18 Final Key Takeaways

- Failure simulation verifies whether automated tests detect problems.
- Debugging helps identify why a test failed.
- Assertions compare actual results against expected results.
- Newman reports failed requests and assertions.
- GitHub Actions uses command exit codes to determine workflow success or failure.
- Root Cause Analysis helps identify the underlying problem.
- False positives and false negatives reduce confidence in testing.
- Flaky tests should be investigated and stabilized.
- Logs provide evidence during investigation.
- Database reconciliation can detect incorrect financial balances.
- A successful CI run only proves that the configured checks passed.

**Final Thought:**

Automation is not just about making tests run automatically.

It is about building confidence that our software behaves correctly — and that we can detect problems when it does not.

---

## Chapter 12 Quiz

**Q1. What is failure simulation?**

A. Deleting the application  
B. Deliberately introducing a controlled failure to verify detection  
C. Deploying to production  
D. Removing all test scripts  

**Q2. What does an assertion do?**

A. Compares actual results with expected results  
B. Starts the database  
C. Creates a GitHub repository  
D. Installs Newman  

**Q3. What is a false negative?**

A. A test reports a failure when the application is correct  
B. A test detects every defect  
C. A test passes even though a real defect exists  
D. A test cannot connect to GitHub  

**Q4. What is Root Cause Analysis?**

A. Repeating a failed test without investigation  
B. Identifying the underlying reason a problem occurred  
C. Deleting failed test results  
D. Changing every failed assertion  

**Q5. What should a QA engineer do after a CI failure?**

A. Immediately ignore the failure  
B. Delete the workflow  
C. Change the assertion until it passes  
D. Investigate the failure, identify the cause, fix it, and rerun the tests  

---

**End of Guidebook**