import type { Finding, Flow, JobView, Report } from '@pinhole/core'

export const DOOR_SIGN: Record<JobView['reach'], string> = {
  anyone: 'Anyone may enter',
  'fork-pr': 'Fork pull requests',
  maintainers: 'Staff only',
}

export function tokenText(w: JobView['writes']): string {
  if (w === 'default') return 'repository default'
  if (w === 'all') return 'writes everything'
  return w.length ? `writes ${w.join(', ')}` : 'read only'
}

export const tokenWrites = (w: JobView['writes']) => w === 'default' || w === 'all' || w.length > 0

/** Routes into scripts and action inputs, each with the finding that rates it. */
export function routes(r: Report): { flow: Flow; finding?: Finding }[] {
  return r.flows
    .filter((f) => f.sink === 'run' || f.sink === 'script' || f.sink === 'with')
    .map((flow) => ({ flow, finding: r.findings.find((x) => x.id === `injection:${flow.workflow}:${flow.job}:${flow.step}:${flow.ref}`) }))
}

export const SEVERITY_WORD: Record<Finding['severity'], string> = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' }
