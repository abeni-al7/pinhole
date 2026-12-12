// Who can start a workflow, and with what it runs when they do.

export type Reach = 'anyone' | 'fork-pr' | 'maintainers'

export interface TriggerInfo {
  reach: Reach
  /** Runs with the repository's token permissions and secrets, even when an outsider triggered it. */
  privileged: boolean
  why: string
}

export const TRIGGERS: Record<string, TriggerInfo> = {
  pull_request_target: { reach: 'anyone', privileged: true, why: 'any fork can open a pull request, and the job runs with the base repository’s token and secrets' },
  issues: { reach: 'anyone', privileged: true, why: 'anyone who can open an issue starts it' },
  issue_comment: { reach: 'anyone', privileged: true, why: 'anyone who can comment starts it' },
  discussion: { reach: 'anyone', privileged: true, why: 'anyone who can start a discussion starts it' },
  discussion_comment: { reach: 'anyone', privileged: true, why: 'anyone who can comment on a discussion starts it' },
  workflow_run: { reach: 'anyone', privileged: true, why: 'it follows a workflow a fork can trigger, and runs with the base repository’s token and secrets' },
  pull_request_review_comment: { reach: 'fork-pr', privileged: false, why: 'review comments on fork pull requests run with a read-only token' },
  pull_request_review: { reach: 'fork-pr', privileged: false, why: 'reviews on fork pull requests run with a read-only token' },
  pull_request: { reach: 'fork-pr', privileged: false, why: 'fork pull requests run with a read-only token and no secrets' },
  fork: { reach: 'anyone', privileged: true, why: 'anyone can fork a public repository' },
  watch: { reach: 'anyone', privileged: true, why: 'anyone can star a public repository' },
}

const MAINTAINERS: TriggerInfo = { reach: 'maintainers', privileged: true, why: 'only people with write access start it' }

export const triggerInfo = (t: string): TriggerInfo => TRIGGERS[t] ?? MAINTAINERS

const RANK: Record<Reach, number> = { anyone: 2, 'fork-pr': 1, maintainers: 0 }

/** The widest reach among a workflow's triggers, and whether an outsider reaches a privileged run. */
export function exposure(triggers: string[]): { reach: Reach; privilegedOutsider: boolean; by: string[] } {
  let reach: Reach = 'maintainers'
  for (const t of triggers) if (RANK[triggerInfo(t).reach] > RANK[reach]) reach = triggerInfo(t).reach
  const by = triggers.filter((t) => triggerInfo(t).reach === 'anyone')
  return { reach, privilegedOutsider: by.length > 0, by }
}
