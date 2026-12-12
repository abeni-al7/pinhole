import type { Report } from '@pinhole/core'
import { DOOR_SIGN, routes, SEVERITY_WORD, tokenText, tokenWrites } from '../lib/view.ts'

/** The ward: every job as a room, its door sign saying who may walk in, and what it holds. */
export function Ward({ report, onJob }: { report: Report; onJob: (workflow: number, job: string) => void }) {
  const r = routes(report)
  return (
    <section className="panel" id="ward" aria-labelledby="ward-h">
      <h2 id="ward-h" className="panel-title">
        The ward
      </h2>
      <p className="panel-intro">Every job is a room. The sign says who can start it; under it, what the job holds once they do.</p>
      {report.parsed.workflows.map((wf) => (
        <div key={wf.index} className="wing">
          <h3 className="wing-title">
            {wf.name} <span className="mono wing-on">on {wf.triggers.join(', ') || 'nothing'}</span>
          </h3>
          <ul className="rooms">
            {report.jobs
              .filter((j) => j.workflow === wf.index)
              .map((j) => {
                const into = r.filter((x) => x.flow.workflow === wf.index && x.flow.job === j.id && x.flow.sink !== 'with').length
                return (
                  <li key={j.id}>
                    <button type="button" className={`room reach-${j.reach}`} onClick={() => onJob(wf.index, j.id)} aria-label={`${j.id}: ${DOOR_SIGN[j.reach]}. ${j.findings} findings. Show them.`}>
                      <span className="door-sign">
                        <span className="door-sign-who">{DOOR_SIGN[j.reach]}</span>
                        {j.outsiders.length > 0 && <span className="door-sign-how mono">{j.outsiders.join(', ')}</span>}
                      </span>
                      <span className="room-name mono">{j.id}</span>
                      <dl className="holds">
                        <div>
                          <dt>Token</dt>
                          <dd className={tokenWrites(j.writes) ? 'is-strong' : ''}>
                            {Array.isArray(j.writes) && j.writes.length ? j.writes.map((w) => <span key={w}>writes {w}</span>) : tokenText(j.writes)}
                          </dd>
                        </div>
                        <div>
                          <dt>Secrets</dt>
                          <dd>{j.secrets.length ? j.secrets.map((s) => <span key={s}>{s}</span>) : 'none'}</dd>
                        </div>
                        <div>
                          <dt>Routes in</dt>
                          <dd className={into ? 'is-route' : ''}>{into || 'none'}</dd>
                        </div>
                      </dl>
                      <span className="room-foot">
                        {j.findings ? (
                          <>
                            <span className={`sev sev-${j.worst}`}>{SEVERITY_WORD[j.worst!]}</span> {j.findings} {j.findings === 1 ? 'finding' : 'findings'}
                          </>
                        ) : (
                          'No findings'
                        )}
                      </span>
                    </button>
                  </li>
                )
              })}
          </ul>
        </div>
      ))}
    </section>
  )
}
