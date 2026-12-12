#!/usr/bin/env node
// pinhole check <workflow.yml…|-> [--format text|markdown|json|fixed] [--fail-on critical|high|medium|low|never]

import { readFileSync } from 'node:fs'
import { analyze, SEVERITY_ORDER, textReport, type Severity } from './index.ts'

const USAGE = 'usage: pinhole check <workflow.yml…|-> [--format text|markdown|json|fixed] [--fail-on critical|high|medium|low|never]'

function main(argv: string[]): number {
  const [cmd, ...rest] = argv
  const files: string[] = []
  const opts: Record<string, string> = {}
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i]!
    if (a.startsWith('--')) {
      const v = rest[++i]
      if (v === undefined) return usage()
      opts[a.slice(2)] = v
    } else files.push(a)
  }
  if (cmd !== 'check' || !files.length) return usage()
  const failOn = (opts['fail-on'] ?? 'high') as Severity | 'never'
  if (failOn !== 'never' && !SEVERITY_ORDER.includes(failOn)) return usage()
  const text = files.map((f) => readFileSync(f === '-' ? 0 : f, 'utf8')).join('\n---\n')
  const r = analyze(text)
  if (opts.format === 'json') console.log(JSON.stringify({ verdict: r.verdict, jobs: r.jobs, findings: r.findings }, null, 2))
  else if (opts.format === 'fixed') process.stdout.write(r.fix.text)
  else process.stdout.write(textReport(r, opts.format === 'markdown'))
  if (r.verdict === 'empty') return 2
  if (failOn === 'never') return 0
  const limit = SEVERITY_ORDER.indexOf(failOn)
  return r.findings.some((f) => SEVERITY_ORDER.indexOf(f.severity) <= limit) ? 1 : 0
}

function usage(): number {
  console.error(USAGE)
  return 2
}

process.exitCode = main(process.argv.slice(2))
