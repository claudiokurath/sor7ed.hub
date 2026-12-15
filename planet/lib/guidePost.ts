/**
 * Turns a Guide's Notion "Blog Post" text into the blocks of the native Guide page.
 *
 * Writing rules (all optional; plain text still works):
 *   TL;DR                    first line, then its paragraphs up to the first heading
 *   ## Heading *highlight*   a section heading; the *starred* part is yellow
 *   LINE IN CAPITALS         also a section heading (its last words turn yellow)
 *   - item                   a list item (also •, – or * at the start)
 *   > text                   an inline quote
 *   >> First. *Second.*      a pull quote; the starred part (or 2nd sentence) is yellow
 *   **A whole line**         a "beat": a short white line. Lines of 5 words or fewer are beats too
 *   [LOOP: Label]            the one diagram: one step per line, *starred* step highlighted,
 *   Letter arrives             optional "Centre: Big | small" and "Caption: ..." lines,
 *   *Short relief*             ended by a blank line or [/LOOP]
 *   **bold**, *italic*, [link](https://...) work inside any paragraph
 * A short last paragraph (25 words or fewer) becomes the larger closing line.
 */

export type GuideBlock =
  | { kind: 'tldr'; label: string; paragraphs: string[] }
  | { kind: 'h2'; text: string; highlight: string }
  | { kind: 'p'; text: string }
  | { kind: 'beat'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'quote'; text: string }
  | { kind: 'pull'; text: string; highlight: string }
  | { kind: 'diagram'; label: string; steps: string[]; highlight: number; centre: string; centreNote: string; caption: string }
  | { kind: 'close'; text: string }

export interface GuidePost {
  blocks: GuideBlock[]
  minutes: number
}

const LIST = /^\s*(?:[-•–]|\*(?!\*))\s+/
const TLDR = /^\s*tl;?\s*dr\s*:?\s*/i
/** The Notion format guide opens every post with `## Summary: ...`. */
const SUMMARY = /^#{1,6}\s+((?:summary|tl;?\s*dr)\b.*)$/i

function words(text: string) {
  return text.replace(/[*_>#[\]()]/g, ' ').split(/\s+/).filter(Boolean).length
}

/** A line in capitals reads as a heading: no lower-case letters, at least two words. */
function isCapsHeading(line: string) {
  const letters = line.replace(/[^A-Za-zÀ-ÿ]/g, '')
  return letters.length >= 6 && letters === letters.toUpperCase() && words(line) >= 2 && !/[.!?]["”’]?$/.test(line.trim()) && words(line) <= 14
}

/** "Before *after*" or, without marks, the last words (last 2 of 3+, else the last). */
export function splitHighlight(raw: string): { text: string; highlight: string } {
  const marked = raw.match(/^(.*?)\s*(?:\*\*|\*|==)(.+?)(?:\*\*|\*|==)\s*$/)
  if (marked && marked[2].trim()) return { text: marked[1].trim(), highlight: marked[2].trim() }
  const clean = raw.replace(/\*+|==/g, '').trim()
  const parts = clean.split(/\s+/)
  const small = /^(a|an|the|be|is|are|to|of|and|or|in|on|for|with|it|its|your|my)$/i
  let take = parts.length >= 3 ? 2 : parts.length === 2 ? 1 : 0
  if (take === 2 && small.test(parts[parts.length - 2])) take = 1
  if (!take) return { text: clean, highlight: '' }
  return { text: parts.slice(0, -take).join(' '), highlight: parts.slice(-take).join(' ') }
}

/** Pull quote: a starred part, else everything after the first sentence. */
function splitPull(raw: string): { text: string; highlight: string } {
  const marked = raw.match(/^(.*?)\s*\*+(.+?)\*+\s*$/)
  if (marked) return { text: marked[1].trim(), highlight: marked[2].trim() }
  const first = raw.match(/^(.+?[.!?]["”’]?)\s+(.+)$/)
  return first ? { text: first[1], highlight: first[2] } : { text: raw.trim(), highlight: '' }
}

function readDiagram(head: string, lines: string[]): GuideBlock {
  const label = head.replace(/^\s*\[\s*loop\s*:?\s*/i, '').replace(/\]\s*$/, '').trim() || 'The loop'
  const steps: string[] = []
  let highlight = -1
  let centre = 'Round again'
  let centreNote = ''
  let caption = ''
  for (const line of lines) {
    const centreLine = line.match(/^\s*cent(?:re|er)\s*:\s*(.+)$/i)
    const captionLine = line.match(/^\s*caption\s*:\s*(.+)$/i)
    if (centreLine) {
      const [big, small] = centreLine[1].split('|').map(part => part.trim())
      centre = big || centre
      centreNote = small || ''
    } else if (captionLine) {
      caption = captionLine[1].trim()
    } else {
      const step = line.replace(LIST, '').replace(/^\s*\d+[.)]\s*/, '').trim()
      if (!step) continue
      if (/^\*.+\*$/.test(step)) highlight = steps.length
      steps.push(step.replace(/^\*+|\*+$/g, '').trim())
    }
  }
  return { kind: 'diagram', label, steps, highlight, centre, centreNote, caption }
}

export function parseGuidePost(source: string | null | undefined): GuidePost {
  const lines = (source ?? '').replace(/\r\n?/g, '\n').split('\n')
  const blocks: GuideBlock[] = []
  let tldr: string[] | null = null
  let tldrLabel = 'TL;DR'
  let list: string[] | null = null
  let totalWords = 0

  const endList = () => { if (list) { blocks.push({ kind: 'ul', items: list }); list = null } }
  const endTldr = () => { if (tldr) { if (tldr.length) blocks.push({ kind: 'tldr', label: tldrLabel, paragraphs: tldr }); tldr = null } }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) { endList(); continue }
    totalWords += words(line)

    const summary = blocks.length === 0 && tldr === null ? line.match(SUMMARY) : null
    if (summary) { tldr = []; tldrLabel = summary[1].trim(); continue }
    if (blocks.length === 0 && tldr === null && TLDR.test(line)) {
      tldr = []
      const rest = line.replace(TLDR, '').trim()
      if (rest) tldr.push(rest)
      continue
    }

    if (/^\[\s*loop\b/i.test(line)) {
      endList(); endTldr()
      const body: string[] = []
      while (i + 1 < lines.length && lines[i + 1].trim() && !/^\[\s*\/\s*loop\s*\]/i.test(lines[i + 1].trim())) body.push(lines[++i])
      if (i + 1 < lines.length && /^\[\s*\/\s*loop\s*\]/i.test(lines[i + 1].trim())) i++
      const diagram = readDiagram(line, body)
      if (diagram.kind === 'diagram' && diagram.steps.length >= 2) blocks.push(diagram)
      continue
    }

    const heading = line.match(/^#{1,6}\s+(.+)$/)
    if (heading || isCapsHeading(line)) {
      endList(); endTldr()
      const { text, highlight } = splitHighlight(heading ? heading[1] : line)
      blocks.push({ kind: 'h2', text, highlight })
      continue
    }

    if (tldr) { tldr.push(line); continue }

    if (LIST.test(line)) { (list ??= []).push(line.replace(LIST, '').trim()); continue }
    endList()

    if (line.startsWith('>>')) { blocks.push({ kind: 'pull', ...splitPull(line.slice(2).trim()) }); continue }
    if (line.startsWith('>')) { blocks.push({ kind: 'quote', text: line.slice(1).trim() }); continue }

    const wholeBold = line.match(/^\*\*(.+)\*\*$/)
    if (wholeBold && !wholeBold[1].includes('**')) { blocks.push({ kind: 'beat', text: wholeBold[1].trim() }); continue }
    if (words(line) <= 5 && !/:$/.test(line)) { blocks.push({ kind: 'beat', text: line }); continue }

    blocks.push({ kind: 'p', text: line })
  }
  endList(); endTldr()

  const last = blocks[blocks.length - 1]
  // A short last line becomes the larger closing line; a long paragraph stays as it is.
  if (last && (last.kind === 'p' || last.kind === 'beat') && words(last.text) <= 25) blocks[blocks.length - 1] = { kind: 'close', text: last.text }

  return { blocks, minutes: Math.max(1, Math.round(totalWords / 220)) }
}

export type InlinePart = { type: 'text' | 'strong' | 'em'; value: string } | { type: 'link'; value: string; href: string }

/** **bold**, *italic* and [text](https://link) inside a line. Only http(s), mailto and site paths link. */
export function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = []
  const pattern = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g
  let at = 0
  for (const match of text.matchAll(pattern)) {
    if (match.index! > at) parts.push({ type: 'text', value: text.slice(at, match.index) })
    if (match[1] !== undefined) parts.push({ type: 'strong', value: match[1] })
    else if (match[2] !== undefined) parts.push({ type: 'em', value: match[2] })
    else if (/^(https?:\/\/|mailto:|\/(?!\/))/i.test(match[4])) parts.push({ type: 'link', value: match[3], href: match[4] })
    else parts.push({ type: 'text', value: match[3] })
    at = match.index! + match[0].length
  }
  if (at < text.length) parts.push({ type: 'text', value: text.slice(at) })
  return parts
}
