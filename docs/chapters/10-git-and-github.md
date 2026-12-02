# Chapter 10: Git and GitHub

During software development, files change frequently. Developers add features, fix bugs, update configurations, and improve existing code.

QA engineers also make changes to test scripts, test data, automation collections, and documentation.

But how do we keep track of all these changes?

How do we return to an earlier version if something breaks?

How do we share our project with other team members?

This is where Git and GitHub become useful.

In this chapter, we will understand version control and document how we managed our FinTech API testing project using Git and GitHub.

## Learning Objectives

By the end of this chapter, you will understand:

- What version control is.
- What Git is.
- What GitHub is.
- The difference between Git and GitHub.
- What repositories and commits are.
- How to stage and commit changes.
- How to push code to GitHub.
- What branches are.
- Why `.gitignore` is important.
- How we managed our actual FinTech project repository.

---

## 10.1 What Is Version Control?

Version control is a system that records changes made to files over time.

Imagine working on an API automation project.

Today, you create 10 API tests.

Tomorrow, you add 5 more tests.

The next day, you modify some assertions and accidentally break something.

Without version control, it may be difficult to identify what changed or restore an earlier working version.

Version control helps us track these changes.

**Simple analogy:**

Think of version control as maintaining multiple checkpoints in a project.

If something goes wrong, you can inspect previous checkpoints and recover an earlier version.

## 10.2 What Is Git?

Git is a distributed version control system.

It tracks changes to files and allows developers to maintain project history.

Git runs on your local computer.

For example, our FinTech project is stored locally at:

```text
C:\Users\Saim\Desktop\fintech-transaction-qa
```

We use Git commands from PowerShell to manage changes in this folder.

Some common Git commands include:

```powershell
git status
git add .
git commit -m "Add API tests"
git log
git push
```

We will understand these commands throughout this chapter.

## 10.3 What Is GitHub?

GitHub is an online platform that hosts Git repositories.

It allows developers and QA engineers to:

- Store project code online.
- Share repositories.
- Collaborate with other people.
- Review changes.
- Manage branches.
- Track issues.
- Integrate CI/CD workflows.

Our FinTech project is hosted in a public GitHub repository:

[https://github.com/saim-qa/fintech-transaction-qa](https://github.com/saim-qa/fintech-transaction-qa)

Anyone with access to the repository can view its public source code and documentation.

**Remember:**

Git manages version history.

GitHub hosts Git repositories online and provides collaboration features.

## 10.4 Git vs. GitHub

These two names are often used together, but they are not the same thing.

| Git | GitHub |
|---|---|
| Version control system | Online repository hosting platform |
| Runs locally | Hosted online |
| Tracks file changes | Stores and shares Git repositories |
| Creates commits | Displays and hosts commit history |
| Supports branches | Provides collaboration around branches |
| Works without internet for local operations | Requires internet for remote operations |

**Simple example:**

Git is the tool that records changes.

GitHub is the online place where we share and store that project's Git history.

## 10.5 What Is a Repository?

A repository, often called a repo, is a project managed by Git.

It contains project files and the history of changes made to those files.

Our repository contains files such as:

- Express API source code.
- SQLite database setup scripts.
- Postman collection.
- Newman configuration.
- GitHub Actions workflow.
- Ledger reconciliation scripts.
- Project documentation.
- Guidebook chapters.

A repository allows us to manage the entire project in one organized location.

## 10.6 What Is `git init`?

The command:

```powershell
git init
```

initializes a new Git repository in the current directory.

It creates the internal Git metadata required to track changes.

We normally run this command when starting version control for a project that is not already a Git repository.

**Important:** We do not need to run `git init` every time we open an existing project.

Our FinTech project already has an initialized Git repository.

## 10.7 Understanding `git status`

One of the most useful Git commands is:

```powershell
git status
```

It tells us the current state of our repository.

For example, it can show:

- Modified files.
- New untracked files.
- Files staged for commit.
- Whether our local branch is ahead of or behind the remote branch.

Imagine we create a new documentation file.

Git may display:

```text
Untracked files:
  docs/chapters/10-git-and-github.md
```

This means Git can see the new file, but it has not yet been added to the staging area.

**QA tip:** Run `git status` regularly. It helps you understand exactly what Git is tracking.

## 10.8 What Is the Staging Area?

Before creating a commit, we select which changes should be included.

This is done using the staging area.

For example:

```powershell
git add docs/chapters/10-git-and-github.md
```

This stages one specific file.

We can also stage all detected changes:

```powershell
git add .
```

The staging area acts as a preparation area for the next commit.

**Simple analogy:**

Imagine packing a box before sending it.

You select the items that belong in the box. Staging is the process of selecting those changes before committing them.

## 10.9 What Is a Git Commit?

A commit is a saved checkpoint in the repository's history.

After staging our changes, we can create a commit:

```powershell
git commit -m "Add Git and GitHub guidebook chapter"
```

Let's understand the command:

| Part | Meaning |
|---|---|
| `git commit` | Creates a commit |
| `-m` | Adds a commit message |
| Quoted text | Describes the changes |

A good commit message should explain what changed.

Examples:

```text
Add API automation collection
Fix account balance assertion
Add ledger reconciliation
Update project documentation
```

Commits help us understand the history of a project.

## 10.10 What Is `git log`?

The command:

```powershell
git log
```

displays the repository's commit history.

It can show:

- Commit ID.
- Author.
- Date.
- Commit message.

Our project has multiple commits documenting the development process.

Some examples include:

| Commit | Purpose |
|---|---|
| `1b49d79` | Initial project commit |
| `8391631` | Prepare isolated test database for CI |
| `a442a6c` | Add GitHub Actions Newman workflow |
| `fd40b2e` | Add automated ledger reconciliation to CI |
| `e344be1` | Add project documentation |

A commit history helps another engineer understand how the project evolved.

## 10.11 What Is a Remote Repository?

A remote repository is a version of the Git repository hosted somewhere else, such as GitHub.

Our local project is connected to:

```text
https://github.com/saim-qa/fintech-transaction-qa.git
```

We can inspect the configured remote using:

```powershell
git remote -v
```

This displays the remote repository URLs.

The default remote name is commonly:

`origin`

## 10.12 What Is `git push`?

After creating a local commit, we may want to upload it to GitHub.

We use:

```powershell
git push origin main
```

Let's break it down:

| Part | Meaning |
|---|---|
| `git push` | Uploads local commits |
| `origin` | Name of the remote repository |
| `main` | Branch we want to update |

For example, after adding a new guidebook chapter, we can commit it locally and push it to GitHub.

The new commit then becomes available in the remote repository.

**Important:** A local commit and a GitHub push are two different operations.

A commit saves changes locally.

A push sends committed changes to the remote repository.

## 10.13 What Is `git pull`?

The command:

```powershell
git pull origin main
```

fetches changes from the remote repository and integrates them into the current local branch.

Imagine another team member updates the repository.

Before continuing your work, you may need to pull those changes so your local project is up to date.

Git pull is particularly useful when multiple people collaborate on the same project.

## 10.14 What Are Git Branches?

A branch is an independent line of development within a Git repository.

For example, imagine we want to add a new API test feature without immediately changing the main branch.

We can create a branch:

```powershell
git branch feature/new-api-tests
```

To switch to it:

```powershell
git switch feature/new-api-tests
```

We can work on that branch and later merge its changes into the main branch.

Common branch names include:

- `main`
- `develop`
- `feature/api-tests`
- `bugfix/balance-validation`

Branches help teams develop and review changes without directly modifying the main line of development.

Our project primarily used the `main` branch.

## 10.15 What Is `.gitignore`?

Not every file should be uploaded to GitHub.

Some files are temporary, generated automatically, sensitive, or too large.

The `.gitignore` file tells Git which untracked files and directories it should ignore.

Our FinTech project uses `.gitignore` to exclude items such as:

- `node_modules/`
- SQLite database files.
- Generated HTML reports.
- Environment files containing local configuration or secrets.
- Temporary files.

Example:

```gitignore
node_modules/
*.db
*.sqlite
.env
fintech-test-report.html
```

This is an illustrative example, not necessarily the complete contents of our actual `.gitignore`.

**Why is this important?**

Our SQLite databases contain simulated customer account data and transaction history.

We want to keep local database files separate from the public source repository.

Similarly, real credentials and API secrets should never be committed to a public repository.

**Important:** `.gitignore` does not automatically remove a file that Git is already tracking. Previously tracked files need to be removed from Git's index separately if they should no longer be tracked.

## 10.16 What Is a Pull Request?

A Pull Request (PR) is a request to merge changes from one branch into another.

For example:

1. A QA engineer creates a feature branch.
2. Adds new API automation tests.
3. Pushes the branch to GitHub.
4. Opens a Pull Request.
5. Other team members review the changes.
6. The changes are merged into `main` after approval.

Pull Requests help teams review code and test changes before merging them.

GitHub Actions can also execute automated tests when a Pull Request is opened or updated.

This helps detect problems before changes reach the main branch.

## 10.17 How Git Connects with CI/CD

Git and GitHub are important parts of our automated testing workflow.

Consider this simplified process:

```text
QA Engineer Updates Test Collection
              |
              v
        git add .
              |
              v
      git commit -m "..."
              |
              v
       git push origin main
              |
              v
       GitHub Repository
              |
              v
       GitHub Actions Starts
              |
              v
       Newman API Tests Run
              |
              v
       Test Results Available
```

A Git push can trigger a GitHub Actions workflow.

Our project is configured to run automated API tests when changes are pushed to `main`, when a Pull Request targets `main`, or when the workflow is manually started.

This connects version control with automated quality checks.

## 10.18 What We Actually Did in Our FinTech Project

We used Git and GitHub throughout the project.

Our actual work included:

1. Initialized and maintained a Git repository.
2. Created a public GitHub repository.
3. Added the banking API source code.
4. Added the Postman collection.
5. Added Newman configuration.
6. Added the GitHub Actions workflow.
7. Added automated ledger reconciliation.
8. Added project documentation.
9. Used meaningful commit messages.
10. Pushed changes to the `main` branch.
11. Verified that GitHub Actions ran after pushes.
12. Kept local databases and generated files out of the repository.

Our repository:

[FinTech Transaction QA — GitHub](https://github.com/saim-qa/fintech-transaction-qa)

## 10.19 Common Git Mistakes

| Mistake | Why it is a problem |
|---|---|
| Forgetting `git add` | Changes may not be included in the commit |
| Forgetting to commit | Changes remain uncommitted locally |
| Forgetting to push | GitHub does not receive the new commits |
| Using unclear commit messages | Project history becomes difficult to understand |
| Uploading database files | Local test data may be exposed or create unnecessary repository files |
| Committing secrets | Credentials can be exposed |
| Working on the wrong branch | Changes may go into the wrong development line |
| Ignoring merge conflicts | Different changes may not integrate correctly |

Before pushing, review:

```powershell
git status
```

And when necessary, inspect the changes:

```powershell
git diff
```

These commands help us catch mistakes before sharing our work.

## 10.20 Key Takeaways

1. Git is a distributed version control system.
2. GitHub hosts Git repositories online.
3. A repository contains project files and their history.
4. `git status` shows the current repository state.
5. `git add` stages changes.
6. `git commit` saves a checkpoint locally.
7. `git push` uploads commits to GitHub.
8. `git pull` brings remote changes into the local branch.
9. Branches support separate lines of development.
10. `.gitignore` prevents selected untracked files from being added.
11. Pull Requests support code review and collaboration.
12. GitHub pushes can trigger automated CI workflows.

**Remember:** Git tracks the changes. GitHub shares the repository. CI/CD checks whether those changes pass automated tests.

---

## Chapter 10 Quiz

**1. What is Git primarily used for?**

A. Database management  
B. Version control  
C. API hosting  
D. Browser automation  

**2. What does `git add` do?**

A. Uploads files to GitHub  
B. Deletes the repository  
C. Stages changes for a commit  
D. Starts GitHub Actions  

**3. What is the purpose of `git commit`?**

A. Saves a checkpoint in the local repository history  
B. Starts the Express API  
C. Runs Newman tests  
D. Downloads Node.js  

**4. Why do we use `.gitignore`?**

A. To automatically fix code defects  
B. To prevent selected untracked files from being added to Git  
C. To create GitHub accounts  
D. To run API tests  

**5. What happens when we run `git push origin main`?**

A. Deletes the local repository  
B. Creates a new Postman collection  
C. Uploads local commits to the remote `main` branch  
D. Resets the database  

---

**End of Chapter 10**

**Next Chapter:** Chapter 11 — GitHub Actions and CI.