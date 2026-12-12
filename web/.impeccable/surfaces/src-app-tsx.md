---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Pinhole web app

Scope: the single page at web/src/App.tsx. Mode: Operate. Audience: maintainers of public repositories, platform engineers who own CI, security reviewers of workflow changes. Job: in two minutes, see which jobs a stranger can start and with what token and secrets, where stranger-written text reaches a script, which known ways in are open, and take the fixed workflow. Content: the pasted workflows, the verdict, the jobs as rooms with who may enter and what they hold, the contamination routes from event field to script line, findings worst first with lines, the fixed workflow with its changes marked, share and explain. Constraints: workflows never leave the tab unless shared (URL fragment) or explained (findings and names only); examples are made-up repositories.

Owner away ("continue without stopping"); direction taken from the roll unattended, no decision page served.

## Direction contract

THESIS: A repository's CI is a hospital ward. Some rooms anyone may walk into (jobs started by issues, comments, pull_request_target); some are staff only (push, release). Text a stranger wrote is contamination: harmless in the corridor, dangerous once carried into a room where the sterile supply is kept (a token that can write, secrets). Pinhole draws the workflows as an infection-control plan: each job a room with its door sign, each contamination route traced from where it entered to the line where it touches the script, and the fix as the airlock that stops it (env: and quoting). Refuses the category default: a dark code-scanner dashboard with shield icons and red/amber/green severity pills.

OWN-WORLD: The hospital corridor and its signage. Pale wall green-grey ground (#e5ebe8 family); white sign and chart stock (#fbfcfb); the shell in deep scrub teal (#0f3b38 family) with pale lettering. Isolation-sign yellow (#f1c21b) with black type belongs only to contamination: the route of stranger text and the rooms anyone may enter. Danger red (#b42318) belongs only to critical findings. Sterile blue (#1c5aa6) belongs only to the fix: the airlock, the rewritten lines, the scoped token. Atkinson Hyperlegible, the face drawn for legibility in signage, for every word; Red Hat Mono for YAML, expressions, scopes and step commands. Square sign panels with a 2px black frame for door signs, 1px rules elsewhere, no radius, no shadows, no gradients.

STORY: The maintainer pastes one or more workflow files (or opens an example), reads the verdict, scans the ward for rooms with a yellow door sign and what they hold, follows each contamination route from the event field to the script line, reads findings with line numbers and fixes, opens the fixed workflow to see the airlocks and token scopes added in sterile blue, copies it, and shares a link or asks for an explanation.

FIRST VIEWPORT: Teal header band: wordmark, Examples, Share, Explain. Left 5 of 12: Workflows panel (YAML textarea in mono, drop files, problems by line), then the file summary (workflows, jobs, triggers). Right 7: verdict band (verdict sentence; rooms anyone can enter, routes into scripts, tokens that can write, unpinned actions), then the ward (signature), then routes, findings, the fixed workflow. Primary action: paste or edit a workflow; everything re-reads as you type.

FORM: Hospital infection-control plan, candidate 6 of 7, seed:bac39077cb240dc2. Signature move: the ward. Each job is a room card with a door sign across its top, set like an isolation sign: who may enter (Anyone, Fork pull requests, Staff only) on yellow when outsiders may enter, white otherwise; under it what the room holds: the token's write scopes and the secrets it reads; and how many contamination routes reach its scripts. A contamination route is drawn as a short horizontal path: the event field where it enters (yellow tag), the step it is carried into, and the script line it touches (red when critical); in the fixed view the same route ends at a sterile-blue airlock (the env variable) instead. Raises: every count and code sits on one fixed type size so rank is carried by weight, case, reversal and rule (from the timetable slide rack's single size); the ward plan keeps every room on one rail so jobs align by workflow (from the emission-line rail's single registration line); destructive or dangerous items are separated by deliberate space rather than more colour (from the developer console's spacing discipline); room cards stay flat colour with the dividing done by their frames (from the guide map's flat lobes); the fixed workflow is a leaf over the original, with only changed lines shown in blue (from the acetate manual's leaf over board); the examples stay plain and named by what they are, never cute (from the character catalogue's one-line personality note, taken only as the one-line story). All six challengers declined.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
