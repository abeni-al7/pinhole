# 5. Work out each job's token from its steps

Telling people to set `permissions:` without saying to what leads to `write-all` again the first time something fails.

`permissions.ts` has a table of what common actions need (`actions/checkout` reads contents, `softprops/action-gh-release` writes contents, `peter-evans/create-pull-request` writes contents and pull requests, `actions/deploy-pages` needs `pages` and `id-token`, cloud login actions need `id-token`) and a set of patterns for `gh` commands in scripts (`gh issue edit` writes issues, `gh pr comment` writes pull requests, `gh release create` writes contents). The rewrite sets a read-only default and gives each job only what its steps need.

The table cannot know what `actions/github-script` or a third-party action given a token will call. Those steps are listed under the fixed workflow, with a note to check the action's README and add scopes if the run fails.
