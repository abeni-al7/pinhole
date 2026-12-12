// Which ${{ }} expressions carry text an outsider chose. The list follows GitHub's own guidance on
// script injection: titles, bodies, branch names, commit messages and author names.

export const EXPRESSION = /\$\{\{\s*([\s\S]*?)\s*\}\}/g

const UNTRUSTED = new RegExp(
  '^github\\.(?:head_ref|event\\.(?:' +
    [
      'issue\\.(?:title|body)',
      'pull_request\\.(?:title|body|head\\.(?:ref|label|repo\\.default_branch))',
      'comment\\.body',
      'review\\.body',
      'review_comment\\.body',
      'pages\\.\\*\\.page_name',
      'commits\\.\\*\\.(?:message|author\\.(?:email|name))',
      'head_commit\\.(?:message|author\\.(?:email|name))',
      'discussion\\.(?:title|body)',
      'workflow_run\\.(?:head_branch|display_title|head_commit\\.(?:message|author\\.(?:email|name)))',
    ].join('|') +
    '))$',
)

/** Context references inside one expression, with array indexes written as .*. */
export function references(expr: string): string[] {
  const out: string[] = []
  for (const m of expr.matchAll(/\b(?:github|env|inputs|steps|needs)(?:\.[\w-]+|\[\d+\]|\[\*\]|\.\*)+/g)) {
    out.push(m[0].replace(/\[(?:\d+|\*)\]/g, '.*'))
  }
  return out
}

export const isUntrusted = (ref: string) => UNTRUSTED.test(ref)

/** A friendly environment variable name for a reference: github.event.issue.title → ISSUE_TITLE. */
export function envNameFor(ref: string): string {
  const parts = ref
    .replace(/^github\.(event\.)?/, '')
    .split('.')
    .filter((p) => p !== '*' && p !== 'head_commit' && p !== 'workflow_run')
  const tail = parts.slice(-2).join('_')
  return tail.replace(/[^A-Za-z0-9_]/g, '_').toUpperCase() || 'UNTRUSTED'
}
