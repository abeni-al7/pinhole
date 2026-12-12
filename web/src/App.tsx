import { ChevronDown, FileText, Link2, MessageSquareText } from 'lucide-react'
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { EXAMPLES, analyze, fromFragment } from '@pinhole/core'
import { Fixed } from './components/Fixed.tsx'
import { Summary, WorkflowsPanel } from './components/Inputs.tsx'
import { ExplainPanel, SharePanel } from './components/Panels.tsx'
import { Routes } from './components/Routes.tsx'
import { Findings, VerdictBand } from './components/Verdict.tsx'
import { Ward } from './components/Ward.tsx'

const FIRST = EXAMPLES[0]!

function exampleFromUrl(): string | null {
  const id = new URLSearchParams(location.search).get('e')
  return EXAMPLES.some((e) => e.id === id) ? id : null
}

export function App() {
  const shared = location.hash.startsWith('#w=')
  const startId = exampleFromUrl() ?? (shared ? null : FIRST.id)
  const [text, setText] = useState(EXAMPLES.find((e) => e.id === startId)?.text ?? '')
  const [exampleId, setExampleId] = useState<string | null>(startId)
  const [lit, setLit] = useState<number | null>(null)
  const [tab, setTab] = useState<'share' | 'explain'>('share')
  const [menu, setMenu] = useState(false)
  const [loadError, setLoadError] = useState('')
  const tabsRef = useRef<HTMLElement>(null)

  const deferred = useDeferredValue(text)
  const report = useMemo(() => analyze(deferred), [deferred])

  useEffect(() => {
    if (!shared) return
    void fromFragment(location.hash).then((t) => (t === null ? setLoadError('This link could not be read. It may have been cut short when it was copied.') : setText(t)))
  }, [shared])

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => !(e.target as Element).closest('.menu-wrap') && setMenu(false)
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [menu])

  const openExample = (id: string) => {
    setText(EXAMPLES.find((x) => x.id === id)!.text)
    setExampleId(id)
    setLit(null)
    setMenu(false)
    history.replaceState(null, '', `/?e=${id}`)
  }

  const showJob = useCallback(
    (workflow: number, job: string) => {
      const n = report.findings.findIndex((f) => f.workflow === workflow && f.job === job) + 1
      if (!n) return
      setLit(n)
      document.getElementById(`finding-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    },
    [report],
  )

  const cite = useCallback((n: number) => {
    setLit(n)
    document.getElementById(`finding-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [])

  const openTab = (t: 'share' | 'explain') => {
    setTab(t)
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const example = EXAMPLES.find((e) => e.id === exampleId)
  const has = report.parsed.workflows.length > 0

  return (
    <div className="app">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="Pinhole home">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="1.5" y="1.5" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="12" cy="12" r="2.6" fill="currentColor" />
          </svg>
          Pinhole
        </a>
        <p className="tagline">See who can run code in your GitHub Actions</p>
        <nav className="topbar-actions" aria-label="Page actions">
          <div className="menu-wrap">
            <button type="button" className="btn btn-bar" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu((m) => !m)}>
              Examples <ChevronDown size={16} aria-hidden="true" />
            </button>
            {menu && (
              <ul className="menu" onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}>
                {EXAMPLES.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => openExample(e.id)} autoFocus={e.id === FIRST.id}>
                      <strong>{e.title}</strong>
                      <span>{e.story}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" className="btn btn-bar" onClick={() => openTab('share')} disabled={!has}>
            <Link2 size={16} aria-hidden="true" /> Share
          </button>
          <button type="button" className="btn btn-bar" onClick={() => openTab('explain')} disabled={!has}>
            <MessageSquareText size={16} aria-hidden="true" /> Explain
          </button>
        </nav>
      </header>

      <main className="work">
        {loadError && (
          <p className="form-error page-error" role="alert">
            {loadError}
          </p>
        )}
        <div className="col-left">
          <WorkflowsPanel
            text={text}
            report={report}
            onText={(v) => {
              setText(v)
              setExampleId(null)
              setLit(null)
            }}
          />
          {example && (
            <p className="example-story">
              <FileText size={14} aria-hidden="true" /> Example with a made-up repository: {example.story}
            </p>
          )}
          {has && <Summary report={report} />}
          {has && (
            <section className="panel tabs" ref={tabsRef} aria-label="Share and explain">
              <div className="tablist" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'share'} className={tab === 'share' ? 'is-on' : ''} onClick={() => setTab('share')}>
                  Share
                </button>
                <button type="button" role="tab" aria-selected={tab === 'explain'} className={tab === 'explain' ? 'is-on' : ''} onClick={() => setTab('explain')}>
                  Explain
                </button>
              </div>
              {tab === 'share' ? <SharePanel text={deferred} /> : <ExplainPanel report={report} onFinding={cite} />}
            </section>
          )}
        </div>
        <div className="col-right">
          {!has ? (
            <section className="panel empty-state">
              <h2>Paste a workflow to see who can run code in it</h2>
              <p>
                Copy any file from <code>.github/workflows</code> into the box, drop several at once, or open one of the examples.
              </p>
            </section>
          ) : (
            <>
              <VerdictBand report={report} />
              <Ward report={report} onJob={showJob} />
              <Routes report={report} />
              <Findings report={report} lit={lit} />
              <Fixed report={report} original={deferred} />
            </>
          )}
        </div>
      </main>
      <footer className="footer">
        <p>Pinhole reads workflows the way GitHub runs them: who can trigger each job, what its token can write, and where text from the event is pasted into a script before it runs. It works offline and never fetches your repository; the YAML stays in this tab unless you share or explain it.</p>
      </footer>
    </div>
  )
}
