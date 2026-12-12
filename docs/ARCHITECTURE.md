# Architecture

Pinhole is a static web page and a CLI around one TypeScript package. There is no server: the analysis runs where the YAML already is, and a shared link carries the YAML in its fragment.

## The pipeline

1. **Read.** `parseWorkflows` splits the paste into YAML documents (`yaml`'s `parseAllDocuments` with a line counter) and builds a small model: workflows with their triggers and top-level permissions, jobs with `runs-on`, permissions, env and `if`, steps with `uses`, `run`, `with`, `env` and the line of each. YAML errors become problems with lines; the documents themselves are kept for the rewrite.
2. **Exposure.** `triggers.ts` holds a table of events: whether someone without write access can cause it (`issues`, `issue_comment`, `pull_request_target`, `workflow_run`, …), and whether the run gets the base repository's token and secrets. `pull_request` from a fork is reachable but gets a read-only token and no secrets, which is why it is graded below `pull_request_target`.
3. **Flows.** `findings.ts` scans every `${{ }}` expression in `run`, `github-script`'s `script`, `with` and `if`. An expression is tainted when it names a field an outsider writes (`taint.ts` lists them: titles, bodies, branch names, commit messages, author names and emails, page names, …) or an `env.X` whose value was set from one, at workflow, job or step level.
4. **Findings.** Each flow into a script under an outsider-reachable trigger is critical. Other checks are structural: a checkout of the head ref under `pull_request_target` followed by any `run`, an artifact download under `workflow_run` followed by a `run`, a self-hosted `runs-on` under a fork-reachable trigger, `secrets: inherit`, default or `write-all` tokens, `persist-credentials` left on before `upload-artifact`, and `uses:` not pinned to a 40-character SHA (or a docker image without a digest).
5. **Rewrite.** `fix.ts` changes the parsed documents, not the text, so comments and the order of keys survive. It replaces each tainted expression in a script with a quoted shell variable (or `process.env.NAME` in `github-script`) and adds the variable to the step's `env:`. It adds `permissions: contents: read` at the top, and a job-level block with what the job's steps need, worked out from a table of common actions and `gh` commands. It adds a comment on unpinned `uses:` lines. A document with YAML errors is passed through unchanged.
6. **Report.** `analyze` returns the model, flows, findings ordered by severity, one row per job, the rewrite and a verdict: takeover (an outsider reaches a script or a fork's code runs with secrets), exposed, loose, fine, or empty.

## The web app

React with Vite. The input is re-read on every keystroke through `useDeferredValue`. The changed lines in the fixed view come from a line-level longest-common-subsequence diff, capped at 2,500 lines per side.

Share compresses the text with the browser's `CompressionStream('deflate-raw')` and puts it in the URL fragment as base64url. Links over 6,000 characters are refused with a message, because chat tools and issue trackers cut long URLs.

Explain calls Gemini from the browser with the user's key, kept in `sessionStorage` unless they ask to remember it. The prompt has job names, triggers, token scopes, secret counts and the findings, and no scripts.

## Security of the page itself

`vercel.json` sets a Content-Security-Policy that allows scripts, styles and fonts from the site only, and connections to the site and the Gemini API. It also sets `frame-ancestors 'none'`, `base-uri 'none'` and `object-src 'none'`. Text from the paste is rendered as React text, never as HTML.
