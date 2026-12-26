w# Contributing to tc-app

Welcome! This guide walks you through making your first contribution to `tc-app`, step by step. It assumes you are **new to Git**, so every command is explained. If you already know Git, skim the [Quick Reference](#quick-reference) at the bottom.

## Table of Contents

- [Key Terms](#key-terms)
- [One-Time Setup](#one-time-setup)
- [The Contribution Workflow](#the-contribution-workflow)
- [Branch Naming Rules](#branch-naming-rules)
- [Commit Message Rules](#commit-message-rules)
- [What Happens Automatically (Git Hooks)](#what-happens-automatically-git-hooks)
- [Opening a Pull Request](#opening-a-pull-request)
- [Common Problems and Fixes](#common-problems-and-fixes)
- [Quick Reference](#quick-reference)

---

## Key Terms

If any of these words are unfamiliar, read this section first.

| Term                  | What it means                                                                                                              |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Repository (repo)** | The project folder, including its full history of changes.                                                                 |
| **Clone**             | Download a copy of the repo from GitHub to your computer.                                                                  |
| **Branch**            | A separate line of work. You make changes on your own branch so you don't affect anyone else's work.                       |
| **Commit**            | A saved snapshot of your changes, with a message describing what you did.                                                  |
| **Stage**             | Choosing which changed files go into your next commit (`git add`).                                                         |
| **Push**              | Upload your commits from your computer to GitHub.                                                                          |
| **Pull**              | Download new commits from GitHub to your computer.                                                                         |
| **Pull Request (PR)** | A request on GitHub asking the team to review your branch and merge it into the main codebase.                             |
| **Merge**             | Combine the changes from one branch into another.                                                                          |
| **Remote / `origin`** | The copy of the repo on GitHub. `origin` is the default name Git gives it.                                                 |
| **Git hook**          | A script that runs automatically at certain moments (for example, right before a commit). We use hooks to check your work. |
| **CI**                | "Continuous Integration" — automated checks that GitHub runs on every pull request.                                        |

---

## One-Time Setup

You only need to do this once per computer.

### 1. Install the required tools

- **Git** — [git-scm.com/downloads](https://git-scm.com/downloads)
- **Node.js 24** — the exact version is in the [`.nvmrc`](../../.nvmrc) file. We recommend installing it with a version manager such as [nvm](https://github.com/nvm-sh/nvm) (macOS/Linux) or [nvm-windows](https://github.com/coreybutler/nvm-windows).
- **npm 11** — comes with Node.js 24.

Check that everything is installed:

```bash
git --version
node --version   # should print v24.x.x
npm --version    # should print 11.x.x
```

> ⚠️ This repo uses `engine-strict=true`, so `npm install` will **refuse to run** on the wrong Node.js version. If you see an "Unsupported engine" error, switch to Node.js 24.

### 2. Tell Git who you are

Git attaches your name and email to every commit. Use the same email as your GitHub account:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 3. Set up GitHub access with SSH

The repo is cloned over SSH. If you've never set up an SSH key, follow GitHub's guide: [Connecting to GitHub with SSH](https://docs.github.com/en/authentication/connecting-to-github-with-ssh). Test it with:

```bash
ssh -T git@github.com
```

### 4. Clone the repo and install dependencies

```bash
# Download the repo
git clone git@github.com:todayscarolinian/tc-app.git

# Move into the project folder
cd tc-app

# Install dependencies (this also installs our Git hooks)
npm install
```

Running `npm install` automatically sets up [lefthook](https://github.com/evilmartians/lefthook), the tool that runs our Git hooks. If you ever need to reinstall the hooks manually, run:

```bash
npm run prepare
```

---

## The Contribution Workflow

Every change follows the same loop. Here's the big picture:

```text
develop ──┬──────────────────────────────┬──▶
          │                              ▲
          └─▶ AUTH-247 ─ commit ─ commit ┘
              (your branch)       (pull request + merge)
```

1. Start from the latest `develop` branch.
2. Create your own branch for the ticket you're working on.
3. Make changes and commit them.
4. Push your branch to GitHub.
5. Open a pull request into `develop`.
6. Address review feedback until your PR is approved and merged.

Let's go through each step.

### Step 1: Get the latest code

Before starting new work, switch to `develop` and download the newest changes:

```bash
git checkout develop
git pull origin develop
```

- `git checkout develop` switches you to the `develop` branch.
- `git pull origin develop` downloads the latest commits from GitHub.

> 💡 Never commit directly to `main` or `develop`. Always work on your own branch.

### Step 2: Create your branch

Every piece of work should have a ticket. Your branch name is built from the ticket's **module prefix** and **ticket number** (see [Branch Naming Rules](#branch-naming-rules)).

For example, if you're working on ticket **#247** in the Herald Auth module:

```bash
git checkout -b AUTH-247
```

`git checkout -b` creates a new branch **and** switches to it in one command.

To confirm which branch you're on:

```bash
git branch --show-current
```

### Step 3: Make your changes

Edit files as usual in your code editor. At any point, you can see what you've changed:

```bash
git status      # lists changed files
git diff        # shows exactly what changed, line by line
```

### Step 4: Stage and commit your changes

First, **stage** the files you want to include:

```bash
# Stage one specific file
git add apps/web/src/login.tsx

# Or stage everything you've changed
git add .
```

Then **commit** with a message that follows our [Commit Message Rules](#commit-message-rules):

```bash
git commit -m "feat(auth): add JWT token validation"
```

When you commit, our Git hooks will automatically lint and format your files and check your message. If a check fails, the commit is **cancelled** and you'll see an error explaining why — fix the issue and run `git commit` again. See [What Happens Automatically](#what-happens-automatically-git-hooks).

> 💡 **Commit often.** Small commits with clear messages are easier to review and easier to undo than one giant commit.

### Step 5: Push your branch to GitHub

The first time you push a new branch:

```bash
git push -u origin AUTH-247
```

The `-u` flag links your local branch to the one on GitHub, so from now on you can simply run:

```bash
git push
```

Before the push goes through, a hook checks that your branch name is valid.

### Step 6: Open a pull request

See [Opening a Pull Request](#opening-a-pull-request) below.

### Keeping your branch up to date

If `develop` gets new commits while you're still working, bring them into your branch so your PR stays current:

```bash
# Make sure your own work is committed first
git status

# Download the latest changes and merge them into your branch
git fetch origin
git merge origin/develop
```

If Git reports a **merge conflict**, it means you and someone else changed the same lines. Git will mark the conflicting spots in the affected files like this:

```text
<<<<<<< HEAD
your version
=======
their version
>>>>>>> origin/develop
```

Edit the file so it contains the correct final version (and remove the `<<<<<<<`, `=======`, `>>>>>>>` markers), then:

```bash
git add <the-file-you-fixed>
git commit
git push
```

> 💡 Stuck on a conflict? Ask a teammate — conflicts are normal and everyone runs into them.

---

## Branch Naming Rules

Branch names must follow this pattern:

```text
<PREFIX>-<TICKET-ID>
```

### Valid prefixes

The prefix tells everyone which part of the project the branch touches. It must be **UPPERCASE**.

| Prefix   | Module                          |
| -------- | ------------------------------- |
| `AUTH`   | Herald Auth module              |
| `CORE`   | Herald Core module              |
| `WEB`    | TC Web module                   |
| `ARCH`   | TC Archives module              |
| `DAYS`   | USC Days module                 |
| `INTEG`  | Integration work across modules |
| `SPRINT` | Batched sprint deliverables     |

The **ticket ID** is the number of the ticket you're working on.

### Examples

✅ **Valid:**

```bash
git checkout -b AUTH-123
git checkout -b CORE-456
git checkout -b INTEG-789
git checkout -b SPRINT-1
```

❌ **Invalid:**

```bash
git checkout -b feature-login    # No valid prefix
git checkout -b auth-123         # Prefix must be uppercase
git checkout -b AUTH             # Missing ticket ID
git checkout -b AUTH-            # Missing ticket number
git checkout -b FEAT-123         # FEAT is not a valid prefix
git checkout -b AUTH_123         # Use a hyphen (-), not an underscore (_)
```

### Protected branches

`main` and `develop` are the team's shared branches and are exempt from this pattern. **Don't commit to them directly** — always go through a pull request.

### Renamed your branch wrong?

No problem. Rename it with `git branch -m <old-name> <new-name>`:

```bash
git branch -m feature-login AUTH-247
```

If you already pushed the old name to GitHub, push the new one and delete the old one:

```bash
git push -u origin AUTH-247
git push origin --delete feature-login
```

For full details, see [`scripts/validate-branch-name/README.md`](../../scripts/validate-branch-name/README.md).

---

## Commit Message Rules

We follow the [Conventional Commits](https://www.conventionalcommits.org/) standard (see [ADR-002](../adr/002-conventional-commits.md) for why). A commit message looks like this:

```text
<type>(<scope>): <subject>

<body - optional>

<footer - optional>
```

Most of the time you only need the first line:

```text
feat(auth): add JWT token validation
│    │      │
│    │      └─ subject: a short summary of what you did
│    └──────── scope: which module you changed
└───────────── type: what kind of change it is
```

### Type — what kind of change is it?

| Type       | Use it when you...                                             |
| ---------- | -------------------------------------------------------------- |
| `feat`     | Add a new feature                                              |
| `fix`      | Fix a bug                                                      |
| `docs`     | Only change documentation                                      |
| `style`    | Change formatting/whitespace without changing how code behaves |
| `refactor` | Restructure code without fixing a bug or adding a feature      |
| `perf`     | Improve performance                                            |
| `test`     | Add or fix tests                                               |
| `build`    | Change the build system or dependencies (e.g. `package.json`)  |
| `ci`       | Change CI configuration (e.g. `.github/workflows`)             |
| `chore`    | Do other maintenance that doesn't touch source or test files   |
| `revert`   | Undo a previous commit                                         |

### Scope — which module did you change?

The scope is **required** and goes in parentheses. It matches your branch prefix, but in **lowercase**:

| Scope    | Module                      |
| -------- | --------------------------- |
| `auth`   | Herald Auth module          |
| `core`   | Herald Core module          |
| `web`    | TC Web module               |
| `arch`   | TC Archives module          |
| `days`   | USC Days module             |
| `integ`  | Integration work            |
| `sprint` | Batched sprint deliverables |

### Subject — what did you do?

- Keep it short: **72 characters or fewer**.
- Start with a **lowercase** letter.
- Write it as a command: "add login", not "added login" or "adds login".
- **Don't** end it with a period.

> 💡 A handy test: your subject should complete the sentence _"If applied, this commit will ..."_

### Examples

✅ **Valid:**

```text
feat(auth): add JWT token validation
fix(auth): resolve null pointer exception in user service
docs(web): update README with installation steps
refactor(core): extract date helpers into shared util
```

❌ **Invalid:**

```text
Added new feature              # Missing type and scope
feat: add login                # Missing scope
feat:add login                 # Missing scope and space after colon
Feat(auth): add login          # Type must be lowercase
feat(auth): Add login feature  # Subject should start lowercase
feat(auth): add login feature. # Subject should not end with a period
```

### Writing a longer message (optional)

For bigger changes, add a body that explains **why** you made the change. Leave a **blank line** after the first line, and keep body lines under 100 characters.

The easiest way is to run `git commit` **without** `-m`. Git opens a text editor where you can write a multi-line message; save and close the editor to finish the commit.

```text
fix(core): prevent duplicate article submissions

Users could submit the same article twice by double-clicking the
submit button. The button is now disabled while the request is in
flight.

Closes #312
```

For full details, see [`scripts/validate-commit-msg/README.md`](../../scripts/validate-commit-msg/README.md).

---

## What Happens Automatically (Git Hooks)

We use [lefthook](https://github.com/evilmartians/lefthook) to run checks on your computer at key moments. These catch problems early, before your code ever reaches GitHub. They're configured in [`lefthook.yml`](../../lefthook.yml).

| When                   | What runs                                                                                                          | If it fails                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `git commit` (before)  | **Oxlint** and **Prettier** automatically fix and format your staged `.js`, `.jsx`, `.ts`, `.tsx`, and `.md` files | Commit is cancelled; fix the lint errors shown |
| `git commit` (message) | Your commit message is checked against the [Commit Message Rules](#commit-message-rules)                           | Commit is cancelled; rewrite your message      |
| `git push` (before)    | Your branch name is checked against the [Branch Naming Rules](#branch-naming-rules)                                | Push is cancelled; rename your branch          |

A few things worth knowing:

- **Fixed files are re-staged for you.** If Oxlint or Prettier fix a file, the fixed version is automatically included in your commit.
- **You can name branches anything locally.** The branch-name check only runs when you push, so you can experiment freely — just rename before pushing.
- **Merge, revert, and squash commits skip the message check.** Git generates their messages for you (e.g. `Merge branch 'develop'...`), so they don't need to follow the format.

### Skipping the hooks (emergencies only)

You can bypass the hooks with `--no-verify`:

```bash
git commit --no-verify -m "emergency fix"
git push --no-verify
```

> ⚠️ **Please don't do this in normal work.** Invalid branch names and commit messages break our automation and make history harder to read. The same lint checks also run in CI, so skipped problems will still show up on your pull request.

---

## Opening a Pull Request

Once your branch is pushed:

1. Go to [github.com/todayscarolinian/tc-app](https://github.com/todayscarolinian/tc-app). GitHub usually shows a yellow banner with a **Compare & pull request** button for your recently pushed branch — click it.
2. Make sure the **base** branch is `develop` and the **compare** branch is your branch (e.g. `AUTH-247`).
3. Give your PR a clear title (following the commit format is a good habit, e.g. `feat(auth): add JWT token validation`).
4. In the description, explain:
   - **What** you changed
   - **Why** you changed it (link the ticket)
   - **How to test** it
   - Screenshots, if you changed anything visual
5. Click **Create pull request**.

### What happens next

- **You're assigned automatically** as the PR's assignee.
- **Reviewers are requested automatically** based on [`.github/CODEOWNERS`](../../.github/CODEOWNERS).
- **CI checks run automatically.** GitHub runs these on every PR (only for the packages your PR affects):
  - **Lint Check** — Oxlint, including type-aware rules
  - **Build and TypeScript Check** — builds the project and checks types
  - **Unit Tests** — runs the test suite

  You'll see a ✅ or ❌ next to each check at the bottom of your PR. Click **Details** on a failed check to see what went wrong.

### Responding to review feedback

Reviewers may leave comments asking for changes. This is a normal part of the process, not a sign you did something wrong! To update your PR, just make more commits on the same branch and push:

```bash
git add .
git commit -m "fix(auth): handle expired tokens per review"
git push
```

Your PR updates automatically. Once it's approved and all checks pass, it can be merged.

### After your PR is merged

Clean up and get ready for the next ticket:

```bash
git checkout develop
git pull origin develop
git branch -d AUTH-247     # delete your local branch
```

---

## Common Problems and Fixes

### "My commit was rejected because of my message"

Just run the commit again with a corrected message. Nothing was lost — your changes are still staged.

```bash
git commit -m "feat(auth): add login form"
```

### "I committed with a bad message and want to change it"

If you **haven't pushed yet**, you can fix the most recent commit's message:

```bash
git commit --amend -m "feat(auth): add login form"
```

> ⚠️ Avoid amending commits you've already pushed — it rewrites history and can cause problems for others. Ask a teammate if you're unsure.

### "My push was rejected because of my branch name"

Rename your branch, then push again:

```bash
git branch -m feature-login AUTH-247
git push -u origin AUTH-247
```

### "I made changes on the wrong branch"

If you **haven't committed** yet, you can carry your changes over to a new branch:

```bash
git checkout -b AUTH-247
```

Your uncommitted changes come with you.

### "The hooks aren't running"

```bash
# Check lefthook is installed
npx lefthook version

# Reinstall the hooks
npx lefthook install
```

### "`npm install` fails with an engine error"

You're on the wrong Node.js version. Check with `node --version` and switch to the version in [`.nvmrc`](../../.nvmrc) (Node.js 24).

### "`node` is not recognized / command not found"

Node.js isn't installed or isn't on your `PATH`. Reinstall Node.js 24 and restart your terminal.

### "I'm in 'detached HEAD' state"

This means you checked out a specific commit rather than a branch. Get back to your branch with:

```bash
git checkout AUTH-247
```

### Still stuck?

Ask in the team channel or reach out to a maintainer listed in [`.github/CODEOWNERS`](../../.github/CODEOWNERS). Everyone was a beginner once. 🙂

---

## Quick Reference

```bash
# Start new work
git checkout develop
git pull origin develop
git checkout -b <PREFIX>-<ID>                # e.g. AUTH-247

# Save your work
git status
git add .
git commit -m "<type>(<scope>): <subject>"    # e.g. feat(auth): add login form

# Share your work
git push -u origin <PREFIX>-<ID>              # first push
git push                                      # later pushes

# Stay up to date
git fetch origin
git merge origin/develop

# Clean up after merge
git checkout develop
git pull origin develop
git branch -d <PREFIX>-<ID>
```

| Rule           | Format                       | Example                                |
| -------------- | ---------------------------- | -------------------------------------- |
| Branch name    | `<PREFIX>-<ID>`              | `AUTH-247`                             |
| Commit message | `<type>(<scope>): <subject>` | `feat(auth): add JWT token validation` |
| PR target      | `develop`                    | —                                      |
