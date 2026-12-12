// Example workflows with made-up names. Each is a real failure shape.

export interface Example {
  id: string
  title: string
  story: string
  text: string
}

export const EXAMPLES: Example[] = [
  {
    id: 'triage',
    title: 'An issue triage bot',
    story: 'Labels new issues by their title, with the title written straight into a shell script and a github-script body.',
    text: `name: Triage
on:
  issues:
    types: [opened, edited]

jobs:
  label:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Pick a label
        run: |
          title="\${{ github.event.issue.title }}"
          if echo "$title" | grep -qi crash; then
            gh issue edit \${{ github.event.issue.number }} --add-label bug
          fi
        env:
          GH_TOKEN: \${{ github.token }}
      - name: Thank the reporter
        uses: actions/github-script@v7
        with:
          script: |
            const body = \`\${{ github.event.issue.body }}\`
            if (body.length < 40) {
              await github.rest.issues.createComment({ ...context.repo, issue_number: context.issue.number, body: 'Could you add steps to reproduce?' })
            }
      - uses: kentaro-m/auto-assign-action@v2.0.0
`,
  },
  {
    id: 'preview',
    title: 'A preview build for fork PRs',
    story: 'Uses pull_request_target so forks can comment a preview link, then checks out and builds the fork’s code with the deploy token.',
    text: `name: Preview
on: pull_request_target

jobs:
  preview:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: \${{ github.event.pull_request.head.sha }}
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci && npm run build
      - name: Deploy preview
        run: npx netlify-cli deploy --dir dist --alias pr-\${{ github.event.number }}
        env:
          NETLIFY_AUTH_TOKEN: \${{ secrets.NETLIFY_AUTH_TOKEN }}
      - name: Comment
        run: gh pr comment \${{ github.event.number }} --body "Preview for \${{ github.head_ref }} is up"
        env:
          GH_TOKEN: \${{ github.token }}
`,
  },
  {
    id: 'bench',
    title: 'Benchmarks on a self-hosted box',
    story: 'Runs PR benchmarks on a self-hosted runner, then a workflow_run job downloads the results and posts them.',
    text: `name: Bench
on: pull_request

jobs:
  bench:
    runs-on: [self-hosted, linux, perf]
    steps:
      - uses: actions/checkout@v4
      - run: make bench > results.txt
      - uses: actions/upload-artifact@v4
        with:
          name: results
          path: results.txt
---
name: Post benchmark
on:
  workflow_run:
    workflows: [Bench]
    types: [completed]

permissions: write-all

jobs:
  post:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dawidd6/action-download-artifact@v6
        with:
          run_id: \${{ github.event.workflow_run.id }}
          name: results
      - run: ./scripts/post-comment.sh "\${{ github.event.workflow_run.head_branch }}"
        env:
          GH_TOKEN: \${{ secrets.BOT_TOKEN }}
`,
  },
  {
    id: 'release',
    title: 'A hardened release',
    story: 'Tag pushes only, a read-only default with one job allowed to write, and every action pinned to a commit.',
    text: `name: Release
on:
  push:
    tags: ['v*']

permissions:
  contents: read

jobs:
  publish:
    runs-on: ubuntu-latest
    permissions:
      contents: write
      id-token: write
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
        with:
          persist-credentials: false
      - uses: actions/setup-node@39370e3970a6d050c480ffad4ff0ed4d3fdee5af # v4.1.0
        with:
          node-version: 22
          registry-url: https://registry.npmjs.org
      - run: npm ci && npm publish --provenance
        env:
          NODE_AUTH_TOKEN: \${{ secrets.NPM_TOKEN }}
      - run: gh release create "$TAG" --generate-notes
        env:
          TAG: \${{ github.ref_name }}
          GH_TOKEN: \${{ github.token }}
`,
  },
]
