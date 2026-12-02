# Chapter 9: Newman and HTML Reporting

In the previous chapter, we learned how to create API requests, organize them into a Postman collection, and write automated JavaScript assertions.

But what happens when we want to execute those tests without opening the Postman application?

This is where Newman comes in.

Newman allows us to run Postman collections from the command line. It also makes it possible to integrate API tests into automated CI/CD pipelines.

In this chapter, we will use our FinTech project to understand Newman, command-line execution, test reports, and automated reporting.

## Learning Objectives

By the end of this chapter, you will understand:

- What Newman is.
- Why QA engineers use Newman.
- How to export a Postman collection.
- How to install Newman.
- How to execute a collection from PowerShell.
- How to understand Newman execution results.
- How to generate HTML test reports.
- How to integrate Newman with GitHub Actions.
- How to investigate failed test executions.

---

## 9.1 What Is Newman?

Newman is a command-line collection runner for Postman.

In simple terms, it allows us to execute Postman collections without opening the Postman application.

For example, we have a collection containing 18 banking API requests.

We can execute all 18 requests using a single Newman command.

```powershell
npx.cmd newman run FinTech-Ledger.postman_collection.json
```

Newman executes the requests and their associated test scripts.

It then displays the execution results in the terminal.

**Simple analogy:**

Postman is like a control panel where we create and organize our tests.

Newman is like an automated operator that executes those tests when instructed.

## 9.2 Why Do We Need Newman?

Imagine a QA engineer has created 100 API tests in Postman.

Running every request manually would take time.

Newman helps us:

1. Execute an entire collection automatically.
2. Run API tests from the command line.
3. Execute tests in CI/CD pipelines.
4. Generate execution reports.
5. Repeat tests consistently.
6. Integrate API automation into a development workflow.

One important benefit is that Newman can run on a CI server without requiring someone to open Postman and click Send.

## 9.3 Exporting a Postman Collection

Newman executes exported Postman collection files.

Our collection is:

`FinTech-Ledger.postman_collection.json`

A Postman collection can be exported from the Postman application.

The general process is:

1. Open Postman.
2. Locate the required collection.
3. Open its collection menu.
4. Select Export.
5. Choose the appropriate collection format.
6. Save the exported JSON file.

The exported file contains the collection's requests and associated test scripts.

**Why JSON?**

JSON is a structured data format that applications can read and process.

Newman reads the exported collection file and uses its contents to execute the API tests.

## 9.4 What Is the Command Line?

A command line allows us to interact with a computer by entering text commands.

We used Windows PowerShell throughout this project.

For example:

```powershell
node --version
```

This displays the installed Node.js version.

Similarly:

```powershell
npm.cmd --version
```

This displays the npm version.

We use the command line to:

- Start our banking API.
- Install dependencies.
- Run Newman.
- Generate reports.
- Execute database reconciliation.
- Manage Git operations.

**Important for Windows PowerShell users:**

Our environment restricts the execution of certain PowerShell scripts.

Therefore, we use `npm.cmd` and `npx.cmd` instead of `npm` and `npx` when necessary.

## 9.5 Installing Newman

Newman can be installed as a project dependency or used through `npx`.

For a project, installing Newman locally is useful because its version is recorded in `package.json` and `package-lock.json`.

The installation command is:

```powershell
npm.cmd install --save-dev newman
```

The `--save-dev` option adds Newman as a development dependency.

This means Newman is required for development and testing, rather than for the normal runtime operation of the banking API.

To check the installed version:

```powershell
npx.cmd newman --version
```

Our project used:

`Newman 6.2.3`

## 9.6 Running a Collection with Newman

The basic Newman command is:

```powershell
npx.cmd newman run FinTech-Ledger.postman_collection.json
```

Let's understand its parts.

| Command | Meaning |
|---|---|
| `npx.cmd` | Runs a locally installed package |
| `newman` | Starts Newman |
| `run` | Executes a collection |
| `FinTech-Ledger.postman_collection.json` | Collection file to execute |

Before running the collection, our banking API must be running and the required test database must be initialized.

Otherwise, Newman may report connection errors because the API is unavailable.

After execution, Newman displays a summary of the requests and tests.

## 9.7 Understanding Newman Results

Newman displays information about the collection execution.

Some important metrics include:

| Metric | Meaning |
|---|---|
| Iterations | Number of collection runs |
| Requests | Number of API requests executed |
| Test Scripts | Number of requests with test scripts executed |
| Assertions | Number of individual checks performed |
| Failed Tests | Number of failed assertions |
| Total Duration | Total execution time |

For example:

```text
iterations:  1
requests:    18
test-scripts: 18
assertions:  77
failed:      0
```

The exact output format can vary between Newman versions.

**What does zero failures mean?**

It means all executed assertions passed.

However, passing automated tests does not prove that an application has no defects. It only tells us that the tested scenarios passed under the conditions of that execution.

## 9.8 What Is an HTML Test Report?

A terminal summary is useful, but it may not be detailed enough when we need to investigate test results or share them with other team members.

An HTML report provides a more readable presentation of the execution results.

For example, a report can show:

- Request names.
- Request URLs.
- Response status codes.
- Response times.
- Passed assertions.
- Failed assertions.
- Response details.

A QA engineer can open the report in a web browser without running the collection again.

## 9.9 Installing Newman HTML Extra Reporter

Newman supports different reporters.

The HTML Extra reporter generates a detailed HTML report.

We installed it using:

```powershell
npm.cmd install --save-dev newman-reporter-htmlextra
```

Our project used:

`newman-reporter-htmlextra 1.23.1`

The reporter is an additional package. It works with Newman to generate the HTML output.

## 9.10 Generating an HTML Report

We can execute Newman with both the CLI and HTML Extra reporters.

Example:

```powershell
npx.cmd newman run FinTech-Ledger.postman_collection.json --reporters cli,htmlextra --reporter-htmlextra-export fintech-test-report.html
```

Let's break down the command.

| Part | Purpose |
|---|---|
| `newman run` | Executes the collection |
| Collection JSON | Specifies which collection to run |
| `--reporters cli,htmlextra` | Enables terminal and HTML reporting |
| `--reporter-htmlextra-export` | Specifies the HTML report output path |
| `fintech-test-report.html` | Name of the generated report |

After successful execution, the report is saved in the project directory.

We can open it in a browser to review the results.

## 9.11 Automating Newman Through package.json

Instead of typing a long Newman command every time, we can create an npm script.

Our project's `package.json` contains:

```json
{
  "scripts": {
    "start": "node server.js",
    "test": "newman run FinTech-Ledger.postman_collection.json --reporters cli,htmlextra --reporter-htmlextra-export fintech-test-report.html",
    "reconcile": "node reconcile-ledger.js"
  }
}
```

Now we can run:

```powershell
npm.cmd test
```

npm executes the command configured under the `test` script.

This is easier to remember and maintain.

It also gives the team a standard command for executing the API regression suite.

## 9.12 Understanding the HTML Report in Our Project

After executing:

```powershell
npm.cmd test
```

Newman generates:

`fintech-test-report.html`

We opened this file in a browser and verified the results.

Our actual execution results were:

| Metric | Result |
|---|---:|
| Requests | 18 |
| Test scripts | 18 |
| Assertions | 77 |
| Failures | 0 |

The report gave us a readable record of the automated API test execution.

It was particularly useful for checking individual requests and their associated assertions.

## 9.13 Newman in GitHub Actions

Newman becomes even more useful when integrated into a CI pipeline.

In our project, GitHub Actions executes the API automation collection automatically.

The simplified workflow is:

1. A developer pushes code to GitHub.
2. GitHub Actions starts a workflow.
3. The repository is checked out.
4. Node.js is configured.
5. Project dependencies are installed.
6. An isolated test database is initialized.
7. The banking API is started.
8. Newman executes the Postman collection.
9. Ledger reconciliation runs.
10. The HTML report is uploaded as a workflow artifact.

This allows API tests to execute automatically without requiring a QA engineer to start them manually.

We also configured the workflow to run on pushes, pull requests, and manual execution.

## 9.14 What Is a GitHub Actions Artifact?

An artifact is a file or collection of files saved from a workflow execution.

In our project, we upload:

`fintech-test-report.html`

The workflow uses the upload-artifact action.

The relevant configuration is:

```yaml
- name: Upload HTML test report
  if: always()
  uses: actions/upload-artifact@v7
  with:
    name: fintech-test-report
    path: fintech-test-report.html
    if-no-files-found: warn
```

Let's understand the important parts.

| Configuration | Meaning |
|---|---|
| `name` | Name displayed for the artifact |
| `path` | File that GitHub should upload |
| `if: always()` | Attempts the upload even if an earlier step fails |
| `if-no-files-found: warn` | Shows a warning if the report file does not exist |

The `always()` condition is useful because we want to preserve test evidence even when an earlier test step fails.

However, if Newman never generates the report, there is no report file to upload.

## 9.15 What Happens When Newman Tests Fail?

A good automation pipeline should detect failures.

We intentionally tested this behaviour in our project.

We changed a Postman assertion from:

```javascript
pm.expect(categories).to.have.lengthOf(3);
```

to:

```javascript
pm.expect(categories).to.have.lengthOf(4);
```

The actual response contained three categories, not four.

Therefore, the assertion failed.

GitHub Actions detected the failure and marked the workflow as unsuccessful.

We then restored the correct assertion and pushed the fix.

The pipeline passed again.

**Why did we do this?**

Because a pipeline that only reports successful executions is not enough.

We must also confirm that it correctly identifies failures.

This is called failure simulation or negative validation of the automation pipeline.

## 9.16 Common Newman Mistakes

| Mistake | Why it is a problem |
|---|---|
| API is not running | Newman cannot connect to the application |
| Incorrect collection path | Newman cannot find the collection |
| Reporter not installed | HTML report generation may fail |
| Incorrect reporter name | Newman cannot load the requested reporter |
| Test database not initialized | Requests may use unexpected or missing data |
| Ignoring failed assertions | Defects may go unnoticed |
| Not saving reports | Test evidence may be lost |
| Uploading the wrong report path | GitHub Actions cannot find the expected artifact |

Always check the terminal output before assuming that a test run succeeded.

## 9.17 What We Actually Built in Our FinTech Project

We completed the following work:

- Installed Newman 6.2.3.
- Installed Newman HTML Extra Reporter 1.23.1.
- Exported the Postman collection as JSON.
- Created an npm test script.
- Executed all 18 API requests through Newman.
- Generated a detailed HTML report.
- Integrated Newman into GitHub Actions.
- Uploaded the HTML report as a workflow artifact.
- Intentionally introduced a failing assertion.
- Verified that GitHub Actions detected the failure.
- Restored the correct assertion and confirmed that the workflow passed.

### Actual results

| Metric | Result |
|---|---:|
| API requests | 18 |
| Test scripts | 18 |
| Assertions | 77 |
| Failed assertions | 0 |
| CI execution | Passed |
| HTML report | Generated and uploaded |

These are the results from our completed project execution, not hypothetical examples.

## 9.18 Key Takeaways

1. Newman is a command-line runner for Postman collections.
2. It allows API tests to execute without opening Postman.
3. Exported collection JSON files can be executed through Newman.
4. Newman displays execution results in the terminal.
5. HTML Extra Reporter generates detailed HTML reports.
6. npm scripts make test execution easier.
7. GitHub Actions can execute Newman automatically.
8. Workflow artifacts preserve test reports.
9. Failure simulation helps verify that CI detects broken tests.
10. A passing pipeline confirms that the configured checks passed, not that the entire application is defect-free.

**Remember:** Postman helps us build API tests. Newman executes them. HTML reporting makes the results easier to review. CI/CD automates the entire process.

---

## Chapter 9 Quiz

**1. What is Newman?**

A. A database management system  
B. A command-line runner for Postman collections  
C. A programming language  
D. A web browser  

**2. Which command executes a Postman collection using Newman?**

A. `node run collection`  
B. `npm start collection`  
C. `npx.cmd newman run collection.json`  
D. `git run collection.json`  

**3. What is the purpose of the HTML Extra reporter?**

A. To create database tables  
B. To generate a readable HTML test report  
C. To start the Express server  
D. To create Postman requests  

**4. Why do we upload HTML reports as GitHub Actions artifacts?**

A. To permanently change the API response  
B. To replace the Postman collection  
C. To preserve and review test execution evidence  
D. To reset the test database  

**5. Why did we intentionally change an assertion in our CI pipeline?**

A. To increase the number of API requests  
B. To verify that the pipeline correctly detects test failures  
C. To delete the HTML report  
D. To disable automated testing  

---

**End of Chapter 9**

**Next Chapter:** Chapter 10 — Git and GitHub.