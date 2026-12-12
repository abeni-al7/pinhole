# Pinhole: spec

## Problem

GitHub Actions workflows are code that runs with a token and secrets, triggered by strangers. The attacks are well documented and keep working: an issue title or branch name interpolated into a `run:` script (`${{ github.event.issue.title }}`) becomes shell; a `pull_request_target` job that checks out the pull request's code runs a fork's code with write access and secrets; a third-party action pinned to a tag can be moved under you; a workflow with no `permissions:` block gets a token that can write to the repository. Reviewers read YAML line by line and miss the flow from event to shell.

## Users

Maintainers of public repositories, platform engineers who own CI, and security reviewers of pull requests that touch `.github/workflows`.

## What it does

1. Reads one or more workflow files (pasted, dropped, or several separated by `---`).
2. For each job, works out who can trigger it (anyone with a fork, anyone who can open an issue or comment, only maintainers), what its token can do (from `permissions:` at workflow and job level, or the default), and which secrets it can read.
3. Traces untrusted values: every `${{ … }}` expression that reads attacker-controlled event fields, whether it lands in a `run:` script (injection), in `env:` (safe if the script quotes the variable), in an action input, or in `github-script`'s script.
4. Flags dangerous combinations: `pull_request_target` or `workflow_run` with a checkout of the head ref, artifacts from untrusted runs, self-hosted runners on public triggers, `secrets: inherit`.
5. Checks each `uses:` reference: first-party, pinned to a full commit SHA, pinned to a tag or branch.
6. Writes a fixed workflow: expressions moved into `env:` and quoted, a least-privilege `permissions:` block per job from what its steps need, and SHA pins shown as a checklist (Pinhole cannot look up SHAs offline, so it marks where a SHA goes).
7. Shares a link with the workflow in the URL fragment, which never reaches a server.

## Out of scope

Fetching workflows from GitHub, resolving tags to SHAs, reading the contents of third-party actions, reusable workflow resolution across repositories.
