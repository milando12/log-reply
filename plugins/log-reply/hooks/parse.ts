// Pure parser: splits a reply block into plain and labeled segments.
// A label counts only at the start of a line or list item, outside code
// fences, written exactly in uppercase, bare, in backticks or in bold.

/** The labels in reply order. `NOT DONE` sits before `DONE` for the regex. */
export const LABELS = [
  'BLOCKED',
  'NEEDS YOU',
  'CORRECTION',
  'NOT DONE',
  'DONE',
  'INFO',
  'RISK',
  'HOW SURE',
  'SUGGESTION',
] as const

export type Label = (typeof LABELS)[number]

export type Segment = { kind: 'plain'; text: string } | { kind: 'label'; label: Label; text: string }

/** Every badge is padded to this many characters, the length of "SUGGESTION". */
export const LABEL_WIDTH = Math.max(...LABELS.map(l => l.length))

/** A block longer than this is not parsed; it draws as usual. */
export const MAX_CHARS = 10_000

const ALT = LABELS.join('|')

// Fence logic from claude-gfm-render (MIT), hooks/gfm.ts.
const FENCE = /^\s{0,3}(`{3,}|~{3,})\s*(\S*)/

function closes(line: string, fence: string): boolean {
  const m = line.match(FENCE)
  return m !== null && m[2] === '' && m[1]![0] === fence[0] && m[1]!.length >= fence.length
}

const LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s+/
const LEAD = /^\s{0,3}/

// `LABEL`, `LABEL:`, **LABEL**, **LABEL:**, or a bare LABEL; then an optional
// colon, then a space or the end of the line.
const OPENER = new RegExp(
  `^(?:\`(${ALT}):?\`|\\*\\*(${ALT}):?\\*\\*|(${ALT}))(?![A-Za-z0-9_])(?::)?(?:\\s+|$)`,
)

/** The label a line opens with, and the text after it, if any. */
function opener(line: string): { label: Label; rest: string } | undefined {
  const list = LIST_ITEM.exec(line)
  const body = list ? line.slice(list[0].length) : line.replace(LEAD, '')
  const m = OPENER.exec(body)
  if (!m) return undefined
  const label = (m[1] ?? m[2] ?? m[3]) as Label
  return { label, rest: body.slice(m[0].length) }
}

/**
 * Splits `text` into segments. Returns an empty list when the block holds no
 * label, so the caller can draw it as usual.
 */
export function parse(text: string): Segment[] {
  const lines = text.split('\n')
  const out: Segment[] = []
  let current: { label?: Label; lines: string[] } = { lines: [] }
  let fence: string | null = null
  let found = false

  const flush = () => {
    const body = current.lines.join('\n').trim()
    if (current.label) out.push({ kind: 'label', label: current.label, text: body })
    else if (body) out.push({ kind: 'plain', text: body })
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!

    if (fence !== null) {
      if (closes(line, fence)) fence = null
      current.lines.push(line)
      continue
    }
    const fenceMatch = line.match(FENCE)
    if (fenceMatch) {
      fence = fenceMatch[1]!
      current.lines.push(line)
      continue
    }

    const open = opener(line)
    if (open) {
      flush()
      found = true
      current = { label: open.label, lines: [open.rest] }
      continue
    }
    current.lines.push(line)
  }
  flush()

  return found ? out : []
}
