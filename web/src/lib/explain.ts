// The Explain prompt: jobs with who starts them and what they hold, findings numbered so the answer can
// cite them, and the expressions that carry outsider text. Scripts and step commands stay in the tab.

import { VERDICT_TEXT, type Report } from '@pinhole/core'

export function buildPrompt(r: Report): string {
  const lines = ['You are helping a maintainer understand the security of their GitHub Actions workflows.', 'Jobs:']
  for (const j of r.jobs) {
    const wf = r.parsed.workflows[j.workflow]!
    const token = j.writes === 'default' ? 'the repository default token' : j.writes === 'all' ? 'a write-all token' : j.writes.length ? `a token that writes ${j.writes.join(', ')}` : 'a read-only token'
    lines.push(`- ${wf.name} / ${j.id}: triggers ${wf.triggers.join(', ')}; ${token}; secrets: ${j.secrets.length ? j.secrets.length : 'none'}`)
  }
  lines.push('', `Verdict: ${VERDICT_TEXT[r.verdict].title}.`, 'Findings:')
  r.findings.forEach((f, i) => lines.push(`F${i + 1} (${f.severity}, line ${f.line}): ${f.title}. ${f.detail} Fix: ${f.fix}`.replaceAll('`', '')))
  lines.push(
    '',
    'In plain English, under 180 words:',
    '1. Whether someone without write access can run code with this repository’s token or secrets, and how, citing findings as [F1], [F2].',
    '2. What to change first, in order.',
    'Cite only findings that exist. Do not invent workflow names, steps or numbers. No headings, no bold.',
  )
  return lines.join('\n')
}

export function citations(text: string, count: number): { known: number[]; unknown: number[] } {
  const seen = new Set<number>()
  for (const m of text.matchAll(/\bF(\d{1,3})\b/g)) seen.add(Number(m[1]))
  const all = [...seen].sort((a, b) => a - b)
  return { known: all.filter((n) => n >= 1 && n <= count), unknown: all.filter((n) => n < 1 || n > count) }
}
