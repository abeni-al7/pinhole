# Pinhole

See who can run code in your GitHub Actions.

Paste the workflow files from `.github/workflows`. For every job, Pinhole shows who can start it (anyone who can open an issue, a fork's pull request, or only people with write access), what its token can write, and which secrets it reads. It follows text a stranger chose (an issue title, a branch name, a commit message) from the event to the script line where GitHub pastes it in, and flags the known ways in: script injection, `pull_request_target` running a fork's code, artifacts from a fork's run, self-hosted runners on public triggers, default and write-all tokens, and actions not pinned to a commit.

Then it gives the workflow back fixed. Outsider text goes through `env:` and is quoted, every file gets a read-only default token, jobs that need more get exactly what their steps use, and unpinned actions are marked where the commit SHA goes.

The page is drawn as a hospital ward plan. Every job is a room with a sign on the door saying who may walk in, and outsider text is contamination traced along its route to where it touches a script.

**Live:** https://pinhole-actions.vercel.app (open an example, or paste your own; nothing leaves the tab)

![Pinhole on an issue triage bot](docs/media/pinhole-demo.gif)

## Examples

| Workflow | What Pinhole finds |
| --- | --- |
| An issue triage bot | The issue title is pasted into a shell script and the body into a `github-script` body, both under `issues`, so anyone who can open an issue runs code with the default token. The fix moves both into `env:` and gives the job `issues: write` and nothing else. |
| A preview build for fork PRs | `pull_request_target` checks out the fork's head commit and runs `npm ci && npm run build` with the deploy token in the job. A branch name is pasted into a script too. |
| Benchmarks on a self-hosted box | Fork pull requests run on a self-hosted runner; a `workflow_run` job with `write-all` downloads the fork's artifact and runs scripts, and pastes the head branch name into a script. |
| A hardened release | Nothing to fix: tag pushes only, read-only default, one job with `contents` and `id-token`, actions pinned to commits, no stored credentials. |

## Use it

In the browser: paste one file or several separated by `---`, or drop the files. Click a room to jump to its findings. The fixed workflow shows only the changed lines with a little context by default; copy it whole. Share makes a link with the workflows compressed into the part after `#`, which browsers never send to a server. Explain asks Gemini with your own key and sends job names, triggers, token scopes and the findings, never the scripts.

In CI:

```sh
npx tsx core/src/cli.ts check .github/workflows/*.yml --fail-on high
npx tsx core/src/cli.ts check .github/workflows/triage.yml --format fixed > triage.yml
```

`--format` is `text`, `markdown` (for a pull request comment), `json` or `fixed`. The exit code is 1 when a finding at or above `--fail-on` exists, 2 for bad input.

## How it works

`core/` is a TypeScript package that runs the same in the browser, the CLI and the tests.

- `workflow.ts` reads YAML with line numbers and keeps the documents for the rewrite.
- `triggers.ts` says, for each event, who can start it and whether the run gets the base repository's token and secrets.
- `taint.ts` knows which event fields an outsider writes, and `findings.ts` traces them through `env:` into `run`, `github-script`, `with` and `if`.
- `permissions.ts` works out each job's effective token and what its steps need.
- `fix.ts` edits the parsed YAML, so comments and layout survive.

The web app in `web/` is React and has no backend. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and the decision records in [docs/adr](docs/adr).

## Develop

```sh
npm install
npm test --workspaces           # core and web tests
npm run dev -w web              # http://localhost:5220
```

## Limits

Pinhole works offline. It does not resolve tags to SHAs, read reusable workflows from other repositories, or know your organisation's default token setting (it assumes the default can write, which is true for repositories created before February 2023 and for many organisations). It reads what a composite action is given, not what it does inside.
