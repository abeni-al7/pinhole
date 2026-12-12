// Reads GitHub Actions workflow files into a small model with line numbers. Several files can be
// pasted together, separated by YAML document markers (---).

import { isMap, isScalar, isSeq, LineCounter, parseAllDocuments, type Document, type Node } from 'yaml'

export const INPUT_LIMIT = 400_000

export type Access = 'read' | 'write' | 'none'
export type Permissions = 'read-all' | 'write-all' | Record<string, Access>

export interface Step {
  index: number
  line: number
  name?: string
  id?: string
  uses?: string
  run?: string
  /** Line of the first line of the run script's text. */
  runLine?: number
  with: Record<string, string>
  env: Record<string, string>
  if?: string
}

export interface Job {
  id: string
  line: number
  name?: string
  runsOn: string[]
  permissions?: Permissions
  if?: string
  env: Record<string, string>
  steps: Step[]
  /** A reusable workflow call. */
  uses?: string
  secretsInherit: boolean
  environment?: string
}

export interface Workflow {
  index: number
  /** Position of its YAML document in the paste. */
  doc: number
  line: number
  name: string
  triggers: string[]
  permissions?: Permissions
  env: Record<string, string>
  jobs: Job[]
}

export interface Problem {
  line: number
  message: string
}

export interface Parsed {
  workflows: Workflow[]
  problems: Problem[]
  /** The parsed documents, kept for the rewrite. */
  docs: Document[]
  /** The text as pasted, so a document that cannot be rewritten is passed through unchanged. */
  source: string
  lines: LineCounter
}

const str = (n: unknown): string | undefined => (isScalar(n) && n.value !== null && n.value !== undefined ? String(n.value) : undefined)

function strMap(n: unknown): Record<string, string> {
  const out: Record<string, string> = {}
  if (!isMap(n)) return out
  for (const p of n.items) {
    const k = str(p.key)
    if (k !== undefined) out[k] = str(p.value) ?? ''
  }
  return out
}

function permissionsOf(n: unknown): Permissions | undefined {
  if (n === undefined || n === null) return undefined
  const s = str(n)
  if (s === 'read-all' || s === 'write-all') return s
  if (isMap(n)) {
    const out: Record<string, Access> = {}
    for (const [k, v] of Object.entries(strMap(n))) out[k] = v === 'write' ? 'write' : v === 'none' ? 'none' : 'read'
    return out
  }
  return undefined
}

function triggersOf(n: unknown): string[] {
  const s = str(n)
  if (s) return [s]
  if (isSeq(n)) return n.items.map(str).filter((x): x is string => !!x)
  if (isMap(n)) return n.items.map((p) => str(p.key)).filter((x): x is string => !!x)
  return []
}

export function parseWorkflows(text: string): Parsed {
  const lines = new LineCounter()
  const problems: Problem[] = []
  const workflows: Workflow[] = []
  if (text.length > INPUT_LIMIT) {
    problems.push({ line: 1, message: `Only the first ${INPUT_LIMIT / 1000} KB are read` })
    text = text.slice(0, INPUT_LIMIT)
  }
  const docs = parseAllDocuments(text, { lineCounter: lines, uniqueKeys: false })
  const list = Array.isArray(docs) ? docs : []
  const lineOf = (node: Node | null | undefined) => (node?.range ? lines.linePos(node.range[0]).line : 1)
  list.forEach((doc, di) => {
    for (const e of doc.errors) problems.push({ line: e.linePos?.[0].line ?? 1, message: e.message.split('\n')[0]! })
    const root = doc.contents
    if (!isMap(root)) return
    const get = (key: string) => root.items.find((p) => str(p.key) === key)?.value
    const jobsNode = get('jobs')
    // YAML 1.1 reads a bare `on` key as true; the yaml package reads it as the string "on".
    const onNode = get('on') ?? root.items.find((p) => isScalar(p.key) && p.key.value === true)?.value
    if (!isMap(jobsNode)) {
      if (root.items.length) problems.push({ line: lineOf(root), message: 'A document without jobs: is not a workflow; skipped' })
      return
    }
    const wf: Workflow = {
      index: workflows.length,
      doc: di,
      line: lineOf(root),
      name: str(get('name')) ?? `Workflow ${workflows.length + 1}`,
      triggers: triggersOf(onNode),
      permissions: permissionsOf(get('permissions')),
      env: strMap(get('env')),
      jobs: [],
    }
    if (!wf.triggers.length) problems.push({ line: wf.line, message: `${wf.name} has no on: triggers` })
    for (const jp of jobsNode.items) {
      const id = str(jp.key)
      const jn = jp.value
      if (!id || !isMap(jn)) continue
      const jget = (key: string) => jn.items.find((p) => str(p.key) === key)?.value
      const runsOnNode = jget('runs-on')
      const runsOn = isSeq(runsOnNode) ? runsOnNode.items.map(str).filter((x): x is string => !!x) : isMap(runsOnNode) ? triggersOf(runsOnNode).concat(Object.values(strMap(runsOnNode))) : [str(runsOnNode) ?? '']
      const envNode = jget('environment')
      const job: Job = {
        id,
        line: lineOf(jp.key as Node),
        name: str(jget('name')),
        runsOn: runsOn.filter(Boolean),
        permissions: permissionsOf(jget('permissions')),
        if: str(jget('if')),
        env: strMap(jget('env')),
        steps: [],
        uses: str(jget('uses')),
        secretsInherit: str(jget('secrets')) === 'inherit',
        environment: str(envNode) ?? (isMap(envNode) ? strMap(envNode).name : undefined),
      }
      const steps = jget('steps')
      if (isSeq(steps)) {
        steps.items.forEach((sn, i) => {
          if (!isMap(sn)) return
          const sget = (key: string) => sn.items.find((p) => str(p.key) === key)?.value
          const runNode = sget('run')
          job.steps.push({
            index: i,
            line: lineOf(sn),
            name: str(sget('name')),
            id: str(sget('id')),
            uses: str(sget('uses')),
            run: str(runNode),
            runLine: isScalar(runNode) && runNode.range ? lines.linePos(runNode.range[0]).line + (runNode.type === 'BLOCK_LITERAL' || runNode.type === 'BLOCK_FOLDED' ? 1 : 0) : undefined,
            with: strMap(sget('with')),
            env: strMap(sget('env')),
            if: str(sget('if')),
          })
        })
      }
      wf.jobs.push(job)
    }
    workflows.push(wf)
  })
  return { workflows, problems, docs: list, lines, source: text }
}
