import { describe, expect, it } from 'vitest'
import { EXAMPLES, analyze, fromFragment, isUntrusted, moveExpressions, parseWorkflows, references, toFragment } from '../src/index.ts'

const report = (id: string) => analyze(EXAMPLES.find((x) => x.id === id)!.text)

describe('taint', () => {
  it('knows which event fields an outsider writes', () => {
    expect(isUntrusted('github.event.issue.title')).toBe(true)
    expect(isUntrusted('github.head_ref')).toBe(true)
    expect(isUntrusted('github.event.issue.number')).toBe(false)
    expect(isUntrusted('github.event.pull_request.head.sha')).toBe(false)
    expect(references('github.event.commits[0].message')).toEqual(['github.event.commits.*.message'])
  })

  it('follows an env: variable set from outsider text', () => {
    const r = analyze(`on: issue_comment
env:
  BODY: \${{ github.event.comment.body }}
jobs:
  a:
    runs-on: ubuntu-latest
    steps:
      - run: echo "\${{ env.BODY }}"
`)
    expect(r.findings.some((f) => f.kind === 'injection' && f.severity === 'critical')).toBe(true)
  })

  it('does not flag outsider text already passed through env', () => {
    const r = analyze(`on: issues
permissions: {}
jobs:
  a:
    runs-on: ubuntu-latest
    steps:
      - run: echo "$TITLE"
        env:
          TITLE: \${{ github.event.issue.title }}
`)
    expect(r.findings.filter((f) => f.kind === 'injection')).toEqual([])
  })
})

describe('findings', () => {
  it('rates the triage bot as a takeover with the title line pointed at', () => {
    const r = report('triage')
    expect(r.verdict).toBe('takeover')
    const title = r.findings.find((f) => f.title.includes('issue.title'))!
    expect(title.severity).toBe('critical')
    expect(title.line).toBe(13)
  })

  it('finds the pwn request in the preview build', () => {
    expect(report('preview').findings[0]!.kind).toBe('pwn-request')
  })

  it('finds the self-hosted runner and the poisoned artifact', () => {
    const kinds = report('bench').findings.map((f) => f.kind)
    expect(kinds).toContain('self-hosted')
    expect(kinds).toContain('artifact')
  })

  it('passes the hardened release', () => {
    const r = report('release')
    expect(r.findings).toEqual([])
    expect(r.verdict).toBe('fine')
  })
})

describe('the rewrite', () => {
  it('moves outsider text into env and quotes it', () => {
    const { text, env } = moveExpressions('echo ${{ github.event.issue.title }} and "${{ github.head_ref }}"', false, new Set())
    expect(text).toBe('echo "${ISSUE_TITLE}" and "${HEAD_REF}"')
    expect(env).toEqual([
      ['ISSUE_TITLE', '${{ github.event.issue.title }}'],
      ['HEAD_REF', '${{ github.head_ref }}'],
    ])
  })

  it('leaves no injection behind on any example, and keeps the files readable', () => {
    for (const e of EXAMPLES) {
      const r = analyze(e.text)
      const again = analyze(r.fix.text)
      expect(again.parsed.problems).toEqual([])
      expect(again.findings.filter((f) => f.kind === 'injection' && f.severity !== 'low')).toEqual([])
      expect(again.parsed.workflows.length).toBe(r.parsed.workflows.length)
    }
  })

  it('gives every workflow a read-only default', () => {
    const r = analyze(report('triage').fix.text)
    expect(parseWorkflows(r.fix.text).workflows[0]!.permissions).toEqual({ contents: 'read' })
    expect(r.findings.filter((f) => f.kind === 'permissions')).toEqual([])
  })
})

describe('share', () => {
  it('round-trips through the URL fragment', async () => {
    const text = EXAMPLES[1]!.text
    expect(await fromFragment('#' + (await toFragment(text)))).toBe(text)
    expect(await fromFragment('#w=notbase64!')).toBeNull()
  })
})

describe('broken input', () => {
  it('reports YAML errors and passes the broken file through the rewrite unchanged', () => {
    const text = 'on: push\njobs:\n  a:\n    runs-on: [ubuntu\n    steps: -'
    const r = analyze(text)
    expect(r.parsed.problems.length).toBeGreaterThan(0)
    expect(r.fix.text.trim()).toBe(text.trim())
  })

  it('still rewrites the good file when another one is broken', () => {
    const good = EXAMPLES[0]!.text
    const r = analyze(`${good}---\non: [push\n`)
    expect(r.fix.moved).toBe(2)
    expect(r.fix.text.endsWith('on: [push\n')).toBe(true)
  })
})
