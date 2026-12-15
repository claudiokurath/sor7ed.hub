import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { parseGuidePost, parseInline, splitHighlight } from './guidePost.ts'

const notion = `## Summary: The problem

Financial stress can make opening a banking app feel unsafe.

## When money feels unsafe

Ever opened your banking app and immediately thought about it for a while?

Same.

Your brain may try to protect you by encouraging avoidance:

- Which account you are looking at
- What you need to find out

> “Last time we looked, it did not feel safe.”

>> That is not laziness. That is self-protection.

## Avoidance can be self-protection

It means your brain learned that financial information can feel threatening.

Very human. Very inconvenient.`

describe('parseGuidePost', () => {
  const { blocks, minutes } = parseGuidePost(notion)

  it('turns the opening Summary heading into the summary panel', () => {
    assert.deepEqual(blocks[0], { kind: 'tldr', label: 'Summary: The problem', paragraphs: ['Financial stress can make opening a banking app feel unsafe.'] })
  })

  it('splits headings into white and yellow parts', () => {
    assert.deepEqual(blocks[1], { kind: 'h2', text: 'When money', highlight: 'feels unsafe' })
    assert.deepEqual(blocks.find(b => b.kind === 'h2' && b.text === 'Avoidance can be'), { kind: 'h2', text: 'Avoidance can be', highlight: 'self-protection' })
  })

  it('reads beats, lists, quotes and pull quotes', () => {
    assert.deepEqual(blocks[3], { kind: 'beat', text: 'Same.' })
    assert.equal(blocks[4].kind, 'p')
    assert.deepEqual(blocks[5], { kind: 'ul', items: ['Which account you are looking at', 'What you need to find out'] })
    assert.equal(blocks[6].kind, 'quote')
    assert.deepEqual(blocks[7], { kind: 'pull', text: 'That is not laziness.', highlight: 'That is self-protection.' })
  })

  it('ends on the closing line and estimates reading time', () => {
    assert.deepEqual(blocks.at(-1), { kind: 'close', text: 'Very human. Very inconvenient.' })
    assert.equal(minutes, 1)
  })

  it('still reads the older TL;DR and capitals format', () => {
    const old = parseGuidePost('TL;DR\n\nShort version here, written out in full.\n\nWHEN MONEY FEELS UNSAFE\n\nA normal paragraph with quite a few words in it.')
    assert.equal(old.blocks[0].kind, 'tldr')
    assert.deepEqual(old.blocks[1], { kind: 'h2', text: 'WHEN MONEY', highlight: 'FEELS UNSAFE' })
  })

  it('reads an optional loop diagram', () => {
    const { blocks: loop } = parseGuidePost('[LOOP: The avoidance loop]\nLetter arrives\nFear spikes\n*Short relief*\nCaption: It keeps going.\n\nAfter the loop there is a paragraph of text.')
    assert.deepEqual(loop[0], { kind: 'diagram', label: 'The avoidance loop', steps: ['Letter arrives', 'Fear spikes', 'Short relief'], highlight: 2, centre: 'Round again', centreNote: '', caption: 'It keeps going.' })
  })

  it('keeps a long last paragraph as a normal paragraph', () => {
    const long = 'word '.repeat(30).trim() + '.'
    assert.equal(parseGuidePost(`## Heading words here\n\n${long}`).blocks.at(-1).kind, 'p')
  })

  it('returns nothing for an empty post', () => {
    assert.deepEqual(parseGuidePost(null).blocks, [])
  })
})

describe('splitHighlight', () => {
  it('uses starred words when given', () => {
    assert.deepEqual(splitHighlight('Your reaction *makes sense*'), { text: 'Your reaction', highlight: 'makes sense' })
  })
})

describe('parseInline', () => {
  it('keeps bold, italic and safe links only', () => {
    assert.deepEqual(parseInline('A **b** *c* [d](https://x.test) [e](javascript:alert(1))'), [
      { type: 'text', value: 'A ' }, { type: 'strong', value: 'b' }, { type: 'text', value: ' ' }, { type: 'em', value: 'c' },
      { type: 'text', value: ' ' }, { type: 'link', value: 'd', href: 'https://x.test' }, { type: 'text', value: ' ' }, { type: 'text', value: 'e' },
      { type: 'text', value: ')' },
    ])
  })
})
