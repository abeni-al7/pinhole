import { envNameFor, type Report } from '@pinhole/core'
import { routes, SEVERITY_WORD } from '../lib/view.ts'

const SINK: Record<string, string> = { run: 'run: script', script: 'github-script', with: 'action input' }

/** Each route of stranger-written text, from the field it entered by to the line it touches, and the airlock that stops it. */
export function Routes({ report }: { report: Report }) {
  const list = routes(report)
  return (
    <section className="panel" id="routes" aria-labelledby="routes-h">
      <h2 id="routes-h" className="panel-title">
        Contamination routes <span className="count">{list.length}</span>
      </h2>
      {list.length === 0 ? (
        <p className="panel-intro">No text a stranger wrote reaches a script or an action input.</p>
      ) : (
        <>
          <p className="panel-intro">Text a stranger chose, carried from the event into a step. In the fixed workflow each one stops at an airlock: an environment variable the script reads, quoted.</p>
          <ol className="routes">
            {list.map(({ flow, finding }, i) => {
              const wf = report.parsed.workflows[flow.workflow]!
              const job = wf.jobs.find((j) => j.id === flow.job)!
              const step = flow.step !== undefined ? job.steps[flow.step] : undefined
              const sev = finding?.severity ?? 'low'
              return (
                <li key={i} className="route">
                  <span className="route-from">
                    <span className="tag-in mono">{flow.ref.replace(/^github\.(event\.)?/, '')}</span>
                    <span className="route-label">from the event</span>
                  </span>
                  <span className="route-arrow" aria-hidden="true">
                    →
                  </span>
                  <span className="route-step">
                    <span className="route-label">{wf.name}, {flow.job}</span>
                    <span className="mono">{step?.name ?? step?.uses ?? `step ${(flow.step ?? 0) + 1}`}</span>
                  </span>
                  <span className="route-arrow" aria-hidden="true">
                    →
                  </span>
                  <span className={`route-to is-${sev}`}>
                    <span className="mono">
                      {SINK[flow.sink]}, line {flow.line}
                    </span>
                    <span className="route-label">{SEVERITY_WORD[sev]}</span>
                  </span>
                  {flow.sink !== 'with' && (
                    <span className="airlock">
                      Airlock in the fix: <span className="mono">{envNameFor(flow.ref)}</span>
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </>
      )}
    </section>
  )
}
