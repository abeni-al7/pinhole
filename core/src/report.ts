// One analysis of the pasted workflows.

import { findings, flows, SEVERITY_ORDER, type Finding, type Flow } from './findings.ts'
import { fixWorkflows, type FixSummary } from './fix.ts'
import { effectivePermissions, neededPermissions, writes } from './permissions.ts'
import { exposure, type Reach } from './triggers.ts'
import { parseWorkflows, type Parsed } from './workflow.ts'

export type Verdict = 'empty' | 'takeover' | 'exposed' | 'loose' | 'fine'

export interface JobView {
  workflow: number
  id: string
  line: number
  reach: Reach
  /** Triggers through which an outsider starts it with the repository's token and secrets. */
  outsiders: string[]
  writes: string[] | 'all' | 'default'
  needs: string
  secrets: string[]
  findings: number
  worst?: Finding['severity']
}

export interface Report {
  parsed: Parsed
  flows: Flow[]
  findings: Finding[]
  jobs: JobView[]
  fix: FixSummary
  verdict: Verdict
}

export function analyze(text: string): Report {
  const parsed = parseWorkflows(text)
  const found = findings(parsed.workflows)
  const allFlows = parsed.workflows.flatMap(flows)
  const jobs: JobView[] = parsed.workflows.flatMap((wf) => {
    const ex = exposure(wf.triggers)
    return wf.jobs.map((j) => {
      const mine = found.filter((f) => f.workflow === wf.index && f.job === j.id)
      const text = JSON.stringify([j.env, j.steps, wf.env])
      const secrets = [...new Set([...text.matchAll(/secrets\.([A-Za-z_][A-Za-z0-9_]*)/g)].map((m) => m[1]!))]
      const n = neededPermissions(j).needs
      return {
        workflow: wf.index,
        id: j.id,
        line: j.line,
        reach: ex.reach,
        outsiders: ex.by,
        writes: writes(effectivePermissions(wf, j)),
        needs: Object.entries(n).map(([k, v]) => `${k}: ${v}`).join(', ') || 'none',
        secrets: j.secretsInherit ? ['all, inherited', ...secrets] : secrets,
        findings: mine.length,
        worst: mine[0]?.severity,
      }
    })
  })
  const fix = fixWorkflows(parseWorkflows(text))
  const worst = found.map((f) => f.severity).sort((a, b) => SEVERITY_ORDER.indexOf(a) - SEVERITY_ORDER.indexOf(b))[0]
  const verdict: Verdict = !parsed.workflows.length ? 'empty' : worst === 'critical' ? 'takeover' : worst === 'high' ? 'exposed' : worst === 'medium' ? 'loose' : 'fine'
  return { parsed, flows: allFlows, findings: found, jobs, fix, verdict }
}

export const VERDICT_TEXT: Record<Verdict, { title: string; line: string }> = {
  empty: { title: 'No workflow to check', line: 'Paste a file from .github/workflows, or several separated by ---.' },
  takeover: { title: 'An outsider can run code with your token', line: 'Someone without write access can trigger a job and make it run commands they wrote, with this repository’s token and secrets.' },
  exposed: { title: 'Outsiders reach privileged jobs', line: 'No direct way in was found, but an outsider’s input or code gets close to a token that can write or to secrets.' },
  loose: { title: 'Tighten before it matters', line: 'Only people with write access start these jobs, but tokens, pins or inputs are looser than they need to be.' },
  fine: { title: 'Nothing an outsider can use', line: 'No outsider text reaches a script, every action is pinned and every token is scoped.' },
}
