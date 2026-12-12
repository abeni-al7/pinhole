---
name: Pinhole
description: A GitHub Actions workflow checker drawn as a hospital ward's infection-control plan, with a scrub-teal header, white chart stock on corridor green-grey, isolation-sign yellow for stranger text and open rooms, danger red for critical findings and sterile blue for the fix.
colors:
  ground: "#e5ebe8"
  sheet: "#fbfcfb"
  sheet-2: "#eff3f1"
  rule: "#c3ccc8"
  rule-2: "#dce3e0"
  ink: "#16201e"
  ink-2: "#44514d"
  ink-3: "#5f6c68"
  teal: "#0f3b38"
  teal-2: "#1c514c"
  teal-tint: "#d5e6e3"
  on-teal: "#eef6f4"
  on-teal-2: "#b9d3ce"
  yellow: "#f1c21b"
  red: "#b42318"
  red-ink: "#9a1c13"
  blue: "#1c5aa6"
  blue-tint: "#e3ecf8"
typography:
  display:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.1rem + 1vw, 2.125rem)"
    fontWeight: 700
    lineHeight: 1.15
  wordmark:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.5
  headline:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.3
  title:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.5
  body:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-sm:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1
  label:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  tag:
    fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.5
  code:
    fontFamily: "'Red Hat Mono', ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
  data:
    fontFamily: "'Red Hat Mono', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
  line-number:
    fontFamily: "'Red Hat Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
rounded:
  none: "0"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
components:
  header-band:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.on-teal}"
    padding: "8px 24px"
    height: "56px"
  button-bar:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.on-teal}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-bar-hover:
    backgroundColor: "{colors.teal-2}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-ink-hover:
    backgroundColor: "{colors.teal}"
  button-quiet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-quiet-hover:
    backgroundColor: "{colors.sheet-2}"
  input-code:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "12px"
  input-text:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "40px"
  panel:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  panel-title:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "12px 24px"
  tab:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink-2}"
    height: "44px"
  tab-on:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
  room:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  room-hover:
    backgroundColor: "{colors.sheet-2}"
  door-sign:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    padding: "8px 12px"
  door-sign-anyone:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
  route-node:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
  route-node-in:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
  route-node-airlock:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.blue}"
  route-node-critical:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.red-ink}"
  severity-critical:
    backgroundColor: "{colors.red}"
    textColor: "{colors.sheet}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
  severity-high:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
  changed-line:
    backgroundColor: "{colors.blue-tint}"
    textColor: "{colors.blue}"
    typography: "{typography.data}"
---

# Design System: Pinhole

## Overview

**Creative North Star: "The Infection-Control Plan"**

Pinhole draws a repository's CI as a hospital ward. Every job is a room; the event that starts it decides who may walk in, and a door sign across the top of the room says so. Text a stranger wrote (an issue title, a branch name, a commit message) is contamination: harmless in the corridor, dangerous once carried into a room where a writable token or a secret is kept. The page is the ward's infection-control plan: rooms with their signs, contamination routes traced from where they entered to the script line they touch, and the fix drawn as the airlock that stops them.

The world is the corridor and its signage. The shell is a scrub-teal band with pale lettering, the work area is the pale green-grey of a hospital wall, and every panel is white chart stock with a 1px rule. Room cards and route nodes are square sign panels framed in 2px black, the way isolation signs are. Every word is set in Atkinson Hyperlegible, the face drawn for legibility on signage; everything copied from a workflow (YAML, expressions, job ids, scopes, step names, counts) is in Red Hat Mono. The interface is dense and operational, re-reading as the maintainer types; it carries no ornament beyond the signs and routes.

Colour is a hazard vocabulary with three owners. Isolation yellow, always with black type and a black frame, belongs to contamination: the field a stranger's text entered by, the legs of its route, and the door signs of rooms anyone may enter. Danger red belongs to critical findings. Sterile blue belongs to the fix: the airlock node and the changed lines of the fixed workflow. Everything else is ink on chart paper. The world refuses the category default for security tools: a dark scanner dashboard with shield icons and red/amber/green severity pills.

**Key Characteristics:**
- Scrub-teal header band; corridor green-grey ground; white chart-stock panels with 1px rules; no radius anywhere.
- Signs framed in 2px ink: room cards, door signs, route nodes, the ward's corridor rail.
- Three owned hazard colours (yellow, red, blue), each with one meaning and always paired with words.
- Two fonts with fixed roles: Atkinson Hyperlegible for every word, Red Hat Mono for everything from the workflow.
- Rank carried by weight, reversal and rule, not size: counts and codes stay on small fixed steps.
- No shadows, no gradients, no green.

## Colors

Ink on white chart stock under a scrub-teal band, with three hazard colours that each mean exactly one thing.

### Primary
- **Scrub Teal** (teal): the header band, the browser theme colour, the global focus outline, the hover fill of ink buttons and the drag-over dashed outline on the workflow box. The ward's identity.
- **Scrub Teal, Lit** (teal-2): hover fill of the outlined bar buttons on the band.
- **Band Lettering** (on-teal): the wordmark, button text and the focus outline on the band.
- **Band Lettering, Dim** (on-teal-2): the tagline and the 1px outline of bar buttons.
- **Scrub Tint** (teal-tint): text selection only.

### Secondary
- **Isolation Yellow** (yellow): contamination only. The door sign of a room anyone may enter (full fill), the 14px left band on the door sign of a room fork pull requests may enter, the "Enters by" node of a route, the hazard-tape legs of a route before the airlock, and the small square beside a verdict count of open rooms or routes into scripts. Always under black type or inside a black frame.

### Tertiary
- **Danger Red** (red): the filled Critical severity tag and the frame of the route node a critical finding touches.
- **Danger Red Ink** (red-ink): red as text: the critical node's label and sink, and the verdict sentence when an outsider can run code with the token.
- **Sterile Blue** (blue): the fix only. The airlock node's frame and text, the "changed" marker and the bold text of changed lines in the fixed workflow.
- **Sterile Tint** (blue-tint): the background of changed lines in the fixed workflow.

### Neutral
- **Corridor Wall** (ground): page background and scrollbar track.
- **Chart Stock** (sheet): every panel, input, room, route node and the Examples menu.
- **Chart Stock, Shaded** (sheet-2): panel title strips, unselected tabs, quiet-button and room hover, a lit finding, the elided-lines row in the fixed workflow, the problems and error boxes.
- **Chart Rule** (rule): panel borders and title-strip rules, the verdict fact divider, tab dividers.
- **Faint Rule** (rule-2): row separators in findings, routes, file list, verdict facts, room footers, and between workflows in the ward.
- **Ink** (ink): body text, the 2px frames of signs and nodes, the ward rail, primary buttons, the High severity tag, focus border of inputs, the selected tab's top rule.
- **Ink, Second** (ink-2): intros, hints, fact labels, room field labels, footer, unselected tab text.
- **Ink, Third** (ink-3): counts in titles, finding numbers, line numbers, input and quiet-button borders.

### Named Rules
**The Three Owners Rule.** Yellow means a stranger's text or a room a stranger may enter; red means critical; blue means the fix. None of the three appears as decoration, and none tells a state alone: every sign, node and tag carries its words.

**The Black Frame Rule.** Yellow never sits on chart stock without black: either black type on a yellow fill or a 2px ink frame around it. Yellow on white alone is 1.6:1 and does not hold an edge.

**The No Green Rule.** Safe is drawn in ink. "Staff only" rooms have white door signs and a clean route leg is a plain ink line; nothing is green.

## Typography

**Body Font:** Atkinson Hyperlegible (with system-ui, sans-serif), weights 400 and 700 loaded.
**Label/Mono Font:** Red Hat Mono (with ui-monospace, monospace), weights 400 and 700 loaded.

**Character:** A signage face for every word Pinhole writes, chosen for legibility rather than voice, and a plain monospace for everything lifted from a workflow, so YAML, expressions, job ids and scopes always read as quoted from the file. Body numerals are tabular throughout.

### Hierarchy
- **Display** (700, clamp(1.5rem, 1.1rem + 1vw, 2.125rem), 1.15, balanced): the verdict sentence only; danger-red ink when an outsider can run code with the token.
- **Wordmark** (700, 1.375rem): "Pinhole" beside its square-and-pinhole glyph; the empty-state heading uses the same size.
- **Headline** (700, 1.1875rem, 1.3): panel titles on their shaded strip.
- **Title** (700, 1.0625rem): workflow names in the ward and the door sign's "who may enter" line.
- **Body** (400, 1rem, 1.5): running text; intros capped at 75ch, findings at 80ch, the verdict line at 48ch, footer at 90ch. Room ids are 1rem mono bold.
- **Body Small** (400, 0.9375rem): hints, file facts, finding locations, room footers, the example story, footer.
- **Button** (700, 0.9375rem, 1): every button; tabs use 1rem.
- **Label** (400, 0.875rem): room field labels (Token, Secrets, Routes in), route node labels, menu descriptions.
- **Tag** (700, 0.8125rem): severity tags.
- **Code** (mono 400, 0.875rem): inline code and the verdict counts (set bold).
- **Data** (mono 400, 0.8125rem, 1.6): the workflow textarea, room holdings, route node values, door-sign triggers, fixed-workflow source.
- **Line number** (mono 400, 0.75rem): line numbers in the fixed workflow; the "changed" marker is sans 700 at the same size.

### Named Rules
**The Quoted From The File Rule.** Anything copied from a workflow (key, expression, job id, scope, secret name, trigger, line number, count) is Red Hat Mono; every sentence Pinhole writes is Atkinson Hyperlegible.

**The One Size For Counts Rule.** Counts and codes sit on the fixed mono steps (0.75, 0.8125, 0.875rem); rank is carried by weight, reversal (a filled tag) and rule, never by a big number. Only the verdict sentence scales with clamp().

## Layout

A sticky scrub-teal header band (min 56px, 8px by 24px padding) holds the wordmark, the tagline and three outlined actions on the right (Examples, Share, Explain), each with a 16px stroke icon. Below it the work area is a 4 to 8 grid capped at 1600px with 24px gutters and padding. Left: Workflows (the YAML textarea, 360px tall), the example story, Files read, then the Share and Explain tabs. Right: the verdict band, the ward, contamination routes, findings, the fixed workflow. Panels in a column stack 24px apart.

The verdict band splits 5 to 6: the sentence on the left, four counts on the right in rows split by faint rules. The ward groups rooms by workflow ("wing"); rooms sit in an auto-fill grid of 320px minimum columns with 16px gaps, and every row stands on one 2px ink rail (the corridor), each room joined to it by a 2px ink stub 24px from its left edge. A route is one horizontal line: entry node, yellow leg, step node, yellow leg, blue airlock node, plain ink leg, the line it touches; legs flex with a 24px minimum.

At 1180px and below the work area becomes one column and the column wrappers dissolve: the workflow box first, then the example story, then every reading panel, then Files read and the tabs; the textarea drops to 260px. At 760px and below the header wraps with the three actions sharing one row, page padding drops to 12px and panel padding to 16px sides, the verdict stacks its facts under the sentence, and each route turns vertical with 18px legs offset 24px from the left.

Spacing steps are 4, 8, 12, 16, 24 and 32px (s-1 to s-6). Panel bodies use 16px top and 24px sides and bottom; title strips 12px by 24px; list rows 16px by 24px.

## Elevation & Depth

Flat. Depth is told by tone and frame only: corridor ground, white chart stock, shaded title strip, and the ink frame that marks a sign or urgency (the verdict band's border, every room, door sign and route node). The single box-shadow in the system is an inset 3px ink rule on top of the selected tab, which is a rule, not elevation.

### Named Rules
**The Flat Sign Rule.** Nothing floats. A surface is promoted by a heavier frame (1px rule to 2px ink) or a shaded strip, never by shadow or gradient. The Examples menu is a white sheet with a 1px ink border and no shadow.

## Shapes

Square signs. Every panel, input, button, tag, room and node has square corners. Borders are 1px rules on panels, inputs and buttons; 2px ink on signs (rooms, door-sign underline, route nodes, the ward rail and its stubs); the verdict band takes a 1px ink border. Route legs are 8px hazard tape (yellow between two 2px ink rules) or a 2px plain ink line once past the airlock. A fork-pull-request door sign carries a 14px yellow band on its left edge. The Low severity tag has a dashed border. The wordmark and favicon draw a square frame with a filled pinhole at its centre.

## Components

### Buttons
Square, bold, plain.
- **Shape:** square (0), 40px tall, 0 16px padding, 1px border.
- **Bar:** on the teal band, transparent with a dim-lettering outline and a 16px stroke icon; hover fills with lit teal; focus outline switches to band lettering.
- **Ink:** the primary action in a panel (Copy fixed YAML, Make a link, Explain, Copy). Ink fill, chart-stock text; hover turns scrub teal.
- **Quiet:** secondary action (Show the whole file). Third-ink outline on chart stock; hover shades to sheet-2; toggles carry aria-pressed.
- **Disabled:** 55% opacity, not-allowed cursor.
- **Motion:** background and border colour change over 160ms on the shared ease; nothing moves.

### Tabs
Share and Explain sit as two full-width 44px tabs split by a 1px rule. Unselected tabs are shaded sheet in second ink; the selected tab is white with ink text and a 3px inset ink rule on its top edge.

### Cards / Containers (panels)
- **Corner Style:** square.
- **Background:** chart stock on the corridor ground.
- **Border:** 1px rule; ink on the verdict band.
- **Title strip:** headline type on sheet-2 with a 1px rule beneath; a count follows the title in third ink at regular weight; a panel head carries actions on the right of the strip.
- **Internal Padding:** 16px top, 24px sides and bottom (16px sides on phones).

### Inputs / Fields
- **Workflow textarea:** chart stock, 1px third-ink border, 12px padding, data type, vertical resize, 360px tall (260px in one column). Dragging files over the panel draws a 3px dashed teal outline inside it.
- **Text and mono inputs:** 40px tall, 1px third-ink border, 0 12px padding.
- **Focus:** border turns ink, no outline ring.
- **Problems / errors:** a list or line in a 1px ink box on sheet-2, each problem led by its mono line number. Errors are ink and bold, never red.

### Navigation
The header band is the only navigation: wordmark home link, tagline (hidden on phones), and the three bar buttons. Examples opens a menu up to 380px wide, a white sheet with a 1px ink border; each item is a bold title over a second-ink one-line story, shaded on hover and focus.

### The Ward (signature)
Each job is a room: a full-height button framed in 2px ink on chart stock. Across its top, the door sign: who may enter in title type (Anyone may enter, Fork pull requests, Staff only) with the triggers under it in mono, underlined by a 2px ink rule. A room anyone may enter has a fully yellow door sign; a room fork pull requests may enter keeps a 14px yellow band on the left of a white sign; a staff-only room is white. Under the sign: the job id in bold mono, then what the room holds as an 88px label column against mono values (Token, its write scopes bold when it can write; Secrets; Routes in, bold when any). The room foot, above a faint rule, carries the worst severity tag and the finding count. Rooms of one workflow share one 2px ink rail with a stub down from each room. Clicking a room scrolls to its findings.

### Contamination route
One row per route of stranger text, drawn left to right as framed nodes joined by legs. The entry node is yellow with the event field in mono ("issue.title"); the step node is white with workflow, job and step; the airlock node (only when the fix can add one) is framed and lettered in sterile blue with the env variable name in bold mono; the end node names the line and sink, framed in red with red-ink bold text when critical. Legs up to the airlock are yellow hazard tape; the leg after it is a plain ink line.

### Verdict band
The sentence in display type with a 48ch line under it, beside four counts (Rooms outsiders may enter, Routes into scripts, Tokens that can write, Unpinned actions) as label and bold mono value; a count of open rooms or routes above zero gets a small yellow square framed in 2px ink before it.

### Severity tag
A square tag, 1px border, 0.8125rem bold, 1px by 6px padding. Critical is filled danger red with chart-stock text; High is filled ink; Medium is outlined in second ink; Low is outlined and dashed. Findings list worst first, each with a third-ink mono number (F1), the tag, a bold title, the workflow, job and mono line, the detail, and a Fix line; a finding cited from Explain lights in sheet-2 over 300ms.

### Fixed workflow
A leaf over the original: a scrolling table (max 640px) framed in 1px third ink with mono line numbers, a "changed" column and the source. Changed lines take the sterile tint with bold blue source and a blue "changed" marker; unchanged runs collapse to a shaded elided row unless "Show the whole file" is on.

## Do's and Don'ts

### Do:
- **Do** keep yellow for stranger text and rooms strangers may enter, red for critical, blue for the fix, and ink for everything else.
- **Do** put black type on yellow or a 2px ink frame around it, every time.
- **Do** frame signs (rooms, door signs, route nodes) in 2px ink and everything else in 1px rules.
- **Do** set every value copied from a workflow in Red Hat Mono at its fixed steps, and every sentence in Atkinson Hyperlegible.
- **Do** carry rank with weight, a filled tag or a heavier rule before reaching for size or colour.
- **Do** say every state in words: who may enter, the severity word, "Airlock in the fix", "changed".
- **Do** order a single column with the workflow box first, then the reading, then summary and tabs.

### Don't:
- **Don't** add a dark scanner shell, shield icons, a success green or red/amber/green severity pills.
- **Don't** add shadows, gradients or rounded corners to panels, signs, buttons, tags or inputs.
- **Don't** use red for form errors or the problems list; errors are ink in a bordered box.
- **Don't** use yellow or blue as accents, highlights or brand colour.
- **Don't** scale the mono face fluidly or set either face at weights the build does not load (400 and 700 only).
