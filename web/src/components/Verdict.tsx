import { VERDICT_TEXT, type Report } from '@pinhole/core'
import { routes, SEVERITY_WORD, tokenWrites } from '../lib/view.ts'
import { Coded } from './Coded.tsx'

export function VerdictBand({ report }: { report: Report }) {
  const v = VERDICT_TEXT[report.verdict]
  const open = report.jobs.filter((j) => j.reach !== 'maintainers').length
  const into = routes(report).filter((r) => r.flow.sink !== 'with').length
  const writing = report.jobs.filter((j) => tokenWrites(j.writes)).length
  const unpinned = report.findings.filter((f) => f.kind === 'unpinned').length
  const facts: [string, number, boolean][] = [
    ['Rooms outsiders may enter', open, open > 0],
    ['Routes into scripts', into, into > 0],
    ['Tokens that can write', writing, false],
    ['Unpinned actions', unpinned, false],
  ]
  return (
    <section className={`panel verdict is-${report.verdict}`} aria-labelledby="verdict-h">
      <div className="verdict-text">
        <h2 id="verdict-h">{v.title}</h2>
        <p>{v.line}</p>
      </div>
      <dl className="verdict-facts">
        {facts.map(([k, n, warn]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd className={`mono${warn ? ' is-warn' : ''}`}>{n}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function Findings({ report, lit }: { report: Report; lit: number | null }) {
  const findings = report.findings
  return (
    <section className="panel" id="findings" aria-labelledby="findings-h">
      <h2 id="findings-h" className="panel-title">
        Findings <span className="count">{findings.length}</span>
      </h2>
      {findings.length === 0 ? (
        <p className="panel-intro">Nothing to fix: no outsider text reaches a script, every action is pinned and every token is scoped.</p>
      ) : (
        <ol className="findings">
          {findings.map((f, i) => (
            <li key={f.id} id={`finding-${i + 1}`} className={lit === i + 1 ? 'is-lit' : ''}>
              <p className="finding-head">
                <span className="finding-n mono">F{i + 1}</span>
                <span className={`sev sev-${f.severity}`}>{SEVERITY_WORD[f.severity]}</span>
                <strong>
                  <Coded text={f.title} />
                </strong>
              </p>
              <p className="finding-where">
                {report.parsed.workflows[f.workflow]!.name}
                {f.job ? `, job ${f.job}` : ''}, <span className="mono">line {f.line}</span>
              </p>
              <p>
                <Coded text={f.detail} />
              </p>
              <p className="fix">
                <strong>Fix</strong> <Coded text={f.fix} />
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
