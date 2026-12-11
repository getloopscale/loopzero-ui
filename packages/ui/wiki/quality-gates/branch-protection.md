---
type: Runbook
title: Branch protection — making the gate non-bypassable
description: The GitHub-side settings required so the quality:gates CI check cannot be skipped, and the honest limit of local enforcement.
tags: [quality-gates, ci, github, governance, runbook]
sources:
  - id: bp-doc
    resource: "archive:94d9b11:docs/branch-protection.md"
generated:
  by: "claude-code/opus-5"
  at: "2026-08-11"
status: stable
---

# Why this exists

The repository ships a required `quality:gates` CI workflow. A workflow that exists is not
the same as a workflow that **cannot be skipped**. Two layers guarantee different things,
and they are not interchangeable:

- The local hook guarantees the **origin** of the work — that it was authored on the
  working branch.
- **Branch protection on the remote** is what makes the PR and the passing check
  mandatory.

A repository without branch protection has the first guarantee and not the second.
**Local scripts cannot prevent an administrator from bypassing GitHub protections.** This
concept is the repository-side contract for what must be configured on GitHub.

# Required settings on the default branch

- [ ] Require a pull request before merging.
- [ ] Require approvals from Code Owners.
- [ ] Require status checks to pass before merging.
- [ ] Mark `quality:gates` as a **required** status check.
- [ ] Require branches to be up to date before merging.
- [ ] Do **not** allow bypassing the above settings.
- [ ] Restrict who can push directly to the protected branch.

# Branch flow

Work flows `workspace → develop → main`.

```mermaid
flowchart LR
  W["workspace<br/>(single permanent branch<br/>where all work originates)"]
  D["develop<br/>(integration only)"]
  M["main<br/>(protected — release merges only)"]

  W -->|PR| D
  D -->|PR| M
  M -->|"release.yml stages<br/>on npm"| R["npm stage approve"]
```

`develop` **integrates** work, it never originates it: it advances only through the
promotion PR from `workspace`. `main` receives only release merges from `develop`.

Reaching `main` does not publish. `release.yml` checks that the gate passed on the same
commit on `develop`, builds, and stages every package version that is not on npm yet. A
staged version becomes installable only when the owner approves it with `npm stage approve`
and a security key. Versions are cut on `workspace` before promotion, so no pull request or
tag is involved.
