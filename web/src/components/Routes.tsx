import { envNameFor, type Report } from '@pinhole/core'
import { routes, SEVERITY_WORD } from '../lib/view.ts'

const SINK: Record<string, string> = { run: 'run: script', script: 'github-script', with: 'action input' }

/** Each route of stranger-written text, from the field it entered by to the line it touches, with the airlock the fix puts in its way. */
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
          <p className="panel-intro">Text a stranger chose, carried from the event into a step and the line where GitHub pastes it into code. The fixed workflow puts an airlock in its way: an environment variable the script reads as data.</p>
          <ol className="routes">
            {list.map(({ flow, finding }, i) => {
              const wf = report.parsed.workflows[flow.workflow]!
              const job = wf.jobs.find((j) => j.id === flow.job)!
              const step = flow.step !== undefined ? job.steps[flow.step] : undefined
              const sev = finding?.severity ?? 'low'
              const airlock = flow.sink !== 'with'
              return (
                <li key={i} className="route">
                  <span className="node node-in">
                    <span className="node-label">Enters by</span>
                    <span className="mono">{flow.ref.replace(/^github\.(event\.)?/, '')}</span>
                  </span>
                  <span className="leg" aria-hidden="true" />
                  <span className="node">
                    <span className="node-label">
                      {wf.name}, job {flow.job}
                    </span>
                    <span className="mono">{step?.name ?? step?.uses ?? `step ${(flow.step ?? 0) + 1} (${step?.run ? 'run' : 'step'})`}</span>
                  </span>
                  <span className="leg" aria-hidden="true" />
                  {airlock && (
                    <>
                      <span className="node node-airlock">
                        <span className="node-label">Airlock in the fix</span>
                        <span className="mono">{envNameFor(flow.ref)}</span>
                      </span>
                      <span className="leg leg-clean" aria-hidden="true" />
                    </>
                  )}
                  <span className={`node node-to is-${sev}`}>
                    <span className="node-label">
                      {SEVERITY_WORD[sev]}, line {flow.line}
                    </span>
                    <span className="mono">{SINK[flow.sink]}</span>
                  </span>
                </li>
              )
            })}
          </ol>
        </>
      )}
    </section>
  )
}
