import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('the Notion SEO Title is copied for tools as well as guides', () => {
  const source = readFileSync(new URL('./contentSync.ts', import.meta.url), 'utf8')
  const shared = source.slice(source.indexOf('const sharedRow'), source.indexOf('sync_error: null'))
  assert.match(shared, /seo_title: getText\(props\['SEO Title'\]\)/)
})
