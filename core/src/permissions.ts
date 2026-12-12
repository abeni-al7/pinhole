// What a job's token can do, and the least it needs for the steps it runs.

import type { Access, Job, Permissions, Step, Workflow } from './workflow.ts'

export type Effective = { source: 'job' | 'workflow' | 'default'; value: Permissions | 'default' }

export function effectivePermissions(wf: Workflow, job: Job): Effective {
  if (job.permissions !== undefined) return { source: 'job', value: job.permissions }
  if (wf.permissions !== undefined) return { source: 'workflow', value: wf.permissions }
  return { source: 'default', value: 'default' }
}

/** Scopes the token can write with. The repository default is unknown here, so it is reported as its own case. */
export function writes(e: Effective): string[] | 'all' | 'default' {
  if (e.value === 'default') return 'default'
  if (e.value === 'write-all') return 'all'
  if (e.value === 'read-all') return []
  return Object.entries(e.value)
    .filter(([, v]) => v === 'write')
    .map(([k]) => k)
}

type Needs = Record<string, Access>

/** Well-known actions and commands and the token scopes they use. */
const ACTION_NEEDS: [RegExp, Needs][] = [
  [/^actions\/checkout@/, { contents: 'read' }],
  [/^actions\/(upload|download)-artifact@/, {}],
  [/^actions\/(setup-[\w-]+|cache)@/, {}],
  [/^actions\/labeler@/, { contents: 'read', 'pull-requests': 'write' }],
  [/^actions\/stale@/, { issues: 'write', 'pull-requests': 'write' }],
  [/^actions\/deploy-pages@/, { pages: 'write', 'id-token': 'write' }],
  [/^actions\/upload-pages-artifact@/, {}],
  [/^github\/codeql-action\//, { 'security-events': 'write', contents: 'read' }],
  [/^peter-evans\/create-pull-request@/, { contents: 'write', 'pull-requests': 'write' }],
  [/^peter-evans\/create-or-update-comment@/, { issues: 'write', 'pull-requests': 'write' }],
  [/^softprops\/action-gh-release@/, { contents: 'write' }],
  [/^docker\/login-action@/, { packages: 'write' }],
  [/^aws-actions\/configure-aws-credentials@/, { 'id-token': 'write' }],
  [/^google-github-actions\/auth@/, { 'id-token': 'write' }],
  [/^azure\/login@/, { 'id-token': 'write' }],
]

const RUN_NEEDS: [RegExp, Needs][] = [
  [/\bgit\s+push\b/, { contents: 'write' }],
  [/\bgh\s+pr\s+(comment|edit|merge|review|close|create)\b/, { 'pull-requests': 'write' }],
  [/\bgh\s+issue\s+(comment|edit|close|create)\b/, { issues: 'write' }],
  [/\bgh\s+release\s+(create|upload|edit)\b/, { contents: 'write' }],
  [/\bgh\s+label\b/, { issues: 'write' }],
  [/\bnpm\s+publish\b.*--provenance|--provenance.*\bnpm\s+publish\b/, { 'id-token': 'write' }],
]

function merge(into: Needs, add: Needs) {
  for (const [k, v] of Object.entries(add)) if (into[k] !== 'write') into[k] = v
}

/** The least token a job needs, from the steps Pinhole recognises; unknown steps are listed. */
export function neededPermissions(job: Job): { needs: Needs; unknown: Step[] } {
  const needs: Needs = {}
  const unknown: Step[] = []
  for (const s of job.steps) {
    if (s.uses) {
      if (s.uses.startsWith('./') || s.uses.startsWith('docker://')) continue
      const hit = ACTION_NEEDS.find(([re]) => re.test(s.uses!))
      if (hit) merge(needs, hit[1])
      else if (/^actions\/github-script@/.test(s.uses) || /token/i.test(Object.keys(s.with).join(' ')) || Object.values(s.with).some((v) => /github\.token|secrets\.GITHUB_TOKEN/.test(v))) unknown.push(s)
    }
    if (s.run) for (const [re, n] of RUN_NEEDS) if (re.test(s.run)) merge(needs, n)
  }
  if (job.steps.some((s) => s.uses?.startsWith('actions/checkout@')) && !needs.contents) needs.contents = 'read'
  return { needs, unknown }
}

export function permissionsText(n: Needs): string {
  const entries = Object.entries(n).sort(([a], [b]) => a.localeCompare(b))
  return entries.length ? entries.map(([k, v]) => `${k}: ${v}`).join(', ') : 'none'
}
