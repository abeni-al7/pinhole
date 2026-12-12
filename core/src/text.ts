// The report as plain text or markdown, for the CLI and CI comments.

import { VERDICT_TEXT, type Report } from './report.ts'

const strip = (s: string) => s.replace(/`/g, '')
export const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`

export function textReport(r: Report, markdown = false): string {
  const out: string[] = []
  const v = VERDICT_TEXT[r.verdict]
  out.push(markdown ? `## ${v.title}` : v.title.toUpperCase(), v.line, '')
  for (const j of r.jobs) {
    const wf = r.parsed.workflows[j.workflow]!
    const token = j.writes === 'default' ? 'default token' : j.writes === 'all' ? 'writes everything' : j.writes.length ? `writes ${j.writes.join(', ')}` : 'read-only token'
    out.push(`${markdown ? '- ' : ''}${wf.name} / ${j.id}: started by ${j.outsiders.length ? `anyone (${j.outsiders.join(', ')})` : j.reach === 'fork-pr' ? 'fork pull requests' : 'maintainers'}; ${token}${j.secrets.length ? `; secrets ${j.secrets.join(', ')}` : ''}`)
  }
  if (r.findings.length) {
    out.push('', markdown ? '### Findings' : 'Findings')
    r.findings.forEach((f, i) => {
      const wf = r.parsed.workflows[f.workflow]!
      out.push(`${i + 1}. [${f.severity}] ${strip(f.title)} (${wf.name}, line ${f.line})`, `   ${strip(f.detail)}`, `   Fix: ${strip(f.fix)}`)
    })
  }
  if (r.fix.moved || r.fix.scoped || r.fix.pins) out.push('', `The rewrite moves ${plural(r.fix.moved, 'expression')} into env:, scopes ${plural(r.fix.scoped, 'job')} and marks ${plural(r.fix.pins, 'action')} for a SHA pin.`)
  for (const p of r.parsed.problems.slice(0, 6)) out.push(`Line ${p.line}: ${p.message}`)
  return out.join('\n').trimEnd() + '\n'
}
