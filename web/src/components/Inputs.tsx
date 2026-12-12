import { useRef, useState } from 'react'
import { INPUT_LIMIT, type Report } from '@pinhole/core'

export function WorkflowsPanel({ text, report, onText }: { text: string; report: Report; onText: (v: string) => void }) {
  const file = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [fileError, setFileError] = useState('')
  const read = async (files: FileList | null | undefined) => {
    setFileError('')
    const list = [...(files ?? [])]
    if (!list.length) return
    const size = list.reduce((n, f) => n + f.size, 0)
    if (size > INPUT_LIMIT) return setFileError(`Those files are over ${INPUT_LIMIT / 1000} KB together.`)
    const texts = await Promise.all(list.map((f) => f.text()))
    onText(texts.map((t) => t.replace(/^---\n/, '').trimEnd()).join('\n---\n') + '\n')
  }
  const problems = report.parsed.problems
  return (
    <section
      className={`panel p-input${over ? ' is-over' : ''}`}
      aria-labelledby="input-h"
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        void read(e.dataTransfer.files)
      }}
    >
      <h2 id="input-h" className="panel-title">
        Workflows
      </h2>
      <div className="panel-body">
        <label className="field-label" htmlFor="yaml-input">
          Files from <code>.github/workflows</code>
        </label>
        <textarea
          id="yaml-input"
          className="code-input"
          spellCheck={false}
          wrap="off"
          autoCapitalize="off"
          autoCorrect="off"
          value={text}
          onChange={(e) => onText(e.target.value)}
          placeholder={'name: CI\non: pull_request\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4'}
          aria-describedby="yaml-hint"
        />
        <p id="yaml-hint" className="hint">
          Paste one file, or several separated by a line with <code>---</code>. Drop files here or{' '}
          <button type="button" className="link-btn" onClick={() => file.current?.click()}>
            choose them
          </button>
          . Nothing leaves this tab.
        </p>
        <input ref={file} type="file" accept=".yml,.yaml,text/yaml" multiple hidden onChange={(e) => void read(e.target.files)} />
        {(fileError || problems.length > 0) && (
          <ul className="problems" aria-label="Problems reading the workflows">
            {fileError && <li>{fileError}</li>}
            {problems.slice(0, 6).map((p, i) => (
              <li key={i}>
                <span className="mono">line {p.line}</span> {p.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export function Summary({ report }: { report: Report }) {
  return (
    <section className="panel p-summary" aria-labelledby="summary-h">
      <h2 id="summary-h" className="panel-title">
        Files read
      </h2>
      <ol className="file-list">
        {report.parsed.workflows.map((w) => (
          <li key={w.index}>
            <span className="file-name">{w.name}</span>
            <span className="file-facts">
              {w.jobs.length} {w.jobs.length === 1 ? 'job' : 'jobs'}, on <span className="mono">{w.triggers.join(', ') || 'nothing'}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
