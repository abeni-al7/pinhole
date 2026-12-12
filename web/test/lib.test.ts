import { describe, expect, it } from 'vitest'
import { EXAMPLES, analyze } from '@pinhole/core'
import { changedLines } from '../src/lib/diff.ts'
import { buildPrompt, citations } from '../src/lib/explain.ts'
import { routes } from '../src/lib/view.ts'

describe('changed lines', () => {
  it('marks only inserted and edited lines', () => {
    expect(changedLines('a\nb\nc\n', 'a\nx\nb\nc2\n')).toEqual([false, true, false, true])
  })

  it('marks the triage rewrite’s env lines as changed and its untouched lines as not', () => {
    const r = analyze(EXAMPLES[0]!.text)
    const lines = r.fix.text.split('\n')
    const changed = changedLines(EXAMPLES[0]!.text, r.fix.text)
    expect(changed[lines.findIndex((l) => l.includes('ISSUE_TITLE: '))]).toBe(true)
    expect(changed[lines.findIndex((l) => l.startsWith('name: Triage'))]).toBe(false)
  })
})

describe('explain', () => {
  it('sends findings and job names but never the scripts', () => {
    const p = buildPrompt(analyze(EXAMPLES[0]!.text))
    expect(p).toContain('F1 (critical')
    expect(p).not.toContain('grep -qi crash')
    expect(p).not.toContain('Could you add steps')
  })

  it('separates real citations from made-up ones', () => {
    expect(citations('See [F1] and F9.', 6)).toEqual({ known: [1], unknown: [9] })
  })
})

describe('routes', () => {
  it('rates each route by its finding', () => {
    const r = routes(analyze(EXAMPLES[0]!.text))
    expect(r.map((x) => x.finding?.severity)).toEqual(['critical', 'critical'])
  })
})
