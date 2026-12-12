# 2. Grade by who can trigger the job, then what it holds

A shell script that pastes `${{ github.event.issue.title }}` is harmless if only maintainers can open issues, and a full takeover if anyone can. Linters that flag every expression the same way train people to ignore them.

Each job gets an exposure from its triggers (anyone, fork pull requests, or maintainers) and a token and secret list. Severity is decided from both: outsider text into a script under a trigger that carries the base token is critical; the same under `pull_request` from a fork is high, because the token is read-only and secrets are withheld; under maintainer-only triggers it is medium, since a maintainer's own branch name can still break the script. Text into an action input (`with:`) is rated a step lower, because the action decides what to do with it.

The trigger table is short and written by hand from GitHub's documentation, so it can be wrong for a new event. Events missing from the table are treated as maintainer-only.
