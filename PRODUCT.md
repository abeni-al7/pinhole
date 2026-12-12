# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the owner's brief ("use the default choices"; the owner is away and asked for the work to continue without them); no interview was run. Facts marked (inferred) are open to correction.

## Platform

web

## Stack

delegated: a TypeScript core package (GitHub Actions workflow reader with line numbers, untrusted-input tracing, trigger exposure, token permissions, pin checks, and a rewrite of the YAML) that runs in the browser, in a Node CLI and in tests. React + Vite frontend, static, with no backend: a shared link carries the workflows compressed in the URL fragment. Gemini is called from the browser with the user's own key.

## Users

Maintainers of public repositories, platform engineers who own CI, and security reviewers of pull requests that touch `.github/workflows`. Often arriving after a supply-chain incident in the news, an audit tool's warning, or a contributor's pull request that adds a workflow. They write YAML daily; few can say which of their jobs a stranger can start, or with what token. (inferred)

## Product Purpose

Pinhole reads GitHub Actions workflows and shows, job by job, who can start each one, what its token can write, which secrets it reads, and where text a stranger chose (issue titles, branch names, commit messages) flows into a script. It flags the known ways in (script injection, pull_request_target running a fork's code, poisoned artifacts, self-hosted runners on public triggers, unpinned actions, default tokens) with the line, and writes the fixed workflow: outsider text passed through env and quoted, a least-privilege token per job, every action marked for a SHA pin. Success: in two minutes the maintainer knows whether a stranger can run code with the repository's token and has the corrected YAML to commit.

## Positioning

Linters list rule violations per line. Pinhole follows the flow from the event a stranger controls to the shell that runs it and the token it holds, and gives back the workflow fixed.

## Operating Context

A browser tab beside the repository or a pull request that changes a workflow. Input is pasted or dropped, one file or several separated by `---`. A shared link goes into the pull request; the workflow travels in the link's fragment and never reaches a server. In CI the same check runs as `pinhole check .github/workflows/*.yml --fail-on high`.

## Capabilities and Constraints

- Several workflow files at once, up to 400 KB.
- Works offline: no GitHub API calls, so tags are not resolved to SHAs; the rewrite marks where a SHA goes.
- Workflows never leave the tab unless the user shares (in the URL fragment) or asks for an explanation (findings, job names, triggers and step names; not the scripts).
- Built-in examples are made-up repositories with real failure shapes.
- AI is optional and uses the user's own Gemini key.

## Evidence on Hand

No users or testimonials. Behaviour is fixed by tests: an issue title written into a run script under `issues` is critical and points at its line; text passed through `env:` is not flagged; a value set from outsider text in `env:` and read back with `${{ env.X }}` is; pull_request_target with a head checkout followed by a build is found; the rewrite of every example leaves no injection and still parses; the hardened example has no findings.

## Product Principles

1. Start from who can trigger the job, then what it can do.
2. Point at the line.
3. Give back the fixed workflow, not only the list.
4. Nothing leaves the tab unless the user asks.

## Accessibility & Inclusion

WCAG 2.2 AA. Severity is told by words, never colour alone. Reduced motion respected. Keyboard reachable throughout.
