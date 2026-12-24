import test from 'node:test'
import assert from 'node:assert/strict'
import { pickRelated, relatedPath } from './related.ts'

const guide = (slug, category) => ({ slug, title: slug, type: 'Article', category })
const tool = (slug, category) => ({ slug, title: slug, type: 'Tool', category })
const items = [guide('a', 'Mind'), guide('b', 'Mind'), guide('c', 'Mind'), guide('d', 'Mind'), guide('e', 'Mind'), guide('f', 'Body'), guide('g', 'Tech'), tool('t1', 'Mind'), tool('t2', 'Wealth')]

test('related links lead with the same topic and never include the page itself', () => {
  const picked = pickRelated(items, { slug: 'b', category: 'Mind' })
  assert.deepEqual(picked.map(relatedPath), ['/tools/t1', '/guidebooks/c', '/guidebooks/d', '/guidebooks/e'])
  for (const item of items) assert.ok(!pickRelated(items, item).some(other => other.slug === item.slug))
})

test('every published page is linked from another one', () => {
  const linked = new Set(items.flatMap(item => pickRelated(items, item).map(other => other.slug)))
  assert.deepEqual(items.map(item => item.slug).filter(slug => !linked.has(slug)), [])
})

test('a page without a topic, or an empty library, is handled', () => {
  assert.equal(pickRelated(items, { slug: 'z' }).length, 4)
  assert.deepEqual(pickRelated([], { slug: 'a', category: 'Mind' }), [])
})
