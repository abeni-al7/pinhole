// The rewritten workflows: outsider text moved into env: and quoted, a least-privilege token per job,
// and a marker on every unpinned action. Comments and layout are kept where the yaml package can.

import { isMap, isScalar, isSeq, Pair, Scalar, YAMLMap, type Document } from 'yaml'
import { neededPermissions } from './permissions.ts'
import { EXPRESSION, envNameFor, isUntrusted, references } from './taint.ts'
import type { Parsed } from './workflow.ts'

export interface FixSummary {
  /** Expressions moved into env:, per step. */
  moved: number
  /** Jobs given a permissions: block. */
  scoped: number
  /** uses: lines marked for a SHA pin. */
  pins: number
  /** Actions on scoped jobs whose needs Pinhole does not know: the token may be too small for them. */
  check: string[]
  /** `write-all` tokens replaced, at file or job level. */
  writeAll: number
  text: string
}

const SHA = /@[0-9a-f]{40}$/

const keyIs = (p: unknown, k: string) => p instanceof Pair && isScalar(p.key) && p.key.value === k
const getPair = (m: YAMLMap, k: string) => m.items.find((p) => keyIs(p, k)) as Pair | undefined

/** Rewrites one script, returning the new text and the variables it now reads. */
export function moveExpressions(script: string, js: boolean, taken: Set<string>): { text: string; env: [string, string][] } {
  const env: [string, string][] = []
  const names = new Map<string, string>()
  const nameFor = (ref: string) => {
    let n = names.get(ref)
    if (n) return n
    const base = envNameFor(ref)
    n = base
    for (let i = 2; taken.has(n); i++) n = `${base}_${i}`
    taken.add(n)
    names.set(ref, n)
    env.push([n, `\${{ ${ref} }}`])
    return n
  }
  let out = ''
  let last = 0
  for (const m of script.matchAll(EXPRESSION)) {
    const refs = references(m[1]!)
    if (refs.length !== 1 || !isUntrusted(refs[0]!) || m[1]!.trim() !== refs[0]) continue
    const name = nameFor(refs[0]!)
    let start = m.index!
    let end = start + m[0].length
    const before = script[start - 1]
    const quoted = (before === '"' || before === "'" || before === '`') && script[end] === before
    if (quoted) {
      start--
      end++
    }
    out += script.slice(last, start) + (js ? `process.env.${name}` : `"\${${name}}"`)
    last = end
  }
  return { text: out + script.slice(last), env }
}

/** A document's own text, without its `---` marker, for documents the rewrite leaves alone. */
function sourceOf(parsed: Parsed, doc: Document): string {
  // Ranges can stop short of a broken trailing token, so slice up to where the next document starts.
  const i = parsed.docs.indexOf(doc)
  const start = doc.range?.[0] ?? 0
  const end = parsed.docs[i + 1]?.range?.[0] ?? parsed.source.length
  return parsed.source.slice(start, end).replace(/^---[ \t]*\n/, '').replace(/\s+$/, '')
}

export function fixWorkflows(parsed: Parsed): FixSummary {
  let moved = 0
  let scoped = 0
  let pins = 0
  const check: string[] = []
  let writeAll = 0
  const texts: string[] = []
  parsed.docs.forEach((doc: Document, di) => {
    const root = doc.contents
    const wf = parsed.workflows.find((w) => w.doc === di)
    if (!isMap(root) || doc.errors.length || !wf) {
      texts.push(sourceOf(parsed, doc))
      return
    }
    const jobsPair = getPair(root, 'jobs')
    const jobs = jobsPair?.value
    // A read-only default for the whole file; jobs that need more get their own block.
    const permPair = getPair(root, 'permissions')
    if (permPair && isScalar(permPair.value) && permPair.value.value === 'write-all') writeAll++
    if (!permPair || (isScalar(permPair.value) && permPair.value.value === 'write-all')) {
      const block = doc.createNode({ contents: 'read' })
      if (permPair) permPair.value = block
      else {
        const at = root.items.findIndex((p) => keyIs(p, 'jobs'))
        root.items.splice(at < 0 ? root.items.length : at, 0, doc.createPair('permissions', block))
      }
    }
    if (!isMap(jobs)) {
      texts.push(sourceOf(parsed, doc))
      return
    }
    for (const jp of jobs.items) {
      if (!(jp instanceof Pair) || !isMap(jp.value) || !isScalar(jp.key)) continue
      const jm = jp.value
      const job = wf.jobs.find((j) => j.id === String((jp.key as Scalar).value))
      if (!job) continue
      const jobPerm = getPair(jm, 'permissions')
      if (!job.uses && (!jobPerm || (isScalar(jobPerm.value) && jobPerm.value.value === 'write-all'))) {
        if (jobPerm) writeAll++
        const { needs, unknown } = neededPermissions(job)
        for (const s of unknown) if (s.uses && !check.includes(s.uses)) check.push(s.uses)
        const beyond = Object.entries(needs).filter(([k, v]) => !(k === 'contents' && v === 'read'))
        if (beyond.length || (jobPerm && isScalar(jobPerm.value))) {
          const block = doc.createNode(Object.keys(needs).length ? needs : { contents: 'read' })
          if (jobPerm) jobPerm.value = block
          else {
            const at = jm.items.findIndex((p) => keyIs(p, 'steps'))
            jm.items.splice(at < 0 ? jm.items.length : at, 0, doc.createPair('permissions', block))
          }
          scoped++
        }
      }
      const steps = getPair(jm, 'steps')?.value
      if (!isSeq(steps)) continue
      for (const sn of steps.items) {
        if (!isMap(sn)) continue
        const usesPair = getPair(sn, 'uses')
        if (usesPair && isScalar(usesPair.value)) {
          const u = String(usesPair.value.value)
          if (!u.startsWith('./') && !u.startsWith('docker://') && !SHA.test(u) && !usesPair.value.comment) {
            usesPair.value.comment = ` pin to the full commit SHA of ${u.split('@')[1] ?? 'the release you reviewed'}`
            pins++
          }
        }
        const runPair = getPair(sn, 'run')
        const withPair = getPair(sn, 'with')
        const isScript = usesPair && isScalar(usesPair.value) && String(usesPair.value.value).startsWith('actions/github-script@')
        const scriptPair = isScript && isMap(withPair?.value) ? getPair(withPair.value, 'script') : undefined
        const target = runPair ?? scriptPair
        if (!target || !isScalar(target.value)) continue
        const envPair = getPair(sn, 'env')
        const taken = new Set<string>(isMap(envPair?.value) ? envPair.value.items.map((p) => String((p as Pair<Scalar>).key.value)) : [])
        const { text, env } = moveExpressions(String(target.value.value), !runPair, taken)
        if (!env.length) continue
        target.value.value = text
        moved += env.length
        let envMap = envPair?.value
        if (!isMap(envMap)) {
          envMap = new YAMLMap()
          const at = sn.items.indexOf(target)
          sn.items.splice(at < 0 ? sn.items.length : at, 0, doc.createPair('env', envMap))
        }
        for (const [k, v] of env) (envMap as YAMLMap).items.push(doc.createPair(k, v))
      }
    }
    texts.push(doc.toString({ lineWidth: 0, flowCollectionPadding: false }).replace(/^---\n/, '').replace(/\n$/, ''))
  })
  return { moved, scoped, pins, check, writeAll, text: texts.join('\n---\n') + '\n' }
}
