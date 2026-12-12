import { Check, Copy } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Report } from '@pinhole/core'
import { changedLines } from '../lib/diff.ts'
import { Coded } from './Coded.tsx'
import { useCopied } from './useCopied.ts'

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`

export function Fixed({ report, original }: { report: Report; original: string }) {
  const { copied, copy } = useCopied()
  const [only, setOnly] = useState(true)
  const lines = report.fix.text.replace(/\n$/, '').split('\n')
  const changed = useMemo(() => changedLines(original, report.fix.text), [original, report.fix.text])
  const count = changed.filter(Boolean).length
  // With "changes only", show each changed line with two lines around it.
  const shown = lines.map((_, i) => !only || changed.slice(Math.max(0, i - 2), i + 3).some(Boolean))
  const kinds = new Set(report.findings.map((f) => f.kind))
  if (count === 0)
    return (
      <section className="panel" id="fixed" aria-labelledby="fixed-h">
        <h2 id="fixed-h" className="panel-title">
          Fixed workflow
        </h2>
        <p className="panel-intro">Nothing to change: {report.parsed.workflows.length === 1 ? 'this workflow already has' : 'these workflows already have'} their airlocks, read-only defaults and pinned actions.</p>
      </section>
    )
  const parts = [
    report.fix.moved && `${plural(report.fix.moved, 'expression')} moved into an airlock in \`env:\``,
    report.fix.writeAll && `${plural(report.fix.writeAll, '`write-all` token')} replaced`,
    report.fix.scoped && `${plural(report.fix.scoped, 'job')} given only the scopes its steps use`,
    report.fix.pins && `${plural(report.fix.pins, 'action')} marked where a commit SHA goes (Pinhole works offline and cannot look them up)`,
  ].filter(Boolean)
  const split = [kinds.has('pwn-request') && '`pull_request_target` running fork code', kinds.has('artifact') && 'artifacts from a fork’s run'].filter(Boolean)
  return (
    <section className="panel" id="fixed" aria-labelledby="fixed-h">
      <div className="panel-head">
        <h2 id="fixed-h" className="panel-title">
          Fixed workflow
        </h2>
        <div className="inline-row">
          <button type="button" className="btn btn-quiet" aria-pressed={only} onClick={() => setOnly((o) => !o)}>
            {only ? 'Show the whole file' : 'Show changes only'}
          </button>
          <button type="button" className="btn btn-ink" onClick={() => copy(report.fix.text)}>
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy fixed YAML'}
          </button>
        </div>
      </div>
      <p className="panel-intro">
        <Coded text={`${parts.join('; ')}${parts.length ? '; ' : ''}a read-only default token for every file. ${plural(count, 'line')} changed.`} />
        {split.length > 0 && (
          <>
            {' '}
            <Coded text={`Fixing ${split.join(' and ')} needs the workflow split in two, which the findings describe; the rewrite cannot do it in place.`} />
          </>
        )}
      </p>
      {report.fix.check.length > 0 && (
        <p className="panel-intro check-note">
          Pinhole does not know what token {report.fix.check.length === 1 ? 'this action needs' : 'these actions need'}: {report.fix.check.map((u, i) => (
            <span key={u}>
              {i > 0 && ', '}
              <code>{u}</code>
            </span>
          ))}. Check {report.fix.check.length === 1 ? 'its' : 'their'} README and add the scopes to the job if the run fails.
        </p>
      )}
      <div className="code-scroll">
        <table className="code-lines">
          <caption className="visually-hidden">The fixed workflow, changed lines marked</caption>
          <tbody>
            {lines.map((line, i) =>
              shown[i] ? (
                <tr key={i} className={changed[i] ? 'is-changed' : ''}>
                  <td className="ln mono">{i + 1}</td>
                  <td className="chg">{changed[i] ? <span className="chg-word">changed</span> : ''}</td>
                  <td className="src mono">{line || ' '}</td>
                </tr>
              ) : shown[i - 1] ? (
                <tr key={i} className="gap">
                  <td className="ln mono">⋯</td>
                  <td />
                  <td className="src" />
                </tr>
              ) : null,
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
