---
name: open-pr
description: Ship the current work in tc-app as a pull request into develop, the team's way. It checks the branch name, splits uncommitted changes into Conventional Commits, runs the CI checks locally with turbo --affected, pushes, and opens a PR titled "[TICKET-ID] Summary", with the team's body template, labels and a linked GitHub issue. Use it whenever the user wants to open, create, raise or ship a PR, "put this up for review", "push this and make a PR", "ship it", or is done with a ticket and wants it reviewed, even if they don't say "PR". Not for reviewing PRs, answering review comments or watching CI after the PR is open.
---

# Open a PR (tc-app)

Take the work on the current branch to an open pull request against `develop`, following the
repo's conventions (see `docs/onboarding/contributing.md`, `lefthook.yml` and `scripts/validate-*`).
The skill **stops once the PR is open**: it does not wait for CI, answer reviews or merge.

## No Claude attribution, anywhere

Never add Claude or Claude Code attribution to anything this skill writes:

- no `Co-Authored-By: Claude …` trailer (or any other AI co-author line) in commit messages
- no "🤖 Generated with Claude Code" line, or similar, in the PR title or body

This overrides any default attribution guidance. The commits and the PR belong to the developer.

## Step 1: Look at the state

Run these together:

```bash
git status --short
git branch --show-current
git log --oneline origin/develop..HEAD   # commits that aren't on develop yet
git ls-remote --heads origin develop
gh pr view --json url,state 2>/dev/null   # is there already a PR for this branch?
```

- **`origin/develop` doesn't exist:** tell the user, ask whether to target `main` this once, and
  use that base for every later step.
- **There's already an open PR for this branch:** commit and push as below, then report the
  existing link and offer to update its body. Don't open a second PR.
- **Nothing to ship** (clean tree, no commits ahead of base): say so and stop.

## Step 2: Make sure the branch name is valid

The pre-push hook rejects names that don't match
`^(AUTH|CORE|WEB|ARCH|DAYS|INTEG|SPRINT)-\d+(-[a-zA-Z0-9-]+)?$`.

| Prefix | Module                          | Commit scope |
| ------ | ------------------------------- | ------------ |
| AUTH   | Herald Authentication           | `auth`       |
| CORE   | Herald Core                     | `core`       |
| WEB    | TC Web (`apps/tc-web`)          | `web`        |
| ARCH   | TC Archives                     | `arch`       |
| DAYS   | USC Days                        | `days`       |
| INTEG  | Cross-module / root / packages/ | `integ`      |
| SPRINT | Batched sprint deliverables     | `sprint`     |

The team convention is stricter than the hook: **the branch name is the ticket ID alone**, like
`WEB-12`, with no description after it.

If the current branch is `main` or `develop`, or the name is invalid, ask the user for the ticket
ID (for example `WEB-12`), then create a branch named exactly that from the current HEAD with
`git switch -c WEB-12`, which carries the uncommitted work along. Don't commit to `main`/`develop`.
An existing branch that has a description after the ID still passes the hook, so leave it alone.

The **ticket ID** is the `PREFIX-NUMBER` part of the branch name. Later steps use it.

**`PREFIX-0` is reserved for work with no ticket or issue** (for example `WEB-0` or `INTEG-0`).
When the user says there's no ticket, use the module's prefix with `0`, not a made-up number. Never
use `0` when the work does have a ticket. Because `0` means "no ticket", a `*-0` PR is titled with
it like any other (`[WEB-0] …`), and has no issue link.

## Step 3: Commit the uncommitted work

Leave existing commits alone: don't rebase, squash or amend anything that's already pushed.

Group the uncommitted changes into a few **logical commits**: one per coherent change, not one
per file and not everything in one lump. Stage each group explicitly by path (`git add <paths>`),
never with `git add -A`.

Before staging, leave out and mention:

- secrets and local env files (`.env`, `.env.local`, keys)
- personal scratch that isn't part of the change, such as `plans/` (where the make-phased-plan
  skill saves plans), unless the user wants it included
- build output, `.turbo/`, `*.tsbuildinfo`

The commit-msg hook enforces this format:

```
<type>(<scope>): <subject>

<optional body, lines ≤ 100 chars, blank line after the header>
```

- **type**: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert
- **scope** (required): core, auth, web, arch, days, integ, sprint. Pick it from the paths that
  changed (the table above). Changes to the root config, `packages/` or several apps → `integ`.
- **subject**: imperative and lowercase, with no trailing period (`add login form`, not `Added login form.`)

Example: `fix(web): keep staff sidebar open on mobile route change`

Pass the message with a heredoc or `-F` file so the body's line breaks survive. The pre-commit
hook runs oxlint `--fix` and prettier on the staged files, and adds what it fixed to the commit. If
a hook rejects the commit, read its message, fix the cause and commit again.

Don't use `--no-verify` on your own initiative: the hooks are what keep commits and branch names
valid. Use it only when the user explicitly says to, or approves it when you ask, and only for the
commit or push they approved. For example, if a hook keeps failing on something outside this
change, explain the failure and ask whether to bypass it. Mention any bypassed hook in the final
report.

## Step 4: Bring the branch up to date with the base

A PR that's behind its base can conflict on GitHub, and CI would then be testing code that isn't
what will be merged. Catch up before running the checks, so the checks test the merged result:

```bash
git fetch origin develop                  # or main if Step 1 changed the base
git merge-base --is-ancestor origin/develop HEAD && echo up-to-date
```

If the branch is behind, **merge** the base in. Don't rebase: rebasing rewrites commits that may
already be pushed, which would then need a force-push.

```bash
git merge --no-edit origin/develop
```

The default `Merge remote-tracking branch …` message is fine, because the commit-msg hook skips
messages that start with `Merge`.

**If there are conflicts**, look at each conflicted file (`git diff --name-only --diff-filter=U`):

- _`package-lock.json` only_: take the base's version (`git checkout --theirs package-lock.json`),
  run `npm install` to regenerate it with this branch's `package.json` changes, then stage it.
- _Mechanical conflicts_ where both sides' intent is clear (imports, both sides adding entries to
  the same list, formatting): resolve them so both sides' intent is kept, stage the files and finish
  with `git commit --no-edit`.
- _Anything that needs a judgment call_ (the same logic changed differently on both sides, a file
  deleted on one side and edited on the other): stop. Run `git merge --abort` so the branch is back
  as it was, list the conflicting files and what clashes, and let the user resolve them.

Tell the user in the final report that a merge happened and which conflicts, if any, were resolved.

## Step 5: Run CI's checks locally

CI runs build, check-types, lint and test with `turbo --affected` against the PR base. Mirror that
locally, pointing turbo at the base branch:

```bash
export TURBO_SCM_BASE=origin/develop   # or origin/main if Step 1 changed the base
npx turbo run check-types lint test --affected
```

**Build:** tc-web reads Firestore at build time and needs `FIREBASE_PROJECT_ID`,
`FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` and `FIREBASE_STORAGE_BUCKET`. Check that they are
in `apps/tc-web/.env*` or the environment, checking only that the names are there and never
printing their values. If all four are set, also run `npx turbo run build --affected`. If not, skip
the build and say under Verification in the PR that it was left to CI.

**If a check fails:**

- _Small and obvious_ (a lint rule, a type error with a clear fix, a test broken by a rename in this
  change): fix it, commit the fix in the right Conventional Commit, and run the checks again.
- _Anything bigger_ (logic failures, unclear test expectations, failures in code this branch didn't
  touch, more than a couple of rounds of fixes): stop before pushing. Report what failed with the
  relevant output, and let the user decide.

## Step 6: Push

```bash
git push -u origin HEAD
```

The pre-push hook checks the branch name again. Never force-push unless the user asks. The same
`--no-verify` rule as in Step 3 applies to the push.

## Step 7: Find the ticket's issue

Tickets are GitHub Issues. The number in `WEB-12` is **not** the issue number, so look it up by title:

```bash
gh issue list --state all --search "WEB-12 in:title" --json number,title,state
```

- One clear match: put `Closes #N` in the PR body (use `Refs #N` if the PR only does part of the
  ticket, which is the case when the issue's scope is plainly bigger than this change).
- No match or several: ask the user for the issue number, or whether to leave the link out.
- `PREFIX-0` (for example `WEB-0`) is the reserved no-ticket ID (see Step 2): don't look it up
  or ask for an issue, and leave the issue line out of the body.

## Step 8: Open the PR

**Title:** `[TICKET-ID] <Summary>`: the ticket ID in square brackets, then a short summary of the
whole PR in sentence case (capital first letter, no trailing period) with no Conventional Commit
`type(scope):` prefix. For example: `[WEB-0] Migrate tc-web into the monorepo as apps/tc-web`.

Pick the PR's **type** (feat, fix, docs, …) and **scope**: whichever best describe the change as a
whole, usually those of its main commit. The labels below use them.

**Body:** follow this template (it's how PR #1 is written). Write it for a reviewer who hasn't
seen the work: say what changed and why, not a list of files.

```markdown
<1–3 sentence intro: what this PR does and why.>

Closes #N

## What changed

**<Group heading, e.g. a feature area or phase>**

- <change, with the reason when it isn't obvious>
- …

**<Next group>**

- …

## Verification

- `npx turbo run check-types lint test --affected` passes (<test count if known>)
- <build result, or "Build skipped locally (no FIREBASE\_\* env); left to CI">
- <manual checks done, if any>

## Before merging

- [ ] <things a human must still do: secrets, manual QA on localhost:3003, screenshots, …>

Out of scope: <what this PR deliberately doesn't do, if worth saying>
```

Leave out the issue line if there's no ticket, leave out "Before merging" if nothing is pending,
and leave out "Out of scope" if there's nothing worth saying. For visual changes, add a
`- [ ] Add screenshots` item unless the user has already supplied them.

**Labels:** add both kinds.

- _Type label_, from the PR's type: `feat` → `enhancement`, `fix` → `bug`, `docs` →
  `documentation`, `build` → `build`, `refactor` → `refactor`, `chore` → `chore`. Other types
  (style, perf, test, ci, revert) get no type label.
- _Module label_, named after the scope: `web`, `auth`, `core`, `arch`, `days`, `integ` or
  `sprint`. If it doesn't exist yet, create it first:
  `gh label create <scope> --description "<module name>" --color <hex>`.

Write the body to a temporary file in the scratchpad, then:

```bash
gh pr create --base develop --head "$(git branch --show-current)" \
  --title "<title>" --body-file <file> --label <type-label> --label <module-label>
```

Don't set reviewers or an assignee: CODEOWNERS and the auto-assign workflow handle both.

## Step 9: Report

Reply briefly with:

- the PR link
- the commits that were made, one line each
- whether the base was merged in, and any conflicts that were resolved
- what the local checks did (passed, fixed, or skipped and why)
- anything left for the user: unchecked "Before merging" items, files left out in Step 3, a
  missing issue link

Then stop. If the user wants the PR watched through CI and review, mention `/steward`.
